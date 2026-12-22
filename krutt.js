// Krúttið á forsíðunni: hvað það segir, hverju það klæðist og hvenær það er svangt eða sefur.
// Gildir jafnt um gæludýr fjölskyldunnar og lukkukarakterinn.
// Reglan: krúttið er aldrei leitt og skammar aldrei neinn, líka ekki þá sem koma ekki í mat.
import { breedOf } from "./pets.js";
import { foodAt } from "./food.js";

/* ---------- Hvar situr hatturinn? ---------- */
// h = [x, y, stærð] þar sem hattbarðið liggur, e = [x miðja, y, bil milli augna],
// n = [x, y, hálf breidd] hálsinn, m = [x, y] munnurinn, b = hvar peysan endar
const SPOT = {
  cat:     { h: [50, 27, 1],     e: [50, 43, 22], n: [50, 66, 19], m: [50, 55], b: 87 },
  dog:     { h: [50, 26, 1],     e: [50, 42, 20], n: [50, 67, 19], m: [50, 58], b: 87 },
  rabbit:  { h: [50, 33, .9],    e: [50, 47, 20], n: [50, 69, 18], m: [50, 58], b: 88 },
  hamster: { h: [50, 42, .95],   e: [50, 55, 20], n: [50, 74, 27], m: [50, 65], b: 92 },
  guinea:  { h: [50, 42, .95],   e: [50, 54, 22], n: [50, 74, 30], m: [50, 65], b: 89 },
  mouse:   { h: [50, 36, .85],   e: [50, 48, 18], n: [50, 68, 17], m: [50, 60], b: 91 },
  bird:    { h: [53, 33, .95],   e: [54, 50, 20], n: [52, 71, 25], m: [55, 63], b: 87 },
  fish:    { h: [55, 38, .58],   e: [61, 48, 11], n: [44, 66, 12], m: [69, 57], b: 0 },
  turtle:  { h: [76, 46, .68],   e: [77, 55, 10], n: [75, 72, 10], m: [78, 64], b: 0 },
  horse:   { h: [50, 28, .95],   e: [50, 42, 20], n: [50, 68, 16], m: [50, 63], b: 90 },
  cloud:   { h: [51, 31, 1],     e: [51, 56, 20], n: [50, 76, 25], m: [51, 64], b: 90 },
  dragon:  { h: [50, 37, .95],   e: [50, 52, 20], n: [50, 71, 24], m: [50, 60], b: 90 },
  dumpling:{ h: [50, 38, .95],   e: [50, 64, 24], n: [50, 81, 32], m: [50, 72], b: 92 },
  plush:   { h: [50, 27, 1],     e: [50, 46, 20], n: [50, 67, 19], m: [50, 56], b: 90 },
  ghost:   { h: [50, 24, 1],     e: [50, 48, 20], n: [50, 68, 25], m: [50, 56], b: 88 },
  sock:    { h: [47, 15, .95],   e: [46, 48, 16], n: [47, 72, 16], m: [46, 61], b: 92 },
  monster: { h: [50, 34, 1],     e: [50, 54, 22], n: [50, 74, 26], m: [50, 62], b: 92 },
  star:    { h: [50, 28, .75],   e: [50, 50, 18], n: [50, 67, 17], m: [50, 58], b: 84 },
  slime:   { h: [50, 28, .85],   e: [51, 62, 20], n: [50, 80, 31], m: [51, 70], b: 93 },
  mushroom:{ h: [50, 20, 1.05],  e: [50, 68, 14], n: [50, 81, 14], m: [50, 75], b: 90 },
  toast:   { h: [50, 20, 1.1],   e: [50, 58, 22], n: [50, 77, 26], m: [50, 66], b: 92 },
  pot:     { h: [50, 28, 1],     e: [50, 60, 20], n: [50, 77, 28], m: [50, 68], b: 90 }
};
export function spotOf(p) {
  if (p.kind === "mascot") return SPOT[p.type] || SPOT.cloud;
  return SPOT[breedOf(p)] || SPOT[p.kind] || SPOT.dog;
}

