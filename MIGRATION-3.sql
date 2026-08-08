-- ============================================================
-- MIGRATION 3 - Chạy SAU KHI đã chạy MIGRATION-2.sql
-- Thêm: nhóm bộ từ vựng, deadline khi gán bộ từ,
--       tắt từ theo học sinh, đánh dấu từ ưu tiên
--
-- File này CHỈ THÊM bảng/cột MỚI, KHÔNG xóa bất kỳ dữ liệu nào.
--
-- CÁCH CHẠY AN TOÀN:
--   1. Supabase Dashboard > SQL Editor
--   2. Bấm "New query" (ô TRỐNG hoàn toàn, không dùng lại ô cũ)
--   3. Dán TOÀN BỘ nội dung file NÀY (chỉ file này) vào ô trống
--   4. Bấm Run
-- ============================================================

-- Nhóm/phân loại cho các bộ từ vựng công khai
create table if not exists vocab_set_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table vocab_sets add column if not exists group_id uuid references vocab_set_groups(id) on delete set null;

-- Deadline (tùy chọn) khi gán bộ từ cho lớp/học sinh
alter table vocab_set_assignments add column if not exists deadline date;
alter table vocab_set_assignments add column if not exists deadline_done boolean not null default false;

-- Từ bị admin "tắt" cho học sinh (không cần học nữa, khôi phục được)
alter table student_progress add column if not exists is_retired boolean not null default false;

-- Từ học sinh tự đánh dấu ưu tiên (muốn luyện nhiều hơn)
alter table student_progress add column if not exists is_priority boolean not null default false;

alter table vocab_set_groups enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'vocab_set_groups' and policyname = 'set_groups_all'
  ) then
    create policy "set_groups_all" on vocab_set_groups for all using (true) with check (true);
  end if;
end $$;

-- ============================================================
-- HẾT MIGRATION 3
-- ============================================================
