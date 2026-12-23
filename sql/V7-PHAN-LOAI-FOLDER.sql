-- ============================================================
-- V7 — PHÂN LOẠI FOLDER: "theo lớp" hay "kho chung"
-- Chạy trên Supabase → SQL Editor → dán toàn bộ → Run
-- Chạy lại nhiều lần vẫn an toàn (dùng if not exists).
-- ============================================================

-- 1) Thêm cột phân loại.
--    NULL = để hệ thống TỰ ĐOÁN (mặc định, và thường đoán đúng)
--    'lop'    = folder gắn với một lớp cụ thể
--    'chung'  = kho từ dùng chung cho toàn trường
alter table vocab_set_groups
  add column if not exists kind text
  check (kind in ('lop', 'chung'));

comment on column vocab_set_groups.kind is
  'Loại folder: lop | chung. NULL = tự đoán theo cách các bộ bên trong được giao.';

-- 2) Đoán sẵn cho các folder ĐANG CÓ, dựa trên dữ liệu thật:
--    • Có bộ nào được giao cho lớp/học sinh cụ thể  → 'lop'
--    • Toàn bộ đều công khai (is_published)         → 'chung'
--    • Không rơi vào hai trường hợp trên            → để NULL, giao diện tự đoán tiếp
with thongke as (
  select
    g.id,
    count(*) filter (where a.id is not null)              as so_lan_giao,
    count(*) filter (where s.is_published)                as so_bo_cong_khai,
    count(distinct s.id)                                  as so_bo
  from vocab_set_groups g
  left join vocab_sets s              on s.group_id = g.id
  left join vocab_set_assignments a   on a.set_id  = s.id
  group by g.id
)
update vocab_set_groups g
set kind = case
             when t.so_lan_giao > 0                         then 'lop'
             when t.so_bo > 0 and t.so_bo_cong_khai = t.so_bo then 'chung'
             else null
           end
from thongke t
where g.id = t.id
  and g.kind is null;

-- 3) Xem kết quả — kiểm tra xem đoán có hợp lý không
select
  g.name                                  as folder,
  coalesce(g.kind, '(để tự đoán)')        as loai,
  count(distinct s.id)                    as so_bo,
  count(distinct a.id)                    as so_lan_giao_cho_lop
from vocab_set_groups g
left join vocab_sets s            on s.group_id = g.id
left join vocab_set_assignments a on a.set_id  = s.id
group by g.id, g.name, g.kind
order by g.sort_order, g.name;

-- ------------------------------------------------------------
-- Sửa tay khi cần (không bắt buộc — giao diện có nút đổi loại):
--   update vocab_set_groups set kind = 'chung' where name = 'IELTS 4.0-5.0';
--   update vocab_set_groups set kind = 'lop'   where name = 'CP.FT132';
--   update vocab_set_groups set kind = null    where name = '...';  -- quay về tự đoán
-- ------------------------------------------------------------
