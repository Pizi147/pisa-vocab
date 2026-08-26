-- =====================================================================
--  SOI KHO TRƯỚC VÀ SAU KHI CHẠY V16 — CHỈ ĐỌC, GỘP THÀNH MỘT BẢNG
--  Ngày: 25/08/2026
--
--  Dán CẢ file vào Supabase → SQL Editor → Run. Kết quả hiện ra MỘT bảng duy
--  nhất, đọc từ trên xuống theo số thứ tự mục.
--
--  ⚠️ VÌ SAO GỘP MỘT BẢNG: Supabase chỉ hiện kết quả của câu lệnh CUỐI CÙNG. Để
--  mỗi mục một `select` là PG chỉ thấy mục cuối, các mục kia chạy rồi bị giấu.
--
--  File này KHÔNG SỬA GÌ CẢ. Chạy bao nhiêu lần cũng được, TRƯỚC hay SAU khi
--  chạy V16 đều được.
--
--  ⚠️ V16 KHÔNG tự đóng hay gộp phiên trùng. Đó là dữ liệu học thật của các em,
--  máy không được tự quyết. File này chỉ LIỆT KÊ ra để PG tự nhìn rồi quyết.
-- =====================================================================

do $$
declare
  v_ver text;
  v_txt text;
  n     int;
