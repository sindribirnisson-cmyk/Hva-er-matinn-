-- Afgangar og uppskriftir (desember 2026).
-- Keyrist í Supabase "SQL Editor" ÁÐUR en appið er tengt Supabase. Má keyra oftar en einu sinni.
-- day_meta.leftover: rétturinn þennan dag er afgangar frá deginum áður (fer ekki í innkaupalistann).

alter table day_meta add column if not exists leftover boolean not null default false;

-- ideas.recipe: eigin uppskrift réttar, sótt með hlekk eða límd inn sem texti.
-- { src, servings, ing: [línur], steps: [texti], items: [[nafn, magn, eining, flokkur, "f"?]] }
alter table ideas add column if not exists recipe jsonb;

-- day_meta.left_with: afgangar sem fylgja með réttinum þennan dag (rétturinn helst á matseðlinum).
alter table day_meta add column if not exists left_with text not null default '';
