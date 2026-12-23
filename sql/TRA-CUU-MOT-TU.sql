-- ============================================================
-- TRA CỨU LỊCH SỬ MỘT TỪ CỦA MỘT HỌC SINH
-- ============================================================
-- ⚠️ CHỈ ĐỌC. Không sửa gì cả, chạy bao nhiêu lần cũng an toàn.
--
-- Dùng khi nhìn màn hình thấy một con số khó hiểu ("sao từ này 5 ngày nữa mới
-- ôn?") và muốn biết CHÍNH XÁC chuyện gì đã xảy ra với nó.
--
-- CÁCH DÙNG: Supabase → SQL Editor → dán cả file → sửa hai dòng ngay dưới đây
-- → Run. Kết quả ra ba bảng, đọc từ trên xuống.
-- ============================================================

-- ↓↓↓ SỬA HAI DÒNG NÀY ↓↓↓
--    ten_dang_nhap : cột username của học sinh (vd 'pg')
--    tu_can_tra    : chính tả của từ (vd 'sensible')
with tham_so as (
  select 'pg'::text as ten_dang_nhap,
         'sensible'::text as tu_can_tra
),
-- ↑↑↑ SỬA HAI DÒNG TRÊN ↑↑↑

em as (select s.id, s.display_name from students s, tham_so t where s.username = t.ten_dang_nhap),
tu as (select w.id, w.term from vocab_words w, tham_so t where lower(trim(w.term)) = lower(trim(t.tu_can_tra)))

-- ============================================================
-- BẢNG 1 — TÌNH TRẠNG HIỆN TẠI CỦA TỪ
-- ============================================================
-- Đọc cột "chan_doan" trước, nó nói thẳng vấn đề.
select
  '1. TÌNH TRẠNG HIỆN TẠI' as bang,
  em.display_name          as hoc_sinh,
  tu.term                  as tu,
  r.stage                  as bac,
  r.next_review_date       as ngay_on_ke_tiep,
  r.last_result_date       as lan_tra_loi_gan_nhat,
  r.correct_days           as so_ngay_dung,
  r.lapses                 as so_lan_sai,
  r.auto_qua_han           as dang_no,
  r.is_retired, r.self_retired,
  case
    when r.id is null then 'Chưa có dòng nào — em chưa từng đụng tới từ này'
    when r.auto_qua_han then
      'ĐANG NỢ: máy tự đẩy vào vì bộ giao quá hạn, em CHƯA trả lời lần nào. '
      || 'Từ này vào bài ôn MỖI NGÀY bất kể ngày hẹn — ngày hẹn không có ý nghĩa gì.'
    when r.last_result_date is null then 'Có dòng nhưng chưa trả lời lần nào'
    -- lịch tự động: trả lời SAI thì hẹn lại NGAY HÔM SAU
    when r.next_review_date > r.last_result_date + 1
         and r.stage <= 1
      then 'ĐÁNG NGỜ: bậc ' || r.stage || ' mà hẹn tới ' || r.next_review_date
           || ', trong khi lần trả lời gần nhất là ' || r.last_result_date
           || '. Lịch tự động không bao giờ hẹn xa thế ở bậc thấp — nhiều khả năng '
           || 'đã có người bấm "⏭ Bỏ qua 1 tuần" hoặc "📅 Hẹn ngày ôn" bên trang quản trị.'
    else 'Bình thường theo lịch tự động'
  end as chan_doan
from em cross join tu
left join srs_states r on r.student_id = em.id and r.word_id = tu.id

union all

-- ============================================================
-- BẢNG 2 — TỪNG CÂU TRẢ LỜI, MỚI NHẤT TRƯỚC
-- ============================================================
-- Cột "la_luot_dau_ngay" là thứ quyết định: CHỈ lượt đầu ngày mới đổi lịch ôn.
-- Trả lời sai ở lượt 2-3 thì lịch KHÔNG đổi — đó là thiết kế, không phải lỗi.
select
  '2. CÁC LẦN TRẢ LỜI'                     as bang,
  em.display_name                          as hoc_sinh,
  tu.term                                  as tu,
  null::int                                as bac,
  (a.answered_at at time zone 'Asia/Ho_Chi_Minh')::date as ngay_on_ke_tiep,
  null::date                               as lan_tra_loi_gan_nhat,
  null::int                                as so_ngay_dung,
  null::int                                as so_lan_sai,
  a.is_first_of_day                        as dang_no,
  null::boolean, null::boolean,
  'Lúc ' || to_char(a.answered_at at time zone 'Asia/Ho_Chi_Minh', 'HH24:MI DD/MM')
    || ' · ' || a.result
    || ' · dạng bài: ' || coalesce(a.exercise_kind, '(cũ, không ghi dạng)')
    || case when a.is_first_of_day then ' · LƯỢT ĐẦU NGÀY (đổi lịch ôn)'
            else ' · lượt 2-3 (KHÔNG đổi lịch ôn)' end as chan_doan
from em cross join tu
join question_attempts a on a.student_id = em.id and a.word_id = tu.id

union all

-- ============================================================
-- BẢNG 3 — LỊCH ÔN "ĐÁNG LẼ" LÀ NGÀY NÀO
-- ============================================================
-- So ngày hẹn thật với ngày mà lịch tự động sẽ đặt. Lệch nhau = có người sửa tay.
select
  '3. SO VỚI LỊCH TỰ ĐỘNG' as bang,
  em.display_name, tu.term, r.stage,
  r.next_review_date       as ngay_on_ke_tiep,
  r.last_result_date       as lan_tra_loi_gan_nhat,
  null::int, null::int, null::boolean, null::boolean, null::boolean,
  case
    when r.last_result_date is null then 'Chưa trả lời lần nào — chưa có gì để so'
    else 'Lần cuối trả lời ' || r.last_result_date || ', bậc ' || r.stage
       || '. Nếu ĐÚNG thì lịch tự động hẹn cách '
       || (array[1,3,7,14,30])[greatest(1, least(r.stage, 5))] || ' ngày → '
       || (r.last_result_date + (array[1,3,7,14,30])[greatest(1, least(r.stage, 5))])
       || '. Nếu SAI thì hẹn ngay hôm sau → ' || (r.last_result_date + 1)
       || '. Thực tế đang hẹn ' || r.next_review_date || '.'
  end as chan_doan
from em cross join tu
left join srs_states r on r.student_id = em.id and r.word_id = tu.id

order by bang, ngay_on_ke_tiep desc nulls last;
