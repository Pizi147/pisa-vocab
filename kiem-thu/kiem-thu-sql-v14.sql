-- ============================================================
-- KIỂM THỬ V14 TRÊN POSTGRES THẬT
-- ============================================================
-- Chạy bằng kiem-thu/kiem-thu-sql.js, SAU khi V13 và V14 đã chạy.
-- KHÔNG BAO GIỜ chạy file này trên kho thật.
--
-- Vì sao phải là Postgres thật: bốn luật dưới đây đều nằm ở tầng CSDL — chỉ mục
-- unique, jsonb_exists, on conflict do nothing. Kho giả bằng JavaScript không mô
-- phỏng được, nên chạy ở đó thì phép thử xanh mà kho thật vẫn hỏng.
-- ============================================================

\set ON_ERROR_STOP on

-- ---------- dựng dữ liệu thử riêng cho V14 ----------
delete from question_attempts where student_id in (select id from students where username like 'v14_%');
delete from srs_states      where student_id in (select id from students where username like 'v14_%');
delete from study_sessions  where student_id in (select id from students where username like 'v14_%');
delete from students where username like 'v14_%';
delete from vocab_words where set_id in (select id from vocab_sets where title = 'V14 bộ thử');
delete from vocab_sets  where title = 'V14 bộ thử';

insert into students (id, username, display_name, password_hash)
values ('55555555-5555-5555-5555-555555555555', 'v14_em', 'V14 Em', 'x');

insert into vocab_sets (id, title) values ('66666666-6666-6666-6666-666666666666', 'V14 bộ thử');
-- ⚠️ psql KHÔNG thay biến :'ten' vào bên trong khối do $$ ... $$ (nó coi đó là
-- một chuỗi). Nên kết quả trả về của hàm được cất vào bảng tạm này rồi đọc lại.
create temp table if not exists v14_kq (ten text primary key, js jsonb);

insert into vocab_words (id, set_id, term) values
  ('77777777-7777-7777-7777-777777777771', '66666666-6666-6666-6666-666666666666', 'v14_trung'),
  ('77777777-7777-7777-7777-777777777772', '66666666-6666-6666-6666-666666666666', 'v14_moc'),
  ('77777777-7777-7777-7777-777777777773', '66666666-6666-6666-6666-666666666666', 'v14_du_cau'),
  ('77777777-7777-7777-7777-777777777774', '66666666-6666-6666-6666-666666666666', 'v14_du_cau_2');

-- ============================================================
-- KT7 — GỬI LẠI ĐÚNG MÃ LƯỢT KHÔNG ĐƯỢC THÀNH HAI DÒNG
-- ============================================================
-- Cảnh: em bấm đáp án, mạng treo, em bấm lại. Lượt đầu thật ra đã tới nơi.
--
-- ⚠️ PHẢI THỬ Ở LƯỢT LUYỆN THÊM, KHÔNG PHẢI LƯỢT ĐẦU NGÀY.
-- Bản đầu của phép thử này gửi lại chính lượt ĐẦU NGÀY, và nó xanh kể cả khi bỏ
-- sạch phần chống trùng — vì chỉ mục uniq_attempt_first_of_day (mỗi em mỗi từ mỗi
-- ngày một lượt đầu) đã chặn hộ. Nghĩa là phép thử chẳng kiểm tra gì cả.
-- Lượt thứ hai trở đi KHÔNG có chỉ mục nào che, nên nó mới là chỗ thật.

-- lượt đầu ngày (mã riêng) — chỉ để "dùng hết" suất đầu ngày của từ này
select ghi_luot_tra_loi(
  '55555555-5555-5555-5555-555555555555', null,
  '77777777-7777-7777-7777-777777777771',
  null, 'mcq', 'correct', null, null, null, 'ma-dau-ngay');

-- lượt LUYỆN THÊM — đây mới là lượt đem đi gửi lại
select ghi_luot_tra_loi(
  '55555555-5555-5555-5555-555555555555', null,
  '77777777-7777-7777-7777-777777777771',
  null, 'mcq', 'correct', null, null, null, 'ma-luot-abc');

-- gửi LẠI đúng mã đó (em bấm lần hai vì tưởng chưa ăn)
insert into v14_kq select 'gui_lai', ghi_luot_tra_loi(
  '55555555-5555-5555-5555-555555555555', null,
  '77777777-7777-7777-7777-777777777771',
  null, 'mcq', 'correct', null, null, null, 'ma-luot-abc');

