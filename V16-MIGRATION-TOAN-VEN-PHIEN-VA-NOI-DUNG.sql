-- =====================================================================
--  V16 — MỘT HOẠT ĐỘNG CHỈ CÓ MỘT PHIÊN ĐANG CHẠY
--  Ngày: 25/08/2026
--
--  CHẠY SAU V15. KHÔNG đụng lại V13, V14, V15.
--
--  CÁCH CHẠY:
--    Supabase → SQL Editor → New query (ô TRỐNG hoàn toàn)
--    → dán TOÀN BỘ file này → Run.
--
--  AN TOÀN:
--    • Chạy lại bao nhiêu lần cũng không hỏng gì (mọi lệnh đều idempotent).
--    • KHÔNG xoá một dòng lịch sử nào.
--    • KHÔNG tự gộp hay đóng phiên trùng — chỉ liệt kê ra để PG tự quyết.
--
--  TRƯỚC KHI CHẠY: dán `KIEM-TRA-TRUOC-SAU-V16.sql` (chỉ đọc) để soi kho.
--
-- ---------------------------------------------------------------------
--  BA CHUYỆN THẬT FILE NÀY SỬA
--
--  1. HAI TAB / BẤM HAI LẦN → HAI PHIÊN.
--     V15 có hàm lấy-hoặc-tạo nhưng web CHỈ nối cho buổi ôn. Bài tập trong bộ và
--     flashcard vẫn chèn thẳng, mà lại theo kiểu ĐỌC TRƯỚC rồi mới CHÈN: hai tab
--     cùng đọc thấy "chưa có phiên nào" rồi cùng chèn. Em làm bài ở tab này, tab
--     kia đếm sang phiên khác, kết quả chia đôi.
--
--  2. HÀM V15 TRẢ VỀ CẢ PHIÊN ĐÃ ĐÓNG.
--     `lay_hoac_tao_phien_v15` tìm phiên theo (em, loại, bộ, ngày, dạng, lượt) mà
--     KHÔNG hỏi trạng thái. Buổi đã `completed` vẫn được trả về như buổi đang
--     chạy → em bấm vào là quay lại một buổi đã xong, làm lại từ đầu, và lượt vừa
--     làm không được tính vào đâu cả.
--
--  3. TAB CŨ KÉO LÙI TIẾN ĐỘ.
--     `saveFlashcardState` ghi bằng `.eq("id", …)` trần: một tab mở từ lâu gửi
--     lệnh muộn là kéo em về đúng thẻ cũ, và tệ hơn — nó ghi `status` lấy từ bản
--     trong máy, nên một phiên ĐÃ XONG có thể bị lật ngược về "đang làm dở".
-- =====================================================================


-- =====================================================================
--  PHẦN 0 — BẮT BUỘC PHẢI CÓ V15 TRƯỚC
-- =====================================================================
-- ⚠️ DỪNG HẲN nếu kho chưa chạy V15. Cài V16 lên một kho thiếu V15 là để lại một
-- kho nửa vời: hàm mới gọi những thứ chưa tồn tại, mà lỗi thì chỉ nổ ra sau này
-- lúc em đang làm bài. Thà không cài còn hơn cài nửa chừng.
--
-- `raise exception` làm cả file dừng và HOÀN TÁC mọi thứ đã chạy phía trên.
do $$
declare v int;
begin
  begin
    execute 'select phien_ban_ghi_luot()' into v;
  exception when others then
    raise exception E'CHƯA CHẠY V13/V14/V15 — kho chưa có cả hàm báo phiên bản.\n'
      '  Thứ tự phải chạy: V13 → V14 → V15 → V16. Dừng lại, chưa cài gì cả.';
  end;
  if v < 15 then
    raise exception E'KHO ĐANG Ở PHIÊN BẢN % — CHƯA ĐỦ ĐỂ CHẠY V16.\n'
      '  Đang ở V13 → chạy V14, rồi V15, rồi mới tới V16.\n'
      '  Đang ở V14 → chạy V15, rồi mới tới V16.\n'
      '  Dừng lại, chưa cài gì cả.', v;
  end if;
  if to_regprocedure('phien_con_thieu(uuid)') is null then
    raise exception E'Kho báo phiên bản % nhưng KHÔNG có hàm phien_con_thieu.\n'
      '  V15 chạy chưa trọn. Chạy lại V15 rồi mới tới V16. Dừng lại.', v;
  end if;
  raise notice 'V16: kho đang ở V% — đủ điều kiện, bắt đầu cài.', v;