begin
  drop table if exists pg_temp.soi_v16;
  create temp table soi_v16 (stt numeric, muc text, ket_qua text, chi_tiet text);

  -- ---- 1. ĐANG Ở PHIÊN BẢN NÀO ----
  begin
    select phien_ban_ghi_luot()::text into v_ver;
  exception when others then
    v_ver := '?';
  end;
  insert into soi_v16 values (1, '1. Phiên bản hàm ghi',
    -- ⚠️ So sánh ">= 16", KHÔNG so sánh "= 16". Bản sau (V17, V18...) vẫn đã có
    -- V16 trong người; bắt đúng bằng 16 là mỗi lần thêm migration mới thì file soi
    -- này lại quay ra báo "Lạ" và không ai soi được gì nữa.
    case when v_ver ~ '^[0-9]+$' and v_ver::int >= 16 then 'OK — đã chạy V16'
               when v_ver = '15' then 'CHƯA chạy V16 (đang ở V15 — chạy được V16 ngay)'
               when v_ver = '14' then 'MỚI Ở V14 — phải chạy V15 TRƯỚC, rồi mới tới V16'
               when v_ver = '13' then 'MỚI Ở V13 — phải chạy V14 → V15 → V16'
               else 'Lạ (' || v_ver || ') — nên xem lại' end, null);

  -- ---- 2. HAI HÀM MỚI ĐÃ CÓ CHƯA ----
  insert into soi_v16
  select 2, '2. Hàm ' || split_part(f, '(', 1),
    case when to_regprocedure(f) is not null then 'đã có' else 'CHƯA CÓ (chỉ có sau khi chạy V16)' end, null
  from unnest(array[
    'lay_hoac_tao_phien_v16(uuid,text,uuid,text,int,jsonb,jsonb,date)',
    'cap_nhat_tien_do_phien_v16(uuid,int,text,jsonb)']) f;

  -- ---- 3. CHỈ MỤC MỘT-HOẠT-ĐỘNG-MỘT-PHIÊN ----
  insert into soi_v16 values (3, '3. Chỉ mục uq_phien_dang_lam',
    case when exists (select 1 from pg_indexes where indexname = 'uq_phien_dang_lam')
         then 'đã có' else 'CHƯA CÓ — xem mục 4 bên dưới' end, null);

  -- ---- 4. MỘT HOẠT ĐỘNG ĐANG CÓ HAI PHIÊN CÙNG CHẠY ----
  -- Đây là thứ làm chỉ mục ở mục 3 không tạo được, và cũng là lỗi thật: em làm
  -- bài ở tab này, tab kia đếm sang phiên khác, kết quả chia đôi nên không phiên
  -- nào đủ để tính là xong.
  --
  -- ⚠️ Chạy được cả TRƯỚC lẫn SAU V16 — chỉ đọc cột có sẵn từ lâu, không đụng gì
  -- của V16.
  insert into soi_v16
  select 4.1,
         '   em ' || coalesce(st.display_name, '(?)') || ' · ' || s.kind
                  || coalesce(' · ' || s.mode, ''),
         count(*)::text || ' phiên cùng chạy',
         string_agg(left(s.id::text, 8) || ' (' || s.session_date || ')', ' · ' order by s.created_at, s.id)
    from study_sessions s
    left join students st on st.id = s.student_id
   where s.status = 'in_progress'
     -- ⚠️ CHỈ XÉT PHIÊN HỌC THẬT. Bảng này còn chứa hai loại DẤU NGÀY:
     --   'flow'  = hôm nay em xong phần ôn bắt buộc (đếm chuỗi ngày học)
     --   'visit' = hôm nay không có gì phải ôn      (ngày rảnh)
     -- Mỗi ngày một dòng, để nguyên ở trạng thái in_progress vì không ai làm chúng.
     -- Nhiều dòng flow của một em = em ấy xong nhiều NGÀY. Đó là dữ liệu ĐÚNG,
     -- không phải phiên trùng. Bản đầu của file soi này kể chúng vào và suýt làm
     -- tôi cài một chỉ mục chặn mất dấu ngày học của các em.
     and s.kind in ('exercise', 'flashcard', 'daily_review')
   group by s.student_id, st.display_name, s.kind, s.set_id, s.mode
  having count(*) > 1
   order by count(*) desc
   limit 100;

  select count(*) into n from soi_v16 where stt = 4.1;
  insert into soi_v16 values (4, '4. Hoạt động có HAI phiên cùng chạy',
    case when n = 0 then '✓ không có — chỉ mục uq_phien_dang_lam sẽ tạo được'
         else '⚠️ ' || n || ' hoạt động bị nhân đôi. V16 TỰ DỌN: mỗi hoạt động giữ '
              || 'lại dòng ĐI XA NHẤT (current_index lớn nhất), các dòng còn lại '
              || 'chuyển sang "bỏ dở". KHÔNG xoá dòng nào, lịch sử trả lời không '
              || 'đụng tới. Dọn xong chỉ mục mới tạo được.' end, null);

  -- ---- 5. PHIÊN ĐANG DỞ ĐÃ QUÁ CŨ ----
  -- Buổi ÔN của ngày cũ đáng lẽ đã được đóng lại (dongPhienOnCu). Còn sót nghĩa
  -- là có đường nào đó chưa đóng — chúng nằm lại mãi ở trạng thái "đang làm dở".
  -- Lượt BÀI TẬP dở thì được phép để lâu (chủ ý của PG), nên liệt kê riêng.
  select count(*) into n from study_sessions
   where status = 'in_progress' and kind = 'daily_review'
     and session_date < (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  insert into soi_v16 values (5, '5. Buổi ÔN của ngày cũ còn đang dở',
    case when n = 0 then '✓ không có'
         else '⚠️ ' || n || ' buổi — V16 sẽ đóng hết (chuyển sang "bỏ dở"), đúng '
              || 'việc mà web vẫn làm mỗi lần em mở màn hình ôn. Lượt BÀI TẬP dở '
              || 'thì KHÔNG bị đụng.' end, null);

  select count(*) into n from study_sessions
   where status = 'in_progress' and kind <> 'daily_review'
     and session_date < (now() at time zone 'Asia/Ho_Chi_Minh')::date - 30;
  insert into soi_v16 values (6, '6. Lượt bài tập/flashcard dở quá 30 ngày',
    case when n = 0 then '✓ không có'
         else n || ' lượt — không phải lỗi, chỉ là em bỏ dở lâu rồi' end, null);
  -- ---- 7. PHIÊN LẪN LỘN: vừa có dòng cũ vừa có dòng mới ----
  -- Em bắt đầu buổi trên máy còn giữ bản web CŨ (ghi không có số thứ tự ô), rồi
  -- làm tiếp trên máy có bản MỚI. Hàm của V15 bỏ qua toàn bộ dòng cũ nên buổi
  -- không bao giờ đóng. V16 sửa chỗ này — mục dưới đếm xem còn bao nhiêu buổi thế.
  --
  -- ⚠️ Đọc cột item_index qua to_jsonb: viết thẳng tên cột thì kho chưa chạy V15
  -- sẽ báo lỗi ngay lúc ĐỌC câu lệnh và cả file chết từ đó.
  select count(*) into n from (
    select a.session_id
      from question_attempts a
     where a.session_id is not null
     group by a.session_id
    having count(*) filter (where (to_jsonb(a)->>'item_index') is not null) > 0
       and count(*) filter (where (to_jsonb(a)->>'item_index') is null) > 0
  ) x;
  insert into soi_v16 values (7, '7. Buổi có CẢ dòng cũ lẫn dòng mới',
    case when n = 0 then '✓ không có'
         else n || ' buổi — trước V16 những buổi này không bao giờ đóng được. '
              || 'Chạy V16 xong là chúng tự đóng đúng lúc, không mất dòng nào.' end, null);
end $$;

select muc      as "MỤC",
       ket_qua  as "KẾT QUẢ",
       chi_tiet as "CHI TIẾT"
  from soi_v16
 order by stt;
