-- ============================================================
-- VOCAB LEARNING APP - DATABASE SCHEMA (v2 - có lớp học + nghĩa/đồng nghĩa)
-- Chạy TOÀN BỘ file này trong Supabase Dashboard > SQL Editor
-- (Project của bạn > SQL Editor > New query > dán vào > Run)
--
-- ⚠️ CẢNH BÁO: File này DROP và tạo lại toàn bộ bảng liên quan.
-- CHỈ chạy khi cài đặt LẦN ĐẦU lúc database còn TRỐNG.
-- Nếu database đang có dữ liệu thật (học sinh, từ vựng...) thì
-- TUYỆT ĐỐI KHÔNG chạy file này — mọi dữ liệu sẽ mất.
-- ============================================================

create extension if not exists "pgcrypto";

-- Xoá bảng cũ (nếu có) theo đúng thứ tự phụ thuộc
drop table if exists review_logs cascade;
drop table if exists student_progress cascade;
drop table if exists word_synonyms cascade;
drop table if exists word_senses cascade;
drop table if exists vocab_set_assignments cascade;
drop table if exists student_sets cascade;
drop table if exists vocab_words cascade;
drop table if exists vocab_sets cascade;
drop table if exists daily_activity cascade;
drop table if exists student_class_history cascade;
drop table if exists students cascade;
drop table if exists classes cascade;
drop table if exists admin_settings cascade;

-- ============================================================
-- 1. LỚP HỌC (classes)
-- ============================================================
create table classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 2. HỌC SINH (students)
-- Mỗi học sinh thuộc 1 lớp (class_id có thể null = chưa xếp lớp)
-- ============================================================
create table students (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  display_name text not null,
  password_hash text not null,
  class_id uuid references classes(id) on delete set null,
  created_at timestamptz not null default now(),
  is_active boolean not null default true
);

create index idx_students_class on students(class_id);

-- ============================================================
-- 3. LỊCH SỬ CHUYỂN LỚP (student_class_history)
-- ============================================================
create table student_class_history (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  old_class_id uuid references classes(id) on delete set null,
  new_class_id uuid references classes(id) on delete set null,
  changed_at timestamptz not null default now()
);

create index idx_class_history_student on student_class_history(student_id);

-- ============================================================
-- 4. BỘ TỪ VỰNG (vocab_sets)
-- ============================================================
create table vocab_sets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  created_at timestamptz not null default now(),
  is_published boolean not null default true -- công khai cho TẤT CẢ học sinh (không giới hạn lớp/cá nhân)
);

-- ============================================================
-- 5. GÁN BỘ TỪ VỰNG (vocab_set_assignments)
-- ============================================================
create table vocab_set_assignments (
  id uuid primary key default gen_random_uuid(),
  set_id uuid not null references vocab_sets(id) on delete cascade,
  class_id uuid references classes(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  constraint assignment_target_check check (
    (class_id is not null and student_id is null) or
    (class_id is null and student_id is not null)
  )
);

create index idx_assignments_set on vocab_set_assignments(set_id);
create index idx_assignments_class on vocab_set_assignments(class_id);
create index idx_assignments_student on vocab_set_assignments(student_id);
create unique index uniq_assignment_class on vocab_set_assignments(set_id, class_id) where class_id is not null;
create unique index uniq_assignment_student on vocab_set_assignments(set_id, student_id) where student_id is not null;

-- ============================================================
-- 6. TỪ VỰNG (vocab_words)
-- ============================================================
create table vocab_words (
  id uuid primary key default gen_random_uuid(),
  set_id uuid not null references vocab_sets(id) on delete cascade,
  term text not null,
  phonetic text,
  image_url text,
  created_at timestamptz not null default now()
);

create index idx_vocab_words_set_id on vocab_words(set_id);

-- ============================================================
-- 7. NGHĨA CỦA TỪ (word_senses)
-- ============================================================
create table word_senses (
  id uuid primary key default gen_random_uuid(),
  word_id uuid not null references vocab_words(id) on delete cascade,
  part_of_speech text, -- vd: "noun", "verb", "adjective"... (tự do nhập, không ràng buộc cứng)
  definition text not null,
  example_sentence text,
  sort_order integer not null default 0, -- thứ tự hiển thị các nghĩa
  created_at timestamptz not null default now()
);

create index idx_senses_word on word_senses(word_id);

-- ============================================================
-- 8. TỪ ĐỒNG NGHĨA (word_synonyms)
-- ============================================================
create table word_synonyms (
  id uuid primary key default gen_random_uuid(),
  sense_id uuid not null references word_senses(id) on delete cascade,
  synonym_text text not null,
  sort_order integer not null default 0
);

create index idx_synonyms_sense on word_synonyms(sense_id);

-- ============================================================
-- 9. TIẾN ĐỘ HỌC (student_progress) - trạng thái SM-2 SRS
-- ============================================================
create table student_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  word_id uuid not null references vocab_words(id) on delete cascade,
  repetitions integer not null default 0,
  ease_factor numeric not null default 2.5,
  interval_days integer not null default 0,
  next_review_date date not null default current_date,
  last_reviewed_at timestamptz,
  status text not null default 'new' check (status in ('new', 'learning', 'review', 'mastered')),
  created_at timestamptz not null default now(),
  unique (student_id, word_id)
);