end $$;


-- =====================================================================
--  PHẦN 1 — LẤY-HOẶC-TẠO PHIÊN, CHO CẢ BA LOẠI HOẠT ĐỘNG
-- =====================================================================
-- Khác V15 ở ba điểm, mỗi điểm sửa một lỗi thật:
--
--   1. CHỈ TÌM PHIÊN ĐANG CHẠY (`status = 'in_progress'`).
--      Phiên `completed` / `cancelled` / `abandoned` là trạng thái CUỐI. Trả nó
--      về như phiên đang chạy là mở lại một buổi đã đóng.
--
--   2. KHÔNG HỎI `round_no` LÚC TÌM.
--      Ý nghĩa thật của luật là "mỗi hoạt động chỉ có MỘT phiên đang chạy", chứ
--      không phải "mỗi lượt một phiên". Hai tab cùng đọc số lượt cũ rồi cùng xin
--      lượt 1 thì V15 khớp nhau (may), nhưng một tab đọc kịp số mới và xin lượt 2
--      thì V15 tạo phiên thứ hai trong khi lượt 1 còn đang dở. `round_no` vẫn
--      được dùng khi TẠO MỚI.
--
--   3. NGÀY LÀ TUỲ CHỌN (`p_ngay`).
--      Buổi ôn phải bó trong ngày — buổi ôn của hôm qua không được làm tiếp.
--      Nhưng lượt bài tập trong bộ đang dở thì KHÔNG tự huỷ kể cả sang ngày mới
--      (chủ ý của PG, xem chú thích trong startExerciseSession). Truyền ngày vào
--      thì tìm trong ngày đó; để trống thì tìm bất kể ngày.
create or replace function lay_hoac_tao_phien_v16(
  p_student uuid,
  p_kind    text,           -- 'daily_review' | 'exercise' | 'flashcard'
  p_set     uuid,           -- null với daily_review
  p_mode    text,
  p_round   int,            -- CHỈ dùng khi tạo mới
  p_cau     jsonb,          -- danh sách câu, CHỈ dùng khi tạo mới
  p_state   jsonb,
  p_ngay    date default null   -- null = tìm bất kể ngày
) returns study_sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hnay date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_ra   study_sessions%rowtype;
  v_khoa bigint;
begin
  if p_student is null or p_kind is null then
    raise exception 'Thiếu mã học sinh hoặc loại buổi';
  end if;

  -- Khoá theo KHOÁ LOGIC CỦA HOẠT ĐỘNG: em + loại + bộ + dạng (+ ngày nếu có).
  -- Không có round_no trong khoá — xem lý do (2) ở trên.
  v_khoa := hashtextextended(
    p_student::text || '|' || p_kind || '|' || coalesce(p_set::text, '') || '|' ||
    coalesce(p_mode, '') || '|' || coalesce(p_ngay::text, '*'), 0);
  perform pg_advisory_xact_lock(v_khoa);

  select * into v_ra from study_sessions
   where student_id = p_student
     and kind = p_kind
     and status = 'in_progress'
     and coalesce(set_id::text, '') = coalesce(p_set::text, '')
     and coalesce(mode, '') = coalesce(p_mode, '')
     and (p_ngay is null or session_date = p_ngay)
   -- ⚠️ Thứ tự XÁC ĐỊNH bằng created_at rồi tới id. Không dựa vào thứ tự trả về
   -- mặc định: mã phiên là UUID ngẫu nhiên nên "phiên đầu tiên" sẽ đổi mỗi lần
   -- đọc, và hai tab có thể nhận hai phiên khác nhau dù cả hai đều đang chạy.
   order by created_at, id
   limit 1;
  if found then return v_ra; end if;

  insert into study_sessions (student_id, kind, set_id, mode, round_no, session_date,
                              question_order, current_index, status, state)
  values (p_student, p_kind, p_set, p_mode, coalesce(p_round, 1),
          coalesce(p_ngay, v_hnay),
          coalesce(p_cau, '[]'::jsonb), 0, 'in_progress',
          coalesce(p_state, '{}'::jsonb))
  returning * into v_ra;
  return v_ra;
end;
$$;

