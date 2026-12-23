-- ============================================================
-- V3-MIGRATION.sql — NÂNG CẤP SCHEMA LÊN PHIÊN BẢN 3
-- Ngày: 19/07/2026 (Giai đoạn 1 của kế hoạch KE-HOACH-NANG-CAP-V3.md)
--
-- FILE NÀY LÀM GÌ (đúng như đã thống nhất):
--   ✅ GIỮ NGUYÊN: lớp, học sinh, bộ từ, từ vựng, nghĩa, đồng nghĩa,
--      nhóm bộ từ, phân công (deadline), mật khẩu admin.
--   ✅ CHUYỂN kho câu cũ (exercise_bank_sentences) sang bảng mới `questions`
--      — KHÔNG mất câu nào bạn đã soạn.
--   ⚠️ XÓA CÓ CHỦ ĐÍCH (bạn đã đồng ý reset tiến độ):
--      student_progress, review_logs, daily_activity,
--      và exercise_bank_sentences (SAU KHI đã sao chép hết sang `questions`).
--      → Các dòng DROP TABLE bên dưới là ĐÚNG KẾ HOẠCH, không phải nhầm.
--
-- CÁCH CHẠY (quy trình an toàn như mọi khi):
--   Supabase Dashboard > SQL Editor > New query (ô trống hoàn toàn)
--   > dán TOÀN BỘ file này (chỉ file này) > Run.
--   Chạy đúng 1 lần duy nhất.
-- ============================================================

-- ============================================================
-- 1. KHO CÂU HỎI MỚI (questions) — mỗi câu hỏi là 1 thực thể có ID
--    kind: 'cloze_mc'  = điền từ dạng trắc nghiệm (từ kho, có ngữ cảnh)
--          'synonym_mc'= chọn từ đồng nghĩa theo câu (từ kho)
--    (Trắc nghiệm nghĩa & nối từ được TỰ SINH, không nằm trong bảng này)
--    content ví dụ: {"sentence":"She felt happy ...","answer":"happy"}
-- ============================================================
create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  word_id uuid not null references vocab_words(id) on delete cascade,
  kind text not null check (kind in ('cloze_mc', 'synonym_mc')),
  content jsonb not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_questions_word on questions(word_id);
create index if not exists idx_questions_word_kind on questions(word_id, kind) where is_active;

-- Sao chép toàn bộ câu cũ sang bảng mới (giữ nguyên nội dung, trạng thái, ngày tạo)
insert into questions (word_id, kind, content, is_active, created_at)
select
  word_id,
  case exercise_kind when 'cloze' then 'cloze_mc' else 'synonym_mc' end,
  jsonb_build_object(
    'sentence', display_sentence,
    'answer', marked_term,
    'raw', raw_sentence
  ),
  is_active,
  created_at
from exercise_bank_sentences;

-- Đã sao chép xong → bỏ bảng cũ (dữ liệu đã nằm an toàn trong `questions`)
drop table if exists exercise_bank_sentences cascade;

-- ============================================================
-- 2. TRẠNG THÁI SRS (srs_states) — 1 dòng / học sinh / từ
--    NGUỒN SỰ THẬT DUY NHẤT về mức độ nhớ.
--    stage: 0=Mới, 1=Đang học, 2-4=Đang ôn, 5=Đã thuộc
-- ============================================================
create table if not exists srs_states (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  word_id uuid not null references vocab_words(id) on delete cascade,
  stage integer not null default 0 check (stage between 0 and 5),
  next_review_date date not null default current_date,
  correct_days integer not null default 0,   -- số NGÀY đúng-đầu-ngày tách biệt
  lapses integer not null default 0,         -- số lần quên (sai/bỏ qua đầu ngày)
  last_result_date date,                     -- ngày gần nhất có kết quả đầu-ngày
  is_priority boolean not null default false,
  is_retired boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (student_id, word_id)
);

create index if not exists idx_srs_student on srs_states(student_id);
create index if not exists idx_srs_due on srs_states(student_id, next_review_date) where not is_retired;

-- ============================================================
-- 3. PHIÊN HỌC (study_sessions) — cho phép thoát ra vào lại vẫn tiếp tục
--    kind: exercise (bài tập bộ từ) / flashcard / daily_review (ôn hôm nay)
--    question_order: danh sách câu của phiên (đã cố định thứ tự khi tạo)
--      dạng [{word_id, question_id | null, kind}, ...]
--    state: dữ liệu phụ (vị trí flashcard, các từ đã đánh dấu trong phiên...)
-- ============================================================
create table if not exists study_sessions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  set_id uuid references vocab_sets(id) on delete cascade,  -- null cho daily_review
  kind text not null check (kind in ('exercise', 'flashcard', 'daily_review')),
  mode text,                                 -- dạng bài / chế độ flashcard
  round_no integer not null default 1,       -- lượt 1, 2, 3 trong ngày
  question_order jsonb not null default '[]',
  current_index integer not null default 0,
  state jsonb not null default '{}',
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'abandoned')),
  session_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_sessions_student_day on study_sessions(student_id, session_date);