do $$
declare n int;
begin
  select count(*) into n from question_attempts
   where student_id = '55555555-5555-5555-5555-555555555555'
     and word_id = '77777777-7777-7777-7777-777777777771';
  if n <> 2 then
    raise exception 'KT7 HỎNG: sau khi gửi lại còn % dòng (đúng ra 2: một lượt đầu ngày + một lượt luyện thêm) — độ chính xác của buổi bị tính sai', n;
  end if;
  raise notice 'KT7 ĐẠT: gửi lại cùng mã lượt không ghi thêm dòng';
end $$;

-- và phải BÁO ĐÚNG là trùng lặp, không im lặng
do $$
begin
  if (select js ->> 'trung_lap' from v14_kq where ten = 'gui_lai') <> 'true' then
    raise exception 'KT7b HỎNG: lượt gửi lại không được đánh dấu trung_lap — máy em không biết là đã ghi rồi';
  end if;
  raise notice 'KT7b ĐẠT: lượt gửi lại được báo rõ là trùng';
end $$;

-- MÃ KHÁC thì vẫn phải ghi được (không được chặn nhầm lượt luyện thêm thật)
select ghi_luot_tra_loi(
  '55555555-5555-5555-5555-555555555555', null,
  '77777777-7777-7777-7777-777777777771',
  null, 'mcq', 'wrong', null, null, null, 'ma-luot-xyz');

do $$
declare n int;
begin
  select count(*) into n from question_attempts
   where student_id = '55555555-5555-5555-5555-555555555555'
     and word_id = '77777777-7777-7777-7777-777777777771';
  if n <> 3 then
    raise exception 'KT7c HỎNG: lượt luyện thêm (mã khác) bị chặn nhầm — chỉ ghi được % dòng, đúng ra 3', n;
  end if;
  raise notice 'KT7c ĐẠT: mã khác vẫn ghi bình thường';
end $$;

-- ============================================================
-- KT8 — BẢN WEB CŨ (KHÔNG GỬI recover_stage) KHÔNG ĐƯỢC XOÁ MỐC
-- ============================================================
-- Cảnh: máy em mở web từ hôm qua, chưa tải lại trang. Bản cũ trên máy em gọi hàm
-- ghi mà không có khoá recover_stage. Nếu hàm cứ ghi đè thì mỗi lượt trả lời đầu
-- ngày của em xoá đúng một mốc mà PHẦN C của V13 vừa dọn.
insert into srs_states (student_id, word_id, stage, next_review_date, correct_days,
                        lapses, last_result_date, is_retired, self_retired,
                        auto_qua_han, recover_stage)
values ('55555555-5555-5555-5555-555555555555', '77777777-7777-7777-7777-777777777772',
        3, current_date + 1, 5, 1, current_date - 1, false, false, false, 4);

-- gói dữ liệu KIỂU CŨ: KHÔNG có khoá recover_stage
select ghi_luot_tra_loi(
  '55555555-5555-5555-5555-555555555555', null,
  '77777777-7777-7777-7777-777777777772',
  null, 'mcq', 'correct',
  jsonb_build_object('stage', 4, 'next_review_date', current_date + 3,
                     'correct_days', 6, 'lapses', 1,
                     'last_result_date', current_date),
  null, null) \gset v14d_

do $$
declare r record;
begin
  select * into r from srs_states
   where student_id = '55555555-5555-5555-5555-555555555555'
     and word_id = '77777777-7777-7777-7777-777777777772';
  if r.recover_stage is distinct from 4 then
    raise exception 'KT8 HỎNG: bản web cũ đã XOÁ mốc leo lại (còn %) — mỗi lượt học lúc chưa kịp tải lại trang là xoá một dòng V13 vừa dọn', r.recover_stage;
  end if;
  raise notice 'KT8 ĐẠT: bản web cũ không xoá mất mốc leo lại';
end $$;

-- và bản web MỚI gửi khoá mang giá trị null thì PHẢI xoá thật (em leo về tới bậc cũ)
update question_attempts set is_first_of_day = false
 where student_id = '55555555-5555-5555-5555-555555555555'
   and word_id = '77777777-7777-7777-7777-777777777772';

select ghi_luot_tra_loi(
  '55555555-5555-5555-5555-555555555555', null,
  '77777777-7777-7777-7777-777777777772',
  null, 'mcq', 'correct',
  jsonb_build_object('stage', 4, 'next_review_date', current_date + 3,
                     'correct_days', 7, 'lapses', 1,
                     'last_result_date', current_date, 'recover_stage', null),
  null, null) \gset v14e_

