-- 005_figurur.sql: Hver og einn býr til sína eigin fígúru.
-- Má keyra oftar en einu sinni. Keyra í Supabase ÁÐUR en nýi kóðinn fer á netið.
-- Þarf ekki á meðan appið er í prufuham.
alter table public.members add column if not exists avatar jsonb;
