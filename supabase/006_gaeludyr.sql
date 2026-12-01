-- 006_gaeludyr.sql: Gæludýr fjölskyldunnar (nafn, tegund og útlit).
-- Má keyra oftar en einu sinni. Keyra í Supabase ÁÐUR en nýi kóðinn fer á netið.
-- Þarf ekki á meðan appið er í prufuham.
create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households on delete cascade,
  name text not null,
  kind text not null default 'dog',
  color text,
  pattern text,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.pets enable row level security;
do $$ begin
  create policy fam on public.pets for all using (public.is_member(household_id)) with check (public.is_member(household_id));
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.pets;
exception when duplicate_object then null; end $$;
