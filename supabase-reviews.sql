-- Run once in Supabase: SQL Editor, New query, paste all of this, Run.
-- Anyone can send a review. Nobody can read, change or delete them from the website: you read them in Table Editor.
create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  stars smallint not null check (stars between 1 and 5),
  outfits text not null check (char_length(outfits) <= 30),
  face text not null check (char_length(face) <= 30),
  again text not null check (char_length(again) <= 30),
  loved text check (char_length(loved) <= 600),
  fix text check (char_length(fix) <= 600),
  name text check (char_length(name) <= 40)
);
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant insert (stars, outfits, face, again, loved, fix, name) on public.reviews to anon, authenticated;
drop policy if exists "anyone can send a review" on public.reviews;
create policy "anyone can send a review" on public.reviews for insert to anon, authenticated with check (true);

-- A brake on spam: at most 300 reviews a day.
create or replace function public.reviews_brake() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reviews where at > now() - interval '1 day') >= 300 then raise exception 'Too many reviews today'; end if;
  return new;
end $$;
revoke all on function public.reviews_brake() from public, anon, authenticated;
drop trigger if exists reviews_brake on public.reviews;
create trigger reviews_brake before insert on public.reviews for each row execute function public.reviews_brake();
