// Uppskrift með hlekk: sækir uppskriftasíðu og les rétt, hráefni og skref.
// Appið er kyrrstæð síða án þjóns, og flestar síður leyfa vöfrum ekki að sækja sig beint (CORS).
// Því er fyrst reynt beint og svo í gegnum ókeypis opna milliþjóna (sjá PROXIES). Þeir fá bara hlekkinn,
// engin gögn um fjölskylduna. Ef allt bregst má alltaf líma inn texta uppskriftarinnar (parseText).
import { guessCat } from "./karfa.js";

const PROXIES = [
  u => u,
  u => "https://api.allorigins.win/raw?url=" + encodeURIComponent(u),
  u => "https://corsproxy.io/?url=" + encodeURIComponent(u)
];
const MAX_ING = 60, MAX_STEPS = 40, MAX_LEN = 400;

async function get(url, ms = 12000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(url, { signal: c.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r;
  } finally { clearTimeout(t); }
}

// Hreinsar hlekk sem fólk límir inn (oft með texta í kring, t.d. úr deilingu)
export function cleanUrl(s) {
  const m = String(s || "").match(/https?:\/\/[^\s<>"']+/i);
  if (m) return m[0].replace(/[).,]+$/, "");
  const t = String(s || "").trim();
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(t) ? "https://" + t : "";
}

// Sækir síðuna og les uppskriftina. Skilar { recipe } eða kastar villu með skýringu á íslensku.
export async function fetchRecipe(url) {
  let html = "", lastErr = null;
  for (const P of PROXIES) {
    try {
      const r = await get(P(url));
      html = await r.text();
      if (html && html.length > 200) {
        const rec = parseHTML(html, url);
        if (rec && (rec.ing.length || rec.steps.length)) return rec;
        lastErr = new Error("nodata");
        // Síðan náðist en engin uppskrift fannst: ekki þarf að reyna aðra milliþjóna
        if (/<html/i.test(html) && P !== PROXIES[0]) break;
      }
    } catch (e) { lastErr = e; }
  }
  throw new Error(lastErr && lastErr.message === "nodata"
    ? "Síðan náðist en ég fann enga uppskrift á henni."
    : "Síðan leyfði ekki að sækja uppskriftina.");
}

// Mynd uppskriftarinnar (best-effort). Skilar Blob eða null.
export async function fetchImage(url) {
  for (const P of PROXIES) {
    try { const r = await get(P(url), 10000); const b = await r.blob(); if (b.size > 500 && /^image\//.test(b.type)) return b; } catch (e) {}
  }
  return null;
}

/* ---------- Lestur á HTML (schema.org Recipe, sem flestar uppskriftasíður nota) ---------- */
const txt = v => String(v ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim().slice(0, MAX_LEN);
const isRecipe = o => o && typeof o === "object" && [].concat(o["@type"] || []).some(t => /Recipe$/i.test(String(t)));
function findRecipe(o, depth = 0) {
  if (!o || typeof o !== "object" || depth > 6) return null;
  if (Array.isArray(o)) { for (const x of o) { const r = findRecipe(x, depth + 1); if (r) return r; } return null; }
  if (isRecipe(o)) return o;
  for (const k of ["@graph", "mainEntity", "mainEntityOfPage", "itemListElement", "item"]) { const r = findRecipe(o[k], depth + 1); if (r) return r; }
  return null;
}
function stepsOf(ins) {
  const out = [];
  const walk = x => {
    if (!x) return;
    if (typeof x === "string") { x.split(/\n+/).map(txt).filter(Boolean).forEach(s => out.push(s)); return; }
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (x.itemListElement) { walk(x.itemListElement); return; }
    if (x.text || x.name) out.push(txt(x.text || x.name));
  };
  walk(ins);
  return out.map(s => s.replace(/^(\d+[.)]|skref \d+:?)\s*/i, "")).filter(s => s.length > 1);
}
const yieldOf = y => { const m = String([].concat(y || [])[0] || "").match(/\d+/); const n = m ? +m[0] : 0; return n > 0 && n <= 40 ? n : 0; };
const imageOf = im => { const x = [].concat(im || [])[0]; return typeof x === "string" ? x : x && (x.url || x.contentUrl) || ""; };

export function parseHTML(html, url) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  let r = null;
  for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try { r = findRecipe(JSON.parse(s.textContent.trim())); } catch (e) {}
    if (r) break;
  }
  let name = "", ing = [], steps = [], servings = 0, image = "";
  if (r) {
    name = txt(r.name); ing = [].concat(r.recipeIngredient || r.ingredients || []).map(txt).filter(Boolean);
    steps = stepsOf(r.recipeInstructions); servings = yieldOf(r.recipeYield); image = imageOf(r.image);
  } else { // Microdata (eldri síður)
    const q = p => [...doc.querySelectorAll(`[itemprop="${p}"]`)];
    ing = [...q("recipeIngredient"), ...q("ingredients")].map(e => txt(e.textContent)).filter(Boolean);
    steps = q("recipeInstructions").flatMap(e => { const li = e.querySelectorAll("li"); return li.length ? [...li].map(x => txt(x.textContent)) : stepsOf(e.textContent); }).filter(Boolean);
    servings = yieldOf((q("recipeYield")[0] || {}).textContent);
  }
  if (!name) name = txt((doc.querySelector('meta[property="og:title"]') || {}).content || (doc.querySelector("title") || {}).textContent || "").replace(/\s+[|–-]\s+[^|–-]*$/, "");
  if (!image) image = (doc.querySelector('meta[property="og:image"]') || {}).content || "";
  if (!ing.length && !steps.length) { // Engin merking: reyna að lesa textann á síðunni
    doc.querySelectorAll("script,style,nav,header,footer,aside,form").forEach(e => e.remove());
    const t = parseText((doc.querySelector("article,main") || doc.body || {}).innerText || (doc.querySelector("article,main") || doc.body || {}).textContent || "");
    if (t.ing.length >= 2 && t.steps.length) { ing = t.ing; steps = t.steps; servings = servings || t.servings; }
  }
  return finish({ name, ing, steps, servings, image: absUrl(image, url), src: url });
}
const absUrl = (u, base) => { try { return u ? new URL(u, base).href : ""; } catch (e) { return ""; } };

/* ---------- Lestur á texta sem er límdur inn ---------- */
const H_ING = /^(hráefni|innihald|innihaldsefni|það sem þarf|ingredients?)(?=$|[\s:.,])/i;
const H_STEP = /^(aðferð|leiðbeiningar|skref|framkvæmd|svona er farið að|instructions?|method|directions|preparation)(?=$|[\s:.,])/i;
const QTY_START = /^([-•*·–]\s*)?(\d|½|¼|¾|⅓|⅔|nokkr|smá|salt|pipar|ca\.?\s*\d)/i;
export function parseText(raw) {
  const lines = String(raw || "").replace(/\r/g, "").split("\n").map(l => l.trim()).filter(Boolean);
  let name = "", servings = 0, mode = "", ing = [], steps = [];
  const sv = String(raw).match(/(?:fyrir|serves|servings?|skammtar?)\s*:?\s*(\d{1,2})|(\d{1,2})\s*(?:manns|skammt|persons|people|servings)/i);
  if (sv) servings = +(sv[1] || sv[2]);
  const hasHeads = lines.some(l => H_ING.test(l)) || lines.some(l => H_STEP.test(l));
  lines.forEach((l, i) => {
    const clean = l.replace(/^[-•*·–]\s*/, "");
    if (H_ING.test(l) && l.length < 40) { mode = "ing"; return; }
    if (H_STEP.test(l) && l.length < 40) { mode = "step"; return; }
    if (!name && i === 0 && !QTY_START.test(l) && l.length < 80) { name = clean.replace(/[:.]$/, ""); return; }
    if (/^(fyrir|serves|servings?|skammtar?)\s*:?\s*\d+/i.test(l) && l.length < 30) return;
    if (hasHeads) {
      if (mode === "ing") ing.push(clean); else if (mode === "step") steps.push(clean.replace(/^\d+[.)]\s*/, ""));
      return;
    }
    // Engar fyrirsagnir: stuttar línur sem byrja á magni eru hráefni, lengri setningar eða númeruð skref eru skref
    if (/^\d+[.)]\s+\S/.test(l) && l.length > 25) steps.push(l.replace(/^\d+[.)]\s*/, ""));
    else if ((QTY_START.test(l) || /^[-•*·–]/.test(l)) && l.length < 70) ing.push(clean);
    else if (l.length >= 25) steps.push(clean);
    else if (steps.length) steps.push(clean); else ing.push(clean);
  });
  return finish({ name, ing, steps, servings, image: "", src: "" });
}

