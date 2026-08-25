-- ============================================================
-- KIỂM THỬ V16 TRÊN POSTGRES THẬT
-- ============================================================
-- Chạy bằng kiem-thu/kiem-thu-sql.js, SAU khi V13 → V16 đã chạy.
-- KHÔNG BAO GIỜ chạy file này trên kho thật.
--
-- Mọi luật dưới đây nằm ở tầng CSDL: khoá tư vấn, khoá dòng, chỉ mục unique
-- phần, trạng thái cuối. Kho giả bằng JavaScript không mô phỏng nổi.
--
-- ⚠️ KHÔNG DÙNG `current_date` TRONG FILE NÀY.
-- `current_date` là ngày của MÁY CHỦ. Máy CI chạy giờ UTC, mà cả dự án tính ngày
-- theo giờ Việt Nam (UTC+7). Từ 17h UTC trở đi hai ngày đó KHÁC NHAU: máy chủ còn
-- hôm qua, Việt Nam đã sang hôm nay. Phép thử cắm dòng theo ngày máy chủ rồi hỏi
-- một hàm tính theo ngày Việt Nam là hàm tìm không ra — mục đỏ lên, mà code thì
-- chẳng sai gì cả.
-- Đã dính thật 25/08/2026: chạy lúc chiều thì xanh, CI chạy lúc 00h05 giờ Việt Nam
-- thì KT19b đỏ.
-- Luôn viết: (now() at time zone 'Asia/Ho_Chi_Minh')::date
-- ============================================================

\set ON_ERROR_STOP on

-- ---------- dựng dữ liệu thử riêng cho V16 ----------
delete from question_attempts where student_id in (select id from students where username like 'v16_%');
delete from srs_states      where student_id in (select id from students where username like 'v16_%');
delete from study_sessions  where student_id in (select id from students where username like 'v16_%');
delete from students where username like 'v16_%';
delete from vocab_words where set_id in (select id from vocab_sets where title = 'V16 bộ thử');
delete from vocab_sets  where title = 'V16 bộ thử';

insert into students (id, username, display_name, password_hash)
values ('16161616-1616-1616-1616-161616161616', 'v16_em', 'V16 Em', 'x');

insert into vocab_sets (id, title) values ('16161616-0000-0000-0000-000000000001', 'V16 bộ thử');

insert into vocab_words (id, set_id, term) values
  ('16161616-0000-0000-0000-0000000000a1', '16161616-0000-0000-0000-000000000001', 'v16_mot'),
  ('16161616-0000-0000-0000-0000000000a2', '16161616-0000-0000-0000-000000000001', 'v16_hai'),
  ('16161616-0000-0000-0000-0000000000a3', '16161616-0000-0000-0000-000000000001', 'v16_ba');


