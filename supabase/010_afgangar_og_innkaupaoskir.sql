-- Afgangar í smáatriðum og innkaupaóskir (desember 2026).
-- Keyrist í Supabase "SQL Editor" ÁÐUR en appið er tengt Supabase. Má keyra oftar en einu sinni.

-- day_meta.left_info: afgangar sem eru borðaðir þennan dag.
-- { dish, from: dagurinn sem var eldað, use: "dinner" | "with" | "lunch", n: skammtar (0 = nóg fyrir alla), who: [member_id], moved: { name, to } }
alter table day_meta add column if not exists left_info jsonb;

-- members.shop: "direct" = bætir beint á innkaupalistann, "ask" (eða tómt) = sendir stjórnandanum ósk.
-- ATH: innkaupalistinn og óskirnar sjálfar eru enn bara geymd á tækinu. Þau þurfa eigin töflu áður en appið
-- er tengt, og þá þarf RLS-regla líka að passa að bara stjórnandinn geti breytt members.shop.
alter table members add column if not exists shop text check (shop in ('direct', 'ask'));