function finish(r) {
  r.ing = r.ing.map(s => txt(s)).filter(Boolean).slice(0, MAX_ING);
  r.steps = r.steps.map(s => txt(s)).filter(Boolean).slice(0, MAX_STEPS);
  r.name = txt(r.name).slice(0, 80);
  r.servings = r.servings || 0;
  return r;
}

/* ---------- Hráefni → innkaupalisti ---------- */
const FRAC = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125 };
// [eining í texta, eining í listanum, margfaldari]. Skeiðar og klípur fara ekki eftir fjölda (til í skápnum).
const UNITS = [
  [/^(kg|kíló|kilo)(?=$|[\s.,;:])/i, "g", 1000], [/^(g|gr|grömm|gramm|grams?)\.?(?=$|[\s.,;:])/i, "g", 1],
  [/^(l|lítr(i|ar|a)|liters?|litres?)(?=$|[\s.,;:])/i, "l", 1], [/^(dl|desilítr\w*)(?=$|[\s.,;:])/i, "l", 0.1], [/^(cl)(?=$|[\s.,;:])/i, "l", 0.01], [/^(ml|millilítr\w*)(?=$|[\s.,;:])/i, "l", 0.001],
  [/^(cups?|bollar?|bolla)(?=$|[\s.,;:])/i, "l", 0.24], [/^(oz|ounces?)(?=$|[\s.,;:])/i, "g", 28], [/^(lbs?|pounds?)(?=$|[\s.,;:])/i, "g", 454],
  [/^(msk|matsk\w*|tbsp|tablespoons?|tsk|teskeið\w*|tsp|teaspoons?|klíp\w*|pinch|dash|hnífsodd\w*)\.?(?=$|[\s.,;:])/i, "", 0],
  [/^(dós|dósir|dósum|cans?)(?=$|[\s.,;:])/i, "dós", 1], [/^(pk|pakk\w*|packs?|packages?)\.?(?=$|[\s.,;:])/i, "pk", 1], [/^(poki|pokar|poka|bags?)(?=$|[\s.,;:])/i, "poki", 1],
  [/^(krukk\w*|jars?)(?=$|[\s.,;:])/i, "krukka", 1], [/^(stk|stykki)\.?(?=$|[\s.,;:])/i, "stk", 1], [/^(rif|cloves?|geirar?|geira)(?=$|[\s.,;:])/i, "stk", 1],
  [/^(sneið\w*|slices?)(?=$|[\s.,;:])/i, "stk", 1], [/^(búnt|knippi|bunch)(?=$|[\s.,;:])/i, "stk", 1], [/^(flösk\w*|bottles?)(?=$|[\s.,;:])/i, "flaska", 1]
];
function num(s) {
  s = s.trim();
  if (FRAC[s]) return FRAC[s];
  let m = s.match(/^(\d+)\s*([½¼¾⅓⅔⅛])$/); if (m) return +m[1] + FRAC[m[2]];
  m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/); if (m) return +m[1] + m[2] / m[3];
  m = s.match(/^(\d+)\/(\d+)$/); if (m) return m[1] / m[2];
  return parseFloat(s.replace(",", "."));
}
// "2 dl rjómi, þeyttur" → { name: "Rjómi", qty: 0.2, unit: "l", pantry: false }
export function parseIngredient(line) {
  let s = String(line || "").replace(/^[-•*·–]\s*/, "").replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  s = s.replace(/^(ca\.?|um|u\.þ\.b\.?|about|approx\.?)\s+/i, "");
  let qty = 0, unit = "", mult = 1, pantry = false;
  const m = s.match(/^(\d+\s+\d+\/\d+|\d+\s*[½¼¾⅓⅔⅛]|\d+\/\d+|[½¼¾⅓⅔⅛]|\d+(?:[.,]\d+)?)(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\s*/);
  if (m) { qty = num(m[1]); s = s.slice(m[0].length); }
  for (const [re, u, k] of UNITS) {
    const um = s.match(re);
    if (um) { s = s.slice(um[0].length).trim(); if (!u) { pantry = true; unit = ""; } else { unit = u; mult = k; } break; }
  }
  s = s.replace(/^(af|of)\s+/i, "");
  let name = s.split(/,|\s+[-–]\s+|;/)[0].trim().replace(/[.:]$/, "");
  if (!name) name = String(line).trim();
  name = name.charAt(0).toUpperCase() + name.slice(1);
  if (!qty || isNaN(qty)) return { name, qty: 0, unit: "", pantry: true };
  return { name, qty: pantry ? 0 : qty * mult, unit: pantry ? "" : unit || "stk", pantry };
}
// Hráefnin sem vörur í innkaupalistann: magn á mann (deilt með skömmtum), skeiðar og annað án magns sem fast magn.
export function itemsOf(ing, servings) {
  const per = servings > 0 ? servings : 4;
  return ing.map(parseIngredient).filter(x => x.name.length > 1).map(x => x.pantry || !x.qty
    ? [x.name, 1, "", guessCat(x.name), "f"]
    : [x.name, Math.round(x.qty / per * 1000) / 1000, x.unit, guessCat(x.name)]);
}
// Tímamælir úr texta skrefs: "Bakið í 25 mínútur" → 25
export function minutesIn(step) {
  const s = String(step || "");
  let m = s.match(/(\d+)\s*(?:[-–]\s*(\d+)\s*)?(klst|klukkustund\w*|tíma|hours?|hrs?)(?=$|[\s.,;:])/i);
  if (m) return Math.min(600, (+(m[2] || m[1])) * 60);
  m = s.match(/(\d+)\s*(?:[-–]\s*(\d+)\s*)?(mín\w*|min\w*)/i);
  return m ? Math.min(600, +(m[2] || m[1])) : 0;
}
