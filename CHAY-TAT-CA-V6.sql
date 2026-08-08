-- =====================================================================
--  CHẠY TẤT CẢ — V6 (A, B, C) GỘP LÀM MỘT
--  Ngày: 05/08/2026
--
--  File này gộp 3 file V6, đã sắp đúng thứ tự phụ thuộc:
--    V6A — vá lỗi ghi trùng "kết quả đầu ngày"   ⭐ quan trọng nhất
--    V6B — câu hỏi gắn với nghĩa + tự động updated_at
--    V6C — chỉ mục còn thiếu + chống trùng từ
--
--  CÁCH CHẠY:
--    Supabase → SQL Editor → New query (ô TRỐNG hoàn toàn)
--    → dán TOÀN BỘ file này → Run. Một lần là xong.
--
--  AN TOÀN:
--    • Chạy lại nhiều lần cũng không hỏng gì (mọi lệnh đều idempotent).
--    • KHÔNG xoá dữ liệu nào của bạn.
--    • Nếu có bộ từ đang chứa từ trùng, phần cuối sẽ TỰ BỎ QUA và in lời
--      nhắc, chứ KHÔNG làm hỏng các phần đã chạy trước đó.
--
--  Sau khi Run, kéo xuống cuối xem bảng kết quả để biết đã xong những gì.
-- =====================================================================


-- #####################################################################
-- ###  PHẦN 1 / 3  —  V6A: VÁ LỖI GHI TRÙNG "KẾT QUẢ ĐẦU NGÀY"
-- ###
-- ###  Đây là phần QUAN TRỌNG NHẤT của cả file.
-- ###  Trước đây code đếm số lượt trong ngày rồi mới ghi, nên 2 tab mở
-- ###  song song đều đếm ra 0 → cùng ghi is_first_of_day = true → từ đó
-- ###  bị nâng/hạ bậc HAI LẦN trong một ngày, lịch ôn sai âm thầm.
-- #####################################################################

-- Dọn bản ghi trùng cũ (nếu có): giữ lượt SỚM NHẤT trong ngày làm "đầu ngày"
with xep_hang as (
  select id,
         row_number() over (
           partition by student_id, word_id, (answered_at at time zone 'Asia/Ho_Chi_Minh')::date
           order by answered_at, id
         ) as thu_tu
  from question_attempts
  where is_first_of_day = true
)
update question_attempts qa
set is_first_of_day = false
from xep_hang x
where qa.id = x.id and x.thu_tu > 1;

-- ⚠️ PHẢI dùng 'Asia/Ho_Chi_Minh', KHÔNG được dùng 'UTC'.
-- Trình duyệt cắt ngày theo giờ máy học sinh (giờ VN). Nếu chỉ mục cắt theo UTC
-- thì từ 00:00 tới 07:00 giờ VN, CSDL vẫn coi là "ngày hôm trước" → em nào học
-- sớm trước 7h sáng sẽ bị gộp chung ngày với buổi chiều hôm trước, MẤT kết quả
-- đầu ngày và từ không được nâng bậc.
create unique index if not exists uniq_attempt_first_of_day
  on question_attempts (student_id, word_id, ((answered_at at time zone 'Asia/Ho_Chi_Minh')::date))
  where is_first_of_day = true;

-- Xác nhận srs_states có ràng buộc 1 dòng / học sinh / từ
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'srs_states'::regclass and contype = 'u'
  ) then
    alter table srs_states add constraint srs_states_student_word_uniq
      unique (student_id, word_id);
  end if;
end $$;

-- Chặn trạng thái vô lý: self_retired = true mà is_retired = false
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'srs_self_retired_hop_le') then
    update srs_states set self_retired = false
    where self_retired = true and is_retired = false;

    alter table srs_states add constraint srs_self_retired_hop_le
      check (not (self_retired = true and is_retired = false));
  end if;
end $$;

-- Ghi chú ý nghĩa các trường dễ hiểu nhầm (rê chuột trong Table Editor là thấy)
comment on column srs_states.correct_days is
  'Số NGÀY KHÁC NHAU mà kết quả ĐẦU NGÀY của từ này là đúng (cộng dồn cả đời, KHÔNG phải liên tiếp, KHÔNG phải tổng số câu đúng). Dùng để xét "đã thuộc" cùng với app_config.mastery_min_correct_days.';
