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

-- The contact list: people who agreed to be written to, with the details in
-- their signature. To read it, open Table Editor, choose the schema "private"
-- and the table "contacts". Write only to people with a `confirmed` time: they
-- showed that the address is theirs. `agreed_to` holds the words they said yes
-- to. Never put a photo in here: people are told that it is not kept.
create table if not exists private.contacts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) between 6 and 254 and email = pg_catalog.lower(email)),
  name text not null default '', role text not null default '', company text not null default '',
  phone text not null default '', website text not null default '', address text not null default '',
  work text not null default '', design text not null default '',
  details jsonb not null default '{}' check (jsonb_typeof(details) = 'object'),
  source text not null check (source in ('studio', 'custom')),
  agreed_to text not null, agreed timestamptz not null default now(),
  confirmed timestamptz,
  -- New details for someone who is already here, until they confirm again.
  waiting jsonb,
  made timestamptz not null default now(), changed timestamptz not null default now()
);
create index if not exists contacts_made on private.contacts (made desc);
alter table private.contacts enable row level security;
revoke all on private.contacts from public, anon, authenticated;

-- Adds someone, or fills in what is new about them. Someone who confirmed
-- before is not changed by a form that anyone could fill in with their
-- address: the new details wait until they confirm again.
create or replace function public.save_contact(p_email text, p_data jsonb, p_source text, p_agreed_to text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if pg_catalog.octet_length(p_data::text) > 20000 then
    raise exception 'too large' using errcode = 'PT413';
  end if;
  insert into private.contacts as c (email, name, role, company, phone, website, address, work, design, details, source, agreed_to)
  values (p_email, coalesce(p_data->>'name', ''), coalesce(p_data->>'role', ''), coalesce(p_data->>'company', ''), coalesce(p_data->>'phone', ''),
    coalesce(p_data->>'website', ''), coalesce(p_data->>'address', ''), coalesce(p_data->>'work', ''), coalesce(p_data->>'design', ''),
    coalesce(p_data->'details', '{}'::jsonb), p_source, p_agreed_to)
  on conflict (email) do update set waiting = p_data || pg_catalog.jsonb_build_object('agreed_to', p_agreed_to, 'agreed', pg_catalog.now())
  returning c.id into v_id;
  return v_id;
end $$;

-- What the link in the email does. The id is only ever sent to the address itself.
create or replace function public.confirm_contact(p_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update private.contacts c set
    name = coalesce(nullif(c.waiting->>'name', ''), c.name), role = coalesce(nullif(c.waiting->>'role', ''), c.role),
    company = coalesce(nullif(c.waiting->>'company', ''), c.company), phone = coalesce(nullif(c.waiting->>'phone', ''), c.phone),
    website = coalesce(nullif(c.waiting->>'website', ''), c.website), address = coalesce(nullif(c.waiting->>'address', ''), c.address),
    work = coalesce(nullif(c.waiting->>'work', ''), c.work), design = coalesce(nullif(c.waiting->>'design', ''), c.design),
    details = c.details || coalesce(c.waiting->'details', '{}'::jsonb),
    agreed_to = coalesce(c.waiting->>'agreed_to', c.agreed_to), agreed = coalesce((c.waiting->>'agreed')::timestamptz, c.agreed),
    waiting = null, confirmed = coalesce(c.confirmed, pg_catalog.now()), changed = pg_catalog.now()
  where c.id = p_id;
  return found;
end $$;
-- Leaving deletes everything held about the person.
create or replace function public.leave_contacts(p_id uuid) returns void
language sql security definer set search_path = '' as $$ delete from private.contacts where id = p_id $$;
-- What nobody confirmed within 30 days is dropped. Called when someone joins.
create or replace function public.tidy_contacts() returns void
language sql security definer set search_path = '' as $$
  delete from private.contacts where confirmed is null and made < pg_catalog.now() - interval '30 days';
  update private.contacts set waiting = null where (waiting->>'agreed')::timestamptz < pg_catalog.now() - interval '30 days';
$$;
revoke all on function public.save_contact(text, jsonb, text, text), public.confirm_contact(uuid), public.leave_contacts(uuid), public.tidy_contacts() from public, anon, authenticated;
grant execute on function public.save_contact(text, jsonb, text, text), public.confirm_contact(uuid), public.leave_contacts(uuid), public.tidy_contacts() to service_role;

-- Personal pages: a signature shown at the site's own address, such as
-- /maya. A page is only there while its owner has it switched on. To take one
-- down yourself, open Table Editor, schema "private", table "pages", and tick
-- `blocked`: its owner cannot bring it back.
create table if not exists private.pages (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  live boolean not null default true,
  -- Whether search engines may list it.
  find boolean not null default false,
  blocked boolean not null default false,
  made timestamptz not null default now(), changed timestamptz not null default now()
);
-- Someone who changes their address keeps the old ones, so a QR code that was
-- already printed still leads to them and never to somebody else.
create table if not exists private.page_names (
  name text primary key check (name ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(name) between 3 and 30),
  user_id uuid not null references private.pages (user_id) on delete cascade,
  main boolean not null default true,
  made timestamptz not null default now()
);
create index if not exists page_names_user on private.page_names (user_id);
alter table private.pages enable row level security;
alter table private.page_names enable row level security;
revoke all on private.pages, private.page_names from public, anon, authenticated;

-- Puts one's own page up, or changes it. Says 'saved', 'taken', 'many' or 'blocked'.
create or replace function public.save_page(p_name text, p_data jsonb, p_find boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_owner uuid;
begin
  if v_user is null then raise exception 'no user' using errcode = '42501'; end if;
  if pg_catalog.octet_length(p_data::text) > 60000 then raise exception 'too large' using errcode = 'PT413'; end if;
  -- One change at a time for each person.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text, 0));
  if exists (select 1 from private.pages p where p.user_id = v_user and p.blocked) then return 'blocked'; end if;
  select n.user_id into v_owner from private.page_names n where n.name = p_name;
  if v_owner is not null and v_owner <> v_user then return 'taken'; end if;
  if v_owner is null and (select pg_catalog.count(*) from private.page_names n where n.user_id = v_user) >= 3 then return 'many'; end if;
  insert into private.pages as p (user_id, data, find) values (v_user, p_data, p_find)
  on conflict (user_id) do update set data = excluded.data, find = excluded.find, live = true, changed = pg_catalog.now();
  if v_owner is null then
    insert into private.page_names (name, user_id) values (p_name, v_user) on conflict (name) do nothing;
    -- Somebody else took it this very moment: undo everything above.
    if not found then raise exception 'taken' using errcode = '23505'; end if;
  end if;
  update private.page_names set main = (name = p_name) where user_id = v_user;
  return 'saved';
end $$;
create or replace function public.my_page() returns jsonb
language sql stable security definer set search_path = '' as $$
  select pg_catalog.jsonb_build_object('name', n.name, 'data', p.data, 'find', p.find, 'live', p.live, 'blocked', p.blocked)
  from private.pages p join private.page_names n on n.user_id = p.user_id and n.main where p.user_id = auth.uid()
$$;
-- Takes one's own page down and forgets what it said. The address stays theirs.
create or replace function public.close_page() returns void
language sql security definer set search_path = '' as $$
  update private.pages set live = false, data = '{}'::jsonb, changed = pg_catalog.now() where user_id = auth.uid()
$$;
create or replace function public.page_name_free(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from private.page_names n where n.name = p_name and n.user_id is distinct from auth.uid())
$$;
-- What a page shows, and its address today. Only the site's server may use it.
create or replace function public.open_page(p_name text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select pg_catalog.jsonb_build_object('name', m.name, 'data', p.data, 'find', p.find)
  from private.page_names n join private.pages p on p.user_id = n.user_id
    join private.page_names m on m.user_id = n.user_id and m.main
  where n.name = p_name and p.live and not p.blocked
$$;
revoke all on function public.save_page(text, jsonb, boolean), public.my_page(), public.close_page(), public.page_name_free(text), public.open_page(text) from public, anon, authenticated;
grant execute on function public.save_page(text, jsonb, boolean), public.my_page(), public.close_page(), public.page_name_free(text) to authenticated;
grant execute on function public.open_page(text) to service_role;