-- ============================================================
-- KT19 — PHIÊN ĐÃ ĐÓNG KHÔNG ĐƯỢC TRẢ VỀ NHƯ PHIÊN ĐANG CHẠY
-- ============================================================
-- Chuyện thật: em học xong một lượt flashcard. Hôm sau bấm vào lại. Hàm V15 tìm
-- phiên theo (em, loại, bộ, ngày, dạng, lượt) mà KHÔNG hỏi trạng thái, nên nó
-- trả về đúng cái phiên ĐÃ XONG — em bị ném về giữa một lượt đã hoàn thành, làm
-- lại từ chỗ cũ, và lượt đó không được tính vào đâu cả.
--
-- ⚠️ ĐÂY LÀ MỤC ĐỎ Ở BASE: gọi lay_hoac_tao_phien_v15 với cùng dữ liệu sẽ trả về
-- phiên completed. Mục dưới chứng minh V16 không còn thế.
-- ⚠️ THỨ TỰ HỎI RẤT QUAN TRỌNG: hỏi hàm V15 TRƯỚC, lúc trong kho mới chỉ có
-- đúng một dòng. Bản đầu của phép thử này tạo phiên V16 trước rồi mới hỏi V15 —
-- lúc đó có hai dòng cùng khoá, mà hai dòng sinh trong cùng một giao dịch thì
-- `created_at` GIỐNG HỆT NHAU, nên V15 rơi vào phân xử bằng mã UUID ngẫu nhiên:
-- lần trả cái này, lần trả cái kia. Phép thử xanh/đỏ luân phiên. Chính là cái bẫy
-- "đừng dựa vào thứ tự UUID" mà V16 sinh ra để chặn.
do $$
declare v_cu uuid; v_ra study_sessions%rowtype;
begin
  delete from study_sessions where student_id = '16161616-1616-1616-1616-161616161616';
  insert into study_sessions (student_id, kind, set_id, mode, round_no, session_date,
                              question_order, current_index, status, state)
  values ('16161616-1616-1616-1616-161616161616', 'flashcard',
          '16161616-0000-0000-0000-000000000001', 'meaning', 1,
          (now() at time zone 'Asia/Ho_Chi_Minh')::date,
          '[]'::jsonb, 5, 'completed', '{}'::jsonb)
  returning id into v_cu;

  -- (1) Hàm V15 CÓ đúng là trả về phiên đã đóng không? Nếu không thì KT19 rỗng.
  v_ra := lay_hoac_tao_phien_v15('16161616-1616-1616-1616-161616161616', 'flashcard',
            '16161616-0000-0000-0000-000000000001', 'meaning', 1, '[]'::jsonb, '{}'::jsonb);
  if v_ra.id <> v_cu or v_ra.status = 'in_progress' then
    raise notice 'HỎNG KT19b: hàm V15 không trả về phiên đã đóng — KT19 không chứng minh được gì, viết lại';
  else
    raise notice 'KT19b OK: hàm V15 đúng là trả về phiên % (đây là lỗi V16 sửa)', v_ra.status;
  end if;

  -- (2) V16 phải BỎ QUA phiên đã đóng và mở một phiên mới đang chạy.
  v_ra := lay_hoac_tao_phien_v16('16161616-1616-1616-1616-161616161616', 'flashcard',
            '16161616-0000-0000-0000-000000000001', 'meaning', 1, '[]'::jsonb, '{}'::jsonb,
            (now() at time zone 'Asia/Ho_Chi_Minh')::date);
  if v_ra.id = v_cu then
    raise notice 'HỎNG KT19: trả về đúng phiên ĐÃ XONG — em bị ném vào giữa một lượt đã hoàn thành';
  elsif v_ra.status <> 'in_progress' then
    raise notice 'HỎNG KT19: phiên trả về có trạng thái % chứ không phải in_progress', v_ra.status;
  else
    raise notice 'KT19 OK: phiên đã đóng được bỏ qua, tạo phiên mới đang chạy';
  end if;
end $$;


-- ============================================================
-- KT20 — GỌI HAI LẦN CHO CÙNG MỘT HOẠT ĐỘNG CHỈ RA MỘT PHIÊN
-- ============================================================
-- ⚠️ Gọi TUẦN TỰ chỉ đo được phần "tìm thấy phiên đang chạy thì dùng lại".
-- Phần đua thật (hai tab cùng lúc) đo bằng hai tiến trình psql trong kiem-thu-sql.js.
do $$
declare a study_sessions%rowtype; b study_sessions%rowtype;
begin
  delete from study_sessions where student_id = '16161616-1616-1616-1616-161616161616';
  a := lay_hoac_tao_phien_v16('16161616-1616-1616-1616-161616161616', 'exercise',
        '16161616-0000-0000-0000-000000000001', 'meaning_mc', 1, '[]'::jsonb, '{}'::jsonb, null);
  -- lần hai xin LƯỢT KHÁC — vẫn phải nhận lại phiên đang chạy, không đẻ phiên mới
  b := lay_hoac_tao_phien_v16('16161616-1616-1616-1616-161616161616', 'exercise',
        '16161616-0000-0000-0000-000000000001', 'meaning_mc', 2, '[]'::jsonb, '{}'::jsonb, null);
  if a.id <> b.id then
    raise notice 'HỎNG KT20: xin lượt khác lại đẻ ra phiên thứ hai trong khi lượt 1 còn đang dở';
  else
    raise notice 'KT20 OK: một hoạt động chỉ có một phiên đang chạy';
  end if;
end $$;


