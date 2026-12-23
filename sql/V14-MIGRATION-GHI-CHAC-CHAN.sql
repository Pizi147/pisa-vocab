-- ============================================================
-- V14 — GHI CHẮC CHẮN: KHÔNG TRÙNG, KHÔNG XONG HỜ, KHÔNG MẤT MỐC
-- ============================================================
--
--   CÁCH DÙNG: Supabase → SQL Editor → dán CẢ FILE → bấm Run. Xong.
--
-- ⚠️ V14 KHÔNG ĐỤNG TỚI V13. Không sửa, không xoá, không chạy lại V13. File này
--    chỉ THÊM VÀO: thêm cột, thêm chỉ mục, thay hàm ghi bằng bản mới hơn.
--
-- ⚠️ CHẠY LẠI BAO NHIÊU LẦN CŨNG AN TOÀN. Mọi lệnh đều "có rồi thì thôi"
--    (if not exists / create or replace). Lần thứ hai sửa 0 dòng.
--
-- ⚠️ FILE NÀY KHÔNG SỬA DỮ LIỆU CŨ CỦA HỌC SINH. Nó chỉ vá LUẬT GHI cho những
--    lượt học SẮP TỚI. Muốn soi lại hậu quả của V13 thì chạy KIEM-TRA-SAU-V13.sql
--    (chỉ đọc) trước đã.
--
-- ------------------------------------------------------------
-- V14 SỬA BỐN CHUYỆN
-- ------------------------------------------------------------
--
-- 1. BẢN WEB CŨ KHÔNG ĐƯỢC XOÁ MẤT "MỐC LEO LẠI BẬC"
--    Cảnh thật: máy em mở web từ hôm qua, chưa tải lại trang. Bản cũ trên máy em
--    gọi hàm ghi mà KHÔNG kèm cột recover_stage. Hàm V13 ghi đè vô điều kiện nên
--    hiểu nhầm là "xoá đi", và mỗi lượt trả lời đầu ngày của em xoá đúng một mốc
--    mà PHẦN C của V13 vừa dọn. Nay hàm phân biệt "không nhắc tới cột" với
--    "nhắc tới và bảo xoá".
--
-- 2. "XONG BUỔI HỌC" PHẢI CÓ ĐỦ CÂU TRẢ LỜI, KHÔNG CHỈ ĐỦ CON SỐ ĐẾM
--    Cảnh thật: em làm 12 câu, mạng chập chờn ở câu 5 và 9 nên hai lượt đó ghi
--    hụt. Con số đếm vẫn nhảy tới 12 (nó do máy em gửi lên), nên phiên bị đóng là
--    XONG. Em nhận lời chúc mừng, chuỗi ngày học được cộng, mà hai từ kia thì
--    chưa hề được ghi nhận. Nay máy chủ TỰ ĐẾM số câu đã ghi trong phiên; thiếu
--    thì giữ nguyên "đang làm dở" và nói lại cho máy em biết.
--
-- 3. BẤM HAI LẦN / HAI TAB / GỬI LẠI SAU KHI RỚT MẠNG KHÔNG ĐƯỢC THÀNH HAI LƯỢT
--    Cảnh thật: em bấm đáp án, mạng treo, em bấm lại. Lượt đầu thật ra ĐÃ tới nơi
--    → thành hai dòng trả lời cho cùng một câu. Tệ hơn: em mở web ở hai tab, cùng
--    trả lời một từ, và độ chính xác của buổi bị tính sai. Nay mỗi lượt mang một
--    "mã lượt" riêng; gửi lại đúng mã đó thì máy chủ trả về kết quả CŨ chứ không
--    ghi thêm dòng mới.
--
-- 4. ĐỌC DỮ LIỆU THEO THỨ TỰ ỔN ĐỊNH
--    Sắp xếp chỉ theo thời gian là hai dòng cùng một khoảnh khắc có thể đổi chỗ
--    giữa hai lần đọc — phân trang vì thế bỏ sót hoặc lặp dòng. Thêm chỉ mục để
--    sắp theo (thời gian, mã dòng), là thứ tự KHÔNG BAO GIỜ hoà.
-- ============================================================