do $$
declare r record;
begin
  select * into r from srs_states
   where student_id = '55555555-5555-5555-5555-555555555555'
     and word_id = '77777777-7777-7777-7777-777777777772';
  if r.recover_stage is not null then
    raise exception 'KT8b HỎNG: bản web mới bảo xoá mốc mà mốc vẫn còn % — lần sai sau sẽ tính sai bậc', r.recover_stage;
  end if;
  raise notice 'KT8b ĐẠT: gửi khoá mang giá trị rỗng thì xoá thật';
end $$;

-- ============================================================
-- KT9 — "XONG BUỔI" PHẢI CÓ ĐỦ CÂU TRẢ LỜI, KHÔNG CHỈ ĐỦ CON SỐ ĐẾM
-- ============================================================
-- Cảnh: phiên có 3 câu. Em làm câu 1, hai lượt giữa ghi hụt vì mạng, rồi máy em
-- gửi p_done = true kèm chỉ số 3. Bản cũ tin ngay và đóng phiên là XONG: em được
-- chúc mừng, chuỗi ngày học được cộng, mà hai từ kia chưa hề vào sổ.
insert into study_sessions (id, student_id, kind, question_order, current_index, status, session_date)
values ('88888888-8888-8888-8888-888888888888',
        '55555555-5555-5555-5555-555555555555', 'daily_review',
        '[{},{},{}]'::jsonb, 0, 'in_progress', current_date);

insert into v14_kq select 'thieu_cau', ghi_luot_tra_loi(
  '55555555-5555-5555-5555-555555555555',
  '88888888-8888-8888-8888-888888888888',
  '77777777-7777-7777-7777-777777777773',
  null, 'mcq', 'correct', null, 3, true);

do $$
declare r record;
begin
  select * into r from study_sessions where id = '88888888-8888-8888-8888-888888888888';
  if r.status = 'completed' then
    raise exception 'KT9 HỎNG: phiên 3 câu mà mới ghi được 1 câu đã bị đóng là XONG — em nhận lời chúc mừng cho một buổi chưa làm xong';
  end if;
  raise notice 'KT9 ĐẠT: thiếu câu trả lời thì chưa cho là xong';
end $$;

do $$
begin
  if (select js ->> 'du_cau' from v14_kq where ten = 'thieu_cau') <> 'false' then
    raise exception 'KT9b HỎNG: máy chủ không báo lại là còn thiếu câu — máy em không biết để hỏi tiếp';
  end if;
  raise notice 'KT9b ĐẠT: máy chủ báo rõ là còn thiếu câu';
end $$;

-- ghi nốt hai câu còn lại rồi báo xong → LÚC NÀY mới được đóng
select ghi_luot_tra_loi(
  '55555555-5555-5555-5555-555555555555',
  '88888888-8888-8888-8888-888888888888',
  '77777777-7777-7777-7777-777777777774',
  null, 'mcq', 'correct', null, 3, false) \gset v14g_

select ghi_luot_tra_loi(
  '55555555-5555-5555-5555-555555555555',
  '88888888-8888-8888-8888-888888888888',
  '77777777-7777-7777-7777-777777777771',
  null, 'mcq', 'correct', null, 3, true) \gset v14h_

do $$
declare r record;
begin
  select * into r from study_sessions where id = '88888888-8888-8888-8888-888888888888';
  if r.status <> 'completed' then
    raise exception 'KT9c HỎNG: đã ghi đủ 3 câu mà phiên vẫn là % — em làm xong mà web không công nhận, chuỗi ngày học đứt oan', r.status;
  end if;
  raise notice 'KT9c ĐẠT: ghi đủ câu thì phiên đóng đúng';
end $$;

-- ============================================================
-- KT10 — PHIÊN ĐÃ XONG KHÔNG BỊ MỞ LẠI
-- ============================================================
select ghi_luot_tra_loi(
  '55555555-5555-5555-5555-555555555555',
  '88888888-8888-8888-8888-888888888888',
  '77777777-7777-7777-7777-777777777772',
  null, 'mcq', 'correct', null, 9, false) \gset v14i_