-- ============================================================
-- KT21 — CHỈ SỐ CÂU KHÔNG BAO GIỜ LÙI
-- ============================================================
-- Chuyện thật: em mở hai tab. Tab mở từ sáng gửi lệnh muộn. Không có chốt này
-- thì em đang ở thẻ 12 bị kéo về thẻ 3.
do $$
declare s study_sessions%rowtype; r study_sessions%rowtype;
begin
  delete from study_sessions where student_id = '16161616-1616-1616-1616-161616161616';
  s := lay_hoac_tao_phien_v16('16161616-1616-1616-1616-161616161616', 'flashcard',
        '16161616-0000-0000-0000-000000000001', 'meaning', 1, '[]'::jsonb, '{}'::jsonb, null);
  r := cap_nhat_tien_do_phien_v16(s.id, 12, null, null);
  if r.current_index <> 12 then
    raise notice 'HỎNG KT21: không tiến lên được, chỉ số ra %', r.current_index;
  end if;
  r := cap_nhat_tien_do_phien_v16(s.id, 3, null, null);   -- tab cũ gửi muộn
  if r.current_index <> 12 then
    raise notice 'HỎNG KT21: tab cũ kéo em về thẻ % — chỉ số đã lùi', r.current_index;
  else
    raise notice 'KT21 OK: lệnh muộn bị bỏ qua, em vẫn ở thẻ 12';
  end if;
end $$;


-- ============================================================
-- KT22 — PHIÊN ĐÃ ĐÓNG KHÔNG NHẬN LỆNH NÀO NỮA
-- ============================================================
-- Chuyện thật: em học xong (phiên completed). Tab cũ còn giữ bản trong máy ghi
-- "đang làm dở" nên gửi lệnh với status in_progress. Không có chốt này thì buổi
-- đã xong bị lật ngược, chuỗi ngày học đứt dù em đã học đủ.
do $$
declare s study_sessions%rowtype; r study_sessions%rowtype;
begin
  delete from study_sessions where student_id = '16161616-1616-1616-1616-161616161616';
  s := lay_hoac_tao_phien_v16('16161616-1616-1616-1616-161616161616', 'flashcard',
        '16161616-0000-0000-0000-000000000001', 'meaning', 1, '[]'::jsonb, '{}'::jsonb, null);
  r := cap_nhat_tien_do_phien_v16(s.id, 4, 'completed', null);
  if r.status <> 'completed' then
    raise notice 'HỎNG KT22: không đóng được phiên, trạng thái ra %', r.status;
  end if;
  -- tab cũ gửi lệnh sau khi phiên đã đóng
  r := cap_nhat_tien_do_phien_v16(s.id, 99, null, '{"marks":{"x":1}}'::jsonb);
  if r.status <> 'completed' or r.current_index <> 4 then
    raise notice 'HỎNG KT22: phiên đã đóng vẫn bị sửa — trạng thái % chỉ số %', r.status, r.current_index;
  else
    raise notice 'KT22 OK: phiên đã đóng không nhận lệnh nào nữa';
  end if;
end $$;


-- ============================================================
-- KT23 — state ĐƯỢC TRỘN, KHÔNG GHI ĐÈ
-- ============================================================
-- Ghi đè cả state là mất ảnh chụp mục ôn và danh sách câu hỏng mà chỗ khác vừa
-- ghi vào. Đúng lỗi này đã từng làm danh sách ôn đổi khác sau khi tải lại trang.
do $$
declare s study_sessions%rowtype; r study_sessions%rowtype;
begin
  delete from study_sessions where student_id = '16161616-1616-1616-1616-161616161616';
  s := lay_hoac_tao_phien_v16('16161616-1616-1616-1616-161616161616', 'flashcard',
        '16161616-0000-0000-0000-000000000001', 'meaning', 1, '[]'::jsonb,
        '{"review_bucket_snapshot":{"today":["a"]}}'::jsonb, null);
  r := cap_nhat_tien_do_phien_v16(s.id, 1, null, '{"marks":{"w1":"hard"}}'::jsonb);
  if r.state->'review_bucket_snapshot' is null then
    raise notice 'HỎNG KT23: ghi đè mất ảnh chụp mục ôn — tải lại trang là danh sách ôn đổi';
  elsif r.state->'marks'->>'w1' is distinct from 'hard' then
    raise notice 'HỎNG KT23: không ghi được dấu mới vào state';
  else
    raise notice 'KT23 OK: state được trộn, giữ cả cũ lẫn mới';
  end if;
end $$;


