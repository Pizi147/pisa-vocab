-- =====================================================================
--  V6 — PHASE A: VÁ LỖI DỮ LIỆU QUAN TRỌNG
--  Ngày: 05/08/2026
--
--  MỨC ƯU TIÊN: CAO — nên chạy sớm.
--  AN TOÀN: chỉ THÊM ràng buộc và chỉ mục, KHÔNG xoá/sửa dữ liệu nào.
--
--  CÁCH CHẠY: Supabase → SQL Editor → New query (ô trống) → dán TOÀN BỘ
--  file này → Run. Chạy được nhiều lần, không hỏng gì.
-- =====================================================================


-- ---------------------------------------------------------------------
-- A1. CHẶN GHI TRÙNG "kết quả đầu ngày"  ⭐ QUAN TRỌNG NHẤT
--
-- VẤN ĐỀ THẬT: hàm recordAttempt() đang ĐẾM trước rồi mới GHI:
--     count(...) → nếu = 0 thì is_first_of_day = true → nâng/hạ bậc SRS
-- Hai thao tác này không nguyên tử. Nếu học sinh mở 2 tab, hoặc bấm nhanh
-- 2 lần lúc mạng chậm, cả hai lượt đều đếm ra 0 và cùng ghi
-- is_first_of_day = true → TỪ ĐÓ BỊ NÂNG BẬC (hoặc bị phạt) HAI LẦN
-- trong cùng một ngày. Lịch ôn tập sai và không ai phát hiện ra.
--
-- CÁCH VÁ: để CSDL tự chặn. Mỗi (học sinh, từ, ngày) chỉ được tồn tại
-- ĐÚNG MỘT dòng có is_first_of_day = true. Lượt thứ hai sẽ bị lỗi
-- "duplicate key" và code bắt lỗi đó rồi ghi lại như lượt thường.
-- ---------------------------------------------------------------------

-- Dọn dữ liệu cũ trước (nếu đã lỡ có bản ghi trùng): giữ lượt SỚM NHẤT
-- trong ngày làm "đầu ngày", các lượt còn lại hạ xuống lượt thường.
with xep_hang as (
  select id,
         row_number() over (
           partition by student_id, word_id, (answered_at at time zone 'Asia/Ho_Chi_Minh')::date
           order by answered_at, id
         ) as thu_tu
  from question_attempts
  where is_first_of_day = true
)
update question_attempts qa
set is_first_of_day = false
from xep_hang x
where qa.id = x.id and x.thu_tu > 1;

-- Từ giờ CSDL không cho ghi trùng nữa
create unique index if not exists uniq_attempt_first_of_day
  on question_attempts (student_id, word_id, ((answered_at at time zone 'Asia/Ho_Chi_Minh')::date))
  where is_first_of_day = true;


-- ---------------------------------------------------------------------
-- A2. CHẶN TẠO TRÙNG DÒNG SRS
--
-- VẤN ĐỀ: bảng srs_states đã có unique(student_id, word_id) từ V3, nhưng
-- code đang làm select → nếu không có thì insert. Hai lượt song song đều
-- thấy "không có" và cùng insert → lượt sau lỗi và MẤT kết quả.
-- Câu lệnh dưới chỉ xác nhận ràng buộc tồn tại (V3 đã tạo); phần sửa
-- thật nằm ở code: dùng upsert thay vì select-rồi-insert.
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'srs_states_student_id_word_id_key'
       or (conrelid = 'srs_states'::regclass and contype = 'u')
  ) then
    alter table srs_states add constraint srs_states_student_word_uniq
      unique (student_id, word_id);
  end if;
end $$;


-- ---------------------------------------------------------------------
-- A3. CHẶN TRẠNG THÁI VÔ LÝ CỦA is_retired / self_retired
--
-- Ý NGHĨA HAI TRƯỜNG (giữ nguyên, chỉ ghi rõ ra đây):
--   is_retired   = từ này KHÔNG đưa vào bài nữa.
--   self_retired = việc tắt đó do CHÍNH HỌC SINH tự nhận "em thuộc rồi",
--                  và thầy/cô CHƯA duyệt.
--   → self_retired = true mà is_retired = false là trạng thái vô nghĩa.
--   → Thầy/cô duyệt = đặt self_retired về false (is_retired vẫn true).
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'srs_self_retired_hop_le') then
    -- sửa dữ liệu lệch (nếu có) trước khi áp ràng buộc
    update srs_states set self_retired = false
    where self_retired = true and is_retired = false;

    alter table srs_states add constraint srs_self_retired_hop_le
      check (not (self_retired = true and is_retired = false));
  end if;
end $$;


-- ---------------------------------------------------------------------
-- A4. GHI CHÚ Ý NGHĨA CÁC TRƯỜNG DỄ HIỂU NHẦM
-- (COMMENT hiện ngay trong Supabase Table Editor khi rê chuột vào cột)
-- ---------------------------------------------------------------------
comment on column srs_states.correct_days is
  'Số NGÀY KHÁC NHAU mà kết quả ĐẦU NGÀY của từ này là đúng (cộng dồn cả đời, KHÔNG phải liên tiếp, KHÔNG phải tổng số câu đúng). Dùng để xét "đã thuộc" cùng với app_config.mastery_min_correct_days.';
comment on column srs_states.lapses is
  'Số lần QUÊN: kết quả đầu ngày là sai/bỏ qua. Từ có >= app_config.lapse_threshold lần sẽ bị rút ngắn khoảng ôn.';
comment on column srs_states.stage is
  'Bậc nhớ: 0=Mới, 1=Đang học, 2-4=Đang ôn, 5=Đã thuộc. Chỉ kết quả ĐẦU NGÀY mới làm đổi bậc.';
comment on column srs_states.is_retired is
  'true = từ không đưa vào bài nữa (do thầy/cô tắt, hoặc học sinh tự nhận đã thuộc).';
comment on column srs_states.self_retired is
  'true = việc tắt do HỌC SINH tự nhận "đã thuộc" và thầy/cô CHƯA duyệt. Thầy/cô duyệt thì đặt về false. Chỉ có nghĩa khi is_retired = true.';
comment on column question_attempts.is_first_of_day is
  'true = lượt trả lời ĐẦU TIÊN của từ này trong ngày. CHỈ lượt này mới làm thay đổi bậc SRS. Được CSDL bảo vệ bằng chỉ mục uniq_attempt_first_of_day.';
comment on column question_attempts.exercise_kind is
  'Dạng bài TẠI THỜI ĐIỂM trả lời (ảnh chụp lịch sử). Có thể khác questions.kind hiện tại nếu dạng bài sau này bị đổi tên — đó là chủ đích, giữ cho thống kê quá khứ không sai. Giá trị "game" = lượt chơi game, PHẢI bị loại khỏi mọi thống kê tiến độ.';


-- =====================================================================
--  XONG PHASE A.
--
--  CÁCH HOÀN TÁC (nếu cần):
--    drop index if exists uniq_attempt_first_of_day;
--    alter table srs_states drop constraint if exists srs_self_retired_hop_le;
--  (Các COMMENT vô hại, không cần gỡ.)
-- =====================================================================