/* ---------- Föt og hattar ---------- */
const K = "#10231B", S = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
// Hattar: (0,0) er miðjan á barðinu, breiddin um 34. Gleraugu: (0,0) mitt á milli augnanna, bilið 20.
// Háls: (0,0) er miðjan á hálsinum, hálf breidd 20.
const HAT = {
  chef: `<g fill="#FFFDF8" ${S}><path d="M-13 1V-9C-23-11-21-24-11-22-8-31 8-31 11-22 21-24 23-11 13-9V1Q0 5-13 1Z"/><path d="M-13-4Q0 0 13-4M-5-9V-14M5-9V-14" fill="none"/></g>`,
  party: `<g ${S}><path d="M-12 2L1-29 13 2Q0 6-12 2Z" fill="#A9DBFF"/><path d="M-8.7-6Q1-2 9.6-6L7-12Q0-9-6-12ZM-3.5-18Q1-16 5-18L1-28Z" fill="#FF8FAB"/><circle cx="1" cy="-30" r="4.5" fill="#FFD24A"/></g>`,
  beanie: `<g ${S}><path d="M-16 0C-17-24 17-24 16 0Z" fill="#0E8F62"/><path d="M-13-9L-8-14-3-9 2-14 7-9 12-14" fill="none" stroke="#FFF7EA" stroke-width="2.4"/><path d="M-18-3Q0-8 18-3V4Q0 0-18 4Z" fill="#FFF7EA"/><path d="M-9-4.5V1.5M0-5.5V.5M9-4.5V1.5" fill="none" stroke-width="1.2"/><circle cx="0" cy="-21" r="6" fill="#F2553D"/></g>`,
  tophat: `<g ${S}><path d="M-12-1L-14-26Q0-30 14-26L12-1Z" fill="#33433B"/><path d="M-12.4-8Q0-4 12.4-8L12-1H-12Z" fill="#F2553D"/><path d="M-21-1Q0 6 21-1 20 5 0 6-20 5-21-1Z" fill="#33433B"/></g>`,
  flowers: `<g ${S} stroke-width="1.3"><path d="M-18 2Q0-9 18 2" fill="none" stroke="#0E8F62" stroke-width="4"/>${[[-16, 0, "#FF8FAB"], [-8, -4, "#FFD24A"], [0, -6, "#FFFDF8"], [8, -4, "#FF8FAB"], [16, 0, "#A9DBFF"]].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(r => `<circle cx="0" cy="-3.4" r="2.7" transform="rotate(${r})" fill="${c}"/>`).join("")}<circle r="2" fill="${c === "#FFD24A" ? "#F2553D" : "#FFD24A"}"/></g>`).join("")}</g>`,
  pirate: `<g ${S}><path d="M-24-1C-18-6-15-24 0-24S18-6 24-1C14 6-14 6-24-1Z" fill="#33433B"/><path d="M-20-2C-10-8 10-8 20-2" fill="none" stroke="#FFD24A" stroke-width="2"/><circle cx="0" cy="-14" r="4.6" fill="#FFFDF8" stroke-width="1.2"/><g fill="${K}" stroke="none"><circle cx="-1.7" cy="-14.5" r="1.1"/><circle cx="1.7" cy="-14.5" r="1.1"/></g></g>`,
  viking: `<g ${S}><path d="M-15-6C-26-6-28-18-25-25-22-17-18-14-13-14ZM15-6C26-6 28-18 25-25 22-17 18-14 13-14Z" fill="#FFF1C9"/><path d="M-17 0C-17-24 17-24 17 0Z" fill="#B9C6CF"/><path d="M-3-18H3V0H-3Z" fill="#8FA1AD"/><path d="M-19-3Q0-8 19-3V3Q0-2-19 3Z" fill="#E0A21E"/><g fill="${K}" stroke="none"><circle cx="-11" cy="-1.5" r="1.2"/><circle cx="0" cy="-3" r="1.2"/><circle cx="11" cy="-1.5" r="1.2"/></g></g>`,
  crown: `<g ${S}><path d="M-15 1L-17-17-8-9 0-22 8-9 17-17 15 1Q0 5-15 1Z" fill="#FFD24A"/><path d="M-15.5-4Q0 0 15.5-4" fill="none" stroke="#E0A21E" stroke-width="2"/><circle cx="0" cy="-8" r="3" fill="#F2553D"/><circle cx="-17" cy="-18" r="2" fill="#FFFDF8"/><circle cx="0" cy="-23" r="2.3" fill="#FFFDF8"/><circle cx="17" cy="-18" r="2" fill="#FFFDF8"/></g>`,
  santa: `<g ${S}><path d="M-16-1C-14-22 2-30 15-22 23-18 26-10 25-5 21-11 17-13 13-12L16-1Z" fill="#F2553D"/><path d="M-17-4Q0-9 17-4 21 1 17 4 0 0-17 4-21 1-17-4Z" fill="#FFFDF8"/><circle cx="25" cy="-3" r="5" fill="#FFFDF8"/></g>`,
  bunny: `<g ${S}><path d="M-7-2C-18-14-15-34-9-34S-2-14-2-3ZM7-2C18-14 17-32 11-34S2-14 2-3Z" fill="#FFFDF8"/><path d="M-7-7C-12-15-11-28-9-28S-5-14-5-7ZM7-7C12-15 13-26 10.5-28S5-14 5-7Z" fill="#FFB4C6" stroke="none"/><path d="M-17 2Q0-8 17 2" fill="none" stroke="#FFB4C6" stroke-width="3.4"/></g>`,
  witch: `<g ${S}><path d="M-12 0C-8-14-4-24 6-33 5-28 8-27 13-26 8-24 10-12 12 0Z" fill="#6B5B95"/><path d="M-11.5-6Q0-2 11-6L12 0H-12Z" fill="#FF9A3D"/><path d="M-23 0Q0 8 23 0 20-5 12-3 0 1-12-3-20-5-23 0Z" fill="#6B5B95"/></g>`,
  night: `<g ${S}><path d="M-16-1C-15-20 4-28 17-17 25-11 27 2 25 9 21 0 18-5 13-7L16-1Z" fill="#A9DBFF"/><g fill="#FFFDF8" stroke="none"><circle cx="-6" cy="-10" r="1.7"/><circle cx="3" cy="-15" r="1.7"/><circle cx="12" cy="-13" r="1.7"/><circle cx="3" cy="-7" r="1.5"/></g><path d="M-17-4Q0-8 17-4 20 0 17 3 0 0-17 3-20 0-17-4Z" fill="#FFFDF8"/><circle cx="25" cy="11" r="4" fill="#FFD24A"/></g>`,
  sushi: `<g ${S}><path d="M-19-1Q0-10 19-1V4Q0-4-19 4Z" fill="#FFFDF8"/><circle cx="0" cy="-2.5" r="2.6" fill="#F2553D" stroke="none"/><path d="M18-1L27-6 25 1ZM18 3L27 4 22 9Z" fill="#FFFDF8"/></g>`
};
const FACE = {
  shades: `<g ${S}><path d="M-19-5H19" fill="none" stroke-width="2.6"/><path d="M-18-5H-3C-2 5-6 8-10.5 8S-19 5-18-5ZM18-5H3C2 5 6 8 10.5 8S19 5 18-5Z" fill="#22332B"/><path d="M-14-2L-11 4M7-2L10 4" stroke="#fff" stroke-opacity=".6" fill="none"/></g>`
};
const NECK = {
  bow: `<g ${S}><path d="M0 0C-6-9-14-8-15-6V7C-14 9-6 8 0 1 6 8 14 9 15 7V-6C14-8 6-9 0 0Z" fill="#F2553D"/><rect x="-3.5" y="-3.5" width="7" height="8" rx="3" fill="#FF8FAB"/></g>`,
  scarf: `<g ${S}><path d="M7 3L10 21 18 19 14 2Z" fill="#5AB4EE"/><path d="M-20-4Q0 5 20-4 22 1 19 5 0 13-19 5-22 1-20-4Z" fill="#A9DBFF"/><path d="M-12-1V7M-4 1V9M4 1V9M12-1V7" stroke="#FFFDF8" stroke-width="2.4" fill="none"/></g>`,
  medal: `<g ${S}><path d="M-14-6L-2 6M14-6L2 6" stroke="#F2553D" stroke-width="4" fill="none"/><circle cx="0" cy="10" r="7.5" fill="#FFD24A"/><path d="M0 5.5l1.4 2.9 3.1.4-2.3 2.2.6 3.1L0 12.6l-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="#FFFDF8" stroke-width="1"/></g>`,
  cape: `<g ${S}><path d="M-19-4Q0 4 19-4 20 0 17 2 0 8-17 2-20 0-19-4Z" fill="#F2553D"/><circle cx="0" cy="3" r="4.5" fill="#FFD24A"/></g>`
};
const NECK_BACK = { cape: `<path d="M-17-4C-30 8-36 20-35 27-26 24-20 28-12 27H12C20 28 26 24 35 27 36 20 30 8 17-4Z" fill="#F2553D" ${S}/>` };
const FLAG = `<g ${S}><path d="M0 0V-34" stroke-width="2.6"/><path d="M1-34H27V-16H1Z" fill="#2E66B8"/><path d="M9.5-34V-16M1-25H27" stroke="#FFFDF8" stroke-width="5.2" stroke-linecap="butt"/><path d="M9.5-34V-16M1-25H27" stroke="#E0353B" stroke-width="2.6" stroke-linecap="butt"/><path d="M1-34H27V-16H1Z" fill="none"/></g>`;