-- ============================================================
-- KT24 — BÀI TẬP DỞ CỦA NGÀY CŨ VẪN LÀM TIẾP ĐƯỢC
-- ============================================================
-- PG chốt: lượt bài tập trong bộ đang dở KHÔNG tự huỷ, kể cả sang ngày mới.
-- Nên khi không truyền ngày, hàm phải tìm phiên đang chạy BẤT KỂ NGÀY. Nếu bó
-- theo ngày thì mỗi sáng em mở lại là đẻ một phiên mới, bỏ rơi bài đang làm dở.
do $$
declare v_cu uuid; r study_sessions%rowtype; v_tt text; n int;
begin
  delete from study_sessions where student_id = '16161616-1616-1616-1616-161616161616';
  insert into study_sessions (student_id, kind, set_id, mode, round_no, session_date,
                              question_order, current_index, status, state)
  values ('16161616-1616-1616-1616-161616161616', 'exercise',
          '16161616-0000-0000-0000-000000000001', 'meaning_mc', 1, (now() at time zone 'Asia/Ho_Chi_Minh')::date - 2,
          '[]'::jsonb, 7, 'in_progress', '{}'::jsonb)
  returning id into v_cu;

  r := lay_hoac_tao_phien_v16('16161616-1616-1616-1616-161616161616', 'exercise',
        '16161616-0000-0000-0000-000000000001', 'meaning_mc', 1, '[]'::jsonb, '{}'::jsonb, null);
  if r.id <> v_cu then
    raise notice 'HỎNG KT24: bỏ rơi lượt bài tập đang dở của ngày cũ, đẻ phiên mới';
  else
    raise notice 'KT24 OK: làm tiếp đúng lượt đang dở';
  end if;

  -- Ngược lại: buổi ÔN phải bó trong ngày. Truyền ngày hôm nay thì KHÔNG được
  -- nhận buổi ôn dở của hôm kia — danh sách ôn đổi mỗi ngày.
  delete from study_sessions where student_id = '16161616-1616-1616-1616-161616161616';
  insert into study_sessions (student_id, kind, set_id, mode, round_no, session_date,
                              question_order, current_index, status, state)
  values ('16161616-1616-1616-1616-161616161616', 'daily_review', null, 'today', 1,
          (now() at time zone 'Asia/Ho_Chi_Minh')::date - 2, '[]'::jsonb, 3, 'in_progress', '{}'::jsonb)
  returning id into v_cu;
  r := lay_hoac_tao_phien_v16('16161616-1616-1616-1616-161616161616', 'daily_review',
        null, 'today', 1, '[]'::jsonb, '{}'::jsonb, (now() at time zone 'Asia/Ho_Chi_Minh')::date);
  if r.id = v_cu then
    raise notice 'HỎNG KT24b: nhận lại buổi ôn của hôm kia — em ôn đúng danh sách đã cũ';
  else
    raise notice 'KT24b OK: buổi ôn bó trong ngày';
  end if;

  -- ⚠️ VÀ BUỔI CŨ PHẢI ĐƯỢC ĐÓNG LẠI NGAY TẠI ĐÂY.
  -- Đây là chỗ V16 suýt tự bắn vào chân mình: chỉ mục uq_phien_dang_lam không
  -- nhìn ngày, nên một buổi ôn dở của hôm kia còn đang chạy là buổi HÔM NAY
  -- không chèn nổi — em mở màn hình ôn ra chỉ thấy lỗi. Kho thật đang có 11 buổi
  -- ôn cũ như vậy, nên đây là đường đi thật, không phải giả định.
  select status into v_tt from study_sessions where id = v_cu;
  if v_tt <> 'abandoned' then
    raise notice 'HỎNG KT24b-2: buổi ôn hôm kia vẫn ở trạng thái % — chỉ mục sẽ chặn buổi hôm nay', v_tt;
  else
    raise notice 'KT24b-2 OK: buổi ôn hôm kia được đóng lại';
  end if;

  select count(*) into n from study_sessions
   where student_id = '16161616-1616-1616-1616-161616161616'
     and kind = 'daily_review' and status = 'in_progress';
  if n <> 1 then
    raise notice 'HỎNG KT24b-3: còn % buổi ôn đang chạy cùng lúc (phải đúng 1)', n;
  else
    raise notice 'KT24b-3 OK: chỉ còn đúng một buổi ôn đang chạy';
  end if;
end $$;


