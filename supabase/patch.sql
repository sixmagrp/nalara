-- =====================================================
-- NALARA Supabase RLS Recursion Fix & Role Update Guard
-- Paste this script into Supabase SQL Editor to apply
-- =====================================================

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

-- 2. Drop the recursively-defined policy on profiles
drop policy if exists "profiles_admin_all" on public.profiles;

-- 3. Re-create the profiles admin policy as separate UPDATE and DELETE policies (eliminates SELECT recursion)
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

-- 4. Update the questions admin policy to split operations (preventing SELECT recursion)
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

-- 5. Modify set_updated_at trigger function to guard role changes from non-admins
create or replace function public.set_updated_at()
returns trigger as $$
begin
  -- Prevent non-admins from updating their role to escalate privileges
  if old.role is distinct from new.role then
    if not public.is_admin(auth.uid()) then
      new.role = old.role;
    end if;
  end if;

  new.updated_at = now();
  return new;
end;
$$ language plpgsql security definer;
