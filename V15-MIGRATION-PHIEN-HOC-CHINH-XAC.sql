-- =====================================================================
--  V15 — BUỔI HỌC ĐÓNG ĐÚNG LÚC, VÀ HAI TAB CHỈ RA MỘT BUỔI
--  Ngày: 24/08/2026
--
--  CHẠY SAU V13 và V14. KHÔNG đụng lại hai file đó.
--
--  CÁCH CHẠY:
--    Supabase → SQL Editor → New query (ô TRỐNG hoàn toàn)
--    → dán TOÀN BỘ file này → Run. Một lần là xong.
--
--  AN TOÀN:
--    • Chạy lại nhiều lần cũng không hỏng gì (mọi lệnh đều idempotent).
--    • KHÔNG xoá một dòng lịch sử trả lời nào.
--    • KHÔNG tự gộp hay xoá buổi học trùng — chỉ liệt kê ra để PG tự quyết.
--
--  TRƯỚC KHI CHẠY: dán `KIEM-TRA-TRUOC-SAU-V15.sql` (chỉ đọc) để xem kho có
--  buổi ôn trùng nhau không.
--
-- ---------------------------------------------------------------------
--  HAI CHUYỆN THẬT FILE NÀY SỬA
--
--  1. BUỔI HỌC ĐÓNG SAI LÚC.
--     V14 đếm "xong chưa" bằng: số TỪ KHÁC NHAU đã trả lời, so với số câu của
--     buổi. Cách đếm ấy sai theo cả hai chiều:
--       • Hai câu tự sinh của CÙNG một từ đều không có mã câu hỏi → chúng bị
--         đếm gộp thành một. Em làm đủ mà buổi KHÔNG được tính xong: chuỗi ngày
--         học đứt, mục ôn vẫn đỏ.
--       • Một câu NỐI TỪ ghi kết quả cho 5 từ → đếm thành 5. Buổi được đóng là
--         XONG khi em mới làm tới câu thứ hai. Em nhận lời chúc mừng cho một
--         buổi chưa làm.
--     Nay đếm theo Ô CÂU (`item_index`), là đúng thứ màn hình đang hỏi em.
--
--  2. HAI TAB THÀNH HAI BUỔI.
--     V14 có hàm lấy-hoặc-tạo nhưng web chưa bao giờ gọi; nó vẫn chèn thẳng.
--     Và hàm ấy dựa vào chỉ mục chống trùng — mà chính V14 cho phép chỉ mục đó
--     KHÔNG tạo được (khi kho đang có buổi trùng từ trước). Không có chỉ mục là
--     hàm hết tác dụng.
--     Nay dùng KHOÁ TƯ VẤN (advisory lock) theo khoá logic của buổi, nên hai tab
--     nhận cùng một buổi kể cả khi chỉ mục chưa có.
-- =====================================================================


-- =====================================================================
--  PHẦN 1 — HAI CỘT MỚI TRÊN question_attempts
-- =====================================================================
-- item_index = Ô CÂU THỨ MẤY trong buổi (0, 1, 2...). Đây là thứ duy nhất nói
--   đúng "em đã trả lời ô nào". Mã câu hỏi thì câu tự sinh không có; mã từ thì
--   một câu nối từ có tới năm.
-- sense_id   = trả lời cho NGHĨA NÀO của từ. Từ đa nghĩa hiện chỉ ghi ở cấp TỪ,
--   nên không biết nghĩa nào lâu chưa được hỏi. Cột này để dành cho luật xoay
--   vòng nghĩa; V15 chỉ LƯU, chưa dùng để quyết định gì.
--
-- ⚠️ Cả hai đều NULL được. Dòng cũ giữ nguyên null, không bịa số liệu.
alter table question_attempts add column if not exists item_index int;
alter table question_attempts add column if not exists sense_id uuid;

do $$
begin
  alter table question_attempts
    add constraint question_attempts_sense_id_fkey
    foreign key (sense_id) references word_senses(id) on delete set null;
exception when duplicate_object then
  null;                                    -- đã có rồi, chạy lại lần hai
end $$;

comment on column question_attempts.item_index is
  'Ô câu thứ mấy trong buổi (0-based). Nguồn DUY NHẤT để biết buổi đã xong chưa.';
