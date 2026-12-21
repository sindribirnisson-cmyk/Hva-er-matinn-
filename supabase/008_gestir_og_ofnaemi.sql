-- Gestir og ofnæmi (desember 2026).
-- Keyrist í Supabase "SQL Editor" ÁÐUR en appið er tengt Supabase. Má keyra oftar en einu sinni.
-- Gestir eru vistaðir á deginum sjálfum (day_meta.guests), ofnæmi fjölskyldunnar á members.diet.

alter table day_meta add column if not exists guests jsonb not null default '[]'::jsonb;
alter table members add column if not exists diet jsonb not null default '[]'::jsonb;
alter table members add column if not exists diet_note text not null default '';