create index if not exists idx_sessions_resume on study_sessions(student_id, set_id, kind, status);

-- ============================================================
-- 4. LƯỢT TRẢ LỜI (question_attempts) — mỗi lần trả lời 1 câu
--    Nguồn duy nhất để tính: câu đã dùng, câu còn lại, không-lặp-câu-đúng,
--    tỉ lệ đúng, lịch sử, hoạt động ngày (streak).
--    question_id NULL = câu tự sinh (trắc nghiệm nghĩa / nối từ).
--    is_first_of_day = kết quả ĐẦU NGÀY của từ đó (duy nhất được tính lên/xuống bậc)
-- ============================================================
create table if not exists question_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  word_id uuid not null references vocab_words(id) on delete cascade,
  question_id uuid references questions(id) on delete set null,
  session_id uuid references study_sessions(id) on delete set null,
  exercise_kind text not null,               -- cloze_mc / synonym_mc / meaning_mc / matching / flashcard...
  result text not null check (result in ('correct', 'wrong', 'skipped')),
  is_first_of_day boolean not null default false,
  answered_at timestamptz not null default now()
);

create index if not exists idx_attempts_student_word on question_attempts(student_id, word_id);
create index if not exists idx_attempts_student_time on question_attempts(student_id, answered_at);
create index if not exists idx_attempts_question on question_attempts(student_id, question_id) where question_id is not null;

-- ============================================================
-- 5. DẤU FLASHCARD (flashcard_marks) — tự đánh giá của học sinh
--    KHÔNG tính vào mức độ nhớ (đã thống nhất) — chỉ dùng để xếp
--    thứ tự từ trong bài tập (từ đánh 'khó' ra trước) và hiển thị.
-- ============================================================
create table if not exists flashcard_marks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  word_id uuid not null references vocab_words(id) on delete cascade,
  self_rating text not null check (self_rating in ('hard', 'normal', 'easy')),
  marked_at timestamptz not null default now(),
  unique (student_id, word_id)
);

create index if not exists idx_fcmarks_student on flashcard_marks(student_id);

-- ============================================================
-- 6. THAM SỐ HỆ THỐNG (app_config) — admin chỉnh được, không cần sửa code
-- ============================================================
create table if not exists app_config (
  key text primary key,
  value jsonb not null
);

insert into app_config (key, value) values
  ('srs_intervals',            '[1, 3, 7, 14, 30]'),   -- khoảng ôn theo bậc 1→5 (ngày)
  ('max_rounds_per_day',       '3'),                    -- số lượt bài tập / bộ từ / ngày
  ('mastery_min_correct_days', '4'),                    -- số ngày-đúng tách biệt tối thiểu để "Đã thuộc"
  ('lapse_interval_factor',    '0.7'),                  -- từ có >=2 lapses: khoảng ôn nhân hệ số này
  ('lapse_threshold',          '2'),
  ('reuse_correct_after_days', '7'),                    -- ôn tập được tái dùng câu đã đúng sau N ngày
  ('memory_formula',           '{"stage_weight": 60, "accuracy_weight": 40, "accuracy_window_reviews": 10, "lapse_penalty": 5, "lapse_window_days": 30}'),
  ('low_question_warning',     '2')                     -- cảnh báo khi số câu chưa-đúng còn <= N
on conflict (key) do nothing;

-- ============================================================
-- 7. XÓA CÁC BẢNG TIẾN ĐỘ CŨ (đã thống nhất reset — dữ liệu này
--    không đủ thông tin để chuyển sang mô hình mới)
-- ============================================================
drop table if exists student_progress cascade;
drop table if exists review_logs cascade;
drop table if exists daily_activity cascade;

-- ============================================================
-- 8. ROW LEVEL SECURITY cho các bảng mới
-- ============================================================
alter table questions enable row level security;
alter table srs_states enable row level security;
alter table study_sessions enable row level security;
alter table question_attempts enable row level security;
alter table flashcard_marks enable row level security;
alter table app_config enable row level security;

do $$
declare t text;
begin
  foreach t in array array['questions','srs_states','study_sessions','question_attempts','flashcard_marks','app_config']
  loop
    if not exists (select 1 from pg_policies where tablename = t and policyname = t || '_all') then
      execute format('create policy "%s_all" on %I for all using (true) with check (true)', t, t);
    end if;
  end loop;
end $$;

-- ============================================================
-- HẾT V3-MIGRATION — kiểm tra sau khi chạy:
-- Table Editor phải thấy các bảng MỚI: questions, srs_states,
-- study_sessions, question_attempts, flashcard_marks, app_config.
-- Bảng questions phải có đủ số câu bạn từng soạn trong kho cũ.
-- Các bảng cũ student_progress / review_logs / daily_activity /
-- exercise_bank_sentences không còn nữa (đúng kế hoạch).
-- ============================================================
