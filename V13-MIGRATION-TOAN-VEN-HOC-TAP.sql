-- ============================================================
-- V13 — GHI CHO TRỌN, VÀ DỌN LẠI DỮ LIỆU ĐÃ BỊ GHI SAI
-- ============================================================
-- CHẠY MỘT LẦN trong Supabase → SQL Editor. Chạy lại bao nhiêu lần cũng an toàn.
--
-- ⚠️ CHẠY FILE NÀY TRƯỚC KHI ĐƯA BẢN WEB MỚI LÊN.
--    Chạy sau cũng không hỏng gì (web tự dò và lùi về cách ghi cũ, vẫn đúng),
--    nhưng chạy trước thì không mất một lượt ghi nào.
--
-- FILE NÀY GỒM BA PHẦN:
--   PHẦN A — nâng hàm ghi nguyên khối (bắt buộc, chạy ngay)
--   PHẦN B — XEM THỬ dữ liệu cũ bị sai (chỉ đọc, không sửa gì)
--   PHẦN C — SỬA dữ liệu cũ (chỉ chạy sau khi đã xem phần B và thấy hợp lý)
--
-- Muốn chỉ chạy phần A thì bôi đen từ đầu file tới hết PHẦN A rồi bấm Run.
-- ============================================================


-- ============================================================
-- PHẦN A — NÂNG HÀM GHI NGUYÊN KHỐI
-- ============================================================
-- Sửa BA thứ so với V12:
--
-- 1. GHI THÊM CỘT recover_stage.
--    applyFirstOfDay() bên trình duyệt có tính "bậc cần leo lại sau khi tụt tạm"
--    (luật V8) nhưng cả V12 lẫn bảng chép bên JS đều bỏ quên cột này. Nghĩa là
--    luật tụt-tạm-rồi-hồi-phục chưa bao giờ chạy thật: em sai ở bậc 4 rồi hôm sau
--    đúng lại thì mốc hồi phục đã mất, không còn đường về bậc cũ.
--
-- 2. TRẠNG THÁI PHIÊN CHỈ ĐI MỘT CHIỀU.
--    V12 ghi thẳng status = case when p_done then 'completed' else 'in_progress'.
--    Em mở hai tab, lượt cũ mang p_done = false về muộn là LẬT NGƯỢC phiên đã
--    xong thành "đang làm dở" — lượt đó không được tính, chuỗi ngày học đứt oan.
--    Nay 'completed'/'abandoned' là trạng thái CUỐI, không gì mở lại được.
--
-- 3. KHÔNG BÁO LỖI OAN khi không có dòng nào để cập nhật.
--    V12 nổ lỗi mỗi khi row_count = 0, nhưng row_count = 0 còn có nghĩa "tab khác
--    đã đi xa hơn rồi" — hoàn toàn bình thường. Nay chỉ nổ khi phiên KHÔNG TỒN TẠI.
--
-- Giữ NGUYÊN tên hàm và danh sách tham số → bản web cũ đang chạy vẫn gọi được,
-- và được hưởng luôn ba sửa đổi trên mà không cần deploy lại.
-- Kết quả trả về có thêm "v": 13 để bản web mới biết chắc là đã chạy file này.
--
-- ⚠️ HÀM NÀY VẪN KHÔNG TÍNH TOÁN GÌ VỀ SRS. Công thức xếp lịch vẫn nằm nguyên ở
--    applyFirstOfDay() trong js/engine3.js — MỘT nguồn duy nhất, y như V12.
-- ============================================================

create or replace function ghi_luot_tra_loi(
  p_student      uuid,
  p_session      uuid,
  p_word         uuid,
  p_question     uuid,
  p_kind         text,
  p_result       text,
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
  if v_first and p_srs is not null then
    insert into srs_states (student_id, word_id, stage, next_review_date,
                            correct_days, lapses, last_result_date, updated_at,
                            auto_qua_han, recover_stage)
    values (p_student, p_word,
            (p_srs->>'stage')::int,
            (p_srs->>'next_review_date')::date,
            coalesce((p_srs->>'correct_days')::int, 0),
            coalesce((p_srs->>'lapses')::int, 0),
            (p_srs->>'last_result_date')::date,
            coalesce((p_srs->>'updated_at')::timestamptz, now()),
            false,
            (p_srs->>'recover_stage')::int)
    on conflict (student_id, word_id) do update set
      stage            = excluded.stage,
      next_review_date = excluded.next_review_date,
      correct_days     = excluded.correct_days,
      lapses           = excluded.lapses,
      last_result_date = excluded.last_result_date,
      updated_at       = excluded.updated_at,
      -- ⚠️ Ghi cả khi giá trị là NULL: leo về tới bậc cũ nghĩa là XOÁ mốc hồi phục.
      -- Bỏ dòng này ra thì mốc cũ nằm lại mãi và lần sai sau bị hiểu sai.
      recover_stage    = excluded.recover_stage,
      auto_qua_han     = false;
  end if;

  -- ---------- 3. TIẾN ĐỘ PHIÊN ----------
  if p_session is not null then
    update study_sessions
       set current_index = greatest(coalesce(current_index, 0), p_next_index),
           status = case
                      when status in ('completed', 'abandoned') then status
                      when p_done then 'completed'
                      else 'in_progress'
                    end,
           updated_at = now()
     where id = p_session
       and (coalesce(current_index, 0) < p_next_index
            or (p_done and status = 'in_progress'));
    get diagnostics v_updated = row_count;
    if v_updated = 0
       and not exists (select 1 from study_sessions where id = p_session) then
      raise exception 'Không tìm thấy phiên làm bài % để cập nhật tiến độ', p_session;
    end if;
  end if;

  return jsonb_build_object('first_of_day', v_first, 'persisted', true, 'v', 13);
end;
$$;

grant execute on function ghi_luot_tra_loi(uuid, uuid, uuid, uuid, text, text, jsonb, int, boolean) to anon;
grant execute on function ghi_luot_tra_loi(uuid, uuid, uuid, uuid, text, text, jsonb, int, boolean) to authenticated;

-- Hàm CHỈ ĐỌC để trang quản trị tự kiểm tra "đã chạy V13 chưa" mà không phải ghi
-- thử một lượt trả lời giả. Chưa chạy file này thì hàm không tồn tại, trang quản
-- trị nhận đúng lỗi "không có hàm" và hiện lời nhắc.
create or replace function phien_ban_ghi_luot() returns int
language sql stable
as $$ select 13 $$;
grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;

-- Chỉ mục cho "on conflict (student_id, word_id)". Nhiều khả năng đã có từ V3.
create unique index if not exists uq_srs_student_word on srs_states(student_id, word_id);

-- ------------------------------------------------------------
-- KIỂM TRA PHẦN A (chạy riêng, chỉ đọc)
-- ------------------------------------------------------------
-- select phien_ban_ghi_luot();          → phải ra 13
-- select proname, pronargs from pg_proc where proname = 'ghi_luot_tra_loi';
--                                        → phải ra đúng 1 dòng, 9 tham số
