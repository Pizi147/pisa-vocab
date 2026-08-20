-- Chạy SAU khi đã chạy PHẦN C của V13. Kiểm tra kết quả dọn dữ liệu.
\set ON_ERROR_STOP on
do $$
declare a record; b record; n int;
begin
  select * into a from srs_states
   where student_id = '11111111-1111-1111-1111-111111111111'
     and word_id = '33333333-3333-3333-3333-333333333331';
  if a.stage <> 0 then
    raise exception 'KT4 HỎNG: từ CHỈ CÓ lượt bỏ qua vẫn ở bậc % — hạn nộp vẫn tính là xong', a.stage;
  end if;
  if a.last_result_date is not null then
    raise exception 'KT4 HỎNG: vẫn giữ ngày trả lời khống %', a.last_result_date;
  end if;

  select * into b from srs_states
   where student_id = '11111111-1111-1111-1111-111111111111'
     and word_id = '33333333-3333-3333-3333-333333333332';
  if b.stage <> 1 then
    raise exception 'KT5 HỎNG: từ em TRẢ LỜI SAI THẬT bị dọn nhầm về bậc % — mất công em đã học', b.stage;
  end if;

  select count(*) into n from question_attempts
   where student_id = '11111111-1111-1111-1111-111111111111';
  if n < 3 then
    raise exception 'KT6 HỎNG: phần dọn đã XOÁ mất lịch sử trả lời (còn % dòng)', n;
  end if;
  raise notice 'KT4-6 ĐẠT: dọn đúng dòng chỉ-bỏ-qua, không đụng dòng trả lời thật, không xoá lịch sử';
end $$;

-- dọn dữ liệu thử
delete from question_attempts where student_id = '11111111-1111-1111-1111-111111111111';
delete from srs_states      where student_id = '11111111-1111-1111-1111-111111111111';
delete from study_sessions  where student_id = '11111111-1111-1111-1111-111111111111';
delete from students        where id = '11111111-1111-1111-1111-111111111111';
delete from vocab_words     where set_id = '22222222-2222-2222-2222-222222222222';
delete from vocab_sets      where id = '22222222-2222-2222-2222-222222222222';
