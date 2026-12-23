with ngay_hoc as (
  select s.student_id, s.session_date as d,
         bool_or(s.kind in ('exercise','daily_review')) as co_bai,
         bool_or(s.kind = 'flashcard') as co_the,
         bool_or(s.kind = 'flow') as dau_chuoi
  from study_sessions s
  where s.session_date >= (now() at time zone 'Asia/Ho_Chi_Minh')::date - 20
  group by 1, 2
),
cau as (
  select student_id, (answered_at at time zone 'Asia/Ho_Chi_Minh')::date as d, count(*) as n
  from question_attempts
  where answered_at >= now() - interval '21 days'
  group by 1, 2
)
select st.display_name as em,
       count(*) filter (where h.co_bai)                                  as ngay_mo_bai,
       count(*) filter (where coalesce(c.n,0) >= 10)                     as ngay_du_10_cau,
       count(*) filter (where h.co_bai and coalesce(c.n,0) = 0)          as ngay_mo_bai_ma_0_cau_luu,
       count(*) filter (where h.co_the and not h.co_bai)                 as ngay_chi_lat_the,
       count(*) filter (where h.dau_chuoi)                               as ngay_dat_chuoi,
       max(h.d) filter (where h.co_bai)                                  as lan_cuoi_mo_bai
from students st
left join ngay_hoc h on h.student_id = st.id
left join cau c on c.student_id = st.id and c.d = h.d
where st.is_active
group by st.display_name
order by ngay_mo_bai_ma_0_cau_luu desc, ngay_mo_bai desc;