-- ============================================================
-- KT25 — PHIÊN LẪN LỘN: DÒNG CŨ KHÔNG ĐƯỢC BỎ QUÊN, MÀ CŨNG KHÔNG CHO QUA BỪA
-- ============================================================
-- Chuyện của em: bắt đầu buổi ôn trên điện thoại (bản web CŨ trong bộ nhớ đệm →
-- ghi KHÔNG có số thứ tự ô), chiều mở máy tính (bản MỚI → ghi CÓ số thứ tự ô).
-- Một buổi có cả hai loại dòng.
--
-- Hàm V15 chỉ cần thấy MỘT dòng có số thứ tự ô là bỏ qua TOÀN BỘ dòng cũ → kho
-- thấy thiếu gần hết các ô → buổi KHÔNG BAO GIỜ ĐÓNG, chuỗi ngày học đứt.
--
-- ⚠️ PHẢI SOI DANH SÁCH Ô CÒN THIẾU, KHÔNG CHỈ SOI "xong hay chưa".
-- Bản đầu của phép thử này chỉ xoá dòng cuối rồi hỏi "xong chưa" — xoá xong thì
-- buổi không còn dòng nào mang số thứ tự ô nữa, nên nó rơi về đường "cũ hoàn
-- toàn" và chẳng chạm vào đoạn code cần thử. Mục "vá quá tay" xanh mà rỗng.
--
-- Cảnh dựng: ba ô. Ô 0 trả lời bằng dòng CŨ · ô 1 bằng dòng MỚI · ô 2 CHƯA làm.
--   • Bỏ phần vá  → ô 0 bị kể là thiếu  (dòng cũ bị bỏ quên)
--   • Vá quá tay  → ô 2 KHÔNG bị kể là thiếu (đóng khống một ô chưa hề làm)
do $$
declare
  v_sid uuid;
  w1 uuid := '16161616-0000-0000-0000-0000000000a1';
  w2 uuid := '16161616-0000-0000-0000-0000000000a2';
  w3 uuid := '16161616-0000-0000-0000-0000000000a3';
  v_kq jsonb;
  v_o  text;
begin
  delete from study_sessions where student_id = '16161616-1616-1616-1616-161616161616';
  insert into study_sessions (student_id, kind, mode, round_no, session_date,
                              question_order, current_index, status, state)
  values ('16161616-1616-1616-1616-161616161616', 'daily_review', 'today', 1, (now() at time zone 'Asia/Ho_Chi_Minh')::date,
          jsonb_build_array(jsonb_build_object('word_id', w1::text),
                            jsonb_build_object('word_id', w2::text),
                            jsonb_build_object('word_id', w3::text)),
          2, 'in_progress', '{}'::jsonb)
  returning id into v_sid;

  insert into question_attempts (student_id, session_id, word_id, exercise_kind, result)
  values ('16161616-1616-1616-1616-161616161616', v_sid, w1, 'meaning_mc', 'correct');
  insert into question_attempts (student_id, session_id, word_id, exercise_kind, result, item_index)
  values ('16161616-1616-1616-1616-161616161616', v_sid, w2, 'meaning_mc', 'correct', 1);

  v_kq := phien_con_thieu(v_sid);
  select string_agg(x->>'o', ',' order by x->>'o') into v_o
    from jsonb_array_elements(v_kq->'thieu') x;

  if coalesce(v_o, '') like '%0%' then
    raise notice 'HỎNG KT25: ô 0 bị kể là thiếu dù em ĐÃ trả lời bằng bản web cũ — buổi lẫn lộn không bao giờ đóng (thiếu: %)', v_o;
  elsif coalesce(v_o, '') not like '%2%' then
    raise notice 'HỎNG KT25b: ô 2 chưa hề làm mà không bị kể là thiếu — vá quá tay, buổi đóng khống (thiếu: %)', coalesce(v_o, '(rỗng)');
  elsif (v_kq->>'xong')::boolean then
    raise notice 'HỎNG KT25c: còn ô chưa làm mà đã báo XONG';
  else
    raise notice 'KT25 OK: dòng cũ được tính, ô chưa làm vẫn bị bắt (thiếu: %)', v_o;
  end if;

  -- làm nốt ô 2 → buổi phải đóng
  insert into question_attempts (student_id, session_id, word_id, exercise_kind, result, item_index)
  values ('16161616-1616-1616-1616-161616161616', v_sid, w3, 'meaning_mc', 'correct', 2);
  if not (phien_con_thieu(v_sid)->>'xong')::boolean then
    raise notice 'HỎNG KT25d: làm đủ cả ba ô mà buổi vẫn không đóng';
  else
    raise notice 'KT25d OK: làm đủ thì buổi đóng';
  end if;
