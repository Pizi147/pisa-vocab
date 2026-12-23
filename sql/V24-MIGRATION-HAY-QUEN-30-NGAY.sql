do $canhgac$
begin
  if to_regprocedure('phien_ban_ghi_luot()') is null then
    raise exception 'Kho này chưa có hàm phien_ban_ghi_luot(). Chạy V13 → V23 trước đã.';
  end if;
  if phien_ban_ghi_luot() < 23 then
    raise exception 'Kho đang ở bản %, cần ít nhất 23. Chạy V23 trước đã.', phien_ban_ghi_luot();
  end if;
  if not exists (select 1 from information_schema.columns
                  where table_name = 'srs_states' and column_name = 'hoan_tat_bac_5') then
    raise exception 'Bảng srs_states chưa có cột hoan_tat_bac_5. Chạy V17 trước đã.';
  end if;
end $canhgac$;
alter table srs_states add column if not exists lan_quen_cuoi date;
update srs_states s
   set lan_quen_cuoi = q.ngay
  from (select student_id, word_id,
               max((answered_at at time zone 'Asia/Ho_Chi_Minh')::date) as ngay
          from question_attempts
         where is_first_of_day and result <> 'correct'
         group by student_id, word_id) q
 where s.lan_quen_cuoi is null
   and coalesce(s.lapses, 0) > 0
   and q.student_id = s.student_id
   and q.word_id = s.word_id;
