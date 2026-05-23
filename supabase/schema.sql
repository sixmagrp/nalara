-- =====================================================
-- NALARA Supabase Schema
-- Migration from Firebase Firestore + Clerk metadata
-- =====================================================

-- =====================================================
-- 1. PROFILES TABLE
-- Replaces both Firestore "users" collection AND Clerk unsafeMetadata
-- =====================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  display_name text,
  photo_url text,
  role text not null default 'scholar', -- 'admin' | 'scholar' | 'user'

  -- Gamification stats
  gems integer not null default 0,
  streak_count integer not null default 0,
  daily_questions_done integer not null default 0,
  total_questions_done integer not null default 0,
  total_points integer not null default 0,
  accuracy numeric not null default 0,
  current_level integer not null default 1,
  mastery numeric not null default 0,
  learning_path_progress numeric not null default 0,

  -- Complex data stored as JSON
  domain_proficiency jsonb not null default '{}'::jsonb,
  inventory jsonb not null default '{"streakFreezes": 0, "unlockedThemes": ["default"]}'::jsonb,
  earned_secret_badges jsonb not null default '[]'::jsonb,
  card_config jsonb not null default '{"themeId": "default", "badgeIds": []}'::jsonb,
  is_public_card boolean not null default true,
  completed_lessons jsonb not null default '{}'::jsonb,
  preferences jsonb not null default '{}'::jsonb,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-update updated_at on every change
create or replace function public.set_updated_at()
returns trigger as $$
begin
  -- Prevent non-admins from changing their role
  if old.role is distinct from new.role then
    if not public.is_admin(auth.uid()) then
      new.role = old.role;
    end if;
  end if;

  new.updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- =====================================================
-- 2. AUTO-CREATE PROFILE ON SIGNUP
-- =====================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name, photo_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================
-- 3. QUESTIONS TABLE
-- Replaces Firestore "questions" collection
-- =====================================================
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  question text not null,
  opt_a text not null,
  opt_b text not null,
  opt_c text not null,
  opt_d text,
  opt_e text,
  correct text not null check (correct in ('A', 'B', 'C', 'D', 'E')),
  exp1 text,
  exp2 text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_questions_updated_at on public.questions;
create trigger trg_questions_updated_at
  before update on public.questions
  for each row execute function public.set_updated_at();

create index if not exists idx_questions_topic on public.questions(topic);
create index if not exists idx_questions_difficulty on public.questions(difficulty);
create index if not exists idx_questions_active on public.questions(active);

-- =====================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.questions enable row level security;

-- ----- PROFILES policies -----

-- Anyone authenticated can read profiles (needed for leaderboard, public cards)
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

-- Users can insert their own profile (fallback if trigger fails)
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- Users can update only their own profile (except role)
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 1. Create helper function with SECURITY DEFINER to bypass RLS recursion
create or replace function public.is_admin(user_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where id = user_id and role = 'admin'
  );
end;
$$ language plpgsql security definer;

-- Admins can update any profile (including role changes)
drop policy if exists "profiles_admin_all" on public.profiles;
drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update"
  on public.profiles for update
  to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

drop policy if exists "profiles_admin_delete" on public.profiles;
create policy "profiles_admin_delete"
  on public.profiles for delete
  to authenticated
  using (public.is_admin(auth.uid()));

-- ----- QUESTIONS policies -----

-- Anyone authenticated can read active questions
drop policy if exists "questions_select_active" on public.questions;
create policy "questions_select_active"
  on public.questions for select
  to authenticated
  using (active = true);

-- Admins can read & write all questions (including inactive)
drop policy if exists "questions_admin_all" on public.questions;

drop policy if exists "questions_admin_select" on public.questions;
create policy "questions_admin_select"
  on public.questions for select
  to authenticated
  using (public.is_admin(auth.uid()));

drop policy if exists "questions_admin_insert" on public.questions;
create policy "questions_admin_insert"
  on public.questions for insert
  to authenticated
  with check (public.is_admin(auth.uid()));

drop policy if exists "questions_admin_update" on public.questions;
create policy "questions_admin_update"
  on public.questions for update
  to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

drop policy if exists "questions_admin_delete" on public.questions;
create policy "questions_admin_delete"
  on public.questions for delete
  to authenticated
  using (public.is_admin(auth.uid()));

-- =====================================================
-- 5. HELPER VIEW: leaderboard
-- =====================================================
create or replace view public.leaderboard as
select
  id,
  display_name as name,
  photo_url as avatar_url,
  total_points as points,
  current_level,
  streak_count as streak,
  domain_proficiency,
  card_config,
  is_public_card
from public.profiles
where is_public_card = true
order by total_points desc;

grant select on public.leaderboard to authenticated, anon;
