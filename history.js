// Sýnisaga: tilbúin saga síðustu vikna svo hægt sé að sjá fjölskyldutölur, vikuna og
// samantektina strax. Hún er búin til í minninu í hvert skipti og vistast hvergi,
// svo hún snertir aldrei alvöru gögnin.

const FAKE_DISHES = ["Hamborgari", "Tacos", "Lasagna", "Plokkfiskur", "Kjötsúpa", "Pizza", "Kjúklingur", "Pylsur"];
const pad = n => String(n).padStart(2, "0");
const keyOf = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const fromKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const slugOf = t => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/þ/g, "th").replace(/ð/g, "d").replace(/æ/g, "ae").replace(/ö/g, "o").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export function makeFakeHistory(members, ideas, today, days = 35, slug = slugOf) {
  let x = 20251201; const R = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296);
  const ppl = members.filter(m => m.kind !== "child");
  // Réttir: þeir sem fjölskyldan á, og sýniréttir ef þeir eru of fáir
  const list = ideas.filter(i => !i.archived).slice(0, 10);
  FAKE_DISHES.forEach(n => { if (list.length < 7 && !list.some(i => i.slug === slug(n))) list.push({ id: "fake-" + slug(n), name: n, slug: slug(n), fake: true }); });
  const entries = [], wishes = [], meta = [];
  const t0 = fromKey(today);
  ppl.forEach((p, i) => { p._fav = [Math.floor(R() * list.length), Math.floor(R() * list.length), i % list.length]; p._early = 8 + Math.floor(R() * 8); });
  for (let d = days; d >= 1; d--) {
    const dt = new Date(t0); dt.setDate(dt.getDate() - d);
    const date = keyOf(dt), wknd = dt.getDay() === 0 || dt.getDay() === 6;
    const dish = list[Math.floor(R() * list.length)];
    if (R() < 0.9) meta.push({ date, menu: dish.name, dinner_time: wknd ? "19:00" : "18:30", fake: true });
    ppl.forEach((p, i) => {
      const r = R(), st = r < (wknd ? 0.8 : 0.68) ? "in" : r < 0.82 + (i % 3 === 1 ? 0.07 : 0) ? "late" : "out";
      const t = new Date(dt); t.setHours(p._early + Math.floor(R() * 3), Math.floor(R() * 60));
      entries.push({ member_id: p.id, date, status: st, late_time: st === "late" ? "19:00" : "", note: "", updated_at: t.toISOString(), fake: true });
      if (R() < 0.55) {
        const pick = R() < 0.35 ? dish : list[p._fav[Math.floor(R() * 3)]];
        wishes.push({ idea_id: pick.id, member_id: p.id, date, active: true, fake: true });
      }
    });
  }
  ppl.forEach(p => { delete p._fav; delete p._early; });
  return { entries, wishes, meta, ideas: list };
}

// Raunveruleg saga gengur fyrir: sýnisagan fyllir bara upp í daga sem eru tómir.
export function mergeHistory(real, fake) {
  if (!fake) return real;
  const realDays = new Set([...real.entries.map(e => e.date), ...real.meta.map(m => m.date)]);
  const keep = a => a.filter(x => !realDays.has(x.date));
  const ids = new Set(real.ideas.map(i => i.id));
  return {
    entries: [...keep(fake.entries), ...real.entries],
    wishes: [...keep(fake.wishes), ...real.wishes],
    meta: [...keep(fake.meta), ...real.meta],
    ideas: [...real.ideas, ...fake.ideas.filter(i => !ids.has(i.id))]
  };
}