// Fataskápurinn. n = hversu mörg kvöld saman opna hlutinn.
export const WEAR = [
  { id: "chef",    slot: "hat",  n: 1,  name: "Kokkahúfa" },
  { id: "bow",     slot: "neck", n: 3,  name: "Slaufa" },
  { id: "party",   slot: "hat",  n: 5,  name: "Partýhattur" },
  { id: "shades",  slot: "face", n: 7,  name: "Sólgleraugu" },
  { id: "beanie",  slot: "hat",  n: 10, name: "Lopahúfa" },
  { id: "scarf",   slot: "neck", n: 14, name: "Trefill" },
  { id: "flowers", slot: "hat",  n: 18, name: "Blómakrans" },
  { id: "tophat",  slot: "hat",  n: 23, name: "Pípuhattur" },
  { id: "medal",   slot: "neck", n: 28, name: "Medalía" },
  { id: "pirate",  slot: "hat",  n: 34, name: "Sjóræningjahattur" },
  { id: "viking",  slot: "hat",  n: 41, name: "Víkingahjálmur" },
  { id: "cape",    slot: "neck", n: 50, name: "Ofurhetjuskikkja" },
  { id: "crown",   slot: "hat",  n: 60, name: "Kóróna" }
];
export const wearById = id => WEAR.find(w => w.id === id);

