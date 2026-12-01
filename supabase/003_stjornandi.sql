-- 003_stjornandi.sql: Stjórnandi heimilisins (t.d. mamma) sér og breytir öllum.
-- Má keyra oftar en einu sinni. Keyra í Supabase ÁÐUR en nýi kóðinn fer á netið.
-- Þarf ekki á meðan appið er í prufuham.
alter table public.members add column if not exists is_admin boolean not null default false;

-- Ef heimili á engan stjórnanda verður sá sem situr í sæti 0 stjórnandi.
update public.members m set is_admin = true
 where m.seat = 0 and m.kind <> 'child'
   and not exists (select 1 from public.members x where x.household_id = m.household_id and x.is_admin);

-- ATH: Þetta stýrir bara hvað appið SÝNIR. Að banna öðrum að breyta svörum annarra
-- í gagnagrunninum sjálfum (RLS) er næsta skref, gert þegar Supabase er tengt.

-- create_household vistar nú líka hver er stjórnandi.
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
  insert into members(id, household_id, name, initials, seat, kind, guardians, is_admin)
  select (m->>'id')::uuid, hid, m->>'name', m->>'initials', (m->>'seat')::int,
         coalesce(m->>'kind','person'),
         coalesce(array(select jsonb_array_elements_text(m->'guardians'))::uuid[], '{}'),
         coalesce((m->>'is_admin')::boolean, false)
  from jsonb_array_elements(p_members) m;
  return json_build_object('household_id', hid, 'invite_code', code);
end $$;