comment on column srs_states.lapses is
  'Số lần QUÊN: kết quả đầu ngày là sai/bỏ qua. Từ có >= app_config.lapse_threshold lần sẽ bị rút ngắn khoảng ôn.';
comment on column srs_states.stage is
  'Bậc nhớ: 0=Mới, 1=Đang học, 2-4=Đang ôn, 5=Đã thuộc. Chỉ kết quả ĐẦU NGÀY mới làm đổi bậc.';
comment on column srs_states.is_retired is
  'true = từ không đưa vào bài nữa (do thầy/cô tắt, hoặc học sinh tự nhận đã thuộc).';
comment on column srs_states.self_retired is
  'true = việc tắt do HỌC SINH tự nhận "đã thuộc" và thầy/cô CHƯA duyệt. Thầy/cô duyệt thì đặt về false. Chỉ có nghĩa khi is_retired = true.';
comment on column question_attempts.is_first_of_day is
  'true = lượt trả lời ĐẦU TIÊN của từ này trong ngày. CHỈ lượt này mới làm thay đổi bậc SRS. Được CSDL bảo vệ bằng chỉ mục uniq_attempt_first_of_day.';
comment on column question_attempts.exercise_kind is
  'Dạng bài TẠI THỜI ĐIỂM trả lời (ảnh chụp lịch sử). Có thể khác questions.kind hiện tại nếu dạng bài sau này bị đổi tên — đó là chủ đích. Giá trị "game" = lượt chơi game, PHẢI bị loại khỏi mọi thống kê tiến độ.';


-- #####################################################################
-- ###  PHẦN 2 / 3  —  V6B: CÂU HỎI GẮN VỚI NGHĨA + updated_at
-- #####################################################################

-- Câu hỏi biết mình đang kiểm tra NGHĨA nào ("bank" = ngân hàng hay bờ sông).
-- Cột cho phép NULL nên toàn bộ câu cũ chạy y như trước, không cần sửa gì.
alter table questions
  add column if not exists sense_id uuid references word_senses(id) on delete set null;

create index if not exists idx_questions_sense on questions(sense_id) where sense_id is not null;

comment on column questions.sense_id is
  'Câu hỏi này kiểm tra NGHĨA nào của từ. NULL = áp dụng cho mọi nghĩa (mặc định, và là trạng thái của toàn bộ câu soạn trước 05/08/2026).';

-- Mở rộng danh sách dạng câu hỏi, thêm sẵn các dạng dự phòng cho sau này
do $$
begin
  alter table questions drop constraint if exists questions_kind_check;
  alter table questions add constraint questions_kind_check check (kind in (
    'cloze_mc',        -- điền từ vào câu (dùng chung cho trắc nghiệm & tự gõ)
    'synonym_mc',      -- ĐÃ NGỪNG DÙNG từ V4 — giữ để câu cũ không vi phạm ràng buộc
    'definition_mc', 'spelling', 'matching', 'listen_and_type',
    'sentence_order', 'true_false'
  ));
end $$;