// Páskadagur (reiknaður eftir Gauss/Meeus)
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30;
  const i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), t = h + l - 7 * m + 114;
  return new Date(y, Math.floor(t / 31) - 1, t % 31 + 1);
}
// Bóndadagur, fyrsti dagur þorra: föstudagurinn 19. til 25. janúar
// (rímspillisár færa hann stundum um einn dag; það skiptir engu máli fyrir peysuna)
function bondadagur(y) { const d = new Date(y, 0, 19); d.setDate(19 + (5 - d.getDay() + 7) % 7); return d; }
// Föt eftir árstíma: jólahúfa, lopapeysa á þorranum, kanínueyru um páska …
export function seasonWear(d) {
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate(), t = new Date(y, d.getMonth(), day), E = easter(y), B = bondadagur(y);
  const days = (a, b) => Math.round((b - a) / 864e5);
  if (m === 12 || (m === 1 && day <= 6)) return { hat: "santa" };
  if (days(B, t) >= 0 && days(B, t) < 30) return { sweater: true };
  if (days(t, E) <= 7 && days(E, t) <= 1) return { hat: "bunny" };
  if (m === 6 && (day === 16 || day === 17)) return { flag: true };
  if (m === 7) return { face: "shades" };
  if (m === 10 && day >= 25) return { hat: "witch" };
  if (m === 11) return { hat: "beanie" };
  return {};
}
// Rétturinn í kvöld: taco á hausinn, hamborgari á hausinn …
const DISH_HAT = { "🌮": { food: "🌮" }, "🍔": { food: "🍔" }, "🍕": { hat: "chef" }, "🍣": { hat: "sushi" } };
export const SOUPY = ["🍲", "🍜"];
// Hverju klæðist krúttið? Rétturinn ræður hattinum í kvöld, svo það sem fjölskyldan valdi, svo árstíminn.
export function outfit({ dish, chosen, date, asleep }) {
  const o = { ...seasonWear(date) }, w = wearById(chosen);
  if (chosen === "none") { delete o.hat; delete o.face; delete o.sweater; delete o.flag; }
  if (w) { o[w.slot] = w.id; if (w.slot === "neck") delete o.sweater; }
  const dh = dish && DISH_HAT[dish];
  if (dh) { delete o.food; delete o.hat; Object.assign(o, dh); }
  if (asleep) { delete o.food; delete o.face; o.hat = "night"; }
  return o;
}