comment on column question_attempts.sense_id is
  'Trả lời cho nghĩa nào của từ. Chỉ để thống kê và xoay vòng nghĩa, KHÔNG đổi bậc.';

create index if not exists idx_attempts_session_item
  on question_attempts (session_id, item_index) where session_id is not null;


-- =====================================================================
--  PHẦN 2 — ĐIỀN item_index CHO DÒNG CŨ, CHỈ KHI CHẮC CHẮN
-- =====================================================================
-- ⚠️ CHỈ ĐIỀN KHI SUY RA ĐƯỢC CHẮC CHẮN. Chỗ nào mơ hồ thì để null — thà thiếu
-- còn hơn bịa, vì con số này quyết định buổi có được tính xong hay không.
--
-- Nguồn 1: mã lượt. Web ghi mã dạng "mã buổi : chỉ số ô : mã từ" (xem maLuot
-- trong engine3.js), nên chỉ số nằm sẵn ở đó.
update question_attempts
   set item_index = nullif(split_part(idem_key, ':', 2), '')::int
 where item_index is null
   and idem_key is not null
   and idem_key ~ '^[0-9a-fA-F-]{36}:[0-9]+:[0-9a-fA-F-]{36}$';

-- Nguồn 2: từ chỉ xuất hiện ĐÚNG MỘT LẦN trong danh sách câu của buổi. Lúc đó
-- chỉ có một ô nó có thể thuộc về. Từ xuất hiện hai lần trở lên thì bỏ qua.
with o_cau as (
  select s.id as sid,
         (e.ord - 1) as idx,
         e.val->>'word_id' as w
    from study_sessions s
    cross join lateral jsonb_array_elements(coalesce(s.question_order, '[]'::jsonb))
                 with ordinality e(val, ord)
   where jsonb_typeof(s.question_order) = 'array'
),
duy_nhat as (
  select sid, w, min(idx) as idx
    from o_cau
   where w is not null and w <> ''
   group by sid, w
  having count(*) = 1
)
update question_attempts a
   set item_index = d.idx
  from duy_nhat d
 where a.item_index is null
   and a.session_id = d.sid
   and a.word_id::text = d.w;


-- =====================================================================
--  PHẦN 3 — MỘT Ô CÂU + MỘT TỪ = NHIỀU NHẤT MỘT DÒNG
-- =====================================================================
-- Hàng rào thứ hai bên cạnh mã lượt: em bấm lại vì mạng treo thì mã lượt chặn;
-- hai tab gửi hai mã khác nhau cho cùng một ô thì chỉ mục này chặn.
--
-- ⚠️ Chỉ mục PHẦN (partial): dòng cũ chưa suy ra được chỉ số vẫn để null, và
-- null thì không bị ràng buộc. Nếu bắt cả dòng null thì mọi dòng cũ đụng nhau.
--
-- ⚠️ Kho đang có dòng trùng từ trước thì lệnh này hỏng. Bắt lỗi rồi in lời nhắc,
-- KHÔNG để cả file dừng lại — mọi phần khác của V15 vẫn cần chạy. Y như cách V14
-- xử lý chỉ mục chống trùng buổi ôn.
do $$
begin
  create unique index if not exists uq_attempt_o_cau
    on question_attempts (session_id, item_index, word_id)
    where session_id is not null and item_index is not null;
  raise notice 'V15: chỉ mục chống ghi trùng theo ô câu ĐÃ CÓ.';
exception when others then
  raise notice 'V15: CHƯA tạo được chỉ mục uq_attempt_o_cau (%). Gần như chắc chắn kho đang có hai dòng cho cùng một ô câu. Chạy KIEM-TRA-TRUOC-SAU-V15.sql để xem là những dòng nào. Mọi phần khác của V15 vẫn đã chạy xong.', sqlerrm;
end $$;


