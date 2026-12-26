-- ============================================================
-- KIỂM THỬ V15 TRÊN POSTGRES THẬT
-- ============================================================
-- Chạy bằng kiem-thu/kiem-thu-sql.js, SAU khi V13, V14 và V15 đã chạy.
-- KHÔNG BAO GIỜ chạy file này trên kho thật.
--
-- Vì sao phải là Postgres thật: mọi luật dưới đây nằm ở tầng CSDL — chỉ mục
-- unique phần, khoá tư vấn, jsonb với ordinality. Kho giả bằng JavaScript không
-- mô phỏng được, nên chạy ở đó thì phép thử xanh mà kho thật vẫn hỏng.
-- ============================================================

\set ON_ERROR_STOP on

-- ---------- dựng dữ liệu thử riêng cho V15 ----------
delete from question_attempts where student_id in (select id from students where username like 'v15_%');
delete from srs_states      where student_id in (select id from students where username like 'v15_%');
delete from study_sessions  where student_id in (select id from students where username like 'v15_%');
delete from students where username like 'v15_%';
delete from vocab_words where set_id in (select id from vocab_sets where title = 'V15 bộ thử');
delete from vocab_sets  where title = 'V15 bộ thử';

insert into students (id, username, display_name, password_hash)
values ('15151515-1515-1515-1515-151515151515', 'v15_em', 'V15 Em', 'x');

insert into vocab_sets (id, title) values ('15151515-0000-0000-0000-000000000001', 'V15 bộ thử');

insert into vocab_words (id, set_id, term) values
  ('15151515-0000-0000-0000-0000000000a1', '15151515-0000-0000-0000-000000000001', 'v15_mot'),
  ('15151515-0000-0000-0000-0000000000a2', '15151515-0000-0000-0000-000000000001', 'v15_hai'),
  ('15151515-0000-0000-0000-0000000000a3', '15151515-0000-0000-0000-000000000001', 'v15_ba'),
  ('15151515-0000-0000-0000-0000000000a4', '15151515-0000-0000-0000-000000000001', 'v15_bon'),
  ('15151515-0000-0000-0000-0000000000a5', '15151515-0000-0000-0000-000000000001', 'v15_nam');

-- psql KHÔNG thay biến vào bên trong khối do $$ ... $$, nên kết quả của hàm được
-- cất vào bảng tạm rồi đọc lại (giống cách kiem-thu-sql-v14.sql làm).
create temp table if not exists v15_kq (ten text primary key, js jsonb);


-- ============================================================
-- KT12 — HAI Ô CÂU CỦA CÙNG MỘT TỪ: PHẢI LÀM ĐỦ CẢ HAI MỚI XONG
-- ============================================================
-- Chuyện thật: bài ôn sinh hai câu tự sinh cho cùng một từ (trắc nghiệm nghĩa và
-- trắc nghiệm đồng nghĩa). Cả hai đều KHÔNG có mã câu hỏi.
--
-- V14 đếm số từ khác nhau → hai ô này gộp thành một → làm xong ô đầu là buổi đã
-- "đủ câu". Em mới làm một nửa mà buổi đóng.
insert into study_sessions (id, student_id, kind, mode, round_no, session_date,
                            question_order, current_index, status)
values ('15151515-0000-0000-0000-0000000000b1',
        '15151515-1515-1515-1515-151515151515', 'daily_review', 'today', 1, current_date,
        '[{"word_id":"15151515-0000-0000-0000-0000000000a1","kind":"meaning_mc"},
          {"word_id":"15151515-0000-0000-0000-0000000000a1","kind":"synonym_pick_mc"}]'::jsonb,
        0, 'in_progress');

-- Ô 0 xong
insert into v15_kq select 'hai_o_moi_o0', ghi_luot_tra_loi_v15(
  '15151515-1515-1515-1515-151515151515', '15151515-0000-0000-0000-0000000000b1',
  '15151515-0000-0000-0000-0000000000a1', null, 'meaning_mc', 'correct',
  null, 1, false, 'v15-b1-0', 0, null);

-- Máy em gửi "xong rồi" ở ô 1 nhưng CHƯA ghi ô 1 — kho phải nói KHÔNG.
insert into v15_kq select 'hai_o_ep_xong', ghi_luot_tra_loi_v15(
  '15151515-1515-1515-1515-151515151515', '15151515-0000-0000-0000-0000000000b1',
  '15151515-0000-0000-0000-0000000000a2', null, 'meaning_mc', 'correct',
  null, 2, true, 'v15-b1-ep', null, null);