end $$;


-- ============================================================
-- KT26 — DẤU NGÀY HỌC KHÔNG PHẢI PHIÊN, ĐỪNG CHẶN NÓ
-- ============================================================
-- ⚠️ LỖI THẬT CỦA CHÍNH V16, PHÁT HIỆN NHỜ CHẠY FILE SOI TRÊN KHO THẬT.
--
-- Bảng study_sessions còn chứa HAI LOẠI DÒNG KHÔNG PHẢI PHIÊN HỌC:
--   kind = 'flow'   → dấu "hôm nay em xong phần ôn bắt buộc" (đếm chuỗi ngày học)
--   kind = 'visit'  → dấu "hôm nay không có gì phải ôn"      (ngày rảnh)
-- Mỗi ngày MỘT dòng, chèn xong để nguyên ở trạng thái mặc định `in_progress` vì
-- chẳng ai "làm" chúng cả. Chúng đã có chỉ mục riêng khoá theo (em, ngày).
--
-- Bản đầu của V16 không loại trừ chúng, nên chỉ mục uq_phien_dang_lam bắt "một em
-- chỉ được có MỘT dòng flow đang chạy" → từ ngày thứ hai trở đi DẤU NGÀY HỌC KHÔNG
-- GHI ĐƯỢC NỮA, chuỗi ngày học của em đứng im vĩnh viễn.
--
-- Cảnh dựng: đúng như em Vũ Văn Sáng trên kho thật — 5 ngày học xong liên tiếp.
do $$
declare i int; n int; loi text;
begin
  delete from study_sessions where student_id = '16161616-1616-1616-1616-161616161616';
  for i in 0..4 loop
    begin
      insert into study_sessions (student_id, kind, session_date, question_order, state)
      values ('16161616-1616-1616-1616-161616161616', 'flow',
              (now() at time zone 'Asia/Ho_Chi_Minh')::date - i, '[]'::jsonb, '{}'::jsonb);
    exception when others then
      raise notice 'HỎNG KT26: ngày thứ % không ghi được dấu học xong (%) — chuỗi ngày học của em đứng im', i + 1, sqlerrm;
      return;
    end;
  end loop;
  select count(*) into n from study_sessions
   where student_id = '16161616-1616-1616-1616-161616161616' and kind = 'flow';
  if n <> 5 then
    raise notice 'HỎNG KT26: chỉ ghi được %/5 dấu ngày học', n;
  else
    raise notice 'KT26 OK: 5 ngày học xong đều ghi được dấu';
  end if;

  -- và dấu NGÀY RẢNH cũng vậy
  for i in 0..2 loop
    begin
      insert into study_sessions (student_id, kind, session_date, question_order, state)
      values ('16161616-1616-1616-1616-161616161616', 'visit',
              (now() at time zone 'Asia/Ho_Chi_Minh')::date - 10 - i, '[]'::jsonb, '{}'::jsonb);
    exception when others then
      raise notice 'HỎNG KT26b: ngày rảnh thứ % không ghi được (%)', i + 1, sqlerrm;
      return;
    end;
  end loop;
  raise notice 'KT26b OK: dấu ngày rảnh cũng ghi được nhiều ngày';

  -- ⚠️ NHƯNG PHIÊN HỌC THẬT thì VẪN PHẢI BỊ CHẶN. Nới lỏng quá tay là mất luôn
  -- chốt chống hai tab — đúng thứ V16 sinh ra để làm.
  delete from study_sessions where student_id = '16161616-1616-1616-1616-161616161616';
  insert into study_sessions (student_id, kind, set_id, mode, round_no, session_date,
                              question_order, current_index, status, state)
  values ('16161616-1616-1616-1616-161616161616', 'flashcard',
          '16161616-0000-0000-0000-000000000001', 'meaning', 1, (now() at time zone 'Asia/Ho_Chi_Minh')::date,
          '[]'::jsonb, 0, 'in_progress', '{}'::jsonb);
  loi := null;
  begin
    insert into study_sessions (student_id, kind, set_id, mode, round_no, session_date,
                                question_order, current_index, status, state)
    values ('16161616-1616-1616-1616-161616161616', 'flashcard',
            '16161616-0000-0000-0000-000000000001', 'meaning', 2, (now() at time zone 'Asia/Ho_Chi_Minh')::date,
            '[]'::jsonb, 0, 'in_progress', '{}'::jsonb);
  exception when unique_violation then loi := 'bi chan';
  end;
  if loi is null then
    raise notice 'HỎNG KT26c: chèn được HAI phiên flashcard cùng chạy — chỉ mục không còn chặn gì, nới quá tay';
  else
    raise notice 'KT26c OK: phiên học thật vẫn bị chặn khi đã có một phiên đang chạy';
  end if;

  -- và hàm lấy-hoặc-tạo phải TỪ CHỐI thẳng loại dấu ngày
  loi := null;
  begin
    perform lay_hoac_tao_phien_v16('16161616-1616-1616-1616-161616161616', 'flow',
              null, null, 1, '[]'::jsonb, '{}'::jsonb, null);
  exception when others then loi := 'da tu choi';
  end;
  if loi is null then
    raise notice 'HỎNG KT26d: hàm nhận cả loại "flow" — gọi nhầm là dấu hôm nay không bao giờ được ghi';
  else
    raise notice 'KT26d OK: hàm từ chối loại không phải phiên học';
  end if;
