-- ============================================================
-- KIỂM THỬ V13 TRÊN POSTGRES THẬT
-- ============================================================
-- Chạy bằng kiem-thu/kiem-thu-sql.js. KHÔNG BAO GIỜ chạy file này trên kho thật:
-- nó tạo dữ liệu giả rồi kiểm tra hàm ghi và phần dọn dữ liệu của V13.
--
-- Vì sao cần: kho giả bằng JavaScript không biết gì về ràng buộc NOT NULL, về
-- CHECK, về việc một cột bị bỏ quên trong câu lệnh INSERT. Đúng những thứ đó là
-- nguyên nhân của hai lỗi nặng nhất mà V13 sinh ra để sửa.
-- ============================================================

\set ON_ERROR_STOP on

-- ---------- dọn và dựng dữ liệu thử ----------
delete from question_attempts where student_id in (select id from students where username like 'kt_%');
delete from srs_states      where student_id in (select id from students where username like 'kt_%');
delete from study_sessions  where student_id in (select id from students where username like 'kt_%');
delete from students where username like 'kt_%';
delete from vocab_words where set_id in (select id from vocab_sets where title = 'KT bộ thử');
delete from vocab_sets  where title = 'KT bộ thử';

insert into students (id, username, display_name, password_hash)
values ('11111111-1111-1111-1111-111111111111', 'kt_em', 'KT Em', 'x');

insert into vocab_sets (id, title) values ('22222222-2222-2222-2222-222222222222', 'KT bộ thử');
insert into vocab_words (id, set_id, term) values
  ('33333333-3333-3333-3333-333333333331', '22222222-2222-2222-2222-222222222222', 'kt_bo_qua'),
  ('33333333-3333-3333-3333-333333333332', '22222222-2222-2222-2222-222222222222', 'kt_hoi_bac'),
  ('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'kt_ghi_khoi'),
  ('33333333-3333-3333-3333-333333333334', '22222222-2222-2222-2222-222222222222', 'kt_phien');

-- ============================================================
-- 1) HÀM GHI CỦA V13 CÓ LƯU recover_stage KHÔNG
-- ============================================================
-- Đây là lỗi V12 bỏ sót. Kho giả bằng JavaScript không thể phát hiện, vì nó
-- không có lược đồ bảng — chỉ Postgres thật mới nói được.
select ghi_luot_tra_loi(
  '11111111-1111-1111-1111-111111111111',
  null,
  '33333333-3333-3333-3333-333333333333',
  null, 'mcq', 'wrong',
  jsonb_build_object('stage', 3, 'next_review_date', current_date + 1,
                     'correct_days', 5, 'lapses', 1,
                     'last_result_date', current_date, 'recover_stage', 4),
  null, null) \gset kq_

do $$
declare r record;
begin
  select * into r from srs_states
   where student_id = '11111111-1111-1111-1111-111111111111'
     and word_id = '33333333-3333-3333-3333-333333333333';
  if r is null then raise exception 'KT1 HỎNG: hàm ghi không tạo dòng srs nào'; end if;
  if r.recover_stage is distinct from 4 then
    raise exception 'KT1 HỎNG: recover_stage = % (đúng ra 4) — hàm ghi vẫn bỏ sót cột này', r.recover_stage;
  end if;
  if r.stage <> 3 then raise exception 'KT1 HỎNG: bậc = %', r.stage; end if;
  raise notice 'KT1 ĐẠT: hàm ghi lưu được recover_stage';
end $$;

-- leo về tới nơi thì phải XOÁ mốc (ghi null, không phải bỏ cột ra)
-- lượt này là lượt thứ hai trong ngày nên hàm sẽ KHÔNG đổi bậc; thử ở ngày khác
-- bằng cách xoá dấu lượt đầu ngày đi.
update question_attempts set is_first_of_day = false
 where student_id = '11111111-1111-1111-1111-111111111111'
   and word_id = '33333333-3333-3333-3333-333333333333';

select ghi_luot_tra_loi(
  '11111111-1111-1111-1111-111111111111',
  null,
  '33333333-3333-3333-3333-333333333333',
  null, 'mcq', 'correct',
  jsonb_build_object('stage', 4, 'next_review_date', current_date + 3,
                     'correct_days', 6, 'lapses', 1,
                     'last_result_date', current_date, 'recover_stage', null),
  null, null) \gset kq2_

