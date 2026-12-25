-- Accounts for Signature Studio. In Supabase, open SQL Editor, paste all of
-- this and press Run. Running it again does no harm.

-- What people save: their signatures, and the keys to pictures they uploaded.
create table if not exists public.items (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('signature', 'picture')),
  id text not null check (char_length(id) between 1 and 80),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  rev integer not null default 1,
  made timestamptz not null default now(),
  changed timestamptz not null default now(),
  primary key (user_id, kind, id)
);

-- Counts versions, so a save never overwrites a change it has not seen, and
-- keeps one account from filling the database.
create or replace function public.items_before_save() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if pg_catalog.octet_length(new.data::text) > 120000 then
    raise exception 'too large' using errcode = 'PT413';
  end if;
  if tg_op = 'UPDATE' then
    new.user_id := old.user_id; new.kind := old.kind; new.id := old.id; new.made := old.made;
    new.rev := old.rev + 1;
  else
    new.rev := 1;
    if (select pg_catalog.count(*) from public.items i where i.user_id = new.user_id and i.kind = new.kind) >= (case new.kind when 'signature' then 50 else 200 end) then
      raise exception 'too many' using errcode = 'PT413';
    end if;
  end if;
  new.changed := pg_catalog.now();
  return new;
end $$;
drop trigger if exists items_before_save on public.items;
create trigger items_before_save before insert or update on public.items for each row execute function public.items_before_save();

-- Each person reaches their own rows and nobody else's.
alter table public.items enable row level security;
revoke all on public.items from anon, authenticated;
grant select, delete on public.items to authenticated;
grant insert (kind, id, data), update (data) on public.items to authenticated;
drop policy if exists "own items: read" on public.items;
drop policy if exists "own items: add" on public.items;
drop policy if exists "own items: change" on public.items;
drop policy if exists "own items: delete" on public.items;
create policy "own items: read" on public.items for select to authenticated using ((select auth.uid()) = user_id);
create policy "own items: add" on public.items for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own items: change" on public.items for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own items: delete" on public.items for delete to authenticated using ((select auth.uid()) = user_id);

-- Counts codes asked for and tried. Names arrive scrambled, so no email or
-- network address is stored. Kept out of the public schema, and only the
-- site's server may use it.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table if not exists private.turns (name text primary key, used integer not null, until timestamptz not null);
create index if not exists turns_until on private.turns (until);

create or replace function public.take_turn(p_name text, p_most integer, p_seconds integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_used integer;
begin
  delete from private.turns where until < pg_catalog.now() and name <> p_name;
  insert into private.turns as t (name, used, until)
  values (p_name, 1, pg_catalog.now() + pg_catalog.make_interval(secs => p_seconds))
  on conflict (name) do update set
    used = case when t.until < pg_catalog.now() then 1 else t.used + 1 end,
    until = case when t.until < pg_catalog.now() then excluded.until else t.until end
  returning t.used into v_used;
  return v_used <= p_most;
end $$;
create or replace function public.forget_turns(p_name text) returns void
language sql security definer set search_path = '' as $$ delete from private.turns where name = p_name $$;
revoke all on function public.take_turn(text, integer, integer), public.forget_turns(text) from public, anon, authenticated;
grant execute on function public.take_turn(text, integer, integer), public.forget_turns(text) to service_role;
