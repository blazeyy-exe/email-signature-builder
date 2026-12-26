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

-- Click counts. A counted link leads through the site, which adds one to the
-- day's number and sends the reader on. Only totals are kept: nothing about
-- who clicked. Both tables are out of reach except through the functions below.
create table if not exists private.links (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{10,24}$'),
  user_id uuid not null references auth.users (id) on delete cascade,
  url text not null check (url ~* '^https?://' and char_length(url) <= 2000),
  made timestamptz not null default now()
);
create index if not exists links_user on private.links (user_id);
create table if not exists private.clicks (
  link_id text not null references private.links (id) on delete cascade,
  day date not null,
  n integer not null default 0,
  primary key (link_id, day)
);
revoke all on private.links, private.clicks from public, anon, authenticated;

-- Adds a link, or changes where one's own link leads. False when it belongs to someone else.
create or replace function public.save_link(p_id text, p_url text, p_new boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'no user' using errcode = '42501'; end if;
  if p_new then
    if (select pg_catalog.count(*) from private.links l where l.user_id = v_user) >= 200 then
      raise exception 'too many' using errcode = 'PT413';
    end if;
    insert into private.links (id, user_id, url) values (p_id, v_user, p_url);
    return true;
  end if;
  update private.links set url = p_url where id = p_id and user_id = v_user;
  return found;
end $$;
create or replace function public.my_links() returns table (id text, url text, total bigint, week bigint)
language sql stable security definer set search_path = '' as $$
  select l.id, l.url, coalesce(pg_catalog.sum(c.n), 0)::bigint,
    coalesce(pg_catalog.sum(c.n) filter (where c.day > (pg_catalog.now() at time zone 'utc')::date - 7), 0)::bigint
  from private.links l left join private.clicks c on c.link_id = l.id
  where l.user_id = auth.uid() group by l.id, l.url
$$;
-- Where a link leads, counting the click if asked to. Only the site's server may use it.
create or replace function public.open_link(p_id text, p_count boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare v_url text;
begin
  select l.url into v_url from private.links l where l.id = p_id;
  if v_url is not null and p_count then
    insert into private.clicks as c (link_id, day, n) values (p_id, (pg_catalog.now() at time zone 'utc')::date, 1)
    on conflict (link_id, day) do update set n = c.n + 1;
  end if;
  return v_url;
end $$;
revoke all on function public.save_link(text, text, boolean), public.my_links(), public.open_link(text, boolean) from public, anon, authenticated;
grant execute on function public.save_link(text, text, boolean), public.my_links() to authenticated;
grant execute on function public.open_link(text, boolean) to service_role;

-- Requests for custom signatures. To read them, open Table Editor, choose the
-- schema "private" and the table "requests". `status` and `note` are yours to
-- fill in. Only the site's server may add one.
create table if not exists private.requests (
  id uuid primary key,
  ref text not null,
  made timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'quoted', 'paid', 'preview', 'delivered', 'closed')),
  note text not null default '',
  data jsonb not null check (jsonb_typeof(data) = 'object')
);
create index if not exists requests_made on private.requests (made desc);
alter table private.requests enable row level security;
revoke all on private.requests from public, anon, authenticated;
create or replace function public.save_request(p_id uuid, p_ref text, p_data jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if pg_catalog.octet_length(p_data::text) > 20000 then
    raise exception 'too large' using errcode = 'PT413';
  end if;
  insert into private.requests as r (id, ref, data) values (p_id, p_ref, p_data)
  on conflict (id) do update set data = excluded.data where r.status = 'new';
end $$;
revoke all on function public.save_request(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.save_request(uuid, text, jsonb) to service_role;