do $$
declare r record;
begin
  select * into r from study_sessions where id = '88888888-8888-8888-8888-888888888888';
  if r.status <> 'completed' then
    raise exception 'KT10 HỎNG: một lượt tới muộn đã mở lại phiên đã xong thành %', r.status;
  end if;
  raise notice 'KT10 ĐẠT: phiên đã xong không bị mở lại';
end $$;

-- ============================================================
-- KT11 — HAI TAB CÙNG MỞ MỘT BUỔI ÔN CHỈ RA MỘT BUỔI
-- ============================================================
-- Cảnh: em mở web ở hai tab, hoặc bấm "Ôn tập" hai lần khi mạng chậm. Cả hai cùng
-- đọc "chưa có buổi nào" rồi cùng tạo → kết quả của em bị chia đôi giữa hai buổi
-- và không buổi nào đủ để tính "xong hôm nay".
do $$
declare a study_sessions; b study_sessions; n int;
begin
  a := lay_hoac_tao_phien_on('55555555-5555-5555-5555-555555555555', 'today', 1, '[{},{}]'::jsonb);
  b := lay_hoac_tao_phien_on('55555555-5555-5555-5555-555555555555', 'today', 1, '[{},{}]'::jsonb);
  if a.id is null or b.id is null then
    raise exception 'KT11 HỎNG: hàm lấy-hoặc-tạo trả về rỗng';
  end if;
  if a.id <> b.id then
    raise exception 'KT11 HỎNG: hai lần gọi ra HAI buổi khác nhau (% và %) — kết quả của em bị chia đôi', a.id, b.id;
  end if;
  select count(*) into n from study_sessions
   where student_id = '55555555-5555-5555-5555-555555555555'
     and kind = 'daily_review' and mode = 'today'
     and session_date = (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  if n <> 1 then
    raise exception 'KT11 HỎNG: kho có % buổi ôn cùng ngày cùng mục (đúng ra 1)', n;
  end if;
  raise notice 'KT11 ĐẠT: hai lần gọi chỉ ra một buổi';
end $$;

-- MỤC KHÁC / LƯỢT KHÁC thì phải là buổi RIÊNG (không được gộp nhầm)
do $$
declare a study_sessions; b study_sessions;
begin
  a := lay_hoac_tao_phien_on('55555555-5555-5555-5555-555555555555', 'today', 1, '[{}]'::jsonb);
  b := lay_hoac_tao_phien_on('55555555-5555-5555-5555-555555555555', 'today', 2, '[{}]'::jsonb);
  if a.id = b.id then
    raise exception 'KT11b HỎNG: lượt 1 và lượt 2 bị gộp thành một buổi — em làm lượt 2 mà kết quả đè lên lượt 1';
  end if;
  a := lay_hoac_tao_phien_on('55555555-5555-5555-5555-555555555555', 'od1', 1, '[{}]'::jsonb);
  b := lay_hoac_tao_phien_on('55555555-5555-5555-5555-555555555555', 'od2', 1, '[{}]'::jsonb);
  if a.id = b.id then
    raise exception 'KT11b HỎNG: hai mục ôn khác nhau bị gộp thành một buổi';
  end if;
  raise notice 'KT11b ĐẠT: mục khác / lượt khác là buổi riêng';
end $$;

-- ============================================================
-- KT12 — NGÀY CỦA BUỔI ÔN LẤY THEO GIỜ VIỆT NAM
-- ============================================================
-- Em học lúc 0h30 sáng phải là buổi của HÔM NAY. Lấy theo UTC thì từ 0h tới 7h
-- sáng giờ VN, CSDL vẫn coi là hôm qua — buổi của em bị gộp vào ngày hôm trước và
-- "xong hôm nay" không bao giờ đúng.
do $$
declare p study_sessions;
begin
  p := lay_hoac_tao_phien_on('55555555-5555-5555-5555-555555555555', 'od2', 9, '[{}]'::jsonb);
  if p.session_date <> (now() at time zone 'Asia/Ho_Chi_Minh')::date then
    raise exception 'KT12 HỎNG: buổi ôn ghi ngày % mà hôm nay theo giờ VN là %',
      p.session_date, (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  end if;
  raise notice 'KT12 ĐẠT: ngày buổi ôn lấy theo giờ Việt Nam';
end $$;

-- ============================================================
-- KT13 — SỬA MỘT TỪ: ĐƯỢC CẢ HOẶC KHÔNG ĐƯỢC GÌ
-- ============================================================
-- Cảnh thật: PG sửa từ "environment" — đổi chính tả, sửa lời nghĩa 1, xoá nghĩa 3.
-- Mạng đứt giữa chừng. Bản cũ làm từng bước riêng nên để lại trạng thái dở dang:
-- từ mang tên mới, nghĩa 1 mới, mà đồng nghĩa thì đã bị xoá và chưa ghi lại.
insert into vocab_words (id, set_id, term, phonetic) values
  ('99999999-9999-9999-9999-999999999991', '66666666-6666-6666-6666-666666666666',
   'v14_environment', '/old/');
insert into word_senses (id, word_id, part_of_speech, definition, sort_order) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '99999999-9999-9999-9999-999999999991', 'noun', 'môi trường', 0),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '99999999-9999-9999-9999-999999999991', 'noun', 'hoàn cảnh', 1);
insert into word_synonyms (sense_id, synonym_text, sort_order) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'surroundings', 0);