do $$
declare j jsonb; st text;
begin
  select js into j from v15_kq where ten = 'hai_o_ep_xong';
  select status into st from study_sessions where id = '15151515-0000-0000-0000-0000000000b1';
  if (j->>'phien_xong')::boolean then
    raise notice 'HỎNG KT12: mới làm 1/2 ô mà kho báo buổi đã xong';
  end if;
  if st = 'completed' then
    raise notice 'HỎNG KT12: buổi bị đóng khi còn thiếu ô';
  end if;
end $$;

-- Làm nốt ô 1 → giờ mới được xong
insert into v15_kq select 'hai_o_o1', ghi_luot_tra_loi_v15(
  '15151515-1515-1515-1515-151515151515', '15151515-0000-0000-0000-0000000000b1',
  '15151515-0000-0000-0000-0000000000a1', null, 'synonym_pick_mc', 'correct',
  null, 2, true, 'v15-b1-1', 1, null);

do $$
declare j jsonb; st text;
begin
  select js into j from v15_kq where ten = 'hai_o_o1';
  select status into st from study_sessions where id = '15151515-0000-0000-0000-0000000000b1';
  if not (j->>'phien_xong')::boolean then
    raise notice 'HỎNG KT12: làm đủ cả hai ô rồi mà buổi vẫn chưa xong (%)', j;
  end if;
  if st <> 'completed' then
    raise notice 'HỎNG KT12: trạng thái buổi vẫn là % dù đã đủ ô', st;
  end if;
end $$;


-- ============================================================
-- KT13 — Ô NỐI TỪ: ĐỦ NĂM TỪ MỚI TÍNH LÀ XONG Ô ĐÓ
-- ============================================================
-- Chuyện thật: một câu nối từ ghi kết quả cho 5 từ. V14 đếm 5 từ khác nhau →
-- buổi 5 câu bị coi là làm xong hết ngay từ câu đầu.
-- Dòng cuối của nhóm là từ MƯỢN cho đủ cặp (đợt 4, D4 R2): word_id null → kho không được đòi lượt trả lời của nó.
insert into study_sessions (id, student_id, kind, mode, round_no, session_date,
                            question_order, current_index, status)
values ('15151515-0000-0000-0000-0000000000b2',
        '15151515-1515-1515-1515-151515151515', 'daily_review', 'od1', 1, current_date,
        '[{"kind":"matching","group":[
             {"word_id":"15151515-0000-0000-0000-0000000000a1"},
             {"word_id":"15151515-0000-0000-0000-0000000000a2"},
             {"word_id":"15151515-0000-0000-0000-0000000000a3"},
             {"word_id":"15151515-0000-0000-0000-0000000000a4"},
             {"word_id":"15151515-0000-0000-0000-0000000000a5"},
             {"word_id":null,"muon":"15151515-0000-0000-0000-0000000000a6"}]},
          {"word_id":"15151515-0000-0000-0000-0000000000a1","kind":"meaning_mc"}]'::jsonb,
        0, 'in_progress');

-- ghi 4/5 từ của ô 0
select ghi_luot_tra_loi_v15(
  '15151515-1515-1515-1515-151515151515', '15151515-0000-0000-0000-0000000000b2',
  w, null, 'matching', 'correct', null, 0, false,
  'v15-b2-0-' || w::text, 0, null)
  from unnest(array['15151515-0000-0000-0000-0000000000a1'::uuid,
                    '15151515-0000-0000-0000-0000000000a2'::uuid,
                    '15151515-0000-0000-0000-0000000000a3'::uuid,
                    '15151515-0000-0000-0000-0000000000a4'::uuid]) w;

do $$
declare j jsonb;
begin
  j := phien_con_thieu('15151515-0000-0000-0000-0000000000b2');
  if not exists (select 1 from jsonb_array_elements(j->'thieu') t where (t->>'o')::int = 0) then
    raise notice 'HỎNG KT13: mới nối 4/5 từ mà ô nối từ đã tính là xong (%)', j;
  end if;
  if (j->>'xong')::boolean then
    raise notice 'HỎNG KT13: buổi báo xong khi ô nối từ còn thiếu từ';
  end if;
end $$;

-- ghi nốt từ thứ 5 → ô 0 xong, nhưng ô 1 vẫn còn nên buổi CHƯA xong
insert into v15_kq select 'noi_tu_du5', ghi_luot_tra_loi_v15(
  '15151515-1515-1515-1515-151515151515', '15151515-0000-0000-0000-0000000000b2',
  '15151515-0000-0000-0000-0000000000a5', null, 'matching', 'correct',
  null, 1, false, 'v15-b2-0-nam', 0, null);

