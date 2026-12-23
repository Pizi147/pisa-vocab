-- =====================================================================
--  V18 — HÀM GHI LƯỢT PHẢI LƯU ĐƯỢC DẤU HOÀN TẤT BẬC 5
-- =====================================================================
--  ✅ ĐÃ CHẠY TRÊN KHO THẬT 26/08/2026. Giữ file lại vì bộ phép thử SQL dựng kho tạm
--     bằng cách chạy lại toàn bộ lịch sử migration.
--     Hỏi kho bằng:  select phien_ban_ghi_luot();   → phải ra 18.
--
--  Chạy lại nhiều lần cũng không sao (chỉ thay hàm, không đụng dòng dữ liệu nào).
--  Muốn soi kho thì dán KIEM-TRA-TRUOC-SAU-V18.sql (chỉ đọc).
--
-- ---------------------------------------------------------------------
--  VÌ SAO CẦN FILE NÀY — LỖI CỦA CHÍNH V17
-- ---------------------------------------------------------------------
--  V17 thêm cột `srs_states.hoan_tat_bac_5` và web đã gửi ngày hoàn tất xuống kho.
--  Nhưng MỌI LƯỢT TRẢ LỜI của em đều đi qua hàm `ghi_luot_tra_loi_v15`, và hàm đó
--  có DANH SÁCH CỘT CỐ ĐỊNH — không có cột mới. Kho im lặng bỏ qua nó.
--
--  Hậu quả trên kho thật: cột `hoan_tat_bac_5` VĨNH VIỄN TRỐNG. Từ lên bậc 5 vẫn
--  quay lại đều đặn 30 ngày một lần, mãi mãi — đúng thứ V17 sinh ra để chấm dứt.
--  Không có thông báo lỗi nào, vì với Postgres thì chẳng có gì sai cả.
--
--  File này thay hàm ghi bằng bản CÙNG CHỮ KÝ, CÙNG TOÀN BỘ LUẬT V15/V16, chỉ thêm
--  đúng việc ghi cột mới. Giữ nguyên chữ ký là điều bắt buộc: máy các em còn giữ
--  bản web cũ vẫn gọi hàm này theo đúng thứ tự tham số đó.
--
--  ⚠️ Thân hàm dưới đây được TRÍCH NGUYÊN VĂN từ V15 rồi chèn thêm phần cột mới —
--  không chép tay. Chép tay là sớm muộn cũng lệch một dòng ở chỗ không ai để ý.
-- =====================================================================


-- =====================================================================
--  PHẦN 0 — CANH GÁC: PHẢI CÓ V17 VÀ CỘT MỚI
-- =====================================================================
-- Cài lên kho chưa có cột là hàm ghi hỏng NGAY LẬP TỨC với mọi lượt trả lời của
-- mọi em. Thà dừng ngay từ đầu.
do $canhgac$
begin
  if to_regprocedure('phien_ban_ghi_luot()') is null then
    raise exception 'Kho này chưa có hàm phien_ban_ghi_luot(). Chạy V13 → V17 trước đã.';
  end if;
  if phien_ban_ghi_luot() < 17 then
    raise exception 'Kho đang ở bản %, cần ít nhất 17. Chạy V17 trước đã.', phien_ban_ghi_luot();
  end if;
  if not exists (select 1 from information_schema.columns
                  where table_name = 'srs_states' and column_name = 'hoan_tat_bac_5') then
    raise exception 'Bảng srs_states chưa có cột hoan_tat_bac_5. Chạy V17 trước đã.';
  end if;
  if to_regprocedure('ghi_luot_tra_loi_v15(uuid,uuid,uuid,uuid,text,text,jsonb,int,boolean,text,int,uuid)') is null then
    raise exception 'Kho này chưa có hàm ghi_luot_tra_loi_v15. Chạy V15 trước đã.';
  end if;
end $canhgac$;


-- =====================================================================
--  PHẦN 1 — THAY HÀM GHI LƯỢT (cùng chữ ký, cùng luật, thêm một cột)
-- =====================================================================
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
                            auto_qua_han, recover_stage, hoan_tat_bac_5)
    values (p_student, p_word,
            (p_srs->>'stage')::int,
            (p_srs->>'next_review_date')::date,
            coalesce((p_srs->>'correct_days')::int, 0),
            coalesce((p_srs->>'lapses')::int, 0),
            (p_srs->>'last_result_date')::date,
            coalesce((p_srs->>'updated_at')::timestamptz, now()),
            false,
            (p_srs->>'recover_stage')::int,
            -- V18: ngày em vượt qua lần kiểm tra cuối của bậc 5. Không có khoá thì
            -- ::date trả null — đúng nghĩa "chưa qua".
            (p_srs->>'hoan_tat_bac_5')::date)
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
      -- ============================================================
      -- V18 — DẤU HOÀN TẤT BẬC 5, GHI MỘT LẦN LÀ VĨNH VIỄN
      -- ============================================================
      -- Ba tình huống, phải xử lý khác nhau:
      --   • p_srs KHÔNG có khoá này  → giữ nguyên dấu cũ (máy em đang chạy bản web
      --     cũ, nó không biết cột này tồn tại — đừng để nó xoá mất).
      --   • p_srs có khoá nhưng null → cũng giữ nguyên. "Chưa qua" không phải là
      --     lệnh xoá thứ đã qua.
      --   • Đã có dấu từ trước       → GIỮ NGÀY CŨ, không đè bằng ngày mới. Ngày em
      --     vượt qua lần kiểm tra cuối là một mốc lịch sử, không phải giá trị hiện
      --     tại. Sau này em có làm lại từ đó trong bài tập cũng không đổi được nó.
      --
      -- Cả ba gộp vào một biểu thức: coalesce(dấu cũ, dấu mới) — dấu cũ luôn thắng.
      hoan_tat_bac_5   = case
                           when jsonb_exists(p_srs, 'hoan_tat_bac_5')
                             then coalesce(srs_states.hoan_tat_bac_5,
                                           (p_srs->>'hoan_tat_bac_5')::date)
                           else srs_states.hoan_tat_bac_5
                         end;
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
--  PHẦN 2 — KHÔNG ĐÁNH DẤU SẴN CHO DÒNG NÀO ĐANG CÓ
-- =====================================================================
-- ⚠️ CỐ Ý KHÔNG LÀM GÌ. Viết ra để người đọc sau biết là đã cân nhắc.
--
-- Kho đang có 23 từ ở bậc 5. Rất cám dỗ để đánh dấu sẵn những từ đã quá 30 ngày.
-- ĐỪNG: chưa em nào từng làm lần kiểm tra cuối cả — luật này mới có. Đánh dấu sẵn
-- là tuyên bố em đã qua một bài em chưa từng làm, và từ đó biến mất khỏi việc học
-- mà không ai kiểm chứng. Cùng lý do đã ghi ở V17 phần 2.


-- =====================================================================
--  PHẦN 3 — BÁO PHIÊN BẢN
-- =====================================================================
create or replace function phien_ban_ghi_luot() returns int
language sql immutable as $v$ select 18 $v$;

grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;

do $xong$
begin
  raise notice 'V18 ĐÃ CÀI XONG. Hàm ghi lượt nay lưu được dấu hoàn tất bậc 5. Không dòng dữ liệu nào bị sửa.';
end $xong$;