-- lưu bình thường: sửa nghĩa 1, giữ nghĩa 2, thêm nghĩa 3
insert into v14_kq select 'luu_tu', luu_tu_va_nghia(
  '99999999-9999-9999-9999-999999999991', 'v14_environment_moi', '/new/',
  jsonb_build_array(
    jsonb_build_object('id', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'pos', 'noun',
                       'def', 'môi trường (đã sửa)', 'ex', 'vd', 'syn', jsonb_build_array('habitat', 'setting')),
    jsonb_build_object('id', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'pos', 'noun',
                       'def', 'hoàn cảnh', 'ex', '', 'syn', jsonb_build_array()),
    jsonb_build_object('id', null, 'pos', 'verb', 'def', 'nghĩa mới', 'ex', '', 'syn', jsonb_build_array('brand new'))));

do $$
declare w record; n int; s1 record;
begin
  select * into w from vocab_words where id = '99999999-9999-9999-9999-999999999991';
  if w.term <> 'v14_environment_moi' then raise exception 'KT13 HỎNG: chưa đổi được tên từ (%)', w.term; end if;
  select * into s1 from word_senses where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1';
  if s1.definition <> 'môi trường (đã sửa)' then raise exception 'KT13 HỎNG: nghĩa 1 chưa được sửa (%)', s1.definition; end if;
  select count(*) into n from word_senses where word_id = '99999999-9999-9999-9999-999999999991';
  if n <> 3 then raise exception 'KT13 HỎNG: có % nghĩa (đúng ra 3)', n; end if;
  select count(*) into n from word_synonyms where sense_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1';
  if n <> 2 then raise exception 'KT13 HỎNG: nghĩa 1 có % đồng nghĩa (đúng ra 2)', n; end if;
  raise notice 'KT13 ĐẠT: sửa từ + nghĩa + đồng nghĩa trong một lần';
end $$;

-- ============================================================
-- KT13b — GHÉP THEO MÃ NGHĨA, KHÔNG THEO THỨ TỰ
-- ============================================================
-- PG sửa HẲN lời của nghĩa 2 (không còn so nội dung được với gì cả). Bản cũ ghép
-- theo thứ tự nên có thể ghi đè lên dòng của nghĩa 1 — và mọi câu hỏi đang gắn
-- vào nghĩa 1 bỗng mang lời của nghĩa 2, em chọn đúng vẫn bị chấm sai.
--
-- Gửi hai nghĩa ĐẢO THỨ TỰ để chắc chắn hàm đi theo mã chứ không theo vị trí.
select luu_tu_va_nghia(
  '99999999-9999-9999-9999-999999999991', 'v14_environment_moi', '/new/',
  jsonb_build_array(
    jsonb_build_object('id', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'pos', 'noun',
                       'def', 'LỜI HOÀN TOÀN MỚI CỦA NGHĨA 2', 'ex', '', 'syn', jsonb_build_array()),
    jsonb_build_object('id', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'pos', 'noun',
                       'def', 'môi trường (đã sửa)', 'ex', 'vd', 'syn', jsonb_build_array('habitat'))));