create or replace function ghi_luot_tra_loi_v15(
  p_student    uuid,
  p_session    uuid,
  p_word       uuid,
  p_question   uuid,
  p_kind       text,
  p_result     text,
  p_srs        jsonb,
  p_next_index int,
  p_done       boolean,
  p_idem       text,
  p_item_index int,
  p_sense_id   uuid
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_first     boolean := true;
  v_cu        question_attempts%rowtype;
  v_tt        jsonb;
  v_o_xong    boolean := true;
  v_idx       int;
  v_status    text;
  v_updated   int;
begin
  if p_student is null or p_word is null then
    raise exception 'Thiếu mã học sinh hoặc mã từ';
  end if;
  if p_idem is not null then
    select * into v_cu from question_attempts
     where student_id = p_student and idem_key = p_idem limit 1;
    if found then
      v_tt := phien_con_thieu(p_session);
      select current_index, status into v_idx, v_status
        from study_sessions where id = p_session;
      return jsonb_build_object('first_of_day', v_cu.is_first_of_day,
                                'persisted', true, 'trung_lap', true,
                                'o_xong', true,
                                'phien_xong', coalesce(v_tt->>'xong', 'false')::boolean,
                                'con_thieu', coalesce(v_tt->'thieu', '[]'::jsonb),
                                'current_index', v_idx, 'status', v_status, 'v', 15);
    end if;
  end if;
  begin
    insert into question_attempts
      (student_id, word_id, question_id, session_id, exercise_kind, result,
       is_first_of_day, idem_key, item_index, sense_id)
    values (p_student, p_word, p_question, p_session, p_kind, p_result,
            true, p_idem, p_item_index, p_sense_id);
  exception
    when unique_violation then
      if p_idem is not null and exists (select 1 from question_attempts
            where student_id = p_student and idem_key = p_idem) then
        select * into v_cu from question_attempts
         where student_id = p_student and idem_key = p_idem limit 1;
        v_tt := phien_con_thieu(p_session);
        select current_index, status into v_idx, v_status
          from study_sessions where id = p_session;
        return jsonb_build_object('first_of_day', v_cu.is_first_of_day,
                                  'persisted', true, 'trung_lap', true,
                                  'o_xong', true,
                                  'phien_xong', coalesce(v_tt->>'xong', 'false')::boolean,
                                  'con_thieu', coalesce(v_tt->'thieu', '[]'::jsonb),
                                  'current_index', v_idx, 'status', v_status, 'v', 15);
      end if;
      if p_session is not null and p_item_index is not null
         and exists (select 1 from question_attempts
                      where session_id = p_session and item_index = p_item_index
                        and word_id = p_word) then
        select * into v_cu from question_attempts
         where session_id = p_session and item_index = p_item_index
           and word_id = p_word limit 1;
        v_tt := phien_con_thieu(p_session);
        select current_index, status into v_idx, v_status
          from study_sessions where id = p_session;
        return jsonb_build_object('first_of_day', v_cu.is_first_of_day,
                                  'persisted', true, 'trung_lap', true,
                                  'o_xong', true,
                                  'phien_xong', coalesce(v_tt->>'xong', 'false')::boolean,
                                  'con_thieu', coalesce(v_tt->'thieu', '[]'::jsonb),
                                  'current_index', v_idx, 'status', v_status, 'v', 15);
      end if;
      v_first := false;
      insert into question_attempts
        (student_id, word_id, question_id, session_id, exercise_kind, result,
         is_first_of_day, idem_key, item_index, sense_id)
      values (p_student, p_word, p_question, p_session, p_kind, p_result,
              false, p_idem, p_item_index, p_sense_id);
  end;
  if v_first and p_srs is not null then
    insert into srs_states (student_id, word_id, stage, next_review_date,
                            correct_days, lapses, last_result_date, updated_at,
                            auto_qua_han, recover_stage, hoan_tat_bac_5, lan_quen_cuoi)
    values (p_student, p_word,
            (p_srs->>'stage')::int,
            (p_srs->>'next_review_date')::date,
            coalesce((p_srs->>'correct_days')::int, 0),
            coalesce((p_srs->>'lapses')::int, 0),
            (p_srs->>'last_result_date')::date,
            coalesce((p_srs->>'updated_at')::timestamptz, now()),
            false,
            (p_srs->>'recover_stage')::int,
            (p_srs->>'hoan_tat_bac_5')::date,
            (p_srs->>'lan_quen_cuoi')::date)
    on conflict (student_id, word_id) do update set
      stage            = excluded.stage,
      next_review_date = excluded.next_review_date,
      correct_days     = excluded.correct_days,
      lapses           = excluded.lapses,
      last_result_date = excluded.last_result_date,
      updated_at       = excluded.updated_at,
      recover_stage    = case
                           when jsonb_exists(p_srs, 'recover_stage')
                             then (p_srs->>'recover_stage')::int
                           else srs_states.recover_stage
                         end,
      auto_qua_han     = false,
      hoan_tat_bac_5   = case
                           when jsonb_exists(p_srs, 'hoan_tat_bac_5')
                             then coalesce(srs_states.hoan_tat_bac_5,
                                           (p_srs->>'hoan_tat_bac_5')::date,
            (p_srs->>'lan_quen_cuoi')::date)
                           else srs_states.hoan_tat_bac_5
                         end,
      lan_quen_cuoi    = case
                           when jsonb_exists(p_srs, 'lan_quen_cuoi')
                             then (p_srs->>'lan_quen_cuoi')::date
                           else srs_states.lan_quen_cuoi
                         end;
  end if;
  if p_session is not null then
    v_tt := phien_con_thieu(p_session);
    if p_item_index is not null then
      v_o_xong := not exists (
        select 1 from jsonb_array_elements(coalesce(v_tt->'thieu', '[]'::jsonb)) t
         where (t->>'o')::int = p_item_index);
    end if;
    update study_sessions
       set current_index = greatest(coalesce(current_index, 0), coalesce(p_next_index, 0)),
           status = case
                      when status in ('completed', 'abandoned') then status
                      when coalesce(p_done, false)
                       and coalesce(v_tt->>'xong', 'false')::boolean then 'completed'
                      else 'in_progress'
                    end,
           updated_at = now()
     where id = p_session
       and (coalesce(current_index, 0) < coalesce(p_next_index, 0)
            or (coalesce(p_done, false) and status = 'in_progress'));
    get diagnostics v_updated = row_count;
    if v_updated = 0
       and not exists (select 1 from study_sessions where id = p_session) then
      raise exception 'Không tìm thấy phiên làm bài % để cập nhật tiến độ', p_session;
    end if;
    select current_index, status into v_idx, v_status
      from study_sessions where id = p_session;
  end if;
  return jsonb_build_object('first_of_day', v_first, 'persisted', true,
                            'trung_lap', false,
                            'o_xong', v_o_xong,
                            'phien_xong', v_status = 'completed',
                            'con_thieu', coalesce(v_tt->'thieu', '[]'::jsonb),
                            'current_index', v_idx, 'status', v_status, 'v', 15);
end;
$$;
grant execute on function ghi_luot_tra_loi_v15(uuid, uuid, uuid, uuid, text, text, jsonb, int, boolean, text, int, uuid) to anon;
grant execute on function ghi_luot_tra_loi_v15(uuid, uuid, uuid, uuid, text, text, jsonb, int, boolean, text, int, uuid) to authenticated;
create or replace function tom_tat_luot_theo_ngay(p_tu timestamptz)
returns json
language sql
stable
as $ham$
  select coalesce(json_agg(ket), '[]'::json)
  from (
    select a.student_id,
           to_char((a.answered_at at time zone 'UTC' + interval '7 hours')::date,
                   'YYYY-MM-DD') as ngay,
           count(*)::int as tong,
           count(*) filter (where a.result = 'correct')::int as dung,
           count(*) filter (where a.result = 'skipped')::int as bo_qua
    from question_attempts a
    where a.answered_at >= p_tu
    group by a.student_id, 2
  ) ket;
$ham$;
create or replace function srs_tat_ca()
returns json
language sql
stable
as $ham$
  select coalesce(json_agg(ket), '[]'::json)
  from (
    select s.id,
           s.student_id,
           s.word_id,
           s.stage,
           s.correct_days,
           s.lapses,
           s.is_retired,
           s.self_retired,
           to_char(s.next_review_date, 'YYYY-MM-DD') as next_review_date,
           s.auto_qua_han,
           s.hoan_tat_bac_5,
           s.recover_stage,
           to_char(s.lan_quen_cuoi, 'YYYY-MM-DD') as lan_quen_cuoi
    from srs_states s
  ) ket;
$ham$;
grant execute on function tom_tat_luot_theo_ngay(timestamptz) to anon;
grant execute on function tom_tat_luot_theo_ngay(timestamptz) to authenticated;
grant execute on function srs_tat_ca() to anon;
grant execute on function srs_tat_ca() to authenticated;
create or replace function phien_ban_ghi_luot() returns int
language sql immutable as $v$ select 24 $v$;
grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;
do $xong$
begin
  raise notice 'V24 ĐÃ CÀI XONG. "Hay quên" nay chỉ tính các lần quên trong 30 ngày gần nhất. Thêm cột lan_quen_cuoi và cột bo_qua cho bảng gom theo ngày, không đổi bậc hay lịch ôn của em nào.';
end $xong$;