do $$
declare j jsonb;
begin
  select js into j from v15_kq where ten = 'noi_tu_du5';
  if not (j->>'o_xong')::boolean then
    raise notice 'HỎNG KT13: đủ 5 từ rồi mà ô nối từ vẫn báo chưa xong (%)', j;
  end if;
  if (j->>'phien_xong')::boolean then
    raise notice 'HỎNG KT13: xong ô nối từ mà đã đóng cả buổi — còn ô 1 chưa làm';
  end if;
end $$;


-- ============================================================
-- KT14 — BUỔI CŨ (chưa có số thứ tự ô) VẪN PHẢI ĐÓNG ĐƯỢC
-- ============================================================
-- Máy nào còn giữ bản web cũ trong bộ nhớ đệm vẫn ghi kiểu cũ, không gửi số thứ
-- tự ô. Ép luật mới lên buổi ấy là em làm xong mà buổi không bao giờ đóng —
-- chuỗi ngày học đứt oan.
insert into study_sessions (id, student_id, kind, mode, round_no, session_date,
                            question_order, current_index, status)
values ('15151515-0000-0000-0000-0000000000b3',
        '15151515-1515-1515-1515-151515151515', 'daily_review', 'od2', 1, current_date,
        '[{"word_id":"15151515-0000-0000-0000-0000000000a2","kind":"meaning_mc"}]'::jsonb,
        0, 'in_progress');

-- ghi KIỂU CŨ: qua hàm V14, không có số thứ tự ô
insert into v15_kq select 'buoi_cu', ghi_luot_tra_loi(
  '15151515-1515-1515-1515-151515151515', '15151515-0000-0000-0000-0000000000b3',
  '15151515-0000-0000-0000-0000000000a3', null, 'meaning_mc', 'correct',
  null, 1, true, 'v15-b3-cu');

do $$
declare j jsonb; st text;
begin
  j := phien_con_thieu('15151515-0000-0000-0000-0000000000b3');
  if (j->>'co_o_cau')::boolean then
    raise notice 'HỎNG KT14: buổi cũ mà lại nhận là có số thứ tự ô';
  end if;
  if not (j->>'xong')::boolean then
    raise notice 'HỎNG KT14: buổi cũ đã làm đủ mà không đóng được (%)', j;
  end if;
  select status into st from study_sessions where id = '15151515-0000-0000-0000-0000000000b3';
  if st <> 'completed' then
    raise notice 'HỎNG KT14: buổi cũ vẫn ở trạng thái %', st;
  end if;
end $$;


-- ============================================================
-- KT15 — CÙNG MỘT Ô + CÙNG MỘT TỪ KHÔNG ĐƯỢC THÀNH HAI DÒNG
-- ============================================================
-- Hai tab gửi hai MÃ LƯỢT khác nhau cho cùng một ô. Mã lượt không chặn được.
--
-- ⚠️ NÓI ĐÚNG PHÉP THỬ NÀY ĐO GÌ: nó đo NHÁNH XỬ LÝ trong hàm ghi — nhận ra "ô
-- này của từ này đã có dòng rồi" và trả về trung_lap thay vì chèn thêm. Nó KHÔNG
-- đo được chỉ mục uq_attempt_o_cau, vì gọi tuần tự thì chỉ mục lượt-đầu-ngày đã
-- chặn hộ từ trước. Chỉ mục là hàng rào cho hai lượt ghi CHẠY CÙNG LÚC, và cảnh
-- đó được đo ở kiem-thu-sql.js (mục "hai tab CHẠY CÙNG LÚC").
insert into v15_kq select 'hai_tab_o', ghi_luot_tra_loi_v15(
  '15151515-1515-1515-1515-151515151515', '15151515-0000-0000-0000-0000000000b1',
  '15151515-0000-0000-0000-0000000000a1', null, 'meaning_mc', 'wrong',
  null, 1, false, 'v15-b1-0-TAB-KHAC', 0, null);

do $$
declare n int; j jsonb;
begin
  select count(*) into n from question_attempts
   where session_id = '15151515-0000-0000-0000-0000000000b1'
     and item_index = 0 and word_id = '15151515-0000-0000-0000-0000000000a1';
  if n <> 1 then
    raise notice 'HỎNG KT15: một ô câu của một từ có % dòng trả lời', n;
  end if;
  select js into j from v15_kq where ten = 'hai_tab_o';
  if not (j->>'trung_lap')::boolean then
    raise notice 'HỎNG KT15: không nhận ra là tab khác đã ghi ô này (%)', j;
  end if;
end $$;


-- ============================================================
-- KT16 — HAI TAB MỞ CÙNG MỘT BUỔI ÔN → CHỈ MỘT BUỔI
-- ============================================================
delete from study_sessions
 where student_id = '15151515-1515-1515-1515-151515151515' and mode = 'hai_tab';

