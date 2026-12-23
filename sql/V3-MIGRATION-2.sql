-- ============================================================
-- V3-MIGRATION-2.sql — Thêm cột sắp xếp cho bộ từ vựng
-- Ngày: 20/07/2026
--
-- File này CHỈ THÊM 1 cột mới, KHÔNG xóa bất kỳ dữ liệu nào.
-- Dùng cho tính năng kéo-thả sắp xếp thứ tự bộ từ vựng.
--
-- CÁCH CHẠY AN TOÀN:
--   1. Supabase Dashboard > SQL Editor
--   2. Bấm "New query" (ô TRỐNG hoàn toàn, không dùng lại ô cũ)
--   3. Dán TOÀN BỘ nội dung file NÀY (chỉ file này) vào ô trống
--   4. Bấm Run
-- ============================================================

alter table vocab_sets add column if not exists sort_order integer not null default 0;

-- Gán thứ tự ban đầu theo ngày tạo để danh sách không bị xáo trộn
-- (chỉ chạy 1 lần; các bộ đang có sort_order = 0 sẽ được đánh số lại)
do $$
declare r record; i integer := 0;
begin
  for r in (select id from vocab_sets order by created_at) loop
    update vocab_sets set sort_order = i where id = r.id;
    i := i + 1;
  end loop;
end $$;

-- ============================================================
-- HẾT V3-MIGRATION-2
-- ============================================================
