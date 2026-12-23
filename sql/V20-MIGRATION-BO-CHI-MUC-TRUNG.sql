-- =====================================================================
--  V20 — BỎ BA CHỈ MỤC TRÙNG NHAU TRÊN question_attempts
-- =====================================================================
--  ⚠️ CHƯA CHẠY TRÊN KHO THẬT. Hỏi kho:  select phien_ban_ghi_luot();  → 19 là chưa.
--
--  DÁN CẢ FILE vào Supabase → SQL Editor → Run. Chạy lại nhiều lần cũng không sao.
--  KHÔNG sửa một dòng dữ liệu nào. Chỉ bỏ chỉ mục thừa.
--
-- ---------------------------------------------------------------------
--  VÌ SAO
-- ---------------------------------------------------------------------
--  PG hỏi 27/08/2026: "chắc chắn là có vấn đề gì từ migration cũ, cần loại bỏ ngay".
--  Đúng. Bảng question_attempts đang mang MƯỜI LĂM chỉ mục, và ba trong số đó bị
--  chỉ mục khác phủ hoàn toàn — chúng chỉ tồn tại vì các đợt migration cũ thêm
--  chỉ mục mới mà không gỡ chỉ mục cũ đã bị thay thế.
--
--  Hại ở hai chỗ:
--    • MỖI LẦN em trả lời một câu, PostgreSQL phải cập nhật ĐỦ CẢ 15 chỉ mục.
--    • Chỉ mục cũng chiếm bộ nhớ. Càng nhiều chỉ mục thừa, phần dữ liệu thật càng
--      khó nằm lại trong bộ nhớ đệm của máy chủ — và lúc đó MỌI câu đọc đều phải
--      xuống đĩa. Đây là kiểu chậm "cái gì cũng chậm", nặng dần theo thời gian.
--
--  Bỏ đi KHÔNG mất khả năng tìm kiếm nào: mỗi chỉ mục bị bỏ đều có một chỉ mục
--  RỘNG HƠN với cùng các cột dẫn đầu, nên PostgreSQL dùng chỉ mục rộng đó thay thế.
-- =====================================================================


-- =====================================================================
--  PHẦN 0 — CANH GÁC
-- =====================================================================
do $canhgac$
begin
  if to_regprocedure('phien_ban_ghi_luot()') is null then
    raise exception 'Kho này chưa có hàm phien_ban_ghi_luot(). Chạy V13 → V19 trước đã.';
  end if;
  if phien_ban_ghi_luot() < 19 then
    raise exception 'Kho đang ở bản %, cần ít nhất 19. Chạy V19 trước đã.', phien_ban_ghi_luot();
  end if;
  -- ⚠️ CHỈ BỎ KHI CÁI THAY THẾ ĐÃ CÓ THẬT. Bỏ nhầm lúc chưa có chỉ mục rộng hơn là
  -- biến một câu tìm nhanh thành một lượt quét cả bảng — đúng thứ file này chống lại.
  if not exists (select 1 from pg_indexes where indexname = 'idx_attempts_student_word_time') then
    raise exception 'Chưa có idx_attempts_student_word_time — chưa được bỏ idx_attempts_student_word.';
  end if;
  if not exists (select 1 from pg_indexes where indexname = 'ix_attempt_hs_thoigian') then
    raise exception 'Chưa có ix_attempt_hs_thoigian — chưa được bỏ idx_attempts_student_time.';
  end if;
  if not exists (select 1 from pg_indexes where indexname = 'idx_attempts_session') then
    raise exception 'Chưa có idx_attempts_session — chưa được bỏ ix_attempt_phien.';
  end if;
end $canhgac$;


-- =====================================================================
--  PHẦN 1 — BỎ BA CHỈ MỤC THỪA
-- =====================================================================

-- 1) (student_id, word_id)
--    đã nằm gọn trong (student_id, word_id, answered_at desc) — cùng cột dẫn đầu.
drop index if exists idx_attempts_student_word;

-- 2) (student_id, answered_at)
--    đã nằm gọn trong (student_id, answered_at desc, id).
--    ⚠️ Chiều desc không thành vấn đề: PostgreSQL đọc ngược chỉ mục được.
drop index if exists idx_attempts_student_time;

-- 3) (session_id) where session_id is not null
--    TRÙNG HOÀN TOÀN với idx_attempts_session — hai lần tạo cùng một chỉ mục,
--    chỉ khác cái tên, ở hai đợt migration khác nhau.
drop index if exists ix_attempt_phien;


-- =====================================================================
--  PHẦN 2 — DỌN LẠI THỐNG KÊ
-- =====================================================================
-- Sau khi đổi bộ chỉ mục, bảo PostgreSQL đọc lại số liệu thống kê để nó chọn đúng
-- kế hoạch cho những câu hỏi sau. Không có bước này thì nó còn chọn theo số cũ.
analyze question_attempts;


-- =====================================================================
--  PHẦN 3 — BÁO PHIÊN BẢN
-- =====================================================================
create or replace function phien_ban_ghi_luot() returns int
language sql immutable as $v$ select 20 $v$;

grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;

do $xong$
begin
  raise notice 'V20 ĐÃ CÀI XONG. Đã bỏ 3 chỉ mục thừa. Không dòng dữ liệu nào bị sửa.';
end $xong$;
