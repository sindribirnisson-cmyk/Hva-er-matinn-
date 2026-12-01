-- 004_aminningar_og_rettir.sql: Áminningar ("Hverja vantar?") og myndir á eigin réttum.
-- Má keyra oftar en einu sinni. Keyra í Supabase ÁÐUR en nýi kóðinn fer á netið.
-- Þarf ekki á meðan appið er í prufuham.

-- 1) Mynd á rétti: emoji eða lítil ljósmynd (geymd sem texti, ~20 KB).
alter table public.ideas add column if not exists emoji text;
alter table public.ideas add column if not exists photo text;

-- 2) Áminningar. Stjórnandinn ýtir á manneskju og þá kemur lína hér.
--    Seinna sendir Supabase-fall (Edge Function) alvöru tilkynningu í símann þegar lína bætist við.
create table if not exists public.nudges (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households on delete cascade,
  member_id uuid not null references public.members on delete cascade,
  from_id uuid references public.members,
  date date not null,
  created_at timestamptz not null default now(),
  seen boolean not null default false
);
create index if not exists nudges_hh_date on public.nudges(household_id, date);

alter table public.nudges enable row level security;
do $$ begin
  create policy fam on public.nudges for all using (public.is_member(household_id)) with check (public.is_member(household_id));
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.nudges;
exception when duplicate_object then null; end $$;
