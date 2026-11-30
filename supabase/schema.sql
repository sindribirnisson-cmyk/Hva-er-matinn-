-- Kvöldmatur: gagnagrunnur fyrir Supabase
-- Keyrðu þetta allt í einu í Supabase → SQL Editor → New query → Run.

-- ---------- Töflur ----------
create table if not exists households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text unique not null,
  created_at timestamptz not null default now()
);

-- Hvaða innskráðu notendur (tæki) tilheyra hvaða heimili
create table if not exists household_users (
  household_id uuid not null references households on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (household_id, user_id)
);

-- Fólkið við borðið. seat = sætaröð réttsælis frá toppi. kind 'child' = lítill stóll milli forráðamanna.
create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households on delete cascade,
  name text not null,
  initials text not null,
  seat int not null,
  kind text not null default 'person' check (kind in ('person','child')),
  guardians uuid[] not null default '{}',
  archived boolean not null default false
);

-- Skráning á tilteknum degi. status null = hefur ekki svarað (tekið til baka).
create table if not exists entries (
  household_id uuid not null references households on delete cascade,
  member_id uuid not null references members on delete cascade,
  date date not null,
  status text check (status in ('in','late','out')),
  late_time text not null default '',
  note text not null default '',
  updated_at timestamptz not null default now(),
  primary key (member_id, date)
);

-- Föst vika (áminning við nafnið, skráir engan sjálfkrafa)
create table if not exists routines (
  household_id uuid not null references households on delete cascade,
  member_id uuid not null references members on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  status text check (status in ('in','late','out')),
  late_time text not null default '',
  note text not null default '',
  primary key (member_id, weekday)
);

-- Hvað er í matinn og klukkan hvað
create table if not exists day_meta (
  household_id uuid not null references households on delete cascade,
  date date not null,
  menu text not null default '',
  dinner_time text not null default '',
  primary key (household_id, date)
);

-- Óskalisti
create table if not exists ideas (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households on delete cascade,
  name text not null,
  slug text not null,
  last_cooked date,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  unique (household_id, slug)
);

-- Hjörtu. Gilda bara fyrir daginn (date), svo þau núllast sjálfkrafa á miðnætti.
create table if not exists idea_wishes (
  household_id uuid not null references households on delete cascade,
  idea_id uuid not null references ideas on delete cascade,
  member_id uuid not null references members on delete cascade,
  date date not null,
  active boolean not null default true,
  primary key (idea_id, member_id, date)
);

-- ---------- Aðgangsstýring (Row Level Security) ----------
create or replace function is_member(hid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from household_users where household_id = hid and user_id = auth.uid());
$$;

alter table households      enable row level security;
alter table household_users enable row level security;
alter table members         enable row level security;
alter table entries         enable row level security;
alter table routines        enable row level security;
alter table day_meta        enable row level security;
alter table ideas           enable row level security;
alter table idea_wishes     enable row level security;

drop policy if exists hh_read on households;
create policy hh_read on households for select using (is_member(id));

drop policy if exists hu_read on household_users;
create policy hu_read on household_users for select using (user_id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['members','entries','routines','day_meta','ideas','idea_wishes'] loop
    execute format('drop policy if exists fam on %I', t);
    execute format('create policy fam on %I for all using (is_member(household_id)) with check (is_member(household_id))', t);
  end loop;
end $$;

-- ---------- Stofna heimili / ganga í heimili ----------
create or replace function create_household(p_name text, p_members jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare hid uuid; code text;
begin
  if auth.uid() is null then raise exception 'Ekki innskráð/ur'; end if;
  loop
    code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from households where invite_code = code);
  end loop;
  insert into households(name, invite_code) values (p_name, code) returning id into hid;
  insert into household_users(household_id, user_id) values (hid, auth.uid());
  insert into members(id, household_id, name, initials, seat, kind, guardians)
  select (m->>'id')::uuid, hid, m->>'name', m->>'initials', (m->>'seat')::int,
         coalesce(m->>'kind','person'),
         coalesce(array(select jsonb_array_elements_text(m->'guardians'))::uuid[], '{}')
  from jsonb_array_elements(p_members) m;
  return json_build_object('household_id', hid, 'invite_code', code);
end $$;

create or replace function join_household(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare hid uuid;
begin
  if auth.uid() is null then raise exception 'Ekki innskráð/ur'; end if;
  select id into hid from households where invite_code = upper(trim(p_code));
  if hid is null then raise exception 'Kóðinn fannst ekki'; end if;
  insert into household_users(household_id, user_id) values (hid, auth.uid()) on conflict do nothing;
  return hid;
end $$;

-- ---------- Rauntímauppfærslur ----------
alter publication supabase_realtime add table members, entries, routines, day_meta, ideas, idea_wishes;
