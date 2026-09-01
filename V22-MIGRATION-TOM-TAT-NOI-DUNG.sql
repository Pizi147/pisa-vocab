-- =====================================================================
--  V22 — MỘT HÀM TÓM TẮT NỘI DUNG, ĐỂ CHUÔNG HỎI MỘT LƯỢT THAY VÌ MƯỜI HAI
-- =====================================================================
--  ⚠️ CHƯA CHẠY TRÊN KHO THẬT. Hỏi kho:  select phien_ban_ghi_luot();  → 21 là chưa.
--
--  DÁN CẢ FILE vào Supabase → SQL Editor → Run. Chạy lại nhiều lần cũng không sao.
--  KHÔNG sửa một dòng dữ liệu nào. Chỉ THÊM một hàm CHỈ ĐỌC.
--
-- ---------------------------------------------------------------------
--  VÌ SAO
-- ---------------------------------------------------------------------
--  PG gửi ảnh bảng mạng 31/08/2026: trang thầy/cô 124 lượt gọi, xong sau 3 PHÚT.
--  Đo lại bằng máy trên đúng cỡ dữ liệu của PG (32 em · 3.000 từ · 25 bộ):
--  MỞ trang thầy/cô tốn 22 lượt, và **20 trong 22 lượt ấy là của cái chuông**.
--
--  Chuông quét ba bảng, mỗi bảng 3.000 dòng, mỗi bảng 4 lượt vì PostgREST cắt
--  cứng 1000 dòng một lượt:
--
--       questions    (id, word_id, sense_id, is_active)     4 lượt
--       vocab_words  (id, term, set_id)                     4 lượt
--       word_senses  (id, word_id, definition, ...)         4 lượt
--
--  Nó quét cả ba chỉ để trả lời ba câu hỏi ĐẾM:
--       • từ nào chưa có nghĩa nào?
--       • từ nào chưa có câu nào trong kho?
--       • từ nhiều nghĩa nào còn nghĩa chưa gắn câu riêng?
--
--  Đếm là việc của kho, không phải việc của trình duyệt.
--
-- ---------------------------------------------------------------------
--  MẸO THOÁT CHỐT 1000 DÒNG — GIỐNG HỆT V21
-- ---------------------------------------------------------------------
--  Chốt "Max rows" đếm SỐ DÒNG trả về. Một hàm trả về MỘT dòng duy nhất — mà dòng
--  ấy chứa cả một mảng JSON hàng nghìn phần tử — thì chỉ là 1 dòng, không bị cắt.
--  Nhờ vậy: 12 lượt đi mạng gộp lại còn 1.
--
--  ⚠️ HÀM NÀY CỐ TÌNH KHÔNG BIẾT LUẬT NGHIỆP VỤ NÀO CẢ. Nó chỉ ĐẾM và GOM.
--  Ngưỡng "ít câu quá thì cảnh báo" (low_question_warning), luật "từ chỉ khác từ
--  loại thì bỏ qua" (kieuDaNghia) — tất cả vẫn nằm nguyên trong JavaScript.
--  Chép luật xuống SQL là mở đường cho hai bản lệch nhau, và dự án này đã trả giá
--  cho đúng lỗi ấy rồi (xem chú thích ở recordAttempt trong engine3.js).
--
--  ⚠️ WEB VẪN CHẠY ĐƯỢC KHI CHƯA CHẠY FILE NÀY. Không thấy hàm thì web tự quay về
--  lối quét ba bảng như cũ — chỉ là chậm. Chuông trang thầy/cô sẽ nhắc, và nhắc
--  ĐÚNG mức: đây là file CHỈ VỀ TỐC ĐỘ, không mất kết quả học nào
--  (xem KHO_BAN_CHI_TOC_DO trong engine3.js).
--
--  ⚠️ KHÔNG có ngày giờ nào trong file này, nên không có bẫy múi giờ như V21.
-- =====================================================================


