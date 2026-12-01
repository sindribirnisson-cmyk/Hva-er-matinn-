-- 002_bord.sql: Lögun borðs og staða hvers sætis.
-- Má keyra oftar en einu sinni. Keyra í Supabase (SQL Editor) ÁÐUR en nýi kóðinn fer á netið.
-- Þarf ekki á meðan appið er í prufuham.

-- 1) Lögun borðsins (round, oval, rect, square) og litur (oak, birch, walnut, white, grey, black).
alter table public.households add column if not exists table_shape text not null default 'round';
do $$ begin
  alter table public.households add constraint households_table_shape_chk
    check (table_shape in ('round','oval','rect','square'));
exception when duplicate_object then null; end $$;

alter table public.households add column if not exists table_color text not null default 'oak';

-- 2) Hvar við borðið hver situr: tala frá 0 til 1, réttsælis frá efstu miðju.
alter table public.members add column if not exists seat_pos real;

-- 3) Vista borð og sæti í einu lagi. Bara meðlimir heimilisins mega.
--    (Gerir ráð fyrir fallinu is_member(uuid) úr schema.sql.)
drop function if exists public.save_table(uuid, text, jsonb);
create or replace function public.save_table(p_household uuid, p_shape text, p_color text, p_seats jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_member(p_household) then
    raise exception 'Ekki aðgangur';
  end if;
  update public.households set table_shape = p_shape, table_color = p_color where id = p_household;
  update public.members m
     set seat = (s->>'seat')::int,
         seat_pos = (s->>'seat_pos')::real
    from jsonb_array_elements(p_seats) s
   where m.id = (s->>'id')::uuid
     and m.household_id = p_household;
end;
$$;

revoke all on function public.save_table(uuid, text, text, jsonb) from public;
grant execute on function public.save_table(uuid, text, text, jsonb) to authenticated;