grant execute on function lay_hoac_tao_phien_v16(uuid, text, uuid, text, int, jsonb, jsonb, date) to anon;
grant execute on function lay_hoac_tao_phien_v16(uuid, text, uuid, text, int, jsonb, jsonb, date) to authenticated;


-- =====================================================================
--  PHẦN 2 — TIẾN ĐỘ PHIÊN CHỈ ĐI MỘT CHIỀU
-- =====================================================================
-- Mọi lệnh ghi tiến độ phải đi qua đây. Ba điều hàm này bảo đảm:
--
--   • Chỉ số câu KHÔNG BAO GIỜ GIẢM. Một tab mở từ sáng gửi lệnh muộn thì lệnh đó
--     bị bỏ qua, chứ không kéo em quay lại thẻ cũ.
--   • Phiên ĐÃ ĐÓNG thì không nhận lệnh nào nữa. Không có đường nào lật một buổi
--     `completed` về `in_progress`.
--   • `state` được TRỘN chứ không ghi đè. Ghi đè là mất ảnh chụp mục ôn, mất danh
--     sách câu hỏng — những thứ tab kia vừa ghi vào.
--
-- Luôn trả về dòng THẬT sau khi ghi (hoặc dòng hiện tại nếu không ghi gì), để web
-- đồng bộ lại theo kho chứ không tự đoán.
create or replace function cap_nhat_tien_do_phien_v16(
  p_session uuid,
  p_index   int  default null,   -- null = không đụng tới
  p_status  text default null,   -- chỉ nhận completed | cancelled | abandoned
  p_state   jsonb default null   -- trộn vào state đang có
) returns study_sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ra  study_sessions%rowtype;
  v_idx int;
  v_tt  text;
begin
  if p_session is null then
    raise exception 'Thiếu mã phiên';
  end if;
  -- Khoá dòng lại rồi mới đọc: hai lệnh cùng lúc phải xếp hàng, không thì cả hai
  -- cùng đọc chỉ số cũ rồi cùng ghi đè nhau.
  select * into v_ra from study_sessions where id = p_session for update;
  if not found then
    raise exception 'Không tìm thấy phiên %', p_session;
  end if;

  -- ⚠️ Trạng thái CUỐI thì trả nguyên về, KHÔNG ghi gì. Đây là chốt chống mở lại
  -- buổi đã đóng — và cũng là lý do hàm trả về dòng thật: web thấy status đã là
  -- completed thì biết mà dừng, thay vì tưởng mình vừa ghi thành công.
  if v_ra.status <> 'in_progress' then
    return v_ra;
  end if;

  v_idx := v_ra.current_index;
  if p_index is not null and p_index > v_idx then v_idx := p_index; end if;

  v_tt := v_ra.status;
  if p_status in ('completed', 'cancelled', 'abandoned') then v_tt := p_status; end if;

  update study_sessions
     set current_index = v_idx,
         status        = v_tt,
         state         = coalesce(state, '{}'::jsonb) || coalesce(p_state, '{}'::jsonb),
         updated_at    = now()
   where id = p_session
  returning * into v_ra;
  return v_ra;
end;
$$;

grant execute on function cap_nhat_tien_do_phien_v16(uuid, int, text, jsonb) to anon;
grant execute on function cap_nhat_tien_do_phien_v16(uuid, int, text, jsonb) to authenticated;


-- =====================================================================
--  PHẦN 3 — MỘT HOẠT ĐỘNG CHỈ ĐƯỢC CÓ MỘT PHIÊN ĐANG CHẠY
-- =====================================================================
-- Hàng rào thứ hai bên cạnh khoá tư vấn: khoá tư vấn chặn hai tab chạy CÙNG LÚC,
-- chỉ mục này chặn cả những đường ghi khác (mã cũ còn trong bộ nhớ đệm máy em,
-- hoặc một lệnh chèn thẳng còn sót ở đâu đó).
--
-- ⚠️ Chỉ mục PHẦN: chỉ ràng buộc dòng `in_progress`. Phiên đã đóng thì có bao
-- nhiêu cũng được — đó là lịch sử học thật.
--
-- ⚠️ Kho đang có hai phiên cùng chạy từ trước thì lệnh này hỏng. Bắt lỗi rồi in
-- lời nhắc, KHÔNG để cả file dừng — mọi phần khác của V16 vẫn cần chạy. Y như
-- cách V14/V15 xử lý chỉ mục của chúng.
do $$
begin
  create unique index if not exists uq_phien_dang_lam
    on study_sessions (
      student_id, kind,
      coalesce(set_id, '00000000-0000-0000-0000-000000000000'::uuid),
      coalesce(mode, ''))
    where status = 'in_progress';
  raise notice 'V16: chỉ mục một-hoạt-động-một-phiên ĐÃ CÓ.';