insert into v15_kq select 'tab_a', to_jsonb(lay_hoac_tao_phien_v15(
  '15151515-1515-1515-1515-151515151515', 'daily_review', null, 'hai_tab', 1,
  '[{"word_id":"15151515-0000-0000-0000-0000000000a1"}]'::jsonb,
  '{"bucket":"today","retry":false}'::jsonb));
insert into v15_kq select 'tab_b', to_jsonb(lay_hoac_tao_phien_v15(
  '15151515-1515-1515-1515-151515151515', 'daily_review', null, 'hai_tab', 1,
  '[{"word_id":"15151515-0000-0000-0000-0000000000a2"}]'::jsonb,
  '{"bucket":"today","retry":false}'::jsonb));

do $$
declare a jsonb; b jsonb; n int;
begin
  select js into a from v15_kq where ten = 'tab_a';
  select js into b from v15_kq where ten = 'tab_b';
  if a->>'id' <> b->>'id' then
    raise notice 'HỎNG KT16: hai tab nhận hai buổi khác nhau (% và %)', a->>'id', b->>'id';
  end if;
  select count(*) into n from study_sessions
   where student_id = '15151515-1515-1515-1515-151515151515' and mode = 'hai_tab';
  if n <> 1 then
    raise notice 'HỎNG KT16: kho có % buổi ôn cho cùng một mục trong cùng một ngày', n;
  end if;
  -- ⚠️ p_state phải được giữ. V14 không có tham số này nên gọi nó là mất sạch
  -- bucket / retry / ảnh chụp mục ôn, và em tải lại trang thì bài đổi hẳn.
  if coalesce(a->'state'->>'bucket', '') <> 'today' then
    raise notice 'HỎNG KT16: tạo buổi xong mất state (bucket) — %', a->'state';
  end if;
  -- tab thứ hai nhận lại buổi CŨ, không được ghi đè danh sách câu
  if b->'question_order'->0->>'word_id' <> '15151515-0000-0000-0000-0000000000a1' then
    raise notice 'HỎNG KT16: tab hai ghi đè danh sách câu của buổi đang có';
  end if;
end $$;


-- ============================================================
-- KT17 — (đã chuyển sang kiem-thu-sql.js)
-- ============================================================
-- ⚠️ Cảnh "hai tab cùng mở một buổi ôn" KHÔNG đo được bằng hai lời gọi tuần tự
-- trong cùng một file .sql: lời gọi thứ hai đọc thấy dòng lời gọi thứ nhất vừa
-- ghi, nên không cần khoá nào cũng xanh. Đã đo thật 24/08/2026 — bỏ hẳn
-- pg_advisory_xact_lock mà phép thử tuần tự vẫn đạt.
--
-- Phép thử thật nằm ở kiem-thu-sql.js: hai tiến trình psql chạy CÙNG LÚC, cái
-- thứ nhất giữ giao dịch mở 1 giây để cái thứ hai rơi trọn vào cửa sổ đó.

-- ============================================================
-- KT18 — DANH SÁCH Ô/TỪ CÒN THIẾU PHẢI NÓI ĐÚNG THIẾU GÌ
-- ============================================================
-- Màn hình dựa vào danh sách này để đưa em quay lại đúng ô chưa làm. Nói sai thì
-- em bị đưa về một câu đã làm rồi, hoặc tệ hơn: bỏ qua câu chưa làm.
do $$
declare j jsonb; o0 jsonb;
begin
  j := phien_con_thieu('15151515-0000-0000-0000-0000000000b2');
  if jsonb_array_length(j->'thieu') <> 1 then
    raise notice 'HỎNG KT18: đáng lẽ còn đúng 1 ô thiếu, báo % (%)', jsonb_array_length(j->'thieu'), j;
  end if;
  select t into o0 from jsonb_array_elements(j->'thieu') t limit 1;
  if (o0->>'o')::int <> 1 then
    raise notice 'HỎNG KT18: ô còn thiếu phải là ô 1, báo %', o0->>'o';
  end if;
  if not (o0->'tu' @> '["15151515-0000-0000-0000-0000000000a1"]'::jsonb) then
    raise notice 'HỎNG KT18: không nói đúng từ nào còn thiếu (%)', o0;
  end if;
end $$;


-- ---------- dọn ----------
delete from question_attempts where student_id = '15151515-1515-1515-1515-151515151515';
delete from srs_states      where student_id = '15151515-1515-1515-1515-151515151515';
delete from study_sessions  where student_id = '15151515-1515-1515-1515-151515151515';
delete from vocab_words where set_id = '15151515-0000-0000-0000-000000000001';
delete from vocab_sets  where id = '15151515-0000-0000-0000-000000000001';
delete from students where id = '15151515-1515-1515-1515-151515151515';
