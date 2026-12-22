import { createStore, uid } from "./data.js";
import { AV, AV_LABEL, avatarSVG, randomAvatar, fixAvatar, bakeFigs } from "./avatar.js";
import { use3d, AV_ZOOM3, AV_THUMB_TABS } from "./avatar3d.js";
import { MASCOTS, MASCOT_COLORS, MASCOT_DECO, MASCOT_NAMES, mascotSVG, randomMascot } from "./mascot.js";
import { PET_KINDS, PET_COLORS, PET_PATTERNS, PET_BREEDS, PET_FUR, FUR_KINDS, BREED_COLOR, breedOf, defaultFur, petSVG } from "./pets.js";
import { WEAR, wearById, wearSVG, wearIcon, outfit, petLines, cheerLine, tasteLine, SOUPY } from "./krutt.js";
import { makeFakeHistory, mergeHistory } from "./history.js";
import { foodArt, foodAt } from "./food.js";
import { cleanUrl, fetchRecipe, fetchImage, parseText, itemsOf, minutesIn } from "./uppskrift.js";
import { DIETS, dietById, dietIcons, dietNames, clashes } from "./ofnaemi.js";
import { CATS, CAT_EMO, CAT_LABEL, CATALOG, itemEmo, QUICK, guessCat, BASIC_STEPS, recipeFor, SWEETS, sweetById, DELIVERY, STORES, SLOTS, PROMO, buildList, fmtQty, loadCart, saveCart } from "./karfa.js";

/* ---------- Dagsetningar og texti ---------- */
const WD = ["Sun","Mán","Þri","Mið","Fim","Fös","Lau"];
const WDFULL = ["sunnudagur","mánudagur","þriðjudagur","miðvikudagur","fimmtudagur","föstudagur","laugardagur"];
const EVE = ["Sunnudagskvöld","Mánudagskvöld","Þriðjudagskvöld","Miðvikudagskvöld","Fimmtudagskvöld","Föstudagskvöld","Laugardagskvöld"];
const MON = ["jan.","feb.","mars","apríl","maí","júní","júlí","ágúst","sept.","okt.","nóv.","des."];
const LBL = { in:"Í mat", late:"Seint", out:"Ekki", none:"Hefur ekki svarað" };
const LBLLONG = { in:"Í mat", late:"Kemur seint", out:"Ekki í mat" };
// Hraðsvar: stóru takkarnir á forsíðunni
const QLBL = { in:"Kem", late:"Kem seint", out:"Ekki í mat" };

const pad = n => String(n).padStart(2, "0");
const keyOf = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const fromKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
let DATES = [], TODAY = "";
function computeDates() {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  DATES = Array.from({ length: 7 }, (_, i) => { const d = new Date(t); d.setDate(d.getDate() + i); return keyOf(d); });
  TODAY = DATES[0];
}
computeDates();

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const ls = {
  get(k, d = "") { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};
const initialsOf = name => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  const w = parts[0] || "?"; return w.length > 2 ? w[0].toUpperCase() + w[1].toLowerCase() : w.toUpperCase();
};
const plural = n => (n % 10 === 1 && n % 100 !== 11) ? "diskur" : "diskar";
const fmtDate = k => { const d = fromKey(k); return d.getDate() + ". " + MON[d.getMonth()]; };
const slug = t => t.toLowerCase().trim()
  .replace(/[áàâä]/g,"a").replace(/[éèë]/g,"e").replace(/[íì]/g,"i").replace(/[óòöô]/g,"o")
  .replace(/[úùü]/g,"u").replace(/ý/g,"y").replace(/þ/g,"th").replace(/ð/g,"d").replace(/æ/g,"ae")
  .replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80) || "hugmynd";

/* ---------- Ljós / dökkur hamur ---------- */
// "auto" fylgir símanum. Valið er geymt á tækinu.
function applyTheme(t) {
  const r = document.documentElement;
  if (t === "light" || t === "dark") r.dataset.theme = t; else delete r.dataset.theme;
  const dark = t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  r.classList.toggle("dark", dark); // myrkur.css notar þennan klasa
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute("content", dark ? "#0D1A14" : "#FFF7EA"));
}
applyTheme(ls.get("km-theme", "auto"));
// Ef síminn skiptir sjálfur yfir í dökkt (t.d. á kvöldin) fylgir appið með
try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => applyTheme(ls.get("km-theme", "auto"))); } catch (e) {}

/* ---------- Opnunarskjár ---------- */
// Sést í að minnsta kosti hálfa sekúndu svo hann blikki ekki, og hverfur svo mjúklega.
const SPLASH_T0 = performance.now();
function hideSplash() {
  const sp = document.getElementById("splash"); if (!sp || sp.dataset.out) return;
  sp.dataset.out = "1";
  setTimeout(() => { sp.classList.add("gone"); setTimeout(() => sp.remove(), 400); }, Math.max(0, 550 - (performance.now() - SPLASH_T0)));
}

/* ---------- Staða ---------- */
let store = null;
let D = null;                     // gögn heimilisins
const UI = {
  view: "loading", sel: TODAY, me: "",
  wishOpen: ls.get("km-wish", "0") === "1", showAll: false, newIdea: "", newEmoji: "", newPhoto: "", delAsk: null,
  open: new Set(), copyMsg: "", fallback: "", settings: false,
  setup: null, join: "", err: "", busy: false
};
const pending = new Map(), timers = {};

const app = document.getElementById("app");
const toastEl = document.getElementById("toast");
let toastT;
function toast(msg) {
  toastEl.textContent = msg; toastEl.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

/* ---------- Hjálparföll fyrir gögn ---------- */
const persons = () => D.members.filter(m => m.kind !== "child").sort((a, b) => a.seat - b.seat);
const kids = () => D.members.filter(m => m.kind === "child");
const memberById = id => D.members.find(m => m.id === id);
const isIn = s => s === "in" || s === "late";

function eff(mid, date) {
  const e = D.entries[mid + "_" + date];
  if (e && e.status) return { s: e.status, t: e.late_time || "", n: e.note || "", src: "day" };
  // Ekkert svar fyrir daginn: þá gildir vikuplanið sjálfkrafa (merkt "plan").
  const r = D.routines[mid + "_" + fromKey(date).getDay()];
  if (r && r.status) return { s: r.status, t: r.late_time || "", n: r.note || "", src: "plan", hint: r };
  return { s: "none", t: "", n: "", src: "none", hint: null };
}
const kidIn = (kid, k) => (kid.guardians || []).some(g => isIn(eff(g, k).s));
function summary(k) {
  const r = { in: [], late: [], out: [], none: [] };
  persons().forEach(p => { const e = eff(p.id, k); r[e.s].push({ p, e }); });
  r.kids = kids().filter(c => kidIn(c, k));
  return r;
}

/* ---------- Áminningar ("Hverja vantar?") ---------- */
// Í prufuham er áminningin geymd í vafranum og birtist þegar viðkomandi opnar appið.
// Þegar Supabase er tengt fer hún í nudges-töfluna og þaðan seinna sem tilkynning í símann.
const nudgesFor = (mid, k) => (D.nudges || []).filter(n => n.member_id === mid && n.date === k);
const lastNudge = (mid, k) => nudgesFor(mid, k).sort((a, b) => a.created_at < b.created_at ? -1 : 1).at(-1);
const hhmm = iso => { const d = new Date(iso); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
// Hverjir eiga eftir að svara (eða staðfesta vikuplanið)?
const missingList = k => persons().filter(p => p.id !== UI.me).map(p => ({ p, e: eff(p.id, k) })).filter(x => x.e.src !== "day");
function sendNudge(mid, quiet) {
  const p = memberById(mid); if (!p) return false;
  const k = UI.sel, last = lastNudge(mid, k);
  if (last && Date.now() - Date.parse(last.created_at) < 60000) { if (!quiet) toast("Þú varst að minna " + p.name + " 🙂"); return false; }
  const n = { id: uid(), household_id: D.household.id, member_id: mid, from_id: UI.me || null, date: k, created_at: new Date().toISOString(), seen: false };
  write("n:" + n.id, d => { d.nudges = d.nudges || []; if (!d.nudges.some(x => x.id === n.id)) d.nudges.push({ ...n }); }, () => store.sendNudge(n));
  if (!quiet) { toast("🔔 Áminning send til " + p.name); celebrate("nudge"); }
  return true;
}
function markNudgesSeen(mid, k) {
  nudgesFor(mid, k).filter(n => !n.seen).forEach(n =>
    write("ns:" + n.id, d => { const x = (d.nudges || []).find(y => y.id === n.id); if (x) x.seen = true; }, () => store.seenNudge(n.id)));
}

/* ---------- Smá líf ---------- */
// Eitt fall fyrir öll fagnaðarlæti, svo auðvelt sé að bæta við stigum og verðlaunum seinna.
const THANKS = {
  in:   ["Takk! Sjáumst við borðið 🍽️", "Frábært, diskur bíður þín 🙌", "Snilld, þú ert skráð/ur 🎉"],
  late: ["Takk! Við geymum disk handa þér 🕖", "Ekkert mál, sjáumst á eftir 👋"],
  out:  ["Takk fyrir að láta vita 👍", "Allt í lagi, sjáumst næst 👋"]
};
const FLOAT = { in: "🍽️", late: "🕖", out: "👋", nudge: "🔔", wish: "♥", cook: "🎉", avatar: "✨", pet: "🐾", hug: "💛" };
let lastPress = null;
// Dýpt skjáa: segir til um hvort nýr skjár rennur inn frá hægri eða vinstri
const VIEW_DEPTH = { loading: 0, main: 0, onb: 0, error: 0, dish: 2, cook: 3, shop: 2, catalog: 2, people: 1, menu: 1, wish: 1, week: 1, cart: 1, stats: 1, recap: 1, table: 1, avatar: 1, pet: 1, mascot: 1 };
// Síðasti takki sem var ýtt á (svo hann geti skoppað eftir að skjárinn er teiknaður upp á nýtt)
let tapKey = null;
const TAP_KEYS = ["act", "id", "v", "s", "wd", "date", "t", "e", "key", "p", "f"];
function tapSel(b) {
  return TAP_KEYS.filter(k => b.dataset[k] != null).map(k => `[data-${k}="${CSS.escape(b.dataset[k])}"]`).join("");
}
// Lítið, mjúkt hljóð (má slökkva í stillingum)
let actx = null;
function blip(kind) {
  if (ls.get("km-sound", "1") !== "1") return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === "party" ? [523, 659, 784, 1047] : kind === "out" ? [440, 392] : [660, 880];
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.09;
      o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.06, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.25);
    });
  } catch (e) {}
}
// Konfetti yfir allan skjáinn: springur upp frá báðum hornum og svífur niður.
// Borðar sem snúast, doppur, stjörnur og hjörtu, teiknað á canvas svo það sé mjúkt í símanum.
function confetti(n = 70) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cols = ["#0E9467", "#13A26B", "#FF6B4A", "#FFC845", "#2F7DF6", "#FF7BB5", "#7BC3FF", "#3CCB8F"];
  const cv = document.createElement("canvas"); cv.className = "confetti";
  const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);
  const kinds = ["rib", "rib", "rib", "dot", "star", "heart"];
  const P = [];
  const add = (x, y, ang, sp) => P.push({
    x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, k: kinds[P.length % kinds.length], c: cols[P.length % cols.length],
    s: 6 + Math.random() * 5, r: Math.random() * 6.3, vr: (Math.random() - .5) * .35, f: Math.random() * 6.3, vf: .08 + Math.random() * .12,
    sw: Math.random() * 6.3, dl: Math.random() * 12
  });
  const half = Math.round(n * 0.4);
  for (let i = 0; i < half; i++) add(-10, H * .78, -Math.PI / 2 + .25 + Math.random() * .55, 11 + Math.random() * 9);
  for (let i = 0; i < half; i++) add(W + 10, H * .78, -Math.PI / 2 - .25 - Math.random() * .55, 11 + Math.random() * 9);
  for (let i = 0; i < n - 2 * half; i++) add(Math.random() * W, -20 - Math.random() * 120, Math.PI / 2, 1 + Math.random() * 2);
  const star = (s) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? s * .42 : s; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); };
  const heart = (s) => { ctx.beginPath(); ctx.moveTo(0, s * .7); ctx.bezierCurveTo(-s * 1.3, -s * .1, -s * .5, -s * 1.1, 0, -s * .35); ctx.bezierCurveTo(s * .5, -s * 1.1, s * 1.3, -s * .1, 0, s * .7); ctx.fill(); };
  const t0 = performance.now(), LIFE = 3400;
  const tick = now => {
    const el = now - t0; ctx.clearRect(0, 0, W, H);
    const fade = el > LIFE - 600 ? Math.max(0, (LIFE - el) / 600) : 1;
    for (const p of P) {
      if (p.dl > 0) { p.dl--; continue; }
      p.vy += .32; p.vx *= .985; p.vy *= .985; if (p.vy > 3.6) p.vy = 3.6;
      p.sw += .06; p.x += p.vx + Math.sin(p.sw) * .8; p.y += p.vy; p.r += p.vr; p.f += p.vf;
      if (p.y > H + 30) continue;
      ctx.save(); ctx.globalAlpha = fade; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      if (p.k === "rib") { ctx.scale(1, Math.cos(p.f)); ctx.fillRect(-p.s / 2, -p.s * .8, p.s, p.s * 1.6); }
      else if (p.k === "dot") { ctx.beginPath(); ctx.arc(0, 0, p.s * .45, 0, 7); ctx.fill(); }
      else { ctx.scale(Math.cos(p.f) * .4 + .8, 1); p.k === "star" ? star(p.s * .8) : heart(p.s * .75); }
      ctx.restore();
    }
    if (el < LIFE) requestAnimationFrame(tick); else cv.remove();
  };
  requestAnimationFrame(tick);
}
function celebrate(kind) {
  blip(kind === "party" || kind === "cook" ? "party" : kind);
  if (kind === "party") { confetti(); return; }
  const list = THANKS[kind];
  if (list) toast(list[Math.floor(Math.random() * list.length)]);
  const at = lastPress || { x: innerWidth / 2, y: innerHeight / 2 };
  for (let i = 0; i < (kind === "cook" ? 6 : 3); i++) {
    const f = document.createElement("span");
    f.className = "floaty"; f.textContent = FLOAT[kind] || "✨";
    f.style.left = (at.x + (i - 1) * 22 + Math.random() * 10) + "px"; f.style.top = at.y + "px";
    f.style.animationDelay = i * 70 + "ms";
    document.body.appendChild(f); setTimeout(() => f.remove(), 1300);
  }
}

/* ---------- Skrif (bjartsýn uppfærsla + seinkun fyrir texta) ---------- */
function write(key, mutate, doWrite, delay = 0) {
  pending.set(key, mutate);
  mutate(D);
  clearTimeout(timers[key]);
  timers[key] = setTimeout(async () => {
    const fn = pending.get(key);
    try { await doWrite(); }
    catch (e) { console.error(e); toast("Tókst ekki að vista. Athugaðu nettenginguna."); }
    if (pending.get(key) === fn) pending.delete(key);
  }, delay);
}
function setEntry(mid, date, patch, delay = 0) {
  const k = mid + "_" + date, cur = eff(mid, date);
  const o = { household_id: D.household.id, member_id: mid, date, status: cur.s === "none" ? null : cur.s, late_time: cur.t, note: cur.n, ...patch };
  write("e:" + k, d => { d.entries[k] = { ...o }; }, () => store.upsertEntry(o), delay);
}
function setRoutine(mid, wd, patch, delay = 0) {
  const k = mid + "_" + wd, cur = D.routines[k] || {};
  const o = { household_id: D.household.id, member_id: mid, weekday: +wd, status: "in", late_time: "", note: "", ...cur, ...patch };
  write("r:" + k, d => { d.routines[k] = { ...o }; }, () => store.upsertRoutine(o), delay);
}
function setMeta(date, patch, delay = 0) {
  if ("menu" in patch && !("leftover" in patch)) { // nýr réttur er ekki afgangar
    const li = (D.meta[date] || {}).left_info;
    patch = { ...patch, leftover: false, ...(li && li.use === "dinner" && !("left_info" in patch) ? { left_info: null } : {}) };
  }
  const o = { household_id: D.household.id, date, menu: "", dinner_time: "", ...(D.meta[date] || {}), ...patch };
  write("m:" + date, d => { d.meta[date] = { ...o }; }, () => store.upsertMeta(o), delay);
}

/* ---------- Hleðsla ---------- */
let reloadT, unsub = null;
async function reload() {
  computeDates();
  try {
    const data = await store.load(DATES, TODAY);
    if (!data) { D = null; if (UI.view !== "onb") startOnb(); render(); return; }
    D = data;
    for (const fn of pending.values()) fn(D);
    if (!DATES.includes(UI.sel)) UI.sel = TODAY;
    UI.me = ls.get("km-me-" + D.household.id, "");
    if (!["main", "table", "wish", "dish", "cook", "shop", "catalog", "people", "menu", "week", "avatar", "stats", "recap", "pet", "mascot", "onb", "cart"].includes(UI.view)) {
      UI.view = "main";
      if (unsub) unsub();
      unsub = store.subscribe(() => { clearTimeout(reloadT); reloadT = setTimeout(reload, 250); });
    }
    if (UI.view === "table" || UI.view === "avatar" || UI.view === "pet" || UI.view === "mascot") { loadHist(); return; } // ekki trufla ritlana
    render();
    loadHist();
  } catch (e) {
    console.error(e);
    if (!D) { UI.view = "error"; UI.err = e.message || String(e); render(); }
  }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && store && UI.view === "main") reload(); });

/* ---------- Saga (fyrir vikuna, tölur og samantekt) ---------- */
// HIST = raunveruleg saga síðustu 35 daga. Ef "Sýna sýnisögu" er á bætist tilbúin saga við,
// en bara í minninu: hún vistast hvergi og snertir ekki gögnin ykkar.
const HIST_DAYS = 35;
let HIST = null, histT = 0;
const fakeOn = () => ls.get("km-fakehist", "0") === "1";
const dayAgo = n => { const d = fromKey(TODAY); d.setDate(d.getDate() - n); return keyOf(d); };
async function loadHist(force) {
  if (!force && HIST && Date.now() - histT < 60000) return;
  try { HIST = await store.loadHistory(dayAgo(HIST_DAYS), TODAY); histT = Date.now(); countEvenings(); }
  catch (e) { console.error(e); HIST = HIST || { entries: [], wishes: [], meta: [], ideas: [] }; }
  if (!["table", "avatar", "pet"].includes(UI.view)) render();
}
let fakeCache = null;
function history() {
  const real = HIST || { entries: [], wishes: [], meta: [], ideas: [] };
  // Dagurinn í dag kemur úr nýjustu gögnunum (svo tölurnar uppfærist strax)
  const t = { entries: Object.values(D.entries).filter(e => e.date === TODAY && e.status), wishes: D.wishes.filter(w => w.date === TODAY && w.active), meta: D.meta[TODAY] ? [D.meta[TODAY]] : [] };
  const R = {
    entries: [...real.entries.filter(e => e.date !== TODAY), ...t.entries],
    wishes: [...real.wishes.filter(w => w.date !== TODAY), ...t.wishes],
    meta: [...real.meta.filter(m => m.date !== TODAY), ...t.meta],
    ideas: [...real.ideas, ...D.ideas]
  };
  if (!fakeOn()) return R;
  const key = TODAY + D.members.length + D.ideas.length;
  if (!fakeCache || fakeCache.key !== key) fakeCache = { key, h: makeFakeHistory(D.members, D.ideas, TODAY, HIST_DAYS, slug) };
  return mergeHistory(R, fakeCache.h);
}
const inRange = (H, from, to) => ({ ...H, entries: H.entries.filter(e => e.date >= from && e.date <= to), wishes: H.wishes.filter(w => w.date >= from && w.date <= to), meta: H.meta.filter(m => m.date >= from && m.date <= to) });
// Mánudagur vikunnar sem dagurinn k er í
const mondayOf = k => { const d = fromKey(k); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return keyOf(d); };
const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
// Kvöld saman = a.m.k. tveir í mat. Telur kvöld, ekki óslitna röð: má missa kvöld án þess að neitt tapist.
function togetherDays(H, from, to) {
  const c = {}; H.entries.forEach(e => { if (e.date >= from && e.date <= to && isIn(e.status) && memberById(e.member_id) && memberById(e.member_id).kind !== "child") c[e.date] = (c[e.date] || 0) + 1; });
  return new Set(Object.keys(c).filter(d => c[d] >= 2));
}

/* ---------- Teikning ---------- */
function render() {
  const a = document.activeElement, fk = a && a.dataset ? a.dataset.k : null;
  let ss = null, se = null; try { ss = a.selectionStart; se = a.selectionEnd; } catch (e) {}
  const scroll = document.querySelector(".wscroll")?.scrollTop;
  const sheetOld = [...app.querySelectorAll(".sheet > .card")].at(-1), sheetPos = sheetOld && [sheetOld.className, sheetOld.scrollTop];
  const viewKey = UI.view + (UI.view === "onb" ? ":" + UI.onb.step : "");
  const newView = render.lastView !== viewKey;
  if (newView) { // nýr skjár byrjar efst
    render.lastView = viewKey;
    try { window.scrollTo(0, 0); const sc = document.querySelector(".screen"); if (sc) sc.scrollTop = 0; } catch (e) {}
  }

  app.innerHTML =
    UI.view === "loading" ? `<p class="loading">Hleð…</p>` :
    UI.view === "error"   ? `<div class="card"><h2>Úps</h2><p class="lede">Náði ekki sambandi við gagnagrunninn.</p><p class="err">${esc(UI.err)}</p><button class="btn" data-act="retry">Reyna aftur</button></div>` :
    UI.view === "onb"     ? onbHTML() :
    UI.view === "table"   ? tableEditorHTML() :
    UI.view === "wish"    ? wishScreenHTML() :
    UI.view === "dish"    ? dishHTML() :
    UI.view === "menu"    ? menuHTML() :
    UI.view === "cook"    ? cookHTML() :
    UI.view === "shop"    ? shopHTML() :
    UI.view === "catalog" ? catalogHTML() :
    UI.view === "people"  ? peopleHTML() :
    UI.view === "cart"    ? cartHTML() :
    UI.view === "week"    ? weekHTML() :
    UI.view === "avatar"  ? avatarHTML() :
    UI.view === "stats"   ? statsHTML() :
    UI.view === "recap"   ? recapHTML() :
    UI.view === "pet"     ? petEditHTML() :
    UI.view === "mascot"  ? mascotEditHTML() :
    mainHTML();
  if (UI.rec && D && UI.view !== "onb" && UI.view !== "loading") app.insertAdjacentHTML("beforeend", recSheetHTML());
  if (UI.left && D && isAdminMe() && ["main", "menu"].includes(UI.view)) app.insertAdjacentHTML("beforeend", leftSheetHTML());
  app.insertAdjacentHTML("beforeend", navHTML());

  if (fk) {
    const el = app.querySelector(`[data-k="${CSS.escape(fk)}"]`);
    if (el) { el.focus(); try { if (ss != null) el.setSelectionRange(ss, se); } catch (e) {} }
  }
  // Sama blað teiknað aftur: halda stöðunni svo það hoppi ekki efst við hvert pikk
  if (sheetPos && sheetPos[1]) { const c = [...app.querySelectorAll(".sheet > .card")].at(-1); if (c && c.className === sheetPos[0]) c.scrollTop = sheetPos[1]; }
  if (scroll) { const w = document.querySelector(".wscroll"); if (w) w.scrollTop = scroll; }
  // Valmöguleikar fígúrunnar til hliðar: halda sömu stöðu, eða sýna valinn möguleika ef flokki var skipt
  const avs = document.querySelector(".avscroll");
  if (avs) {
    const avKey = avs.dataset.key || UI.avTab;
    if (render.avTab === avKey && render.avLeft != null) avs.scrollLeft = render.avLeft;
    else { const on = avs.querySelector('[aria-checked="true"]'); if (on) avs.scrollLeft = on.offsetLeft - (avs.clientWidth - on.offsetWidth) / 2; }
    render.avTab = avKey;
    avs.addEventListener("scroll", () => { render.avLeft = avs.scrollLeft; }, { passive: true });
    // Í tölvu: músarhjólið flettir röðinni til hliðar
    avs.addEventListener("wheel", e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && avs.scrollWidth > avs.clientWidth) { e.preventDefault(); avs.scrollLeft += e.deltaY; } }, { passive: false });
    render.avLeft = avs.scrollLeft;
  } else render.avTab = null;
  // Tímaröðin í „Kvöldið“: sýna valinn tíma (eða 18:00) án þess að fletta
  const tr = app.querySelector(".trow");
  if (tr) { const on = tr.querySelector('[aria-checked="true"]') || tr.querySelector('[data-t="18:00"]'); if (on) tr.scrollLeft = on.offsetLeft - tr.offsetLeft - 70; }
  app.classList.toggle("onbv", UI.view === "onb");
  // Hreyfingar: nýr skjár rennur inn frá hægri (dýpra) eða vinstri (til baka), spjöldin koma inn eitt af öðru
  // Hreyfiklasar: ef skjárinn er teiknaður aftur á meðan hreyfingin er í gangi (t.d. þegar gögn berast)
  // halda nýju spjöldin áfram þar sem þau voru, í stað þess að byrja upp á nýtt.
  const since = Date.now() - (render.vT || 0);
  if (newView) {
    const depth = VIEW_DEPTH[UI.view] ?? 1, prev = render.depth ?? depth;
    app.classList.remove("viewin", "vfwd", "vback", "vfade", "dayswap"); void app.offsetWidth;
    app.classList.add("viewin", depth > prev ? "vfwd" : depth < prev ? "vback" : "vfade");
    app.style.setProperty("--vt", "0ms"); render.vT = Date.now(); render.depth = depth;
  } else if (render.sel !== UI.sel && UI.view !== "onb") { // nýr dagur valinn: efnið skiptist mjúklega
    app.classList.remove("viewin", "vfwd", "vback", "vfade", "dayswap"); void app.offsetWidth;
    app.classList.add("dayswap"); app.style.setProperty("--vt", "0ms"); render.vT = Date.now();
  } else if (since < 700) app.style.setProperty("--vt", -since + "ms");
  else app.classList.remove("viewin", "vfwd", "vback", "vfade", "dayswap");
  render.sel = UI.sel;
  // Blöð (stillingar o.fl.) renna upp bara þegar þau opnast, ekki við hvert pikk inni í þeim
  const sheets = app.querySelectorAll(".sheet");
  // Blöð eru gluggar fyrir skjálesara; nýtt blað fær fókus svo lyklaborð og skjálesari fari beint í það
  sheets.forEach(sh => { const c = sh.querySelector(".card"); if (c) { c.setAttribute("role", "dialog"); c.setAttribute("aria-modal", "true"); c.tabIndex = -1; const h = c.querySelector("h2"); if (h) { h.id ||= "sh" + (++svgN); c.setAttribute("aria-labelledby", h.id); } } });
  if (sheets.length > (render.sheets || 0)) {
    const top = sheets[sheets.length - 1]; top.classList.add("sheetin");
    const c = top.querySelector(".card"); if (c && !c.contains(document.activeElement)) c.focus({ preventScroll: true });
  }
  render.sheets = sheets.length;
  // „Popp“: takkinn sem var ýtt á skoppar þegar nýja staðan birtist
  if (tapKey && Date.now() - tapKey.t < 600) {
    const el = app.querySelector(tapKey.sel);
    if (el) { el.classList.remove("tpop"); void el.offsetWidth; el.classList.add("tpop"); }
    tapKey = null;
  }
  bakeFigs(app);
  if (UI.view !== "loading") hideSplash();
  if (UI.view === "main" && D) { petLast = petPhase(UI.sel); playTrick(); }
  checkAllDone(); checkWishWow();
}

