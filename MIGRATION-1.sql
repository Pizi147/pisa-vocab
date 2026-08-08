-- ============================================================
-- MIGRATION 1 - Chạy SAU KHI đã chạy DATABASE-setup.sql
-- Thêm: cột xem mật khẩu học sinh + level IELTS cho học sinh/lớp
--
-- File này CHỈ THÊM cột mới, KHÔNG xóa bất kỳ dữ liệu nào.
-- Chạy trong Supabase Dashboard > SQL Editor > New query > Run
-- ============================================================

-- Mật khẩu dạng đọc được (để admin xem/quản lý).
-- Học sinh tạo từ trước khi chạy migration này sẽ trống cột này
-- (admin bấm đổi mật khẩu là có lại).
alter table students add column if not exists password_plain text;

-- Level IELTS của học sinh (4.0 - 7.5, bước 0.5). Có thể để trống.
alter table students add column if not exists level text;

-- Level IELTS mặc định của lớp. Học sinh không có level riêng sẽ
-- dùng level của lớp.
alter table classes add column if not exists level text;

-- ============================================================
-- HẾT MIGRATION 1
-- ============================================================
