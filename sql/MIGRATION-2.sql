-- ============================================================
-- MIGRATION 2 - Chạy SAU KHI đã chạy MIGRATION-1.sql
-- Thêm: bảng "kho câu bài tập tự chế" (exercise_bank_sentences)
--
-- File này CHỈ TẠO bảng MỚI, KHÔNG đụng đến bảng đã có,
-- KHÔNG xóa bất kỳ dữ liệu nào.
--
-- CÁCH CHẠY AN TOÀN (đọc kỹ, đây là nguyên nhân từng gây mất dữ liệu):
--   1. Vào Supabase Dashboard > SQL Editor
--   2. Bấm nút "New query" để mở Ô TRỐNG HOÀN TOÀN
--      (không dùng lại ô cũ, không dán nối vào nội dung đã có sẵn)
--   3. Dán TOÀN BỘ nội dung file NÀY (chỉ file này thôi) vào ô trống đó
--   4. Bấm Run
--   5. Xong, không cần làm gì thêm
-- ============================================================

create table if not exists exercise_bank_sentences (
  id uuid primary key default gen_random_uuid(),
  word_id uuid not null references vocab_words(id) on delete cascade,
  raw_sentence text not null,       -- câu gốc admin dán vào, có chứa **từ** đánh dấu
  display_sentence text not null,   -- câu đã bỏ dấu ** (dùng để hiển thị bình thường nếu cần)
  marked_term text not null,        -- đúng chuỗi ký tự nằm giữa ** ** (giữ nguyên hoa/thường như admin gõ)
  exercise_kind text not null default 'cloze' check (exercise_kind in ('cloze', 'synonym')),
  -- cloze = tạo chỗ trống để điền từ; synonym = in đậm để hỏi "từ nào đồng nghĩa với từ in đậm"
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_exercise_bank_word on exercise_bank_sentences(word_id);

alter table exercise_bank_sentences enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'exercise_bank_sentences' and policyname = 'exercise_bank_all'
  ) then
    create policy "exercise_bank_all" on exercise_bank_sentences for all using (true) with check (true);
  end if;
end $$;

-- ============================================================
-- HẾT MIGRATION 2
-- ============================================================