-- =====================================================================
--  PHẦN 0 — CANH GÁC
-- =====================================================================
do $canhgac$
begin
  if to_regprocedure('phien_ban_ghi_luot()') is null then
    raise exception 'Kho này chưa có hàm phien_ban_ghi_luot(). Chạy V13 → V21 trước đã.';
  end if;
  if phien_ban_ghi_luot() < 21 then
    raise exception 'Kho đang ở bản %, cần ít nhất 21. Chạy V21 trước đã.', phien_ban_ghi_luot();
  end if;
  -- Hàm đọc cột sense_id của bảng questions (có từ V4). Thiếu cột thì hàm sẽ nổ
  -- lúc GỌI chứ không phải lúc tạo — bắt ngay ở đây cho biết đường mà chạy.
  if not exists (select 1 from information_schema.columns
                 where table_name = 'questions' and column_name = 'sense_id') then
    raise exception 'Bảng questions chưa có cột sense_id. Chạy V4-MIGRATION-1.sql trước đã.';
  end if;
end $canhgac$;


-- =====================================================================
--  PHẦN 1 — TÓM TẮT NỘI DUNG TỪNG TỪ
-- =====================================================================
--  Trả về mảng, mỗi phần tử là MỘT TỪ:
--
--    { id, set_id, term,
--      so_cau : số câu ĐANG BẬT của từ này,
--      nghia  : [ { id, definition, part_of_speech, co_cau } ] }
--
--  `co_cau` = nghĩa này đã có ít nhất một câu ĐANG BẬT gắn riêng vào nó.
--
--  Cỡ thật: 3.000 từ ≈ vài trăm KB, nén lại còn vài chục — rẻ hơn hẳn ba lượt quét
--  bảng, và quan trọng hơn: **một** vòng đi-về thay vì mười hai.
--
--  ⚠️ DÙNG CTE + LEFT JOIN, KHÔNG dùng truy vấn con lồng trong từng dòng.
--  Truy vấn con lồng sẽ chạy lại một lần cho MỖI từ (3.000 lần), và nó phụ thuộc
--  vào việc có đúng chỉ mục hay không. Ba lượt quét gộp bằng hash join thì không.
create or replace function tom_tat_noi_dung_tu()
returns json
language sql
stable
as $ham$
  with cau_theo_tu as (
    select q.word_id, count(*)::int as n
      from questions q
     where q.is_active
     group by q.word_id
  ),
  nghia_co_cau as (
    select distinct q.sense_id
      from questions q
     where q.is_active and q.sense_id is not null
  ),
  nghia_theo_tu as (
    select s.word_id,
           json_agg(json_build_object(
             'id',             s.id,
             'definition',     s.definition,
             'part_of_speech', s.part_of_speech,
             'co_cau',         (nc.sense_id is not null)
           ) order by s.sort_order, s.id) as ds
      from word_senses s
      left join nghia_co_cau nc on nc.sense_id = s.id
     group by s.word_id
  )
  -- ⚠️ Bí danh `ket`, KHÔNG phải một chữ cái. V21 từng dùng `t` và nó TRÙNG với một
  -- cột tên `t` trong chính truy vấn con, làm json_agg gom nhầm cột thay vì cả dòng.
  select coalesce(json_agg(ket), '[]'::json)
  from (
    select w.id,
           w.set_id,
           w.term,
           coalesce(c.n, 0)          as so_cau,
           coalesce(n.ds, '[]'::json) as nghia
      from vocab_words w
      left join cau_theo_tu   c on c.word_id = w.id
      left join nghia_theo_tu n on n.word_id = w.id
  ) ket;
$ham$;


-- =====================================================================
--  PHẦN 2 — QUYỀN GỌI
-- =====================================================================
-- Hàm chạy với quyền NGƯỜI GỌI (mặc định, KHÔNG security definer), nên nó không
-- cho ai xem thêm thứ gì so với hiện nay: ba bảng này web vốn đã đọc thẳng được.
grant execute on function tom_tat_noi_dung_tu() to anon;
grant execute on function tom_tat_noi_dung_tu() to authenticated;


-- =====================================================================
--  PHẦN 3 — BÁO PHIÊN BẢN
-- =====================================================================
create or replace function phien_ban_ghi_luot() returns int
language sql immutable as $v$ select 22 $v$;

grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;

do $xong$
begin
  raise notice 'V22 ĐÃ CÀI XONG. Thêm 1 hàm chỉ đọc. Không dòng dữ liệu nào bị sửa.';
end $xong$;
