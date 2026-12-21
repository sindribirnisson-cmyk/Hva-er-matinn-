-- Afgangar og uppskriftir (desember 2026).
-- Keyrist í Supabase "SQL Editor" ÁÐUR en appið er tengt Supabase. Má keyra oftar en einu sinni.
-- day_meta.leftover: rétturinn þennan dag er afgangar frá deginum áður (fer ekki í innkaupalistann).

alter table day_meta add column if not exists leftover boolean not null default false;
