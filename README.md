# Kvöldmatur 🍽️

Hver er í mat í kvöld? Fjölskylduapp (PWA) með skráningu, hringborði, óskalista og fastri viku.

Appið virkar strax í **prufuham** (gögn bara í einum vafra). Til að öll fjölskyldan sjái sömu stöðu þarf að tengja **Supabase** og setja appið á netið með **GitHub Pages**. Hvort tveggja er ókeypis.

---

## Skrár

| Skrá | Hvað hún gerir |
|---|---|
| `index.html` | Upphafssíðan |
| `styles.css` | Útlit og litapallettan (Grape, Olive, Blood Orange, Strawberry Gelato, White Wine) |
| `app.js` | Allt viðmótið: hringborð, skráning, óskalisti, föst vika, uppsetning heimilis |
| `data.js` | Gagnalag. Notar Supabase ef það er tengt, annars localStorage |
| `config.js` | Hér fara Supabase-lyklarnir |
| `manifest.webmanifest`, `sw.js`, `icons/` | Það sem gerir síðuna að appi sem hægt er að setja á heimaskjáinn |
| `supabase/schema.sql` | Gagnagrunnurinn: töflur, aðgangsstýring og föll |

---

## Skref 1 — Prófa á eigin tölvu

Opnaðu Terminal í möppunni og keyrðu:

```bash
python3 -m http.server 8000
```

Farðu svo á http://localhost:8000 og ýttu á **Prófa með sýnifjölskyldu**.
(Það virkar ekki að tvísmella á `index.html`, vafrinn þarf vefþjón til að hlaða skránum.)

## Skref 2 — Tengja Supabase (gagnagrunnurinn)

1. Búðu til aðgang á [supabase.com](https://supabase.com) og stofnaðu nýtt verkefni. Veldu svæði í Evrópu (t.d. Frankfurt eða London), það skiptir máli fyrir GDPR.
2. Farðu í **SQL Editor → New query**, límdu allt innihald `supabase/schema.sql` og ýttu á **Run**.
3. Farðu í **Authentication → Sign In / Providers** og kveiktu á **Allow anonymous sign-ins**.
   (Þá þarf fólk ekki að búa til aðgang. Hvert tæki fær sjálfkrafa nafnlausan aðgang og gengur í heimilið með boðskóða.)
4. Farðu í **Project Settings → API** og afritaðu **Project URL** og **anon public** lykilinn inn í `config.js`.
   Anon-lykillinn má vera opinber, því aðgangsstýringin í gagnagrunninum (RLS) passar að hver fjölskylda sjái bara sín gögn.

## Skref 3 — Setja á netið með GitHub Pages

1. Búðu til nýtt repo á GitHub, t.d. `kvoldmatur`, og settu allar skrárnar inn (með `icons/` og `supabase/` möppunum).
2. Farðu í **Settings → Pages**, veldu **Deploy from a branch**, `main` og `/ (root)`.
3. Eftir mínútu eða tvær er appið komið á `https://<notandanafn>.github.io/kvoldmatur/`.

## Skref 4 — Setja upp fjölskylduna

1. Opnaðu hlekkinn, ýttu á **Stofna heimili**, settu inn fólkið í sætaröð og barnastóla.
2. Ýttu á takkann efst til hægri til að fá **boðskóðann**, og sendu hann ásamt hlekknum í Messenger-grúppuna.
3. Hver og einn opnar hlekkinn, velur **Ganga í heimili**, slær inn kóðann og velur nafnið sitt („Ég er…“).

## Skref 5 — Á heimaskjáinn

- **iPhone:** Opna í Safari → Deila-takkinn → **Add to Home Screen**.
- **Android:** Opna í Chrome → ⋮ → **Install app** / **Add to Home screen**.

Þá opnast appið í eigin glugga með tákninu, eins og alvöru app.

---

## Gott að vita

- **Nafnlaus aðgangur er bundinn við tækið.** Ef einhver hreinsar vafragögnin eða skiptir um síma þarf hann boðskóðann aftur. Seinna má bæta við innskráningu með netfangi eða Apple/Google svo aðgangurinn fylgi fólki.
- **Uppfærslur:** Þegar þú breytir skrá og ýtir á GitHub fær fólk nýju útgáfuna næst þegar það opnar appið. Ef þú breytir skráalistanum í `sw.js`, hækkaðu þá `kvoldmatur-v1` í `v2`.
- **Hjörtun í óskalistanum** gilda bara fyrir daginn og núllast sjálfkrafa á miðnætti.

## Næstu skref

1. **Tilkynningar (push):** Áminning kl. 14 til þeirra sem hafa ekki svarað, og tilkynning til mömmu þegar allir hafa svarað. Gert með Supabase Edge Function + Web Push. Á iPhone virkar þetta bara þegar appið er komið á heimaskjáinn.
2. **Breyta heimilinu eftir á:** Bæta við fólki, breyta sætaröð og nöfnum.
3. **Innskráning með netfangi** svo aðgangur fylgi fólki á milli tækja.
4. **Persónuverndarstefna** áður en aðrar fjölskyldur fá aðgang.
