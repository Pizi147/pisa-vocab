-- =====================================================================
--  SOI KHO TRƯỚC VÀ SAU KHI CHẠY V15 — CHỈ ĐỌC, GỘP THÀNH MỘT BẢNG
--  Ngày: 25/08/2026
--
--  Dán CẢ file vào Supabase → SQL Editor → Run. Kết quả hiện ra MỘT bảng
--  duy nhất, đọc từ trên xuống theo số thứ tự mục.
--
--  ⚠️ VÌ SAO GỘP MỘT BẢNG: Supabase chỉ hiện kết quả của câu lệnh CUỐI CÙNG.
--  Bản cũ có 7 câu lệnh riêng nên PG chỉ thấy mục 7, sáu mục kia bị giấu mất.
--  Nay cả file gom hết vào một bảng tạm rồi in một lần — không mục nào bị mất.
--
--  File này KHÔNG SỬA GÌ CẢ. Chạy bao nhiêu lần cũng được, TRƯỚC hay SAU khi
--  chạy V15 đều được (những mục cần thứ V15 mới tạo thì tự báo "CHƯA CHẠY V15").
--
--  ⚠️ V15 KHÔNG tự xoá hay gộp buổi học trùng. Đó là dữ liệu học thật của các em,
--  máy không được tự quyết. File này chỉ LIỆT KÊ ra để PG tự nhìn rồi quyết.
-- =====================================================================

do $$
declare
  v_ver text;
  v_txt text;
  n     int;