exception when others then
  raise notice 'V16: CHƯA tạo được chỉ mục uq_phien_dang_lam (%). Gần như chắc chắn kho đang có hai phiên cùng chạy cho một hoạt động. Chạy KIEM-TRA-TRUOC-SAU-V16.sql để xem là những phiên nào. Mọi phần khác của V16 vẫn đã chạy xong.', sqlerrm;
end $$;


-- =====================================================================
--  PHẦN 5 — PHIÊN LẪN LỘN: DÒNG CŨ KHÔNG ĐƯỢC BỎ QUÊN
-- =====================================================================
-- ⚠️ LỖI THẬT CỦA V15, SỬA Ở ĐÂY.
--
-- Chuyện của em: em bắt đầu buổi ôn trên điện thoại — máy đó còn giữ bản web CŨ
-- trong bộ nhớ đệm, nên mỗi câu ghi xuống KHÔNG có số thứ tự ô. Chiều em mở máy
-- tính, bản web MỚI, những câu sau ghi CÓ số thứ tự ô. Một buổi có cả hai loại.
--
-- Hàm V15 hỏi: "buổi này có dòng nào mang số thứ tự ô không?" — có MỘT dòng là nó
-- chuyển hẳn sang cách đếm mới và BỎ QUA TOÀN BỘ dòng cũ. Kết quả: em làm đủ hết
-- mà kho vẫn thấy thiếu gần hết các ô. Buổi KHÔNG BAO GIỜ ĐÓNG: chuỗi ngày học
-- đứt, mục ôn vẫn đỏ, và không có cách nào tự sửa.
--
-- Cách vá: một ô được tính là XONG khi
--    • có dòng trả lời đúng số thứ tự ô ấy cho từ ấy   (dòng mới — chính xác), HOẶC
--    • có dòng trả lời CŨ (không số thứ tự ô) cho chính từ ấy trong cùng buổi.
--
-- ⚠️ Nhánh thứ hai LỎNG hơn: một từ xuất hiện ở hai ô thì một dòng cũ tính cho cả
-- hai. Đó là đúng cách đếm của V14, và ở đây thà LỎNG còn hơn CHẶT — chặt thì em
-- làm xong mà buổi kẹt vĩnh viễn, lỗi nặng hơn hẳn. Chỉ áp cho từ THẬT SỰ có dòng
-- cũ, không phải cho mọi từ.
--
-- Buổi mà MỌI dòng đều cũ thì vẫn đi đường V14 y như trước, không đổi gì.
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
    -- ---- BUỔI CŨ HOÀN TOÀN: cách đếm của V14, giữ nguyên ----
    select count(distinct coalesce(a.question_id::text, a.word_id::text))
      into v_da_tl
      from question_attempts a where a.session_id = p_session;
    return jsonb_build_object('co_o_cau', false, 'tong_o', v_tong,
                              'thieu', '[]'::jsonb,
                              'xong', v_da_tl >= v_tong);
  end if;

  -- ---- BUỔI MỚI (hoặc LẪN LỘN): đếm theo Ô CÂU, có tính cả dòng cũ ----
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
  -- từ đã trả lời bằng DÒNG CŨ (không có số thứ tự ô) trong chính buổi này
  tu_dong_cu as (
    select distinct a.word_id::text as w
      from question_attempts a
     where a.session_id = p_session and a.item_index is null
  ),
  con_thieu as (
    select k.idx, k.w
      from can_co k
     where not exists (
       select 1 from question_attempts a
        where a.session_id = p_session
          and a.item_index = k.idx
          and a.word_id::text = k.w)
       and not exists (select 1 from tu_dong_cu c where c.w = k.w)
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
--  PHẦN 4 — SỐ PHIÊN BẢN
-- =====================================================================
-- Web hỏi hàm này để biết máy chủ đã chạy tới đâu, rồi tự chọn đường ghi.
create or replace function phien_ban_ghi_luot()
returns int language sql stable as $$ select 16 $$;

grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;

do $$ begin raise notice 'V16: xong. Kho nay o phien ban 16.'; end $$;
