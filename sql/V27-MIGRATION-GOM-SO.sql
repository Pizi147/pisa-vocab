do $canhgac$
begin
  if to_regprocedure('phien_ban_ghi_luot()') is null then
    raise exception 'Kho này chưa có hàm phien_ban_ghi_luot(). Chạy V13 → V26 trước đã.';
  end if;
  if phien_ban_ghi_luot() < 26 then
    raise exception 'Kho đang ở bản %, cần ít nhất 26. Chạy V26 trước đã.', phien_ban_ghi_luot();
  end if;
end $canhgac$;
create or replace function srs_gon(p_hom_nay date)
returns json
language sql
stable
as $ham$
  with tt as materialized (
    select s.id, s.student_id, s.word_id, w.set_id,
           coalesce(s.stage, 0) as stage, s.correct_days, s.lapses,
           s.is_retired, s.self_retired, s.next_review_date, s.auto_qua_han,
           s.hoan_tat_bac_5, s.recover_stage, s.lan_quen_cuoi,
           coalesce(s.is_retired, false) and not coalesce(s.self_retired, false) as nghi,
           coalesce(s.self_retired, false)
             or (not coalesce(s.is_retired, false)
                 and (coalesce(s.stage, 0) < 1
                      or coalesce(s.auto_qua_han, false)
                      or (s.hoan_tat_bac_5 is null and coalesce(s.next_review_date <= p_hom_nay, false)))) as viec
      from srs_states s
      join vocab_words w on w.id = s.word_id
  ),
  bo_han as (
    select distinct set_id from vocab_set_assignments
     where deadline is not null and not coalesce(deadline_done, false)
  ),
  gom as materialized (
    select student_id, case when set_id in (select set_id from bo_han) then set_id end as set_id, stage, nghi as is_retired,
           hoan_tat_bac_5 is not null as hoan_tat_bac_5, count(*)::int as n
      from tt
     where not viec
     group by 1, 2, 3, 4, 5
  )
  select json_build_object(
    'dong', coalesce((
      select json_agg(d) from (
        select id, student_id, word_id, stage, correct_days, lapses, is_retired, self_retired,
               to_char(next_review_date, 'YYYY-MM-DD') as next_review_date,
               auto_qua_han, hoan_tat_bac_5, recover_stage,
               to_char(lan_quen_cuoi, 'YYYY-MM-DD') as lan_quen_cuoi
          from tt
         where viec
         order by student_id, id) d
    ), '[]'::json),
    'gom', coalesce((
      select json_agg(g) from (select * from gom order by student_id, set_id) g
    ), '[]'::json),
    'thieu', coalesce((
      select json_agg(t) from (
        select c.student_id, w.id as word_id
          from (select distinct student_id, set_id from gom
                 where set_id in (select a.set_id from vocab_set_assignments a
                                   where a.deadline < p_hom_nay and not coalesce(a.deadline_done, false))) c
          join vocab_words w on w.set_id = c.set_id
         where not exists (select 1 from srs_states s where s.student_id = c.student_id and s.word_id = w.id)) t
    ), '[]'::json)
  );
$ham$;
create or replace function tu_sap_het_cau(p_moc timestamptz, p_gop json, p_tu_fod timestamptz, p_so int, p_nguong int)
returns json
language sql
stable
as $ham$
  with cau as (
    select word_id, count(*)::int as n from questions where is_active group by word_id
  ),
  dung as (
    select t.s, t.w, json_object_agg(t.k, t.n) as k, max(t.n) as nhieu
      from json_to_recordset(cau_dung_gan_day(p_moc, p_gop)) as t(s uuid, w uuid, k text, n int)
     group by t.s, t.w
  ),
  hoc as materialized (
    select s.id, s.student_id, s.word_id, s.stage, coalesce(s.correct_days, 0) as correct_days, d.k,
           c.n <= p_nguong and coalesce(d.nhieu, 0) < c.n as chac
      from srs_states s
      join cau c on c.word_id = s.word_id
      left join dung d on d.s = s.student_id and d.w = s.word_id
     where s.stage > 0
       and not (coalesce(s.is_retired, false) and not coalesce(s.self_retired, false))
       and c.n - coalesce(d.nhieu, 0) <= p_nguong
  )
  select json_build_object(
    'tu', coalesce((
      select json_agg(x) from (
        select h.student_id as s, h.word_id as w, h.stage as b, h.correct_days as c, h.k, f.t, f.d
          from hoc h
          cross join lateral (
            select count(*)::int as t, count(*) filter (where y.result = 'correct')::int as d
              from (select a.result from question_attempts a
                     where a.student_id = h.student_id and a.word_id = h.word_id
                       and a.is_first_of_day and a.answered_at >= p_tu_fod
                     order by a.answered_at desc
                     limit greatest(1, p_so)) y) f
         where not h.chac
         order by h.student_id, h.id) x
    ), '[]'::json),
    'it', coalesce((
      select json_agg(x) from (
        select h.student_id as s, count(*)::int as n,
               (array_agg(h.word_id order by h.id))[1:4] as w
          from hoc h
         where h.chac
         group by h.student_id) x
    ), '[]'::json)
  );
