import { createStore, uid } from "./data.js";

/* ---------- Dagsetningar og texti ---------- */
const WD = ["Sun","Mán","Þri","Mið","Fim","Fös","Lau"];
const WDFULL = ["sunnudagur","mánudagur","þriðjudagur","miðvikudagur","fimmtudagur","föstudagur","laugardagur"];
const EVE = ["Sunnudagskvöld","Mánudagskvöld","Þriðjudagskvöld","Miðvikudagskvöld","Fimmtudagskvöld","Föstudagskvöld","Laugardagskvöld"];
const MON = ["jan.","feb.","mars","apríl","maí","júní","júlí","ágúst","sept.","okt.","nóv.","des."];
const LBL = { in:"Í mat", late:"Seint", out:"Ekki", none:"Hefur ekki svarað" };
const LBLLONG = { in:"Í mat", late:"Kemur seint", out:"Ekki í mat" };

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

/* ---------- Staða ---------- */
let store = null;
let D = null;                     // gögn heimilisins
const UI = {
  view: "loading", sel: TODAY, me: "",
  wishOpen: ls.get("km-wish", "0") === "1", showAll: false, newIdea: "", delAsk: null,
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
  const r = D.routines[mid + "_" + fromKey(date).getDay()];
  return { s: "none", t: "", n: "", src: "none", hint: r && r.status ? r : null };
}
const kidIn = (kid, k) => (kid.guardians || []).some(g => isIn(eff(g, k).s));
function summary(k) {
  const r = { in: [], late: [], out: [], none: [] };
  persons().forEach(p => { const e = eff(p.id, k); r[e.s].push({ p, e }); });
  r.kids = kids().filter(c => kidIn(c, k));
  return r;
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
  const o = { household_id: D.household.id, date, menu: "", dinner_time: "", ...(D.meta[date] || {}), ...patch };
  write("m:" + date, d => { d.meta[date] = { ...o }; }, () => store.upsertMeta(o), delay);
}

/* ---------- Hleðsla ---------- */
let reloadT, unsub = null;
async function reload() {
  computeDates();
  try {
    const data = await store.load(DATES, TODAY);
    if (!data) { D = null; UI.view = "welcome"; render(); return; }
    D = data;
    for (const fn of pending.values()) fn(D);
    if (!DATES.includes(UI.sel)) UI.sel = TODAY;
    UI.me = ls.get("km-me-" + D.household.id, "");
    if (UI.view !== "main") {
      UI.view = "main";
      if (unsub) unsub();
      unsub = store.subscribe(() => { clearTimeout(reloadT); reloadT = setTimeout(reload, 250); });
    }
    render();
  } catch (e) {
    console.error(e);
    if (!D) { UI.view = "error"; UI.err = e.message || String(e); render(); }
  }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && store && UI.view === "main") reload(); });

/* ---------- Teikning ---------- */
function render() {
  const a = document.activeElement, fk = a && a.dataset ? a.dataset.k : null;
  let ss = null, se = null; try { ss = a.selectionStart; se = a.selectionEnd; } catch (e) {}
  const scroll = document.querySelector(".wscroll")?.scrollTop;

  app.innerHTML =
    UI.view === "loading" ? `<p class="loading">Hleð…</p>` :
    UI.view === "error"   ? `<div class="card"><h2>Úps</h2><p class="lede">Náði ekki sambandi við gagnagrunninn.</p><p class="err">${esc(UI.err)}</p><button class="btn" data-act="retry">Reyna aftur</button></div>` :
    UI.view === "welcome" ? welcomeHTML() :
    UI.view === "setup"   ? setupHTML() :
    mainHTML();

  if (fk) {
    const el = app.querySelector(`[data-k="${CSS.escape(fk)}"]`);
    if (el) { el.focus(); try { if (ss != null) el.setSelectionRange(ss, se); } catch (e) {} }
  }
  if (scroll) { const w = document.querySelector(".wscroll"); if (w) w.scrollTop = scroll; }
}