do $$
declare r record;
begin
  select * into r from srs_states
   where student_id = '11111111-1111-1111-1111-111111111111'
     and word_id = '33333333-3333-3333-3333-333333333333';
  if r.recover_stage is not null then
    raise exception 'KT2 HỎNG: leo về tới bậc cũ rồi mà mốc vẫn còn % — lần sai sau sẽ tính sai', r.recover_stage;
  end if;
  raise notice 'KT2 ĐẠT: mốc leo lại được xoá đúng lúc';
end $$;

-- ============================================================
-- 3) TRẠNG THÁI PHIÊN CHỈ ĐI MỘT CHIỀU
-- ============================================================
insert into study_sessions (id, student_id, kind, question_order, current_index, status, session_date)
values ('44444444-4444-4444-4444-444444444444',
        '11111111-1111-1111-1111-111111111111', 'daily_review',
        '[{},{},{}]'::jsonb, 3, 'completed', current_date);

select ghi_luot_tra_loi(
  '11111111-1111-1111-1111-111111111111',
  '44444444-4444-4444-4444-444444444444',
  -- ⚠️ dùng TỪ RIÊNG cho phép thử phiên. Dùng chung từ kt_bo_qua sẽ tạo ra một
  -- lượt trả lời ĐÚNG cho nó, và phép thử dọn dữ liệu bên dưới hoá ra vô nghĩa.
  '33333333-3333-3333-3333-333333333334',
  null, 'mcq', 'correct', null, 1, false) \gset kq3_

-- ⚠️ Và một lượt cũ mang chỉ số LỚN HƠN: điều kiện where cho qua, nên chỉ còn
-- đúng nhánh case giữ trạng thái. Không thử ca này thì phép thử trên vẫn xanh dù
-- nhánh case bị bỏ đi.
select ghi_luot_tra_loi(
  '11111111-1111-1111-1111-111111111111',
  '44444444-4444-4444-4444-444444444444',
  '33333333-3333-3333-3333-333333333334',
  null, 'mcq', 'correct', null, 9, false) \gset kq3b_

do $$
declare r record;
begin
  select * into r from study_sessions where id = '44444444-4444-4444-4444-444444444444';
  if r.status <> 'completed' then
    raise exception 'KT3 HỎNG: phiên đã xong bị lượt cũ mở lại thành %', r.status;
  end if;
  if r.current_index < 3 then
    raise exception 'KT3 HỎNG: chỉ số bài bị kéo lùi về %', r.current_index;
  end if;
  raise notice 'KT3 ĐẠT: phiên đã xong không bị mở lại, chỉ số không lùi';
end $$;

-- ============================================================
-- 4) PHẦN C DỌN ĐÚNG DÒNG "CHỈ BỎ QUA"
-- ============================================================
-- Dựng đúng cảnh của từ "sensible": một lượt duy nhất là skipped, mà bậc = 1.
insert into srs_states (student_id, word_id, stage, next_review_date, correct_days,
                        lapses, last_result_date, is_retired, self_retired, auto_qua_han)
values ('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333331',
        1, current_date + 1, 0, 0, current_date - 3, false, false, false);
insert into question_attempts (student_id, word_id, exercise_kind, result, is_first_of_day, answered_at)
values ('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333331',
        'cloze_mc', 'skipped', true, now() - interval '3 days');

-- và MỘT DÒNG ĐỐI CHỨNG: cũng bậc 1 nhưng em có trả lời SAI thật → KHÔNG được đụng
insert into srs_states (student_id, word_id, stage, next_review_date, correct_days,
                        lapses, last_result_date, is_retired, self_retired, auto_qua_han)
values ('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333332',
        1, current_date + 1, 0, 0, current_date - 3, false, false, false);
insert into question_attempts (student_id, word_id, exercise_kind, result, is_first_of_day, answered_at)
values ('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333332',
        'cloze_mc', 'wrong', true, now() - interval '3 days');

-- ============================================================
-- 5) CHẠY PHẦN C CỦA V13 RỒI SOI KẾT QUẢ
-- ============================================================
-- (kiem-thu-sql.js chạy PHẦN C ngay sau file này, rồi chạy file kiểm tra dưới.)