begin
  drop table if exists pg_temp.soi_v15;
  create temp table soi_v15 (stt numeric, muc text, ket_qua text, chi_tiet text);

  -- ---- 1. ĐANG Ở PHIÊN BẢN NÀO ----
  begin
    select phien_ban_ghi_luot()::text into v_ver;
  exception when others then
    v_ver := '?';                          -- kho quá cũ, chưa có cả hàm báo phiên bản
  end;
  insert into soi_v15 values (1, '1. Phiên bản hàm ghi',
    case v_ver when '15' then 'OK — đã chạy V15'
               when '14' then 'CHƯA chạy V15 (đang ở V14)'
               else 'Lạ (' || v_ver || ') — nên xem lại' end, null);

  -- ---- 2. HAI CỘT MỚI ĐÃ CÓ CHƯA ----
  insert into soi_v15
  select 2, '2. Cột question_attempts.' || c,
    case when exists (select 1 from information_schema.columns
                       where table_name = 'question_attempts' and column_name = c)
         then 'đã có' else 'CHƯA CÓ (chỉ có sau khi chạy V15)' end, null
  from unnest(array['item_index', 'sense_id']) c;

  -- ---- 3. BA CHỈ MỤC QUAN TRỌNG ----
  -- uq_attempt_o_cau      (V15) — một ô câu + một từ = nhiều nhất một dòng
  -- uq_phien_on_moi_ngay  (V14) — một em + một mục + một ngày = một buổi ôn
  -- uq_attempt_idem       (V14) — chống ghi trùng khi em bấm lại vì mạng treo
  insert into soi_v15
  select 3, '3. Chỉ mục ' || i,
    case when exists (select 1 from pg_indexes where indexname = i)
         then 'đã có' else 'CHƯA CÓ' end, null
  from unnest(array['uq_attempt_o_cau', 'uq_phien_on_moi_ngay', 'uq_attempt_idem']) i;

  -- ---- 4. CÓ HAI DÒNG TRẢ LỜI CHO CÙNG MỘT Ô CÂU KHÔNG ----
  -- Nếu CÓ, chỉ mục uq_attempt_o_cau sẽ không tạo được. V15 vẫn chạy hết mọi phần
  -- khác và in lời nhắc, không hỏng gì cả.
  --
  -- ⚠️ Mục này tự SUY LẠI số thứ tự ô đúng y cách PHẦN 2 của V15 sẽ suy (đọc từ mã
  -- lượt, rồi tới từ chỉ xuất hiện một lần trong buổi), nên trả lời được câu hỏi
  -- "chạy V15 xong thì chỉ mục có tạo được không" NGAY TỪ TRƯỚC KHI CHẠY V15.
  --
  -- ⚠️ to_jsonb(a)->>'item_index' thay vì a.item_index: viết thẳng tên cột thì
  -- Postgres báo lỗi ngay lúc ĐỌC câu lệnh nếu cột chưa có, làm hỏng cả file. Đọc
  -- qua jsonb thì cột chưa có chỉ ra null.
  insert into soi_v15
  with o_cau as (
    select s.id as sid, (e.ord - 1) as idx, e.val->>'word_id' as w
      from study_sessions s
      cross join lateral jsonb_array_elements(coalesce(s.question_order, '[]'::jsonb))
                   with ordinality e(val, ord)
     where jsonb_typeof(s.question_order) = 'array'
  ),
  duy_nhat as (
    select sid, w, min(idx) as idx from o_cau
     where w is not null and w <> '' group by sid, w having count(*) = 1
  ),
  suy_ra as (
    select a.session_id, a.word_id,
           coalesce(
             (to_jsonb(a)->>'item_index')::int,
             case when a.idem_key ~ '^[0-9a-fA-F-]{36}:[0-9]+:[0-9a-fA-F-]{36}$'
                  then nullif(split_part(a.idem_key, ':', 2), '')::int end,
             d.idx
           ) as o
      from question_attempts a
      left join duy_nhat d on d.sid = a.session_id and d.w = a.word_id::text
     where a.session_id is not null
  )
  select 4.1,
         '   buổi ' || left(r.session_id::text, 8) || ' · ô ' || r.o,
         count(*)::text || ' dòng cho cùng một ô',
         'từ: ' || coalesce(w.term, '(không rõ)')
    from suy_ra r
    left join vocab_words w on w.id = r.word_id
   where r.o is not null
   group by r.session_id, r.o, r.word_id, w.term
  having count(*) > 1
   order by count(*) desc
   limit 100;

  select count(*) into n from soi_v15 where stt = 4.1;
  insert into soi_v15 values (4, '4. Ô câu có nhiều hơn một dòng trả lời',
    case when n = 0 then '✓ không có — chỉ mục uq_attempt_o_cau sẽ tạo được'
         else '⚠️ ' || n || ' ô bị trùng — chỉ mục uq_attempt_o_cau sẽ KHÔNG tạo được. '
              || 'V15 vẫn chạy hết mọi phần khác, chỉ bỏ riêng chỉ mục này.' end, null);

  -- ---- 5. CÓ HAI BUỔI ÔN TRÙNG NHAU KHÔNG ----
  -- Đây là thứ làm V14 không tạo được chỉ mục chống trùng buổi. Kết quả bị chia
  -- đôi giữa hai buổi nên không buổi nào đủ câu để tính "xong hôm nay".
  insert into soi_v15
  select 5.1,
         '   em ' || coalesce(st.display_name, '(?)') || ' · ' || s.session_date
                  || ' · ' || coalesce(s.mode, '(?)'),
         count(*)::text || ' buổi trùng',
         string_agg(left(s.id::text, 8) || ' (' || s.status || ')', ' · ' order by s.created_at)
    from study_sessions s
    left join students st on st.id = s.student_id
   where s.kind = 'daily_review'
   group by s.student_id, st.display_name, s.session_date, s.mode, s.round_no
  having count(*) > 1
   order by s.session_date desc
   limit 100;

  select count(*) into n from soi_v15 where stt = 5.1;
  insert into soi_v15 values (5, '5. Buổi ôn trùng nhau',
    case when n = 0 then '✓ không có buổi ôn nào bị nhân đôi'
         else '⚠️ ' || n || ' nhóm buổi bị nhân đôi — kết quả bị chia đôi giữa hai buổi. '
              || 'Giữ buổi nào là quyền của PG, V15 không tự xoá.' end, null);

  -- ---- 6. BAO NHIÊU DÒNG CŨ ĐÃ SUY RA ĐƯỢC SỐ THỨ TỰ Ô ----
  -- V15 chỉ điền khi CHẮC CHẮN. Chỗ mơ hồ để trống — thà thiếu còn hơn bịa. Buổi
  -- nào mọi dòng đều trống thì V15 tự dùng lại cách đếm cũ cho riêng buổi đó.
  if exists (select 1 from information_schema.columns
              where table_name = 'question_attempts' and column_name = 'item_index') then
    execute
      'select count(*) filter (where item_index is not null) || '' có số ô · '' ||
              count(*) filter (where item_index is null)     || '' chưa suy ra · '' ||
              count(*)                                        || '' tổng''
         from question_attempts where session_id is not null'
      into v_txt;
    insert into soi_v15 values (6, '6. Dòng trả lời trong buổi học', v_txt, null);
  else
    insert into soi_v15 values (6, '6. Dòng trả lời trong buổi học',
      'CHƯA CHẠY V15 — chưa có cột item_index để đếm', null);
  end if;

  -- ---- 7. BUỔI ĐANG DỞ MÀ THẬT RA ĐÃ LÀM ĐỦ (hoặc ngược lại) ----
  -- So trạng thái buổi với câu trả lời của chính hàm V15:
  --   in_progress mà kho nói ĐÃ XONG → buổi bị kẹt, đáng lẽ đã xong
  --   completed  mà kho nói CHƯA XONG → buổi đóng sớm (lỗi V14 để lại)
  -- V15 KHÔNG tự sửa mấy dòng này — đó là lịch sử học thật.
  --
  -- ⚠️ Mục này hỏi CHÍNH HÀM của V15. Chưa chạy V15 thì chưa có hàm; viết thẳng
  -- tên hàm vào là hỏng cả file. Nên gói bằng to_regprocedure + execute.
  if to_regprocedure('phien_con_thieu(uuid)') is null then
    insert into soi_v15 values (7, '7. Buổi lệch trạng thái',
      'CHƯA CHẠY V15 — chưa có hàm phien_con_thieu, mục này bỏ qua', null);
  else
    execute $q$
      insert into soi_v15
      select 7.1,
             '   buổi ' || left(s.id::text, 8) || ' · em ' || coalesce(st.display_name, '(?)'),
             s.status || ' nhưng kho nói ' ||
               case when (phien_con_thieu(s.id)->>'xong')::boolean then 'ĐÃ XONG' else 'CHƯA XONG' end,
             s.session_date::text || ' · ' || coalesce(s.mode, '(?)')
        from study_sessions s
        left join students st on st.id = s.student_id
       where s.kind = 'daily_review'
         and s.session_date >= current_date - 30
         and ((s.status = 'in_progress' and (phien_con_thieu(s.id)->>'xong')::boolean)
           or (s.status = 'completed'   and not (phien_con_thieu(s.id)->>'xong')::boolean))
       order by s.session_date desc
       limit 100
    $q$;
    select count(*) into n from soi_v15 where stt = 7.1;
    insert into soi_v15 values (7, '7. Buổi lệch trạng thái',
      case when n = 0 then '✓ không có buổi nào lệch — trạng thái khớp với kho'
           else '⚠️ ' || n || ' buổi lệch (V15 KHÔNG tự sửa — đây là lịch sử học thật)' end, null);
  end if;
end $$;

select muc      as "MỤC",
       ket_qua  as "KẾT QUẢ",
       chi_tiet as "CHI TIẾT"
  from soi_v15
 order by stt;