/* ----- Byrjunarskjár ----- */
// Sýnisfjölskylda fyrir forsíðuna (bara mynd, ekkert vistað)
const WELCOME_FAM = [
  ["Mamma", { skin: 2, hair: "long", hairColor: 3, eyes: "lashes", mouth: "grin", outfit: "lopi", shirt: 4, bg: 4, extra: "earrings" }],
  ["Pabbi", { skin: 1, hair: "sidepart", hairColor: 5, beard: "beard", glasses: "round", outfit: "hoodie", shirt: 2, bg: 2 }],
  ["Sigga", { skin: 4, hair: "pigtails", hairColor: 1, eyes: "sparkle", mouth: "teeth", cheeks: "freckles", outfit: "overalls", shirt: 5, bg: 6 }],
  ["Óli",   { skin: 6, hair: "curly", hairColor: 0, mouth: "gap", hat: "cap", outfit: "jersey", shirt: 1, bg: 1 }],
  ["Amma",  { skin: 0, hair: "bun", hairColor: 9, glasses: "square", mouth: "smile", outfit: "lopi", shirt: 9, bg: 3 }]
].map(([name, av], i) => ({ id: "w" + i, name, kind: "person", avatar: fixAvatar(av) }));
/* ----- Nýskráning (fyrsta upplifun) ----- */
// Símamiðuð, skref fyrir skref. Ekkert vistast fyrr en ýtt er á "Stofna heimilið".
// Í prufuham má keyra þetta aftur og aftur úr Stillingum: núverandi fjölskylda er þá geymd til hliðar.
const HOME_IDEAS = ["Fjölskyldan", "Heima", "Hreiðrið", "Kotið", "Matarklúbburinn"];
const ME_IDEAS = ["Mamma", "Pabbi", "Amma", "Afi"];
// Fljótleg fígúra: fjórir flokkar. Aukahlutir eru í sér flipa fyrir þá sem vilja leika sér.
const FIG_QUICK = [["hair", "Hár"], ["hairColor", "Hárlitur"], ["skin", "Húð"], ["shirt", "Fatalitur"]];
const FIG_EXTRA = [["glasses", "Gleraugu"], ["hat", "Höfuðföt"], ["extra", "Skraut"], ["beard", "Skegg"], ["outfit", "Föt"], ["eyes", "Augu"], ["mouth", "Munnur"]];
// Laust sæti: búið til í nýskráningu þegar bara fjöldinn er valinn. Sá sem gengur inn velur það og skrifar nafnið sitt.
const OPEN_SEAT = /^(Sæti|Barn) \d+$/;
const isOpenSeat = m => !!m && (!!m.placeholder || OPEN_SEAT.test(m.name || ""));
const testRun = () => !!(store && store.hasBackup && store.hasBackup());
function newOnb() { return { step: "hello", mode: "create", pet: false, figTab: "quick", figCat: "hair", openSeat: false }; }
function cleanAv() { return fixAvatar({ ...randomAvatar(), hat: "none", glasses: "none", extra: "none", beard: "none", bgPattern: "plain" }); }
function newSetup() {
  return { name: "", me: { id: uid(), name: "", avatar: cleanAv() }, adults: 4, kids: 0, shape: "round", wood: "oak", mascot: randomMascot() };
}
function startOnb() { UI.onb = newOnb(); UI.setup = newSetup(); UI.err = ""; UI.view = "onb"; }
const meSetup = () => UI.setup.me;
function onbSteps() {
  const O = UI.onb;
  if (O.mode === "join") return ["hello", "code", "whoami", ...(O.openSeat ? ["me"] : []), "fig", "done"];
  return ["hello", "home", "me", "fig", "count", "table", "buddy", ...(O.pet ? ["pet"] : []), "done"];
}
// Fólkið eins og það verður: ég + laus sæti + börn í barnastól
function setupMembers() {
  const S = UI.setup, me = S.me, out = [{ id: me.id, name: me.name.trim() || "Ég", kind: "person", guardians: [], is_admin: true, avatar: me.avatar }];
  if (!S.ids) S.ids = [];
  for (let i = 1; i < S.adults; i++) out.push({ id: S.ids[i] ||= uid(), name: "Sæti " + (i + 1), kind: "person", guardians: [], is_admin: false, placeholder: true });
  for (let k = 0; k < S.kids; k++) out.push({ id: S.ids[100 + k] ||= uid(), name: "Barn " + (k + 1), kind: "child", guardians: [me.id], is_admin: false, placeholder: true });
  return out.map((m, i) => ({ ...m, initials: initialsOf(m.name), seat: i }));
}
function setupTable() {
  const S = UI.setup;
  return tableSVG(null, setupMembers(), false, { shape: S.shape, wood: S.wood });
}
// Potti talar: lítil talbóla efst í hverju skrefi
function onbSay(txt, sub) {
  return `<div class="onb-say">${mascotSVG({ type: "pot" }, 64, { anim: true })}<div class="bubble"><p>${txt}</p>${sub ? `<small>${sub}</small>` : ""}</div></div>`;
}
function onbTop() {
  const st = onbSteps(), i = st.indexOf(UI.onb.step), n = st.length - 2; // hvorki "hello" né "done" telja
  const locked = ["done", "pet"].includes(UI.onb.step) || (UI.onb.mode === "join" && UI.onb.step === "whoami");
  const back = i > 0 && !locked;
  return `<div class="onb-top">
    ${back ? `<button class="iconbtn" data-act="onbback" aria-label="Til baka">${ICON.back}</button>` : `<span></span>`}
    ${i > 0 && i <= n ? `<div class="onb-prog" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${i}" aria-label="Skref ${i} af ${n}"><span class="bar"><i style="width:${Math.round(i / n * 100)}%"></i></span><small>${i} af ${n}</small></div>` : `<span></span>`}
    ${testRun() ? `<button class="onb-test" data-act="onbrestore">🧪 Hætta prufu</button>` : `<span></span>`}
  </div>`;
}
// Neðst á skjánum, alltaf innan seilingar þumalsins
function onbFoot(main, extra = "") {
  return `<div class="onb-foot">${UI.err ? `<p class="err">${esc(UI.err)}</p>` : ""}${main}${extra}</div>`;
}
const onbBtn = (label, ok = true, act = "onbnext") => `<button class="btn big" data-act="${act}" ${ok && !UI.busy ? "" : "disabled"}>${label} ${ICON.go}</button>`;
const onbLater = (label, act) => `<button class="linkbtn later" data-act="${act}">${label}</button>`;

function figBuilderHTML(a) {
  const O = UI.onb, cats = O.figTab === "extra" ? FIG_EXTRA : FIG_QUICK;
  const t = cats.some(([k]) => k === O.figCat) ? O.figCat : cats[0][0];
  const colorTab = AV_COLOR_TABS.includes(t);
  const opts = AV[t].map((v, i) => {
    if (colorTab && t === "skin" && i > 8) return ""; // bara mannlegir húðlitir í fljótlegu útgáfunni
    if (colorTab && t === "hairColor" && i > 10) return "";
    const val = colorTab ? i : v, on = a[t] === val;
    const face = colorTab ? `<i class="swatch" style="background:${v}"></i>` : zoomAv(avThumb(a, t, v), t);
    return `<button type="button" class="avopt${colorTab ? " color" : ""}" role="radio" aria-checked="${on}" data-act="onbav" data-f="${t}" data-v="${val}" aria-label="${colorTab ? "Litur " + (i + 1) : AV_LABEL[t][v]}">${face}${colorTab ? "" : `<span>${AV_LABEL[t][v]}</span>`}</button>`;
  }).join("");
  return `<div class="onb-figbig">${avatarSVG(a, 176, { anim: true })}<button type="button" class="onb-dice" data-act="onbrand" aria-label="Koma mér á óvart">🎲</button></div>
    <div class="onb-tabs" role="tablist">
      <button type="button" role="tab" data-act="onbfigtab" data-v="quick" aria-selected="${O.figTab !== "extra"}">Grunnur</button>
      <button type="button" role="tab" data-act="onbfigtab" data-v="extra" aria-selected="${O.figTab === "extra"}">✨ Aukahlutir</button>
    </div>
    <div class="onb-cats">${cats.map(([k, l]) => `<button type="button" class="chip" data-act="onbfigcat" data-v="${k}" aria-pressed="${t === k}">${l}</button>`).join("")}</div>
    <div class="avopts${colorTab ? " onb-swatches" : " avscroll"}" data-key="onb-${t}" role="radiogroup">${opts}</div>`;
}

function onbHTML() {
  const O = UI.onb, S = UI.setup, me = meSetup(), demo = store.mode === "local", step = O.step;
  let body = "", foot = "";

  if (step === "hello") {
    body = `<section class="hello onb-hello">
      <div class="hello-brand"><img src="icons/icon-192.png" alt=""><b>Kvöldmatur</b></div>
      <div class="hello-stage" aria-hidden="true"><div class="hello-art">${tableSVG(null, WELCOME_FAM)}<span class="hello-masc">${mascotSVG({ type: "pot" }, 64, { anim: true, happy: true })}</span></div></div>
      <h1>Hver er í mat <span>í kvöld?</span></h1>
      <ul class="hello-points">
        <li><i class="hp hp-in">${ICON.in}</i><span><b>Eitt pikk</b> og allir vita hver kemur í mat</span></li>
        <li><i class="hp hp-plate">${foodArt("🍽️")}</i><span>Sá sem eldar sér <b>hversu marga diska</b> þarf</span></li>
        <li><i class="hp hp-wish">♥</i><span><b>Óskalisti</b> svo allir fái að ráða smá</span></li>
      </ul>
    </section>`;
    foot = onbFoot(`<button class="btn big" data-act="onbcreate">🏡 Stofna nýtt heimili</button>
      <button class="btn ghost big" data-act="onbjoin">💌 Ég fékk boð frá fjölskyldunni</button>`,
      demo ? onbLater("Eða skoða sýnifjölskyldu fyrst", "demo") : "");
  }

  if (step === "home") {
    body = onbSay("Hæ, ég er Potti! 👋 Byrjum á því að <b>gefa fjölskyldunni nafn</b>.", "Þetta er nafnið sem allir í fjölskyldunni sjá efst í appinu.") + `
    <label class="onb-label" for="hname">Nafn á fjölskylduna</label>
    <input id="hname" class="inp big" data-k="hname" value="${esc(S.name)}" placeholder="t.d. Fjölskyldan" maxlength="40" autocomplete="off" enterkeyhint="next">
    <p class="onb-hint">Gælunafn dugar vel. Pikkaðu á hugmynd:</p>
    <div class="chips onb-sugg">${HOME_IDEAS.map(n => `<button type="button" class="chip" data-act="onbfill" data-k2="hname" data-v="${esc(n)}" aria-pressed="${S.name === n}">${esc(n)}</button>`).join("")}</div>
    <p class="onb-note">🔒 Ekki setja heimilisfang eða fullt nafn.</p>`;
    foot = onbFoot(onbBtn("Áfram", !!S.name.trim()));
  }

  if (step === "me") {
    const join = O.mode === "join";
    body = onbSay(join ? "Gaman að fá þig! <b>Hvað heitir þú?</b>" : "Flott nafn! 🎉 En <b>hvað heitir þú?</b>", "Skrifaðu nafnið sem fjölskyldan kallar þig.") + `
    <label class="onb-label" for="mename">Nafnið þitt</label>
    <input id="mename" class="inp big" data-k="mename" value="${esc(me.name)}" placeholder="Fornafn eða gælunafn" maxlength="24" autocomplete="given-name" enterkeyhint="next">
    ${join ? "" : `<p class="onb-hint">Eða veldu:</p><div class="chips onb-sugg">${ME_IDEAS.map(n => `<button type="button" class="chip" data-act="onbfill" data-k2="mename" data-v="${n}" aria-pressed="${me.name === n}">${n}</button>`).join("")}</div>
    <div class="onb-admin"><span class="star">★</span><p><b>Þú verður stjórnandi.</b> Þú sérð alla og ákveður matinn. Hinir sjá bara sig.</p></div>`}`;
    foot = onbFoot(onbBtn("Áfram", !!me.name.trim()));
  }

  if (step === "whoami") {
    const ppl = D ? persons() : [];
    body = onbSay("Velkomin í hópinn! 🎉 <b>Hver af þessum ert þú?</b>", "Ef þú ert ekki komin/n með nafn, veldu laust sæti.") + `
    <div class="onb-who">${ppl.map(p => isOpenSeat(p)
      ? `<button type="button" class="onb-person open" data-act="onbwho" data-id="${p.id}" aria-pressed="${UI.me === p.id}"><span class="av q">?</span><b>Laust sæti</b></button>`
      : `<button type="button" class="onb-person" data-act="onbwho" data-id="${p.id}" aria-pressed="${UI.me === p.id}"><span class="av fig">${avatarSVG(figOf(p), 64)}</span><b>${esc(p.name)}</b></button>`).join("")}</div>`;
    foot = onbFoot(onbBtn("Þetta er ég", !!UI.me));
  }

  if (step === "fig") {
    body = onbSay(`Búðu til fígúruna þína${me.name ? ", " + esc(me.name) : ""}!`, "Hún situr við borðið fyrir þig.")
      + `<div class="card onb-fig">${figBuilderHTML(me.avatar)}</div>`;
    foot = onbFoot(onbBtn(O.mode === "join" ? "Klára" : "Áfram"), onbLater("Gera þetta síðar", "onbfiglater"));
  }

  if (step === "count") {
    const n = S.adults;
    body = onbSay("<b>Hversu mörg eruð þið</b> við matarborðið?", "Með þér. Þú þarft ekki að skrá neinn: hinir skrifa nafnið sitt sjálfir þegar þeir koma inn.") + `
    <div class="card onb-count">
      <div class="onb-table">${setupTable()}</div>
      <div class="onb-num"><b class="onb-count-num">${n}</b><span>${n === 1 ? "manneskja" : "manns"}</span></div>
      <input type="range" class="onb-range" min="1" max="12" step="1" value="${n}" data-k="adults" aria-label="Fjöldi við borðið">
      <div class="onb-nums" role="radiogroup" aria-label="Fjöldi">${Array.from({ length: 8 }, (_, i) => i + 1).map(k => `<button type="button" role="radio" data-act="onbcount" data-v="${k}" aria-checked="${n === k}">${k}</button>`).join("")}</div>
      <div class="onb-kids"><span>👶 <b>Lítil börn í barnastól</b><small>Þau svara ekki sjálf</small></span>
        <div class="stepper"><button type="button" data-act="onbkids" data-v="-1" aria-label="Færri" ${S.kids ? "" : "disabled"}>−</button><b>${S.kids}</b><button type="button" data-act="onbkids" data-v="1" aria-label="Fleiri" ${S.kids >= 4 ? "disabled" : ""}>+</button></div></div>
    </div>`;
    foot = onbFoot(onbBtn("Áfram"));
  }

  if (step === "table") {
    body = onbSay("<b>Hvernig er borðið</b> heima hjá ykkur?") + `
    <div class="card onb-tablecard">
      <div class="onb-table">${setupTable()}</div>
      <div class="onb-shapes" role="radiogroup" aria-label="Lögun">${Object.entries(SHAPES).map(([k, v]) => `<button type="button" class="shape" role="radio" data-act="onbshape" data-v="${k}" aria-checked="${S.shape === k}">${shapeIcon(k)}<span>${v.label}</span></button>`).join("")}</div>
      <div class="onb-woods" role="radiogroup" aria-label="Litur">${Object.entries(WOODS).map(([k, v]) => `<button type="button" class="woodopt" role="radio" data-act="onbwood" data-v="${k}" aria-checked="${S.wood === k}" aria-label="${v.label}"><i style="background:${v.top};border-color:${v.rim}"></i><span>${v.label}</span></button>`).join("")}</div>
    </div>`;
    foot = onbFoot(onbBtn("Áfram"));
  }

  if (step === "buddy") {
    const M = S.mascot;
    body = onbSay("Síðasta spurningin! <b>Eigið þið gæludýr?</b>", "Það fær sæti á forsíðunni og fagnar með ykkur.") + `
    <div class="onb-choice two">
      <button class="onb-card" data-act="onbpet" data-v="1" aria-pressed="${O.pet}"><span class="emo">🐾</span><b>Já!</b><small>Þú býrð það til næst</small></button>
      <button class="onb-card" data-act="onbpet" data-v="0" aria-pressed="${!O.pet}"><span class="emo">✨</span><b>Nei</b><small>Fáum krúttkarakter</small></button>
    </div>
    ${O.pet ? "" : `<div class="card onb-mcard">
      <div class="onb-masc">${mascotSVG(M, 96, { happy: true })}<b>${esc(M.name)}</b></div>
      <div class="avopts avscroll" data-key="onb-masc">${Object.entries(MASCOTS).map(([k, v]) => `<button type="button" class="avopt" role="radio" aria-checked="${M.type === k}" data-act="onbmasc" data-v="${k}">${mascotSVG({ type: k, color: v.color, deco: "none" }, 56, { anim: false })}<span>${v.label}</span></button>`).join("")}</div>
    </div>`}`;
    foot = onbFoot(onbBtn(UI.busy ? "Augnablik…" : O.pet ? "Áfram í gæludýrið" : "Stofna heimilið ✨", true, "onbcreatehh"));
  }

  if (step === "pet") return `<div class="onb-screen">${onbTop()}<div class="onb">${petEditHTML(true)}</div></div>`;

  if (step === "code") {
    body = onbSay("<b>Sláðu inn boðskóðann</b> sem þú fékkst frá fjölskyldunni.", "Hann er 6 stafir, t.d. A7K2Q9.") + `
    <input class="inp big code-inp" data-k="join" value="${esc(UI.join)}" placeholder="A7K2Q9" autocapitalize="characters" maxlength="8" aria-label="Boðskóði" autocomplete="off" enterkeyhint="go">
    ${demo ? `<p class="onb-note">🧪 Í prufuham virkar enginn alvöru kóði. Sláðu inn hvað sem er og þá gengur þú í sýnifjölskylduna. <button type="button" class="linkbtn inline" data-act="onbfill" data-k2="join" data-v="PRUFA1">Nota sýnikóða</button></p>` : ""}`;
    foot = onbFoot(onbBtn(UI.busy ? "Augnablik…" : "Ganga í heimilið", !!UI.join.trim(), "onbjoingo"));
  }

  if (step === "done") {
    const join = O.mode === "join", name = D ? D.household.name : S.name;
    const open = D ? D.members.filter(m => isOpenSeat(m) && m.kind !== "child").length : 0;
    body = `<section class="onb-done">
      <div class="hello-stage done-stage"><div class="onb-table">${D ? tableSVG(null, D.members, false, { shape: tableShape(), wood: tableWood() }) : ""}</div></div>
      <h1>${join ? "Velkomin!" : "Tilbúið!"} 🎉</h1>
      <p class="lede">${join ? `Nú ertu komin/n við borðið hjá <b>${esc(name)}</b>.` : `<b>${esc(name)}</b> er komið í gang.${open ? ` Nú vantar bara hin ${open}.` : ""}`}</p>
    </section>
    ${join || !open ? "" : `<div class="card onb-invite">
      <h2>💌 Bjóða hinum</h2>
      ${demo ? `<p class="lede">Sendu þennan kóða í hópspjallið. Hver og einn velur „Ég fékk boð“, slær inn kóðann og skrifar nafnið sitt. Kóðinn virkar þegar appið er tengt netinu (ekki í prufuham).</p>
        <div class="code faded">${esc(D ? D.household.invite_code : "")}</div>`
      : `<p class="lede">Sendu kóðann í hópspjallið. Hver og einn velur „Ég fékk boð“, slær inn kóðann og skrifar nafnið sitt.</p>
        <div class="code">${esc(D ? D.household.invite_code : "")}</div><button class="btn ghost" data-act="copycode">Afrita boð</button>`}
    </div>`}`;
    foot = onbFoot(`<button class="btn big" data-act="onbfinish">Byrja! ${ICON.go}</button>`);
  }
  return `<div class="onb-screen">${onbTop()}<div class="onb">${body}</div>${foot}</div>`;
}

const focusInp = () => setTimeout(() => app.querySelector(".onb .inp.big")?.focus(), 30);
function onbGo(step) { UI.err = ""; UI.onb.step = step; render(); if (step === "done") { lastPress = null; celebrate("cook"); } }
const nextOf = s => { const st = onbSteps(); return st[st.indexOf(s) + 1]; };
async function onbNextStep() {
  const O = UI.onb, S = UI.setup, me = meSetup();
  switch (O.step) {
    case "home": if (!S.name.trim()) return; onbGo("me"); focusInp(); return;
    case "me": if (!me.name.trim()) return; onbGo("fig"); return;
    case "whoami": if (!UI.me) return; onbGo(nextOf("whoami")); if (O.openSeat) focusInp(); return;
    case "fig": if (O.mode === "join") return onbJoinFinish(); onbGo("count"); return;
    case "count": onbGo("table"); return;
    case "table": onbGo("buddy"); return;
  }
}
async function onbCreate() {
  const S = UI.setup, me = meSetup(), ms = setupMembers();
  const adults = ms.filter(m => m.kind !== "child").map(m => m.id);
  const ev = evenPositions(adults.length, S.shape);
  UI.busy = true; UI.err = ""; render();
  try {
    await store.createHousehold(S.name.trim(), ms.map(m => ({ id: m.id, name: m.name, initials: m.initials, seat: m.seat, kind: m.kind, guardians: m.guardians, is_admin: m.is_admin, ...(m.placeholder ? { placeholder: true } : {}) })));
    if (me.avatar) await store.setAvatar(me.id, { ...me.avatar });
    await store.saveTable(S.shape, S.wood, adults.map((id, i) => ({ id, seat: i, seat_pos: Math.round(ev[i] * 10000) / 10000 })));
    if (!UI.onb.pet) { const M = S.mascot; await store.setMascot({ type: M.type, color: M.color, deco: M.deco || "none", name: M.name || "Lúlli" }); }
    ls.set("km-me-" + store.householdId(), me.id);
    UI.busy = false; await reload();
    if (UI.onb.pet) { UI.pet = { id: uid(), household_id: D.household.id, name: "", kind: "dog", color: PET_COLORS[2], pattern: "none", archived: false }; UI.petStep = "kind"; UI.petDelAsk = false; }
    onbGo(UI.onb.pet ? "pet" : "done");
  } catch (e) { console.error(e); UI.busy = false; UI.err = e.message || "Tókst ekki að stofna heimilið."; render(); }
}
async function onbJoin() {
  const code = UI.join.trim(); if (!code) return;
  UI.busy = true; UI.err = ""; render();
  try {
    // Í prufuham er enginn netþjónn: þá gengurðu í sýnifjölskylduna (með einu lausu sæti) svo hægt sé að prófa ferlið.
    if (store.mode === "local") {
      await seedDemo();
      const hid = store.householdId();
      await store.bulk(mem => mem.members.push({ id: uid(), household_id: hid, name: "Sæti 9", initials: "S9", seat: 9, kind: "person", guardians: [], is_admin: false, placeholder: true, archived: false }));
      await reload();
    } else { await store.joinHousehold(code); await reload(); }
    UI.busy = false; UI.join = ""; UI.me = ""; onbGo("whoami");
  } catch (e) { UI.busy = false; UI.err = e.message || "Kóðinn fannst ekki."; render(); }
}
async function onbJoinFinish(skipFig) {
  const O = UI.onb, me = meSetup(), mid = UI.me;
  try {
    if (O.openSeat && me.name.trim()) {
      const nm = me.name.trim();
      await store.updateMember(mid, { name: nm, initials: initialsOf(nm), placeholder: false });
      const m = memberById(mid); if (m) { m.name = nm; m.initials = initialsOf(nm); m.placeholder = false; }
    }
    if (!skipFig && me.avatar) { const av = { ...me.avatar }; await store.setAvatar(mid, av); const m = memberById(mid); if (m) m.avatar = av; }
  } catch (e) { console.error(e); }
  onbGo("done");
}
// Borði á forsíðunni á meðan prufuheimili úr nýskráningunni er í notkun
function testBanner() {
  if (!testRun()) return "";
  return `<div class="banner fake">🧪 <b>Þetta er prufuheimili úr nýskráningunni.</b> Fjölskyldan þín er geymd á meðan.
    <div class="chips" style="margin-top:8px"><button type="button" class="chip on" data-act="onbrestore">🏡 Fara aftur í fjölskylduna mína</button>
    <button type="button" class="chip" data-act="onbkeep">${UI.onbKeepAsk ? "Ýttu aftur: gamla fjölskyldan hverfur" : "Halda þessu heimili"}</button></div></div>`;
}

/* ----- Aðalskjár ----- */
function dayLabel(k, i) {
  const d = fromKey(k);
  return { top: i === 0 ? "Í dag" : i === 1 ? "Á morgun" : WD[d.getDay()], bot: fmtDate(k) };
}
function heroTitle(k) {
  const i = DATES.indexOf(k);
  return i === 0 ? "Í kvöld" : i === 1 ? "Annað kvöld" : EVE[fromKey(k).getDay()];
}
// "í kvöld", "annað kvöld", "á fimmtudaginn"
function whenTxt(k) {
  const i = DATES.indexOf(k);
  return i === 0 ? "í kvöld" : i === 1 ? "annað kvöld" : "á " + WDFULL[fromKey(k).getDay()].replace(/ur$/, "inn");
}
// Stjórnandi (t.d. mamma) sér og breytir öllum. Ef enginn er stjórnandi sjá allir alla.
// Einn stjórnandi. Ef enginn er merktur (t.d. eldra heimili) er sá í fyrsta sæti stjórnandi.
const adminId = () => { const ppl = D.members.filter(m => m.kind !== "child"); return (ppl.find(p => p.is_admin) || ppl[0] || {}).id; };
const hasAdmin = () => true;
const isAdminMe = () => !!UI.me && UI.me === adminId();
// Fígúra ef hún er til, annars upphafsstafir.
// Allir fá fígúru. Ef hún hefur ekki verið búin til fær manneskjan sjálfgefna (alltaf þá sömu).
const figOf = p => (p && p.avatar) || randomAvatar(p ? p.id : "x");
// Kóróna í kvöld: sá sem fékk óskina sína uppfyllta
function crownFor(id, k = UI.sel) {
  const menu = (D.meta[k] || {}).menu; if (!menu) return false;
  const idea = D.ideas.find(i => i.slug === slug(menu));
  return !!idea && wantsOf(idea.id, k).includes(id);
}
function avHTML(p, cls = "", inner = "", mood, anim) {
  return `<span class="av fig ${cls}">${avatarSVG(figOf(p), 64, { crown: p && crownFor(p.id), mood, anim })}${inner}</span>`;
}
function miniAv(p, me) {
  return `<i class="mini fig${me ? " me" : ""}" title="${esc(p.name)}">${avatarSVG(figOf(p), 22)}</i>`;
}
const ICON = {
  in:   `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
  late: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>`,
  out:  `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>`,
  back: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>`,
  go:   `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>`
};
// Þægilegt tímaval fyrir kvöldmatinn: pikkað, ekkert skrun
const DINNER_TIMES = ["17:00", "17:15", "17:30", "17:45", "18:00", "18:15", "18:30", "18:45", "19:00", "19:15", "19:30", "19:45", "20:00", "20:15", "20:30", "20:45"];
const TIMES = ["17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"];
const NOTES = ["Æfing", "Vinna", "Skóli", "Hjá vini"];

const GEAR = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg>`;
// Haus forsíðunnar: hvaða kvöld, og fígúran mín sem opnar allt hitt
function homeTop(k, me) {
  const t = heroTitle(k);
  return `<header class="htop"><h1 class="${t.length > 12 ? "long" : ""}">${t}<span class="dot">.</span></h1>
    ${me ? `<button type="button" class="avbtn mebtn" data-act="openme" aria-label="${esc(me.name)}: fígúran mín, vikan og stillingar">${avHTML(me)}</button>`
      : `<button type="button" class="iconbtn" data-act="settings" aria-label="Stillingar">${GEAR}</button>`}
  </header>` + testBanner();
}

/* ----- Stikan neðst ----- */
// Fimm litlar persónur: sofa þangað til ýtt er á þær, þá vakna þær og hoppa upp í litaðan hring.
const NAV_FACE = (x, y, on) => on
  ? `<g class="nface"><circle cx="${x - 5}" cy="${y}" r="1.9" fill="#10231B" stroke="none"/><circle cx="${x + 5}" cy="${y}" r="1.9" fill="#10231B" stroke="none"/><path d="M${x - 3} ${y + 3.2}q3 3.4 6 0" stroke-width="1.9"/></g>`
  : `<g class="nface"><path d="M${x - 7} ${y}q2 1.8 4 0M${x + 3} ${y}q2 1.8 4 0" stroke-width="1.7"/><path d="M${x - 1.5} ${y + 4}h3" stroke-width="1.7"/></g>`;
const NAV_ART = {
  main: on => `<path d="M9 11v9M6 11v5a3 3 0 0 0 6 0v-5M9 20v17M40 37V11c-4 2-5 8-4 14h4"/><circle cx="24" cy="25" r="13" fill="#FFFDF8"/><circle cx="24" cy="25" r="9.5" fill="#C9EFD9" stroke-width="1.4"/>${NAV_FACE(24, 23.5, on)}`,
  menu: on => `<rect x="8" y="11" width="32" height="28" rx="6" fill="#FFFDF8"/><path d="M8 19v-2a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v2z" fill="#6FBFF5"/><path d="M16 7.5v6M32 7.5v6"/>${NAV_FACE(24, 27, on)}`,
  wish: on => `<path d="M24 40S7 30.5 7 18.8C7 13 11.2 9 16.2 9c3.4 0 6.2 1.8 7.8 4.6C25.6 10.8 28.4 9 31.8 9 36.8 9 41 13 41 18.8 41 30.5 24 40 24 40z" fill="#FF8FAB"/>${NAV_FACE(24, 21.5, on)}`,
  cart: on => `<path d="M14 21l3-11 6 11z" fill="#FF9A3D"/><path d="M17 10c-2-2-3.5-2.5-5-2M17 10c0-2.5 1-4 2.5-4.5" stroke="#0E8F62"/><path d="M27 21l6-12.5c1.5-2.5 5.2-.700 4.2 2L33.5 21z" fill="#F3C98B"/><path d="M7 21h34l-3.2 15.5A4 4 0 0 1 33.9 40H14.1a4 4 0 0 1-3.9-3.5z" fill="#FFD24A"/>${NAV_FACE(24, 28.5, on)}`,
  stats: on => `<path d="M13 13H7c0 7 2.5 11 8 11.5M35 13h6c0 7-2.5 11-8 11.5" fill="none"/><path d="M24 31v5" /><path d="M16 40.5a4.5 4.5 0 0 1 4.5-4.5h7a4.5 4.5 0 0 1 4.5 4.5z" fill="#6FBFF5"/><path d="M12.5 8h23v11.5a11.5 11.5 0 0 1-23 0z" fill="#FFB27A"/>${NAV_FACE(24, 17.5, on)}`
};
const NAV_TABS = [["main", "Í kvöld"], ["menu", "Matseðill"], ["wish", "Óskir"], ["cart", "Innkaup"], ["stats", "Tölur"]];
function navHTML() {
  if (!D || !NAV_TABS.some(t => t[0] === UI.view)) return "";
  const waiting = isAdminMe() ? newAsks().length : 0; // innkaupaóskir sem bíða eftir svari
  return `<nav class="bnav" aria-label="Aðalvalmynd"><div>${NAV_TABS.map(([v, l]) => { const on = UI.view === v;
    return `<button type="button" class="n-${v}" data-act="nav" data-v="${v}"${on ? ` aria-current="page"` : ""}><i><svg viewBox="0 0 48 48" width="46" height="46" fill="none" stroke="#10231B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAV_ART[v](on)}</svg></i><span>${l}</span>${v === "cart" && waiting ? `<em class="nbadge" aria-label="${waiting} ${waiting === 1 ? "ósk bíður" : "óskir bíða"}">${waiting}</em>` : ""}</button>`; }).join("")}</div></nav>`;
}

// Stóru takkarnir þrír: Í mat / Seint / Ekki
function bigChoice(act, attrs, s, plan) {
  return `<div class="choice${plan ? " plan" : ""}" role="group">` + ["in", "late", "out"].map(v =>
    `<button type="button" class="c-${v}" data-act="${act}" ${attrs} data-s="${v}" aria-pressed="${s === v}">${ICON[v]}<span>${QLBL[v]}</span></button>`).join("") + `</div>`;
}
// Tímar sem pikkað er á, í stað þess að slá inn
function timeChips(act, attrs, cur) {
  return `<div class="chips" role="group" aria-label="Kemur kl.">` + TIMES.map(t =>
    `<button type="button" class="tchip" data-act="${act}" ${attrs} data-t="${t}" aria-pressed="${cur === t}">${t}</button>`).join("") + `</div>`;
}
function noteChips(act, attrs, cur) {
  return `<div class="chips" role="group" aria-label="Ástæða">` + NOTES.map(n =>
    `<button type="button" class="tchip soft" data-act="${act}" ${attrs} data-n="${n}" aria-pressed="${cur === n}">${n}</button>`).join("") + `</div>`;
}

/* ----- Forsíðan ----- */
// Svarar þremur spurningum: Hvað er í matinn? Kemur þú? Hverjir koma?
// Allt annað er í stikunni neðst eða opnast með því að ýta á fígúruna sína, réttinn eða manneskju við borðið.
function mainHTML() {
  const k = UI.sel, sm = summary(k), me = UI.me && memberById(UI.me);
  const sheets = (UI.settings ? settingsHTML() : "") + (UI.guest ? guestSheetHTML() : "")
    + (UI.menuPick ? menuPickHTML(UI.menuPick) : "") + (me && UI.meOpen ? meSheetHTML(me) : "")
    + (isAdminMe() && UI.eve ? eveSheetHTML(k) : "") + (isAdminMe() && UI.who ? whoSheetHTML(k) : "") + (UI.wearOpen ? wearSheetHTML() : "");
  return homeTop(k, me) + recapBanner() + dishDaysHTML(k) + petBoxHTML(k) + dinnerHTML(k)
    + (me ? answerHTML(k, me) : `<section class="answer"><h2>Hver ert þú?</h2>
      <p class="lede">Veldu nafnið þitt. Síminn man það.</p>${whoGridHTML()}</section>`)
    + tableCardHTML(k, sm) + sheets;
}
const whoGridHTML = () => `<div class="who-grid">${persons().map(p => `<button type="button" class="who-btn" data-act="pickme" data-id="${p.id}" aria-pressed="${p.id === UI.me}">${avHTML(p)}${esc(p.name)}</button>`).join("")}</div>`;

// Dagarnir og matseðillinn í einni röð
function dishDaysHTML(k) {
  return `<nav class="ddays" aria-label="Dagar">${DATES.map((d, i) => { const m = menuOf(d), l = dayLabel(d, i);
    return `<button type="button" class="wm-d${m ? " set" : ""}${d === k ? " on" : ""}${isLeft(d) ? " left" : ""}" data-act="day" data-date="${d}" aria-pressed="${d === k}" aria-label="${l.top} ${l.bot}: ${m ? esc(m) : "ekki ákveðið"}"><i>${m ? dishPic(ideaOf(m) || { name: m }) : "?"}</i><b>${i === 0 ? "Í dag" : WD[fromKey(d).getDay()]}</b></button>`; }).join("")}</nav>`;
}

// Mitt svar: spurning þar til svarað er, svo bara ein lína
function answerHTML(k, me) {
  const e = eff(me.id, k), h = e.hint, open = UI.ansOpen === k;
  const nudge = e.src !== "day" ? nudgesFor(me.id, k).filter(n => !n.seen).at(-1) : null, from = nudge && memberById(nudge.from_id);
  const bell = nudge ? `<div class="nudge-banner" role="status"><span class="bell">🔔</span><span><b>${esc(from ? from.name : "Einhver")} minnir þig á að svara</b><small>Sent kl. ${hhmm(nudge.created_at)}</small></span><button type="button" class="xbtn" data-act="nudgeok" aria-label="Loka">✕</button></div>` : "";
  const times = `<p class="sublabel">Hvenær kemurðu?</p>${timeChips("tchip", `data-p="${me.id}"`, e.t)}`;
  if (e.src === "day" && !open) return `<section class="answer mycard done">
    <div class="ansline"><span class="tick ${e.s}">${ICON[e.s]}</span>
      <span class="anstxt"><b>${{ in: "Þú kemur í mat", late: "Þú kemur seint", out: "Þú ert ekki í mat" }[e.s]}${e.s === "late" && e.t ? ", kl.\u00a0" + esc(e.t) : ""}</b>${e.n ? `<small>${esc(e.n)}</small>` : ""}</span>
      <button type="button" class="linkbtn" data-act="ansopen">Breyta</button></div>
    ${e.s === "late" && !e.t ? times : ""}
  </section>`;
  const plan = e.src === "plan" ? LBLLONG[h.status] + (h.status === "late" && h.late_time ? " kl. " + h.late_time : "") + (h.note ? " (" + h.note + ")" : "") : "";
  return bell + `<section class="answer mycard">
    <h2>Kemur þú í mat?</h2>
    ${plan ? `<div class="planbox"><span><small>Samkvæmt vikuplani</small><b>${esc(plan)}</b></span><button type="button" class="btn sm" data-act="confirm" data-p="${me.id}">Staðfesta</button></div>` : ""}
    ${bigChoice("st", `data-p="${me.id}"`, e.s, e.src === "plan")}
    ${open && e.src === "day" ? `${e.s === "late" ? times : ""}
      ${e.s === "late" || e.s === "out" ? `<input class="inp note" type="text" aria-label="Athugasemd" placeholder="Athugasemd (má sleppa)" data-k="n:${me.id}" value="${esc(e.n)}">` : ""}
      <div class="ansend"><button type="button" class="linkbtn" data-act="reset" data-p="${me.id}">${h ? "Fara aftur í vikuplanið" : "Taka svarið til baka"}</button><button type="button" class="linkbtn" data-act="ansclose">Loka</button></div>` : ""}
  </section>`;
}

// Við borðið: hverjir koma. Stjórnandinn ýtir á manneskju til að skrá hana eða minna hana á.
function tableCardHTML(k, sm) {
  const admin = isAdminMe(), plates = sm.in.length + sm.late.length + guestCount(k), miss = admin ? missingList(k) : [];
  const late = sm.late.filter(x => x.e.t).map(({ p, e }) => esc(p.name) + " kemur kl. " + esc(e.t));
  const told = miss.length && miss.every(({ p }) => lastNudge(p.id, k));
  return `<section class="hero tcard" aria-live="polite">
    <div class="thead"><h2>Við borðið</h2><button type="button" class="addguest" data-act="guestnew" data-date="${k}">+ Gestur</button><span class="plates"><b>${plates}</b> ${plural(plates)}</span></div>
    ${guestsOf(k).length ? guestRowHTML(k, true) : ""}
    ${tableSVG(k, null, admin)}
    ${late.length ? `<p class="latenote">${late.join(" · ")}</p>` : ""}
    ${miss.length ? `<div class="missline"><span>${miss.length} ${miss.length === 1 ? "á" : "eiga"} eftir að svara</span><button type="button" class="linkbtn" data-act="nudgeall">${told ? "Minna aftur" : "Minna á"}</button></div>` : ""}
  </section>`;
}

/* ----- Blöð sem opnast af forsíðunni ----- */
const sheetTop = (title, close) => `<div class="sethead"><h2>${title}</h2><button type="button" class="iconbtn sm" data-act="${close}" aria-label="Loka">${ICON.out}</button></div>`;
const goRow = (act, ico, label, sub) => `<button type="button" class="setrow go" data-act="${act}"><span class="sico">${ico}</span><span class="stxt"><b>${label}</b><small>${sub}</small></span>${ICON.go}</button>`;
// Ýtt á fígúruna sína: allt sem þarf ekki að sjást á hverju kvöldi
function meSheetHTML(me) {
  if (UI.meSwitch) return `<div class="sheet" data-act="meclose"><div class="card" data-stop>${sheetTop("Hver ert þú?", "meclose")}${whoGridHTML()}</div></div>`;
  return `<div class="sheet" data-act="meclose"><div class="card mesheet" data-stop>${sheetTop(esc(me.name), "meclose")}
    <div class="setgroup">
      ${goRow("openavatar", avatarSVG(figOf(me), 34), "Breyta fígúrunni", "Hár, föt og bakgrunnur")}
      ${goRow("openweek", "🗓️", isAdminMe() ? "Vikan" : "Vikan mín", "Æfingar og fastir dagar")}
      ${goRow("meswitch", "👋", "Skipta um manneskju", "Ef fleiri nota þennan síma")}
      ${goRow("settings", "⚙️", "Stillingar", "Fólk, ofnæmi, borðið og útlit")}
    </div>
    ${store.mode === "local" ? `<p class="lede small mode"><b>Prufuhamur</b>: allt vistast bara í þessum vafra.</p>` : ""}
  </div></div>`;
}
// „Breyta“ á réttinum: rétturinn, tíminn, afgangar og skilaboð í hópinn (bara stjórnandinn)
function eveSheetHTML(k) {
  const meta = D.meta[k] || {}, m = menuOf(k);
  return `<div class="sheet" data-act="eveclose"><div class="card kvold" data-stop>${sheetTop(heroTitle(k), "eveclose")}
    <div class="field"><label for="menu">Í matinn</label><input id="menu" class="inp" type="text" data-k="menu" placeholder="t.d. fiskur og kartöflur" value="${esc(meta.menu)}" autocomplete="off"></div>
    <button type="button" class="btn ghost" data-act="menupick" data-date="${k}">Velja úr réttunum</button>
    <p class="sublabel">Matur kl. ${meta.dinner_time ? `<b class="tpick-cur">${esc(meta.dinner_time)}</b>` : ""}</p>
    <div class="tgrid trow" role="radiogroup" aria-label="Matur kl.">${DINNER_TIMES.map(t => `<button type="button" class="tchip${t.endsWith(":00") ? " hour" : ""}" role="radio" data-act="dtime" data-t="${t}" aria-checked="${meta.dinner_time === t}" aria-pressed="${meta.dinner_time === t}">${t}</button>`).join("")}</div>
    ${meta.dinner_time ? `<button type="button" class="linkbtn" data-act="dtime" data-t="">Hreinsa tíma</button>` : ""}
    ${leftInRowHTML(k)}${m ? leftRowHTML(k) : ""}
    <div class="actions"><button class="btn ghost" type="button" data-act="copy">Afrita skilaboð fyrir hópinn</button>${UI.copyMsg ? `<span class="copied">${esc(UI.copyMsg)}</span>` : ""}</div>
    ${UI.fallback ? `<textarea class="fallback" readonly aria-label="Skilaboð til að afrita">${esc(UI.fallback)}</textarea>` : ""}
  </div></div>`;
}
// Ýtt á manneskju við borðið: svara fyrir hana eða minna hana á (bara stjórnandinn)
function whoSheetHTML(k) {
  const p = memberById(UI.who); if (!p) return "";
  const e = eff(p.id, k), ln = lastNudge(p.id, k);
  const txt = e.s === "none" ? "Hefur ekki svarað" : LBLLONG[e.s] + (e.s === "late" && e.t ? " kl. " + e.t : "") + (e.n ? " · " + e.n : "") + (e.src === "plan" ? " · samkvæmt vikuplani" : "");
  return `<div class="sheet" data-act="whoclose"><div class="card whosheet" data-stop>${sheetTop(esc(p.name), "whoclose")}
    <div class="whohead">${avHTML(p)}<span>${esc(txt)}<small>${heroTitle(k)}</small></span></div>
    ${bigChoice("st", `data-p="${p.id}"`, e.s, e.src === "plan")}
    ${e.s === "late" ? `<p class="sublabel">Kemur kl.</p>${timeChips("tchip", `data-p="${p.id}"`, e.t)}` : ""}
    ${e.src === "day" ? `<button type="button" class="linkbtn" data-act="reset" data-p="${p.id}">Taka svarið til baka</button>`
      : `<button type="button" class="btn ghost" data-act="nudge" data-id="${p.id}">🔔 ${ln ? "Minna aftur" : "Senda áminningu"}</button>${ln ? `<p class="lede small">Áminning send kl. ${hhmm(ln.created_at)}${ln.seen ? ", búið að sjá hana" : ""}.</p>` : ""}`}
  </div></div>`;
}
// "Í matinn í kvöld": birtist öllum þegar stjórnandinn hefur valið rétt.
// Diskurinn úr tákninu, hugsi: „hvað ætli verði í matinn?“
const PLATE_THINK = `<svg viewBox="4 6 56 56" width="60" height="60" aria-hidden="true">
  <circle cx="30" cy="36" r="22" fill="#fff" stroke="#E4DDFF" stroke-width="2"/><circle cx="30" cy="36" r="15.5" fill="#F4F1FF" stroke="#E4DDFF" stroke-width="1.5"/>
  <g class="peye" fill="#2B2033"><ellipse cx="25" cy="33" rx="2.4" ry="3"/><ellipse cx="35" cy="33" rx="2.4" ry="3"/></g>
  <circle cx="24.3" cy="31.8" r=".9" fill="#fff"/><circle cx="34.3" cy="31.8" r=".9" fill="#fff"/>
  <ellipse cx="21" cy="39" rx="3" ry="1.8" fill="#FF8FB8" opacity=".7"/><ellipse cx="39" cy="39" rx="3" ry="1.8" fill="#FF8FB8" opacity=".7"/>
  <ellipse cx="30" cy="41" rx="2.2" ry="2.6" fill="#2B2033"/>
  <g class="qmark"><circle cx="52" cy="12" r="9.5" fill="#0E9467"/><text x="52" y="12.5" fill="#fff" font-family="Bricolage Grotesque,system-ui" font-weight="800" font-size="13" text-anchor="middle" dominant-baseline="central">?</text></g>
