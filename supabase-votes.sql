-- "Help me choose": run once in Supabase (SQL Editor, paste, Run). Safe to run again.
-- Nobody can read these tables directly. Everything goes through the three functions below.
create table if not exists public.polls (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  looks jsonb not null check (jsonb_typeof(looks) = 'array' and jsonb_array_length(looks) between 2 and 3 and pg_column_size(looks) < 20000),
  created_at timestamptz not null default now()
);
create table if not exists public.votes (
  poll text not null references public.polls on delete cascade,
  voter uuid not null,
  choice smallint not null check (choice between 0 and 2),
  primary key (poll, voter)
);
alter table public.polls enable row level security;
alter table public.votes enable row level security;
revoke all on public.polls, public.votes from anon, authenticated;

-- Makes a link. Signed-in people only, 20 a day. Polls older than a week are cleared.
create or replace function public.make_poll(l jsonb) returns text language plpgsql security definer set search_path = '' as $$
declare made text;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  delete from public.polls where created_at < now() - interval '7 days';
  if (select count(*) from public.polls where owner = auth.uid() and created_at > now() - interval '1 day') >= 20 then raise exception 'daily limit'; end if;
  insert into public.polls (looks) values (l) returning id into made;
  return made;
end $$;

-- The looks and the count for each. Needs the full link; there is no way to list polls.
create or replace function public.see_poll(p text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('looks', q.looks, 'votes', (select jsonb_agg((select count(*) from public.votes v where v.poll = q.id and v.choice = n)) from generate_series(0, 2) n))
  from public.polls q where q.id = p and q.created_at > now() - interval '7 days' $$;

-- One vote for each browser; voting again changes it. At most 500 votes a poll.
create or replace function public.cast_vote(p text, v uuid, c int) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.polls q where q.id = p and q.created_at > now() - interval '7 days' and c >= 0 and c < jsonb_array_length(q.looks)) then return null; end if;
  if (select count(*) from public.votes x where x.poll = p) < 500 or exists (select 1 from public.votes x where x.poll = p and x.voter = v) then
    insert into public.votes (poll, voter, choice) values (p, v, c) on conflict (poll, voter) do update set choice = excluded.choice;
  end if;
  return public.see_poll(p);
end $$;
revoke all on function public.make_poll(jsonb), public.see_poll(text), public.cast_vote(text, uuid, int) from public, anon, authenticated;
grant execute on function public.make_poll(jsonb) to authenticated;
grant execute on function public.see_poll(text), public.cast_vote(text, uuid, int) to anon, authenticated;
notify pgrst, 'reload schema';
