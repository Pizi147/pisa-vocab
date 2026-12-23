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


-- ============================================================
-- PHẦN B — XEM THỬ (CHỈ ĐỌC, KHÔNG SỬA GÌ)
-- ============================================================
-- Bôi đen từ dòng `with` ngay dưới đây tới hết PHẦN B rồi bấm Run.
-- Chạy bao nhiêu lần cũng an toàn tuyệt đối: không có lệnh ghi nào.
--
-- Kết quả chia làm năm nhóm. Đọc cột `nhom` và `chan_doan`:
--   A. SỬA ĐƯỢC CHẮC — từ chỉ có lượt BỎ QUA mà đang bị tính là đã học
--   B. SỬA ĐƯỢC CHẮC — mốc leo lại bậc (recover_stage) bị mất
--   C. SỬA ĐƯỢC CHẮC — phiên làm xong hết câu mà vẫn ghi là đang làm dở
--   D. CHỈ BÁO — từ bị máy tự cho nghỉ, có thể vốn là "em xin, thầy/cô chưa duyệt"
--   E. CHỈ BÁO — dòng chờ duyệt kiểu cũ (tiền V6), mọi lệnh sửa lên nó đều lỗi
--
-- Nhóm D và E KHÔNG có cách nào suy ra chắc chắn từ lịch sử, nên PHẦN C không
-- đụng tới. PG tự nhìn danh sách rồi quyết.
-- ============================================================

with fod as (
  select a.student_id, a.word_id, a.result,
         row_number() over (partition by a.student_id, a.word_id
                            order by a.answered_at desc) as k
  from question_attempts a
  where a.is_first_of_day = true and coalesce(a.exercise_kind, '') <> 'game'
),
nhom_a as (
  select r.id, r.student_id, r.word_id
  from srs_states r
  where r.stage = 1
    and coalesce(r.correct_days, 0) = 0
    and coalesce(r.lapses, 0) = 0
    and r.last_result_date is not null
    and r.is_retired = false and r.self_retired = false
    and exists (select 1 from question_attempts a
                 where a.student_id = r.student_id and a.word_id = r.word_id
                   and coalesce(a.exercise_kind, '') <> 'game')
    and not exists (select 1 from question_attempts a
                     where a.student_id = r.student_id and a.word_id = r.word_id
                       and coalesce(a.exercise_kind, '') <> 'game'
                       and a.result <> 'skipped')
),
nhom_b as (
  select r.id, r.student_id, r.word_id, r.stage
  from srs_states r
  join fod f1 on f1.student_id = r.student_id and f1.word_id = r.word_id
             and f1.k = 1 and f1.result = 'wrong'
  join fod f2 on f2.student_id = r.student_id and f2.word_id = r.word_id
             and f2.k = 2 and f2.result = 'correct'
  where r.recover_stage is null
    and r.stage between 1 and 4
    and coalesce(r.lapses, 0) >= 1
)
select 'A. bỏ qua bị tính là đã học' as nhom,
       s.display_name as hoc_sinh, w.term as tu,
       'Chỉ có lượt BỎ QUA mà đang ở bậc 1 — nghĩa là hạn nộp tính bộ này đã xong '
       || 'trong khi em chưa trả lời từ đó lần nào. PHẦN C đưa về bậc 0 (chưa học).' as chan_doan
from nhom_a n join students s on s.id = n.student_id join vocab_words w on w.id = n.word_id
union all
select 'B. mất mốc leo lại bậc', s.display_name, w.term,
       'Bậc ' || n.stage || ', lượt đầu ngày gần nhất SAI và lượt trước đó ĐÚNG '
       || '→ chắc chắn vừa tụt từ bậc ' || (n.stage + 1) || '. PHẦN C ghi lại mốc đó.'
from nhom_b n join students s on s.id = n.student_id join vocab_words w on w.id = n.word_id
union all
select 'C. phiên xong mà ghi là đang dở', s.display_name, coalesce(ss.mode, ss.kind),
       'Đã làm hết ' || jsonb_array_length(ss.question_order) || ' câu ngày ' || ss.session_date
       || ' mà trạng thái vẫn là đang làm dở → lượt đó không được tính, chuỗi ngày học đứt oan.'
from study_sessions ss join students s on s.id = ss.student_id
where ss.status = 'in_progress'
  and jsonb_typeof(ss.question_order) = 'array'
  and jsonb_array_length(ss.question_order) > 0
  and coalesce(ss.current_index, 0) >= jsonb_array_length(ss.question_order)
union all
select 'D. CHỈ BÁO — máy tự cho nghỉ', s.display_name, w.term,
       'Từ này đang là ĐÃ DUYỆT CHO NGHỈ và mang cờ đang nợ. Luật tự dọn cũ có thể '
       || 'đã tự duyệt hộ trong khi em chỉ mới XIN nghỉ. Không suy ra được từ lịch sử — '
       || 'thầy/cô tự xem và bấm "Học lại" nếu thấy sai.'
from srs_states r join students s on s.id = r.student_id join vocab_words w on w.id = r.word_id
where r.is_retired = true and r.self_retired = false and r.auto_qua_han = true
union all
select 'E. CHỈ BÁO — dòng chờ duyệt kiểu cũ', s.display_name, w.term,
       'self_retired = true mà is_retired = false (dữ liệu trước V6). Ràng buộc hiện tại '
       || 'cấm trạng thái này, nên MỌI lệnh sửa lên dòng này đều lỗi — kể cả lệnh đưa từ '
       || 'vào lịch học bù. Sửa tay: bấm Duyệt hoặc Từ chối cho từ này.'