</svg>`;
function dinnerHTML(k) {
  const meta = D.meta[k] || {}, boss = isAdminMe();
  if (!meta.menu) {
    const a = memberById(adminId());
    return `<button type="button" class="dinner empty" data-act="${boss ? "menupick" : "openwish"}" data-date="${k}">
      <span class="plate think">${PLATE_THINK}</span>
      <div class="dtxt"><b>Ekki ákveðið enn</b>
      <span>${meta.dinner_time ? "Kl. " + esc(meta.dinner_time) + ". " : ""}${boss ? "Ýttu hér til að velja rétt" : (a ? esc(a.name) + " á eftir að velja. " : "") + "Óskaðu þér einhvers!"}</span></div>
    </button>` + leftLineHTML(k);
  }
  const idea = ideaOf(meta.menu), mine = UI.me && idea && wantsOf(idea.id, k).includes(UI.me), left = !!meta.leftover, LA = leftAt(k);
  const seenKey = "km-seen-" + k + "-" + slug(meta.menu), fresh = !left && ls.get(seenKey) !== "1";
  if (fresh) ls.set(seenKey, "1");
  const info = [left ? "♻️ Afgangar" : "", meta.dinner_time ? "Kl. " + esc(meta.dinner_time) : left ? "" : "Tími kemur síðar", boss ? `<button type="button" class="dedit" data-act="eveopen">Breyta</button>` : ""].filter(Boolean).join(" · ");
  return `<section class="dinner${left ? " left" : ""}${fresh ? " fresh" : ""}" aria-label="Í matinn" data-act="opendish" data-slug="${esc(slug(meta.menu))}">
    <span class="sparks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
    <span class="plate">${dishPic(idea || { name: meta.menu })}</span>
    <div class="dtxt">
      <button type="button" class="dname" data-act="opendish" data-slug="${esc(slug(meta.menu))}"><b>${esc(meta.menu)}</b></button>
      <span>${info}</span>
      ${LA && LA.use !== "lunch" ? `<em class="withleft">${esc([LA.use === "with" ? "+ ♻️ " + LA.dish : "", LA.n ? amtTxt(LA.n) : "", leftWhoTxt(LA)].filter(Boolean).join(" · "))}</em>` : ""}
      ${mine ? `<em class="wishok">Óskin þín rættist! ♥</em>` : ""}
    </div>
  </section>` + leftLineHTML(k) + (dinnerOver(k) ? leftRowHTML(k) : "");
}
// Hálftíma eftir að maturinn byrjar er tímabært að spyrja um afganga á forsíðunni
function dinnerOver(k) {
  if (k !== TODAY) return false;
  const [h, m] = ((D.meta[k] || {}).dinner_time || "18:30").split(":").map(Number), n = new Date();
  return n.getHours() * 60 + n.getMinutes() >= h * 60 + m + 30;
}

/* ----- Afgangar ----- */
// Stjórnandinn skráir afganga af rétti á einhvern næstu daga og getur breytt því hvenær sem er.
// Allt er geymt á deginum sem afgangarnir eru borðaðir, í day_meta.left_info:
//   { dish, from: dagurinn sem var eldað, use, n: skammtar (0 = nóg fyrir alla), who: [auðkenni] (tómt = allir), moved: { name, to } }
// use: "dinner" = kvöldmaturinn (leftover), "with" = með öðrum mat (left_with), "lunch" = nesti eða hádegismatur.
// Afgangar fara ekki í innkaupalistann og teljast ekki sem nýr eldaður réttur.
const isLeft = k => !!(D.meta[k] || {}).leftover && !!menuOf(k);
const nextDay = k => { const n = addDays(k, 1); return DATES.includes(n) ? n : null; };
const dayWord = d => DATES.indexOf(d) === 1 ? "á morgun" : whenTxt(d);
const leftWith = k => (D.meta[k] || {}).left_with || "";
const LEFT_DAYS = 3; // afgangar geymast í mesta lagi þrjá daga í ísskáp
const LEFT_USES = [["dinner", "🍽️", "Kvöldmatur"], ["with", "🍲", "Með öðrum mat"], ["lunch", "🥪", "Nesti eða hádegi"]];
const amtTxt = n => n ? n + (n === 1 ? " skammtur" : " skammtar") : "nóg fyrir alla";
const listAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " og " + a.at(-1);
const eatersAll = () => [...persons(), ...kids()];
// Afgangar sem á að borða á degi k. Eldri skráningar hafa ekki left_info og fá sjálfgefin gildi.
function leftAt(k) {
  const m = D.meta[k] || {}, i = m.left_info;
  const base = { from: addDays(k, -1), n: 0, who: [] };
  if (isLeft(k)) return { ...base, ...(i && i.use === "dinner" ? i : {}), use: "dinner", dish: m.menu };
  if (m.left_with) return { ...base, ...(i && i.use === "with" ? i : {}), use: "with", dish: m.left_with };
  return i && i.use === "lunch" ? { ...base, ...i } : null;
}
// Dagurinn sem afgangarnir af kvöldmat dags k eru skráðir á
const leftOf = k => DATES.find(d => { const a = d > k && leftAt(d); return a && a.from === k && slug(a.dish) === slug(menuOf(k)); }) || null;
// Dagar sem koma til greina: næstu þrír, nema aðrir afgangar séu þar fyrir
const leftDays = (from, edit) => Array.from({ length: LEFT_DAYS }, (_, i) => addDays(from, i + 1)).filter(d => DATES.includes(d) && (d === edit || !leftAt(d)));
// Hvað var í matinn daginn áður? Gærdagurinn kemur úr sögunni, svo það má líka skrá afganga morguninn eftir.
function leftSources(k) {
  const from = addDays(k, -1), past = from < TODAY && HIST && HIST.meta.find(m => m.date === from);
  const dish = from < TODAY ? (past && !past.leftover ? past.menu : "") : isLeft(from) ? "" : menuOf(from);
  return dish && !DATES.some(d => (leftAt(d) || {}).from === from) ? [{ from, dish }] : [];
}
function leftWhoTxt(a) {
  const who = a.who.map(memberById).filter(Boolean);
  if (who.length === 1 && who[0].id === UI.me) return "Handa þér ♥";
  if (who.length) return listAnd(who.map(p => p.name)) + (who.length === 1 ? " fær afgangana" : " fá afgangana");
  return a.n && a.n < persons().length ? "Fyrstur kemur, fyrstur fær" : "";
}
// Hve margir borða afganga í staðinn fyrir réttinn þennan dag (minnkar innkaupin)
function leftEaters(k) {
  const a = leftAt(k); if (!a || a.use !== "with") return 0;
  const who = a.who.filter(id => { const p = memberById(id); return p && p.kind !== "child" && eff(id, k).s !== "out"; }).length;
  return a.who.length ? (a.n ? Math.min(a.n, who) : who) : a.n;
}
const leftUseTxt = (a, d) => { const w = d === TODAY && a.use === "lunch" ? "í dag" : dayWord(d);
  return a.use === "lunch" ? "í nesti " + w : a.use === "with" ? "með matnum " + w : "í matinn " + w; };
const leftRow = (d, a) => `<div class="leftrow on" role="status"><span>♻️ ${esc(a.dish)}: afgangar ${leftUseTxt(a, d)}<small>${esc([amtTxt(a.n).replace(/^./, x => x.toUpperCase()), leftWhoTxt(a)].filter(Boolean).join(" · "))}</small></span><button type="button" class="linkbtn" data-act="leftedit" data-date="${d}">Breyta</button></div>`;
// Kvöldið sem var eldað: bjóða að skrá afganga, eða sýna hvað var valið
function leftRowHTML(k) {
  if (!menuOf(k) || !isAdminMe()) return "";
  const d = leftOf(k); if (d) return leftRow(d, leftAt(d));
  if (isLeft(k) || !leftDays(k).length) return "";
  return `<div class="leftrow"><button type="button" class="leftbtn" data-act="leftask" data-date="${k}"><span aria-hidden="true">♻️</span> Verða afgangar?</button></div>`;
}
// Dagurinn sem afgangarnir eru borðaðir (bara stjórnandinn)
const leftInRowHTML = k => { const a = isAdminMe() && leftAt(k); return a ? leftRow(k, a) : ""; };
// Ein lína fyrir alla á forsíðunni þegar afgangarnir sjást ekki á réttinum sjálfum
function leftLineHTML(k) {
  const a = leftAt(k); if (!a || (a.use !== "lunch" && menuOf(k))) return "";
  const txt = [a.n ? amtTxt(a.n) : "", leftWhoTxt(a)].filter(Boolean).join(" · ");
  return `<div class="leftrow on"><span>${a.use === "lunch" ? "🥪 Í nesti eða hádegismat" : "♻️ Afgangar með matnum"}: ${esc(a.dish)}${txt ? `<small>${esc(txt)}</small>` : ""}</span>${isAdminMe() ? `<button type="button" class="linkbtn" data-act="leftedit" data-date="${k}">Breyta</button>` : ""}</div>`;
}
// Fyrsti auði dagurinn eftir dag k (til að færa rétt sem víkur fyrir afgöngum)
const freeAfter = k => DATES.find(d => d > k && !menuOf(d)) || null;
function openLeft(from, to, ask) {
  const days = leftDays(from); if (!days.length) return;
  const dish = menuOf(from) || (leftSources(addDays(from, 1))[0] || {}).dish; if (!dish) return;
  const d = days.includes(to) ? to : days[0], use = menuOf(d) ? "with" : "dinner";
  UI.left = { from, dish, to: d, use, n: use === "dinner" ? 0 : 2, nSet: false, who: [], disp: "move", edit: "", ask: !!ask };
}
function editLeft(d) {
  const a = leftAt(d); if (!a) return;
  UI.left = { from: a.from, dish: a.dish, to: d, use: a.use, n: a.n, nSet: true, who: [...a.who], disp: a.moved && !a.moved.to ? "drop" : "move", moved: a.moved, edit: d, ask: false };
}
function leftSheetHTML() {
  const L = UI.left, days = leftDays(L.from, L.edit);
  // Rétturinn sem er á deginum, eða sem vék fyrir afgöngunum þegar þeir voru skráðir
  const other = L.edit === L.to && isLeft(L.to) ? (L.moved || {}).name || "" : menuOf(L.to);
  const free = L.edit === L.to && L.moved && L.moved.to ? L.moved.to : freeAfter(L.to);
  const pr = summary(L.to), coming = pr.in.length + pr.late.length || persons().filter(p => eff(p.id, L.to).s !== "out").length;
  const hint = L.who.length && L.n && L.n < L.who.length ? `${amtTxt(L.n)} en ${L.who.length} valin. Það gæti orðið lítið á mann.`
    : L.use === "dinner" && L.who.length ? "Þá vantar mat handa hinum. „Með öðrum mat“ gæti hentað betur."
    : L.use === "dinner" && L.n && L.n < coming ? `Dugar fyrir ${L.n} af ${coming}. Veldu „Með öðrum mat“ ef þið þurfið meira.`
    : L.use === "with" && (L.n || L.who.length) ? "Innkaupalistinn minnkar um það sem afgangarnir duga fyrir."
    : L.use === "with" && !other ? "Þú velur réttinn sem er með á eftir." : "";
  const chip = (act, v, on, l) => `<button type="button" class="tchip soft" data-act="${act}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
  return `<div class="sheet" data-act="leftclose"><div class="card left-sheet" data-stop>
    <div class="sethead"><h2>${L.edit ? "Breyta afgöngum" : L.ask ? "Urðu afgangar?" : "Afgangar"}</h2><button type="button" class="iconbtn sm" data-act="leftclose" aria-label="Loka">${ICON.out}</button></div>
    <div class="ls-dish"><span class="emo-big">${dishPic(ideaOf(L.dish) || { name: L.dish })}<i class="left-badge" aria-hidden="true">♻️</i></span><b>${esc(L.dish)}</b></div>
    ${L.ask ? `<button type="button" class="btn ghost block ls-none" data-act="leftclose">Nei, allt kláraðist</button>` : ""}
    <p class="sublabel">Í hvað fara þeir?</p>
    <div class="ls-uses">${LEFT_USES.map(([v, e, l]) => `<button type="button" class="ls-use" data-act="leftuse" data-v="${v}" aria-pressed="${L.use === v}"><span aria-hidden="true">${e}</span><b>${l}</b></button>`).join("")}</div>
    <p class="sublabel">Hvenær?</p>
    <div class="chips">${days.map(d => chip("leftto", d, d === L.to, d === TODAY ? "Í dag" : DATES.indexOf(d) === 1 ? "Á morgun" : WDFULL[fromKey(d).getDay()].replace(/ur$/, "").replace(/^./, x => x.toUpperCase()))).join("")}</div>
    ${L.use === "dinner" && other && slug(other) !== slug(L.dish) ? `<div class="ls-other"><p><b>${esc(other)}</b> er á matseðlinum þennan dag.</p><div class="chips">${free ? chip("leftdisp", "move", L.disp === "move", "Færa " + dayWord(free)) : ""}${chip("leftdisp", "drop", L.disp === "drop" || !free, "Sleppa réttinum")}</div></div>` : ""}
    <p class="sublabel">Hversu margir skammtar?</p>
    <div class="chips ls-n">${[1, 2, 3, 4, 5, 6].map(n => chip("leftn", n, L.n === n, n)).join("")}${chip("leftn", 0, L.n === 0, "Nóg fyrir alla")}</div>
    <p class="sublabel">Fyrir hverja?</p>
    <div class="ls-who"><button type="button" class="ls-p all" data-act="leftwho" aria-pressed="${!L.who.length}"><span aria-hidden="true">🙌</span><b>Alla</b></button>${eatersAll().map(p => `<button type="button" class="ls-p" data-act="leftwho" data-id="${p.id}" aria-pressed="${L.who.includes(p.id)}">${avHTML(p)}<b>${esc(p.name)}</b></button>`).join("")}</div>
    ${hint ? `<p class="ls-hint" role="status">${hint}</p>` : ""}
    <div class="ls-acts">
      <button type="button" class="btn big" data-act="leftsave">Vista</button>
      ${L.edit ? `<button type="button" class="linkbtn danger" data-act="leftdel">Taka afgangana af</button>` : ""}
    </div>
  </div></div>`;
}
// Tekur afganga af degi. Ef réttur vék fyrir þeim kemur hann aftur á sinn stað.
function clearLeft(k) {
  const a = leftAt(k); if (!a) return;
  if (a.use !== "dinner") { setMeta(k, { left_with: "", left_info: null }); return; }
  let back = "";
  if (a.moved) {
    if (!a.moved.to) back = a.moved.name;
    else if (slug(menuOf(a.moved.to)) === slug(a.moved.name)) { back = a.moved.name; setMeta(a.moved.to, { menu: "" }); }
  }
  setMeta(k, { menu: back, leftover: false, left_info: null });
}
function saveLeft() {
  const L = UI.left; if (!L) return;
  UI.left = null;
  if (L.edit) clearLeft(L.edit);
  const info = { dish: L.dish, from: L.from, use: L.use, n: L.n, who: L.who }, other = menuOf(L.to), free = freeAfter(L.to);
  let moved = "";
  if (L.use === "dinner") {
    if (other && slug(other) !== slug(L.dish)) {
      const to = L.disp === "move" && free ? free : "";
      if (to) { setMeta(to, { menu: other }); moved = ". " + other + " færðist " + dayWord(to); }
      info.moved = { name: other, to };
    }
    setMeta(L.to, { menu: L.dish, leftover: true, left_with: "", left_info: info });
  } else setMeta(L.to, { left_with: L.use === "with" ? L.dish : "", left_info: info });
  // Afgangar með öðrum mat en enginn réttur kominn: velja hann strax
  if (L.use === "with" && !other) UI.menuPick = L.to;
  render();
  toast("♻️ Afgangar " + leftUseTxt(info, L.to) + moved); blip("in");
}
function daysHTML(k) {
  return `<nav class="days" aria-label="Dagar">
    ${DATES.map((d, i) => { const l = dayLabel(d, i); return `<button class="day" type="button" data-act="day" data-date="${d}" aria-pressed="${d === k}"><b>${l.top}</b><span>${l.bot}</span></button>`; }).join("")}
  </nav>`;
}
function subHeader(title, sub) {
  // Síðurnar í stikunni neðst þurfa enga til baka ör
  return `<header class="subtop">
    ${NAV_TABS.some(t => t[0] === UI.view) ? "" : `<button class="iconbtn" type="button" data-act="back" aria-label="Til baka">${ICON.back}</button>`}
    <div><h1>${esc(title)}</h1>${sub ? `<small>${esc(sub)}</small>` : ""}</div>
  </header>`;
}

/* ----- Vikan (föst vika) ----- */
function weekHTML() {
  const admin = isAdminMe() && hasAdmin(), ppl = persons();
  const pid = UI.weekP || UI.me, p = memberById(pid);
  const wds = [1, 2, 3, 4, 5, 6, 0], wd = UI.weekD ?? fromKey(TODAY).getDay();
  const rr = w => D.routines[pid + "_" + w] || {};
  const r = rr(wd), s = r.status || "";
  return subHeader(admin ? "Vikan" : "Vikan mín", "Hvernig er venjuleg vika?") + `
  ${admin ? `<div class="pchips">${ppl.map(x => `<button type="button" class="chip" data-act="weekp" data-id="${x.id}" aria-pressed="${x.id === pid}">${esc(x.name)}</button>`).join("")}</div>` : ""}
  <section class="card">
    <div class="wdays" role="tablist" aria-label="Vikudagar">
      ${wds.map(w => { const st = rr(w).status || "none"; return `<button type="button" role="tab" class="wday" data-act="weekd" data-wd="${w}" aria-selected="${w === wd}"><b>${WD[w]}</b><i class="${st}"></i></button>`; }).join("")}
    </div>
    <h2 class="wtitle">${(WDFULL[wd].charAt(0).toUpperCase() + WDFULL[wd].slice(1)).replace(/ur$/, "ar")}${p && pid !== UI.me ? ` hjá ${esc(p.name)}` : ""}</h2>
    ${bigChoice("rst", `data-p="${pid}" data-wd="${wd}"`, s)}
    ${s === "late" ? `<p class="sublabel">Kemur yfirleitt kl.</p>${timeChips("rtchip", `data-p="${pid}" data-wd="${wd}"`, r.late_time)}` : ""}
    ${s === "late" || s === "out" ? `<p class="sublabel">Af hverju?</p>${noteChips("rnchip", `data-p="${pid}" data-wd="${wd}"`, r.note)}
      <input class="inp note" type="text" placeholder="Eða skrifaðu, t.d. handbolti" aria-label="Athugasemd" data-k="rn:${pid}:${wd}" value="${esc(NOTES.includes(r.note) ? "" : r.note)}">` : ""}
    ${s ? `<button type="button" class="linkbtn" data-act="rclear" data-p="${pid}" data-wd="${wd}">Hreinsa þennan dag</button>` : ""}
  </section>
  <section class="card">
    <h2>Yfirlit</h2>
    ${wds.every(w => !rr(w).status) ? `<p class="lede small wempty">Ekkert plan enn. Veldu dag hér fyrir ofan og hvað gildir venjulega, t.d. æfing á þriðjudögum.</p>` : ""}
    <ul class="wsum-list">${wds.map(w => { const x = rr(w); return `<li><button type="button" class="wsum-row" data-act="weekd" data-wd="${w}" aria-current="${w === wd}"><b>${WD[w]}</b><i class="${x.status || "none"}"></i><span class="${x.status || "none"}">${x.status ? LBLLONG[x.status] + (x.status === "late" && x.late_time ? " kl. " + esc(x.late_time) : "") + (x.note ? " · " + esc(x.note) : "") : "Ekkert skráð"}</span></button></li>`; }).join("")}</ul>
    <p class="lede small wnote">Planið gildir sjálfkrafa í hverri viku. Á forsíðunni getur þú alltaf breytt einu kvöldi.</p>
  </section>`;
}

/* ----- Fígúran mín ----- */
const AV_TABS = [["hair", "Hár"], ["hairColor", "Hárlitur"], ["skin", "Húð"], ["eyes", "Augu"], ["eyeColor", "Augnlitur"], ["brows", "Augabrúnir"], ["nose", "Nef"], ["mouth", "Munnur"], ["cheeks", "Kinnar"], ["beard", "Skegg"], ["glasses", "Gleraugu"], ["hat", "Höfuðföt"], ["extra", "Skraut"], ["outfit", "Föt"], ["shirt", "Fatalitur"], ["bg", "Bakgrunnur"], ["bgPattern", "Bakgrunnur"]];
const AV_COLOR_TABS = ["hairColor", "skin", "eyeColor", "shirt", "bg"];
// Smámyndir í fígúrusmiðnum þysja inn á það sem verið er að velja (augu, nef, munn...)
const AV_ZOOM2 = { eyes: "24 24 52 52", brows: "24 22 52 52", glasses: "20 22 60 60", nose: "28 36 44 44", mouth: "26 40 48 48", cheeks: "20 30 60 60", beard: "16 36 68 68", hair: "4 2 92 92", hat: "4 -2 92 92" };
const zoomAv = (svg, t) => { const Z = use3d() ? AV_ZOOM3 : AV_ZOOM2; return Z[t] ? svg.replace('viewBox="0 0 100 100"', `viewBox="${Z[t]}"`) : svg; };
// Smámyndir valmöguleikanna: tilbúin mynd (img/av3/) birtist strax, svo kemur þín eigin fígúra mjúklega í staðinn
const avThumb = (a, t, v) => use3d() && AV_THUMB_TABS.includes(t)
  ? avatarSVG({ ...a, [t]: v }, 84, { zb: (AV_ZOOM3[t] || "0 0 100").split(" ").slice(0, 3).map(Number), img: `img/av3/${t}-${v}.webp` })
  : avatarSVG({ ...a, [t]: v }, 56);
function avatarHTML() {
  const a = UI.av, t = UI.avTab || "hair", me = memberById(UI.me);
  const colorTab = AV_COLOR_TABS.includes(t);
  const opts = AV[t].map((v, i) => {
    const val = colorTab ? i : v, on = a[t] === val;
    const face = colorTab ? `<i class="swatch" style="background:${v}"></i>` : zoomAv(avThumb(a, t, v), t);
    const lbl = colorTab ? "" : `<span>${AV_LABEL[t][v]}</span>`;
    return `<button type="button" class="avopt${colorTab ? " color" : ""}" role="radio" aria-checked="${on}" data-act="avset" data-f="${t}" data-v="${val}" aria-label="${colorTab ? "Litur " + (i + 1) : AV_LABEL[t][v]}">${face}${lbl}</button>`;
  }).join("");
  return subHeader("Fígúran mín", me ? me.name : "") + `
  <section class="card avedit">
    <div class="avbig">${avatarSVG(a, 260, { anim: true })}</div>
    <div class="avrow"><button type="button" class="btn ghost sm" data-act="avrand">🎲 Koma mér á óvart</button><button type="button" class="btn ghost sm" data-act="avrand" data-wild="1">🤪 Brjálað</button></div>
    <p class="lede small">${AV_TABS.length} flokkar og yfir 200 valmöguleikar. Prófaðu þig áfram!</p>
  </section>
  <nav class="avtabs" role="tablist" aria-label="Hvað viltu breyta?">
    ${AV_TABS.map(([k, l]) => `<button type="button" role="tab" class="chip" data-act="avtab" data-t="${k}" aria-selected="${t === k}" aria-pressed="${t === k}">${l}</button>`).join("")}
  </nav>
  <section class="card"><div class="avopts${colorTab ? "" : " avscroll"}" role="radiogroup">${opts}</div></section>
  <div class="actions">
    <button class="btn" data-act="avsave">Vista fígúruna</button>
    <button class="btn ghost" data-act="back">Hætta við</button>
  </div>`;
}

/* ----- Fjölskyldutölur ----- */
// Allt jákvætt og í gríni: allir geta unnið titil, enginn er "verstur".
const STAT_DAYS = 30;
function loadStats() { loadHist(true); }
function computeStats(H) {
  const ppl = persons(), ideaById = {}, bySlug = {};
  [...(H.ideas || []), ...D.ideas].forEach(i => { ideaById[i.id] = i; bySlug[i.slug] = i; });
  const menuOn = {}; (H.meta || []).forEach(m => { if (m.menu && !m.leftover) menuOn[m.date] = slug(m.menu); });
  const P = {}; ppl.forEach(p => P[p.id] = { p, dinners: 0, late: 0, wishes: 0, granted: 0, kinds: new Set(), fav: {}, times: [] });
  (H.entries || []).forEach(e => {
    const x = P[e.member_id]; if (!x || !e.status) return;
    if (isIn(e.status)) x.dinners++;
    if (e.status === "late") x.late++;
    if (e.updated_at && keyOf(new Date(e.updated_at)) === e.date) { const t = new Date(e.updated_at); x.times.push(t.getHours() * 60 + t.getMinutes()); }
  });
  (H.wishes || []).forEach(w => {
    const x = P[w.member_id], i = ideaById[w.idea_id]; if (!x || !i) return;
    x.wishes++; x.kinds.add(i.id); x.fav[i.id] = (x.fav[i.id] || 0) + 1;
    if (menuOn[w.date] === i.slug) x.granted++;
  });
  const L = Object.values(P);
  L.forEach(x => {
    x.avgTime = x.times.length >= 3 ? x.times.reduce((a, b) => a + b, 0) / x.times.length : null;
    const f = Object.entries(x.fav).sort((a, b) => b[1] - a[1])[0];
    x.favIdea = f ? ideaById[f[0]] : null; x.favN = f ? f[1] : 0;
  });
  const best = (fn, min = 1, low) => {
    const c = L.filter(x => fn(x) != null && (low || fn(x) >= min));
    if (!c.length) return null;
    const v = low ? Math.min(...c.map(fn)) : Math.max(...c.map(fn));
    return { who: c.filter(x => fn(x) === v), v };
  };
  const clock = m => pad(Math.floor(m / 60)) + ":" + pad(Math.round(m % 60) === 60 ? 59 : Math.round(m % 60));
  const awards = [
    { emo: "⭐", title: "Óskastjarnan", sub: "Flestar óskir sem rættust", r: best(x => x.granted), txt: v => v + (v === 1 ? " ósk rættist" : " óskir rættust") },
    { emo: "🧭", title: "Ævintýrakokkurinn", sub: "Fjölbreyttustu óskirnar", r: best(x => x.kinds.size, 2), txt: v => "Óskaði sér " + v + " ólíkra rétta" },
    { emo: "⚡", title: "Eldingin", sub: "Fyrst til að svara", r: best(x => x.avgTime, 0, true), txt: v => "Svarar yfirleitt um kl. " + clock(v) },
    { emo: "🪑", title: "Fastagesturinn", sub: "Oftast við borðið", r: best(x => x.dinners), txt: v => "Í mat " + v + " kvöld" },
    { emo: "😋", title: "Sælkerinn", sub: "Flestar óskir", r: best(x => x.wishes, 2), txt: v => v + " óskir" },
    { emo: "💛", title: "Tryggðatröllið", sub: "Veit hvað það vill", r: best(x => x.favN, 3), txt: (v, x) => "Uppáhaldið: " + (x.favIdea ? x.favIdea.name : "?") + " (" + v + " óskir)" },
    { emo: "🦉", title: "Næturuglan", sub: "Kemur seint en kemur alltaf", r: best(x => x.late, 2), txt: v => "Kom seint " + v + " sinnum, og það er í lagi!" }
  ].filter(a => a.r);
  // Fjölskyldan saman
  const days = {}; (H.entries || []).forEach(e => { if (isIn(e.status) && P[e.member_id]) days[e.date] = (days[e.date] || 0) + 1; });
  const together = Object.values(days).filter(n => n >= 2).length;
  const plates = Object.values(days).reduce((a, b) => a + b, 0);
  const cooked = {}; Object.values(menuOn).forEach(sl => cooked[sl] = (cooked[sl] || 0) + 1);
  const topDish = Object.entries(cooked).sort((a, b) => b[1] - a[1])[0];
  const granted = L.reduce((a, x) => a + x.granted, 0);
  return { L, awards, together, plates, granted, topDish: topDish ? { idea: bySlug[topDish[0]] || { name: topDish[0] }, n: topDish[1] } : null };
}
function statsHTML() {
  const head = subHeader("Fjölskyldutölur", "Síðustu " + STAT_DAYS + " dagar") + fakeBanner();
  if (!HIST && !fakeOn()) return head + `<p class="loading" style="padding:20vh 0">Tel saman…</p>`;
  const H = inRange(history(), dayAgo(STAT_DAYS - 1), TODAY);
  const S = computeStats(H);
  if (!S.plates && !S.awards.length) return head + weekStreakHTML() + `<section class="card"><p class="empty"><span class="emo-bub">🏆</span>Engar tölur enn<br><small>Þegar fjölskyldan hefur svarað í nokkra daga og óskað sér rétta birtast titlar og skemmtilegar tölur hér.</small></p></section>`;
  const recapBtn = `<button type="button" class="recap-cta" data-act="openrecap"><span>📬</span><b>Samantekt vikunnar</b><small>Opna</small></button>`;
  const who = r => r.who.map(x => `<span class="aw-who">${avHTML(x.p)}<b>${esc(x.p.name)}</b></span>`).join("");
  return head + weekStreakHTML() + personStatsHTML(S) + `
  <section class="card fam">
    <div class="famgrid">
      <div><b>${S.together}</b><span>kvöld saman</span></div>
      <div><b>${S.plates}</b><span>diskar á borði</span></div>
      <div><b>${S.granted}</b><span>óskir rættust</span></div>
    </div>
    ${S.topDish ? `<p class="famtop"><span class="emo-sm">${dishPic(S.topDish.idea)}</span><span>Vinsælasti rétturinn: <b>${esc(S.topDish.idea.name)}</b> (${S.topDish.n} sinnum)</span></p>` : ""}
  </section>
  <h2 class="sec">Titlar</h2>
  <div class="awards">${S.awards.map(a => `<section class="award">
    <span class="aw-emo medal" aria-hidden="true"><i>${a.emo}</i></span>
    <div class="aw-main"><b class="aw-title">${a.title}</b><small>${a.sub}</small>
      <div class="aw-whos">${who(a.r)}</div>
      <span class="aw-txt">${esc(a.txt(a.r.v, a.r.who[0]))}</span></div>
  </section>`).join("")}</div>
  ${recapBtn}
  <p class="lede small" style="text-align:center">Tölurnar uppfærast jafnóðum. Hver nær næsta titli? 😉</p>`;
}

// Pikkað á manneskju til að sjá tölurnar hennar og titlana. Byrjar á mér.
function personStatsHTML(S) {
  const x = S.L.find(y => y.p.id === UI.statP) || S.L.find(y => y.p.id === UI.me) || S.L[0]; if (!x) return "";
  const won = S.awards.filter(a => a.r.who.includes(x)), has = id => S.awards.some(a => a.r.who.some(y => y.p.id === id));
  return `<section class="card pstats">
    <h2>Hver og einn</h2>
    <div class="ps-row" role="group" aria-label="Veldu manneskju">${S.L.map(y => `<button type="button" class="ps-btn" data-act="statp" data-id="${y.p.id}" aria-pressed="${y === x}">${avHTML(y.p, "", has(y.p.id) ? `<i class="ps-medal" aria-hidden="true">🏅</i>` : "")}<b>${esc(y.p.name)}</b></button>`).join("")}</div>
    <div class="famgrid" aria-live="polite">
      <div><b>${x.dinners}</b><span>kvöld í mat</span></div>
      <div><b>${x.wishes}</b><span>${x.wishes === 1 ? "ósk" : "óskir"}</span></div>
      <div><b>${x.granted}</b><span>${x.granted === 1 ? "rættist" : "rættust"}</span></div>
    </div>
    ${won.length ? `<div class="ps-won">${won.map(a => `<span><i aria-hidden="true">${a.emo}</i>${a.title}</span>`).join("")}</div>` : `<p class="lede small">Næsti titill er alveg að koma 😉</p>`}
    ${x.favIdea ? `<p class="famtop"><span class="emo-sm">${dishPic(x.favIdea)}</span><span>Uppáhald: <b>${esc(x.favIdea.name)}</b></span></p>` : ""}
  </section>`;
}

/* ----- Allir búnir! ----- */
const allAnswered = k => persons().length > 0 && persons().every(p => eff(p.id, k).src === "day");
const lastAll = {};
// Kallað eftir hverja teikningu á aðalskjánum: fagnar þegar síðasti svarar
function checkAllDone() {
  if (UI.view !== "main" || !D) return;
  const k = UI.sel, all = allAnswered(k);
  if (lastAll[k] === false && all) partyAllDone();
  lastAll[k] = all;
}
function partyAllDone() {
  celebrate("party");
  const o = document.createElement("div"); o.className = "bigcheer";
  o.innerHTML = `<div><div class="cheer-avs">${persons().slice(0, 8).map(p => avatarSVG(figOf(p), 46, { mood: "happy" })).join("")}</div><b>Allir búnir að svara!</b><span>Borðið er klárt 🎉</span></div>`;
  document.body.appendChild(o); setTimeout(() => o.classList.add("out"), 2600); setTimeout(() => o.remove(), 3200);
  document.querySelector(".hero")?.classList.add("party");
}

/* ----- Óskin þín rættist! ----- */
function checkWishWow() {
  if (UI.view !== "main" || !D || !UI.me) return;
  const k = UI.sel, menu = (D.meta[k] || {}).menu; if (!menu) return;
  const idea = D.ideas.find(i => i.slug === slug(menu));
  if (!idea || !wantsOf(idea.id, k).includes(UI.me)) return;
  const key = "km-wow-" + k + "-" + idea.slug + "-" + UI.me;
  if (ls.get(key) === "1") return;
  ls.set(key, "1"); showWishWow(idea, k);
}
function showWishWow(idea, k) {
  const me = memberById(UI.me), a = memberById(adminId());
  const H = history(); let n = 0;
  const menuOn = {}; H.meta.forEach(m => { if (m.menu && !m.leftover) menuOn[m.date] = slug(m.menu); });
  const ideaById = {}; H.ideas.forEach(i => ideaById[i.id] = i);
  H.wishes.forEach(w => { if (w.member_id === UI.me && ideaById[w.idea_id] && menuOn[w.date] === ideaById[w.idea_id].slug) n++; });
  n = Math.max(n, 1);
  const o = document.createElement("div"); o.className = "wow"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Óskin þín rættist");
  o.innerHTML = `<div class="wow-card">
    <div class="wow-rays"></div>
    <div class="wow-dish">${dishPic(idea)}</div>
    <div class="wow-me">${avatarSVG(figOf(me), 96, { crown: true, mood: "happy", anim: true })}</div>
    <h2>Óskin þín rættist!</h2>
    <p>${a && a.id !== UI.me ? esc(a.name) + " eldar" : "Það er"} <b>${esc(idea.name)}</b> ${whenTxt(k)} 😋</p>
    <p class="wow-n">⭐ Þetta er ${n}. óskin þín sem rætist</p>
    <p class="wow-crown">👑 Þú berð kórónu í kvöld!</p>
    <button type="button" class="btn">Jibbí! ❤️</button>
  </div>`;
  o.addEventListener("click", e => { if (e.target === o || e.target.closest("button")) { o.classList.add("out"); setTimeout(() => o.remove(), 300); } });
  document.body.appendChild(o); confetti(90); blip("party");
}

/* ----- Vikan okkar: kvöld saman ----- */
const WEEK_GOAL = 5;
// Lítill brosandi diskur (sami og í tákninu) fyrir kvöld sem fjölskyldan borðaði saman
const MINI_PLATE = `<svg class="mplate" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#fff" stroke="rgba(30,35,64,.12)" stroke-width="1.5"/><circle cx="20" cy="20" r="12" fill="#F4F1FF"/><circle cx="16" cy="18.5" r="1.9" fill="#2B2033"/><circle cx="24" cy="18.5" r="1.9" fill="#2B2033"/><ellipse cx="13" cy="22.5" rx="2.2" ry="1.3" fill="#FF8FB8" opacity=".75"/><ellipse cx="27" cy="22.5" rx="2.2" ry="1.3" fill="#FF8FB8" opacity=".75"/><path d="M17 22.5 Q20 26 23 22.5" fill="none" stroke="#2B2033" stroke-width="1.6" stroke-linecap="round"/></svg>`;
function weekStreakHTML() {
  if (!HIST && !fakeOn()) return "";
  const H = history(), mon = mondayOf(TODAY), days = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
  const tog = togetherDays(H, mon, TODAY);
  // Í kvöld telst með ef a.m.k. tveir hafa sagt Í mat
  if (persons().filter(p => isIn(eff(p.id, TODAY).s)).length >= 2) tog.add(TODAY);
  const n = tog.size;
  // Besta vikan síðustu vikur (bara til að gleðjast yfir, aldrei til að skamma)
  let bestW = 0; for (let w = 1; w <= 4; w++) { const m = addDays(mon, -7 * w); bestW = Math.max(bestW, togetherDays(H, m, addDays(m, 6)).size); }
  const msg = n >= 7 ? "Öll kvöld vikunnar saman! Ótrúleg fjölskylda 🏆" : n >= WEEK_GOAL ? "Markmiði vikunnar náð! 🎉" : n === 0 ? "Ný vika, ný kvöld saman 🌱" : `${WEEK_GOAL - n} í viðbót og markmiðið næst ✨`;
  return `<section class="card streak">
    <div class="shead"><h2><span class="snum">${n}</span> ${n === 1 ? "kvöld" : "kvöld"} saman í þessari viku</h2></div>
    <div class="sdays">${days.map(d => { const on = tog.has(d), fut = d > TODAY;
      return `<div class="sday${on ? " on" : ""}${d === TODAY ? " today" : ""}${fut ? " fut" : ""}"><i>${on ? MINI_PLATE : ""}</i><span>${WD[fromKey(d).getDay()]}</span></div>`; }).join("")}</div>
    <div class="sbar" role="progressbar" aria-valuemin="0" aria-valuemax="${WEEK_GOAL}" aria-valuenow="${Math.min(n, WEEK_GOAL)}"><i style="width:${Math.min(100, n / WEEK_GOAL * 100)}%"></i></div>
    <p class="smsg">${msg}${bestW && n > bestW ? " Besta vikan ykkar hingað til!" : ""}</p>
  </section>`;
}