create index idx_progress_student on student_progress(student_id);
create index idx_progress_next_review on student_progress(student_id, next_review_date);

-- ============================================================
-- 10. LỊCH SỬ ÔN TẬP (review_logs)
-- ============================================================
create table review_logs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  word_id uuid not null references vocab_words(id) on delete cascade,
  activity_type text not null check (activity_type in ('flashcard', 'flashcard_synonym', 'multiple_choice', 'typing', 'matching', 'synonym')),
  is_correct boolean not null,
  quality integer,
  reviewed_at timestamptz not null default now()
);

create index idx_review_logs_student on review_logs(student_id, reviewed_at);

-- ============================================================
-- 11. HOẠT ĐỘNG HÀNG NGÀY (daily_activity) - cho streak
-- ============================================================
create table daily_activity (
  student_id uuid not null references students(id) on delete cascade,
  activity_date date not null default current_date,
  words_reviewed integer not null default 0,
  primary key (student_id, activity_date)
);

-- ============================================================
-- 12. TÀI KHOẢN ADMIN (admin_settings)
-- ============================================================
create table admin_settings (
  id integer primary key default 1,
  password_hash text not null,
  constraint single_row check (id = 1)
);

-- Mật khẩu admin mặc định: "admin123" — ĐỔI NGAY sau khi đăng nhập lần đầu!
insert into admin_settings (id, password_hash)
values (1, '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9')
on conflict (id) do nothing;

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

alter table classes enable row level security;
alter table students enable row level security;
alter table student_class_history enable row level security;
alter table vocab_sets enable row level security;
alter table vocab_set_assignments enable row level security;
alter table vocab_words enable row level security;
alter table word_senses enable row level security;
alter table word_synonyms enable row level security;
alter table student_progress enable row level security;
alter table review_logs enable row level security;
alter table daily_activity enable row level security;
alter table admin_settings enable row level security;

create policy "classes_all" on classes for all using (true) with check (true);
create policy "students_all" on students for all using (true) with check (true);
create policy "class_history_all" on student_class_history for all using (true) with check (true);
create policy "vocab_sets_all" on vocab_sets for all using (true) with check (true);
create policy "assignments_all" on vocab_set_assignments for all using (true) with check (true);
create policy "vocab_words_all" on vocab_words for all using (true) with check (true);
create policy "word_senses_all" on word_senses for all using (true) with check (true);
create policy "word_synonyms_all" on word_synonyms for all using (true) with check (true);
create policy "student_progress_all" on student_progress for all using (true) with check (true);
create policy "review_logs_all" on review_logs for all using (true) with check (true);
create policy "daily_activity_all" on daily_activity for all using (true) with check (true);
create policy "admin_settings_all" on admin_settings for all using (true) with check (true);

-- ============================================================
-- HẾT SCHEMA
-- ============================================================
--
-- ⚠️ KHÔNG BAO GIỜ CHẠY FILE NÀY TRÊN KHO ĐANG CÓ DỮ LIỆU THẬT.
-- Nó tạo lại bảng từ đầu. Chỉ dùng khi dựng một kho HOÀN TOÀN MỚI.
--
-- ⚠️ File này KHÔNG đủ. Chạy xong mới có phần khung của phiên bản đầu tiên;
-- toàn bộ tính năng từ V3 trở đi nằm ở các file migration.
--
-- THỨ TỰ ĐẦY ĐỦ khi dựng kho mới (mỗi file một lần "New query" riêng):
--
--    1. DATABASE-setup.sql          ← chính file này
--    2. MIGRATION-1.sql
--    3. MIGRATION-2.sql
--    4. MIGRATION-3.sql
--    5. V3-MIGRATION.sql
--    6. V3-MIGRATION-2.sql
--    7. V3-MIGRATION-3.sql
--    8. V3-MIGRATION-4.sql
--    9. V4-MIGRATION-1.sql
--   10. CHAY-TAT-CA-V6.sql          (gộp sẵn V6 A + B + C)
--   11. V7-PHAN-LOAI-FOLDER.sql
--   12. V8-MIGRATION-BAC-HOI-PHUC.sql
--   13. V9-MIGRATION-TU-DAY-DO-QUA-HAN.sql
--   14. V10-MIGRATION-NGAY-RANH.sql
--   15. V11-MIGRATION-CHUOI-NGAY-HOC.sql
--   16. V12-MIGRATION-GHI-NGUYEN-KHOI.sql
--
-- Danh sách này phải khớp với mục 6 của BAT-DAU-TAI-DAY.md. Thêm migration mới
-- thì sửa CẢ HAI chỗ — trước đây file này chỉ nói tới MIGRATION-3 còn tài liệu
-- nói tới V11, ai đọc nhầm chỗ là dựng thiếu nửa số tính năng.
-- ============================================================