end $$;


-- ============================================================
-- KT27 — HÀM KHÔNG ĐƯỢC HỨA MỘT TRẠNG THÁI KHO TỪ CHỐI GHI
-- ============================================================
-- Bảng study_sessions chỉ cho ba trạng thái: in_progress · completed · abandoned.
-- Bản đầu của hàm ghi tiến độ nhận thêm 'cancelled'. Không ai gửi chữ đó hôm nay,
-- nhưng hàm mà nhận thì nó sẽ đem đi ghi, và kho ném lỗi CHECK ngay giữa lúc em
-- đang bấm — lỗi đỏ, không nói vì sao, bài không đóng được.
-- Đúng thì phải: LỜ ĐI chữ lạ, giữ nguyên trạng thái, trả dòng thật về cho web tự
-- biết là chưa đóng. Và 'abandoned' thì vẫn phải ghi được.
do $$
declare v_p uuid; r study_sessions%rowtype; loi text;
begin
  delete from study_sessions where student_id = '16161616-1616-1616-1616-161616161616';
  insert into study_sessions (student_id, kind, set_id, mode, round_no, session_date,
                              question_order, current_index, status, state)
  values ('16161616-1616-1616-1616-161616161616', 'exercise',
          '16161616-0000-0000-0000-000000000001', 'meaning_mc', 1, (now() at time zone 'Asia/Ho_Chi_Minh')::date,
          '[]'::jsonb, 0, 'in_progress', '{}'::jsonb)
  returning id into v_p;

  loi := null;
  begin
    r := cap_nhat_tien_do_phien_v16(v_p, null, 'cancelled', null);
  exception when others then loi := sqlerrm;
  end;
  if loi is not null then
    raise notice 'HỎNG KT27: gửi trạng thái lạ là hàm ném lỗi (%) — em ăn lỗi đỏ giữa bài', loi;
  elsif r.status <> 'in_progress' then
    raise notice 'HỎNG KT27: trạng thái bị đổi thành % — kho lẽ ra không cho ghi chữ đó', r.status;
  else
    raise notice 'KT27 OK: chữ lạ bị lờ đi, phiên giữ nguyên đang chạy';
  end if;

  r := cap_nhat_tien_do_phien_v16(v_p, null, 'abandoned', null);
  if r.status <> 'abandoned' then
    raise notice 'HỎNG KT27b: bỏ dở một phiên mà không đóng được (đang là %)', r.status;
  else
    raise notice 'KT27b OK: bỏ dở phiên vẫn đóng được bình thường';
  end if;
end $$;

-- ---------- dọn ----------
delete from question_attempts where student_id in (select id from students where username like 'v16_%');
delete from srs_states      where student_id in (select id from students where username like 'v16_%');
delete from study_sessions  where student_id in (select id from students where username like 'v16_%');
delete from students where username like 'v16_%';
delete from vocab_words where set_id in (select id from vocab_sets where title = 'V16 bộ thử');
delete from vocab_sets  where title = 'V16 bộ thử';