/* ----- Byrjunarskjár ----- */
function welcomeHTML() {
  const demo = store.mode === "local";
  return `<section class="hello">
    <img src="icons/icon-192.png" alt="" width="64" height="64" style="border-radius:18px">
    <h1>Hver er í mat <span>í kvöld?</span></h1>
    <p class="lede">Allir skrá sig með einu pikki, mamma sér hversu marga diska á að leggja á borð, og óskalistinn hjálpar við að ákveða hvað er í matinn.</p>
  </section>
  ${demo ? `<div class="banner"><b>Prufuhamur.</b> Gögnin vistast bara í þessum vafra þar til Supabase er tengt.</div>` : ""}
  <div class="card">
    <h2>Nýtt heimili</h2>
    <p class="lede">Settu inn fólkið við borðið og sætaröðina.</p>
    <button class="btn" data-act="startsetup">Stofna heimili</button>
    ${demo ? `<button class="btn ghost" data-act="demo" style="margin-left:6px">Prófa með sýnifjölskyldu</button>` : ""}
  </div>
  <div class="card">
    <h2>Ganga í heimili</h2>
    <p class="lede">Fékkstu kóða frá einhverjum í fjölskyldunni?</p>
    <div class="wadd"><input class="inp" data-k="join" value="${esc(UI.join)}" placeholder="t.d. A7K2Q9" autocapitalize="characters" maxlength="8" aria-label="Boðskóði" ${demo ? "disabled" : ""}>
    <button class="btn" data-act="join" ${demo ? "disabled" : ""}>Ganga í</button></div>
    ${UI.err ? `<p class="err">${esc(UI.err)}</p>` : ""}
  </div>`;
}