-- Trigger tự cập nhật updated_at — khỏi phải nhớ ghi tay trong code
create or replace function tu_dong_cap_nhat_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['vocab_sets','vocab_words','word_senses','questions','vocab_set_groups']
  loop
    execute format('alter table %I add column if not exists updated_at timestamptz', t);
    execute format('update %I set updated_at = coalesce(updated_at, created_at, now()) where updated_at is null', t);
    execute format('alter table %I alter column updated_at set default now()', t);
    execute format('alter table %I alter column updated_at set not null', t);
    execute format('drop trigger if exists trg_%s_updated_at on %I', t, t);
    execute format(
      'create trigger trg_%s_updated_at before update on %I
       for each row execute function tu_dong_cap_nhat_updated_at()', t, t);
  end loop;

  -- 2 bảng này đã có sẵn cột từ V3, chỉ cần gắn trigger
  foreach t in array array['srs_states','study_sessions'] loop
    execute format('drop trigger if exists trg_%s_updated_at on %I', t, t);
    execute format(
      'create trigger trg_%s_updated_at before update on %I
       for each row execute function tu_dong_cap_nhat_updated_at()', t, t);
  end loop;
end $$;


-- #####################################################################
-- ###  PHẦN 3 / 3  —  V6C: CHỈ MỤC CÒN THIẾU + CHỐNG TRÙNG TỪ
-- #####################################################################

-- 6 chỉ mục còn thiếu (các chỉ mục khác đã có sẵn từ V3, không thêm dư)
create index if not exists idx_vocab_sets_group_sort
  on vocab_sets(group_id, sort_order);
create index if not exists idx_senses_word_sort
  on word_senses(word_id, sort_order);
create index if not exists idx_synonyms_sense_sort
  on word_synonyms(sense_id, sort_order);
create index if not exists idx_attempts_student_word_time
  on question_attempts(student_id, word_id, answered_at desc);
create index if not exists idx_attempts_session
  on question_attempts(session_id) where session_id is not null;
create index if not exists idx_class_history_student_time
  on student_class_history(student_id, changed_at desc);

-- Dọn khoảng trắng thừa (an toàn tuyệt đối, không đổi nghĩa từ nào)
update vocab_words set term = trim(term) where term <> trim(term);

-- Chống trùng từ trong cùng một bộ.
-- ⚠️ Khác với 3 phần trên: phần này CÓ THỂ không áp được nếu bạn đang có từ
-- trùng sẵn. Khi đó nó TỰ BỎ QUA và in lời nhắc, KHÔNG làm hỏng những gì
-- đã chạy ở trên (nếu để lỗi bung ra, Supabase sẽ cuộn ngược cả file).
do $$
declare so_trung int;
begin
  select count(*) into so_trung from (
    select set_id, lower(trim(term))
    from vocab_words
    group by set_id, lower(trim(term))
    having count(*) > 1
  ) t;

  if so_trung > 0 then
    raise notice '=======================================================';
    raise notice 'CHUA ap dung duoc rang buoc chong trung tu.';
    raise notice 'Dang co % tu bi trung trong cung mot bo.', so_trung;
    raise notice 'Moi thu khac trong file NAY DA CHAY XONG binh thuong.';
    raise notice 'Chay cau duoi day de xem tu nao trung, don xong roi';
    raise notice 'chay lai file nay mot lan nua:';
    raise notice '';
    raise notice '  select set_id, lower(trim(term)) as tu, count(*) as so_lan,';
    raise notice '         string_agg(term, '' | '') as cac_ban_ghi';
    raise notice '  from vocab_words group by set_id, lower(trim(term))';
    raise notice '  having count(*) > 1;';
    raise notice '=======================================================';
  else
    create unique index if not exists uniq_word_trong_bo
      on vocab_words (set_id, lower(trim(term)));
    raise notice 'Da bat rang buoc chong trung tu.';
  end if;
end $$;


-- =====================================================================
--  KIỂM TRA KẾT QUẢ — bảng dưới đây phải hiện ĐỦ 6 dòng "OK"
--  (riêng dòng cuối có thể là "BO QUA" nếu bạn đang có từ trùng)
-- =====================================================================
select 'Chan ghi trung ket qua dau ngay' as hang_muc,
       case when to_regclass('uniq_attempt_first_of_day') is not null then 'OK' else 'THIEU' end as ket_qua
union all select 'Rang buoc self_retired hop le',
       case when exists (select 1 from pg_constraint where conname = 'srs_self_retired_hop_le')
            then 'OK' else 'THIEU' end
union all select 'Cot questions.sense_id',
       case when exists (select 1 from information_schema.columns
                         where table_name = 'questions' and column_name = 'sense_id')
            then 'OK' else 'THIEU' end
union all select 'Trigger tu dong updated_at',
       case when (select count(*) from pg_trigger
                  where tgname like 'trg_%_updated_at') >= 7 then 'OK' else 'THIEU' end
union all select 'Cac chi muc moi',
       case when (select count(*) from pg_indexes where indexname in (
                    'idx_vocab_sets_group_sort','idx_senses_word_sort','idx_synonyms_sense_sort',
                    'idx_attempts_student_word_time','idx_attempts_session','idx_class_history_student_time'
                  )) = 6 then 'OK' else 'THIEU' end
union all select 'Chong trung tu trong bo',
       case when to_regclass('uniq_word_trong_bo') is not null then 'OK'
            else 'BO QUA - dang co tu trung, xem loi nhac o tab Messages' end;

-- =====================================================================
--  XONG. Nếu cột ket_qua toàn "OK" là đã chạy đủ, ship được.
-- =====================================================================