-- =====================================================================
--  PHẦN 4 — "BUỔI NÀY CÒN THIẾU Ô NÀO?" — MỘT NGUỒN DUY NHẤT
-- =====================================================================
-- Trả về jsonb:
--   { "co_o_cau": bool,        -- buổi này có dòng nào mang item_index chưa
--     "tong_o": int,
--     "thieu": [ {"o": 3, "tu": ["<uuid>", ...]}, ... ],
--     "xong": bool }
--
-- LUẬT:
--   • Ô thường  → xong khi có dòng trả lời đúng chỉ số ấy cho từ của ô.
--   • Ô nối từ  → xong khi MỌI từ khác nhau trong nhóm đều đã có dòng.
--   • Không suy số ô từ số từ hay số mã câu hỏi.
--
-- ⚠️ BUỔI CŨ (mọi dòng đều chưa có item_index) thì dùng LẠI cách đếm của V14 cho
-- riêng buổi đó. Máy nào còn giữ bản web cũ trong bộ nhớ đệm vẫn ghi kiểu cũ; ép
-- luật mới lên buổi ấy là em làm xong mà buổi không bao giờ đóng. Hai cách đếm
-- KHÔNG bao giờ trộn trong cùng một buổi.
create or replace function phien_con_thieu(p_session uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_order  jsonb;
  v_co     boolean;
  v_tong   int;
  v_da_tl  int;
  v_thieu  jsonb;
begin
  select question_order into v_order from study_sessions where id = p_session;
  if v_order is null or jsonb_typeof(v_order) <> 'array' then
    return jsonb_build_object('co_o_cau', false, 'tong_o', 0,
                              'thieu', '[]'::jsonb, 'xong', true);
  end if;
  v_tong := jsonb_array_length(v_order);
  if v_tong = 0 then
    return jsonb_build_object('co_o_cau', false, 'tong_o', 0,
                              'thieu', '[]'::jsonb, 'xong', true);
  end if;

  select exists (select 1 from question_attempts
                  where session_id = p_session and item_index is not null)
    into v_co;

  if not v_co then
    -- ---- BUỔI CŨ: cách đếm của V14, giữ nguyên để không kẹt máy chưa tải lại ----
    select count(distinct coalesce(a.question_id::text, a.word_id::text))
      into v_da_tl
      from question_attempts a where a.session_id = p_session;
    return jsonb_build_object('co_o_cau', false, 'tong_o', v_tong,
                              'thieu', '[]'::jsonb,
                              'xong', v_da_tl >= v_tong);
  end if;

  -- ---- BUỔI MỚI: đếm theo Ô CÂU ----
  with o_cau as (
    select (e.ord - 1) as idx, e.val as val
      from jsonb_array_elements(v_order) with ordinality e(val, ord)
  ),
  can_co as (
    -- từ BẮT BUỘC của mỗi ô: ô nối từ lấy cả nhóm, ô thường lấy một từ
    select c.idx, g.w
      from o_cau c
      cross join lateral (
        select distinct x.w
          from (
            select case when jsonb_typeof(c.val->'group') = 'array'
                        then j->>'word_id'
                        else c.val->>'word_id'
                   end as w
              from jsonb_array_elements(
                     case when jsonb_typeof(c.val->'group') = 'array'
                          then c.val->'group' else '[null]'::jsonb end) j
          ) x
         where x.w is not null and x.w <> ''
      ) g
  ),
  con_thieu as (
    select k.idx, k.w
      from can_co k
     where not exists (
       select 1 from question_attempts a
        where a.session_id = p_session
          and a.item_index = k.idx
          and a.word_id::text = k.w)
  )
  select coalesce(jsonb_agg(t order by t->>'o'), '[]'::jsonb)
    into v_thieu
    from (select jsonb_build_object('o', idx, 'tu', jsonb_agg(w order by w)) as t
            from con_thieu group by idx) s;

  return jsonb_build_object('co_o_cau', true, 'tong_o', v_tong,
                            'thieu', v_thieu,
                            'xong', jsonb_array_length(v_thieu) = 0);
end;
$$;

grant execute on function phien_con_thieu(uuid) to anon;
grant execute on function phien_con_thieu(uuid) to authenticated;


-- =====================================================================
--  PHẦN 5 — HÀM GHI V15
-- =====================================================================
-- ⚠️ TÊN RIÊNG, không chồng lên hàm V14. Postgres cho hai hàm cùng tên khác số
-- tham số cùng tồn tại, và lúc đó lời gọi kiểu cũ vẫn rơi vào hàm cũ — đúng cái
-- bẫy V14 đã ghi lại. Đặt tên khác thì mỗi bên gọi đúng hàm của mình.
--
-- ⚠️ GIỮ hàm V14. Xoá đi thì máy nào còn bản web cũ trong bộ nhớ đệm sẽ báo lỗi
-- "không có hàm", và em không làm bài được cho tới khi tải lại trang.
--
-- Trả về:
--   { first_of_day, persisted, trung_lap,
--     o_xong        — ô câu vừa trả lời đã đủ từ chưa,
--     phien_xong    — cả buổi đã xong chưa (SỰ THẬT dưới kho, không tin máy em),
--     con_thieu     — danh sách ô/từ còn thiếu,
--     current_index — vị trí THẬT sau lệnh này,
--     status        — trạng thái THẬT của buổi,
--     v: 15 }
-- ⚠️ Thứ tự tham số giữ Y HỆT V14 rồi mới nối thêm hai tham số mới vào cuối.
-- Đảo thứ tự là mọi lời gọi theo vị trí (phép thử SQL, câu lệnh dán tay) âm thầm
-- gán nhầm mã buổi vào ô mã từ.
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

  -- ---------- 0. GỬI LẠI CÙNG MỘT LƯỢT ----------
  -- ⚠️ PHẢI ĐỨNG TRƯỚC MỌI LỆNH GHI. Em bấm hai lần vì mạng treo thì lượt trước
  -- đã tới nơi rồi — lần này chỉ nói lại kết quả, không ghi thêm dòng nào.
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

  -- ---------- 1. CÂU TRẢ LỜI ----------
  begin
    insert into question_attempts
      (student_id, word_id, question_id, session_id, exercise_kind, result,
       is_first_of_day, idem_key, item_index, sense_id)
    values (p_student, p_word, p_question, p_session, p_kind, p_result,
            true, p_idem, p_item_index, p_sense_id);
  exception
    when unique_violation then
      -- Ba chỉ mục có thể cùng nổ ở đây, phải phân biệt:
      --   uq_attempt_idem            → cùng mã lượt = gửi lại, đã ghi rồi
      --   uq_attempt_o_cau           → ô câu này + từ này đã có dòng (tab khác)
      --   uniq_attempt_first_of_day  → hôm nay từ này đã có lượt đầu ngày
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
        -- Tab khác đã ghi đúng ô này cho đúng từ này. Không ghi thêm, cũng không
        -- coi là lỗi — nói lại sự thật dưới kho là đủ.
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

  -- ---------- 2. BẬC MỚI CỦA TỪ ----------
  -- Giữ NGUYÊN VĂN luật của V14, kể cả chỗ phân biệt "không nhắc tới cột" với
  -- "bảo xoá cột" ở recover_stage. V15 không đổi một chữ nào trong công thức SRS.
  if v_first and p_srs is not null then
    insert into srs_states (student_id, word_id, stage, next_review_date,
                            correct_days, lapses, last_result_date, updated_at,
                            auto_qua_han, recover_stage)
    values (p_student, p_word,
            (p_srs->>'stage')::int,
            (p_srs->>'next_review_date')::date,
            coalesce((p_srs->>'correct_days')::int, 0),
            coalesce((p_srs->>'lapses')::int, 0),
            (p_srs->>'last_result_date')::date,
            coalesce((p_srs->>'updated_at')::timestamptz, now()),
            false,
            (p_srs->>'recover_stage')::int)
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
      auto_qua_han     = false;
  end if;

  -- ---------- 3. TIẾN ĐỘ PHIÊN ----------
  if p_session is not null then
    v_tt := phien_con_thieu(p_session);
    -- Ô vừa trả lời đã đủ từ chưa? Ô nối từ còn thiếu từ thì màn hình KHÔNG được
    -- sang câu sau — nếu không, bốn từ còn lại mất trắng.
    if p_item_index is not null then
      v_o_xong := not exists (
        select 1 from jsonb_array_elements(coalesce(v_tt->'thieu', '[]'::jsonb)) t
         where (t->>'o')::int = p_item_index);
    end if;

    update study_sessions
       set current_index = greatest(coalesce(current_index, 0), coalesce(p_next_index, 0)),
           -- ⚠️ Trạng thái cuối là CUỐI: buổi đã xong hoặc đã bỏ thì một lượt cũ
           -- tới muộn không được mở lại.
           -- ⚠️ Và chỉ đóng khi CHÍNH KHO nói là đủ, không tin cờ p_done máy em gửi.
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


-- =====================================================================
--  PHẦN 6 — LẤY-HOẶC-TẠO BUỔI HỌC, THẬT SỰ NGUYÊN TỬ
-- =====================================================================
-- ⚠️ KHOÁ TƯ VẤN, KHÔNG DỰA VÀO CHỈ MỤC.
--
-- V14 dùng `on conflict do nothing`, nghĩa là nó chỉ chạy đúng khi chỉ mục chống
-- trùng tồn tại. Mà chính V14 cho phép chỉ mục ấy KHÔNG tạo được (kho đang có
-- buổi trùng từ trước). Trên đúng những kho cần nó nhất thì hàm ấy vô tác dụng.
--
-- Khoá tư vấn khoá theo KHOÁ LOGIC của buổi, nên hai tab xếp hàng dù chỉ mục có
-- hay không. Khoá tự nhả khi giao dịch kết thúc.
--
-- p_state giữ nguyên `bucket`, `retry`, `thieu_noi_dung`, ảnh chụp mục ôn — V14
-- không có tham số này nên gọi nó là mất sạch mấy thứ đó.
create or replace function lay_hoac_tao_phien_v15(
  p_student uuid,
  p_kind    text,           -- 'daily_review' | 'exercise' | 'flashcard'
  p_set     uuid,           -- null với daily_review
  p_mode    text,
  p_round   int,
  p_cau     jsonb,          -- danh sách câu, CHỈ dùng khi tạo mới
  p_state   jsonb
) returns study_sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ngay date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_ra   study_sessions%rowtype;
  v_khoa bigint;
begin
  if p_student is null or p_kind is null then
    raise exception 'Thiếu mã học sinh hoặc loại buổi';
  end if;

  -- Khoá theo đúng khoá logic của buổi: em + loại + bộ + ngày + dạng + lượt.
  v_khoa := hashtextextended(
    p_student::text || '|' || p_kind || '|' || coalesce(p_set::text, '') || '|' ||
    v_ngay::text || '|' || coalesce(p_mode, '') || '|' || coalesce(p_round, 0)::text, 0);
  perform pg_advisory_xact_lock(v_khoa);

  select * into v_ra from study_sessions
   where student_id = p_student
     and kind = p_kind
     and session_date = v_ngay
     and coalesce(set_id::text, '') = coalesce(p_set::text, '')
     and coalesce(mode, '') = coalesce(p_mode, '')
     and coalesce(round_no, 0) = coalesce(p_round, 0)
   order by created_at, id
   limit 1;
  if found then return v_ra; end if;

  insert into study_sessions (student_id, kind, set_id, mode, round_no, session_date,
                              question_order, current_index, status, state)
  values (p_student, p_kind, p_set, p_mode, coalesce(p_round, 1), v_ngay,
          coalesce(p_cau, '[]'::jsonb), 0, 'in_progress',
          coalesce(p_state, '{}'::jsonb))
  returning * into v_ra;
  return v_ra;
end;
$$;

grant execute on function lay_hoac_tao_phien_v15(uuid, text, uuid, text, int, jsonb, jsonb) to anon;
grant execute on function lay_hoac_tao_phien_v15(uuid, text, uuid, text, int, jsonb, jsonb) to authenticated;


-- =====================================================================
--  PHẦN 7 — SỐ PHIÊN BẢN
-- =====================================================================
-- Web hỏi hàm này để biết máy chủ đã chạy tới đâu, rồi tự chọn đường ghi.
create or replace function phien_ban_ghi_luot()
returns int language sql stable as $$ select 15 $$;

grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;


-- =====================================================================
--  XONG V15.
--
--  Kiểm tra nhanh — dán vào SQL Editor:
--    select phien_ban_ghi_luot();          -- phải ra 15
--
--  CÁCH HOÀN TÁC (không cần trong tình huống bình thường):
--    drop function if exists ghi_luot_tra_loi_v15(uuid,uuid,uuid,uuid,text,text,jsonb,int,boolean,text,int,uuid);
--    drop function if exists lay_hoac_tao_phien_v15(uuid,text,uuid,text,int,jsonb,jsonb);
--    drop function if exists phien_con_thieu(uuid);
--    drop index if exists uq_attempt_o_cau;
--    create or replace function phien_ban_ghi_luot() returns int language sql stable as $$ select 14 $$;
--    -- hai cột item_index / sense_id cứ để lại: chúng chỉ thêm thông tin, không hỏng gì.
-- =====================================================================
