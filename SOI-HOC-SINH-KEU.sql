-- ============================================================
-- SOI-HOC-SINH-KEU.sql — CHỈ ĐỌC, không sửa gì trong kho.
-- Dùng khi em kêu "em có học mà web ghi không có hoạt động".
--
-- Cách dùng: Supabase → SQL Editor → dán CẢ file → Run.
-- Đổi tên em ở dòng có chữ  'TEN_EM'  (gõ một phần tên cũng được).
-- Chụp màn hình kết quả gửi lại.
--
-- Vì sao: biểu đồ của thầy đếm số CÂU TRẢ LỜI đã lưu. Bảng dưới đặt cạnh nhau
-- ba thứ của từng ngày: em có MỞ BUỔI HỌC không · có CÂU TRẢ LỜI nào được LƯU
-- không · có được dấu CHUỖI không. Mở buổi BÀI/ÔN mà 0 câu lưu = web ghi hụt
-- (lỗi của web, không phải em lười). Không mở buổi nào = em chưa vào học hôm đó.
--
-- ⚠️ THẺ GHI NHỚ (flashcard) KHÔNG BAO GIỜ SINH CÂU TRẢ LỜI — luật đã chốt. Nên
-- buổi thẻ tách riêng (buoi_the, the_lat): em chỉ lật thẻ cả ngày thì cột câu
-- bằng 0 là ĐÚNG, không phải web ghi hụt. (Bản đầu gộp chung → đọc nhầm.)
-- ⚠️ Cột ma_em: hai dòng CÙNG TÊN mà khác ma_em = em có HAI TÀI KHOẢN. Thầy
-- đang xem tài khoản cũ, em học ở tài khoản mới → trang thầy "không hoạt động".
-- ============================================================
with em as (
  select id, display_name, username, created_at from students
  where display_name ilike '%' || 'TEN_EM' || '%'
),
ngay as (
  select generate_series((now() at time zone 'Asia/Ho_Chi_Minh')::date - 20,
                         (now() at time zone 'Asia/Ho_Chi_Minh')::date, '1 day')::date as d
),
phien as (
  select s.student_id, s.session_date as d,
         count(*) filter (where s.kind in ('exercise','daily_review'))                         as buoi_mo,
         count(*) filter (where s.kind in ('exercise','daily_review') and s.status='completed') as buoi_xong,
         string_agg(distinct s.kind, ',') filter (where s.kind in ('exercise','daily_review'))  as loai_buoi,
         count(*) filter (where s.kind = 'flashcard')                                          as buoi_the,
         bool_or(s.kind = 'flow')  as dau_chuoi,
         bool_or(s.kind = 'visit') as ngay_ranh
  from study_sessions s join em on em.id = s.student_id
  group by 1, 2
),
cau as (
  select a.student_id, (a.answered_at at time zone 'Asia/Ho_Chi_Minh')::date as d,
         count(*) as cau_luu,
         count(*) filter (where a.result = 'correct') as cau_dung,
         string_agg(distinct a.exercise_kind, ',') as dang_bai
  from question_attempts a join em on em.id = a.student_id
  where a.answered_at >= now() - interval '21 days'
  group by 1, 2
),
the as (
  select f.student_id, (f.marked_at at time zone 'Asia/Ho_Chi_Minh')::date as d, count(*) as the_lat
  from flashcard_marks f join em on em.id = f.student_id
  where f.marked_at >= now() - interval '21 days'
  group by 1, 2
)
select em.display_name as em, left(em.id::text, 8) as ma_em, em.username,
       ngay.d as ngay,
       coalesce(p.buoi_mo, 0)   as buoi_mo,
       coalesce(p.buoi_xong, 0) as buoi_xong,
       p.loai_buoi,
       coalesce(c.cau_luu, 0)   as cau_luu,
       c.cau_dung, c.dang_bai,
       coalesce(p.buoi_the, 0)  as buoi_the,
       coalesce(t.the_lat, 0)   as the_lat,     -- số thẻ lật LẦN ĐẦU hôm đó
       coalesce(p.dau_chuoi, false) as dau_chuoi,
       coalesce(p.ngay_ranh, false) as ngay_ranh
from em cross join ngay
left join phien p on p.student_id = em.id and p.d = ngay.d
left join cau   c on c.student_id = em.id and c.d = ngay.d
left join the   t on t.student_id = em.id and t.d = ngay.d
order by em.display_name, ma_em, ngay.d desc;