let sn = 0;
// Fötin sem SVG: back fer á bak við krúttið, over fyrir framan. sweater fær líkamann svo peysan passi á hann.
export function wearSVG(p, o, { lick } = {}) {
  const s = spotOf(p), at = (x, y, k, art) => `<g transform="translate(${x} ${y}) scale(${k.toFixed(2)})">${art}</g>`;
  const nk = s.n[2] / 20, small = Math.max(.6, Math.min(1.25, nk));
  let over = "", back = "", sweater = null;
  if (o.sweater && s.b) sweater = body => {
    const id = "lopi" + (sn++), [x, y, w] = s.n, b = s.b, W = w + 9;
    const zig = (yy, c, h = 3) => `<path d="M${x - W} ${yy}${Array.from({ length: 16 }, (_, i) => `l${(W / 8).toFixed(2)} ${i % 2 ? -h : h}`).join("")}" fill="none" stroke="${c}" stroke-width="1.7"/>`;
    return `<defs><filter id="${id}w" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><g filter="url(#${id}w)">${body}</g></mask></defs>
      <g mask="url(#${id})"><path d="M${x - W} ${y - 3}Q${x} ${y + 5} ${x + W} ${y - 3}V${b}Q${x} ${b + 4} ${x - W} ${b}Z" fill="#8A6A52" ${S}/>
      <path d="M${x - W} ${y - 1}Q${x} ${y + 7} ${x + W} ${y - 1}V${y + 9}Q${x} ${y + 15} ${x - W} ${y + 9}Z" fill="#FFF7EA"/>${zig(y + 3, "#5B4334")}${zig(y + 7.5, "#5B4334")}
      <path d="M${x - W} ${b - 2.5}Q${x} ${b + 1.5} ${x + W} ${b - 2.5}" fill="none" stroke="#FFF7EA" stroke-width="2"/></g>`;
  };
  if (o.neck) { over += at(s.n[0], s.n[1], small, NECK[o.neck]); if (NECK_BACK[o.neck]) back += at(s.n[0], s.n[1], Math.max(small, .9), NECK_BACK[o.neck]); }
  if (o.face) over += at(s.e[0], s.e[1], s.e[2] / 20, FACE[o.face]);
  if (o.food) { const w = 36 * s.h[2]; over += `<g class="pfoodhat">${foodAt(o.food, s.h[0], s.h[1] - w * .27, w)}</g>`; }
  if (o.hat) over += at(...s.h, HAT[o.hat]);
  if (o.flag) back += at(84, 78, 1, FLAG);
  if (lick) over += `<path class="plick" d="M${s.m[0] - 3} ${s.m[1]}Q${s.m[0] - 3} ${s.m[1] + 7} ${s.m[0]} ${s.m[1] + 7}T${s.m[0] + 3} ${s.m[1]}Z" fill="#FF7B8A" stroke="${K}" stroke-width="1"/>`;
  return { over, back, sweater };
}
// Smámynd í fataskápnum
export function wearIcon(w) {
  const art = w.slot === "hat" ? HAT[w.id] : w.slot === "face" ? FACE[w.id] : (NECK_BACK[w.id] || "") + NECK[w.id];
  const box = w.slot === "hat" ? "-30 -38 60 52" : w.slot === "face" ? "-26 -22 52 45" : w.id === "cape" ? "-40 -18 80 54" : "-24 -16 48 44";
  return `<svg viewBox="${box}" aria-hidden="true">${art}</svg>`;
}

/* ---------- Hvað segir það? ---------- */
const SOUND = { hen: ["Gagg gagg!"], mouse: ["Píp píp!"], unicorn: ["✨ Hneggj!"], parrot: ["„Matur! Matur!“"],
  dog: ["Voff!", "Voff voff!"], cat: ["Mjá!", "Mjááá!", "Purrrr…"], rabbit: ["*nart nart*"], hamster: ["*tíst*"], bird: ["Tíst tíst!"], fish: ["*blúbb*", "Blúbb blúbb!"], turtle: ["Hæ… hæ…"], horse: ["Hneggj!"] };
const soundOf = p => p.kind === "mascot" ? null : SOUND[breedOf(p)] || SOUND[p.kind] || null;