from srs_states r join students s on s.id = r.student_id join vocab_words w on w.id = r.word_id
where r.self_retired = true and r.is_retired = false
order by nhom, hoc_sinh, tu;


-- ============================================================
-- PHẦN C — SỬA THẬT (CHỈ CHẠY SAU KHI ĐÃ XEM PHẦN B)
-- ============================================================
-- ⚠️ CÓ GHI DỮ LIỆU. Nên sao lưu trước cho yên tâm (Supabase → Database → Backups).
--    Chạy lại nhiều lần vô hại: lần thứ hai sẽ sửa 0 dòng.
--    KHÔNG xoá một dòng lịch sử trả lời nào.
--
-- Bôi đen từ dòng `with` dưới đây tới hết file rồi bấm Run.
-- Kết quả cuối cùng là bảng "đã sửa bao nhiêu dòng".
-- ============================================================

with fod as (
  select a.student_id, a.word_id, a.result,
         row_number() over (partition by a.student_id, a.word_id
                            order by a.answered_at desc) as k
  from question_attempts a
  where a.is_first_of_day = true and coalesce(a.exercise_kind, '') <> 'game'
),
-- ---------- A. từ chỉ có lượt BỎ QUA ----------
-- Đưa về đúng sự thật: em CHƯA HỌC từ này. Bậc 0, không có ngày hẹn, không có
-- ngày trả lời. Nếu từ đó thuộc bộ giao đã quá hạn thì lần sau em mở web, web tự
-- đưa nó vào lịch học bù kèm cờ đang nợ — đúng luật hiện hành.
nhom_a as (
  select r.id
  from srs_states r
  where r.stage = 1
    and coalesce(r.correct_days, 0) = 0
    and coalesce(r.lapses, 0) = 0
    and r.last_result_date is not null
    and r.is_retired = false and r.self_retired = false
    and exists (select 1 from question_attempts a
                 where a.student_id = r.student_id and a.word_id = r.word_id
                   and coalesce(a.exercise_kind, '') <> 'game')
    and not exists (select 1 from question_attempts a
                     where a.student_id = r.student_id and a.word_id = r.word_id
                       and coalesce(a.exercise_kind, '') <> 'game'
                       and a.result <> 'skipped')
),
sua_a as (
  update srs_states r
     -- ⚠️ next_review_date là NOT NULL trong lược đồ (V3), nên đặt về hôm nay chứ
     -- không đặt null. Bậc 0 vốn đã bị loại khỏi mọi danh sách ôn nên ngày hẹn
     -- không còn ý nghĩa gì; điều quan trọng là bậc và ngày trả lời.
     set stage = 0, next_review_date = current_date, last_result_date = null,
         recover_stage = null, auto_qua_han = false, updated_at = now()
   where r.id in (select id from nhom_a)
  returning 1
),
-- ---------- B. mốc leo lại bậc bị mất ----------
-- Chỉ sửa khi lịch sử nói CHẮC CHẮN: lượt đầu ngày gần nhất SAI, lượt trước đó
-- ĐÚNG, và số lần quên đã tăng — tức vừa tụt đúng một bậc từ (stage + 1).
nhom_b as (
  select r.id, r.stage
  from srs_states r
  join fod f1 on f1.student_id = r.student_id and f1.word_id = r.word_id
             and f1.k = 1 and f1.result = 'wrong'
  join fod f2 on f2.student_id = r.student_id and f2.word_id = r.word_id
             and f2.k = 2 and f2.result = 'correct'
  where r.recover_stage is null
    and r.stage between 1 and 4
    and coalesce(r.lapses, 0) >= 1
),
sua_b as (
  update srs_states r
     set recover_stage = n.stage + 1, updated_at = now()
    from nhom_b n
   where r.id = n.id
  returning 1
),
-- ---------- C. phiên đã làm hết câu mà vẫn ghi là đang dở ----------
sua_c as (
  update study_sessions ss
     set status = 'completed', updated_at = now()
   where ss.status = 'in_progress'
     and jsonb_typeof(ss.question_order) = 'array'
     and jsonb_array_length(ss.question_order) > 0
     and coalesce(ss.current_index, 0) >= jsonb_array_length(ss.question_order)
  returning 1
)
select
  (select count(*) from sua_a) as a_bo_qua_ve_chua_hoc,
  (select count(*) from sua_b) as b_ghi_lai_moc_leo_bac,
  (select count(*) from sua_c) as c_dong_phien_da_lam_xong,
  (select count(*) from srs_states
    where is_retired = true and self_retired = false and auto_qua_han = true)
    as d_chi_bao_may_tu_cho_nghi,
  (select count(*) from srs_states where self_retired = true and is_retired = false)
    as e_chi_bao_dong_cho_duyet_kieu_cu;

-- ------------------------------------------------------------
-- KIỂM TRA SAU KHI CHẠY PHẦN C (chỉ đọc)
-- ------------------------------------------------------------
-- Chạy lại PHẦN B: nhóm A, B, C phải trống. Nhóm D và E còn nguyên là ĐÚNG —
-- chúng chỉ để báo, không sửa tự động được.
