-- =====================================================================
--  V5 — PHẦN THƯỞNG & ĐỘNG LỰC (XP, cấp độ, chuỗi ngày, huy hiệu, game)
--  Chạy 1 lần trên Supabase → SQL Editor → New query → dán → Run.
--  An toàn: chạy lại nhiều lần cũng không hỏng, không đụng tới bảng cũ.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. HỒ SƠ THƯỞNG CỦA MỖI HỌC SINH (mỗi em đúng 1 dòng)
-- ---------------------------------------------------------------------
create table if not exists student_rewards (
  student_id   uuid primary key references students(id) on delete cascade,

  xp           int  not null default 0,        -- tổng điểm kinh nghiệm tích luỹ
  streak       int  not null default 0,        -- chuỗi ngày học liên tiếp hiện tại
  best_streak  int  not null default 0,        -- chuỗi dài nhất từng đạt
  last_day     date,                           -- ngày học gần nhất (để tính chuỗi)

  -- "băng bảo vệ": lỡ nghỉ 1 hôm thì tiêu 1 băng để giữ chuỗi, mỗi tuần được cấp lại 1
  freezes      int  not null default 1,
  freeze_week  text,                           -- tuần đã cấp băng gần nhất, dạng "2026-W32"

  -- kỷ lục 2 game
  best_sprint  int  not null default 0,        -- số câu đúng nhiều nhất trong 60 giây
  best_lives   int  not null default 0,        -- chuỗi dài nhất ở chế độ 3 mạng

  -- nhiệm vụ hằng ngày: { "date": "2026-08-05", "done": ["review10", ...] }
  quests       jsonb not null default '{}'::jsonb,

  updated_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2. HUY HIỆU ĐÃ MỞ KHOÁ (mỗi em nhiều dòng, mỗi huy hiệu 1 dòng)
-- ---------------------------------------------------------------------
create table if not exists student_badges (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  badge_key  text not null,                    -- mã huy hiệu, vd "streak7", "mastered100"
  earned_at  timestamptz not null default now(),
  unique (student_id, badge_key)               -- không trao trùng 1 huy hiệu 2 lần
);
create index if not exists idx_badges_student on student_badges(student_id);

-- ---------------------------------------------------------------------
-- 3. QUYỀN TRUY CẬP
--    Giữ đúng kiểu như các bảng sẵn có trong dự án này.
-- ---------------------------------------------------------------------
alter table student_rewards enable row level security;
alter table student_badges  enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies
                 where tablename = 'student_rewards' and policyname = 'student_rewards_all') then
    create policy "student_rewards_all" on student_rewards for all using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies
                 where tablename = 'student_badges' and policyname = 'student_badges_all') then
    create policy "student_badges_all" on student_badges for all using (true) with check (true);
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 4. TẠO SẴN HỒ SƠ CHO CÁC HỌC SINH ĐANG CÓ
--    (em mới thêm sau này sẽ được web tự tạo hồ sơ khi đăng nhập lần đầu)
-- ---------------------------------------------------------------------
insert into student_rewards (student_id)
select id from students
on conflict (student_id) do nothing;

-- =====================================================================
--  XONG. Nếu Run không báo lỗi đỏ là đã chạy thành công.
-- =====================================================================
