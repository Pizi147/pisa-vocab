-- ============================================================
-- V12 — GHI MỘT LƯỢT TRẢ LỜI THÀNH MỘT KHỐI, KHÔNG NỬA VỜI
-- ============================================================
-- VÌ SAO CẦN:
--   Mỗi lần em trả lời MỘT câu, web phải ghi BA thứ, ba lần đi mạng riêng:
--     1. câu trả lời          → question_attempts
--     2. bậc mới của từ       → srs_states       (chỉ ở lượt ĐẦU NGÀY)
--     3. em đang ở câu thứ mấy → study_sessions
--
--   Rớt mạng giữa chừng là được một tình trạng NỬA VỜI: câu trả lời đã ghi mà
--   từ không nhích bậc. Trước đây code chỉ ghi một dòng cảnh báo rồi đi tiếp,
--   nên không ai biết.
--
--   Tệ hơn: lần sau em trả lời lại đúng từ đó trong ngày, code thấy "hôm nay từ
--   này đã có lượt đầu ngày rồi" → coi là lượt 2 → KHÔNG BAO GIỜ thử ghi lại bậc
--   nữa. Từ đó kẹt cứng đến hôm sau.
--
-- CÁCH LÀM:
--   Dồn cả ba việc vào MỘT hàm chạy trên máy chủ. Hàm plpgsql chạy trong đúng
--   một giao dịch: hoặc cả ba cùng xong, hoặc cả ba cùng không.
--
-- ⚠️ HÀM NÀY KHÔNG TÍNH TOÁN GÌ VỀ SRS.
--   Công thức xếp lịch vẫn nằm nguyên ở applyFirstOfDay() trong js/engine3.js —
--   MỘT nguồn duy nhất như cũ. Hàm này chỉ nhận kết quả đã tính và chịu trách
--   nhiệm GHI cho nguyên vẹn. Nhân đôi công thức ra hai bản (một JS một SQL) là
--   mở đường cho hai bản lệch nhau, không ai biết bên nào đúng.
--
-- ⚠️ CHƯA CHẠY FILE NÀY THÌ WEB VẪN CHẠY BÌNH THƯỜNG.
--   Trang học sinh tự dò: gọi hàm này, nếu máy chủ báo "không có hàm" thì quay
--   về cách ghi ba bước cũ. Chạy file xong là tự động dùng cách mới, không phải
--   deploy lại gì.
--
-- CHẠY MỘT LẦN trong Supabase → SQL Editor. Chạy lại nhiều lần cũng không sao.
-- ============================================================

create or replace function ghi_luot_tra_loi(
  p_student      uuid,
  p_session      uuid,
  p_word         uuid,
  p_question     uuid,
  p_kind         text,
  p_result       text,
  -- Giá trị bậc mới ĐÃ ĐƯỢC applyFirstOfDay() TÍNH SẴN ở phía trình duyệt.
  -- Chỉ dùng khi đây thật sự là lượt đầu ngày; không thì bỏ qua.
  p_srs          jsonb,
  p_next_index   int,
  p_done         boolean
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_first   boolean := true;
  v_updated int;
begin
  -- ---------- 1. CÂU TRẢ LỜI ----------
  -- Thử ghi như lượt ĐẦU NGÀY trước. Chỉ mục duy nhất của lượt đầu ngày sẽ chặn
  -- nếu hôm nay từ này đã có rồi — lúc đó đây là lượt 2-3.
  begin
    insert into question_attempts
      (student_id, word_id, question_id, session_id, exercise_kind, result, is_first_of_day)
    values (p_student, p_word, p_question, p_session, p_kind, p_result, true);
  exception when unique_violation then
    v_first := false;
    insert into question_attempts
      (student_id, word_id, question_id, session_id, exercise_kind, result, is_first_of_day)
    values (p_student, p_word, p_question, p_session, p_kind, p_result, false);
  end;

  -- ---------- 2. BẬC MỚI CỦA TỪ ----------
  -- Chỉ lượt đầu ngày mới đổi bậc (đúng luật applyFirstOfDay như cũ).
  if v_first and p_srs is not null then
    insert into srs_states (student_id, word_id, stage, next_review_date,
                            correct_days, lapses, last_result_date, updated_at, auto_qua_han)
    values (p_student, p_word,
            (p_srs->>'stage')::int,
            (p_srs->>'next_review_date')::date,
            coalesce((p_srs->>'correct_days')::int, 0),
            coalesce((p_srs->>'lapses')::int, 0),
            (p_srs->>'last_result_date')::date,
            coalesce((p_srs->>'updated_at')::timestamptz, now()),
            false)
    on conflict (student_id, word_id) do update set
      stage            = excluded.stage,
      next_review_date = excluded.next_review_date,
      correct_days     = excluded.correct_days,
      lapses           = excluded.lapses,
      last_result_date = excluded.last_result_date,
      updated_at       = excluded.updated_at,
      -- em vừa thật sự trả lời → từ này thôi là "máy đẩy", quay về luật bình thường
      auto_qua_han     = false;
  end if;

  -- ---------- 3. TIẾN ĐỘ PHIÊN ----------
  -- ⚠️ Chỉ tiến, không lùi. Hai tab mở song song có thể gửi cùng một số thứ tự;
  -- không có điều kiện này thì tab chậm hơn kéo em quay lại câu đã làm.
  if p_session is not null then
    update study_sessions
       set current_index = greatest(coalesce(current_index, 0), p_next_index),
           status = case when p_done then 'completed' else 'in_progress' end,
           updated_at = now()
     where id = p_session;
    get diagnostics v_updated = row_count;
    if v_updated = 0 then
      raise exception 'Không tìm thấy phiên làm bài % để cập nhật tiến độ', p_session;
    end if;
  end if;

  return jsonb_build_object('first_of_day', v_first, 'persisted', true);
end;
$$;

-- Trang web dùng khoá ẩn danh (anon), nên phải cho phép gọi hàm này.
grant execute on function ghi_luot_tra_loi(uuid, uuid, uuid, uuid, text, text, jsonb, int, boolean) to anon;
grant execute on function ghi_luot_tra_loi(uuid, uuid, uuid, uuid, text, text, jsonb, int, boolean) to authenticated;

-- Chỉ mục để câu lệnh "on conflict (student_id, word_id)" ở trên chạy được.
-- Nhiều khả năng đã có sẵn từ V3; "if not exists" nên chạy lại vô hại.
create unique index if not exists uq_srs_student_word on srs_states(student_id, word_id);

-- ============================================================
-- KIỂM TRA SAU KHI CHẠY (không bắt buộc)
-- ============================================================
-- select proname from pg_proc where proname = 'ghi_luot_tra_loi';
--   → phải ra đúng 1 dòng.
--
-- Sau đó vào web bằng tài khoản học sinh, làm thử 1 câu, rồi:
-- select is_first_of_day, count(*) from question_attempts
--   where answered_at > now() - interval '5 minutes' group by 1;
--   → phải thấy dòng mới. Nếu không có, web đang chạy bằng cách cũ (xem
--     Console của trình duyệt, sẽ có dòng cảnh báo nói rõ lý do).
