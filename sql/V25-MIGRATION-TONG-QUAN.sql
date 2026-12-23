do $canhgac$
begin
  if to_regprocedure('phien_ban_ghi_luot()') is null then
    raise exception 'Kho này chưa có hàm phien_ban_ghi_luot(). Chạy V13 → V24 trước đã.';
  end if;
  if phien_ban_ghi_luot() < 24 then
    raise exception 'Kho đang ở bản %, cần ít nhất 24. Chạy V24 trước đã.', phien_ban_ghi_luot();
  end if;
end $canhgac$;
create or replace function tom_tat_tong_quan()
returns json
language sql
stable
as $ham$
  with hom as (
    select (now() at time zone 'Asia/Ho_Chi_Minh')::date as d
  ),
  dau as (
    select distinct ss.student_id, ss.session_date as ngay
    from study_sessions ss, hom
    where ss.kind in ('flow', 'visit') and ss.session_date >= hom.d - 30
  ),
  tu as (
    select s.student_id,
           coalesce(s.auto_qua_han, false) as no,
           s.stage >= 1 and not coalesce(s.auto_qua_han, false)
             and not (coalesce(s.is_retired, false) and not coalesce(s.self_retired, false))
             and s.hoan_tat_bac_5 is null as dang_hoc,
           case when s.stage >= 1
                 and not (coalesce(s.is_retired, false) and not coalesce(s.self_retired, false))
                 and s.hoan_tat_bac_5 is null
                 and hom.d - s.next_review_date >= 0
                then hom.d - s.next_review_date end as tre
    from srs_states s, hom
  ),
  moc as (
    select e.student_id,
           exists (select 1 from dau where dau.student_id = e.student_id and dau.ngay = hom.d) as hom_nay,
           coalesce((select min(k) from generate_series(1, 30) k
                      where not exists (select 1 from dau where dau.student_id = e.student_id and dau.ngay = hom.d - k)) - 1, 30) as n
    from (select distinct student_id from srs_states) e, hom
  )
  select coalesce(json_agg(ket), '[]'::json)
  from (
    select tu.student_id,
           count(*) filter (where tu.tre is not null)::int as den_han,
           count(*) filter (where tu.tre > 0 and (tu.no or not (moc.hom_nay or tu.tre <= moc.n)))::int as qua_han_that,
           count(*) filter (where tu.tre > 0 and not tu.no and (moc.hom_nay or tu.tre <= moc.n))::int as cho_toi_luot,
           count(*) filter (where tu.dang_hoc)::int as dang_hoc
    from tu join moc on moc.student_id = tu.student_id
    group by tu.student_id
  ) ket;
$ham$;
grant execute on function tom_tat_tong_quan() to anon;
grant execute on function tom_tat_tong_quan() to authenticated;
create or replace function phien_ban_ghi_luot() returns int
language sql immutable as $v$ select 25 $v$;
grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;
do $xong$
begin
  raise notice 'V25 ĐÃ CÀI XONG. Trang Tổng quan của thầy/cô nay nhận số đã tính sẵn cho từng em, không tải cả bảng srs_states. Không đổi dữ liệu học của em nào.';
end $xong$;