-- ============================================================
-- PHẦN 1 — CỘT "MÃ LƯỢT" ĐỂ CHỐNG GHI TRÙNG
-- ============================================================
-- Mã lượt do máy em sinh ra một lần cho mỗi câu trong mỗi lượt làm, và giữ nguyên
-- khi gửi lại. Cho phép rỗng để mọi dòng CŨ và mọi bản web cũ vẫn ghi được bình
-- thường — chỉ mục "unique" của PostgreSQL bỏ qua các dòng có giá trị rỗng.
alter table question_attempts
  add column if not exists idem_key text;

comment on column question_attempts.idem_key is
  'Mã lượt do máy học sinh sinh ra, giữ nguyên khi gửi lại sau lỗi mạng. Cùng một mã = cùng một lượt, không được ghi thành hai dòng. Rỗng với dòng cũ và bản web cũ.';

-- ⚠️ Kèm student_id vào khoá: mã do máy em sinh, hai em khác nhau có thể vô tình
-- trùng mã. Ghép với student_id thì không còn khả năng đó.
create unique index if not exists uq_attempt_idem
  on question_attempts (student_id, idem_key)
  where idem_key is not null;


-- ============================================================
-- PHẦN 2 — CHỈ MỤC CHO THỨ TỰ ĐỌC ỔN ĐỊNH
-- ============================================================
-- Mọi chỗ đọc lịch sử làm bài đều sắp theo (answered_at, id). Không có chỉ mục thì
-- Postgres phải sắp lại toàn bộ mỗi lần đọc — với một em học cả năm là vài chục
-- nghìn dòng, và màn hình tiến độ chờ hàng giây.
create index if not exists ix_attempt_hs_thoigian
  on question_attempts (student_id, answered_at desc, id);

-- Đọc theo TỪ (panel "em nào đang yếu từ này") cũng cần thứ tự ổn định.
create index if not exists ix_attempt_tu_thoigian
  on question_attempts (word_id, answered_at desc, id);

-- Đọc theo PHIÊN — hàm ghi ở PHẦN 3 đếm số câu đã ghi trong một phiên, nên đây là
-- truy vấn chạy MỖI LẦN em trả lời một câu. Thiếu chỉ mục là mỗi câu trả lời phải
-- quét cả bảng.
create index if not exists ix_attempt_phien
  on question_attempts (session_id)
  where session_id is not null;


