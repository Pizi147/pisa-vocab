-- ============================================================
-- V3-MIGRATION-3.sql — Thêm cột sắp xếp cho LỚP và HỌC SINH
-- Ngày: 20/07/2026
--
-- File này CHỈ THÊM cột mới, KHÔNG xóa bất kỳ dữ liệu nào.
-- Dùng cho tính năng kéo-thả sắp xếp lớp học và học sinh.
--
-- CÁCH CHẠY AN TOÀN:
--   1. Supabase Dashboard > SQL Editor
--   2. Bấm "New query" (ô TRỐNG hoàn toàn, không dùng lại ô cũ)
--   3. Dán TOÀN BỘ nội dung file NÀY (chỉ file này) vào ô trống
--   4. Bấm Run
-- ============================================================

alter table classes  add column if not exists sort_order integer not null default 0;
alter table students add column if not exists sort_order integer not null default 0;

-- Đánh số thứ tự ban đầu theo tên (chỉ để danh sách gọn gàng lúc đầu)
do $$
declare r record; i integer := 0;
begin
  for r in (select id from classes order by name) loop
    update classes set sort_order = i where id = r.id; i := i + 1;
  end loop;
  i := 0;
  for r in (select id from students order by display_name) loop
    update students set sort_order = i where id = r.id; i := i + 1;
  end loop;
end $$;

-- ============================================================
-- HẾT V3-MIGRATION-3
-- ============================================================
