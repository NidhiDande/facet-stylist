-- Run once in Supabase: SQL Editor, paste, Run. Each person can only see and change their own row.
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  data jsonb not null check (pg_column_size(data) < 200000),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "own profile" on public.profiles for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- One line for each AI picture, so the daily limit holds. Nobody can edit or remove their own lines.
create table if not exists public.tryons (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  at timestamptz not null default now()
);
alter table public.tryons enable row level security;
create policy "see own" on public.tryons for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own" on public.tryons for insert to authenticated with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.profiles to authenticated;
revoke all on public.tryons from anon, authenticated;
grant select, insert (user_id) on public.tryons to authenticated;

-- "Delete my account" removes the person and everything above.
create or replace function public.delete_me() returns void language sql security definer set search_path = '' as
  $$ delete from auth.users where id = auth.uid() $$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