do $$
declare s1 record; s2 record;
begin
  select * into s1 from word_senses where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1';
  select * into s2 from word_senses where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2';
  if s2.definition <> 'LỜI HOÀN TOÀN MỚI CỦA NGHĨA 2' then
    raise exception 'KT13b HỎNG: lời mới không vào đúng nghĩa 2 (nghĩa 2 đang là "%")', s2.definition;
  end if;
  if s1.definition <> 'môi trường (đã sửa)' then
    raise exception 'KT13b HỎNG: lời của nghĩa 2 đã ĐÈ LÊN nghĩa 1 (nghĩa 1 đang là "%") — mọi câu hỏi gắn vào nghĩa 1 sẽ hỏi sai nghĩa', s1.definition;
  end if;
  if s2.sort_order <> 0 or s1.sort_order <> 1 then
    raise exception 'KT13b HỎNG: thứ tự hiện ra không theo đúng thứ tự PG xếp (% và %)', s2.sort_order, s1.sort_order;
  end if;
  raise notice 'KT13b ĐẠT: ghép theo mã nghĩa, đảo thứ tự vẫn đúng';
end $$;

-- ============================================================
-- KT14 — LỖI GIỮA CHỪNG THÌ TRẢ MỌI THỨ VỀ NGUYÊN TRẠNG
-- ============================================================
-- Gửi một mã nghĩa KHÔNG thuộc từ này (đúng cảnh: một cửa sổ khác vừa xoá nghĩa
-- đó đi). Hàm phải hỏng — và quan trọng hơn: TÊN TỪ đã đổi ở bước đầu cũng phải
-- được trả về như cũ, chứ không để lại một nửa.
do $$
declare w_truoc text; w_sau text; s_truoc text; da_no boolean := false;
begin
  select term into w_truoc from vocab_words where id = '99999999-9999-9999-9999-999999999991';
  select definition into s_truoc from word_senses where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1';
  begin
    perform luu_tu_va_nghia(
      '99999999-9999-9999-9999-999999999991', 'TEN_BI_DOI_NUA_CHUNG', '/x/',
      jsonb_build_array(
        jsonb_build_object('id', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'pos', 'noun',
                           'def', 'LOI_NUA_CHUNG', 'ex', '', 'syn', jsonb_build_array()),
        -- mã nghĩa của một từ KHÁC → hàm phải từ chối
        jsonb_build_object('id', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'pos', 'noun',
                           'def', 'không thuộc từ này', 'ex', '', 'syn', jsonb_build_array())));
  exception when others then da_no := true;
  end;
  if not da_no then
    raise exception 'KT14 HỎNG: nhận một mã nghĩa không thuộc từ này mà vẫn lưu — sẽ đẻ ra nghĩa trùng';
  end if;
  select term into w_sau from vocab_words where id = '99999999-9999-9999-9999-999999999991';
  if w_sau <> w_truoc then
    raise exception 'KT14 HỎNG: hỏng giữa chừng mà TÊN TỪ vẫn bị đổi thành "%" — PG thấy báo lỗi nhưng dữ liệu đã thay đổi một nửa', w_sau;
  end if;
  if (select definition from word_senses where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1') <> s_truoc then
    raise exception 'KT14 HỎNG: hỏng giữa chừng mà nghĩa 1 vẫn bị sửa';
  end if;
  raise notice 'KT14 ĐẠT: lỗi giữa chừng thì trả mọi thứ về nguyên trạng';
end $$;

-- ============================================================
-- KT15 — XOÁ NGHĨA THÌ BÁO SỐ CÂU HỎI SẼ MẤT LIÊN KẾT
-- ============================================================
insert into questions (id, word_id, sense_id, kind, content, is_active) values
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '99999999-9999-9999-9999-999999999991',
   'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'cloze_mc', '{}'::jsonb, true);

insert into v14_kq select 'xoa_nghia', luu_tu_va_nghia(
  '99999999-9999-9999-9999-999999999991', 'v14_environment_moi', '/new/',
  jsonb_build_array(
    jsonb_build_object('id', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'pos', 'noun',
                       'def', 'môi trường (đã sửa)', 'ex', '', 'syn', jsonb_build_array())));

do $$
declare n int;
begin
  if (select (js ->> 'mat_lien_ket')::int from v14_kq where ten = 'xoa_nghia') < 1 then
    raise exception 'KT15 HỎNG: xoá nghĩa mà không báo có câu hỏi mất liên kết — PG không biết kho câu vừa hụt đi';
  end if;
  select count(*) into n from word_senses where word_id = '99999999-9999-9999-9999-999999999991';
  if n <> 1 then raise exception 'KT15 HỎNG: còn % nghĩa (đúng ra 1)', n; end if;
  raise notice 'KT15 ĐẠT: xoá nghĩa thừa và báo đúng số câu mất liên kết';
end $$;
