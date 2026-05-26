-- ============================================================
-- NALARA — Supabase Schema Fix
-- Jalankan seluruh file ini di Supabase SQL Editor
-- Aman dijalankan berulang kali (idempotent)
-- ============================================================

begin;

-- ============================================================
-- STEP 1 — Pisahkan trigger function untuk profiles vs questions
-- Bug: set_updated_at() referencing old.role yang tidak ada di 'questions'
-- ============================================================

-- Trigger khusus untuk tabel profiles (ada role protection)
create or replace function public.set_profile_updated_at()
returns trigger as $$
declare
  requesting_user_id uuid;
begin
  -- Cara yang benar untuk dapat user ID di dalam trigger:
  -- Baca langsung dari JWT claims yang di-set PostgREST
  begin
    requesting_user_id := (
      current_setting('request.jwt.claims', true)::jsonb ->> 'sub'
    )::uuid;
  exception when others then
    requesting_user_id := null;
  end;

  -- Proteksi perubahan role: hanya admin yang boleh ubah role
  if old.role is distinct from new.role then
    if requesting_user_id is null or not exists (
      select 1 from public.profiles
      where id = requesting_user_id and role = 'admin'
    ) then
      new.role := old.role;  -- Kembalikan ke nilai lama
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$ language plpgsql security definer;

-- Trigger generik untuk tabel lain (TANPA role check)
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at := now();
  return new;
end;
$$ language plpgsql;

-- Pasang ulang trigger di profiles dengan function yang benar
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_profile_updated_at();

-- Pasang ulang trigger di questions dengan function generik
drop trigger if exists trg_questions_updated_at on public.questions;
create trigger trg_questions_updated_at
  before update on public.questions
  for each row execute function public.set_updated_at();


-- ============================================================
-- STEP 2 — Definisikan is_admin() SEBELUM semua policy
-- SECURITY DEFINER: function berjalan sebagai superuser,
-- sehingga query ke public.profiles di dalamnya bypass RLS
-- → tidak ada infinite recursion
-- ============================================================

create or replace function public.is_admin(user_id uuid)
returns boolean as $$
begin
  if user_id is null then
    return false;
  end if;

  return exists (
    select 1 from public.profiles
    where id = user_id and role = 'admin'
  );
end;
$$ language plpgsql security definer stable;

-- Beri explicit grant agar role 'authenticated' bisa memanggil fungsi ini
grant execute on function public.is_admin(uuid) to authenticated;


-- ============================================================
-- STEP 3 — Bersihkan SEMUA policy lama di profiles
-- Lebih aman mulai dari nol daripada patch satu-satu
-- ============================================================

drop policy if exists "profiles_select_authenticated"  on public.profiles;
drop policy if exists "profiles_insert_own"            on public.profiles;
drop policy if exists "profiles_update_own"            on public.profiles;
drop policy if exists "profiles_admin_all"             on public.profiles;
drop policy if exists "profiles_admin_select"          on public.profiles;
drop policy if exists "profiles_admin_update"          on public.profiles;
drop policy if exists "profiles_admin_delete"          on public.profiles;


-- ============================================================
-- STEP 4 — Buat ulang policy profiles yang benar
-- ============================================================

-- SELECT: semua user authenticated boleh baca semua profil publik
-- (dibutuhkan untuk leaderboard, study feed, duel)
-- Catatan: ini sudah aman karena data sensitif tidak ada di profiles
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

-- INSERT: user hanya boleh insert profil miliknya sendiri
-- (sebagai fallback jika trigger handle_new_user gagal)
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- UPDATE (self): user hanya boleh update profil dirinya sendiri
-- Proteksi role change ditangani oleh trigger set_profile_updated_at()
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- UPDATE (admin): admin boleh update profil siapapun
-- (terpisah dari profiles_update_own, PostgreSQL pakai OR logic)
create policy "profiles_admin_update"
  on public.profiles for update
  to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- DELETE: hanya admin yang boleh hapus profil
create policy "profiles_admin_delete"
  on public.profiles for delete
  to authenticated
  using (public.is_admin(auth.uid()));


-- ============================================================
-- STEP 5 — Bersihkan dan buat ulang policy questions
-- ============================================================

drop policy if exists "questions_select_active"  on public.questions;
drop policy if exists "questions_admin_all"       on public.questions;
drop policy if exists "questions_admin_select"    on public.questions;
drop policy if exists "questions_admin_insert"    on public.questions;
drop policy if exists "questions_admin_update"    on public.questions;
drop policy if exists "questions_admin_delete"    on public.questions;

-- SELECT: semua user authenticated boleh baca soal aktif
create policy "questions_select_active"
  on public.questions for select
  to authenticated
  using (active = true);

-- Admin: full access ke semua soal (termasuk inactive)
create policy "questions_admin_select"
  on public.questions for select
  to authenticated
  using (public.is_admin(auth.uid()));

create policy "questions_admin_insert"
  on public.questions for insert
  to authenticated
  with check (public.is_admin(auth.uid()));

create policy "questions_admin_update"
  on public.questions for update
  to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

create policy "questions_admin_delete"
  on public.questions for delete
  to authenticated
  using (public.is_admin(auth.uid()));


-- ============================================================
-- STEP 6 — Verifikasi: pastikan RLS aktif
-- ============================================================

alter table public.profiles  enable row level security;
alter table public.questions enable row level security;


-- ============================================================
-- STEP 7 — Perbaiki handle_new_user() agar lebih robust
-- Tambahkan ON CONFLICT agar tidak error jika profil sudah ada
-- ============================================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name, photo_url)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(new.email, '@', 1)
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;  -- Aman jika dipanggil lebih dari sekali
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ============================================================
-- STEP 8 — Perbaiki leaderboard view
-- Tambahkan SECURITY INVOKER agar view tetap tunduk pada RLS
-- ============================================================

drop view if exists public.leaderboard;

create or replace view public.leaderboard
  with (security_invoker = true)
as
select
  id,
  display_name    as name,
  photo_url       as avatar_url,
  total_points    as points,
  current_level,
  streak_count    as streak,
  domain_proficiency,
  card_config,
  is_public_card
from public.profiles
where is_public_card = true
order by total_points desc;

grant select on public.leaderboard to authenticated, anon;


-- ============================================================
-- STEP 9 — Test query: jalankan setelah commit
-- Ganti UUID dengan user ID kamu
-- ============================================================
-- set local role authenticated;
-- set local "request.jwt.claims" = '{"sub":"<YOUR_USER_ID>","role":"authenticated"}';
-- select id, email, display_name, role from public.profiles
--   where id = '<YOUR_USER_ID>';


commit;


-- ============================================================
-- VERIFIKASI (jalankan setelah block di atas berhasil):
-- ============================================================

-- Cek semua policy yang aktif di profiles:
select schemaname, tablename, policyname, cmd, qual
from pg_policies
where tablename in ('profiles', 'questions')
order by tablename, cmd;

-- Cek trigger yang aktif:
select trigger_name, event_manipulation, event_object_table, action_statement
from information_schema.triggers
where trigger_schema = 'public'
order by event_object_table;

-- Test is_admin() tidak infinite recursion:
select public.is_admin('00000000-0000-0000-0000-000000000000'::uuid);
-- Harus return: false (bukan error)