/* ----- Uppsetning heimilis ----- */
function newSetup() { return { name: "", members: [{ id: uid(), name: "", kind: "person", guardians: [] }] }; }
function setupHTML() {
  const S = UI.setup, adults = S.members.filter(m => m.kind !== "child" && m.name.trim());
  const preview = S.members.filter(m => m.name.trim()).map((m, i) => ({ ...m, initials: initialsOf(m.name), seat: i }));
  return `<div class="top"><div class="brand"><img src="icons/icon-192.png" alt=""><b>Nýtt heimili</b></div>
    <button class="iconbtn" data-act="cancelsetup" aria-label="Hætta við">✕</button></div>
  <div class="card">
    <div class="field"><label for="hname">Nafn heimilisins</label><input id="hname" class="inp" data-k="hname" value="${esc(S.name)}" placeholder="t.d. Fjölskyldan á Hlíðarvegi"></div>
  </div>
  <div class="card">
    <h2>Fólkið við borðið</h2>
    <p class="lede">Raðaðu í sætaröð, byrjaðu efst við borðið og farðu réttsælis. Börn í barnastól sitja á milli forráðamanna sinna.</p>
    ${preview.length ? tableSVG(null, preview) : ""}
    ${S.members.map((m, i) => `<div class="mrow">
      <span class="num">${i + 1}</span>
      <input class="inp" data-k="mname:${m.id}" value="${esc(m.name)}" placeholder="Nafn" aria-label="Nafn ${i + 1}">
      <div class="ctl">
        <button type="button" data-act="mup" data-id="${m.id}" aria-label="Færa upp" ${i === 0 ? "disabled" : ""}>↑</button>
        <button type="button" data-act="mdel" data-id="${m.id}" aria-label="Fjarlægja">✕</button>
      </div>
      <div class="opts">
        <button type="button" class="chip" data-act="mkid" data-id="${m.id}" aria-pressed="${m.kind === "child"}">Barnastóll</button>
        ${m.kind === "child" ? `<span>Situr hjá:</span>${adults.filter(x => x.id !== m.id).map(g =>
          `<button type="button" class="chip" data-act="mguard" data-id="${m.id}" data-g="${g.id}" aria-pressed="${m.guardians.includes(g.id)}">${esc(g.name)}</button>`).join("")}` : ""}
      </div>
    </div>`).join("")}
    <button class="btn ghost" data-act="madd" style="margin-top:10px">+ Bæta við</button>
  </div>
  ${UI.err ? `<p class="err">${esc(UI.err)}</p>` : ""}
  <button class="btn" data-act="savesetup" ${UI.busy ? "disabled" : ""}>Stofna heimilið</button>`;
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

function mainHTML() {
  const k = UI.sel, sm = summary(k), plates = sm.in.length + sm.late.length;
  const meta = D.meta[k] || {}, ppl = persons();
  const order = [...ppl].sort((x, y) => (y.id === UI.me) - (x.id === UI.me));
  const kidTxt = sm.kids.length ? " + " + sm.kids.map(c => c.name).join(" og ") : "";
  const sub = [];
  if (sm.late.length) sub.push(sm.late.map(({ p, e }) => p.name + (e.t ? " kemur kl. " + e.t : " kemur seint")).join(", ") + ".");
  if (sm.out.length) sub.push("Ekki í mat: " + sm.out.map(x => x.p.name).join(", ") + ".");
  if (!sub.length && !sm.none.length) sub.push("Allir búnir að svara. Verði ykkur að góðu!");

  return `
  <header class="top">
    <div class="brand"><img src="icons/icon-192.png" alt=""><div><b>Kvöldmatur</b><small>${esc(D.household.name)}</small></div></div>
    <div class="topr">
      <label class="me"><span class="sr" hidden>Ég er</span>
        <select data-act="me" aria-label="Ég er">
          <option value="">Ég er…</option>
          ${ppl.map(p => `<option value="${p.id}" ${p.id === UI.me ? "selected" : ""}>${esc(p.name)}</option>`).join("")}
        </select></label>
      <button class="iconbtn" data-act="settings" aria-label="Stillingar og boðskóði">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M18 8v6M15 11h6"/></svg>
      </button>
    </div>
  </header>
  ${store.mode === "local" ? `<div class="banner"><b>Prufuhamur.</b> Breytingar vistast bara í þessum vafra.</div>` : ""}
  <nav class="days" aria-label="Dagar">
    ${DATES.map((d, i) => { const l = dayLabel(d, i); return `<button class="day" type="button" data-act="day" data-date="${d}" aria-pressed="${d === k}"><b>${l.top}</b><span>${l.bot}</span></button>`; }).join("")}
  </nav>

  <section class="hero" aria-live="polite">
    <h1>${heroTitle(k)}<span class="dot">.</span></h1>
    ${tableSVG(k)}
    <p class="count"><strong>${plates}</strong> ${plural(plates)}${sm.none.length ? " staðfestir" : ""}${esc(kidTxt)}</p>
    ${sm.none.length ? `<p class="pending">${sm.none.length === ppl.length ? "Enginn hefur svarað enn" : "Bíðum eftir: " + esc(sm.none.map(x => x.p.name).join(", "))}</p>` : ""}
    <p class="sub">${esc(sub.join(" "))}</p>
  </section>

  <div class="meta">
    <div class="field"><label for="menu">Í matinn</label><input id="menu" type="text" data-k="menu" placeholder="t.d. fiskur og kartöflur" value="${esc(meta.menu)}" list="idealist" autocomplete="off">
      <datalist id="idealist">${D.ideas.map(i => `<option value="${esc(i.name)}">`).join("")}</datalist></div>
    <div class="field"><label for="mtime">Matur kl.</label><input id="mtime" type="time" step="300" data-k="mtime" value="${esc(meta.dinner_time)}"></div>
  </div>

  <ul class="people">
    ${order.map(p => {
      const e = eff(p.id, k), h = e.hint;
      const hintTxt = h ? " Venjulega: " + LBLLONG[h.status] + (h.status === "late" && h.late_time ? " kl. " + h.late_time : "") + (h.note ? ", " + h.note : "") + "." : "";
      const src = e.src === "day" ? `Skráð. <button type="button" data-act="reset" data-p="${p.id}">Taka til baka</button>`
        : `<span class="waiting">Hefur ekki svarað.</span>${esc(hintTxt)}`;
      return `<li class="person ${p.id === UI.me ? "mine" : ""}">
        <div class="prow">
          <div class="pname">${p.id === UI.me ? `<span class="youtag">Þú</span>` : ""}${esc(p.name)}<small>${src}</small></div>
          ${segHTML("st", `data-p="${p.id}"`, e.s)}
        </div>
        ${(e.s !== "none" && (e.s !== "in" || e.n)) ? `<div class="extra">
          ${e.s === "late" ? `<input type="time" step="300" aria-label="Kemur kl." data-k="t:${p.id}" value="${esc(e.t)}">` : ""}
          <input type="text" aria-label="Athugasemd" placeholder="${e.s === "late" ? "t.d. æfing til 18:30" : "Athugasemd"}" data-k="n:${p.id}" value="${esc(e.n)}">
        </div>` : ""}
      </li>`;
    }).join("")}
  </ul>

  <div class="actions">
    <button class="btn" type="button" data-act="copy">Afrita skilaboð fyrir hópinn</button>
    ${UI.copyMsg ? `<span class="copied">${esc(UI.copyMsg)}</span>` : ""}
  </div>
  ${UI.fallback ? `<textarea class="fallback" readonly aria-label="Skilaboð til að afrita">${esc(UI.fallback)}</textarea>` : ""}

  ${wishHTML(k)}

  <section>
    <h2>Föst vika</h2>
    <p class="lede">Hvernig er vikan venjulega, t.d. æfingar? Þetta skráir engan sjálfkrafa, en birtist sem áminning og fyllir inn tíma og athugasemd þegar maður staðfestir.</p>
    ${order.map(p => {
      const wds = [1, 2, 3, 4, 5, 6, 0];
      const rr = w => D.routines[p.id + "_" + w];
      return `<details class="rt" data-p="${p.id}" ${UI.open.has(p.id) ? "open" : ""}>
        <summary><span>${esc(p.name)}</span><span class="dots" aria-hidden="true">${wds.map(w => `<i class="${rr(w)?.status || "none"}"></i>`).join("")}</span></summary>
        <div class="rtbody">
          ${wds.map(w => { const r = rr(w) || {}; const s = r.status || "";
            return `<div class="rtrow">
              <span class="wd">${WD[w]}</span>
              ${segHTML("rst", `data-p="${p.id}" data-wd="${w}"`, s)}
              ${s && (s !== "in" || r.note) ? `<div class="rtx">
                ${s === "late" ? `<input type="time" step="300" aria-label="Kemur kl." data-k="rt:${p.id}:${w}" value="${esc(r.late_time)}">` : ""}
                <input type="text" placeholder="t.d. handbolti" aria-label="Athugasemd" data-k="rn:${p.id}:${w}" value="${esc(r.note)}">
              </div>` : ""}
            </div>`; }).join("")}
        </div>
      </details>`;
    }).join("")}
  </section>
  ${UI.settings ? settingsHTML() : ""}`;
}

function segHTML(act, attrs, s) {
  return `<div class="seg" role="group">` + ["in", "late", "out"].map(v =>
    `<button type="button" data-act="${act}" ${attrs} data-s="${v}" aria-pressed="${s === v}">${LBL[v]}</button>`).join("") + `</div>`;
}

function settingsHTML() {
  return `<div class="sheet" data-act="closesettings"><div class="card" data-stop>
    <h2>Bjóða fjölskyldunni</h2>
    ${store.mode === "local"
      ? `<p class="lede">Í prufuham er ekki hægt að bjóða öðrum. Tengdu Supabase (sjá README) og þá færðu boðskóða hér.</p>`
      : `<p class="lede">Sendu þennan kóða og hlekkinn á appið. Fólk velur „Ganga í heimili“ og slær hann inn.</p>
         <div class="code">${esc(D.household.invite_code)}</div>
         <button class="btn" data-act="copycode">Afrita boð</button>`}
    <h2 style="margin-top:22px">Á þessu tæki</h2>
    <p class="lede">Ef þú ferð út af heimilinu þarftu boðskóðann til að komast aftur inn.</p>
    <button class="btn ghost" data-act="leave">${UI.leaveAsk ? "Ýttu aftur til að staðfesta" : "Fara út af heimilinu"}</button>
    <button class="btn ghost" data-act="closesettings" style="margin-left:6px">Loka</button>
  </div></div>`;
}

/* ----- Hringborðið ----- */
let prevSeats = { day: null, st: {} };
function tableSVG(k, previewMembers) {
  const preview = !!previewMembers;
  const ppl = preview ? previewMembers.filter(m => m.kind !== "child") : persons();
  const kidList = preview ? previewMembers.filter(m => m.kind === "child") : kids();
  const n = Math.max(ppl.length, 1);
  const C = 180, RC = 134, RP = 68, RN = 164, step = 2 * Math.PI / n;
  const ang = i => -Math.PI / 2 + i * step;
  const pt = (a, r) => [C + r * Math.cos(a), C + r * Math.sin(a)];
  const status = id => preview ? "in" : eff(id, k).s;
  const fresh = preview || prevSeats.day !== k, st = {};
  let dishes = "", seats = "";

  ppl.forEach((p, i) => {
    const s = status(p.id), a = ang(i); st[p.id] = s;
    const pop = !fresh && isIn(s) && !isIn(prevSeats.st[p.id]) ? "pop" : "";
    const [cx, cy] = pt(a, RC), [px, py] = pt(a, RP), [nx, ny] = pt(a, RN);
    const anchor = Math.cos(a) > 0.3 ? "start" : Math.cos(a) < -0.3 ? "end" : "middle";
    if (isIn(s)) dishes += `<g class="${pop}"><circle class="dish ${s}" cx="${px}" cy="${py}" r="18"/><circle class="dish-in" cx="${px}" cy="${py}" r="11"/></g>`;
    seats += `<g class="seat ${s}"><title>${esc(p.name)}: ${LBL[s]}</title><g class="${pop}"><circle class="ch" cx="${cx}" cy="${cy}" r="23"/><text class="ini" x="${cx}" y="${cy}">${s === "none" ? "?" : esc(p.initials)}</text></g><text class="nm" x="${nx}" y="${ny}" style="text-anchor:${anchor}">${esc(p.name)}</text></g>`;
  });

  kidList.forEach(c => {
    const idx = (c.guardians || []).map(g => ppl.findIndex(p => p.id === g)).filter(i => i >= 0).sort((x, y) => x - y);
    if (!idx.length) return;
    let pos = idx[0] + 0.5;
    if (idx.length > 1) {
      const [x, y] = [idx[0], idx[idx.length - 1]];
      pos = (y - x === 1) ? x + 0.5 : (x === 0 && y === n - 1) ? n - 0.5 : x + 0.5;
    }
    const on = preview || kidIn(c, k); st["kid:" + c.id] = on ? "in" : "out";
    if (!on) return;
    const pop = !fresh && prevSeats.st["kid:" + c.id] !== "in" ? "pop" : "";
    const a = ang(pos), [cx, cy] = pt(a, RC + 4), [px, py] = pt(a, RP + 14);
    dishes += `<g class="${pop}"><circle class="dish" cx="${px}" cy="${py}" r="10"/></g>`;
    seats += `<g class="seat kid"><title>${esc(c.name)}</title><g class="${pop}"><circle class="ch" cx="${cx}" cy="${cy}" r="14"/><text class="ini" x="${cx}" y="${cy}">${esc(c.initials)}</text></g></g>`;
  });

  if (!preview) prevSeats = { day: k, st };
  const label = preview ? "Sýnishorn af borðinu" :
    "Borðið: " + ([...ppl.filter(p => isIn(status(p.id))).map(p => p.name), ...kidList.filter(c => kidIn(c, k)).map(c => c.name)].join(", ") || "enginn sestur enn");
  return `<svg class="table" viewBox="-40 0 440 360" role="img" aria-label="${esc(label)}">
    <circle class="tbl" cx="${C}" cy="${C}" r="100"/><circle class="tbl-in" cx="${C}" cy="${C}" r="86"/>
    ${dishes}${seats}</svg>`;
}

/* ----- Óskalisti ----- */
const wantsOf = id => D.wishes.filter(w => w.idea_id === id && w.active && w.date === TODAY).map(w => w.member_id);
function wishHTML(k) {
  const all = D.ideas.map(i => ({ ...i, w: wantsOf(i.id) }));
  all.sort((a, b) => b.w.length - a.w.length || (a.last_cooked || "").localeCompare(b.last_cooked || "") || a.name.localeCompare(b.name, "is"));
  const wishes = all.reduce((n, i) => n + i.w.length, 0);
  const top = all.filter(i => i.w.length).slice(0, 2).map(i => i.name);
  const sumTxt = !all.length ? "Engar hugmyndir enn" : wishes
    ? `${wishes} ${wishes === 1 ? "ósk" : "óskir"} í dag. Vinsælast: ${top.join(", ")}`
    : `Engar óskir í dag enn. ${all.length} ${all.length % 10 === 1 && all.length % 100 !== 11 ? "hugmynd" : "hugmyndir"} geymdar`;
  const head = `<button class="whead" type="button" data-act="wishtoggle" aria-expanded="${UI.wishOpen}">
      <div><h2>Óskalisti ♡</h2><div class="wsum">${esc(sumTxt)}</div></div>
      <span class="chev" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
    </button>`;
  if (!UI.wishOpen) return `<section class="wish">${head}</section>`;

  const q = UI.newIdea.trim(), qs = slug(q);
  let show, extra = "";
  if (q) {
    show = all.filter(i => i.slug.includes(qs) || i.name.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
    if (!show.length) extra = `<p class="lede" style="margin:4px 0 0">Ekkert fannst. Ýttu á <b>Bæta við</b> til að setja „${esc(q)}“ á listann.</p>`;
  } else show = UI.showAll ? all : all.slice(0, 5);
  const exact = q && all.some(i => i.slug === qs);
  const item = i => {
    const mine = UI.me && i.w.includes(UI.me);
    return `<li class="witem ${i.w.length ? "" : "cold"}">
      <div class="wmain"><div class="wname">${esc(i.name)}</div>
        <div class="wmeta">${i.w.map(pid => { const p = memberById(pid); return p ? `<span class="who" title="${esc(p.name)}">${esc(p.initials)}</span>` : ""; }).join("")}
        ${i.last_cooked ? `<span>Síðast ${fmtDate(i.last_cooked)}</span>` : ""}</div></div>
      <button class="heart" type="button" data-act="want" data-id="${i.id}" aria-pressed="${!!mine}" aria-label="Óska mér ${esc(i.name)}">${mine ? "♥" : "♡"} ${i.w.length || ""}</button>
      <button class="cook" type="button" data-act="cook" data-id="${i.id}">Elda</button>
      ${UI.showAll && !q ? `<button class="xdel" type="button" data-act="del" data-id="${i.id}" aria-label="Eyða ${esc(i.name)}">${UI.delAsk === i.id ? "Eyða?" : "✕"}</button>` : ""}
    </li>`;
  };
  return `<section class="wish open">${head}<div class="wbody">
    <p class="lede">Skrifaðu rétt til að leita eða bæta við. Hjörtun núllast á miðnætti, og <b>Elda</b> setur réttinn í „Í matinn“ fyrir ${DATES.indexOf(k) === 0 ? "kvöldið" : fmtDate(k)}.</p>
    <div class="wadd"><input type="text" id="newidea" data-k="newidea" value="${esc(UI.newIdea)}" placeholder="Leita eða bæta við" maxlength="80" aria-label="Leita eða bæta við hugmynd" autocomplete="off">${exact ? "" : `<button class="btn" type="button" data-act="addidea">Bæta við</button>`}</div>
    ${!UI.me ? `<p class="lede" style="color:var(--orange)">Veldu hver þú ert efst til að geta óskað þér.</p>` : ""}
    <div class="${UI.showAll && !q ? "wscroll" : ""}"><ul class="wlist">${show.map(item).join("")}</ul></div>
    ${extra}${!all.length && !q ? `<p class="lede">Engar hugmyndir enn. Vertu fyrst/ur!</p>` : ""}
    ${!q && (all.length > show.length || UI.showAll) ? `<button class="more" type="button" data-act="showall">${UI.showAll ? "Sýna bara vinsælustu" : "Sýna allar (" + all.length + ")"}</button>` : ""}
  </div></section>`;
}
function toggleWish(id, forceOn) {
  if (!UI.me) { toast("Veldu fyrst hver þú ert efst á síðunni."); return; }
  const cur = wantsOf(id).includes(UI.me), on = forceOn ? true : !cur;
  if (forceOn && cur) return;
  const w = { household_id: D.household.id, idea_id: id, member_id: UI.me, date: TODAY, active: on };
  write("w:" + id + UI.me, d => {
    d.wishes = d.wishes.filter(x => !(x.idea_id === id && x.member_id === UI.me && x.date === TODAY)); d.wishes.push({ ...w });
  }, () => store.upsertWish(w));
}
async function addIdea() {
  const name = UI.newIdea.trim(); if (!name) return;
  UI.newIdea = "";
  const s = slug(name), ex = D.ideas.find(i => i.slug === s);
  if (ex) { toggleWish(ex.id, true); render(); return; }
  const idea = { id: uid(), household_id: D.household.id, name: name.charAt(0).toUpperCase() + name.slice(1), slug: s };
  D.ideas.push({ ...idea, last_cooked: null, archived: false });
  pending.set("i:" + idea.id, d => { if (!d.ideas.some(i => i.id === idea.id || i.slug === s)) d.ideas.push({ ...idea, last_cooked: null, archived: false }); });
  try { await store.insertIdea(idea); } catch (e) { toast("Tókst ekki að vista hugmyndina."); }
  pending.delete("i:" + idea.id);
  const real = D.ideas.find(i => i.slug === s);
  if (real && UI.me) toggleWish(real.id, true);
  render();
}

/* ----- Skilaboð í hópspjall ----- */
function buildMessage(k) {
  const d = fromKey(k), sm = summary(k), meta = D.meta[k] || {};
  const lines = [`🍽️ Kvöldmatur, ${WDFULL[d.getDay()]} ${fmtDate(k)}`];
  if (meta.menu || meta.dinner_time) lines.push(`Í matinn: ${meta.menu || "óákveðið"}${meta.dinner_time ? ", kl. " + meta.dinner_time : ""}`);
  lines.push(`Í mat (${sm.in.length + sm.late.length}): ${[...sm.in, ...sm.late].map(x => x.p.name).join(", ") || "enginn enn"}${sm.kids.length ? " + " + sm.kids.map(c => c.name).join(", ") : ""}`);
  if (sm.late.length) lines.push(`Kemur seint: ${sm.late.map(({ p, e }) => p.name + (e.t ? " (" + e.t + ")" : "") + (e.n ? " – " + e.n : "")).join(", ")}`);
  if (sm.out.length) lines.push(`Ekki í mat: ${sm.out.map(x => x.p.name).join(", ")}`);
  if (sm.none.length) lines.push(`Hafa ekki svarað: ${sm.none.map(x => x.p.name).join(", ")} – endilega skráið ykkur!`);
  lines.push(location.href.startsWith("http") ? "Skrá sig: " + location.origin + location.pathname : "Skráið ykkur í Kvöldmatur-appinu.");
  return lines.join("\n");
}

/* ---------- Sýnifjölskylda (prufuhamur) ---------- */
async function seedDemo() {
  const names = ["Mamma", "Eyjó", "Bryndís", "Sindri", "Jökull", "Eva", "Björn Skúli"];
  const ms = names.map((n, i) => ({ id: uid(), name: n, initials: initialsOf(n), seat: i, kind: "person", guardians: [] }));
  ms.push({ id: uid(), name: "Bjartey", initials: "Bj", seat: 99, kind: "child", guardians: [ms[2].id, ms[3].id] });
  await store.createHousehold("Fjölskyldan", ms);
  ["Tacos", "Lasagna", "Plokkfiskur", "Kjötsúpa", "Pizza"].forEach(n => store.insertIdea({ id: uid(), household_id: store.householdId(), name: n, slug: slug(n) }));
  await reload();
}

/* ---------- Atburðir ---------- */
app.addEventListener("click", async ev => {
  const b = ev.target.closest("[data-act]"); if (!b || b.disabled) return;
  if (b.classList.contains("sheet") && ev.target.closest("[data-stop]")) return;
  if (b.tagName === "SELECT") return;
  const act = b.dataset.act, id = b.dataset.id;

  switch (act) {
    case "retry": UI.view = "loading"; render(); reload(); return;
    case "demo": await seedDemo(); return;
    case "startsetup": UI.setup = newSetup(); UI.err = ""; UI.view = "setup"; render(); return;
    case "cancelsetup": UI.view = "welcome"; UI.err = ""; render(); return;
    case "join": {
      const code = UI.join.trim(); if (!code) return;
      UI.err = ""; try { await store.joinHousehold(code); UI.join = ""; await reload(); }
      catch (e) { UI.err = e.message || "Kóðinn fannst ekki."; render(); }
      return;
    }
    case "madd": UI.setup.members.push({ id: uid(), name: "", kind: "person", guardians: [] }); render();
      setTimeout(() => app.querySelector(`[data-k="mname:${UI.setup.members.at(-1).id}"]`)?.focus(), 0); return;
    case "mdel": UI.setup.members = UI.setup.members.filter(m => m.id !== id);
      UI.setup.members.forEach(m => m.guardians = m.guardians.filter(g => g !== id));
      if (!UI.setup.members.length) UI.setup.members.push({ id: uid(), name: "", kind: "person", guardians: [] });
      render(); return;
    case "mup": { const a = UI.setup.members, i = a.findIndex(m => m.id === id); if (i > 0) [a[i - 1], a[i]] = [a[i], a[i - 1]]; render(); return; }
    case "mkid": { const m = UI.setup.members.find(x => x.id === id); m.kind = m.kind === "child" ? "person" : "child"; m.guardians = []; render(); return; }
    case "mguard": { const m = UI.setup.members.find(x => x.id === id), g = b.dataset.g;
      m.guardians = m.guardians.includes(g) ? m.guardians.filter(x => x !== g) : [...m.guardians, g]; render(); return; }
    case "savesetup": {
      const S = UI.setup, ms = S.members.filter(m => m.name.trim());
      if (!S.name.trim()) { UI.err = "Gefðu heimilinu nafn."; render(); return; }
      if (!ms.filter(m => m.kind !== "child").length) { UI.err = "Settu inn a.m.k. eina manneskju."; render(); return; }
      if (ms.some(m => m.kind === "child" && !m.guardians.length)) { UI.err = "Veldu hjá hverjum barnið situr."; render(); return; }
      UI.busy = true; UI.err = ""; render();
      try {
        await store.createHousehold(S.name.trim(), ms.map((m, i) => ({ id: m.id, name: m.name.trim(), initials: initialsOf(m.name), seat: i, kind: m.kind, guardians: m.guardians })));
        UI.busy = false; UI.setup = null; await reload();
        if (store.mode !== "local") UI.settings = true, render();
      } catch (e) { UI.busy = false; UI.err = e.message || "Tókst ekki að stofna heimilið."; render(); }
      return;
    }
    case "settings": UI.settings = true; render(); return;
    case "closesettings": UI.settings = false; UI.leaveAsk = false; render(); return;
    case "copycode": {
      const txt = `Komdu í Kvöldmatur-heimilið okkar! Opnaðu ${location.origin + location.pathname}, veldu „Ganga í heimili“ og sláðu inn kóðann ${D.household.invite_code}`;
      try { await navigator.clipboard.writeText(txt); toast("Boðið afritað"); } catch (e) { toast(D.household.invite_code); }
      return;
    }
    case "leave":
      if (!UI.leaveAsk) { UI.leaveAsk = true; render(); return; }
      UI.leaveAsk = false;
      if (unsub) unsub(); unsub = null; store.leave(); D = null; UI.settings = false; UI.view = "welcome"; render(); return;
    case "day": UI.sel = b.dataset.date; UI.copyMsg = ""; UI.fallback = ""; render(); return;
    case "st": {
      const p = b.dataset.p, s = b.dataset.s, cur = eff(p, UI.sel), h = cur.hint;
      let t = s === "late" ? cur.t : "", n = cur.n;
      if (cur.src !== "day" && h && h.status === s) { t = s === "late" ? (h.late_time || "") : ""; n = h.note || ""; }
      setEntry(p, UI.sel, { status: s, late_time: t, note: n }); render(); return;
    }
    case "reset": setEntry(b.dataset.p, UI.sel, { status: null, late_time: "", note: "" }); render(); return;
    case "rst": setRoutine(b.dataset.p, b.dataset.wd, { status: b.dataset.s }); render(); return;
    case "wishtoggle": UI.wishOpen = !UI.wishOpen; ls.set("km-wish", UI.wishOpen ? "1" : "0"); render(); return;
    case "showall": UI.showAll = !UI.showAll; UI.delAsk = null; render(); return;
    case "addidea": addIdea(); return;
    case "want": toggleWish(id); render(); return;
    case "cook": {
      const i = D.ideas.find(x => x.id === id); if (!i) return;
      setMeta(UI.sel, { menu: i.name });
      write("c:" + id, d => {
        const x = d.ideas.find(y => y.id === id); if (x) x.last_cooked = UI.sel;
        d.wishes.forEach(w => { if (w.idea_id === id && w.date === TODAY) w.active = false; });
      }, async () => { await store.updateIdea(id, { last_cooked: UI.sel }); await store.clearWishes(id, TODAY); });
      toast(i.name + " er í matinn 🎉"); render(); return;
    }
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
  if (t.dataset.act === "me") { UI.me = t.value; ls.set("km-me-" + D.household.id, UI.me); render(); }
});
app.addEventListener("toggle", ev => {
  const d = ev.target; if (!d.matches || !d.matches("details.rt")) return;
  d.open ? UI.open.add(d.dataset.p) : UI.open.delete(d.dataset.p);
}, true);
app.addEventListener("keydown", ev => {
  if (ev.key !== "Enter") return;
  if (ev.target.id === "newidea") { ev.preventDefault(); addIdea(); }
  if (ev.target.dataset.k === "join") { ev.preventDefault(); app.querySelector('[data-act="join"]')?.click(); }
});
app.addEventListener("input", ev => {
  const t = ev.target, k = t.dataset.k; if (!k) return;
  const v = t.value;
  if (k === "join") { UI.join = v; return; }
  if (k === "hname") { UI.setup.name = v; return; }
  if (k.startsWith("mname:")) { UI.setup.members.find(m => m.id === k.slice(6)).name = v; render(); return; }
  if (k === "newidea") { UI.newIdea = v; render(); return; }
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
})();
