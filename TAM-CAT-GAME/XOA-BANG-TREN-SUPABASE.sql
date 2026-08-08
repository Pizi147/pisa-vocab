-- =====================================================================
--  GỠ 2 BẢNG PHẦN THƯỞNG KHỎI SUPABASE
--  Ngày: 05/08/2026
--
--  ⚠️ LỆNH NÀY XOÁ DỮ LIỆU THẬT (XP, huy hiệu, kỷ lục game của học sinh).
--     Đây là file DUY NHẤT trong dự án có lệnh xoá — hãy đọc hết trước khi chạy.
--
--  KHÔNG ảnh hưởng gì tới: học sinh, lớp, bộ từ, từ vựng, câu hỏi,
--  tiến độ học (srs_states), lịch sử làm bài (question_attempts).
--  Hai bảng này đứng riêng, không bảng nào khác trỏ tới chúng.
-- =====================================================================


-- ---------------------------------------------------------------------
-- BƯỚC 1 — XEM có gì sắp mất không.  CHẠY RIÊNG BƯỚC NÀY TRƯỚC.
-- ---------------------------------------------------------------------
select
  (select count(*) from student_rewards) as so_ho_so_thuong,
  (select count(*) from student_rewards where xp > 0) as so_em_da_co_xp,
  (select count(*) from student_badges)  as so_huy_hieu_da_trao;

-- • Nếu cả 3 số đều là 0 → chưa em nào kịp dùng, xoá thoải mái, sang BƯỚC 3.
-- • Nếu có số > 0 → nên làm BƯỚC 2 để sao lưu trước.


-- ---------------------------------------------------------------------
-- BƯỚC 2 — SAO LƯU (tuỳ chọn, nhưng nên làm nếu BƯỚC 1 có số > 0)
--
-- Cách 1 (dễ nhất, khuyến nghị): KHÔNG chạy gì ở đây cả.
--   Vào Supabase → Table Editor → mở bảng student_rewards →
--   góc trên bên phải bấm "Export" → "Download as CSV". Làm tương tự
--   với student_badges. Cất 2 file CSV vào thư mục TAM-CAT-GAME.
--
-- Cách 2: giữ nguyên dữ liệu ngay trong CSDL dưới dạng bảng lưu trữ.
--   Bỏ dấu -- ở 2 dòng dưới rồi chạy. Sau này bật lại game thì đổi tên
--   ngược về là có lại toàn bộ dữ liệu cũ.
--
-- alter table student_rewards rename to zz_luutru_student_rewards;
-- alter table student_badges  rename to zz_luutru_student_badges;
--
--   ⚠️ Nếu dùng Cách 2 thì DỪNG Ở ĐÂY, KHÔNG chạy BƯỚC 3 nữa
--      (bảng đã được cất đi rồi, không cần xoá).
-- ---------------------------------------------------------------------


-- ---------------------------------------------------------------------
-- BƯỚC 3 — XOÁ HẲN
--
-- Chỉ chạy 2 dòng này khi bạn đã chắc chắn không cần dữ liệu thưởng nữa
-- (hoặc đã tải CSV về máy ở BƯỚC 2 Cách 1).
--
-- Bỏ dấu -- ở đầu 2 dòng dưới rồi Run:
-- ---------------------------------------------------------------------

-- drop table if exists student_badges;
-- drop table if exists student_rewards;


-- ---------------------------------------------------------------------
-- BƯỚC 4 — KIỂM TRA. Chạy sau khi đã xoá, phải ra "DA XOA".
-- ---------------------------------------------------------------------
select
  case when to_regclass('student_rewards') is null then 'DA XOA' else 'VAN CON' end as bang_thuong,
  case when to_regclass('student_badges')  is null then 'DA XOA' else 'VAN CON' end as bang_huy_hieu;


-- =====================================================================
--  LƯU Ý: KHÔNG cần gỡ những thứ khác của V6.
--
--  Các thay đổi ở V6 (chặn ghi trùng kết quả đầu ngày, questions.sense_id,
--  trigger updated_at, các chỉ mục) KHÔNG liên quan gì tới game — chúng
--  phục vụ phần học bình thường và PHẢI GIỮ LẠI. Đặc biệt là
--  uniq_attempt_first_of_day: gỡ nó đi là lịch ôn tập bị sai trở lại.
-- =====================================================================