/* ----- Gæludýrin ----- */
// Lukkufígúra: fjölskyldur án gæludýrs fá sinn eigin karakter. Hann má stokka upp með 🎲.
function hashNum(t) { let h = 0; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
function mascotOf() {
  const h = D.household || {}, m = h.mascot || {};
  const base = MASCOTS[m.type] ? m : { ...randomMascot("mascot-" + (h.id || "x")), ...(m.name ? { name: m.name } : {}) };
  return { id: "mascot", kind: "mascot", ...base };
}
function saveMascot(m) {
  const x = { type: m.type, color: m.color, deco: m.deco || "none", name: (m.name || "").trim() || "Lúlli" };
  write("mascot", d => { d.household.mascot = x; }, () => store.setMascot(x));
}
function newMascot() {
  const old = mascotOf();
  let m = randomMascot(); while (m.type === old.type) m = randomMascot();
  return m;
}
function mascotEditHTML() {
  const M = UI.mascot;
  return subHeader("Karakterinn ykkar", "Krúttvinur fjölskyldunnar") + `
  <section class="card avedit">
    <div class="petbig">${mascotSVG(M, 170, { happy: true })}</div>
    <button type="button" class="btn ghost sm" data-act="mascotrnd">🎲 Koma mér á óvart</button>
    <input class="inp" data-k="mascotname" value="${esc(M.name)}" placeholder="Nafn, t.d. Lúlli" maxlength="24" aria-label="Nafn karakters" style="text-align:center;max-width:260px">
  </section>
  <section class="card">
    <h3 class="sm">Hver á að búa hjá ykkur?</h3>
    <div class="avopts">${Object.entries(MASCOTS).map(([k, v]) => `<button type="button" class="avopt" role="radio" aria-checked="${M.type === k}" data-act="mascotset" data-f="type" data-v="${k}">${mascotSVG({ ...M, type: k, color: M.type === k ? M.color : MASCOTS[k].color, deco: "none" }, 56, { anim: false })}<span>${v.label}</span></button>`).join("")}</div>
    <h3 class="sm">Litur</h3>
    <div class="avopts">${MASCOT_COLORS.map((c, i) => `<button type="button" class="avopt color" role="radio" aria-checked="${M.color === i}" data-act="mascotset" data-f="color" data-v="${i}" aria-label="Litur ${i + 1}"><i class="swatch" style="background:${c}"></i></button>`).join("")}</div>
    <h3 class="sm">Skraut</h3>
    <div class="chips">${Object.entries(MASCOT_DECO).map(([k, v]) => `<button type="button" class="chip" data-act="mascotset" data-f="deco" data-v="${k}" aria-pressed="${(M.deco || "none") === k}">${v}</button>`).join("")}</div>
  </section>
  <div class="actions">
    <button class="btn" data-act="mascotsave">Vista</button>
    <button class="btn ghost" data-act="back">Hætta við</button>
  </div>
  <p class="lede small" style="text-align:center"><button type="button" class="linkbtn small" data-act="addpet">🐾 Eigið þið alvöru gæludýr? Bættu því við</button></p>`;
}
const livePets = () => (D.pets || []).filter(p => !p.archived);
// Hver talar í dag? Dýrin skiptast á, eitt á dag, nema pikkað sé á annað þeirra.
const talker = (pets, k) => pets.find(p => p.id === UI.petWho) || pets[hashNum(k) % pets.length];

/* ----- Krúttið ofan á réttinum ----- */
// Hvað er krúttið að gera núna? Svangt rétt fyrir mat, biður um bita eftir matinn og sefur á nóttunni.
const PET_SLEEP = [21 * 60 + 30, 6 * 60 + 30];
function petPhase(k) {
  if (k !== TODAY) return "day";
  const d = new Date(), t = d.getHours() * 60 + d.getMinutes(), meta = D.meta[k] || {};
  if ((t >= PET_SLEEP[0] || t < PET_SLEEP[1]) && !(UI.petAwake > Date.now())) return "asleep";
  if (dinnerOver(k)) return meta.menu && UI.me && !(meta.fed || {})[UI.me] ? "asked" : "after";
  const [h, m] = (meta.dinner_time || "18:30").split(":").map(Number);
  return meta.menu && t >= h * 60 + m - 90 ? "hungry" : "day";
}
const dishEmo = m => { const i = ideaOf(m); return (i && i.emoji) || dishEmoji(m); };
// Kvöld saman frá upphafi: geymda talan, og kvöldið í kvöld þegar maturinn er búinn. Sýnisagan breytir bara því sem sést.
function wearCount() {
  if (fakeOn()) return togetherDays(history(), dayAgo(HIST_DAYS), TODAY).size;
  const W = D.household.wear || {};
  return (W.n || 0) + (dinnerOver(TODAY) && persons().filter(p => isIn(eff(p.id, TODAY).s)).length >= 2 ? 1 : 0);
}
// Leggur liðin kvöld við töluna, hvert kvöld bara einu sinni
function countEvenings() {
  if (!D || !HIST) return;
  const W = D.household.wear || {}, last = dayAgo(1), from = W.upto ? addDays(W.upto, 1) : dayAgo(HIST_DAYS);
  if (from > last) return;
  const n = (W.n || 0) + togetherDays(HIST, from, last).size;
  saveWear({ ...W, n, upto: last });
}
function saveWear(w) { write("wear", d => { d.household.wear = w; }, () => store.setWear(w)); }
const wearSeen = () => +ls.get("km-wear-seen-" + D.household.id, "0");
const newWear = () => { const n = wearCount(); return WEAR.filter(w => w.n <= n && w.n > wearSeen()).at(-1); };

function petArt(p, size, o, opts = {}) {
  const wear = wearSVG(p, o, opts);
  if (p.kind !== "mascot") return petSVG(p, size, { wear });
  return mascotSVG(o.hat || o.food || o.neck ? { ...p, deco: "none" } : p, size, { happy: opts.happy, wear });
}
let petSeen = { k: null, in: new Set() }, petRecent = [];
// Setur setningu í talbóluna. Hún gildir á meðan dagurinn, rétturinn og staðan eru óbreytt.
function petSay(k, text, extra) { UI.petSay = { key: k + menuOf(k) + petPhase(k), text, ...extra }; petRecent = [...petRecent, text].slice(-8); }
function petOutfit(k, phase) {
  const menu = menuOf(k);
  return outfit({ dish: menu ? dishEmo(menu) : "", chosen: (D.household.wear || {}).on, date: fromKey(k), asleep: phase === "asleep" });
}
function petState(k, phase) {
  const inn = persons().filter(p => isIn(eff(p.id, k).s));
  return { all: allAnswered(k), n: inn.length, names: inn.map(p => p.name), menu: menuOf(k), today: k === TODAY, date: new Date(), wear: petOutfit(k, phase),
    asleep: phase === "asleep", hungry: phase === "hungry", asked: phase === "asked", after: phase === "after" };
}
function petBoxHTML(k) {
  const pets = livePets().length ? livePets() : [mascotOf()], t = talker(pets, k), phase = petPhase(k), menu = menuOf(k);
  const st = petState(k, phase), answered = persons().filter(p => { const e = eff(p.id, k); return e.src === "day" && isIn(e.s); });
  // Einhver var að bætast við: krúttið fagnar honum með nafni
  if (petSeen.k === k && phase !== "asleep") {
    const p = answered.find(x => !petSeen.in.has(x.id));
    if (p) { petSay(k, st.all ? "Allir búnir að svara! Jibbí! 🎉" : pick(cheerLine(p.name, eff(p.id, k).s === "late")), { mid: p.id }); UI.petTrick = st.all ? "dance" : "jump"; }
  }
  petSeen = { k, in: new Set(answered.map(p => p.id)) };
  const S = UI.petSay, L = petLines(t, st), nw = phase === "asleep" ? null : newWear();
  const said = S && S.key === k + menu + phase && !(S.mid && !petSeen.in.has(S.mid)) ? S.text
    : nw && phase !== "asked" ? `Nýtt í fataskápnum: ${nw.name}! 🎁`
    : L.lead[hashNum(k + new Date().getHours()) % L.lead.length];
  const emo = menu ? dishEmo(menu) : "", o = st.wear;
  const plate = menu && (phase === "hungry" || phase === "asked");
  const one = (p, size) => `<button type="button" class="kr-pet${p === t ? " talk" : ""}" data-act="pettap" data-id="${p.id}" aria-label="${esc(p.name)}: ýttu til að leika"><span class="kr-art">${petArt(p, size, o, { happy: phase !== "asleep", lick: p === t && plate })}</span></button>`;
  const others = pets.filter(p => p !== t);
  return `<section class="krutt ph-${phase}${st.all && phase === "day" ? " ph-party" : ""}${others.length > 1 ? " many" : ""}" aria-label="${esc(t.name)}">
    <div class="kr-say"><p role="status">${esc(said.replace("í kvöld", whenTxt(k)))}</p>
      <div class="kr-foot"><b>${esc(t.name)}</b>${phase === "asked" ? `<button type="button" class="btn sm" data-act="petfeed">Gefa bita</button>`
        : `<button type="button" class="linkbtn" data-act="wearopen">Fataskápur${nw ? `<i class="kr-new" aria-label="nýtt"></i>` : ""}</button>`}</div></div>
    <div class="kr-row">${others.map(p => one(p, others.length > 4 ? 40 : 52)).join("")}${one(t, 108)}
      ${plate ? `<span class="kr-plate${SOUPY.includes(emo) ? " hot" : ""}" aria-hidden="true">${dishPic(ideaOf(menu) || { name: menu })}</span>` : ""}
      ${phase === "asleep" ? `<span class="kr-zzz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>` : ""}</div>
  </section>`;
}
const pick = a => a[Math.floor(Math.random() * a.length)];
// Hreyfing eftir að skjárinn er teiknaður: hopp, snúningur, dans …
const PET_TRICKS = ["jump", "spin", "wiggle", "squash", "dance"];
function playTrick() {
  const t = UI.petTrick; if (!t) return;
  UI.petTrick = null;
  const el = app.querySelector(".kr-pet.talk .kr-art"); if (el) el.classList.add("t-" + t);
}
function petTap(id) {
  const k = UI.sel, pets = livePets(), other = pets.length && talker(pets, k).id !== id;
  if (other) UI.petWho = id;
  if (petPhase(k) === "asleep") {
    UI.petAwake = Date.now() + 60000; setTimeout(petTick, 60500);
    petSay(k, pick(["Ha? Hva? Er kominn matur? 😴", "Geisp… ég var að dreyma um pönnukökur!", "Uss… ég er bara að hvíla augun."])); UI.petTrick = "wiggle";
  } else {
    const L = petLines(pets.length ? talker(pets, k) : mascotOf(), petState(k, petPhase(k))).more, f = L.filter(x => !petRecent.includes(x));
    petSay(k, pick(f.length ? f : L)); UI.petTrick = pick(PET_TRICKS);
  }
  render(); celebrate("hug");
}
function petFeed() {
  const k = TODAY, fed = { ...((D.meta[k] || {}).fed || {}), [UI.me]: 1 };
  if (UI.sel !== k || petPhase(k) !== "asked") return;
  const bite = dishPic(ideaOf(menuOf(k)) || { name: menuOf(k) });
  setMeta(k, { fed });
  const n = Object.keys(fed).length;
  petSay(k, tasteLine() + (n > 1 ? ` (${n}. bitinn í kvöld)` : "")); UI.petTrick = "chew";
  render(); celebrate("hug");
  app.querySelector(".kr-row")?.insertAdjacentHTML("beforeend", `<span class="kr-bite" aria-hidden="true">${bite}</span>`);
}
// Klukkan breytir því hvað krúttið er að gera, líka þegar enginn snertir skjáinn
let petLast = "";
function petTick() {
  if (!D || UI.view !== "main" || document.hidden || app.querySelector(".sheet") || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) return;
  if (petPhase(UI.sel) !== petLast) render();
}
setInterval(petTick, 60000);

/* ----- Fataskápurinn ----- */
function wearSheetHTML() {
  const n = wearCount(), W = D.household.wear || {}, on = W.on || "auto", pets = livePets(), p = pets.length ? talker(pets, UI.sel) : mascotOf();
  const next = WEAR.find(w => w.n > n), prev = WEAR.filter(w => w.n <= n).at(-1), from = prev ? prev.n : 0;
  const tile = (id, art, name, sub, open = true) => `<button type="button" class="wr-item${open ? "" : " locked"}" data-act="wearset" data-v="${id}" aria-pressed="${on === id}"${open ? "" : ` aria-disabled="true"`}><i>${art}</i><b>${name}</b><small>${sub}</small></button>`;
  const left = w => `${w.n - n} kvöld í viðbót`;
  return `<div class="sheet" data-act="wearclose"><div class="card wearsheet" data-stop>${sheetTop("Fataskápur", "wearclose")}
    <div class="wr-stage">${petArt(p, 150, outfit({ chosen: W.on, date: new Date() }), { happy: true })}</div>
    <div class="wr-prog"><b>${n} kvöld saman</b><div class="sbar" role="progressbar" aria-label="Næsti hlutur" aria-valuemin="0" aria-valuemax="${next ? next.n - from : 1}" aria-valuenow="${next ? n - from : 1}"><i style="width:${next ? Math.round((n - from) / (next.n - from) * 100) : 100}%"></i></div>
      <small>${next ? `${next.name} opnast eftir ${next.n - n} kvöld í viðbót` : "Þið eigið allt í skápnum! 🏆"}</small></div>
    <div class="wr-grid">${tile("auto", wearIcon({ id: "santa", slot: "hat" }), "Eftir árstíma", "Skiptir sjálft")}${tile("none", ICON.out, "Ekkert", "Bara krúttið")}
      ${WEAR.map(w => tile(w.id, wearIcon(w), w.name, w.n <= n ? "Komið" : left(w), w.n <= n)).join("")}</div>
    <p class="lede small">Þegar tveir eða fleiri borða saman telst kvöldið með. Stundum velur maturinn hattinn 🌮</p>
    <button type="button" class="btn ghost" data-act="${pets.length ? "editpet" : "mascotedit"}"${pets.length ? ` data-id="${p.id}"` : ""}>Breyta útliti eða nafni</button>
  </div></div>`;
}
// Gæludýrasmiður í skrefum: dýr → tegund → feldur → litur og mynstur. Bara eitt skref opið í einu,
// búin skref verða litlir hnappar efst sem má ýta á til að breyta.
const PSTEP = { kind: "Dýr", breed: "Tegund", fur: "Feldur", look: "Litur" };
const PSTEP_Q = { kind: "Hvaða dýr?", breed: "Hvaða tegund?", fur: "Hvernig feldur?", look: "Litur" };
const furOK = P => FUR_KINDS.includes(P.kind) && !["sphynx", "poodle"].includes(breedOf(P));
const petSteps = P => ["kind", PET_BREEDS[P.kind] && "breed", furOK(P) && "fur", "look"].filter(Boolean);
const stepVal = (P, k) => k === "kind" ? PET_KINDS[P.kind].label : k === "breed" ? PET_BREEDS[P.kind][breedOf(P)] : k === "fur" ? PET_FUR[P.fur || defaultFur(P)] : "";
function petEditHTML(inOnb) {
  const P = UI.pet, isNew = !(D.pets || []).some(x => x.id === P.id);
  const steps = petSteps(P), cur = steps.includes(UI.petStep) ? UI.petStep : "look", done = steps.slice(0, steps.indexOf(cur)), anim = petEditHTML.last !== cur;
  petEditHTML.last = cur;
  const opt = (f, k, on, look, label) => `<button type="button" class="avopt" role="radio" aria-checked="${on}" data-act="petset" data-f="${f}" data-v="${k}">${petSVG(look, 76)}<span>${label}</span></button>`;
  const row = items => `<div class="avopts avscroll" data-key="pet-${cur}" role="radiogroup">${items.join("")}</div>`;
  return (inOnb ? onbSay("Búum til <b>gæludýrið ykkar</b>! 🐾", "Veldu tegund, gefðu því nafn og ýttu á Vista.") : subHeader(isNew ? "Nýtt gæludýr" : P.name || "Gæludýr", "Fjölskyldumeðlimur með fjóra fætur (eða ugga)")) + `
  <section class="card avedit">
    <div class="petbig">${petSVG(P, 170)}</div>
    <input class="inp" data-k="petname" value="${esc(P.name)}" placeholder="Nafn, t.d. Snati" maxlength="24" aria-label="Nafn gæludýrs" style="text-align:center;max-width:260px">
  </section>
  <section class="card petsteps">
    ${done.length ? `<div class="stepchips">${done.map(k => `<button type="button" class="stepchip" data-act="petstep" data-s="${k}" aria-label="Breyta: ${PSTEP[k]}"><small>${PSTEP[k]}</small><b>${esc(stepVal(P, k))}</b><i aria-hidden="true">✎</i></button>`).join("")}</div>` : ""}
    <div class="stepnow${anim ? " anim" : ""}" data-step="${cur}">
      <h3 class="sm">${PSTEP_Q[cur]}</h3>
      ${cur === "kind" ? row(Object.entries(PET_KINDS).map(([k, v]) => opt("kind", k, P.kind === k, { ...P, kind: k, breed: "", fur: "" }, v.label))) : ""}
      ${cur === "breed" ? row(Object.entries(PET_BREEDS[P.kind]).map(([k, v]) => opt("breed", k, breedOf(P) === k, { ...P, breed: k, fur: "", color: BREED_COLOR[k] || P.color }, v))) : ""}
      ${cur === "fur" ? row(Object.entries(PET_FUR).map(([k, v]) => opt("fur", k, (P.fur || defaultFur(P)) === k, { ...P, fur: k }, v))) : ""}
      ${cur === "look" ? `<div class="avopts">${PET_COLORS.map(c => `<button type="button" class="avopt color" role="radio" aria-checked="${P.color === c}" data-act="petset" data-f="color" data-v="${c}" aria-label="Litur"><i class="swatch" style="background:${c}"></i></button>`).join("")}</div>
      <h3 class="sm">Mynstur</h3>
      <div class="chips">${Object.entries(PET_PATTERNS).map(([k, v]) => `<button type="button" class="chip" data-act="petset" data-f="pattern" data-v="${k}" aria-pressed="${(P.pattern || "none") === k}">${v}</button>`).join("")}</div>` : `<button type="button" class="linkbtn stepnext" data-act="petstep" data-s="${steps[steps.indexOf(cur) + 1]}">Halda áfram →</button>`}
    </div>
  </section>
  ${inOnb ? onbFoot(`<button class="btn big" data-act="petsave">Vista ${ICON.go}</button>`, onbLater("Gera þetta síðar", "onbpetlater")) : `<div class="actions">
    <button class="btn" data-act="petsave">Vista</button>
    <button class="btn ghost" data-act="back">Hætta við</button>
    ${isNew ? "" : `<button class="btn ghost" data-act="petarchive">${UI.petDelAsk ? "Ýttu aftur til að fjarlægja" : "Fjarlægja"}</button>`}
  </div>`}`;
}

/* ----- Samantekt vikunnar ----- */
// Á sunnudegi er það vikan sem er að klárast, aðra daga síðasta heila vika.
function recapWeek() {
  const sun = fromKey(TODAY).getDay() === 0;
  const mon = sun ? mondayOf(TODAY) : addDays(mondayOf(TODAY), -7);
  return { mon, sun: addDays(mon, 6) };
}
function recapBanner() {
  const W = recapWeek(), key = "km-recap-" + W.mon;
  const isSun = fromKey(TODAY).getDay() === 0, isMon = fromKey(TODAY).getDay() === 1;
  if (!(isSun || isMon) || ls.get(key) === "1") return "";
  // Ný fjölskylda: engin samantekt fyrr en einhver hefur svarað í vikunni sem er tekin saman
  if (!history().entries.some(e => e.date >= W.mon && e.date <= W.sun)) return "";
  return `<button type="button" class="recap-banner" data-act="openrecap"><span class="rb-emo">📬</span><span><b>Samantekt vikunnar er komin!</b><small>Hver fékk titil? Hvað var vinsælast?</small></span><span class="rb-go">${ICON.go}</span></button>`;
}
function recapHTML() {
  const W = recapWeek(), H = inRange(history(), W.mon, W.sun);
  const S = computeStats(H), tog = togetherDays(H, W.mon, W.sun);
  const days = Array.from({ length: 7 }, (_, i) => addDays(W.mon, i));
  const ideaById = {}; H.ideas.forEach(i => ideaById[i.id] = i);
  const menuOn = {}; H.meta.forEach(m => { if (m.menu) menuOn[m.date] = m.menu; });
  const granted = H.wishes.filter(w => ideaById[w.idea_id] && menuOn[w.date] && slug(menuOn[w.date]) === ideaById[w.idea_id].slug);
  const pets = livePets().length ? livePets() : [mascotOf()];
  const range = fmtDate(W.mon).replace(/\.\s.*$/, ".") + "–" + fmtDate(W.sun);
  const empty = !H.entries.length && !H.meta.length;
  return subHeader("Samantekt vikunnar", range) + fakeBanner() + (empty ? `<section class="card"><p class="empty"><span class="emo-bub">📬</span>Engin saga fyrir þessa viku enn<br><small>Kveiktu á „Sýna sýnisögu“ í stillingum til að sjá hvernig samantektin lítur út.</small></p></section>` : `
  <section class="rc rc1">
    <small>Vikan ykkar</small>
    <h2>${esc(D.household.name)}</h2>
    <div class="rc-avs">${persons().map(p => avatarSVG(figOf(p), 52, { mood: "happy" })).join("")}</div>
    <p>${range}</p>
  </section>
  <section class="rc rc2">
    <b class="rc-big">${tog.size}</b><span>kvöld saman</span>
    <div class="sdays">${days.map(d => `<div class="sday${tog.has(d) ? " on" : ""}"><i>${tog.has(d) ? MINI_PLATE : ""}</i><span>${WD[fromKey(d).getDay()]}</span></div>`).join("")}</div>
    <p>${tog.size >= WEEK_GOAL ? "Markmiðinu náð! 🎉" : tog.size ? "Hvert kvöld saman skiptir máli ❤️" : "Næsta vika verður góð 🌱"}</p>
  </section>
  ${S.topDish ? `<section class="rc rc3"><small>Réttur vikunnar</small><div class="rc-dish">${dishPic(S.topDish.idea)}</div><h2>${esc(S.topDish.idea.name)}</h2><p>Eldað ${S.topDish.n} ${S.topDish.n === 1 ? "sinni" : "sinnum"}</p></section>` : ""}
  ${granted.length ? `<section class="rc rc4"><small>Óskir sem rættust</small><b class="rc-big">${granted.length}</b>
    <ul class="rc-wishes">${granted.slice(0, 8).map(w => { const p = memberById(w.member_id), i = ideaById[w.idea_id]; return p ? `<li>${avatarSVG(figOf(p), 40, { crown: true })}<span><b>${esc(p.name)}</b> fékk ${esc(i.name)}</span><em>${WD[fromKey(w.date).getDay()]}</em></li>` : ""; }).join("")}</ul></section>` : ""}
  ${S.awards.length ? `<h2 class="sec">Titlar vikunnar</h2><div class="awards">${S.awards.slice(0, 5).map(a => `<section class="award">
    <span class="aw-emo medal" aria-hidden="true"><i>${a.emo}</i></span>
    <div class="aw-main"><b class="aw-title">${a.title}</b><small>${a.sub}</small>
      <div class="aw-whos">${a.r.who.map(x => `<span class="aw-who">${avHTML(x.p)}<b>${esc(x.p.name)}</b></span>`).join("")}</div>
      <span class="aw-txt">${esc(a.txt(a.r.v, a.r.who[0]))}</span></div></section>`).join("")}</div>` : ""}
  <section class="rc rc5">
    <div class="rc-pet">${pets[0].kind === "mascot" ? mascotSVG(pets[0], 110, { happy: true }) : pets.slice(0, 3).map(p => petSVG(p, pets.length > 1 ? 86 : 110)).join("")}</div>
    <p><b>${esc(pets.length > 1 ? pets.slice(0, 3).map(p => p.name).join(" og ") : pets[0].name)}:</b> Takk fyrir vikuna! Sjáumst við borðið í næstu viku 🐾</p>
  </section>`) + `<div class="actions"><button class="btn" data-act="back">Loka</button></div>`;
}
function fakeBanner() {
  return fakeOn() ? `<div class="banner fake">🧪 <b>Sýnisaga er í gangi.</b> Tölurnar eru tilbúnar. <button type="button" class="linkbtn" data-act="fakeoff">Slökkva</button></div>` : "";
}

function segHTML(act, attrs, s) {
  return `<div class="seg" role="group">` + ["in", "late", "out"].map(v =>
    `<button type="button" data-act="${act}" ${attrs} data-s="${v}" aria-pressed="${s === v}">${LBL[v]}</button>`).join("") + `</div>`;
}

function settingsHTML() {
  const th = ls.get("km-theme", "auto"), snd = ls.get("km-sound", "1") === "1", f3 = ls.get("km-fig3d", "0");
  const admin = isAdminMe();
  const row = (act, ico, label, sub, extra = "") => `<button type="button" class="setrow go" data-act="${act}" ${extra}><span class="sico">${ico}</span><span class="stxt"><b>${label}</b>${sub ? `<small>${sub}</small>` : ""}</span>${ICON.go}</button>`;
  const seg = (act, cur, opts) => `<div class="setseg" role="radiogroup">${opts.map(([v, l]) => `<button type="button" role="radio" data-act="${act}" data-v="${v}" aria-checked="${cur === v}">${l}</button>`).join("")}</div>`;
  return `<div class="sheet" data-act="closesettings"><div class="card setsheet" data-stop>
    <div class="sethead"><h2>Stillingar</h2><button type="button" class="iconbtn sm" data-act="closesettings" aria-label="Loka">${ICON.out}</button></div>

    <h3 class="setsec">Útlit</h3>
    <div class="setgroup">
      <div class="setrow col"><span class="stxt"><b>Litir</b></span>${seg("theme", th, [["auto", "Eins og síminn"], ["light", "☀️ Ljóst"], ["dark", "🌙 Dökkt"]])}</div>
      <div class="setrow col"><span class="stxt"><b>Fígúrur</b></span>${seg("fig3d", f3, [["0", "✏️ Teiknaðar"], ["1", "🧸 Þrívídd"]])}</div>
      <button type="button" class="setrow" role="switch" data-act="sound" data-v="${snd ? "0" : "1"}" aria-checked="${snd}"><span class="stxt"><b>Lítil hljóð</b><small>Smá „popp“ þegar þú svarar</small></span><span class="switch"><i></i></span></button>
    </div>

    <h3 class="setsec">Fjölskyldan</h3>
    <div class="setgroup">
      ${UI.me ? row("openavatar", avatarSVG(figOf(memberById(UI.me) || {}), 34), "Fígúran mín", "Hár, föt, bakgrunnur og fleira") : ""}
      ${row("openpeople", "👵", "Fólk, gestir og ofnæmi", "Bæta við ömmu, gestum eða sérþörfum")}
      ${row("tbledit", "🪑", "Borðið og sætin", "Lögun, litur og hver situr hvar")}
      ${(D.pets || []).map(x => row("editpet", petSVG(x, 34), esc(x.name), x.archived ? "Í fríi" : "Gæludýr", `data-id="${x.id}"`)).join("")}
      ${livePets().length ? "" : row("mascotedit", mascotSVG(mascotOf(), 34, { anim: false }), esc(mascotOf().name), "Krúttkarakterinn ykkar")}
      ${row("addpet", "🐾", "Bæta við gæludýri", "Það fær sæti á forsíðunni")}
    </div>
    ${admin ? `<div class="setgroup">
      ${others().length ? row("permopen", "🛒", "Hverjir mega bæta á innkaupalistann?", permTxt()) : ""}
      <div class="setrow col"><span class="stxt"><b>Stjórnandi</b><small>Sér alla og ákveður matinn</small></span>
      <div class="chips">${persons().map(p => `<button type="button" class="chip" data-act="setadmin" data-id="${p.id}" aria-pressed="${p.id === adminId()}">${esc(p.name)}</button>`).join("")}</div></div>
      <button type="button" class="setrow" role="switch" data-act="promo" data-v="${promoOn() ? "0" : "1"}" aria-checked="${promoOn()}"><span class="stxt"><b>Tilboð og sætt</b><small>Tilboðsréttir og „Eitthvað sætt?“ um helgar. Bara þú sérð þetta, aldrei börnin.</small></span><span class="switch"><i></i></span></button>
    </div>` : ""}

    <h3 class="setsec">Bjóða fjölskyldunni</h3>
    <div class="setgroup">
      ${store.mode === "local"
        ? `<div class="setrow"><span class="sico">💌</span><span class="stxt"><b>Boðskóði</b><small>Kemur þegar appið er tengt netinu. Í prufuham vistast allt bara í þessum síma.</small></span></div>`
        : `<div class="setrow col"><span class="stxt"><b>Boðskóði</b><small>Sendu kóðann og hlekkinn. Fólk velur „Ég fékk boð“ og slær hann inn.</small></span>
           <div class="code">${esc(D.household.invite_code)}</div><button class="btn" data-act="copycode">Afrita boð</button></div>`}
    </div>

    <h3 class="setsec">Prófa</h3>
    <div class="setgroup">
      <button type="button" class="setrow" role="switch" data-act="${fakeOn() ? "fakeoff" : "fakeon"}" aria-checked="${fakeOn()}"><span class="stxt"><b>Sýnisaga</b><small>Sjáðu hvernig vikan og tölurnar líta út eftir nokkrar vikur. Ykkar gögn breytast ekki.</small></span><span class="switch"><i></i></span></button>
      <div class="setrow col"><span class="stxt"><b>Fagnaðarstundir</b></span>
        <div class="chips"><button type="button" class="chip" data-act="demoall">🎉 Allir búnir</button><button type="button" class="chip" data-act="demowow">👑 Óskin rættist</button><button type="button" class="chip" data-act="openrecap">📬 Samantekt</button></div></div>
      ${store.mode === "local" ? (testRun()
        ? row("onbrestore", "🏡", "Fara aftur í fjölskylduna mína", "Hætta að prófa nýskráninguna")
        : row("onbtest", "🔁", "Prófa nýskráningu aftur", "Fjölskyldan ykkar er geymd á meðan")) : ""}
    </div>

    <h3 class="setsec">Á þessu tæki</h3>
    <div class="setgroup">
      <button type="button" class="setrow danger" data-act="leave"><span class="stxt"><b>${UI.leaveAsk ? "Ýttu aftur til að staðfesta" : "Fara út af heimilinu"}</b><small>Þú þarft boðskóðann til að komast aftur inn.</small></span></button>
    </div>
  </div></div>`;
}

/* ----- Borðið ----- */
// Lögun borðsins. Staða hvers sætis er tala t frá 0 til 1: hversu langt réttsælis
// frá miðju efri brúnar sætið er. Þannig virkar sama staða fyrir allar lagnir.
const SHAPES = {
  round:  { label: "Hringur",   kind: "ell",  rx: 100, ry: 100 },
  oval:   { label: "Sporöskja", kind: "ell", rx: 140, ry: 88 },
  rect:   { label: "Langborð",    kind: "box",  w: 250, h: 120, r: 18 },
  square: { label: "Ferningur",   kind: "box",  w: 180, h: 180, r: 18 }
};
// Litir á borðinu: [borðplata ljós, borðplata dökk, kantur, æðar (viður) eða null]
const WOODS = {
  oak:    { label: "Eik",    top: "#EBCF9F", low: "#D7B07A", rim: "#B5874F", grain: "#A87A45" },
  birch:  { label: "Birki",  top: "#F6E8CF", low: "#EAD3AE", rim: "#CDAE80", grain: "#C29F6E" },
  walnut: { label: "Hnota",  top: "#9A6644", low: "#7A4B2E", rim: "#55321D", grain: "#4A2A17" },
  white:  { label: "Hvítt",  top: "#FFFFFF", low: "#F1F0ED", rim: "#D9D6D0", grain: null },
  grey:   { label: "Grátt",  top: "#D9DCE2", low: "#C5C9D1", rim: "#9EA3AE", grain: null },
  black:  { label: "Svart",  top: "#3B3B40", low: "#27272B", rim: "#151518", grain: null }
};
const woodOf = c => WOODS[c] ? c : "oak";
const tableWood = () => woodOf(D && D.household.table_color);
const shapeOf = s => SHAPES[s] ? s : "round";
const tableShape = () => shapeOf(D && D.household.table_shape);

// Á sporöskju er t mælt eftir lengd brúnarinnar, svo jafnt bil sé jafnt í raun.
const LUT = {};
function ellAngle(shape, t) {
  const S = SHAPES[shape], N = 720;
  if (!LUT[shape]) {
    const c = [0];
    for (let i = 1; i <= N; i++) {
      const a0 = -Math.PI / 2 + (i - 1) / N * 2 * Math.PI, a1 = -Math.PI / 2 + i / N * 2 * Math.PI;
      c.push(c[i - 1] + Math.hypot(S.rx * (Math.cos(a1) - Math.cos(a0)), S.ry * (Math.sin(a1) - Math.sin(a0))));
    }
    LUT[shape] = c;
  }
  const c = LUT[shape], L = c[N] * t;
  let lo = 0, hi = N;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= L) lo = m; else hi = m; }
  const f = (L - c[lo]) / ((c[hi] - c[lo]) || 1);
  return -Math.PI / 2 + (lo + f) / N * 2 * Math.PI;
}
const perimeter = shape => { const S = SHAPES[shape]; if (S.kind === "ell") { ellAngle(shape, 0); return LUT[shape].at(-1); } return 2 * (S.w + S.h); };

// Punktur á brún borðsins og stefnan út frá því.
function edge(shape, t) {
  const S = SHAPES[shape]; t = ((t % 1) + 1) % 1;
  if (S.kind === "ell") {
    const a = ellAngle(shape, t), c = Math.cos(a), s = Math.sin(a);
    const nx = c / S.rx, ny = s / S.ry, l = Math.hypot(nx, ny);
    return { x: S.rx * c, y: S.ry * s, nx: nx / l, ny: ny / l };
  }
  const w = S.w, h = S.h, P = 2 * (w + h); let d = t * P;
  if ((d -= 0) < w / 2) return { x: d, y: -h / 2, nx: 0, ny: -1 };
  if ((d -= w / 2) < h) return { x: w / 2, y: -h / 2 + d, nx: 1, ny: 0 };
  if ((d -= h) < w) return { x: w / 2 - d, y: h / 2, nx: 0, ny: 1 };
  if ((d -= w) < h) return { x: -w / 2, y: h / 2 - d, nx: -1, ny: 0 };
  d -= h; return { x: -w / 2 + d, y: -h / 2, nx: 0, ny: -1 };
}
const at = (shape, t, out) => { const e = edge(shape, t); return [e.x + e.nx * out, e.y + e.ny * out, e]; };

// Jafnt bil á milli sæta. Á köntuðum borðum er enginn settur alveg á hornið.
function evenPositions(n, shape) {
  const S = SHAPES[shape];
  if (!n) return [];
  if (S.kind === "ell") return Array.from({ length: n }, (_, i) => i / n);
  const w = S.w, h = S.h, P = 2 * (w + h), m = 30;
  const segs = [[0, w / 2 - m], [w / 2 + m, w / 2 + h - m], [w / 2 + h + m, w * 1.5 + h - m], [w * 1.5 + h + m, P - w / 2 - m], [P - w / 2 + m, P]]
    .filter(([a, b]) => b > a);
  const L = segs.reduce((x, [a, b]) => x + b - a, 0);
  return Array.from({ length: n }, (_, i) => {
    let d = L * i / n;
    for (const [a, b] of segs) { if (d <= b - a) return (a + d) / P; d -= b - a; }
    return 0;
  });
}
// Hvar hver situr. Ef einhvern vantar stöðu er raðað jafnt eftir sætaröð.
function seatPositions(ppl, shape) {
  const ok = ppl.length && ppl.every(p => typeof p.seat_pos === "number");
  const ev = ok ? null : evenPositions(ppl.length, shape), pos = {};
  ppl.forEach((p, i) => pos[p.id] = ok ? p.seat_pos : ev[i]);
  return pos;
}
// Barnastóll fer mitt á milli forráðamanna (styttri leiðina).
function kidPos(c, pos) {
  const g = (c.guardians || []).filter(id => pos[id] != null);
  if (!g.length) return null;
  if (g.length === 1) return pos[g[0]] + 0.035;
  const a = pos[g[0]], b = pos[g[1]], d = ((b - a) % 1 + 1) % 1;
  return d <= 0.5 ? a + d / 2 : b + (1 - d) / 2;
}
let svgN = 0;
// Fallegra borð: litbrigði, viðaræðar, skuggi og kantur.
function tableArt(shape, wood) {
  const W = WOODS[wood], id = "t" + (++svgN), S = SHAPES[shape];
  const hw = S.kind === "ell" ? S.rx : S.w / 2, hh = S.kind === "ell" ? S.ry : S.h / 2;
  let grain = "";
  if (W.grain) {
    for (let i = 0; i < 9; i++) {
      const y = -hh + (i + 0.5) * (2 * hh / 9), a = 3 + (i * 7) % 5, ph = (i * 37) % 60;
      grain += `<path d="M${-hw - 10} ${y} q ${hw * .35 + ph} ${-a} ${hw * .7 + ph} 0 t ${hw * .7} 0 t ${hw * .7} 0" />`;
    }
    grain += `<ellipse cx="${hw * .35}" cy="${-hh * .25}" rx="${Math.min(14, hw * .1)}" ry="4"/>`;
  }
  // Flatt borð í stíl appsins: harður blekskuggi, blekútlína, heill litur og fáeinar æðar
  return `<defs><clipPath id="${id}c">${tableShapeSVG(shape)}</clipPath></defs>
    <g transform="translate(0 7)" fill="#10231B">${tableShapeSVG(shape)}</g>
    <g fill="${W.rim}" stroke="#10231B" stroke-width="3">${tableShapeSVG(shape)}</g>
    <g fill="${W.top}">${tableShapeSVG(shape, 7)}</g>
    ${grain ? `<g clip-path="url(#${id}c)" fill="none" stroke="${W.grain}" stroke-width="2" stroke-linecap="round" opacity=".4">${grain}</g>` : ""}`;
}
function tableShapeSVG(shape, inset) {
  const S = SHAPES[shape], i = inset || 0;
  return S.kind === "ell"
    ? `<ellipse cx="0" cy="0" rx="${S.rx - i}" ry="${S.ry - i}"/>`
    : `<rect x="${-S.w / 2 + i}" y="${-S.h / 2 + i}" width="${S.w - 2 * i}" height="${S.h - 2 * i}" rx="${Math.max(S.r - i / 2, 4)}"/>`;
}
// Barnastóll: bak með hjarta, barnið í miðjunni og borðplata fyrir framan með litlum diski og stútkönnu
function highChair(cx, cy, fig, food) {
  const S = `stroke="#10231B" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  return `<g transform="translate(${cx} ${cy})"><g ${S}>
      <path d="M-13 14L-18 36M13 14L18 36" stroke-width="6.5"/><path d="M-13 14L-18 36M13 14L18 36" stroke="#F2C078" stroke-width="3"/>
      <path d="M-14 27H14" stroke-width="5.5"/><path d="M-14 27H14" stroke="#F2C078" stroke-width="2.2"/>
      <path d="M-19 16V-8C-19-28 19-28 19-8V16Z" fill="#F2C078"/><path d="M-14.5 14V-7C-14.5-21 14.5-21 14.5-7V14Z" fill="#FFB4C6" stroke-width="1.3"/></g></g>
    ${fig}
    <g transform="translate(${cx} ${cy})"><g ${S}><path d="M-22 9H22C25 9 25 18 21 18H-21C-25 18-25 9-22 9Z" fill="#FFF7EA"/>
      <path d="M13 3H19L18 11H14Z" fill="#A9DBFF" stroke-width="1.5"/><path d="M14.5 3C14.5 0 17.5 0 17.5 3" fill="#FFD24A" stroke-width="1.5"/>
      <ellipse cx="-3" cy="12.5" rx="9" ry="3.6" fill="#fff" stroke-width="1.3"/></g>${food ? foodAt(food, -3, 9.5, 12, "food sm") : ""}</g>`;
}
const CH = 36, NM = 66; // fjarlægð stóls og nafns frá brún borðsins
// Á borðinu er bara fornafnið sýnt (fullt nafn í title), svo spjöldin rekist ekki saman
const shortName = n => { const w = String(n || "").trim().split(/\s+/)[0] || ""; return w.length > 10 ? w.slice(0, 9) + "…" : w; };

let prevSeats = { day: null, st: {} };
// Teiknar borðið. opts.edit = ritill (allir sýndir, hægt að draga).
function tableInner(shape, ppl, kidList, pos, statusOf, kidOn, opts = {}) {
  const wood = opts.wood || "oak";
  const fresh = opts.fresh, prev = opts.prev || {};
  const st = {}, box = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = (x1, y1, x2, y2) => { box[0] = Math.min(box[0], x1); box[1] = Math.min(box[1], y1); box[2] = Math.max(box[2], x2); box[3] = Math.max(box[3], y2); };
  let dishes = "", seats = "";
  // Postulín: ljós miðja, mjúkur skuggi út við kantinn og glampi
  const pg = "pl" + (++svgN);
  const plateDefs = `<defs><radialGradient id="${pg}" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#F7F5F1"/><stop offset="1" stop-color="#E4DFD6"/></radialGradient><radialGradient id="${pg}i" cx=".55" cy=".6" r=".65"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F1EEE8"/></radialGradient></defs>`;

  ppl.forEach(p => {
    const s = statusOf(p.id), t = pos[p.id]; st[p.id] = s;
    const pop = !fresh && isIn(s) && !isIn(prev[p.id]) ? "pop" : "";
    const [cx, cy] = at(shape, t, CH), [px, py] = at(shape, t, -30);
    // Nafnspjald undir stólnum: alltaf á sama stað, skarast aldrei við fígúruna
    const nm = shortName(p.name), fs = opts.edit ? 12.5 : 11.5, tw = Math.max(32, nm.length * fs * 0.64 + 16), ty = cy + (opts.edit ? 33 : 32);
    grow(cx - 30, cy - 30, cx + 30, cy + 30);
    grow(cx - tw / 2, ty - 9, cx + tw / 2, ty + 9);
    if (isIn(s) && !opts.edit) dishes += `<g class="${pop}"><circle class="dish ${s}" cx="${px}" cy="${py}" r="18" style="fill:url(#${pg})"/><circle class="dish-in" cx="${px}" cy="${py}" r="11.5" style="fill:url(#${pg}i)"/><path class="dish-hi" d="M${px - 13} ${py - 6} A14 14 0 0 1 ${px - 4} ${py - 13.5}"/>${opts.food ? foodAt(opts.food, px, py, 20) : ""}</g>`;
    const tap = !opts.edit && opts.tap && opts.tap(p.id);
    const ed = opts.edit ? ` data-seat="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}. Dragðu eða notaðu örvatakka til að færa."`
      : tap ? ` data-act="openwho" data-id="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}: ${LBL[s]}. Ýttu til að skrá eða minna á."` : "";
    const bell = !opts.edit && opts.nudged && s === "none" && opts.nudged(p.id) ? `<g class="sbadge bellb"><circle cx="${cx + 19}" cy="${cy - 18}" r="9.5"/><text x="${cx + 19}" y="${cy - 17.5}">🔔</text></g>` : "";
    const drag = opts.drag === p.id ? " dragging" : "";
    const planCls = opts.plan && opts.plan(p.id) ? " plan" : "";
    const seated = opts.edit || isIn(s);
    // Allir sjást við borðið: þeir sem koma sitja glaðir, hinir eru daufir með lítið merki
    const fig = `<g class="sitter ${seated ? pop : "away"}">${avatarSVG(figOf(p), 50, { x: cx - 25, y: cy - 25, crown: !opts.edit && seated && opts.crown && opts.crown(p.id), mood: pop ? "happy" : "", anim: seated })}</g>`;
    const badge = opts.edit ? "" :
      s === "late" ? `<g class="sbadge lateb"><circle cx="${cx + 19}" cy="${cy - 18}" r="9.5"/><text x="${cx + 19}" y="${cy - 17.5}">🕖</text></g>` :
      s === "out" ? `<g class="sbadge outb"><circle cx="${cx + 19}" cy="${cy - 18}" r="9.5"/><text x="${cx + 19}" y="${cy - 17.5}">💤</text></g>` :
      s === "none" && !bell ? `<g class="sbadge qb"><circle cx="${cx + 19}" cy="${cy - 18}" r="9.5"/><text x="${cx + 19}" y="${cy - 17}">?</text></g>` : "";
    seats += `<g class="seat ${opts.edit ? "ed" : s}${planCls}${drag}${tap ? " tap" : ""}"${ed}>${opts.edit ? "" : `<title>${esc(p.name)}: ${LBL[s]}</title>`}${opts.edit ? `<circle class="hit" cx="${cx}" cy="${cy}" r="34"/>` : ""}<circle class="ch" cx="${cx}" cy="${cy}" r="${opts.edit ? 26.5 : 27.5}"/>${fig}${badge}${bell}<g class="nmp"><rect x="${cx - tw / 2}" y="${ty - 8.5}" width="${tw}" height="17" rx="8.5"/><text class="nm" x="${cx}" y="${ty + 0.5}" style="font-size:${fs}px">${esc(nm)}</text></g></g>`;
  });

  kidList.forEach(c => {
    const t = kidPos(c, pos); if (t == null) return;
    const on = kidOn(c); st["kid:" + c.id] = on ? "in" : "out";
    if (!on) return;
    const pop = !fresh && prev["kid:" + c.id] !== "in" ? "pop" : "";
    // Ofan við borðið fer stóllinn aðeins hærra svo fæturnir fari ekki yfir sessunautana
    const [cx, cy0] = at(shape, t, CH + 20), up = Math.max(0, (at(shape, t, 0)[1] - cy0) / (CH + 20)), cy = cy0 - up * 24;
    grow(cx - 24, cy - 24, cx + 24, cy + 38);
    seats += `<g class="seat kid"><title>${esc(c.name)} í barnastól</title><g class="sitter ${pop}">${highChair(cx, cy, avatarSVG(figOf(c), 32, { x: cx - 16, y: cy - 17 }), opts.edit ? "" : opts.food)}</g></g>`;
  });

  const S = SHAPES[shape], hw = S.kind === "ell" ? S.rx : S.w / 2, hh = S.kind === "ell" ? S.ry : S.h / 2;
  grow(-hw, -hh, hw, hh);
  const html = `${plateDefs}${tableArt(shape, wood)}${dishes}${seats}`;
  return { html, st, box };
}
const vb = b => { const p = 8; return `${b[0] - p} ${b[1] - p} ${b[2] - b[0] + 2 * p} ${b[3] - b[1] + 2 * p}`; };

function tableSVG(k, previewMembers, canNudge, pv = {}) {
  const preview = !!previewMembers;
  const ppl = preview ? previewMembers.filter(m => m.kind !== "child") : persons();
  const kidList = preview ? previewMembers.filter(m => m.kind === "child") : kids();
  const shape = preview ? shapeOf(pv.shape) : tableShape(), wood = preview ? woodOf(pv.wood) : tableWood();
  const pos = seatPositions(ppl, shape);
  const status = id => preview ? "in" : eff(id, k).s;
  const fresh = preview || prevSeats.day !== k;
  const r = tableInner(shape, ppl, kidList, pos, status, c => preview || kidIn(c, k), { fresh, prev: prevSeats.st, wood, plan: id => !preview && eff(id, k).src === "plan",
    tap: canNudge && !preview ? id => id !== UI.me : null,
    crown: !preview ? id => crownFor(id, k) : null,
    food: !preview && (D.meta[k] || {}).menu ? dishEmoji(D.meta[k].menu) : "",
    nudged: !preview ? id => !!lastNudge(id, k) : null });
  if (!preview) prevSeats = { day: k, st: r.st };
  const label = preview ? "Sýnishorn af borðinu" :
    "Borðið: " + ([...ppl.filter(p => isIn(status(p.id))).map(p => p.name), ...kidList.filter(c => kidIn(c, k)).map(c => c.name)].join(", ") || "enginn sestur enn");
  return `<svg class="table" viewBox="${vb(r.box)}" role="img" aria-label="${esc(label)}">${r.html}</svg>`;
}

/* ----- Ritill: velja borð og raða sætum ----- */
function openTableEditor() {
  const shape = tableShape(), ppl = persons();
  UI.tbl = { shape, wood: tableWood(), pos: seatPositions(ppl, shape), drag: null };
  UI.settings = false; UI.view = "table"; render();
}
function editorBox(shape) {
  const S = SHAPES[shape], hw = S.kind === "ell" ? S.rx : S.w / 2, hh = S.kind === "ell" ? S.ry : S.h / 2;
  return [-hw - 104, -hh - 84, hw + 104, hh + 84];
}
function editorInner() {
  const T = UI.tbl;
  return tableInner(T.shape, persons(), kids(), T.pos, () => "in", () => true, { edit: true, fresh: true, drag: T.drag, wood: T.wood }).html;
}
function shapeIcon(s) {
  const S = SHAPES[s], k = 22 / Math.max(S.kind === "ell" ? S.rx : S.w / 2, S.kind === "ell" ? S.ry : S.h / 2);
  const sc = { ...S, rx: S.rx * k, ry: S.ry * k, w: S.w * k, h: S.h * k, r: 5 };
  const svgShape = S.kind === "ell" ? `<ellipse cx="0" cy="0" rx="${sc.rx}" ry="${sc.ry}"/>` : `<rect x="${-sc.w / 2}" y="${-sc.h / 2}" width="${sc.w}" height="${sc.h}" rx="5"/>`;
  return `<svg width="52" height="52" viewBox="-26 -26 52 52" aria-hidden="true">${svgShape}</svg>`;
}
function tableEditorHTML() {
  const T = UI.tbl;
  return `<div class="top"><div class="brand"><img src="icons/icon-192.png" alt=""><div><b>Borðið ykkar</b><small>${esc(D.household.name)}</small></div></div>
    <button class="iconbtn" data-act="tblcancel" aria-label="Hætta við">✕</button></div>
  <div class="card">
    <h2>Hvernig er borðið?</h2>
    <p class="lede">Veldu það sem líkist borðinu heima.</p>
    <div class="shapes" role="radiogroup" aria-label="Lögun borðs">
      ${Object.keys(SHAPES).map(s => `<button type="button" class="shape" role="radio" data-act="tblshape" data-s="${s}" aria-checked="${T.shape === s}">${shapeIcon(s)}<span>${SHAPES[s].label}</span></button>`).join("")}
    </div>
    <h3 class="sm">Litur</h3>
    <div class="woods" role="radiogroup" aria-label="Litur á borði">
      ${Object.keys(WOODS).map(w => { const W = WOODS[w]; return `<button type="button" class="wood" role="radio" data-act="tblwood" data-w="${w}" aria-checked="${T.wood === w}"><i style="background:linear-gradient(135deg,${W.top},${W.low});border-color:${W.rim}"></i><span>${W.label}</span></button>`; }).join("")}
    </div>
  </div>
  <div class="card">
    <h2>Hver situr hvar?</h2>
    <p class="lede">Dragðu fólkið á sinn stað. Hin færa sig til svo enginn lendi ofan í öðrum. Barnastólar fylgja forráðamönnum sínum.</p>
    <svg class="table edit" id="tbledit" viewBox="${vb(editorBox(T.shape))}" role="group" aria-label="Sætaskipan">${editorInner()}</svg>
    <button class="more" type="button" data-act="tbleven">Raða jafnt í kringum borðið</button>
  </div>
  <div class="actions">
    <button class="btn" data-act="tblsave" ${UI.busy ? "disabled" : ""}>Vista borðið</button>
    <button class="btn ghost" data-act="tblcancel">Hætta við</button>
  </div>`;
}
const orderByPos = pos => persons().map(p => p.id).sort((a, b) => pos[a] - pos[b]);
function refreshEditor() { const svg = document.getElementById("tbledit"); if (svg) { svg.innerHTML = editorInner(); bakeFigs(svg); } }
// Sá sem er dreginn fer þangað sem fingurinn er. Hinir ýtast til hliðar
// (frá upphaflegum stað), svo enginn lendi ofan í öðrum. Sá sem er dreginn
// yfir miðjuna á öðrum lætur hann skipta um hlið.
function makeRoom(shape, base, id, t) {
  const ids = Object.keys(base).filter(x => x !== id), n = ids.length + 1;
  let g = 58 / perimeter(shape); if (g * n > 1) g = 1 / n;
  const rel = ids.map(x => ({ x, d: ((base[x] - t) % 1 + 1) % 1 })).sort((a, b) => a.d - b.d);
  rel.forEach(r => { if (r.d === 0) r.d = 1e-6; });
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < rel.length; i++) rel[i].d = Math.max(rel[i].d, i ? rel[i - 1].d + g : g);
    for (let i = rel.length - 1; i >= 0; i--) rel[i].d = Math.min(rel[i].d, i < rel.length - 1 ? rel[i + 1].d - g : 1 - g);
  }
  const out = { [id]: t };
  rel.forEach(r => out[r.x] = ((t + r.d) % 1 + 1) % 1);
  return out;
}
function nearestT(shape, x, y) {
  let best = 0, bd = Infinity;
  for (let i = 0; i < 720; i++) { const t = i / 720, [ex, ey] = at(shape, t, CH), d = (ex - x) ** 2 + (ey - y) ** 2; if (d < bd) { bd = d; best = t; } }
  return best;
}
function svgPoint(svg, ev) {
  const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
// Dregið með fingri eða mús (pointer events virka á bæði).
app.addEventListener("pointerdown", ev => {
  const g = ev.target.closest("[data-seat]"), svg = ev.target.closest("#tbledit");
  if (!g || !svg) return;
  ev.preventDefault();
  const id = g.dataset.seat;
  UI.tbl.drag = id; UI.tbl.base = { ...UI.tbl.pos }; UI.tbl.moved = false;
  try { svg.setPointerCapture(ev.pointerId); } catch (e) {}
  refreshEditor();
});
app.addEventListener("pointermove", ev => {
  const T = UI.tbl; if (!T || !T.drag) return;
  const svg = document.getElementById("tbledit"); if (!svg) return;
  const p = svgPoint(svg, ev);
  T.pos = makeRoom(T.shape, T.base, T.drag, nearestT(T.shape, p.x, p.y)); T.moved = true;
  refreshEditor();
});
function endDrag() {
  const T = UI.tbl; if (!T || !T.drag) return;
  T.drag = null; T.base = null; refreshEditor();
}
app.addEventListener("pointerup", endDrag);
app.addEventListener("pointercancel", endDrag);

/* ----- Óskalisti (eigin skjár) ----- */
// Óskir gilda fyrir einn dag í einu: daginn sem er valinn efst.
const wantsOf = (id, k = UI.sel) => D.wishes.filter(w => w.idea_id === id && w.active && w.date === k).map(w => w.member_id);
// Myndir af réttum. Emoji er bráðabirgða; seinna koma alvöru teikningar.
const DISH_EMOJI = [
  [/hambor|borgar/, "🍔"], [/pizz|flatbak/, "🍕"], [/taco|burrit|mexi/, "🌮"], [/lasagn|spag|pasta|hakk/, "🍝"],
  [/sushi/, "🍣"], [/plokk|fisk|ýsa|lax|þorsk/, "🐟"], [/súpa|supa|kjötsúp/, "🍲"], [/kjúkl|kjukl|vængi/, "🍗"],
  [/lamb|læri|steik/, "🍖"], [/pyls/, "🌭"], [/pönnuk|vöffl/, "🥞"], [/salat/, "🥗"], [/graut|grjón|hrísg/, "🍚"],
  [/karr|curry|indv/, "🍛"], [/núðl|nudl|ramen|wok/, "🍜"], [/egg|morgun/, "🍳"], [/kartöfl|franskar/, "🍟"]
];
const dishEmoji = name => { const n = name.toLowerCase(); for (const [re, e] of DISH_EMOJI) if (re.test(n)) return e; return "🍽️"; };
// Mynd af rétti: eigin ljósmynd, valið emoji eða sjálfvalið emoji eftir nafni.
const dishPic = i => i && i.photo ? `<img class="dpic" src="${esc(i.photo)}" alt="">` : foodArt((i && i.emoji) || dishEmoji((i && i.name) || ""));
const PICK_EMOJI = ["🍔","🍕","🌮","🍝","🍣","🐟","🍲","🍗","🍖","🌭","🥞","🥗","🍚","🍛","🍜","🍳","🥘","🫕","🥙","🍱","🥩","🧆","🍤","🥧"];
// "Síðast eldað": hversu langt síðan
function agoTxt(k) {
  if (!k) return "";
  const d = Math.round((fromKey(TODAY) - fromKey(k)) / 864e5);
  return d < 0 ? "Á dagskrá " + fmtDate(k) : d === 0 ? "Í matinn í dag" : d === 1 ? "Síðast í gær" : "Síðast fyrir " + d + " dögum";
}
// Minnkar ljósmynd í lítinn ferning svo hún komist fyrir í gögnunum.
function shrinkPhoto(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const S = 240, c = document.createElement("canvas"); c.width = c.height = S;
      const m = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, S, S);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("Gat ekki lesið myndina")); };
    img.src = url;
  });
}
const STARTERS = ["Hamborgari", "Pizza", "Tacos", "Lasagna", "Plokkfiskur", "Kjötsúpa", "Kjúklingur", "Sushi", "Pylsur", "Pönnukökur"];

