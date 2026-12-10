select
  (select stats_reset::date from pg_stat_statements_info) as dem_tu_ngay,
  round(mean_exec_time::numeric, 1)          as trung_binh_ms,
  calls                                      as so_lan_goi,
  round(total_exec_time::numeric / 1000, 1)  as tong_giay,
  round(rows::numeric / greatest(calls, 1))  as dong_moi_lan,
  left(regexp_replace(query, '\s+', ' ', 'g'), 180) as cau_truy_van,
  right(regexp_replace(query, '\s+', ' ', 'g'), 160) as cuoi_cau
from pg_stat_statements
where query ilike '%public%'
  and query not ilike '%pg_stat_statements%'
order by total_exec_time desc
limit 20;
