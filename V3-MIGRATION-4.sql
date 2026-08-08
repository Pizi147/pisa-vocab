-- ============================================================
-- V3-MIGRATION-4.sql — Đánh dấu từ do HỌC SINH tự cho là "đã thuộc"
-- Ngày: 20/07/2026
--
-- File này CHỈ THÊM 1 cột mới, KHÔNG xóa bất kỳ dữ liệu nào.
--
-- CÁCH CHẠY AN TOÀN:
--   1. Supabase Dashboard > SQL Editor
--   2. Bấm "New query" (ô TRỐNG hoàn toàn, không dùng lại ô cũ)
--   3. Dán TOÀN BỘ nội dung file NÀY (chỉ file này) vào ô trống
--   4. Bấm Run
-- ============================================================

-- true = chính học sinh tự đánh dấu "đã thuộc, không cần học nữa"
-- (khác với admin tắt từ). Dùng để cảnh báo cho quản trị viên.
alter table srs_states add column if not exists self_retired boolean not null default false;

-- ============================================================
-- HẾT V3-MIGRATION-4
-- ============================================================
