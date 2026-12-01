-- 007_tegundir_og_lukkufigura.sql: Tegund og feldur gæludýra, og lukkufígúra heimilisins.
-- Má keyra oftar en einu sinni. Keyra í Supabase ÁÐUR en nýi kóðinn fer á netið.
-- Þarf ekki á meðan appið er í prufuham.

-- 1) Gæludýr: tegund (t.d. husky, persi) og feldur (snögghærð, loðin, ofurloðin)
alter table public.pets add column if not exists breed text;
alter table public.pets add column if not exists fur text;

-- 2) Lukkufígúra heimilisins (nafn og útlit), fyrir fjölskyldur án gæludýrs
alter table public.households add column if not exists mascot jsonb;

create or replace function public.set_mascot(p_household uuid, p_mascot jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_member(p_household) then
    raise exception 'Ekki aðgangur';
  end if;
  update public.households set mascot = p_mascot where id = p_household;
end;
$$;

revoke all on function public.set_mascot(uuid, jsonb) from public;
grant execute on function public.set_mascot(uuid, jsonb) to authenticated;