// Sérstök orð um réttinn í kvöld
function dishLines(menu, pet) {
  const n = menu.toLowerCase(), L = [`Mmm… ${menu} í kvöld! 😋`];
  const same = (pet.kind === "fish" && /fisk|ýsa|lax|þorsk|sushi/.test(n)) || (pet.kind === "bird" && /kjúkl|vængi|egg/.test(n));
  if (same) return ["Úps… eigum við ekki frekar að fá okkur salat? 🙈"];
  const add = (re, ...t) => { if (re.test(n)) L.push(...t); };
  add(/pizz|flatbak/, "Má ég fá skorpuna? Bara eina? 🍕", "Ég er pizzukokkur í kvöld!");
  add(/taco|burrit/, "Sjáðu nýja hattinn minn! Hann er ætur 🌮", "Ég lofa að brjóta ekki skelina. Kannski.");
  add(/hambor|borgar/, "Ég er með borgara á hausnum! 🍔", "Hvað þarf ég stóran munn í þennan borgara?");
  add(/súpa/, "Muna að blása fyrst. Fúúúú! 💨", "Súpa er eins og heitt faðmlag 🍲");
  add(/spag|pasta/, "Ég get sogið eina spagettílengju í einum rykk! Slúúúrp!");
  add(/lasagn/, "Ég ætla að telja lögin: eitt, tvö… mörg!");
  add(/fisk|ýsa|lax|þorsk/, "Fiskur gerir mig sterkan. Sjáðu vöðvana! 💪");
  add(/sushi/, "Ég er að æfa mig á prjónana. Úps, þarna fór einn! 🥢");
  add(/kjúkl|vængi/, "Hver fær legginn? Ég er bara að spyrja 🍗");
  add(/pyls/, "Eina með öllu fyrir mig, takk! 🌭");
  add(/pönnuk|vöffl/, "Get ég fengið sykur á nefið líka? 🥞");
  add(/graut/, "Ekki gleyma kanilsykrinum!");
  add(/salat/, "Kroms kroms! Ég elska það sem brakar 🥗");
  return L;
}
const DAY_LINES = ["Ný vika, ný kvöld saman! 🌱", "Þriðjudagur! Ég er í stuði.", "Vikan er hálfnuð. Vel gert!", "Fimmtudagur er næstum því föstudagur!", "Föstudagur! Er kósíkvöld? 🍿", "Laugardagur! Má hoppa í sófanum? Bara ég?", "Sunnudagar eru bestir í náttfötum."];
const FUN = [
  "Af hverju roðnaði tómaturinn? Hann sá salatið klæða sig! 🍅",
  "Hvað er gult og hættulegt? Banani með sverð! 🍌",
  "Hvað sagði diskurinn við gaffalinn? Hættu að pota í mig!",
  "Hvað sagði osturinn þegar hann sá myndavélina? Sííís! 🧀",
  "Vissir þú að bananar eru ber en jarðarber ekki? Skrítið!",
  "Vissir þú að gulrætur geta verið fjólubláar? 🥕",
  "Vissir þú að hunang getur geymst í mörg, mörg ár? 🍯",
  "Spurning kvöldsins: Hvað var skemmtilegast í dag?",
  "Spurning kvöldsins: Ef þú værir matur, hvaða matur værir þú?",
  "Spurning kvöldsins: Hvaða dýr væri fyndnast að fá í mat?",
  "Spurning kvöldsins: Hver kom þér til að hlæja í dag?",
  "Spurning kvöldsins: Hvert ættum við að fara í ævintýri?",
  "Hver leggur á borðið? Ég get borið eina skeið! 🥄",
  "Híhí, þetta kitlar! Gerðu aftur!",
  "Sjáðu hvað ég hoppa hátt!",
  "Ég er að æfa dansinn minn. Tada! 💃",
  "Ég þvoði mér um hendurnar. Eða… það sem ég er með.",
  "Einu sinni borðaði ég heila baun. Það var stór dagur!",
  "Psst… besta sætið er við hliðina á mér.",
  "Ef ég fengi að ráða væri eftirréttur á undan matnum 🍨"
];
// Hátíðir og dagar sem krúttið hlakkar til
function dateLines(d, o) {
  const m = d.getMonth() + 1, day = d.getDate();
  if (m === 12 && day < 23) { const n = 24 - day; return [n % 10 === 1 && n !== 11 ? `Bara ${n} dagur til jóla! 🎄` : `Bara ${n} dagar til jóla! 🎄`, ...(o.hat === "santa" ? ["Ég fann jólahúfuna mína! 🎅"] : [])]; }
  if (m === 12 && day === 23) return ["Á morgun koma jólin! 🎄", "Þorláksmessa! Hvaða lykt er þetta? 🙊"];
  if (m === 12 && day <= 26) return ["Gleðileg jól! 🎄", "Er meira laufabrauð? 🎁"];
  if (m === 12 && day === 31) return ["Síðasti kvöldmatur ársins! 🎆"];
  if (m === 1 && day === 1) return ["Gleðilegt nýtt ár! 🎉"];
  if (m === 6 && day === 17) return ["Hæ hó jibbí jei! 🇮🇸"];
  if (o.sweater) return ["Það er þorri! Sjáðu lopapeysuna mína 🐑"];
  if (o.hat === "bunny") return ["Hver faldi páskaeggið? 🐣"];
  if (o.hat === "witch") return ["Bú! Brá þér? 🎃"];
  return [];
}
const SLEEP = ["Zzz… 💤", "Zzz… pizza… zzz…", "Zzz… einn bita enn… zzz…"];
const HUNGRY = ["Maginn minn gaular! Er maturinn alveg að koma? 😋", "Namm namm! Ég finn lyktina!", "Slef… ég meina, hæ! Bráðum matur!"];
// Hvað fannst krúttinu um bitann? Alltaf gott orð um matinn, einhver eldaði hann jú.
const TASTE = [
  "Namm! 10 af 10. Ég sleikti skeiðina 🥄", "Vááá! Bragðlaukarnir mínir dansa 💃", "Mmm! Þetta fer beint á topp 3 hjá mér ⭐",
  "Slúrp! Má bjóða mér í mat á morgun líka?", "Nammi namm! Kokkurinn á skilið knús 💛", "Kroms! Ég ætla að muna þennan bita alla ævi.",
  "Mmm! Ég tek ofan hattinn fyrir kokkinum 🎩", "Jömmí! Þetta bragðast eins og kósíkvöld ✨"
];
export const tasteLine = () => TASTE[Math.floor(Math.random() * TASTE.length)];