function wishScreenHTML() {
  const have = new Set(D.ideas.map(i => i.slug));
  const all = [
    ...D.ideas.map(i => ({ ...i, w: wantsOf(i.id) })),
    ...STARTERS.filter(n => !have.has(slug(n))).map(n => ({ id: "", name: n, slug: slug(n), w: [] }))
  ];
  const today = all.filter(i => i.w.length).sort((a, b) => b.w.length - a.w.length || a.name.localeCompare(b.name, "is"));
  const menu = [...all].sort((a, b) => (!!b.id - !!a.id) || a.name.localeCompare(b.name, "is"));
  const admin = isAdminMe();
  return subHeader("Óskalisti", "Hvað langar þig í " + whenTxt(UI.sel) + "?") + daysHTML(UI.sel) + `
  <section class="card todaywish">
    <div class="shead"><h2>Óskir ${whenTxt(UI.sel)}</h2>${today.length ? `<span class="badge">${today.reduce((n, i) => n + i.w.length, 0)}</span>` : ""}</div>
    ${today.length ? `<ul class="tw-list">${today.map((i, ix) => { const mine = UI.me && i.w.includes(UI.me);
      return `<li class="${ix === 0 ? "top" : ""}">
        <span class="emo-sm">${dishPic(i)}</span>
        <span class="tw-main"><b><button type="button" class="linkname" data-act="opendish" data-slug="${esc(i.slug)}">${esc(i.name)}</button>${ix === 0 && i.w.length > 1 && (!today[1] || today[1].w.length < i.w.length) ? ` <span class="ptag hot">Vinsælast</span>` : ""}${(D.meta[UI.sel] || {}).menu && slug(D.meta[UI.sel].menu) === i.slug ? ` <span class="ptag ok">Í matinn ✓</span>` : ""}</b><span class="whos">${i.w.map(pid => { const p = memberById(pid); return p ? miniAv(p, pid === UI.me) : ""; }).join("")}</span>${i.last_cooked ? `<small class="last">${agoTxt(i.last_cooked)}</small>` : ""}</span>
        <span class="votes" aria-label="${i.w.length} atkvæði">♥ ${i.w.length}</span>
        ${mine ? `<button type="button" class="xbtn" data-act="wantdish" data-id="${i.id}" aria-label="Taka ósk mína af ${esc(i.name)}">✕</button>` : ""}
        ${admin ? `<button type="button" class="btn sm" data-act="cook" data-id="${i.id}">Elda</button>` : ""}
      </li>`; }).join("")}</ul>`
      : `<p class="empty"><span class="emo-bub">🍽️</span>Engar óskir ${whenTxt(UI.sel)} enn<br><small>Pikkaðu á rétt hér fyrir neðan og hann birtist hér.</small></p>`}
  </section>
  ${admin ? promoHTML() : ""}
  <h2 class="sec">Réttir</h2>
  <div class="dish-grid">
    ${menu.map(i => { const mine = UI.me && i.w.includes(UI.me);
      return `<div class="dish-card" aria-pressed="${!!mine}">
        <button type="button" class="dish-open" data-act="opendish" data-slug="${esc(i.slug)}" aria-label="Skoða ${esc(i.name)}">
          <span class="emo-big">${dishPic(i)}</span>
          <b>${esc(i.name)}</b>
          ${i.last_cooked ? `<small class="last">${agoTxt(i.last_cooked)}</small>` : ""}
        </button>
        <button type="button" class="heart-badge" data-act="wantdish" data-id="${i.id}" data-name="${esc(i.name)}" aria-pressed="${!!mine}" aria-label="${mine ? "Taka ósk af" : "Óska mér"} ${esc(i.name)}">${mine ? "♥" : "♡"}${i.w.length ? ` ${i.w.length}` : ""}</button>
      </div>`; }).join("")}
  </div>
  <section class="card addcard">
    <h2>Bæta við eigin rétt</h2>
    <div class="newdish">
      <span class="emo-big preview">${UI.newPhoto ? `<img class="dpic" src="${UI.newPhoto}" alt="">` : foodArt(UI.newEmoji || dishEmoji(UI.newIdea || ""))}</span>
      <input type="text" id="newidea" class="inp" data-k="newidea" value="${esc(UI.newIdea)}" placeholder="T.d. Lasagna ömmu" maxlength="80" aria-label="Nýr réttur" autocomplete="off">
    </div>
    <p class="sublabel">Mynd <small>(eða taktu ljósmynd)</small></p>
    <div class="emopick hscroll" role="radiogroup" aria-label="Mynd">
      <label class="emo-opt photo" aria-label="Taka eða velja ljósmynd">📷<input type="file" accept="image/*" data-act="photo" hidden></label>
      ${PICK_EMOJI.map(e => `<button type="button" class="emo-opt" role="radio" data-act="pickemo" data-e="${e}" aria-checked="${UI.newEmoji === e && !UI.newPhoto}" aria-label="${e}">${foodArt(e)}</button>`).join("")}
    </div>
    <button class="btn block" type="button" data-act="addidea" ${UI.newIdea.trim() ? "" : "disabled"}>Bæta við réttinum</button>
    <button class="btn ghost block rec-wishbtn" type="button" data-act="recopen">🔗 Eða bættu við rétt með uppskrift</button>
  </section>
  ${(() => { const hist = D.ideas.filter(i => i.last_cooked && i.last_cooked <= TODAY).sort((a, b) => a.last_cooked < b.last_cooked ? 1 : -1).slice(0, 5);
    return `<section class="card">
      <h2>Nýlega í matinn</h2>
      ${hist.length ? `<ul class="hist">${hist.map(i => `<li><button type="button" class="hrow" data-act="opendish" data-slug="${esc(i.slug)}"><span class="emo-sm">${dishPic(i)}</span><b>${esc(i.name)}</b><small>${agoTxt(i.last_cooked)}</small></button></li>`).join("")}</ul>`
        : `<p class="empty"><span class="emo-bub">🍳</span>Ekkert eldað enn. Þegar valinn er réttur birtist hann hér, svo enginn eldi það sama of oft.</p>`}
    </section>`; })()}`;
}
/* ----- Réttasíða ----- */
// Pikkað á rétt: stór mynd, hver óskaði sér hans, hráefnin fyrir fjöldann sem er í mat og saga.
function dishOf(sl) {
  const i = D.ideas.find(x => x.slug === sl);
  if (i) return i;
  const n = STARTERS.find(x => slug(x) === sl);
  return n ? { id: "", name: n, slug: sl } : null;
}
function dishHTML() {
  const i = dishOf(UI.dish);
  if (!i) return subHeader("Réttur", "") + `<p class="empty">Fann ekki réttinn.</p>`;
  const k = UI.sel, when = whenTxt(k), admin = isAdminMe();
  const w = i.id ? wantsOf(i.id, k) : [], mine = UI.me && w.includes(UI.me);
  const onMenu = (D.meta[k] || {}).menu && slug(D.meta[k].menu) === i.slug;
  // Saga: hverjir hafa óskað sér réttarins og hversu oft hann var í matinn síðustu vikur
  const H = history(), from = addDays(TODAY, -HIST_DAYS);
  const counts = {};
  if (i.id) H.wishes.filter(x => x.idea_id === i.id && x.active && x.date >= from && x.date <= TODAY).forEach(x => { counts[x.member_id] = (counts[x.member_id] || 0) + 1; });
  const fans = Object.entries(counts).map(([id, n]) => ({ p: memberById(id), n })).filter(x => x.p).sort((a, b) => b.n - a.n);
  const cookedDays = H.meta.filter(m => m.menu && !m.leftover && slug(m.menu) === i.slug && m.date >= from && m.date <= TODAY).map(m => m.date);
  const cooked = cookedDays.filter(d => d < TODAY).length;
  const last = [...cookedDays, ...(i.last_cooked && i.last_cooked <= TODAY ? [i.last_cooked] : [])].sort().at(-1);
  // Hráefni fyrir fjöldann sem er í mat þennan dag
  const r = recipeOf(i.name), pr = portionsFor(k);
  const list = r ? buildList([{ date: k, name: i.name, label: i.name, portions: pr.n, items: r.items }]) : [];
  const head = (n, txt) => `<div class="shead"><h2>${n}</h2>${txt ? `<span class="badge">${txt}</span>` : ""}</div>`;
  return subHeader(i.name, last ? agoTxt(last) : "Réttur") + `
  <section class="card dishhero${mine ? " mine" : ""}">
    <div class="dh-stage"><span class="dh-pic">${dishPic(i)}</span>${onMenu ? `<span class="dh-flag">Í matinn ${when} ✓</span>` : ""}</div>
    <div class="dh-acts">
      <button type="button" class="btn big wishbtn" data-act="wantdish" data-id="${i.id}" data-name="${esc(i.name)}" aria-pressed="${!!mine}">${mine ? "♥ Þú óskaðir þér þessa" : "♡ Mig langar í þetta " + when}</button>
      ${admin && i.id && !onMenu ? `<button type="button" class="btn ghost big" data-act="cook" data-id="${i.id}">Elda ${when}</button>` : ""}
      <button type="button" class="btn ghost big cookgo" data-act="cookmode" data-slug="${esc(i.slug)}">👩‍🍳 Eldunarhamur${r && r.steps.length ? ` <small>${r.steps.length} skref</small>` : ""}</button>
    </div>
    ${daysHTML(k)}
  </section>

  <section class="card dishwho">
    ${head("Hver óskaði sér?", w.length ? "♥ " + w.length : "")}
    ${w.length ? `<div class="dw-row">${w.map(pid => { const p = memberById(pid); return p ? `<span class="dw-p">${avHTML(p)}<b>${esc(pid === UI.me ? "Þú" : p.name)}</b></span>` : ""; }).join("")}</div>`
      : `<p class="lede small dw-none">Enginn hefur óskað sér þessa ${when}. ${UI.me ? "Vertu fyrst/ur!" : ""}</p>`}
    ${fans.length ? `<h3 class="ccat">Síðustu ${Math.round(HIST_DAYS / 7)} vikur</h3>
      <ul class="dw-fans">${fans.slice(0, 5).map(x => `<li>${miniAv(x.p, x.p.id === UI.me)}<b>${esc(x.p.id === UI.me ? "Þú" : x.p.name)}</b><span>${x.n} ${x.n === 1 ? "ósk" : "óskir"}</span></li>`).join("")}</ul>` : ""}
  </section>

  <section class="card dishing">
    ${head("Hráefni", list.length ? "Fyrir " + pr.people : "")}
    ${list.length ? `<p class="lede small">${pr.guess ? "Miðað við alla " + when + ", því enginn hefur svarað enn." : "Miðað við þau sem eru í mat " + when + "."}${pr.guests ? " Gestir taldir með." : ""}</p>
      ${dietWarnHTML(list, k)}
      <ul class="ing">${list.map(x => `<li><span>${esc(x.name)}${itemWarn(x)}</span><b>${esc(fmtQty(x.qty, x.unit))}</b></li>`).join("")}</ul>
      ${admin && i.id && !onMenu ? `<p class="lede small">Þegar þú velur „Elda“ fer þetta beint í innkaupalistann.</p>` : onMenu ? `<button type="button" class="btn ghost" data-act="opencart">Skoða innkaupalistann</button>` : ""}`
      : `<p class="lede small">Engin uppskrift enn fyrir þennan rétt. Bættu við uppskrift hér fyrir neðan og hráefnið fer beint í innkaupalistann.</p>`}
  </section>

  ${r && r.own ? `<section class="card dishrec">
    ${head("Uppskriftin ykkar", r.R.servings ? "Fyrir " + r.R.servings : "")}
    ${r.R.src && hostOf(r.R.src) ? `<a class="rec-src" href="${esc(r.R.src)}" target="_blank" rel="noopener noreferrer">🔗 ${esc(hostOf(r.R.src))} ↗</a>` : ""}
    ${r.R.steps.length ? `<ol class="rec-steps">${r.R.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
    ${r.R.ing.length ? `<details class="rec-orig"><summary>Hráefnið eins og í uppskriftinni</summary><ul class="rec-ing">${r.R.ing.map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}
    <div class="rec-row"><button type="button" class="btn ghost sm" data-act="recedit" data-slug="${esc(i.slug)}">✎ Breyta</button><button type="button" class="linkbtn" data-act="recdel" data-slug="${esc(i.slug)}">Taka uppskriftina af</button></div>
  </section>` : `<section class="card dishrec add">
    <div class="rec-addtxt"><b>Áttu uppskrift að ${esc(i.name)}?</b><small>Límdu inn hlekk eða texta. Hráefnið fer í innkaupalistann og skrefin í eldunarhaminn.</small></div>
    <button type="button" class="btn ghost" data-act="recopen" data-slug="${esc(i.slug)}">🔗 Bæta við uppskrift</button>
  </section>`}

  <section class="card dishmore">
    <ul class="dm-list">
      <li><span>Í matinn síðustu ${Math.round(HIST_DAYS / 7)} vikur</span><b>${cooked ? cooked + (cooked === 1 ? " sinni" : " sinnum") : "Ekki enn"}</b></li>
      <li><span>Síðast eldað</span><b>${last ? agoTxt(last).replace(/^Síðast /, "").replace(/^Í matinn í dag$/, "Í dag").replace(/^fyrir/, "Fyrir").replace(/^í gær/, "Í gær") : "Ekki enn"}</b></li>
    </ul>
    ${i.id ? `<label class="btn ghost sm photobtn">📷 ${i.photo ? "Skipta um mynd" : "Setja inn ljósmynd"}<input type="file" accept="image/*" data-act="dishphoto" data-id="${i.id}" hidden></label>` : ""}
  </section>`;
}

/* ----- Uppskriftir fjölskyldunnar (hlekkur eða texti) ----- */
// Eigin uppskrift réttar (idea.recipe) gengur fyrir innbyggðu uppskriftunum í karfa.js.
// recipe = { src, servings, ing: [línur], steps: [texti], items: [vörur í innkaupalistann] }
function recipeOf(name) {
  const i = ideaOf(name), R = i && i.recipe;
  if (R && ((R.items || []).length || (R.steps || []).length)) return { items: R.items || [], steps: (R.steps || []).map(t => [t, minutesIn(t)]), own: true, R };
  return recipeFor(name);
}
const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
function recOpen(sl, tab = "link", extra = {}) {
  UI.rec = { slug: sl || "", tab, url: "", text: "", name: "", busy: false, err: "", prev: null, ...extra };
  render(); setTimeout(() => app.querySelector(tab === "text" ? '[data-k="rectext"]' : '[data-k="recurl"]')?.focus(), 80);
}
// Texti eigin uppskriftar til að breyta henni (sama snið og þegar texti er límdur inn)
const recAsText = (name, R) => [name, R.servings ? "Fyrir " + R.servings : "", "", "Hráefni", ...(R.ing || []), "", "Aðferð", ...(R.steps || []).map((t, n) => (n + 1) + ". " + t)].filter((x, n) => x || n > 1).join("\n");
function recSheetHTML() {
  const R = UI.rec, P = R.prev, target = R.slug ? dishOf(R.slug) : null;
  const title = target ? "Uppskrift: " + target.name : "Réttur með uppskrift";
  let body;
  if (P) {
    const sv = P.servings || 4;
    body = `${target ? "" : `<p class="sublabel">Heiti réttarins</p><input class="inp" type="text" data-k="recname" value="${esc(R.name)}" maxlength="80" aria-label="Heiti réttarins" autocomplete="off">`}
      <div class="rec-sv"><span>Uppskriftin er fyrir</span>
        <button type="button" class="iconbtn sm" data-act="recsv" data-d="-1" aria-label="Færri">−</button><b>${sv}</b>
        <button type="button" class="iconbtn sm" data-act="recsv" data-d="1" aria-label="Fleiri">+</button><span>manns</span></div>
      ${P.servings ? "" : `<p class="lede small rec-note">Ég fann ekki fyrir hve marga hún er. Breyttu tölunni ef hún passar ekki, þá verður magnið í innkaupalistanum rétt.</p>`}
      <h3 class="ccat">Hráefni (${P.ing.length})</h3>
      ${P.ing.length ? `<ul class="rec-ing">${P.ing.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="lede small">Ekkert hráefni fannst.</p>`}
      <h3 class="ccat">Aðferð (${P.steps.length} skref)</h3>
      ${P.steps.length ? `<ol class="rec-steps">${P.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : `<p class="lede small">Engin skref fundust. Eldunarhamurinn notar þá almenn skref.</p>`}
      <div class="rec-acts"><button type="button" class="btn big" data-act="recsave" ${R.busy ? "disabled" : ""}>${R.busy ? "Vista…" : "Vista uppskriftina"}</button>
        <button type="button" class="linkbtn" data-act="recback">Til baka</button></div>`;
  } else {
    const link = R.tab === "link";
    body = `<div class="pchips rec-tabs" role="tablist">
        <button type="button" class="chip" role="tab" data-act="rectab" data-v="link" aria-selected="${link}">🔗 Hlekkur</button>
        <button type="button" class="chip" role="tab" data-act="rectab" data-v="text" aria-selected="${!link}">📋 Líma texta</button></div>
      ${link ? `<input class="inp" type="url" inputmode="url" data-k="recurl" value="${esc(R.url)}" placeholder="https://… hlekkur á uppskrift" aria-label="Hlekkur á uppskrift" autocomplete="off" enterkeyhint="go">
        ${R.err ? `<div class="rec-err" role="alert"><b>${esc(R.err)}</b>
          <span>Opnaðu uppskriftina, veldu allan textann (hráefni og aðferð), afritaðu og límdu hann hér.</span>
          <div class="rec-errbtns">${cleanUrl(R.url) ? `<a class="btn ghost sm" href="${esc(cleanUrl(R.url))}" target="_blank" rel="noopener noreferrer">Opna síðuna ↗</a>` : ""}<button type="button" class="btn sm" data-act="rectab" data-v="text">📋 Líma texta</button></div></div>` : ""}
        <button type="button" class="btn big block" data-act="recfetch" ${R.busy ? "disabled" : ""}>${R.busy ? "Sæki uppskriftina…" : "Sækja uppskrift"}</button>
        <p class="lede small rec-hint">Virkar með flestum stórum uppskriftasíðum. Sumar síður leyfa það ekki, þá er hægt að líma textann inn.</p>`
      : `<textarea class="inp rec-text" data-k="rectext" rows="9" aria-label="Texti uppskriftar" placeholder="Lasagna ömmu&#10;Fyrir 4&#10;&#10;Hráefni&#10;500 g nautahakk&#10;1 laukur&#10;&#10;Aðferð&#10;1. Steiktu laukinn og hakkið…">${esc(R.text)}</textarea>
        ${R.err ? `<div class="rec-err" role="alert"><b>${esc(R.err)}</b></div>` : ""}
        <button type="button" class="btn big block" data-act="recparse">Lesa textann</button>
        <p class="lede small rec-hint">Best er að hafa línurnar „Hráefni“ og „Aðferð“ með, en ég reyni líka án þeirra.</p>`}`;
  }
  return `<div class="sheet" data-act="recclose"><div class="card rec-sheet" data-stop>
    <div class="sethead"><h2>${esc(title)}</h2><button type="button" class="iconbtn sm" data-act="recclose" aria-label="Loka">${ICON.out}</button></div>
    ${body}
  </div></div>`;
}
async function recFetch() {
  const R = UI.rec, url = cleanUrl(R.url);
  if (!url) { R.err = "Þetta lítur ekki út eins og hlekkur. Hann byrjar oftast á https://"; render(); return; }
  R.url = url; R.busy = true; R.err = ""; render();
  try {
    const P = await fetchRecipe(url);
    if (UI.rec !== R) return; // blaðinu var lokað á meðan
    R.prev = P; R.name = P.name || "";
  } catch (e) { if (UI.rec !== R) return; R.err = e.message; }
  R.busy = false; render();
}
function recParse() {
  const R = UI.rec, P = parseText(R.text);
  if (!P.ing.length && !P.steps.length) { R.err = "Ég fann hvorki hráefni né skref í textanum."; render(); return; }
  if (R.url && !P.src) P.src = cleanUrl(R.url);
  R.prev = P; R.err = ""; R.name = P.name || R.name || ""; render();
}
async function recSave() {
  const R = UI.rec, P = R.prev; if (!P || R.busy) return;
  let i = R.slug ? dishOf(R.slug) : null;
  const name = (i ? i.name : R.name || P.name || "").trim();
  if (!name) { toast("Gefðu réttinum nafn"); app.querySelector('[data-k="recname"]')?.focus(); return; }
  R.busy = true; render();
  if (!i || !i.id) i = await ensureIdea(name.charAt(0).toUpperCase() + name.slice(1));
  if (!i) { R.busy = false; render(); return; }
  const recipe = { src: P.src || "", servings: P.servings || 0, ing: P.ing, steps: P.steps, items: itemsOf(P.ing, P.servings || 4) };
  const id = i.id;
  write("r:" + id, d => { const x = d.ideas.find(y => y.id === id); if (x) x.recipe = recipe; }, () => store.updateIdea(id, { recipe }));
  if (UI.me && !R.slug) toggleWish(id, true);
  const from = UI.view === "dish" ? UI.dishFrom : UI.view;
  UI.rec = null; UI.dish = i.slug; UI.dishFrom = from; UI.view = "dish"; render();
  toast("Uppskriftin er komin inn 🎉"); blip("wish");
  // Mynd af síðunni ef rétturinn á enga (má mistakast, þá helst teikningin)
  if (P.image && !i.photo) {
    try { const b = await fetchImage(P.image); if (b) { const photo = await shrinkPhoto(b);
      write("p:" + id, d => { const x = d.ideas.find(y => y.id === id); if (x && !x.photo) x.photo = photo; }, () => store.updateIdea(id, { photo })); render(); } } catch (e) {}
  }
}

function toggleWish(id, forceOn) {
  if (!UI.me) { toast("Veldu fyrst hver þú ert."); return; }
  const cur = wantsOf(id).includes(UI.me), on = forceOn ? true : !cur;
  if (forceOn && cur) return;
  const k = UI.sel, w = { household_id: D.household.id, idea_id: id, member_id: UI.me, date: k, active: on };
  write("w:" + id + UI.me, d => {
    d.wishes = d.wishes.filter(x => !(x.idea_id === id && x.member_id === UI.me && x.date === k)); d.wishes.push({ ...w });
  }, () => store.upsertWish(w));
}
async function addIdea() {
  const name = UI.newIdea.trim(); if (!name) { toast("Skrifaðu nafn á réttinum"); return; }
  const pic = { emoji: UI.newEmoji || null, photo: UI.newPhoto || null };
  UI.newIdea = ""; UI.newEmoji = ""; UI.newPhoto = "";
  const s = slug(name), ex = D.ideas.find(i => i.slug === s);
  if (ex) {
    if (pic.emoji || pic.photo) { Object.assign(ex, pic); store.updateIdea(ex.id, pic).catch(() => toast("Tókst ekki að vista myndina.")); }
    toggleWish(ex.id, true); render(); return;
  }
  const idea = { id: uid(), household_id: D.household.id, name: name.charAt(0).toUpperCase() + name.slice(1), slug: s };
  if (pic.emoji) idea.emoji = pic.emoji;
  if (pic.photo) idea.photo = pic.photo;
  D.ideas.push({ ...idea, last_cooked: null, archived: false });
  pending.set("i:" + idea.id, d => { if (!d.ideas.some(i => i.id === idea.id || i.slug === s)) d.ideas.push({ ...idea, last_cooked: null, archived: false }); });
  try { await store.insertIdea(idea); } catch (e) { toast("Tókst ekki að vista hugmyndina."); }
  pending.delete("i:" + idea.id);
  const real = D.ideas.find(i => i.slug === s);
  if (real && UI.me) toggleWish(real.id, true);
  render();
}

/* ----- Innkaupalisti ----- */
// Réttirnir sem stjórnandinn velur ("Elda") verða að innkaupalista. Magnið fylgir fjöldanum
// sem er í mat hvern dag, svo listinn breytist sjálfkrafa ef einhver skráir sig úr mat.
// Í prufu er listinn geymdur á tækinu og ekkert er sent til Krónunnar.
const promoOn = () => ls.get("km-promo", "1") === "1";
let CART = null, CART_HID = "";
const cart = () => { if (!CART || CART_HID !== D.household.id) { CART_HID = D.household.id; CART = loadCart(CART_HID); } return CART; };
function cartSet(fn) { fn(cart()); saveCart(CART_HID, CART); render(); }
const isWeekend = k => [5, 6].includes(fromKey(k).getDay());
// Skammtar: hver fullorðinn/eldri einn skammtur, lítil börn hálfur. Ef enginn hefur svarað er miðað við alla.
function portionsFor(k) {
  const sm = summary(k), n = sm.in.length + sm.late.length, g = guestCount(k);
  const pr = n ? { n: n + g + sm.kids.length * 0.5, guess: false, people: n + g + sm.kids.length, guests: g }
    : { n: persons().length + g + kids().length * 0.5, guess: true, people: persons().length + g + kids().length, guests: g };
  // Þau sem borða afganga með matnum þurfa ekki skammt af nýja réttinum
  const eat = Math.min(leftEaters(k), Math.max(0, Math.floor(pr.n) - 1));
  return eat ? { ...pr, n: pr.n - eat, people: pr.people - eat, eat } : pr;
}
function cartMeals() {
  const c = cart(), out = [];
  DATES.forEach(k => {
    const menu = (D.meta[k] || {}).menu; if (!menu) return;
    if ((D.meta[k] || {}).leftover) return; // afgangar: ekkert að kaupa
    const pr = portionsFor(k), wd = " (" + WD[fromKey(k).getDay()].toLowerCase() + ")";
    // Réttur eða sætt sem er þegar pantað kemur ekki aftur í listann (nema skipt sé um rétt).
    if (c.ordered[k + "|m"] !== slug(menu)) {
      const r = recipeOf(menu), idea = D.ideas.find(i => i.slug === slug(menu));
      out.push({ date: k, name: menu, label: menu + wd, portions: pr.n, pr, items: r ? r.items : [], idea, known: !!r });
    }
    const sw = c.sweets[k] && sweetById(c.sweets[k]);
    if (sw && c.ordered[k + "|s"] !== sw.id) out.push({ date: k, name: sw.name, label: sw.name + wd, portions: pr.n, pr, items: sw.items, sweet: sw, known: true });
  });
  return out;
}
function cartItems() {
  const c = cart();
  const list = buildList(cartMeals());
  c.extras.forEach(x => list.push({ key: "x:" + x.id, id: x.id, by: x.by, ask: x.ask, name: x.name, qty: x.n || 1, unit: "stk", cat: x.cat || guessCat(x.name), for: [], extra: true }));
  return list.sort((a, b) => CATS.indexOf(a.cat) - CATS.indexOf(b.cat));
}
const qtyTxt = x => x.extra ? (x.qty > 1 ? x.qty + " stk" : "") : fmtQty(x.qty, x.unit);
const catName = c => CAT_LABEL[c] || c;
// "Eitthvað sætt með?" á föstudögum og laugardögum, eftir að maturinn er valinn. Bara stjórnandinn sér þetta.
function sweetPromptHTML(k) {
  if (!promoOn() || !isWeekend(k) || !(D.meta[k] || {}).menu || cart().sweets[k]) return "";
  return `<section class="card sweetq">
    <div class="shead"><h2>Eitthvað sætt á ${WDFULL[fromKey(k).getDay()].replace("dagur", "daginn")}?</h2><span class="ptag">Bara þú sérð þetta</span></div>
    <div class="sweet-grid">${SWEETS.map(s => `<button type="button" class="sweet-opt" data-act="sweet" data-date="${k}" data-v="${s.id}"><span>${s.emo}</span><b>${esc(s.name)}</b></button>`).join("")}</div>
    <button type="button" class="linkbtn" data-act="sweet" data-date="${k}" data-v="no">Ekki í þetta sinn</button>
  </section>`;
}
// Tilboðsréttir vikunnar: sýnishorn af því sem Krónan gæti boðið. Merkt skýrt, bara fyrir stjórnandann.
function promoHTML() {
  if (!promoOn()) return "";
  return `<section class="card promo">
    <div class="shead"><h2>Tilboðsréttir vikunnar</h2><span class="ptag">Sýnishorn</span></div>
    <p class="lede small" style="margin:0 0 6px">Í samstarfi við Krónuna. Hráefnið er á tilboði þessa vikuna. Aðeins þú sérð þetta.</p>
    <ul class="tw-list">${PROMO.map(p => `<li><span class="emo-sm">${p.emo}</span><span class="tw-main"><b>${esc(p.name)}</b><small class="last">${esc(p.deal)}</small></span>
      <button type="button" class="btn ghost sm" data-act="promocook" data-name="${esc(p.name)}">Elda ${esc(whenTxt(UI.sel))}</button></li>`).join("")}</ul>
  </section>`;
}
function cartHTML() {
  const c = cart(), meals = cartMeals(), items = cartItems(), admin = isAdminMe();
  const live = items.filter(x => !c.have[x.key]), got = live.filter(x => c.checked[x.key]).length;
  const dishes = meals.filter(m => !m.sweet);
  const mealsCard = `<section class="card cart-meals">
    <div class="shead"><h2>Réttirnir</h2>${dishes.length ? `<span class="badge">${dishes.length}</span>` : ""}</div>
    ${meals.length ? `<ul class="tw-list">${meals.map(m => `<li>
      <span class="emo-sm">${m.sweet ? m.sweet.emo : dishPic(m.idea || { name: m.name })}</span>
      <span class="tw-main"><b>${esc(m.name)}${m.sweet ? ` <span class="ptag">Sætt</span>` : ""}</b>
      <small class="last">${WDFULL[fromKey(m.date).getDay()].replace(/^./, x => x.toUpperCase())} · ${m.pr.guess ? "fyrir alla (" + m.pr.people + ")" : "fyrir " + m.pr.people}${m.pr.eat ? ` · ♻️ ${m.pr.eat} ${m.pr.eat === 1 ? "borðar" : "borða"} afganga` : ""}${m.known ? "" : " · engin uppskrift enn, bættu hráefninu við hér fyrir neðan"}</small></span>
      ${m.sweet && admin ? `<button type="button" class="xbtn" data-act="sweet" data-date="${m.date}" data-v="no" aria-label="Taka ${esc(m.name)} af listanum">✕</button>` : ""}
    </li>`).join("")}</ul>
    <p class="lede small">Magnið fylgir því hverjir eru í mat. Ef einhver skráir sig úr mat minnkar listinn sjálfkrafa.</p>`
    : c.orders.length ? `<p class="empty"><span class="emo-bub">✅</span>Allt pantað!<br><small>Nýir réttir sem eru valdir birtast hér. Fyrri pantanir eru neðst.</small></p>`
    : `<p class="empty"><span class="emo-bub">🛒</span>Engir réttir valdir enn<br><small>${admin ? "Ýttu á „Elda“ á óskalistanum og hráefnið birtist hér." : "Þegar búið er að velja kvöldmatinn birtist hráefnið hér."}</small></p>
       <button class="btn ghost" data-act="openwish" style="display:block;margin:10px auto 0">Fara á óskalistann</button>`}
  </section>`;
  const sweets = admin ? DATES.map(k => sweetPromptHTML(k)).join("") : "";
  const byCat = CATS.map(cat => [cat, items.filter(x => x.cat === cat && !c.have[x.key])]).filter(([, l]) => l.length);
  const haveL = items.filter(x => c.have[x.key]);
  const row = x => { const on = !!c.checked[x.key], have = !!c.have[x.key];
    return `<li class="ci${on ? " on" : ""}${have ? " have" : ""}">
      <button type="button" class="cbox" data-act="cartcheck" data-key="${esc(x.key)}" aria-pressed="${on}" ${have ? "disabled" : ""} aria-label="${esc(x.name)}">${on ? "✓" : ""}</button>
      <span class="ci-main"><b>${esc(x.name)}</b>${x.for.length ? `<small>${esc(x.for.join(", "))}</small>` : ""}${x.by && memberById(x.by) ? `<small class="ci-by">${esc(memberById(x.by).name)} ${x.ask ? "óskaði eftir þessu" : "bætti þessu við"}</small>` : ""}${itemWarn(x)}</span>
      ${qtyTxt(x) ? `<span class="qty">${esc(qtyTxt(x))}</span>` : ""}
      ${!canAdd() ? (have ? `<span class="qty">Á til ✓</span>` : "") : x.extra ? `<button type="button" class="xbtn" data-act="cartdel" data-id="${x.id}" aria-label="Fjarlægja ${esc(x.name)}">✕</button>`
        : `<button type="button" class="havebtn" data-act="carthave" data-key="${esc(x.key)}" aria-pressed="${have}">${have ? "Á til ✓" : "Á til"}</button>`}
    </li>`; };
  const listCard = `<section class="card">
    <div class="shead"><h2>Listinn</h2>${live.length ? `<span class="badge${got === live.length ? " ok" : ""}">${got} af ${live.length} í körfu</span>` : ""}</div>
    ${live.length ? `<button type="button" class="btn big shopgo" data-act="openshop">🛒 Ég er í búðinni ${ICON.go}</button>` : ""}
    ${catOpenHTML()}
    ${byCat.length ? byCat.map(([cat, l]) => `<h3 class="ccat cl-cat"><span>${CAT_EMO[cat] || "🛒"}</span>${esc(catName(cat))}</h3><ul class="clist">${l.map(row).join("")}</ul>`).join("") : `<p class="lede small">Listinn er tómur.</p>`}
    ${haveL.length ? `<details class="havefold"><summary>🏠 Á til heima <span class="badge ok">${haveL.length}</span><small>Fer ekki í pöntunina. Pikkaðu til að skoða.</small></summary><ul class="clist">${haveL.map(row).join("")}</ul></details>` : ""}
    ${got ? `<button type="button" class="linkbtn" data-act="cartclear">Taka hök af öllu</button>` : ""}
    ${asksHTML(true)}
  </section>`;
  const d = DELIVERY.find(x => x.id === c.delivery);
  const days = DATES.slice(0, 4);
  const needStore = c.delivery === "pickup" || c.delivery === "cooler", needSlot = c.delivery === "home" || c.delivery === "pickup", needDay = c.delivery && c.delivery !== "scan";
  const ready = live.length && d && (!needStore || c.store) && (!needDay || c.day) && (!needSlot || c.slot);
  const delivCard = `<section class="card deliv">
    <h2>Hvernig viltu fá vörurnar?</h2>
    <div class="deliv-grid" role="radiogroup" aria-label="Afhending">${DELIVERY.map(o => `<button type="button" class="deliv-opt" role="radio" data-act="deliv" data-v="${o.id}" aria-checked="${c.delivery === o.id}"><span>${o.emo}</span><b>${esc(o.name)}</b><small>${esc(o.sub)}</small></button>`).join("")}</div>
    ${needStore ? `<p class="sublabel">${c.delivery === "cooler" ? "Kælir við Krónuna á" : "Krónan á"}</p><div class="chips hscroll">${STORES.map(s => `<button type="button" class="tchip soft" data-act="delstore" data-v="${s}" aria-pressed="${c.store === s}">${s}</button>`).join("")}</div>` : ""}
    ${needDay ? `<p class="sublabel">Hvaða dag?</p><div class="chips hscroll">${days.map((k, i) => `<button type="button" class="tchip soft" data-act="delday" data-v="${k}" aria-pressed="${c.day === k}">${i === 0 ? "Í dag" : i === 1 ? "Á morgun" : WD[fromKey(k).getDay()] + " " + fmtDate(k)}</button>`).join("")}</div>` : ""}
    ${needSlot ? `<p class="sublabel">Klukkan</p><div class="chips hscroll">${SLOTS.map(s => `<button type="button" class="tchip soft" data-act="delslot" data-v="${s}" aria-pressed="${c.slot === s}">${s}</button>`).join("")}</div>` : ""}
    ${d ? `<button class="btn big cartgo" data-act="cartsend" ${ready ? "" : "disabled"}>${c.delivery === "scan" ? "Senda á Skundalistann" : "Panta hjá Krónunni"} ${ICON.go}</button>
      <p class="lede small">Prufa: Krónan er ekki tengd enn, svo engin pöntun fer af stað. Listinn er afritaður og þú getur límt hann í Krónuappið.</p>` : ""}
  </section>`;
  const done = UI.cartDone ? `<div class="sheet" data-act="cartdone"><div class="card" data-stop>
    <p class="cart-done-emo">${UI.cartDone.emo}</p>
    <h2>Listinn er afritaður</h2>
    <p class="lede">${esc(UI.cartDone.txt)}</p>
    <ol class="steps"><li>Opnaðu Krónuappið (Snjallverslun)</li><li>Farðu í Skundalistann eða innkaupalista</li><li>Haltu fingri niðri og veldu <b>Líma</b></li></ol>
    ${UI.cartDone.fallback ? `<textarea class="fallback" readonly aria-label="Listinn">${esc(UI.cartDone.fallback)}</textarea>` : ""}
    <p class="lede small">Þegar Krónan tengist fer karfan beint til þeirra og þetta skref hverfur.</p>
    <button class="btn" data-act="cartdone">Loka</button>
  </div></div>` : "";
  const histCard = c.orders.length ? `<section class="card ohist">
    <h2>Fyrri pantanir</h2>
    ${c.orders.map(o => { const od = DELIVERY.find(x => x.id === o.delivery) || { emo: "🛒", name: "Pöntun" };
      return `<details class="order"><summary><span class="emo-sm">${od.emo}</span><span class="tw-main"><b>${esc(od.name)}${o.store ? " · " + esc(o.store) : ""}</b>
        <small class="last">Pantað ${fmtDate(o.at.slice(0, 10))} kl. ${hhmm(o.at)} · ${o.items.length} ${o.items.length === 1 ? "vara" : "vörur"}</small></span></summary>
        ${o.meals.length ? `<p class="lede small" style="margin:6px 0">${esc(o.meals.join(", "))}</p>` : ""}
        <ul class="olist">${o.items.map(x => `<li><span>${esc(x.name)}</span><b>${esc(x.qty)}</b></li>`).join("")}</ul>
        <button type="button" class="btn ghost sm" data-act="reorder" data-id="${o.id}">Afrita listann aftur</button>
      </details>`; }).join("")}
  </section>` : "";
  return subHeader("Innkaupalisti", "Kvöldmatur næstu daga") + asksHTML() + emptyCardHTML() + mealsCard + sweets + listCard
    + (canAdd() ? (items.length ? delivCard : "") + histCard : "") + done + (UI.perm && isAdminMe() ? permSheetHTML() : "");
}
function cartAdd() {
  const name = (UI.cartNew || "").trim(); if (!name) { toast("Skrifaðu hvað vantar"); return; }
  if (putItem(name)) UI.cartNew = "";
  render();
  setTimeout(() => app.querySelector("#cartnew")?.focus(), 30);
}
// Bætir vöru á listann (ekki tvisvar sama varan) og man hvað fjölskyldan kaupir oft
function addExtra(name, cat, more, by) {
  const nm = name.charAt(0).toUpperCase() + name.slice(1), low = nm.toLowerCase();
  cartSet(c => {
    const ex = c.extras.find(x => x.name.toLowerCase() === low);
    if (ex) { if (more) ex.n = (ex.n || 1) + 1; }
    else c.extras.push({ id: uid(), name: nm, cat: cat || guessCat(nm), n: 1, ...(by ? { by } : {}) });
    c.freq = c.freq || {}; c.freq[nm] = (c.freq[nm] || 0) + 1;
  });
}
const extraByName = n => cart().extras.find(x => x.name.toLowerCase() === n.toLowerCase());
// Algengar vörur með einu pikki. Það sem þið kaupið oft kemur fremst.
function catOpenHTML() {
  return `<button type="button" class="cat-open" data-act="opencatalog"><span class="cat-open-emo" aria-hidden="true">🧺</span><span><b>＋ ${canAdd() ? "Bæta við vörum" : "Óska eftir vörum"}</b><small>Leita eða velja úr ${Object.values(CATALOG).flat().length} vörum í ${Object.keys(CATALOG).length} flokkum</small></span>${ICON.go}</button>`;
}
function quickAddHTML() {
  const f = cart().freq || {}, qn = new Set(QUICK.map(q => q[1]));
  const often = Object.entries(f).filter(([n, k]) => k >= 2 && !qn.has(n)).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n]) => ["🔁", n, ""]);
  const all = [...often, ...[...QUICK].sort((a, b) => (f[b[1]] || 0) - (f[a[1]] || 0))];
  return `<p class="sublabel qa-lbl">Algengast</p>
    <div class="qa-row hscroll">${all.map(([e, n, cat]) => { const on = !!extraByName(n) || !!askByName(n);
      return `<button type="button" class="qa-chip" data-act="quickadd" data-name="${esc(n)}" data-cat="${esc(cat)}" aria-pressed="${on}"><span>${on ? "✓" : e}</span>${esc(n)}</button>`; }).join("")}</div>`;
}
/* ----- Innkaupaóskir ----- */
// Stjórnandinn ræður hverjir bæta beint á listann (members.shop = "direct"). Hinir senda ósk ("ask") sem hann
// samþykkir eða hafnar. Sá sem hefur ekki verið stilltur sendir ósk, svo ekkert laumist óvart á listann.
const others = () => persons().filter(p => p.id !== adminId());
const adminName = () => (memberById(adminId()) || { name: "Stjórnandinn" }).name;
const canAdd = () => isAdminMe() || (memberById(UI.me) || {}).shop === "direct";
const newAsks = () => cart().asks.filter(a => a.status === "new");
const myAsks = () => cart().asks.filter(a => a.by.includes(UI.me));
const askByName = n => myAsks().find(a => a.status === "new" && a.name.toLowerCase() === n.trim().toLowerCase());
const setShop = (id, v) => write("shop:" + id, d => { const m = d.members.find(x => x.id === id); if (m) m.shop = v; }, () => store.updateMember(id, { shop: v }));
function permTxt() {
  const ok = others().filter(p => p.shop === "direct").map(p => esc(p.name)), rest = others().length - ok.length;
  return ok.length ? listAnd(ok) + (ok.length === 1 ? " bætir" : " bæta") + " beint á listann" + (rest ? ", hin senda ósk" : "") : "Allir aðrir senda þér ósk";
}
// Öll viðbót fer hér í gegn: beint á listann eða sem ósk. Skilar false ef ekkert gerðist.
function putItem(name, cat, more) {
  if (!UI.me) { toast("Veldu fyrst hver þú ert."); UI.view = "main"; render(); return false; }
  const nm = name.trim().replace(/^./, x => x.toUpperCase()), had = extraByName(nm);
  if (had && !(canAdd() && more)) { toast(nm + " er þegar á listanum ✓"); return !!canAdd(); }
  if (canAdd()) { addExtra(nm, cat, more, isAdminMe() ? "" : UI.me); if (!more) toast(nm + " komið á listann 🛒"); return true; }
  const low = nm.toLowerCase();
  cartSet(c => {
    const day = Date.now() - 3 * 864e5; // svaraðar óskir hverfa eftir þrjá daga
    c.asks = c.asks.filter(a => a.status === "new" ? true : Date.parse(a.at) > day && a.name.toLowerCase() !== low);
    const a = c.asks.find(x => x.status === "new" && x.name.toLowerCase() === low);
    if (!a) c.asks.push({ id: uid(), name: nm, cat: cat || guessCat(nm), n: 1, by: [UI.me], status: "new", at: new Date().toISOString() });
    else if (!a.by.includes(UI.me)) a.by.push(UI.me);
    else if (more) a.n++;
  });
  if (!more) toast("🙋 " + adminName() + " fær óskina: " + nm);
  return true;
}
function answerAsk(ids, status) {
  const L = cart().asks.filter(a => ids.includes(a.id)); if (!L.length) return;
  if (status === "ok") L.forEach(a => {
    if (!extraByName(a.name)) { addExtra(a.name, a.cat, false, a.by[0]); const x = extraByName(a.name); x.n = a.n; x.ask = true; }
  });
  cartSet(c => c.asks.forEach(a => { if (ids.includes(a.id)) { a.status = status; a.at = new Date().toISOString(); } }));
  toast(status === "no" ? "Allt í lagi, " + L[0].name + " fer ekki á listann" : L.length === 1 ? L[0].name + " komið á listann 🛒" : L.length + " vörur komnar á listann 🛒");
  if (status === "ok") blip("in");
}
// Ósk tekin til baka. Ef fleiri báðu um það sama stendur hún áfram fyrir þau.
function dropAsk(id) {
  cartSet(c => { const a = c.asks.find(x => x.id === id); if (!a) return;
    a.by = a.by.filter(x => x !== UI.me); if (!a.by.length) c.asks = c.asks.filter(x => x !== a); });
}
const askRow = (a, sub, btns) => `<li class="ask"><span class="ask-emo" aria-hidden="true">${itemEmo(a.name, a.cat)}</span><span class="ask-txt"><b>${esc(a.name)}${a.n > 1 ? ` <i>${a.n} stk</i>` : ""}</b><small>${sub}</small></span>${btns}</li>`;
function asksHTML(old) {
  if (!isAdminMe()) {
    if (old) return "";
    const L = UI.me ? myAsks() : []; if (!L.length) return "";
    const st = { new: "Bíður eftir svari", ok: "Samþykkt, komið á listann ✓", no: "Ekki í þetta sinn" };
    return `<section class="card askcard mine"><div class="shead"><h2>Óskirnar þínar</h2></div>
      <ul class="asks">${L.map(a => askRow(a, st[a.status], `<button type="button" class="xbtn" data-act="askdrop" data-id="${a.id}" aria-label="${a.status === "new" ? "Taka óskina til baka" : "Fela"}: ${esc(a.name)}">✕</button>`)).join("")}</ul></section>`;
  }
  const L = newAsks(), no = cart().asks.filter(a => a.status === "no"); if (!(old ? no : L).length) return "";
  const who = a => esc(listAnd(a.by.map(memberById).filter(Boolean).map(p => p.name)) || "Fjölskyldan");
  // Hafnað nýlega: neðst á listanum, ef stjórnandanum snýst hugur
  if (old) return `<details class="askold"><summary>Hafnað nýlega (${no.length})</summary><ul class="asks">${no.map(a => askRow(a, who(a), `<button type="button" class="linkbtn" data-act="askok" data-id="${a.id}">Setja samt</button>`)).join("")}</ul></details>`;
  return `<section class="card askcard">
    <div class="shead"><h2>Óskir á listann</h2><span class="badge">${L.length}</span></div>
    <ul class="asks">${L.map(a => askRow(a, who(a), `<button type="button" class="ask-no" data-act="askno" data-id="${a.id}" aria-label="Hafna: ${esc(a.name)}">${ICON.out}</button><button type="button" class="ask-ok" data-act="askok" data-id="${a.id}" aria-label="Setja á listann: ${esc(a.name)}">${ICON.in}</button>`)).join("")}</ul>
    ${L.length > 1 ? `<button type="button" class="btn ghost block" data-act="askall">Setja allt á listann</button>` : ""}
  </section>`;
}
function permSheetHTML() {
  return `<div class="sheet" data-act="permclose"><div class="card permsheet" data-stop>${sheetTop("Hverjir mega bæta á listann?", "permclose")}
    <p class="lede small">Kveikt: fer beint á innkaupalistann. Slökkt: þú færð ósk og ákveður sjálf/ur.</p>
    <div class="setgroup">${others().map(p => { const on = p.shop === "direct";
      return `<button type="button" class="setrow" role="switch" data-act="permset" data-id="${p.id}" data-v="${on ? "ask" : "direct"}" aria-checked="${on}">${avHTML(p)}<span class="stxt"><b>${esc(p.name)}</b><small>${on ? "Beint á listann" : "Sendir þér ósk"}</small></span><span class="switch"><i></i></span></button>`; }).join("")}</div>
    <button type="button" class="btn big block" data-act="permclose">Komið</button>
  </div></div>`;
}
/* ----- „Búið!“ ----- */
// Hver sem er (líka krakkarnir) pikkar þegar eitthvað klárast heima. Það fer á listann, eða sem ósk til stjórnandans.
function emptyCardHTML() {
  const f = cart().freq || {}, qn = new Set(QUICK.map(q => q[1]));
  const often = Object.entries(f).filter(([nm, k]) => k >= 2 && !qn.has(nm)).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([nm]) => [itemEmo(nm, guessCat(nm)), nm, guessCat(nm)]);
  const list = [...often, ...QUICK].slice(0, 11);
  return `<section class="card emptycard">
    <div class="shead"><h2>Eitthvað búið?</h2></div>
    <p class="lede small">${canAdd() ? "Pikkaðu á það sem kláraðist og það fer beint á innkaupalistann." : "Pikkaðu á það sem vantar. " + esc(adminName()) + " fær ósk og setur það á listann."}</p>
    <div class="empty-grid">${list.map(([e, nm, cat]) => { const on = !!extraByName(nm), asked = !on && !!askByName(nm);
      return `<button type="button" class="empty-btn${asked ? " asked" : ""}" data-act="emptyadd" data-name="${esc(nm)}" data-cat="${esc(cat)}" aria-pressed="${on || asked}"><span>${on ? "✓" : asked ? "🙋" : e}</span><b>${esc(nm)}</b></button>`; }).join("")}
      <button type="button" class="empty-btn more" data-act="opencatalog"><span>＋</span><b>Annað</b></button></div>
    ${isAdminMe() && others().length ? `<button type="button" class="permline" data-act="permopen"><span>${permTxt()}</span><b>Breyta</b></button>` : ""}
  </section>`;
}

/* ----- Bæta við vörum: vörulisti í flokkum ----- */
// Leit efst, flokkar sem hægt er að hoppa á, og stórir reitir. Pikk bætir við (aftur pikk = einu fleira), − fækkar.
function catalogHTML() {
  const c = cart(), q = (UI.catQ || "").trim().toLowerCase(), f = c.freq || {};
  const direct = canAdd(), n = direct ? c.extras.reduce((a, x) => a + (x.n || 1), 0) : myAsks().filter(x => x.status === "new").length;
  const tile = ([e, name], cat) => { const ex = direct ? extraByName(name) : askByName(name), k = ex ? ex.n || 1 : 0, listed = !direct && !!extraByName(name);
    if (listed) return `<div class="cat-tile on"><button type="button" class="cat-add" data-act="catadd" data-name="${esc(name)}" data-cat="${esc(cat)}" aria-label="${esc(name)} er þegar á listanum"><span class="ct-emo">${e}</span><b>${esc(name)}</b></button><span class="ct-n">✓</span></div>`;
    return `<div class="cat-tile${k ? " on" : ""}">
      <button type="button" class="cat-add" data-act="catadd" data-name="${esc(name)}" data-cat="${esc(cat)}" aria-label="${k ? "Einu fleira: " : "Bæta við: "}${esc(name)}"><span class="ct-emo">${e}</span><b>${esc(name)}</b></button>
      ${k ? `<span class="ct-n">${k}</span><button type="button" class="ct-minus" data-act="catminus" data-name="${esc(name)}" aria-label="Einu færra: ${esc(name)}">−</button>` : ""}
    </div>`; };
  const grid = (list, cat) => `<div class="cat-grid">${list.map(it => tile(it, cat || it[2])).join("")}</div>`;
  let body;
  if (q) {
    const hits = Object.entries(CATALOG).flatMap(([cat, l]) => l.filter(([, nm]) => nm.toLowerCase().includes(q)).map(([e, nm]) => [e, nm, cat]));
    const own = Object.keys(f).filter(nm => nm.toLowerCase().includes(q) && !hits.some(h => h[1] === nm)).map(nm => [itemEmo(nm, guessCat(nm)), nm, guessCat(nm)]);
    const all = [...hits, ...own], exact = all.some(h => h[1].toLowerCase() === q);
    const typed = UI.catQ.trim(), tc = guessCat(typed);
    const newBtn = exact ? "" : `<button type="button" class="cat-new" data-act="catadd" data-name="${esc(typed.charAt(0).toUpperCase() + typed.slice(1))}" data-cat="${esc(tc)}"><span>＋</span>Bæta við „${esc(typed)}“<small>${CAT_EMO[tc] || ""} ${esc(catName(tc))}</small></button>`;
    body = `${all.length ? grid(all) + newBtn : newBtn + `<p class="empty"><span class="emo-bub">🔍</span>Engin vara fannst<br><small>Ýttu á takkann hér fyrir ofan til að bæta henni við samt.</small></p>`}`;
  } else {
    const often = Object.entries(f).filter(([, k]) => k >= 2).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([nm]) => [itemEmo(nm, guessCat(nm)), nm, guessCat(nm)]);
    body = (often.length ? `<section class="cat-sec" id="cs-often"><h3 class="cat-h"><span>⭐</span>Oft keypt</h3>${grid(often)}</section>` : "")
      + Object.entries(CATALOG).map(([cat, l]) => `<section class="cat-sec" id="cs-${CATS.indexOf(cat)}"><h3 class="cat-h"><span>${CAT_EMO[cat]}</span>${esc(catName(cat))}<small>${l.filter(([, nm]) => extraByName(nm)).length || ""}</small></h3>${grid(l, cat)}</section>`).join("");
  }
  return subHeader(direct ? "Bæta við vörum" : "Óska eftir vörum", n ? n + (direct ? (n === 1 ? " vara á listanum" : " vörur á listanum") : (n === 1 ? " ósk bíður" : " óskir bíða")) : direct ? "Pikkaðu á það sem vantar" : adminName() + " samþykkir áður en það fer á listann") + `
  <div class="cat-top">
    <div class="cat-search"><span aria-hidden="true">🔍</span><input type="text" class="inp" data-k="catq" value="${esc(UI.catQ || "")}" placeholder="Leita, t.d. mjólk eða bleyjur" aria-label="Leita að vöru" autocomplete="off" enterkeyhint="done">${q ? `<button type="button" class="xbtn" data-act="catclear" aria-label="Hreinsa leit">✕</button>` : ""}</div>
    ${q ? "" : `<nav class="cat-tabs hscroll" aria-label="Flokkar">${Object.values(f).some(k => k >= 2) ? `<button type="button" class="cat-tab" data-act="catjump" data-v="often">⭐ Oft keypt</button>` : ""}${Object.keys(CATALOG).map(cat => `<button type="button" class="cat-tab" data-act="catjump" data-v="${CATS.indexOf(cat)}">${CAT_EMO[cat]} ${esc(catName(cat))}</button>`).join("")}</nav>`}
  </div>
  ${body}
  <nav class="ck-nav"><button type="button" class="btn big" data-act="catdone">${n ? "Komið! " + n + (direct ? (n === 1 ? " vara" : " vörur") + " á listanum" : (n === 1 ? " ósk" : " óskir") + " send" + (n === 1 ? "" : "ar")) : "Til baka í listann"}</button></nav>`;
}

/* ----- Í búðinni ----- */
// Bara listinn, raðaður eftir deildum. Pikkað á vöru og hún fer neðst í „Komið í körfuna“.
function shopHTML() {
  const c = cart(), items = cartItems().filter(x => !c.have[x.key]);
  const left = items.filter(x => !c.checked[x.key]), done = items.filter(x => c.checked[x.key]);
  const pct = items.length ? Math.round(done.length / items.length * 100) : 0;
  const row = x => `<li><button type="button" class="sh-row${c.checked[x.key] ? " on" : ""}" data-act="cartcheck" data-key="${esc(x.key)}" aria-pressed="${!!c.checked[x.key]}">
    <span class="cbox">${c.checked[x.key] ? "✓" : ""}</span><span class="sh-name">${esc(x.name)}${x.for.length ? `<small>${esc(x.for.join(", "))}</small>` : ""}${itemWarn(x)}</span>${qtyTxt(x) ? `<b>${esc(qtyTxt(x))}</b>` : ""}</button></li>`;
  const groups = CATS.map(cat => [cat, left.filter(x => x.cat === cat)]).filter(([, l]) => l.length);
  return `<header class="subtop ck-top">
    <button class="iconbtn" type="button" data-act="shopexit" aria-label="Hætta í búðarham">${ICON.out}</button>
    <div><h1>Í búðinni</h1><small>${left.length ? left.length + " eftir" : "Allt komið"} · ${done.length} í körfu${UI.wake ? " · ☀️ skjárinn vakir" : ""}</small></div>
  </header>
  <div class="sh-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
  ${left.length ? groups.map(([cat, l]) => `<section class="card sh-group"><h3 class="sh-cat"><span>${CAT_EMO[cat] || "🛒"}</span>${esc(catName(cat))}<small>${l.length}</small></h3><ul class="sh-list">${l.map(row).join("")}</ul></section>`).join("")
    : `<section class="card sh-alldone"><p class="cart-done-emo">🎉</p><h2>Allt komið í körfuna!</h2><p class="lede">Vel gert. Ýttu á „Búin/n“ þegar þú ert komin/n út.</p></section>`}
  <section class="card sh-more"><h3 class="sh-cat"><span>➕</span>Gleymdist eitthvað?</h3>
    ${catOpenHTML()}
    <div class="wadd"><input type="text" id="cartnew" class="inp" data-k="cartnew" value="${esc(UI.cartNew || "")}" placeholder="Skrifaðu vöru" maxlength="60" aria-label="Bæta við vöru" autocomplete="off">
    <button class="btn plus" type="button" data-act="cartadd" aria-label="Bæta við">＋</button></div>
    ${quickAddHTML()}
  </section>
  ${done.length ? `<section class="card sh-done"><h3 class="sh-cat"><span>✅</span>Komið í körfuna<small>${done.length}</small></h3><ul class="sh-list">${done.map(row).join("")}</ul></section>` : ""}
  <nav class="ck-nav"><button type="button" class="btn big" data-act="shopfinish" ${done.length ? "" : "disabled"}>${left.length ? "Búin/n að versla" : "Búin/n! 🎉"}</button></nav>`;
}
function cartText() {
  const c = cart();
  return cartItems().filter(x => !c.have[x.key]).map(x => x.name + (qtyTxt(x) ? " " + qtyTxt(x) : "")).join("\n");
}
const needsStore = d => d === "pickup" || d === "cooler";
async function reorder(id) {
  const o = cart().orders.find(x => x.id === id); if (!o) return;
  try { await navigator.clipboard.writeText(o.text); toast("Listinn afritaður. Límdu hann í Krónuappið."); }
  catch (e) { UI.cartDone = { emo: "📋", txt: "Afritaðu listann hér fyrir neðan.", fallback: o.text }; render(); }
}
async function cartSend() {
  const c = cart(), d = DELIVERY.find(x => x.id === c.delivery); if (!d) return;
  const txt = cartText(), when = !c.day ? "" : c.day === TODAY ? "í dag" : c.day === DATES[1] ? "á morgun" : "á " + WDFULL[fromKey(c.day).getDay()].replace("dagur", "daginn") + " " + fmtDate(c.day);
  const msg = {
    home: `Í alvöru útgáfu yrði þetta sent heim ${when} kl. ${c.slot}. Í dag geturðu límt listann í Krónuappið og valið heimsendingu þar.`,
    pickup: `Í alvöru útgáfu yrði þetta tilbúið í Krónunni á ${c.store} ${when} kl. ${c.slot}. Í dag geturðu límt listann í Krónuappið og valið að sækja.`,
    cooler: `Í alvöru útgáfu biðu vörurnar í kæli við Krónuna á ${c.store} ${when}. Í dag geturðu límt listann í Krónuappið.`,
    scan: "Límdu listann í Skundalistann og skannaðu vörurnar beint í pokann í búðinni."
  }[c.delivery];
  let fallback = "";
  try { await navigator.clipboard.writeText(txt); } catch (e) { fallback = txt; }
  // Pöntunin fer í söguna og listinn tæmist. Réttirnir sem voru pantaðir koma ekki aftur nema skipt sé um rétt.
  const meals = cartMeals(), items = cartItems().filter(x => !c.have[x.key]);
  cartSet(x => {
    x.orders.unshift({ id: uid(), at: new Date().toISOString(), delivery: x.delivery, store: needsStore(x.delivery) ? x.store : "", day: x.day, slot: x.slot,
      meals: meals.map(m => m.label), items: items.map(i => ({ name: i.name, qty: qtyTxt(i) })), text: txt });
    x.orders = x.orders.slice(0, 30);
    meals.forEach(m => { x.ordered[m.date + (m.sweet ? "|s" : "|m")] = m.sweet ? m.sweet.id : slug(m.name); });
    x.checked = {}; x.have = {}; x.extras = []; x.day = "";
  });
  UI.cartDone = { emo: d.emo, txt: msg, fallback };
  render(); celebrate("cook");
}
// Finnur rétt á óskalistanum eða býr hann til (fyrir tilboðsréttina).
async function ensureIdea(name) {
  const s = slug(name), ex = D.ideas.find(i => i.slug === s); if (ex) return ex;
  const idea = { id: uid(), household_id: D.household.id, name, slug: s };
  D.ideas.push({ ...idea, last_cooked: null, archived: false });
  try { await store.insertIdea(idea); } catch (e) { toast("Tókst ekki að vista réttinn."); return null; }
  return D.ideas.find(i => i.slug === s);
}
function cookIdea(i) {
  setMeta(UI.sel, { menu: i.name });
  write("c:" + i.id, d => {
    const x = d.ideas.find(y => y.id === i.id); if (x) x.last_cooked = UI.sel;
  }, () => store.updateIdea(i.id, { last_cooked: UI.sel }));
  toast(i.name + " er í matinn 🎉" + (recipeOf(i.name) ? " Hráefnið er komið í innkaupalistann." : ""));
  UI.view = "main"; render(); lastPress = null; celebrate("cook");
}

/* ----- Gestir og ofnæmi ----- */
// Gestir eru skráðir á dag (D.meta[dagur].guests): nafn, fjöldi og sérþarfir.
// Þeir teljast með í diskafjöldanum og magninu í innkaupalistanum, og appið varar við
// hráefnum sem henta ekki gestum eða fjölskyldunni (members[].diet).
const guestsOf = k => ((D.meta[k] || {}).guests || []).map(g => ({ count: 1, diet: [], note: "", ...g }));
const guestCount = k => guestsOf(k).reduce((n, g) => n + (+g.count || 1), 0);
const GUEST_NAMES = ["Amma", "Afi", "Vinur", "Vinkona", "Frænka", "Frændi", "Nágrannar"];
// Hverjir gætu borðað þennan dag og eru með sérþarfir: allir nema þau sem eru ekki í mat (öruggara að vara of oft)
function eatersDiet(k) {
  const notOut = id => eff(id, k).s !== "out";
  const ppl = [...persons().filter(p => notOut(p.id)), ...kids().filter(c => !(c.guardians || []).length || c.guardians.some(notOut))];
  const out = ppl.filter(p => (p.diet || []).length).map(p => ({ name: p.name, diet: p.diet }));
  guestsOf(k).forEach(g => { if (g.diet.length) out.push({ name: g.name, diet: g.diet, guest: true }); });
  return out;
}
// Hvaða hráefni henta ekki hverjum: [{ e: manneskja, bad: hráefni, diets: sérþarfir }]
function dishClashes(items, k) {
  return eatersDiet(k).map(e => { const bad = items.filter(it => clashes(it.name, e.diet).length);
    return bad.length ? { e, bad, diets: [...new Set(bad.flatMap(it => clashes(it.name, e.diet)))] } : null; }).filter(Boolean);
}
// Lítil viðvörun við hráefni: "🌾 Amma"
function itemWarn(x) {
  const ds = x.dates && x.dates.length ? x.dates : [UI.sel], who = new Map();
  ds.forEach(k => eatersDiet(k).forEach(e => { const c = clashes(x.name, e.diet); if (c.length) who.set(e.name, c); }));
  return who.size ? `<em class="dwarn">${[...who].map(([n, c]) => dietIcons(c) + " " + esc(n)).join(" · ")}</em>` : "";
}
function dietWarnHTML(list, k) {
  const cl = dishClashes(list, k); if (!cl.length) return "";
  return `<div class="dietbox"><b>⚠️ Athugið</b>${cl.map(x => `<p>${esc(x.e.name)}${x.e.guest ? " (gestur)" : ""}: ${esc(dietNames(x.diets).join(", ").toLowerCase())}. Á ekki við: ${esc(x.bad.map(i => i.name).join(", "))}.</p>`).join("")}
    <small>Skiptu út eða keyptu sér fyrir ${cl.length === 1 ? "viðkomandi" : "þau"}. Lestu alltaf á umbúðirnar.</small></div>`;
}
const initialBub = (name, cls = "") => `<span class="gbub ${cls}" aria-hidden="true">${esc((String(name || "?").trim()[0] || "?").toUpperCase())}</span>`;
function guestRowHTML(k, noAdd) {
  const gs = guestsOf(k);
  return `<div class="guestrow">${gs.map(g => `<button type="button" class="gchip" data-act="guestedit" data-date="${k}" data-id="${g.id}">${initialBub(g.name)}<b>${esc(g.name)}${g.count > 1 ? " +" + (g.count - 1) : ""}</b>${g.diet.length ? `<span class="gdiet">${dietIcons(g.diet)}</span>` : ""}</button>`).join("")}
    ${noAdd ? "" : `<button type="button" class="gchip add" data-act="guestnew" data-date="${k}">＋ ${gs.length ? "Gestur" : "Bæta við gesti"}</button>`}</div>`;
}
const dietChips = (act, cur) => `<div class="dietpick">${DIETS.map(([id, emo, label]) => `<button type="button" class="dchip" data-act="${act}" data-v="${id}" aria-pressed="${cur.includes(id)}"><span>${emo}</span>${label}</button>`).join("")}</div>`;
function guestSheetHTML() {
  const G = UI.guest, k = G.date;
  return `<div class="sheet" data-act="guestclose"><div class="card gsheet" data-stop>
    <div class="sethead"><h2>${G.isNew ? "Nýr gestur" : esc(G.name || "Gestur")}</h2><button type="button" class="iconbtn sm" data-act="guestclose" aria-label="Loka">${ICON.out}</button></div>
    <p class="sublabel">Hver kemur?</p>
    <input class="inp" type="text" data-k="gname" value="${esc(G.name)}" placeholder="T.d. Amma Sigga" maxlength="40" aria-label="Nafn gests" autocomplete="off">
    <div class="chips hscroll gnames">${GUEST_NAMES.map(n => `<button type="button" class="tchip soft" data-act="gname" data-v="${n}" aria-pressed="${G.name === n}">${n}</button>`).join("")}</div>
    <p class="sublabel">Hversu mörg?</p>
    <div class="gcount"><button type="button" class="iconbtn sm" data-act="gcount" data-v="-1" aria-label="Færri" ${G.count <= 1 ? "disabled" : ""}>−</button><b>${G.count}</b><span>${G.count === 1 ? "manneskja" : "manns"}</span><button type="button" class="iconbtn sm" data-act="gcount" data-v="1" aria-label="Fleiri">＋</button></div>
    <p class="sublabel">Hvaða dag?</p>
    <div class="chips hscroll">${DATES.map((d, i) => `<button type="button" class="tchip soft" data-act="gday" data-v="${d}" aria-pressed="${d === k}">${dayLabel(d, i).top}</button>`).join("")}</div>
    <p class="sublabel">Ofnæmi eða sérþarfir? <small>(má sleppa)</small></p>
    ${dietChips("gdiet", G.diet)}
    <input class="inp gnote" type="text" data-k="gnote" value="${esc(G.note)}" placeholder="Annað, t.d. borðar ekki lauk" maxlength="80" aria-label="Annað um gestinn" autocomplete="off">
    <button type="button" class="btn big block" data-act="guestsave" ${G.name.trim() ? "" : "disabled"}>${G.isNew ? "Bæta við gesti" : "Vista"}</button>
    ${G.isNew ? "" : `<button type="button" class="linkbtn danger gdel" data-act="guestdel">${UI.guestDelAsk ? "Ýttu aftur til að taka gestinn af" : "Taka gestinn af"}</button>`}
  </div></div>`;
}
function saveGuest() {
  const G = UI.guest, name = G.name.trim(); if (!name) return;
  const g = { id: G.id, name: name.charAt(0).toUpperCase() + name.slice(1), count: G.count, diet: [...G.diet], note: G.note.trim() };
  if (G.orig && G.orig !== G.date) setMeta(G.orig, { guests: guestsOf(G.orig).filter(x => x.id !== g.id) });
  const list = guestsOf(G.date).filter(x => x.id !== g.id); list.push(g);
  setMeta(G.date, { guests: list });
  UI.guest = null; render(); lastPress = null; celebrate("wish");
  toast(g.name + " " + whenTxt(G.date) + " 🎉" + (g.diet.length ? " Við látum vita ef réttur hentar ekki." : ""));
}
/* ----- Fólk og ofnæmi ----- */
function peopleHTML() {
  const ppl = [...persons(), ...kids()];
  const up = DATES.filter(k => guestsOf(k).length);
  const P = UI.person;
  return subHeader("Fólk og gestir", "Fjölskyldan, gestir og sérþarfir") + `
  <section class="card">
    <div class="shead"><h2>Fjölskyldan</h2><span class="badge">${ppl.length}</span></div>
    <p class="lede small">Pikkaðu á manneskju til að skrá ofnæmi eða sérþarfir.</p>
    <ul class="pp-list">${ppl.map(p => `<li><button type="button" class="pp-row" data-act="personedit" data-id="${p.id}">${avHTML(p)}<span class="pp-txt"><b>${esc(p.name)}</b><small>${(p.diet || []).length ? esc(dietIcons(p.diet) + " " + dietNames(p.diet).join(", ")) : p.kind === "child" ? "Barn" : "Engar sérþarfir"}${p.diet_note ? " · " + esc(p.diet_note) : ""}</small></span>${ICON.go}</button></li>`).join("")}</ul>
    <button type="button" class="btn ghost block" data-act="personnew">＋ Bæta við í fjölskylduna</button>
  </section>
  <section class="card">
    <div class="shead"><h2>Gestir næstu daga</h2>${up.length ? `<span class="badge">${up.reduce((n, k) => n + guestCount(k), 0)}</span>` : ""}</div>
    ${up.length ? up.map(k => `<h3 class="ccat">${heroTitle(k)}</h3>${guestRowHTML(k)}`).join("")
      : `<p class="empty"><span class="emo-bub">🧑‍🤝‍🧑</span>Engir gestir skráðir<br><small>Gestir teljast með í diskunum og innkaupalistanum.</small></p>
         <button type="button" class="btn ghost block" data-act="guestnew" data-date="${UI.sel}">＋ Bæta við gesti</button>`}
  </section>
  ${P ? `<div class="sheet" data-act="personclose"><div class="card gsheet" data-stop>
    <div class="sethead"><h2>${P.isNew ? "Nýr í fjölskyldunni" : esc(P.name)}</h2><button type="button" class="iconbtn sm" data-act="personclose" aria-label="Loka">${ICON.out}</button></div>
    ${P.isNew ? `<p class="sublabel">Nafn</p><input class="inp" type="text" data-k="pname" value="${esc(P.name)}" placeholder="T.d. Amma" maxlength="40" aria-label="Nafn" autocomplete="off">
      <div class="chips hscroll gnames">${["Amma", "Afi", "Frænka", "Frændi"].map(n => `<button type="button" class="tchip soft" data-act="pnamepick" data-v="${n}" aria-pressed="${P.name === n}">${n}</button>`).join("")}</div>
      <p class="lede small">Fær sæti við borðið og getur svarað hvort hún/hann sé í mat.</p>` : ""}
    <p class="sublabel">Ofnæmi eða sérþarfir</p>
    ${dietChips("pdiet", P.diet)}
    <input class="inp gnote" type="text" data-k="pnote" value="${esc(P.note)}" placeholder="Annað, t.d. borðar ekki sveppi" maxlength="80" aria-label="Annað" autocomplete="off">
    <button type="button" class="btn big block" data-act="personsave" ${P.isNew && !P.name.trim() ? "disabled" : ""}>${P.isNew ? "Bæta við" : "Vista"}</button>
  </div></div>` : ""}${UI.guest ? guestSheetHTML() : ""}`;
}
// Nýtt sæti: mitt í stærsta bilinu við borðið, svo enginn þurfi að færa sig
function freeSeatPos() {
  const ppl = persons(), pos = Object.values(seatPositions(ppl, tableShape())).sort((a, b) => a - b);
  if (!pos.length) return 0;
  let best = 0, at = 0;
  pos.forEach((p, i) => { const nx = i + 1 < pos.length ? pos[i + 1] : pos[0] + 1, gap = nx - p; if (gap > best) { best = gap; at = (p + gap / 2) % 1; } });
  return Math.round(at * 10000) / 10000;
}
async function savePerson() {
  const P = UI.person; if (!P) return;
  const diet = [...P.diet], note = P.note.trim();
  if (P.isNew) {
    const name = P.name.trim(); if (!name) return;
    const ppl = persons(), sp = ppl.every(p => typeof p.seat_pos === "number") ? freeSeatPos() : undefined;
    const m = { id: uid(), name: name.charAt(0).toUpperCase() + name.slice(1), initials: initialsOf(name), seat: Math.max(-1, ...ppl.map(p => p.seat)) + 1, kind: "person", guardians: [], is_admin: false, diet, diet_note: note };
    if (sp !== undefined) m.seat_pos = sp;
    D.members.push({ ...m, household_id: D.household.id, archived: false });
    UI.person = null; render();
    try { await store.addMember(m); toast(m.name + " er komin/n við borðið 🎉"); lastPress = null; celebrate("pet"); }
    catch (e) { console.error(e); toast("Tókst ekki að bæta við. Athugaðu nettenginguna."); }
    return;
  }
  const id = P.id;
  write("diet:" + id, d => { const m = d.members.find(x => x.id === id); if (m) { m.diet = diet; m.diet_note = note; } }, () => store.updateMember(id, { diet, diet_note: note }));
  UI.person = null; render(); toast("Vistað ✓");
}

/* ----- Eldunarhamur ----- */
// Eitt skref í einu með stóru letri, tímamælar og skjárinn helst vakandi á meðan.
// Skref 0 er hráefnið (hakað við það sem er komið á borðið), svo skref uppskriftarinnar.
function cookSteps(name) { const r = recipeOf(name); return r && r.steps.length ? r.steps : BASIC_STEPS; }
function startCook(sl) {
  const i = dishOf(sl); if (!i) return;
  if (UI.cook && UI.cook.slug === sl) { UI.cook.from = UI.view; UI.view = "cook"; render(); wakeOn(); return; } // halda áfram þar sem frá var horfið
  UI.cook = { slug: sl, name: i.name, step: 0, got: {}, timers: {}, from: UI.view === "cook" ? "main" : UI.view };
  UI.view = "cook"; render(); wakeOn();
}
const mmss = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 60) + ":" + pad(t % 60); };
const minTxt = m => m >= 60 ? Math.floor(m / 60) + " klst" + (m % 60 ? " " + (m % 60) + " mín" : "") : m + " mín";
function cookHTML() {
  const C = UI.cook; if (!C) return "";
  const i = dishOf(C.slug) || { name: C.name, slug: C.slug }, steps = cookSteps(i.name), n = steps.length;
  const r = recipeOf(i.name), pr = portionsFor(UI.sel);
  const list = r ? buildList([{ date: UI.sel, name: i.name, label: i.name, portions: pr.n, items: r.items }]) : [];
  const now = Date.now();
  // Tímamælar sem eru í gangi, líka frá öðrum skrefum
  const running = Object.entries(C.timers).map(([s, t]) => ({ s: +s, ...t })).filter(t => t.s !== C.step);
  const chips = running.length ? `<div class="ck-timers">${running.map(t => { const left = t.end - now, done = left <= 0;
    return `<button type="button" class="ck-tchip${done ? " done" : ""}" data-act="cookgoto" data-s="${t.s}"><span>⏱</span><b class="ck-left" data-end="${t.end}">${done ? "Búið!" : mmss(left)}</b><small>Skref ${t.s}</small></button>`; }).join("")}</div>` : "";
  const dots = `<div class="ck-dots" aria-hidden="true">${Array.from({ length: n + 1 }, (_, x) => `<i class="${x < C.step ? "past" : x === C.step ? "on" : ""}"></i>`).join("")}</div>`;
  let body;
  if (C.step === 0) {
    const have = list.filter(x => C.got[x.key]).length;
    body = `<section class="card ck-card ck-ing">
      <p class="ck-kicker">Áður en þú byrjar</p>
      <h2 class="ck-big">Taktu til hráefnið</h2>
      ${list.length ? `<p class="lede small">Fyrir ${pr.people} ${pr.guess ? "(allir)" : "í mat"} · pikkaðu á það sem er komið á borðið</p>
        ${dietWarnHTML(list, UI.sel)}
        <ul class="ck-list">${list.map(x => `<li><button type="button" class="ck-got" data-act="cookgot" data-key="${esc(x.key)}" aria-pressed="${!!C.got[x.key]}"><span class="cbox">${C.got[x.key] ? "✓" : ""}</span><span class="ck-iname">${esc(x.name)}</span><b>${esc(fmtQty(x.qty, x.unit))}</b></button></li>`).join("")}</ul>
        ${have === list.length ? `<p class="ck-ok">Allt komið! 🎉</p>` : ""}`
      : `<p class="ck-text">Engin uppskrift er til fyrir ${esc(i.name)} enn. Taktu til það sem þú notar venjulega.</p>`}
    </section>`;
  } else {
    const [txt, mins] = steps[C.step - 1], t = C.timers[C.step], last = C.step === n;
    const left = t ? t.end - now : 0;
    body = `<section class="card ck-card">
      <p class="ck-kicker">Skref ${C.step} af ${n}</p>
      <p class="ck-text">${esc(txt)}</p>
      ${t ? `<div class="ck-timer${left <= 0 ? " done" : ""}"><b class="ck-left" data-end="${t.end}">${left <= 0 ? "Búið!" : mmss(left)}</b>
          <div class="ck-tacts"><button type="button" class="btn ghost sm" data-act="cookplus" data-s="${C.step}">+1 mín</button><button type="button" class="btn ghost sm" data-act="cookstop" data-s="${C.step}">${left <= 0 ? "Loka" : "Stöðva"}</button></div></div>`
        : mins ? `<button type="button" class="btn big ck-start" data-act="cooktimer" data-m="${mins}">⏱ Tímamælir: ${minTxt(mins)}</button>`
        : `<div class="ck-quick"><span>Tímamælir?</span>${[1, 5, 10, 15].map(m => `<button type="button" class="tchip soft" data-act="cooktimer" data-m="${m}">${m} mín</button>`).join("")}</div>`}
      ${last && !/góðu/.test(txt) ? `<p class="ck-ok">Síðasta skrefið. Verði ykkur að góðu! 🍽️</p>` : ""}
    </section>`;
  }
  return `<header class="subtop ck-top">
    <button class="iconbtn" type="button" data-act="cookexit" aria-label="Hætta í eldunarham">${ICON.out}</button>
    <div><h1>${esc(i.name)}</h1><small>${UI.wake ? "☀️ Skjárinn helst vakandi" : "Eldunarhamur"}</small></div>
  </header>${chips}${dots}${body}
  <nav class="ck-nav">
    <button type="button" class="btn ghost big" data-act="cookprev" ${C.step === 0 ? "disabled" : ""} aria-label="Fyrra skref">${ICON.back}</button>
    ${C.step < n ? `<button type="button" class="btn big" data-act="cooknext">${C.step === 0 ? "Byrja að elda" : "Næsta skref"} ${ICON.go}</button>`
      : `<button type="button" class="btn big" data-act="cookdone">Tilbúið! 🎉</button>`}
  </nav>`;
}
// Skjárinn slokknar ekki á meðan eldað er (Wake Lock). Virkar í flestum nýjum símum.
let wakeLock = null;
async function wakeOn() {
  try { if ("wakeLock" in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); UI.wake = true; wakeLock.addEventListener("release", () => { wakeLock = null; UI.wake = false; }); if (UI.view === "cook" || UI.view === "shop") render(); } }
  catch (e) { UI.wake = false; }
}
function wakeOff() { try { wakeLock && wakeLock.release(); } catch (e) {} wakeLock = null; UI.wake = false; }
document.addEventListener("visibilitychange", () => { if (!document.hidden && (UI.view === "cook" || UI.view === "shop")) wakeOn(); });
// Tímamælarnir: uppfæra bara tölurnar á sekúndu fresti (ekki allan skjáinn), og hringja þegar tíminn er búinn
function alarm() {
  try { navigator.vibrate && navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) {}
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    for (let k = 0; k < 3; k++) [880, 1175].forEach((f, j) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + k * 0.5 + j * 0.16;
      o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.32);
    });
  } catch (e) {}
}
setInterval(() => {
  const C = UI.cook; if (!C) return;
  const now = Date.now(); let rang = false;
  Object.entries(C.timers).forEach(([s, t]) => {
    if (!t.rang && t.end <= now) { t.rang = true; rang = true; toast("⏰ Tíminn er búinn! Skref " + s); }
  });
  if (rang) { alarm(); if (UI.view === "cook") render(); return; }
  if (UI.view === "cook") document.querySelectorAll(".ck-left[data-end]").forEach(el => { const l = +el.dataset.end - now; el.textContent = l <= 0 ? "Búið!" : mmss(l); });
}, 1000);

/* ----- Matseðill vikunnar ----- */
// Stjórnandinn raðar réttum á dagana. Allir sjá vikuna og innkaupalistinn fyllist sjálfkrafa,
// því hann les alltaf réttina sem eru komnir á dagana (D.meta[dagur].menu).
const menuOf = k => (D.meta[k] || {}).menu || "";
const ideaOf = name => D.ideas.find(i => i.slug === slug(name));
// Allir réttir sem hægt er að velja: réttir fjölskyldunnar og byrjunarréttirnir
function allDishes() {
  const have = new Set(D.ideas.map(i => i.slug));
  return [...D.ideas, ...STARTERS.filter(n => !have.has(slug(n))).map(n => ({ id: "", name: n, slug: slug(n) }))];
}
const dayWishes = k => allDishes().filter(i => i.id).map(i => ({ ...i, w: wantsOf(i.id, k) })).filter(i => i.w.length)
  .sort((a, b) => b.w.length - a.w.length || a.name.localeCompare(b.name, "is"));
function menuHTML() {
  const admin = isAdminMe(), meals = cartMeals().filter(m => !m.sweet), items = cartItems().filter(x => !cart().have[x.key]);
  const empty = DATES.filter(k => !menuOf(k)).length;
  const rows = DATES.map((k, i) => {
    const m = menuOf(k), idea = m && ideaOf(m), top = dayWishes(k), dl = dayLabel(k, i), t = (D.meta[k] || {}).dinner_time;
    const wl = m && idea ? wantsOf(idea.id, k).length : 0, gN = guestCount(k);
    const base = m && leftWith(k) && !isLeft(k) ? "+ ♻️ afgangar" + (t ? " · kl. " + esc(t) : "") : m && isLeft(k) ? "♻️ Afgangar" + (t ? " · kl. " + esc(t) : "") : m ? (t ? "Kl. " + esc(t) : "") + (wl ? (t ? " · " : "") + "♥ " + wl + (wl === 1 ? " óskaði sér" : " óskuðu sér") : "")
      : top.length ? "Vinsælast: " + esc(top[0].name) + " ♥ " + top[0].w.length : admin ? "Pikkaðu til að velja rétt" : "Ekki ákveðið enn";
    const la = leftAt(k), sub = [la && la.use === "lunch" ? "🥪 Afgangar í nesti" : "", gN ? "+" + gN + (gN === 1 ? " gestur" : " gestir") : "", base].filter(Boolean).join(" · ");
    return `<li><button type="button" class="wm-row${m ? " set" : ""}${k === TODAY ? " today" : ""}" data-act="${admin ? "menupick" : m ? "opendish" : "menuwish"}" data-date="${k}" ${m ? `data-slug="${esc(slug(m))}"` : ""}>
      <span class="wm-day"><b>${dl.top}</b><small>${dl.bot}</small></span>
      <span class="wm-pic">${m ? dishPic(idea || { name: m }) : `<i class="wm-q">?</i>`}</span>
      <span class="wm-txt"><b>${m ? esc(m) : "Ekki ákveðið"}</b>${sub ? `<small>${sub}</small>` : ""}</span>
      ${ICON.go}
    </button></li>`;
  }).join("");
  const am = memberById(adminId());
  return subHeader("Matseðill vikunnar", admin ? "Pikkaðu á dag til að velja rétt" : "Hvað er í matinn næstu daga?") + `
  ${admin ? "" : `<p class="wm-who">${am ? esc(am.name) + " raðar" : "Stjórnandinn raðar"} réttunum á dagana. Pikkaðu á rétt til að skoða hann, eða á auðan dag til að óska þér.</p>`}
  <section class="card wm-card">
    <ul class="wm-list">${rows}</ul>
    ${admin && empty ? `<button type="button" class="btn ghost wm-auto" data-act="menuauto">✨ Stinga upp á réttum fyrir ${empty === DATES.length ? "vikuna" : empty === 1 ? "auða daginn" : "auðu dagana"}</button>
      <p class="lede small wm-note">Óskir hvers dags ganga fyrir. Annars koma réttir sem hafa ekki verið lengi í matinn. Þú getur alltaf breytt.</p>` : ""}
  </section>
  <button type="button" class="card wm-cart" data-act="opencart">
    <span class="emo-sm">🛒</span>
    <span class="tw-main"><b>Innkaupalistinn</b><small>${meals.length ? items.length + (items.length === 1 ? " vara" : " vörur") + " fyrir " + meals.length + (meals.length === 1 ? " rétt" : " rétti") + ". Fyllist sjálfkrafa." : "Fyllist sjálfkrafa þegar réttir eru komnir á dagana."}</small></span>
    ${ICON.go}
  </button>
  ${UI.menuPick ? menuPickHTML(UI.menuPick) : ""}`;
}
// Blað sem rennur upp: velja rétt fyrir einn dag. Óskir dagsins efst, svo allir réttir.
function menuPickHTML(k) {
  const m = menuOf(k), wl = dayWishes(k), i = DATES.indexOf(k);
  const opt = (d, extra = "") => { const bad = recipeOf(d.name) ? dishClashes(recipeOf(d.name).items.map(x => ({ name: x[0] })), k) : [];
    return `<button type="button" class="wm-opt" data-act="menuset" data-date="${k}" data-name="${esc(d.name)}" aria-pressed="${!!m && slug(m) === d.slug}">
    <span class="emo-big">${dishPic(d)}${bad.length ? `<i class="wm-warn" title="Hentar ekki: ${esc(bad.map(x => x.e.name).join(", "))}">⚠️</i>` : ""}</span><b>${esc(d.name)}</b>${extra}</button>`; };
  return `<div class="sheet" data-act="menuclose"><div class="card wm-sheet" data-stop>
    <div class="sethead"><h2>${heroTitle(k)}</h2><button type="button" class="iconbtn sm" data-act="menuclose" aria-label="Loka">${ICON.out}</button></div>
    <p class="lede small">${i <= 1 ? fmtDate(k) : WDFULL[fromKey(k).getDay()].replace(/^./, x => x.toUpperCase()) + " " + fmtDate(k)}${m ? " · Nú: <b>" + esc(m) + "</b>" : ""}</p>
    ${eatersDiet(k).length ? `<p class="lede small wm-dietnote">⚠️ merkir rétti sem henta ekki öllum ${whenTxt(k)} (${esc(eatersDiet(k).map(e => e.name + " " + dietIcons(e.diet)).join(", "))}).</p>` : ""}
    ${leftInRowHTML(k)}
    ${leftAt(k) ? "" : leftSources(k).map(x => `<button type="button" class="wm-leftopt" data-act="leftask" data-date="${x.from}" data-to="${k}"><span class="emo-sm">${dishPic(ideaOf(x.dish) || { name: x.dish })}</span><span><b>♻️ Afgangar: ${esc(x.dish)}</b><small>${x.from < TODAY ? "Frá í gær" : "Frá deginum áður"}. Ekkert þarf að kaupa.</small></span></button>`).join("")}
    ${wl.length ? `<h3 class="ccat">Óskir þennan dag</h3><div class="wm-grid">${wl.map(d => opt(d, `<small class="wm-v">♥ ${d.w.length}</small>`)).join("")}</div>` : ""}
    <h3 class="ccat">Allir réttir</h3>
    <div class="wm-grid">${allDishes().sort((a, b) => a.name.localeCompare(b.name, "is")).map(d => opt(d, d.last_cooked ? `<small>${esc(agoTxt(d.last_cooked).replace(/^Síðast /, ""))}</small>` : "")).join("")}</div>
    ${m ? `<button type="button" class="linkbtn wm-clear" data-act="menuset" data-date="${k}" data-name="">Taka ${isLeft(k) ? "afgangana" : esc(m)} af deginum</button>` : ""}
  </div></div>`;
}
// Setur rétt á dag (eða tekur hann af ef name er tómt)
async function setMenu(k, name) {
  if (!name) { setMeta(k, { menu: "" }); return; }
  const i = ideaOf(name) || await ensureIdea(name);
  setMeta(k, { menu: i ? i.name : name });
  if (i && (!i.last_cooked || i.last_cooked < k)) write("c:" + i.id, d => { const x = d.ideas.find(y => y.id === i.id); if (x) x.last_cooked = k; }, () => store.updateIdea(i.id, { last_cooked: k }));
}
// Uppástunga fyrir auða daga: vinsælasta ósk dagsins, annars réttur sem langt er síðan var í matinn.
// Sami réttur kemur ekki tvisvar í sömu viku.
async function menuAuto() {
  const used = new Set(DATES.map(menuOf).filter(Boolean).map(slug)), out = [];
  const pool = allDishes().filter(d => !d.last_cooked || d.last_cooked < addDays(TODAY, -6))
    .sort((a, b) => (a.last_cooked || "") < (b.last_cooked || "") ? -1 : (a.last_cooked || "") > (b.last_cooked || "") ? 1 : hashNum(a.slug + TODAY) - hashNum(b.slug + TODAY));
  for (const k of DATES) {
    if (menuOf(k)) continue;
    const pick = dayWishes(k).find(d => !used.has(d.slug)) || pool.find(d => !used.has(d.slug)) || allDishes().find(d => !used.has(d.slug));
    if (!pick) break;
    used.add(pick.slug); out.push([k, pick.name]);
  }
  for (const [k, n] of out) await setMenu(k, n);
  render();
  if (out.length) { toast(out.length + (out.length === 1 ? " réttur kominn" : " réttir komnir") + " á matseðilinn 🎉"); lastPress = null; celebrate("cook"); }
}

/* ----- Skilaboð í hópspjall ----- */
function buildMessage(k) {
  const d = fromKey(k), sm = summary(k), meta = D.meta[k] || {};
  const lines = [`🍽️ Kvöldmatur, ${WDFULL[d.getDay()]} ${fmtDate(k)}`];
  if (meta.menu || meta.dinner_time) lines.push(`Í matinn: ${meta.menu ? (meta.leftover ? "afgangar, " + meta.menu.toLowerCase() : meta.menu + (meta.left_with ? " + afgangar (" + meta.left_with.toLowerCase() + ")" : "")) : "óákveðið"}${meta.dinner_time ? ", kl. " + meta.dinner_time : ""}`);
  const la = leftAt(k);
  if (la) { const x = [la.n ? amtTxt(la.n) : "", leftWhoTxt(la)].filter(Boolean).join(", "); if (la.use === "lunch" || x) lines.push("Afgangar: " + (la.use === "lunch" ? la.dish + " í nesti eða hádegismat" + (x ? ", " + x : "") : x)); }
  lines.push(`Í mat (${sm.in.length + sm.late.length + guestCount(k)}): ${[...sm.in, ...sm.late].map(x => x.p.name).join(", ") || "enginn enn"}${sm.kids.length ? " + " + sm.kids.map(c => c.name).join(", ") : ""}`);
  const gs = guestsOf(k);
  if (gs.length) lines.push(`Gestir: ${gs.map(g => g.name + (g.count > 1 ? " (" + g.count + ")" : "") + (g.diet.length ? ", " + dietNames(g.diet).join(", ").toLowerCase() : "")).join("; ")}`);
  if (sm.late.length) lines.push(`Kemur seint: ${sm.late.map(({ p, e }) => p.name + (e.t ? " (" + e.t + ")" : "") + (e.n ? " – " + e.n : "")).join(", ")}`);
  if (sm.out.length) lines.push(`Ekki í mat: ${sm.out.map(x => x.p.name).join(", ")}`);
  if (sm.none.length) lines.push(`Hafa ekki svarað: ${sm.none.map(x => x.p.name).join(", ")} – endilega skráið ykkur!`);
  lines.push(location.href.startsWith("http") ? "Skrá sig: " + location.origin + location.pathname : "Skráið ykkur í Kvöldmatur-appinu.");
  return lines.join("\n");
}

/* ---------- Sýnifjölskylda (prufuhamur) ---------- */
async function seedDemo() {
  const names = ["Mamma", "Eyjó", "Bryndís", "Sindri", "Jökull", "Eva", "Björn Skúli"];
  const ms = names.map((n, i) => ({ id: uid(), name: n, initials: initialsOf(n), seat: i, kind: "person", guardians: [], is_admin: i === 0 }));
  ms.push({ id: uid(), name: "Bjartey", initials: "Bj", seat: 99, kind: "child", guardians: [ms[2].id, ms[3].id] });
  await store.createHousehold("Fjölskyldan", ms);
  const ids = {};
  ["Hamborgari", "Tacos", "Lasagna", "Plokkfiskur", "Kjötsúpa", "Pizza"].forEach(n => { ids[n] = uid(); store.insertIdea({ id: ids[n], household_id: store.householdId(), name: n, slug: slug(n) }); });
  const hid = store.householdId(), w = (n, m) => store.upsertWish({ household_id: hid, idea_id: ids[n], member_id: ms[m].id, date: TODAY, active: true });
  w("Hamborgari", 1); w("Hamborgari", 4); w("Tacos", 5);
  const ago = n => { const d = fromKey(TODAY); d.setDate(d.getDate() - n); return keyOf(d); };
  // Sýnisaga síðustu vikna svo fjölskyldutölurnar séu ekki tómar.
  const names6 = ["Hamborgari", "Tacos", "Lasagna", "Plokkfiskur", "Kjötsúpa", "Pizza"];
  const R = (() => { let x = 7; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  const favs = [[3, 4], [0, 0, 0, 1], [5, 2, 1], [1, 2, 3, 4, 5, 0], [0, 5], [1, 1, 2], [0, 5, 2]];
  const early = [8, 15, 10, 12, 16, 13, 14];
  await store.bulk(mem => {
    [0, 1, 2, 4, 5].forEach(i => { const m = mem.members.find(x => x.id === ms[i].id); if (m) m.avatar = randomAvatar("demo-" + names[i]); });
    for (let d = 1; d <= 26; d++) {
      const date = ago(d), dish = names6[Math.floor(R() * names6.length)];
      if (R() < 0.85) mem.meta[date] = { household_id: hid, date, menu: dish, dinner_time: "18:30" };
      ms.slice(0, 7).forEach((m, i) => {
        const r = R(), st = r < 0.68 ? "in" : r < 0.8 + (i === 1 ? 0.08 : 0) ? "late" : "out";
        const t = new Date(fromKey(date)); t.setHours(early[i] + Math.floor(R() * 3), Math.floor(R() * 60));
        mem.entries[m.id + "_" + date] = { household_id: hid, member_id: m.id, date, status: st, late_time: st === "late" ? "19:00" : "", note: "", updated_at: t.toISOString() };
        if (R() < 0.6) {
          const f = favs[i], n = names6[f[Math.floor(R() * f.length)]];
          mem.wishes[ids[n] + "_" + m.id + "_" + date] = { household_id: hid, idea_id: ids[n], member_id: m.id, date, active: true };
        }
      });
    }
  });
  store.updateIdea(ids.Plokkfiskur, { last_cooked: ago(12) }); store.updateIdea(ids.Pizza, { last_cooked: ago(3) }); store.updateIdea(ids.Lasagna, { last_cooked: ago(1) });
  store.upsertRoutine({ household_id: hid, member_id: ms[1].id, weekday: 2, status: "late", late_time: "19:00", note: "Æfing" });
  store.upsertRoutine({ household_id: hid, member_id: ms[1].id, weekday: 4, status: "late", late_time: "19:00", note: "Æfing" });
  await reload();
}

/* ---------- Atburðir ---------- */
// Lokar blöðunum sem opnast af forsíðunni
function closeHome() { UI.left = null; UI.meOpen = UI.meSwitch = UI.eve = UI.wearOpen = false; UI.who = UI.ansOpen = UI.menuPick = null; }
app.addEventListener("click", async ev => {
  const b = ev.target.closest("[data-act]"); if (!b || b.disabled) return;
  if (b.classList.contains("sheet") && ev.target.closest("[data-stop]")) return;
  if (b.tagName === "SELECT") return;
  const act = b.dataset.act, id = b.dataset.id;
  { const r = b.getBoundingClientRect ? b.getBoundingClientRect() : null; lastPress = r ? { x: r.left + r.width / 2 - 10, y: r.top + 6 } : null; }
  if (!b.classList.contains("sheet")) tapKey = { sel: tapSel(b), t: Date.now() };

  switch (act) {
    case "retry": UI.view = "loading"; render(); reload(); return;
    case "demo": UI.view = "loading"; render(); await seedDemo(); return;
    // ----- Nýskráning -----
    case "onbcreate": UI.onb.mode = "create"; UI.onb.step = "home"; UI.err = ""; render(); focusInp(); return;
    case "onbjoin": UI.onb.mode = "join"; UI.onb.step = "code"; UI.err = ""; render(); focusInp(); return;
    case "onbback": { const st = onbSteps(), i = st.indexOf(UI.onb.step); UI.err = ""; UI.onb.step = st[Math.max(0, i - 1)]; render(); return; }
    case "onbnext": onbNextStep(); return;
    case "onbfill": {
      const v = b.dataset.v, k2 = b.dataset.k2;
      if (k2 === "hname") UI.setup.name = v; else if (k2 === "mename") meSetup().name = v; else if (k2 === "join") UI.join = v;
      render(); return;
    }
    case "onbav": { const f = b.dataset.f, v = b.dataset.v; meSetup().avatar = { ...meSetup().avatar, [f]: /^\d+$/.test(v) ? +v : v }; render(); return; }
    case "onbrand": meSetup().avatar = UI.onb.figTab === "extra" ? fixAvatar(randomAvatar()) : { ...cleanAv() }; render(); celebrate("avatar"); return;
    case "onbfigtab": UI.onb.figTab = b.dataset.v; UI.onb.figCat = (b.dataset.v === "extra" ? FIG_EXTRA : FIG_QUICK)[0][0]; render(); return;
    case "onbfigcat": UI.onb.figCat = b.dataset.v; render(); return;
    case "onbfiglater":
      if (UI.onb.mode === "join") { onbJoinFinish(true); return; }
      meSetup().avatar = null; onbGo("count"); return;
    case "onbcount": UI.setup.adults = +b.dataset.v; render(); blip("in"); return;
    case "onbkids": UI.setup.kids = Math.max(0, Math.min(4, UI.setup.kids + +b.dataset.v)); render(); return;
    case "onbshape": UI.setup.shape = b.dataset.v; render(); return;
    case "onbwood": UI.setup.wood = b.dataset.v; render(); return;
    case "onbpet": UI.onb.pet = b.dataset.v === "1"; render(); return;
    case "onbmasc": { const t = b.dataset.v; UI.setup.mascot = { ...UI.setup.mascot, type: t, color: MASCOTS[t].color }; render(); blip("in"); return; }
    case "onbwho": {
      const m = memberById(id); UI.me = id; ls.set("km-me-" + D.household.id, id);
      UI.onb.openSeat = isOpenSeat(m); meSetup().name = UI.onb.openSeat ? "" : m.name; meSetup().avatar = m.avatar ? { ...m.avatar } : cleanAv();
      render(); return;
    }
    case "onbcreatehh": onbCreate(); return;
    case "onbjoingo": onbJoin(); return;
    case "onbpetlater": onbGo("done"); return;
    case "onbfinish": UI.onb = null; UI.setup = null; UI.view = "loading"; await reload(); return;
    case "onbtest":
      store.snapshot(); if (unsub) unsub(); unsub = null; store.leave(); D = null; UI.settings = false; startOnb(); render(); return;
    case "onbrestore":
      store.restore(); UI.onb = null; UI.setup = null; UI.onbKeepAsk = false; UI.settings = false; UI.view = "loading"; render(); await reload(); toast("Komin aftur í fjölskylduna þína 🏡"); return;
    case "onbkeep":
      if (!UI.onbKeepAsk) { UI.onbKeepAsk = true; render(); return; }
      UI.onbKeepAsk = false; store.dropBackup(); render(); toast("Nýja heimilið er nú þitt heimili"); return;
    case "nav": { const v = b.dataset.v; closeHome(); if (UI.view === v) { window.scrollTo({ top: 0, behavior: "smooth" }); if (v === "main") UI.sel = TODAY; }
      UI.view = v; UI.cartDone = null; UI.left = null; render(); if (v === "stats") loadStats(); return; }
    case "openme": closeHome(); UI.meOpen = true; render(); return;
    case "meswitch": UI.meSwitch = true; render(); return;
    case "eveopen": closeHome(); UI.eve = true; UI.copyMsg = ""; UI.fallback = ""; render(); return;
    case "openwho": UI.who = id; render(); return;
    case "meclose": case "eveclose": case "whoclose": closeHome(); render(); return;
    case "ansopen": UI.ansOpen = UI.sel; render(); return;
    case "ansclose": UI.ansOpen = null; render(); return;
    case "settings": closeHome(); UI.settings = true; render(); return;
    case "tbledit": openTableEditor(); return;
    case "tblcancel": UI.tbl = null; UI.view = "main"; render(); return;
    case "tblshape": {
      const T = UI.tbl, s = b.dataset.s; if (T.shape === s) return;
      const order = orderByPos(T.pos), ev = evenPositions(order.length, s);
      T.shape = s; T.pos = {}; order.forEach((id, i) => T.pos[id] = ev[i]); render(); return;
    }
    case "tblwood": UI.tbl.wood = b.dataset.w; render(); return;
    case "tbleven": {
      const T = UI.tbl, order = orderByPos(T.pos), ev = evenPositions(order.length, T.shape);
      // Byrja á þeim sem situr næst efstu miðju, svo röðin haldist.
      const first = order.reduce((bi, id, i) => Math.min(T.pos[id], 1 - T.pos[id]) < Math.min(T.pos[order[bi]], 1 - T.pos[order[bi]]) ? i : bi, 0);
      order.forEach((id, i) => T.pos[id] = ev[(i - first + order.length) % order.length]); refreshEditor(); return;
    }
    case "tblsave": {
      const T = UI.tbl, order = orderByPos(T.pos);
      const seats = order.map((id, i) => ({ id, seat: i, seat_pos: Math.round(T.pos[id] * 10000) / 10000 }));
      UI.busy = true; render();
      try {
        await store.saveTable(T.shape, T.wood, seats);
        D.household.table_shape = T.shape; D.household.table_color = T.wood;
        seats.forEach(x => { const m = memberById(x.id); if (m) { m.seat = x.seat; m.seat_pos = x.seat_pos; } });
        UI.busy = false; UI.tbl = null; UI.view = "main"; prevSeats.day = null; render(); toast("Borðið er vistað");
      } catch (e) { console.error(e); UI.busy = false; render(); toast("Tókst ekki að vista borðið."); }
      return;
    }
    case "closesettings": UI.settings = false; UI.leaveAsk = false; render(); return;
    case "copycode": {
      const txt = `Komdu í Kvöldmatur-heimilið okkar! Opnaðu ${location.origin + location.pathname}, veldu „Ganga í heimili“ og sláðu inn kóðann ${D.household.invite_code}`;
      try { await navigator.clipboard.writeText(txt); toast("Boðið afritað"); } catch (e) { toast(D.household.invite_code); }
      return;
    }
    case "leave":
      if (!UI.leaveAsk) { UI.leaveAsk = true; render(); return; }
      UI.leaveAsk = false;
      if (unsub) unsub(); unsub = null; store.leave(); D = null; UI.settings = false; startOnb(); render(); return;
    case "day": UI.sel = b.dataset.date; UI.ansOpen = null; UI.copyMsg = ""; UI.fallback = ""; render(); return;
    case "st": {
      const p = b.dataset.p, s = b.dataset.s, cur = eff(p, UI.sel), h = cur.hint;
      let t = s === "late" ? cur.t : "", n = cur.n;
      if (cur.src !== "day" && h && h.status === s) { t = s === "late" ? (h.late_time || "") : ""; n = h.note || ""; }
      const changed = cur.src !== "day" || cur.s !== s;
      setEntry(p, UI.sel, { status: s, late_time: t, note: n });
      markNudgesSeen(p, UI.sel);
      if (p === UI.me && !UI.who) UI.ansOpen = null;
      // Stjórnandinn skráir aðra: blaðið lokast, nema velja þurfi tíma
      if (p === UI.who) { if (s !== "late") UI.who = null; toast(memberById(p).name + ": " + LBLLONG[s]); }
      render();
      if (changed && p === UI.me) { celebrate(s); app.querySelector(".mycard .tick")?.classList.add("bump"); }
      return;
    }
    case "nudge": sendNudge(id); render(); return;
    case "dtime": setMeta(UI.sel, { dinner_time: b.dataset.t }); render(); if (b.dataset.t) toast("Matur kl. " + b.dataset.t + " 🍽️"); return;
    case "theme": ls.set("km-theme", b.dataset.v); applyTheme(b.dataset.v); render(); return;
    // Skipt um teiknistíl: endurhlaðið svo allar myndir séu teiknaðar upp á nýtt
    case "fig3d": if (ls.get("km-fig3d", "0") !== b.dataset.v) { ls.set("km-fig3d", b.dataset.v); location.reload(); } return;
    case "openavatar": { closeHome();
      if (!UI.me) { toast("Veldu fyrst hver þú ert."); return; }
      const m = memberById(UI.me); UI.av = fixAvatar(m.avatar || randomAvatar()); UI.avTab = "hair"; UI.settings = false; UI.view = "avatar"; render(); return;
    }
    case "avtab": UI.avTab = b.dataset.t; render(); return;
    case "avset": { const f = b.dataset.f, v = b.dataset.v; UI.av[f] = /^\d+$/.test(v) ? +v : v; render(); return; }
    case "avrand": UI.av = randomAvatar(null, !!b.dataset.wild); render(); celebrate("avatar"); return;
    case "avsave": {
      const av = { ...UI.av }, mid = UI.me;
      write("av:" + mid, d => { const m = d.members.find(x => x.id === mid); if (m) m.avatar = av; }, () => store.setAvatar(mid, av));
      UI.view = "main"; render(); toast("Flott fígúra! ✨"); lastPress = null; celebrate("avatar"); return;
    }
    case "openrecap": ls.set("km-recap-" + recapWeek().mon, "1"); UI.settings = false; UI.recapFrom = UI.view; UI.view = "recap"; render(); loadHist(true); return;
    case "statp": UI.statP = id; render(); return;
    case "sound": ls.set("km-sound", b.dataset.v); render(); if (b.dataset.v === "1") blip("in"); return;
    case "fakeon": case "fakeoff": ls.set("km-fakehist", act === "fakeon" ? "1" : "0"); fakeCache = null; render();
      toast(act === "fakeon" ? "Sýnisaga komin á 🧪" : "Sýnisaga slökkt"); return;
    case "demoall": UI.settings = false; UI.view = "main"; render(); partyAllDone(); return;
    case "demowow": {
      if (!UI.me) { toast("Veldu fyrst hver þú ert."); return; }
      const menu = (D.meta[UI.sel] || {}).menu, idea = (menu && D.ideas.find(i => i.slug === slug(menu))) || D.ideas[0] || { name: "Pizza", slug: "pizza" };
      UI.settings = false; UI.view = "main"; render(); showWishWow(idea, UI.sel); return;
    }
    case "addpet": UI.pet = { id: uid(), household_id: D.household.id, name: "", kind: "dog", color: PET_COLORS[2], pattern: "none", archived: false };
      UI.petStep = "kind"; UI.petDelAsk = false; UI.settings = false; UI.view = "pet"; render(); return;
    case "editpet": { const x = (D.pets || []).find(y => y.id === id); if (!x) return; UI.pet = { ...x }; UI.petStep = "look"; UI.petDelAsk = false; UI.settings = UI.wearOpen = false; UI.view = "pet"; render(); return; }
    case "petset": {
      const f = b.dataset.f, v = b.dataset.v; UI.pet[f] = v;
      if (f === "kind") { UI.pet.breed = ""; UI.pet.fur = ""; }
      if (f === "breed") { UI.pet.fur = ""; if (BREED_COLOR[v]) UI.pet.color = BREED_COLOR[v]; }
      // Næsta skref opnast sjálfkrafa
      if (f === "kind" || f === "breed" || f === "fur") { const st = petSteps(UI.pet); UI.petStep = st[st.indexOf(f) + 1] || "look"; }
      render(); return;
    }
    case "petstep": UI.petStep = b.dataset.s; render(); return;

    case "mascotrand": {
      const m = newMascot(); saveMascot(m);
      render(); celebrate("avatar"); toast("Hæ! Ég heiti " + m.name + " 👋"); return;
    }
    case "pettap": petTap(id); return;
    case "petfeed": petFeed(); return;
    case "wearopen": UI.wearOpen = true; render(); ls.set("km-wear-seen-" + D.household.id, String(Math.max(wearSeen(), wearCount()))); return;
    case "wearclose": UI.wearOpen = false; render(); return;
    case "wearset": {
      const v = b.dataset.v, w = wearById(v), n = wearCount();
      if (w && w.n > n) { toast(`${w.name} opnast eftir ${w.n - n} kvöld saman í viðbót 💛`); return; }
      saveWear({ ...(D.household.wear || {}), on: v === "auto" ? null : v }); render(); celebrate("hug"); return;
    }
    case "mascotedit": UI.mascot = { ...mascotOf() }; UI.settings = UI.wearOpen = false; UI.view = "mascot"; render(); return;
    case "mascotrnd": { const nm = UI.mascot.name; UI.mascot = { ...randomMascot(), name: nm }; render(); celebrate("avatar"); return; }
    case "mascotset": { const f = b.dataset.f, v = b.dataset.v;
      if (f === "type") { UI.mascot.type = v; UI.mascot.color = MASCOTS[v].color; } else UI.mascot[f] = f === "color" ? +v : v;
      render(); return; }
    case "mascotsave": saveMascot(UI.mascot); UI.view = "main"; render(); toast((UI.mascot.name || "Karakterinn") + " býr nú hjá ykkur 💛"); celebrate("pet"); return;
    case "petsave": {
      const P = { ...UI.pet, name: (UI.pet.name || "").trim() };
      if (!P.name) { toast("Gefðu gæludýrinu nafn 🐾"); return; }
      write("pet:" + P.id, d => { d.pets = (d.pets || []).filter(x => x.id !== P.id); d.pets.push({ ...P }); }, () => store.upsertPet(P));
      if (UI.view === "onb") { toast(P.name + " er komið á forsíðuna 🐾"); onbGo("done"); return; }
      UI.view = "main"; render(); toast(P.name + " er komið á forsíðuna 🐾"); lastPress = null; celebrate("pet"); return;
    }
    case "petarchive": {
      if (!UI.petDelAsk) { UI.petDelAsk = true; render(); return; }
      const P = { ...UI.pet, archived: true };
      write("pet:" + P.id, d => { d.pets = (d.pets || []).filter(x => x.id !== P.id); }, () => store.upsertPet(P));
      UI.view = "main"; render(); return;
    }
    case "nudgeall": { const n = missingList(UI.sel).filter(x => sendNudge(x.p.id, true)).length;
      toast(n ? "🔔 Áminning send til " + n + (n === 1 ? " manneskju" : " manns") : "Þú varst að minna alla 🙂"); if (n) celebrate("nudge"); render(); return; }
    case "nudgeok": markNudgesSeen(UI.me, UI.sel); render(); return;
    case "pickemo": UI.newEmoji = UI.newEmoji === b.dataset.e ? "" : b.dataset.e; UI.newPhoto = ""; render(); return;
    case "reset": UI.ansOpen = null; setEntry(b.dataset.p, UI.sel, { status: null, late_time: "", note: "" }); render(); return;
    case "rst": setRoutine(b.dataset.p, b.dataset.wd, { status: b.dataset.s }); render(); return;
    case "confirm": { const c = eff(b.dataset.p, UI.sel); setEntry(b.dataset.p, UI.sel, { status: c.s, late_time: c.t, note: c.n }); markNudgesSeen(b.dataset.p, UI.sel); render(); celebrate(c.s); return; }
    case "setadmin": {
      if (id === adminId()) return;
      const prev = adminId();
      await store.setAdmin(id);
      D.members.forEach(m => m.is_admin = m.id === id);
      toast(memberById(id).name + " er nú stjórnandi");
      if (UI.me === prev) UI.settings = false;
      render(); return;
    }
    case "pickme": closeHome(); UI.me = id; ls.set("km-me-" + D.household.id, id); render(); return;
    case "openwish": UI.view = "wish"; render(); return;
    case "openweek": closeHome(); UI.view = "week"; UI.weekP = UI.me; UI.weekD = fromKey(UI.sel).getDay(); render(); return;
    case "back": if (UI.view === "catalog") { UI.view = UI.catFrom === "shop" ? "shop" : "cart"; render(); return; }
      if (UI.view === "recap" && UI.recapFrom === "stats") { UI.view = "stats"; render(); return; }
      UI.view = UI.view === "dish" && UI.dishFrom && UI.dishFrom !== "dish" ? UI.dishFrom : "main"; render(); return;
    case "weekp": UI.weekP = id; render(); return;
    case "weekd": UI.weekD = +b.dataset.wd; render(); return;
    case "tchip": setEntry(b.dataset.p, UI.sel, { late_time: b.dataset.t }); UI.who = null; UI.ansOpen = null; render(); return;
    case "rtchip": setRoutine(b.dataset.p, b.dataset.wd, { late_time: b.dataset.t }); render(); return;
    case "rnchip": { const cur = (D.routines[b.dataset.p + "_" + b.dataset.wd] || {}).note; setRoutine(b.dataset.p, b.dataset.wd, { note: cur === b.dataset.n ? "" : b.dataset.n }); render(); return; }
    case "rclear": setRoutine(b.dataset.p, b.dataset.wd, { status: null, late_time: "", note: "" }); render(); return;
    case "wantdish": {
      if (!UI.me) { toast("Veldu fyrst hver þú ert."); return; }
      if (id) { const on = !wantsOf(id).includes(UI.me); toggleWish(id); render(); if (on) { toast("Komið í óskirnar " + whenTxt(UI.sel) + " ♥"); celebrate("wish"); } return; }
      UI.newIdea = b.dataset.name; addIdea(); return;
    }
    case "cookmode": startCook(b.dataset.slug); return;
    case "cookexit": UI.view = UI.cook && UI.cook.from && UI.cook.from !== "cook" ? UI.cook.from : "main"; wakeOff(); render(); return;
    case "cooknext": UI.cook.step++; render(); return;
    case "cookprev": UI.cook.step = Math.max(0, UI.cook.step - 1); render(); return;
    case "cookgoto": UI.cook.step = +b.dataset.s; render(); return;
    case "cookgot": UI.cook.got[b.dataset.key] = !UI.cook.got[b.dataset.key]; render(); return;
    case "cooktimer": { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume && actx.resume(); } catch (e) {}
      UI.cook.timers[UI.cook.step] = { end: Date.now() + +b.dataset.m * 60000 }; render(); return; }
    case "cookplus": { const t = UI.cook.timers[b.dataset.s]; if (t) { t.end = Math.max(t.end, Date.now()) + 60000; t.rang = false; } render(); return; }
    case "cookstop": delete UI.cook.timers[b.dataset.s]; render(); return;
    case "cookdone": { const ck = UI.cook, k = UI.sel, nk = nextDay(k);
      UI.view = "main"; UI.cook = null; wakeOff();
      // Spyrja kokkinn hvort það verði afgangar, ef rétturinn er í matinn og næsti dagur er ekki þegar afgangar
      if (ck && isAdminMe() && nk && menuOf(k) && slug(menuOf(k)) === ck.slug && !isLeft(k) && !leftOf(k)) openLeft(k, "", true);
      render(); lastPress = null; celebrate("party"); if (!UI.left) toast("Verði ykkur að góðu! 🍽️"); return; }
    case "leftask": UI.eve = false; UI.menuPick = null; openLeft(b.dataset.date, b.dataset.to || ""); render(); return;
    case "leftedit": UI.eve = false; UI.menuPick = null; editLeft(b.dataset.date); render(); return;
    case "leftclose": UI.left = null; render(); return;
    case "leftuse": UI.left.use = b.dataset.v; if (!UI.left.nSet) UI.left.n = b.dataset.v === "dinner" ? 0 : 2; render(); return;
    case "leftto": UI.left.to = b.dataset.v; render(); return;
    case "leftn": UI.left.n = +b.dataset.v; UI.left.nSet = true; render(); return;
    case "leftwho": { const L = UI.left, all = eatersAll().length;
      L.who = !id ? [] : L.who.includes(id) ? L.who.filter(x => x !== id) : [...L.who, id];
      if (L.who.length === all) L.who = []; render(); return; }
    case "leftdisp": UI.left.disp = b.dataset.v; render(); return;
    case "leftsave": saveLeft(); return;
    case "leftdel": { const d = UI.left.edit; UI.left = null; clearLeft(d); render(); toast("Afgangarnir teknir af"); return; }
    case "recopen": recOpen(b.dataset.slug); return;
    case "recedit": { const i = dishOf(b.dataset.slug), R = i && i.recipe; if (!R) return; recOpen(i.slug, "text", { text: recAsText(i.name, R), url: R.src || "" }); return; }
    case "recdel": { const i = dishOf(b.dataset.slug); if (!i || !i.id) return;
      write("r:" + i.id, d => { const x = d.ideas.find(y => y.id === i.id); if (x) x.recipe = null; }, () => store.updateIdea(i.id, { recipe: null }));
      render(); toast("Uppskriftin var tekin af"); return; }
    case "recclose": UI.rec = null; render(); return;
    case "rectab": UI.rec.tab = b.dataset.v; UI.rec.err = ""; render(); setTimeout(() => app.querySelector(b.dataset.v === "text" ? '[data-k="rectext"]' : '[data-k="recurl"]')?.focus(), 50); return;
    case "recfetch": recFetch(); return;
    case "recparse": recParse(); return;
    case "recback": UI.rec.prev = null; UI.rec.busy = false; render(); return;
    case "recsv": { const P = UI.rec.prev; P.servings = Math.max(1, Math.min(40, (P.servings || 4) + +b.dataset.d)); render(); return; }
    case "recsave": recSave(); return;
    case "guestnew": UI.guest = { isNew: true, id: uid(), date: b.dataset.date || UI.sel, name: "", count: 1, diet: [], note: "" }; UI.guestDelAsk = false; render(); setTimeout(() => app.querySelector('[data-k="gname"]')?.focus(), 60); return;
    case "guestedit": { const g = guestsOf(b.dataset.date).find(x => x.id === id); if (!g) return;
      UI.guest = { isNew: false, id: g.id, date: b.dataset.date, orig: b.dataset.date, name: g.name, count: +g.count || 1, diet: [...g.diet], note: g.note || "" }; UI.guestDelAsk = false; render(); return; }
    case "guestclose": UI.guest = null; render(); return;
    case "gname": UI.guest.name = b.dataset.v; render(); return;
    case "gcount": UI.guest.count = Math.max(1, Math.min(20, UI.guest.count + +b.dataset.v)); render(); return;
    case "gday": UI.guest.date = b.dataset.v; render(); return;
    case "gdiet": { const d = UI.guest.diet, v = b.dataset.v; UI.guest.diet = d.includes(v) ? d.filter(x => x !== v) : [...d, v]; render(); return; }
    case "guestsave": saveGuest(); return;
    case "guestdel": { if (!UI.guestDelAsk) { UI.guestDelAsk = true; render(); return; }
      const G = UI.guest; setMeta(G.orig, { guests: guestsOf(G.orig).filter(x => x.id !== G.id) }); UI.guest = null; UI.guestDelAsk = false; render(); toast("Gesturinn er tekinn af"); return; }
    case "openpeople": UI.settings = false; UI.person = null; UI.view = "people"; render(); return;
    case "personedit": { const m = memberById(id); if (!m) return; UI.person = { id, name: m.name, diet: [...(m.diet || [])], note: m.diet_note || "" }; render(); return; }
    case "personnew": UI.person = { isNew: true, name: "", diet: [], note: "" }; render(); setTimeout(() => app.querySelector('[data-k="pname"]')?.focus(), 60); return;
    case "personclose": UI.person = null; render(); return;
    case "pnamepick": UI.person.name = b.dataset.v; render(); return;
    case "pdiet": { const d = UI.person.diet, v = b.dataset.v; UI.person.diet = d.includes(v) ? d.filter(x => x !== v) : [...d, v]; render(); return; }
    case "personsave": savePerson(); return;
        case "menupick": closeHome(); UI.menuPick = b.dataset.date; render(); return;
    case "menuclose": UI.menuPick = null; render(); return;
    case "menuwish": UI.sel = b.dataset.date; UI.view = "wish"; render(); return;
    case "menuset": { const k = b.dataset.date, n = b.dataset.name; UI.menuPick = null;
      await setMenu(k, n); render();
      if (n) { toast(n + " " + whenTxt(k) + " 🍽️"); blip("in"); } return; }
    case "menuauto": menuAuto(); return;
    case "opendish": UI.dish = b.dataset.slug; UI.dishFrom = UI.view; UI.view = "dish"; render(); return;
    case "wishtoggle": UI.wishOpen = !UI.wishOpen; ls.set("km-wish", UI.wishOpen ? "1" : "0"); render(); return;
    case "showall": UI.showAll = !UI.showAll; UI.delAsk = null; render(); return;
    case "addidea": addIdea(); return;
    case "want": toggleWish(id); render(); return;
    case "cook": {
      const i = D.ideas.find(x => x.id === id); if (!i) return;
      cookIdea(i); return;
    }
    case "promocook": { const i = await ensureIdea(b.dataset.name); if (i) cookIdea(i); return; }
    case "opencart": UI.view = "cart"; UI.cartDone = null; render(); return;
    case "cartcheck": cartSet(c => { c.checked[b.dataset.key] = !c.checked[b.dataset.key]; }); return;
    case "carthave": cartSet(c => { c.have[b.dataset.key] = !c.have[b.dataset.key]; }); return;
    case "cartadd": cartAdd(); return;
    case "quickadd": { const n = b.dataset.name, ex = extraByName(n);
      if (ex && canAdd()) cartSet(c => { c.extras = c.extras.filter(x => x.id !== ex.id); });
      else if (!canAdd() && askByName(n)) dropAsk(askByName(n).id);
      else putItem(n, b.dataset.cat); return; }
    case "emptyadd": { const n = b.dataset.name;
      if (!canAdd() && !extraByName(n) && askByName(n)) { dropAsk(askByName(n).id); toast("Óskin tekin til baka"); return; }
      if (putItem(n, b.dataset.cat)) blip("in"); return; }
    // Innkaupaóskir og leyfi
    case "askok": answerAsk([id], "ok"); return;
    case "askno": answerAsk([id], "no"); return;
    case "askall": answerAsk(newAsks().map(x => x.id), "ok"); return;
    case "askdrop": dropAsk(id); return;
    case "permopen": closeHome(); UI.settings = false; UI.view = "cart"; UI.perm = true; render(); return;
    case "permclose": UI.perm = false; others().filter(p => !p.shop).forEach(p => setShop(p.id, "ask")); render(); return;
    case "permset": setShop(id, b.dataset.v); render(); return;
    case "opencatalog": UI.catFrom = UI.view; UI.catQ = ""; UI.view = "catalog"; render(); return;
    case "catdone": UI.view = UI.catFrom === "shop" ? "shop" : "cart"; render(); return;
    case "catclear": UI.catQ = ""; render(); app.querySelector('[data-k="catq"]')?.focus(); return;
    case "catadd": { const n = b.dataset.name; if (!n || !n.trim()) return; const was = !!(extraByName(n) || askByName(n));
      if (!putItem(n, b.dataset.cat, true)) return;
      if (!was && UI.catQ) { UI.catQ = ""; render(); } blip("in"); return; }
    case "catminus": { const nm = b.dataset.name, key = canAdd() ? "extras" : "asks", ex = canAdd() ? extraByName(nm) : askByName(nm); if (!ex) return;
      if (key === "asks" && (ex.n || 1) <= 1) { dropAsk(ex.id); return; }
      cartSet(c => { const x = c[key].find(y => y.id === ex.id); if (x && (x.n || 1) > 1) x.n = (x.n || 1) - 1; else c[key] = c[key].filter(y => y.id !== ex.id); }); return; }
    case "catjump": { const el = document.getElementById("cs-" + b.dataset.v); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 130, behavior: "smooth" }); return; }
    case "openshop": UI.view = "shop"; render(); wakeOn(); return;
    case "shopexit": UI.view = "cart"; wakeOff(); render(); return;
    // Búið að versla: það sem fór í körfuna er merkt „Á til“ (vörur úr réttum) eða tekið af listanum (aukavörur)
    case "shopfinish": { const n = Object.values(cart().checked).filter(Boolean).length;
      cartSet(c => { Object.keys(c.checked).forEach(k => { if (!c.checked[k]) return;
        if (k.startsWith("x:")) c.extras = c.extras.filter(x => "x:" + x.id !== k); else c.have[k] = true; }); c.checked = {}; });
      UI.view = "cart"; wakeOff(); render(); lastPress = null; celebrate("party"); toast("Vel gert! " + n + (n === 1 ? " vara" : " vörur") + " í pokann 🛍️"); return; }
    case "cartdel": cartSet(c => { c.extras = c.extras.filter(x => x.id !== id); }); return;
    case "cartclear": cartSet(c => { c.checked = {}; }); return;
    case "sweet": cartSet(c => { c.sweets[b.dataset.date] = b.dataset.v; });
      if (b.dataset.v !== "no") { toast(sweetById(b.dataset.v).name + " bætt í innkaupalistann 🍓"); celebrate("wish"); } return;
    case "deliv": cartSet(c => { c.delivery = b.dataset.v; }); return;
    case "delstore": cartSet(c => { c.store = b.dataset.v; }); return;
    case "delslot": cartSet(c => { c.slot = b.dataset.v; }); return;
    case "delday": cartSet(c => { c.day = b.dataset.v; }); return;
    case "cartsend": cartSend(); return;
    case "cartdone": UI.cartDone = null; render(); return;
    case "reorder": reorder(id); return;
    case "promo": ls.set("km-promo", b.dataset.v); render(); return;
    case "del":
      if (UI.delAsk !== id) { UI.delAsk = id; render(); return; }
      UI.delAsk = null;
      write("d:" + id, d => { d.ideas = d.ideas.filter(x => x.id !== id); }, () => store.updateIdea(id, { archived: true }));
      render(); return;
    case "copy": {
      const txt = buildMessage(UI.sel);
      try { await navigator.clipboard.writeText(txt); UI.copyMsg = "Afritað. Límdu í hópspjallið."; UI.fallback = ""; }
      catch (e) { UI.copyMsg = ""; UI.fallback = txt; }
      render(); if (UI.fallback) app.querySelector("textarea.fallback")?.select();
      return;
    }
  }
});

app.addEventListener("change", ev => {
  const t = ev.target;
  if (t.dataset.act === "dishphoto" && t.files && t.files[0]) {
    const i = D.ideas.find(x => x.id === t.dataset.id);
    shrinkPhoto(t.files[0]).then(u => { if (!i) return; i.photo = u; i.emoji = null; render();
      store.updateIdea(i.id, { photo: u, emoji: null }).then(() => toast("Myndin er komin 📷")).catch(() => toast("Tókst ekki að vista myndina.")); }).catch(e => toast(e.message));
  }
  if (t.dataset.act === "photo" && t.files && t.files[0]) {
    shrinkPhoto(t.files[0]).then(u => { UI.newPhoto = u; UI.newEmoji = ""; render(); }).catch(e => toast(e.message));
  }
});
app.addEventListener("toggle", ev => {
  const d = ev.target; if (!d.matches || !d.matches("details.rt")) return;
  d.open ? UI.open.add(d.dataset.p) : UI.open.delete(d.dataset.p);
}, true);
// Escape lokar efsta blaðinu
document.addEventListener("keydown", ev => {
  if (ev.key !== "Escape") return;
  const wow = document.querySelector(".wow:not(.out)"); if (wow) { wow.click(); return; }
  const sh = [...app.querySelectorAll(".sheet[data-act]")].at(-1);
  if (sh) { ev.preventDefault(); sh.click(); }
});
app.addEventListener("keydown", ev => {
  const seat = ev.target.closest && ev.target.closest("[data-seat]");
  if (seat && UI.tbl && (ev.key === "ArrowLeft" || ev.key === "ArrowRight")) {
    ev.preventDefault(); const id = seat.dataset.seat;
    UI.tbl.pos = makeRoom(UI.tbl.shape, UI.tbl.pos, id, ((UI.tbl.pos[id] + (ev.key === "ArrowRight" ? 1 : -1) / 72) % 1 + 1) % 1);
    refreshEditor(); document.querySelector(`[data-seat="${id}"]`)?.focus(); return;
  }
  const tapSeat = ev.target.closest && ev.target.closest("g.seat.tap[data-id]");
  if (tapSeat && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); UI.who = tapSeat.dataset.id; render(); return; }
  if (ev.key === " " && ev.target.matches && ev.target.matches('[role="button"][data-act]')) { ev.preventDefault(); ev.target.click(); return; }
  if (ev.key !== "Enter") return;
  if (ev.target.matches && ev.target.matches('[role="button"][data-act]')) { ev.preventDefault(); ev.target.click(); return; }
  if (ev.target.id === "newidea") { ev.preventDefault(); addIdea(); }
  if (ev.target.id === "cartnew") { ev.preventDefault(); cartAdd(); }
  if (ev.target.dataset && ev.target.dataset.k === "recurl") { ev.preventDefault(); recFetch(); }
  if (UI.view === "onb" && ev.target.matches(".inp")) { ev.preventDefault(); app.querySelector('.onb-foot .btn.big:not([disabled])')?.click(); }
});
app.addEventListener("input", ev => {
  const t = ev.target, k = t.dataset.k; if (!k) return;
  const v = t.value;
  if (k === "join") { UI.join = v; if (UI.view === "onb") render(); return; }
  if (k === "hname") { UI.setup.name = v; render(); return; }
  if (k === "mename") { meSetup().name = v; render(); return; }
  if (k === "adults") { // dregið: uppfæra bara töluna og borðið svo sleðinn haldist í fingrinum
    UI.setup.adults = +v; const n = app.querySelector(".onb-count-num"); if (n) { n.textContent = v; n.nextElementSibling.textContent = +v === 1 ? "manneskja" : "manns"; }
    const tb = app.querySelector(".onb-count .onb-table"); if (tb) { tb.innerHTML = setupTable(); bakeFigs(tb); }
    app.querySelectorAll(".onb-nums [data-v]").forEach(x => x.setAttribute("aria-checked", x.dataset.v === v)); return; }
  if (k === "newidea") { UI.newIdea = v; render(); return; }
  if (k === "cartnew") { UI.cartNew = v; return; }
  if (k === "recurl") { UI.rec.url = v; return; }
  if (k === "rectext") { UI.rec.text = v; return; }
  if (k === "recname") { UI.rec.name = v; return; }
  if (k === "catq") { UI.catQ = v; render(); return; }
  if (k === "gname") { UI.guest.name = v; const sb = app.querySelector('[data-act="guestsave"]'); if (sb) sb.disabled = !v.trim(); return; }
  if (k === "gnote") { UI.guest.note = v; return; }
  if (k === "pname") { UI.person.name = v; const sb = app.querySelector('[data-act="personsave"]'); if (sb) sb.disabled = !v.trim(); return; }
  if (k === "pnote") { UI.person.note = v; return; }
  if (k === "petname") { UI.pet.name = v; return; }
  if (k === "mascotname") { UI.mascot.name = v; return; }
  if (k === "menu") setMeta(UI.sel, { menu: v }, 700);
  else if (k === "mtime") setMeta(UI.sel, { dinner_time: v }, 400);
  else {
    const [kind, pid, wd] = k.split(":");
    if (kind === "t") setEntry(pid, UI.sel, { late_time: v }, 400);
    if (kind === "n") setEntry(pid, UI.sel, { note: v }, 700);
    if (kind === "rt") setRoutine(pid, wd, { late_time: v }, 400);
    if (kind === "rn") setRoutine(pid, wd, { note: v }, 700);
  }
  render();
});

/* ---------- Ræsing ---------- */
(async () => {
  store = await createStore();
  await reload();
  // Deilt úr öðru appi (Android: Deila → Kvöldmatur): opna uppskriftablaðið með hlekknum
  try {
    const q = new URLSearchParams(location.search), shared = cleanUrl(q.get("url") || q.get("text") || "");
    if (q.has("url") || q.has("text")) {
      history.replaceState(null, "", location.pathname);
      if (shared && D && UI.view === "main") { recOpen("", "link", { url: shared }); recFetch(); }
    }
  } catch (e) {}
})();
