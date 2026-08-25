-- =====================================================================
--  SOI KHO TRƯỚC VÀ SAU KHI CHẠY V15 — CHỈ ĐỌC
--  Ngày: 24/08/2026
--
--  File này KHÔNG SỬA GÌ CẢ. Dán cả file vào Supabase → SQL Editor → Run.
--  Chạy bao nhiêu lần cũng được, bất cứ lúc nào.
--
--  DÙNG KHI NÀO:
--    • TRƯỚC khi chạy V15 — xem kho có dữ liệu trùng làm V15 không tạo được
--      chỉ mục không.
--    • SAU khi chạy V15  — xem đã lên đúng phiên bản và chỉ mục đã có chưa.
--
--  ⚠️ V15 KHÔNG tự xoá hay gộp buổi học trùng. Đó là dữ liệu học thật của các em,
--  máy không được tự quyết. File này chỉ LIỆT KÊ ra để PG tự nhìn rồi quyết.
-- =====================================================================


-- ---------------------------------------------------------------------
--  1. ĐANG Ở PHIÊN BẢN NÀO
-- ---------------------------------------------------------------------
select 'Phiên bản hàm ghi' as muc,
       phien_ban_ghi_luot()::text as gia_tri,
       case phien_ban_ghi_luot()
         when 15 then 'OK — đã chạy V15'
         when 14 then 'CHƯA chạy V15 (đang ở V14)'
         else 'Lạ — nên xem lại' end as ket_luan;


-- ---------------------------------------------------------------------
--  2. HAI CỘT MỚI ĐÃ CÓ CHƯA
-- ---------------------------------------------------------------------
select 'Cột question_attempts.' || c as muc,
       case when exists (
         select 1 from information_schema.columns
          where table_name = 'question_attempts' and column_name = c)
       then 'đã có' else 'CHƯA CÓ' end as ket_luan
  from unnest(array['item_index', 'sense_id']) c;


-- ---------------------------------------------------------------------
--  3. BA CHỈ MỤC QUAN TRỌNG
-- ---------------------------------------------------------------------
-- uq_attempt_o_cau      (V15) — một ô câu + một từ = nhiều nhất một dòng
-- uq_phien_on_moi_ngay  (V14) — một em + một mục + một ngày = một buổi ôn
-- uq_attempt_idem       (V14) — chống ghi trùng khi em bấm lại vì mạng treo
select 'Chỉ mục ' || i as muc,
       case when exists (select 1 from pg_indexes where indexname = i)
            then 'đã có' else 'CHƯA CÓ — xem mục 4 và 5 bên dưới' end as ket_luan
  from unnest(array['uq_attempt_o_cau', 'uq_phien_on_moi_ngay', 'uq_attempt_idem']) i;


-- ---------------------------------------------------------------------
--  4. CÓ HAI DÒNG TRẢ LỜI CHO CÙNG MỘT Ô CÂU KHÔNG
-- ---------------------------------------------------------------------
-- Nếu bảng này CÓ dòng, chỉ mục uq_attempt_o_cau sẽ không tạo được. V15 vẫn chạy
-- xong mọi phần khác và in lời nhắc, không hỏng gì cả.
--
-- Nhìn cột so_dong: 2 nghĩa là cùng một ô câu của cùng một từ có hai dòng trả
-- lời — thường do hai tab cùng gửi. Giữ dòng nào là quyền của PG.
select 'Ô câu có nhiều hơn một dòng trả lời' as muc,
       a.session_id, a.item_index, a.word_id, w.term, count(*) as so_dong,
       min(a.answered_at) as lan_dau, max(a.answered_at) as lan_cuoi
  from question_attempts a
  left join vocab_words w on w.id = a.word_id
 where a.session_id is not null and a.item_index is not null
 group by a.session_id, a.item_index, a.word_id, w.term
having count(*) > 1
 order by count(*) desc, max(a.answered_at) desc
 limit 100;


-- ---------------------------------------------------------------------
--  5. CÓ HAI BUỔI ÔN TRÙNG NHAU KHÔNG
-- ---------------------------------------------------------------------
-- Đây là thứ làm V14 không tạo được chỉ mục chống trùng buổi. Kết quả bị chia
-- đôi giữa hai buổi nên không buổi nào đủ câu để tính "xong hôm nay".
select 'Buổi ôn trùng' as muc,
       s.student_id, st.display_name, s.session_date, s.mode, s.round_no,
       count(*) as so_buoi,
       string_agg(s.id::text || ' (' || s.status || ')', ' · ' order by s.created_at) as cac_buoi
  from study_sessions s
  left join students st on st.id = s.student_id
 where s.kind = 'daily_review'
 group by s.student_id, st.display_name, s.session_date, s.mode, s.round_no
having count(*) > 1
 order by s.session_date desc
 limit 100;


-- ---------------------------------------------------------------------
--  6. BAO NHIÊU DÒNG CŨ ĐÃ SUY RA ĐƯỢC SỐ THỨ TỰ Ô
-- ---------------------------------------------------------------------
-- V15 chỉ điền khi CHẮC CHẮN (đọc được từ mã lượt, hoặc từ chỉ xuất hiện một lần
-- trong buổi). Chỗ mơ hồ để trống — thà thiếu còn hơn bịa.
--
-- Dòng còn trống KHÔNG phải lỗi: buổi nào mọi dòng đều trống thì V15 tự dùng lại
-- cách đếm cũ cho riêng buổi đó.
select 'Dòng trả lời trong buổi học' as muc,
       count(*) filter (where item_index is not null) as co_so_thu_tu_o,
       count(*) filter (where item_index is null)     as chua_suy_ra_duoc,
       count(*)                                       as tong
  from question_attempts
 where session_id is not null;


-- ---------------------------------------------------------------------
--  7. BUỔI ĐANG DỞ MÀ THẬT RA ĐÃ LÀM ĐỦ (hoặc ngược lại)
-- ---------------------------------------------------------------------
-- Cột `kho_noi_xong` là câu trả lời của chính hàm V15. So với cột `trang_thai`:
--   in_progress + kho_noi_xong = true  → buổi bị kẹt, đáng lẽ đã xong
--   completed  + kho_noi_xong = false → buổi đóng sớm (lỗi V14 để lại)
-- V15 KHÔNG tự sửa mấy dòng này — đó là lịch sử học thật.
select 'Buổi lệch trạng thái' as muc,
       s.id, st.display_name, s.session_date, s.mode, s.status as trang_thai,
       jsonb_array_length(coalesce(s.question_order, '[]'::jsonb)) as so_o,
       (phien_con_thieu(s.id)->>'xong')::boolean as kho_noi_xong
  from study_sessions s
  left join students st on st.id = s.student_id
 where s.kind = 'daily_review'
   and s.session_date >= current_date - 30
   and ((s.status = 'in_progress' and (phien_con_thieu(s.id)->>'xong')::boolean)
     or (s.status = 'completed'   and not (phien_con_thieu(s.id)->>'xong')::boolean))
 order by s.session_date desc
 limit 100;