// Allt sem krúttið getur sagt núna. Fyrsti listinn er það sem á best við, hinn er til gamans þegar pikkað er á það.
export function petLines(pet, st) {
  if (st.asleep) return { lead: SLEEP, more: SLEEP };
  const lead = [], more = [];
  if (st.asked) lead.push("Ég finn svo góða lykt! Má ég smakka? 🥺");
  else if (st.hungry) lead.push(...HUNGRY);
  else if (st.after) lead.push("Takk fyrir matinn! Nú er maginn minn fullur 😌");
  else {
    if (st.all) lead.push("Allir búnir að svara! Jibbí! 🎉");
    if (st.menu) lead.push(...dishLines(st.menu, pet));
    if (st.today) lead.push(...dateLines(st.date, st.wear));
    if (!st.menu) lead.push(st.n ? "Hverjir fleiri koma í mat? 👀" : "Hverjir koma í mat í kvöld? 🍽️");
  }
  if (st.menu) more.push(...dishLines(st.menu, pet));
  if (st.names.length > 1 && st.names.length < 5) more.push(st.names.slice(0, -1).join(", ") + " og " + st.names.at(-1) + " við borðið í kvöld. Besta liðið! 💛");
  if (st.n >= 4) more.push(`${st.n} í mat í kvöld. Ég hlakka svo til!`);
  if (st.today) more.push(...dateLines(st.date, st.wear), DAY_LINES[(st.date.getDay() + 6) % 7]);
  more.push(`Hæ! Ég heiti ${pet.name} 👋`, ...FUN, ...(soundOf(pet) || []));
  return { lead, more };
}
export const cheerLine = (name, late) => late
  ? [`${name} kemur aðeins seinna. Ég passa diskinn! 🕖`, `${name} er á leiðinni! Ég held sætinu heitu.`]
  : [`Jei, ${name} kemur í mat! 🎉`, `${name} kemur! Þá verður gaman 💛`, `Vúhú! Einn diskur í viðbót: ${name}!`];
