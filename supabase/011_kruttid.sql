-- 011_kruttid.sql: Krúttið á forsíðunni (desember 2026): bitar eftir matinn og fataskápur.
-- Má keyra oftar en einu sinni. Keyra í Supabase ÁÐUR en appið er tengt.
-- Þarf ekki á meðan appið er í prufuham.

-- 1) day_meta.fed: hverjir hafa gefið krúttinu bita þetta kvöld, { member_id: 1 }
alter table public.day_meta add column if not exists fed jsonb;

-- 2) households.wear: { on: valinn hlutur, n: kvöld saman frá upphafi, upto: síðasti dagur sem var talinn }
alter table public.households add column if not exists wear jsonb;

create or replace function public.set_wear(p_household uuid, p_wear jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_member(p_household) then
    raise exception 'Ekki aðgangur';
  end if;
  update public.households set wear = p_wear where id = p_household;
end;
$$;

revoke all on function public.set_wear(uuid, jsonb) from public;
grant execute on function public.set_wear(uuid, jsonb) to authenticated;