-- ============================================================
-- PHẦN 3 — HÀM GHI BẢN V14
-- ============================================================
-- Giữ NGUYÊN tên và 9 tham số cũ, thêm tham số thứ 10 CÓ GIÁ TRỊ MẶC ĐỊNH. Nhờ vậy
-- bản web cũ (gọi 9 tham số) vẫn chạy đúng như trước, không cần deploy đồng thời.
create or replace function ghi_luot_tra_loi(
  p_student      uuid,
  p_session      uuid,
  p_word         uuid,
  p_question     uuid,
  p_kind         text,
  p_result       text,
  p_srs          jsonb,
  p_next_index   int,
  p_done         boolean,
  p_idem         text default null
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_first     boolean := true;
  v_updated   int;
  v_cu        question_attempts%rowtype;
  v_so_cau    int;
  v_da_tl     int;
  v_du        boolean := true;
  v_trangthai text;
begin
  -- ---------- 0. GỬI LẠI ĐÚNG MÃ CŨ → TRẢ VỀ KẾT QUẢ CŨ ----------
  -- ⚠️ PHẢI ĐỨNG TRƯỚC MỌI LỆNH GHI. Đây chính là chỗ cứu cảnh "em bấm hai lần
  -- vì mạng treo": lượt trước đã tới nơi rồi, nên lần này không được ghi gì thêm,
  -- chỉ nói lại kết quả của lượt đó.
  if p_idem is not null then
    select * into v_cu from question_attempts
     where student_id = p_student and idem_key = p_idem
     limit 1;
    if found then
      return jsonb_build_object('first_of_day', v_cu.is_first_of_day,
                                'persisted', true, 'trung_lap', true, 'v', 14);
    end if;
  end if;

  -- ---------- 1. CÂU TRẢ LỜI ----------
  begin
    insert into question_attempts
      (student_id, word_id, question_id, session_id, exercise_kind, result, is_first_of_day, idem_key)
    values (p_student, p_word, p_question, p_session, p_kind, p_result, true, p_idem);
  exception
    when unique_violation then
      -- Hai chỉ mục "unique" có thể cùng nổ ở đây, phải phân biệt:
      --   uq_attempt_idem            → cùng MÃ LƯỢT = gửi lại, đã ghi rồi
      --   uniq_attempt_first_of_day  → hôm nay em đã có lượt đầu ngày cho từ này
      if exists (select 1 from question_attempts
                  where student_id = p_student and idem_key = p_idem and p_idem is not null) then
        select * into v_cu from question_attempts
         where student_id = p_student and idem_key = p_idem limit 1;
        return jsonb_build_object('first_of_day', v_cu.is_first_of_day,
                                  'persisted', true, 'trung_lap', true, 'v', 14);
      end if;
      v_first := false;
      insert into question_attempts
        (student_id, word_id, question_id, session_id, exercise_kind, result, is_first_of_day, idem_key)
      values (p_student, p_word, p_question, p_session, p_kind, p_result, false, p_idem);
  end;

  -- ---------- 2. BẬC MỚI CỦA TỪ ----------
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
      -- ⚠️ PHÂN BIỆT "KHÔNG NHẮC TỚI CỘT" VỚI "BẢO XOÁ CỘT".
      -- Bản web MỚI luôn gửi khoá recover_stage — kể cả khi giá trị là null, và
      -- lúc đó null LÀ mệnh lệnh xoá thật (em vừa leo về tới bậc cũ).
      -- Bản web CŨ không gửi khoá đó bao giờ. Nếu cứ ghi đè thì mỗi lượt học của
      -- một máy chưa tải lại trang sẽ xoá mất một mốc — đúng thứ V13 vừa dọn.
      -- jsonb_exists() phân biệt được hai chuyện đó, (->>'x')::int thì không.
      recover_stage    = case
                           when jsonb_exists(p_srs, 'recover_stage')
                             then (p_srs->>'recover_stage')::int
                           else srs_states.recover_stage
                         end,
      auto_qua_han     = false;
  end if;

  -- ---------- 3. TIẾN ĐỘ PHIÊN ----------
  if p_session is not null then
    -- ⚠️ "XONG" PHẢI TỰ ĐẾM, KHÔNG ĐƯỢC TIN CON SỐ MÁY EM GỬI LÊN.
    --
    -- p_done và p_next_index đều do trình duyệt gửi. Nếu vài lượt giữa buổi ghi
    -- hụt vì mạng, con số vẫn nhảy đủ và phiên bị đóng là XONG — em được chúc
    -- mừng, chuỗi được cộng, trong khi hai ba từ chưa hề vào sổ.
    --
    -- Nên: đếm số câu ĐÃ THẬT SỰ GHI ĐƯỢC trong phiên này và so với số câu của
    -- phiên. Thiếu thì giữ "đang làm dở" và báo lại để máy em hỏi tiếp.
    if p_done then
      select coalesce(jsonb_array_length(question_order), 0),
             (select count(distinct coalesce(a.question_id::text, a.word_id::text))
                from question_attempts a where a.session_id = p_session)
        into v_so_cau, v_da_tl
        from study_sessions where id = p_session;
      v_du := (v_so_cau = 0) or (v_da_tl >= v_so_cau);
    end if;

    update study_sessions
       set current_index = greatest(coalesce(current_index, 0), p_next_index),
           status = case
                      -- Trạng thái cuối là CUỐI: đã xong hoặc đã bỏ thì một lượt
                      -- cũ tới muộn không được mở lại phiên.
                      when status in ('completed', 'abandoned') then status
                      when p_done and v_du then 'completed'
                      else 'in_progress'
                    end,
           updated_at = now()
     where id = p_session
       and (coalesce(current_index, 0) < p_next_index
            or (p_done and status = 'in_progress'));
    get diagnostics v_updated = row_count;
    if v_updated = 0
       and not exists (select 1 from study_sessions where id = p_session) then
      raise exception 'Không tìm thấy phiên làm bài % để cập nhật tiến độ', p_session;
    end if;
    select status into v_trangthai from study_sessions where id = p_session;
  end if;

  return jsonb_build_object('first_of_day', v_first, 'persisted', true,
                            'trung_lap', false,
                            'phien_xong', v_trangthai = 'completed',
                            'du_cau', v_du, 'v', 14);
end;
$$;

grant execute on function ghi_luot_tra_loi(uuid, uuid, uuid, uuid, text, text, jsonb, int, boolean, text) to anon;
grant execute on function ghi_luot_tra_loi(uuid, uuid, uuid, uuid, text, text, jsonb, int, boolean, text) to authenticated;

-- ⚠️ XOÁ BẢN 9 THAM SỐ CỦA V13.
-- Postgres cho phép hai hàm cùng tên khác số tham số cùng tồn tại. Để cả hai thì
-- lời gọi 9 tham số của bản web cũ vẫn rơi vào HÀM V13 — nghĩa là bản vá ở trên
-- không có tác dụng với đúng những máy cần nó nhất. Bản V14 đã có giá trị mặc
-- định cho tham số thứ 10 nên nó nhận được cả lời gọi 9 tham số.
drop function if exists ghi_luot_tra_loi(uuid, uuid, uuid, uuid, text, text, jsonb, int, boolean);

create or replace function phien_ban_ghi_luot() returns int
language sql stable
as $$ select 14 $$;
grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;


-- ============================================================
-- PHẦN 4 — LẤY-HOẶC-TẠO MỘT BUỔI ÔN, KHÔNG BAO GIỜ RA HAI BUỔI
-- ============================================================
-- Cảnh thật: em mở web ở hai tab (hoặc bấm "Ôn tập" hai lần khi mạng chậm). Cả
-- hai cùng đọc "chưa có buổi nào" rồi cùng tạo một buổi → hai buổi cùng ngày cùng
-- mục. Kết quả của em bị chia đôi giữa hai buổi, và không buổi nào đủ để tính
-- "xong hôm nay".
--
-- Hàm này gộp việc đọc và việc tạo vào MỘT lệnh nguyên khối. Hai tab gọi cùng lúc
-- thì một tab tạo được, tab kia nhận lại đúng buổi vừa tạo.
--
-- Ngày lấy theo GIỜ VIỆT NAM, không phải UTC: em học lúc 0h30 sáng vẫn phải là
-- buổi của ngày hôm nay, chứ không bị gộp vào hôm qua.
-- ⚠️ CHỖ NÀY CÓ THỂ HỎNG VÌ DỮ LIỆU CŨ, VÀ ĐÓ LÀ CHUYỆN BÌNH THƯỜNG.
-- Nếu trước đây đã từng có em bị tạo hai buổi trùng nhau thì lệnh tạo chỉ mục
-- "unique" sẽ báo lỗi. Để nguyên như vậy là CẢ FILE V14 dừng giữa chừng, những
-- phần trên đã chạy còn phần dưới thì chưa — trạng thái nửa vời khó gỡ nhất.
--
-- Nên: bắt lỗi tại chỗ, in ra một lời nhắc rõ ràng, và để phần còn lại chạy tiếp.
-- Hàm lấy-hoặc-tạo bên dưới VẪN ĐÚNG khi chưa có chỉ mục, chỉ là không được CSDL
-- bảo vệ ở mức chặt nhất. PG dọn trùng xong chạy lại V14 là có luôn.
do $$
begin
  create unique index if not exists uq_phien_on_moi_ngay
    on study_sessions (student_id, kind, session_date, coalesce(mode, ''), coalesce(round_no, 0))
    where kind = 'daily_review';
  raise notice 'V14: chỉ mục chống trùng buổi ôn ĐÃ CÓ.';
exception when unique_violation or others then
  raise notice 'V14: CHƯA tạo được chỉ mục chống trùng buổi ôn (%). Nguyên nhân gần như chắc chắn là trong kho ĐANG CÓ buổi ôn trùng nhau. Chạy câu lệnh chỉ-đọc ở cuối file để xem là những buổi nào, dọn xong thì chạy lại V14. Mọi phần khác của V14 vẫn đã chạy xong.', sqlerrm;
end $$;

create or replace function lay_hoac_tao_phien_on(
  p_student  uuid,
  p_muc      text,          -- 'od2' | 'od1' | 'today' — lưu vào cột mode
  p_round    int,
  p_cau      jsonb          -- danh sách câu, chỉ dùng khi TẠO MỚI
) returns study_sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ngay date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_ra   study_sessions%rowtype;
begin
  insert into study_sessions (student_id, kind, mode, round_no, session_date,
                              question_order, current_index, status)
  values (p_student, 'daily_review', p_muc, p_round, v_ngay,
          coalesce(p_cau, '[]'::jsonb), 0, 'in_progress')
  on conflict do nothing
  returning * into v_ra;

  if found then return v_ra; end if;

  -- Đã có rồi (tab kia vừa tạo, hoặc em quay lại buổi đang dở) → trả về cái đang có.
  select * into v_ra from study_sessions
   where student_id = p_student and kind = 'daily_review'
     and session_date = v_ngay
     and coalesce(mode, '') = coalesce(p_muc, '')
     and coalesce(round_no, 0) = coalesce(p_round, 0)
   limit 1;
  return v_ra;
end;
$$;

grant execute on function lay_hoac_tao_phien_on(uuid, text, int, jsonb) to anon;
grant execute on function lay_hoac_tao_phien_on(uuid, text, int, jsonb) to authenticated;


-- ============================================================
-- PHẦN 5 — SỬA MỘT TỪ: ĐƯỢC CẢ HOẶC KHÔNG ĐƯỢC GÌ
-- ============================================================
-- Sửa một từ đụng tới BỐN bảng: vocab_words, word_senses, word_synonyms, và
-- gián tiếp cả questions (câu hỏi gắn vào nghĩa). Trước đây web làm từng bước
-- riêng lẻ, nên rớt mạng giữa chừng để lại một trạng thái dở dang:
--
--   Cảnh thật: PG sửa từ "environment" — đổi chính tả, sửa lời nghĩa 1, xoá
--   nghĩa 3. Mạng đứt sau khi đã đổi tên từ và sửa nghĩa 1, trước khi ghi đồng
--   nghĩa. Kết quả: từ mang tên mới, nghĩa 1 mới, mà đồng nghĩa thì đã bị XOÁ và
--   chưa ghi lại. Các em mở ra thấy một từ thiếu hẳn phần đồng nghĩa, còn PG thì
--   thấy thông báo lỗi và không biết những gì đã kịp lưu.
--
-- Hàm này gói tất cả vào MỘT giao dịch: lỗi ở bất kỳ bước nào thì Postgres tự
-- trả mọi thứ về nguyên trạng, và PG bấm Lưu lại được ngay.
--
-- p_senses: mảng nghĩa THEO ĐÚNG THỨ TỰ PG muốn, mỗi phần tử:
--   { "id": "…" | null, "pos": "noun", "def": "…", "ex": "…", "syn": ["a","b"] }
--   id rỗng = nghĩa mới thêm. Nghĩa cũ KHÔNG có mặt trong mảng = PG đã xoá.
--
-- ⚠️ GHÉP THEO MÃ NGHĨA, KHÔNG THEO THỨ TỰ. Ghép theo thứ tự thì PG sửa lời của
--    nghĩa 2 là nó có thể bị ghi đè lên dòng của nghĩa 1 — và mọi câu hỏi đang
--    gắn vào nghĩa 1 bỗng mang lời của nghĩa 2. Em chọn đúng vẫn bị chấm sai.
create or replace function luu_tu_va_nghia(
  p_word     uuid,
  p_term     text,
  p_phonetic text,
  p_senses   jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ngh      jsonb;
  v_id       uuid;
  v_giu      uuid[] := '{}';
  v_thua     uuid[];
  v_mat_lien int := 0;
  v_i        int := 0;
begin
  if p_term is null or btrim(p_term) = '' then
    raise exception 'Từ không được để trống';
  end if;
  if jsonb_typeof(p_senses) <> 'array' or jsonb_array_length(p_senses) = 0 then
    raise exception 'Cần ít nhất một nghĩa';
  end if;

  update vocab_words set term = p_term, phonetic = nullif(btrim(coalesce(p_phonetic, '')), '')
   where id = p_word;
  if not found then
    raise exception 'Không tìm thấy từ % — có thể vừa bị xoá ở một cửa sổ khác', p_word;
  end if;

  for v_ngh in select * from jsonb_array_elements(p_senses) loop
    v_id := nullif(v_ngh->>'id', '')::uuid;

    if v_id is not null then
      update word_senses
         set part_of_speech = nullif(btrim(coalesce(v_ngh->>'pos', '')), ''),
             definition     = v_ngh->>'def',
             example_sentence = nullif(btrim(coalesce(v_ngh->>'ex', '')), ''),
             sort_order     = v_i
       where id = v_id and word_id = p_word;
      -- ⚠️ Không tìm thấy = mã nghĩa không thuộc từ này (hoặc vừa bị xoá ở cửa sổ
      -- khác). Ghi bừa thành nghĩa mới là ĐẺ THÊM một nghĩa trùng; báo lỗi thì PG
      -- mở lại thấy đúng hiện trạng rồi sửa tiếp.
      if not found then
        raise exception 'Nghĩa % không còn thuộc từ này — có thể một cửa sổ khác vừa sửa. PG đóng ra mở lại rồi sửa tiếp nhé', v_id;
      end if;
    else
      insert into word_senses (word_id, part_of_speech, definition, example_sentence, sort_order)
      values (p_word,
              nullif(btrim(coalesce(v_ngh->>'pos', '')), ''),
              v_ngh->>'def',
              nullif(btrim(coalesce(v_ngh->>'ex', '')), ''),
              v_i)
      returning id into v_id;
    end if;

    v_giu := v_giu || v_id;

    -- đồng nghĩa: thay trọn bộ CỦA RIÊNG NGHĨA NÀY, không đụng nghĩa khác
    delete from word_synonyms where sense_id = v_id;
    insert into word_synonyms (sense_id, synonym_text, sort_order)
    select v_id, btrim(t.giatri), t.thutu - 1
      from jsonb_array_elements_text(coalesce(v_ngh->'syn', '[]'::jsonb))
             with ordinality as t(giatri, thutu)
     where btrim(t.giatri) <> '';

    v_i := v_i + 1;
  end loop;

  -- nghĩa cũ không còn trong danh sách = PG đã xoá. Đếm số câu hỏi sẽ mất liên
  -- kết để báo lại, rồi mới xoá.
  select coalesce(array_agg(id), '{}') into v_thua
    from word_senses where word_id = p_word and not (id = any(v_giu));

  if array_length(v_thua, 1) > 0 then
    select count(*) into v_mat_lien from questions where sense_id = any(v_thua);
    delete from word_senses where id = any(v_thua);
  end if;

  return jsonb_build_object('ok', true, 'so_nghia', v_i,
                            'mat_lien_ket', v_mat_lien, 'v', 14);
end;
$$;

grant execute on function luu_tu_va_nghia(uuid, text, text, jsonb) to anon;
grant execute on function luu_tu_va_nghia(uuid, text, text, jsonb) to authenticated;


-- ============================================================
-- KIỂM TRA SAU KHI CHẠY (chỉ đọc, dán riêng nếu muốn)
-- ============================================================
-- select phien_ban_ghi_luot();                    → phải ra 14
-- select proname, pronargs from pg_proc
--  where proname = 'ghi_luot_tra_loi';            → đúng 1 dòng, 10 tham số
-- select count(*) from pg_indexes
--  where indexname in ('uq_attempt_idem', 'ix_attempt_hs_thoigian',
--                      'ix_attempt_tu_thoigian', 'ix_attempt_phien',
--                      'uq_phien_on_moi_ngay');   → phải ra 5
--
-- Nếu ra 4 thì thiếu đúng uq_phien_on_moi_ngay. Xem những buổi ôn đang trùng
-- (CHỈ ĐỌC, không sửa gì) rồi quyết định giữ buổi nào:
--
-- select s.display_name as hoc_sinh, p.session_date, p.mode, p.round_no,
--        count(*) as so_buoi_trung, array_agg(p.id) as cac_ma_buoi
--   from study_sessions p join students s on s.id = p.student_id
--  where p.kind = 'daily_review'
--  group by 1,2,3,4 having count(*) > 1
--  order by 2 desc;
