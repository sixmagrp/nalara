-- ============================================================
-- NALARA — Question Attempts Migration
-- Jalankan file ini di Supabase SQL Editor
-- ============================================================

begin;

create table if not exists public.question_attempts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references public.profiles(id) on delete cascade not null,
  question_id  text not null,             -- question identification string
  topic        text not null,
  difficulty   text not null,
  is_correct   boolean not null,
  time_taken_ms int4,
  mode         text default 'practice',   -- 'practice' | 'duel' | 'tryout'
  created_at   timestamptz default now()
);

-- Enable RLS
alter table public.question_attempts enable row level security;

-- Drop existing policies if they exist to allow clean replay
drop policy if exists "attempts_own_select" on public.question_attempts;
drop policy if exists "attempts_own_insert" on public.question_attempts;

-- RLS Policies
create policy "attempts_own_select" on public.question_attempts
  for select to authenticated using (auth.uid() = user_id);

create policy "attempts_own_insert" on public.question_attempts
  for insert to authenticated with check (auth.uid() = user_id);

-- Indexes for performance
create index if not exists idx_attempts_user_topic on public.question_attempts(user_id, topic);
create index if not exists idx_attempts_user_created on public.question_attempts(user_id, created_at desc);

commit;