$ham$;
create or replace function luot_theo_tu(p_student uuid, p_so int, p_ca_game boolean, p_moc7 timestamptz, p_tu timestamptz)
returns json
language sql
stable
as $ham$
  with l as materialized (
    select a.id, a.word_id, a.question_id, a.exercise_kind, a.result, a.answered_at,
           coalesce(a.is_first_of_day, false) as dau,
           row_number() over (partition by a.word_id, coalesce(a.is_first_of_day, false)
                              order by a.answered_at desc, a.id) as rn
      from question_attempts a
     where a.student_id = p_student
       and (p_ca_game or a.exercise_kind is distinct from 'game')
  )
  select json_build_object(
    'tu', coalesce((
      select json_agg(x) from (
        select word_id as w,
               count(*) filter (where result = 'correct')::int as d,
               count(*) filter (where result = 'wrong')::int as s,
               count(*) filter (where result = 'skipped')::int as b,
               count(*) filter (where dau)::int as n,
               coalesce(json_agg(result = 'correct' order by rn)
                        filter (where dau and rn <= greatest(1, p_so)), '[]'::json) as f,
               coalesce(bool_or(dau and answered_at >= p_moc7), false) as t7,
               coalesce(bool_or(dau and answered_at < p_moc7
                                and answered_at >= p_moc7 - interval '168 hours'), false) as t14
          from l
         group by word_id) x
    ), '[]'::json),
    'gan', coalesce((
      select json_agg(x) from (
        select question_id, exercise_kind, result, answered_at
          from l
         where answered_at >= p_tu
         order by answered_at desc, id) x
    ), '[]'::json)
  );
$ham$;
create or replace function tu_cua_bo(p_bo uuid[])
returns json
language sql
stable
as $ham$
  select coalesce(json_agg(x), '[]'::json)
    from (
      select w.id, w.term, w.phonetic, w.set_id,
             coalesce(n.ds, '[]'::json) as word_senses
        from vocab_words w
        left join lateral (
          select json_agg(json_build_object('definition', d.definition, 'sort_order', d.sort_order)
                          order by d.sort_order, d.id) as ds
            from word_senses d
           where d.word_id = w.id) n on true
       where w.set_id = any(p_bo)
       order by w.term, w.id) x;
$ham$;
grant execute on function srs_gon(date) to anon;
grant execute on function srs_gon(date) to authenticated;
grant execute on function tu_sap_het_cau(timestamptz, json, timestamptz, int, int) to anon;
grant execute on function tu_sap_het_cau(timestamptz, json, timestamptz, int, int) to authenticated;
grant execute on function luot_theo_tu(uuid, int, boolean, timestamptz, timestamptz) to anon;
grant execute on function luot_theo_tu(uuid, int, boolean, timestamptz, timestamptz) to authenticated;
grant execute on function tu_cua_bo(uuid[]) to anon;
grant execute on function tu_cua_bo(uuid[]) to authenticated;
create or replace function phien_ban_ghi_luot() returns int
language sql immutable as $v$ select 27 $v$;
grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;
do $xong$
begin
  raise notice 'V27 ĐÃ CÀI XONG. Chuông, Lớp & Học sinh, Tiến độ của thầy/cô và Tiến độ của em nay nhận số đã gom sẵn. Thêm 4 hàm chỉ đọc, không đổi dữ liệu học của em nào.';
end $xong$;
