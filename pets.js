import { use3d, got3, ask3o, start3d, known, ph3 } from "./avatar3d.js";
import { petObjs, PET_CAM } from "./pets3d.js";
import { clayF } from "./avatar.js";
import { want3d, flatSVG } from "./flat.js";
// Gæludýr fjölskyldunnar. Fjölskyldan setur inn sín eigin dýr (nafn, dýr, tegund, feldur, litur, mynstur)
// og má eiga eins mörg og hún vill. Ef ekkert dýr er skráð fær fjölskyldan lukkufígúru í staðinn.
// Gæludýrin verða aldrei veik, svöng eða leið: bara glaðari þegar vel gengur.

export const PET_KINDS = {
  dog:     { label: "Hundur",     emoji: "🐶" },
  cat:     { label: "Köttur",     emoji: "🐱" },
  rabbit:  { label: "Kanína",     emoji: "🐰" },
  hamster: { label: "Nagdýr",     emoji: "🐹" },
  bird:    { label: "Fugl",       emoji: "🐦" },
  fish:    { label: "Fiskur",     emoji: "🐟" },
  turtle:  { label: "Skjaldbaka", emoji: "🐢" },
  horse:   { label: "Hestur",     emoji: "🐴" }
};
// Tegundir fyrir hvert dýr. Fyrsta tegundin er sjálfgefin.
export const PET_BREEDS = {
  dog:     { mix: "Blandaður", lab: "Labrador", husky: "Husky", pug: "Mops", poodle: "Púðluhundur", dachshund: "Langhundur", corgi: "Corgi", dalmatian: "Dalmatíuhundur", collie: "Border collie", spaniel: "Spaniel", icelandic: "Íslenskur fjárhundur" },
  cat:     { mix: "Húsköttur", persian: "Persi", siamese: "Síamsköttur", mainecoon: "Maine coon", fold: "Skoskur fold", sphynx: "Hárlaus" },
  rabbit:  { upright: "Eyru upp", lop: "Slapeyru", lionhead: "Ljónshöfuð" },
  hamster: { hamster: "Hamstur", guinea: "Naggrís", mouse: "Mús" },
  bird:    { budgie: "Gári", parrot: "Páfagaukur", cockatiel: "Dísargaukur", hen: "Hæna" },
  fish:    { gold: "Gullfiskur", betta: "Bardagafiskur", clown: "Trúðfiskur", puffer: "Kúlufiskur" },
  horse:   { icelandic: "Íslenskur hestur", pony: "Smáhestur", unicorn: "Einhyrningur ✨" }
};
// Litur sem passar tegundinni (settur þegar tegund er valin, má breyta á eftir)
export const BREED_COLOR = {
  lab: "#E3B26A", husky: "#9C9AA6", pug: "#F3E2C3", poodle: "#FFFFFF", dachshund: "#8A5634", corgi: "#F59A3C", dalmatian: "#FFFFFF", collie: "#3A3133", spaniel: "#C47A3D", icelandic: "#E3B26A",
  persian: "#FFFFFF", siamese: "#F3E2C3", mainecoon: "#8A5634", sphynx: "#F2C4BA", mouse: "#9C9AA6", guinea: "#C47A3D",
  parrot: "#3BB39A", cockatiel: "#9C9AA6", hen: "#C47A3D", budgie: "#7BC96F", gold: "#F59A3C", betta: "#6C4DF6", clown: "#F59A3C", puffer: "#E3B26A", unicorn: "#FFFFFF", pony: "#C47A3D"
};
// Feldur: hversu loðið dýrið er (kettir, hundar og kanínur)
export const PET_FUR = { short: "Snögghærð", fluffy: "Loðin", super: "Ofurloðin" };
export const FUR_KINDS = ["cat", "dog", "rabbit"];
export const PET_COLORS = ["#FFFFFF", "#F3E2C3", "#E3B26A", "#C47A3D", "#8A5634", "#3A3133", "#9C9AA6", "#F59A3C", "#7BC96F", "#3BB39A", "#6C4DF6", "#FF7BB5"];
export const PET_PATTERNS = { none: "Einlitt", spots: "Blettir", patch: "Augnblettur", socks: "Sokkar", stripes: "Röndótt" };

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f))));
  return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
}
const ink = "#2B2033";
// Augu sem blikka (CSS sér um blikkið). col = augnlitur
const eyes = (x1, x2, y, r = 4.2, col) => `<g class="peye">${[x1, x2].map(x => col
  ? `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.12}" fill="${col}"/><ellipse cx="${x}" cy="${y + r * 0.1}" rx="${r * 0.5}" ry="${r * 0.7}" fill="${ink}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.36}" fill="#fff"/><circle cx="${x + r * 0.3}" cy="${y + r * 0.42}" r="${r * 0.14}" fill="#fff" opacity=".8"/><path d="M${x - r * 0.62} ${y + r * 0.55} Q${x} ${y + r * 1.02} ${x + r * 0.62} ${y + r * 0.55}" stroke="#fff" stroke-opacity=".3" stroke-width="${r * 0.13}" fill="none" stroke-linecap="round"/>`
  : `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.12}" fill="${ink}"/><ellipse cx="${x}" cy="${y + r * 0.45}" rx="${r * 0.66}" ry="${r * 0.46}" fill="#7A5A44" opacity=".55"/><ellipse cx="${x}" cy="${y + r * 0.6}" rx="${r * 0.36}" ry="${r * 0.22}" fill="#C79A6E" opacity=".4"/><ellipse cx="${x - r * 0.34}" cy="${y - r * 0.4}" rx="${r * 0.42}" ry="${r * 0.34}" transform="rotate(-25 ${x - r * 0.34} ${y - r * 0.4})" fill="#fff"/><circle cx="${x + r * 0.38}" cy="${y + r * 0.4}" r="${r * 0.16}" fill="#fff" opacity=".85"/><path d="M${x - r * 0.6} ${y + r * 0.6} Q${x} ${y + r * 1.02} ${x + r * 0.6} ${y + r * 0.6}" stroke="#fff" stroke-opacity=".25" stroke-width="${r * 0.14}" fill="none" stroke-linecap="round"/>`).join("")}</g>`;
const cheeks = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="4.5" ry="2.8" fill="#FF8FA3" opacity=".55"/><ellipse cx="${x2}" cy="${y}" rx="4.5" ry="2.8" fill="#FF8FA3" opacity=".55"/>`;
const smile = (x, y) => `<path d="M${x - 4} ${y} Q${x - 2} ${y + 3} ${x} ${y} Q${x + 2} ${y + 3} ${x + 4} ${y}" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
// Sporbaugur, sléttur eða loðinn (lvl 1 = loðinn, 2 = ofurloðinn)
function blob(cx, cy, rx, ry, lvl, fill, stroke) {
  const f = n => n.toFixed(1);
  // Feldlínur innan á: dökkar í skugga (neðst og til hægri), ljósar þar sem birtan skín (efst til vinstri)
  const hairs = (n, inset, len, sw, op = 1) => Array.from({ length: n }, (_, i) => {
    const t = i / n * 2 * Math.PI + 0.35, c = Math.cos(t), s = Math.sin(t);
    const x = cx + c * rx * inset, y = cy + s * ry * inset, lit = c < 0.2 && s < 0.25;
    const ex = x + c * len, ey = y + s * len, mx = x + c * len * 0.5 - s * 1.6, my = y + s * len * 0.5 + c * 1.6;
    return `<path d="M${f(x)} ${f(y)} Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}" stroke="${lit ? "#fff" : stroke}" stroke-opacity="${(lit ? .38 : .42) * op}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
  }).join("");
  if (!lvl) return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><g data-fur="1">${hairs(Math.round((rx + ry) / 3.2), 0.86, 2.2, 0.9)}</g>`;
  // Loðinn: oddhvassir, örlítið sveigðir brúskar út frá brúninni í stað hringja
  const k = Math.round((rx + ry) * (lvl === 2 ? 0.62 : 0.55)), len = lvl === 2 ? 8 : 5.2;
  const per = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) / k, w = per * 0.62;
  const tufts = st => Array.from({ length: k }, (_, i) => {
    const t = i / k * 2 * Math.PI + 0.2, c = Math.cos(t), s = Math.sin(t);
    const px = cx + c * rx * 0.94, py = cy + s * ry * 0.94, nx = c, ny = s, tx = -s, ty = c;
    const bend = (i % 2 ? 0.32 : -0.22), L = len * (i % 3 ? 1 : 1.25);
    const tipx = px + (nx + tx * bend) * L, tipy = py + (ny + ty * bend) * L;
    const b1x = px - tx * w, b1y = py - ty * w, b2x = px + tx * w, b2y = py + ty * w;
    return `<path d="M${f(b1x)} ${f(b1y)} Q${f(b1x + nx * L * 0.75)} ${f(b1y + ny * L * 0.75)} ${f(tipx)} ${f(tipy)} Q${f(b2x + nx * L * 0.55)} ${f(b2y + ny * L * 0.55)} ${f(b2x)} ${f(b2y)}Z"${st}/>`;
  }).join("");
  return `<g fill="${fill}" data-blob="1">${tufts(` stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"`)}${tufts("")}<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></g><g data-fur="1">${hairs(k, 0.8, lvl === 2 ? 5 : 3.6, 1.1)}${hairs(Math.round(k * 0.4), 0.58, 2.6, 0.9, 0.6)}</g>`;
}
export function breedOf(p) { const b = PET_BREEDS[p.kind]; return b && b[p.breed] ? p.breed : b ? Object.keys(b)[0] : ""; }
function furOf(p, B) {
  if (!FUR_KINDS.includes(p.kind) || B === "sphynx" || B === "poodle") return 0;
  if (p.fur && PET_FUR[p.fur]) return { short: 0, fluffy: 1, super: 2 }[p.fur];
  return { persian: 2, mainecoon: 1, lionhead: 1, spaniel: 1, collie: 1, husky: 1, icelandic: 1 }[B] || 0;
}
export function defaultFur(p) { return ["short", "fluffy", "super"][furOf({ ...p, fur: "" }, breedOf(p))]; }

let n = 0;
export function petSVG(p, size = 72) {
  p = p || {};
  const B = breedOf(p), fl = furOf(p, B);
  let c = p.color || PET_COLORS[2];
  if (B === "dalmatian") c = "#FFFFFF";
  if (B === "sphynx") c = "#F2C4BA";
  if (B === "clown") c = "#F59A3C";
  const light = ["#FFFFFF", "#F3E2C3"].includes(c);
  const cD = shade(c, light ? 0.84 : 0.8), c2 = shade(c, c === "#3A3133" ? 1.9 : light ? 0.7 : 0.62);
  const ol = `stroke="${cD}" stroke-width="1.8"`;
  const pat = p.pattern || "none";
  const spotC = B === "dalmatian" ? ink : c2;
  const spot = pat === "spots" || B === "dalmatian" ? pts => pts.filter(q => q[2]).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${spotC}" opacity="${B === "dalmatian" ? .9 : .75}"/>`).join("") : () => "";
  const patch = (x, y) => pat === "patch" ? `<ellipse cx="${x}" cy="${y}" rx="8" ry="7.5" fill="${c2}" opacity=".8"/>` : "";
  const sock = pts => pat === "socks" ? pts.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7.4" ry="5" fill="#fff"/>`).join("") : "";
  const stripes = paths => pat === "stripes" ? `<g stroke="${c2}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8">${paths.map(d => `<path d="${d}"/>`).join("")}</g>` : "";
  let body = "";
  switch (p.kind) {
    case "cat": {
      const pt = "#5A4034", siam = B === "siamese";
      const eyeC = { siamese: "#5AA9E6", persian: "#E08E2B", mainecoon: "#8BBF3F", sphynx: "#8BBF3F" }[B];
      const ears = B === "fold"
        ? `<path d="M27 32 Q24 18 40 21 Q37 29 27 32Z M73 32 Q76 18 60 21 Q63 29 73 32Z" fill="${siam ? pt : c}" ${ol} stroke-linejoin="round"/>`
        : B === "sphynx"
        ? `<path d="M28 38 L18 4 L47 24Z M72 38 L82 4 L53 24Z" fill="${c}" ${ol} stroke-linejoin="round"/><path d="M30 31 L24 12 L41 25Z M70 31 L76 12 L59 25Z" fill="#FFB3C7"/>`
        : `<path d="M27 36 L25 12 L44 26Z M73 36 L75 12 L56 26Z" fill="${siam ? pt : c}" ${ol} stroke-linejoin="round"/><path d="M30 30 L29 18 L39 26Z M70 30 L71 18 L61 26Z" fill="#FFB3C7"/>`
          + (B === "mainecoon" ? `<path d="M25 12 L23 3 M25 12 L28 4 M75 12 L77 3 M75 12 L72 4" stroke="${cD}" stroke-width="2" stroke-linecap="round"/>` : "");
      body = `<path class="ptail" d="M70 80 Q92 76 88 54 Q86 46 80 50" fill="none" stroke="${siam ? pt : c}" stroke-width="${7 + fl * 4}" stroke-linecap="round"/>
        ${blob(50, 76, 24, 17, fl, c, cD)}${spot([[40, 78, 4], [60, 74, 3]])}${stripes(["M40 64 Q38 74 42 84", "M50 62 Q48 74 52 86", "M60 64 Q58 74 62 84"])}
        <ellipse cx="38" cy="90" rx="7" ry="5" fill="${siam ? pt : c}" ${ol}/><ellipse cx="62" cy="90" rx="7" ry="5" fill="${siam ? pt : c}" ${ol}/>${sock([[38, 90], [62, 90]])}
        ${ears}
        ${blob(50, 44, 27, 23, fl, c, cD)}${patch(39, 42)}${spot([[64, 34, 3.4]])}${stripes(["M44 26 L46 33", "M50 24 L50 32", "M56 26 L54 33", "M24 44 L31 45", "M76 44 L69 45"])}
        ${siam ? `<ellipse cx="50" cy="49" rx="15" ry="12" fill="${pt}" opacity=".75"/>` : ""}
        ${B === "sphynx" ? `<path d="M42 28 Q50 25 58 28 M44 32 Q50 30 56 32" stroke="${cD}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` : ""}
        ${eyes(39, 61, 43, B === "persian" ? 4.8 : 4.2, eyeC)}${cheeks(32, 68, 52)}<path d="M47.5 49 L52.5 49 L50 52Z" fill="#FF8FA3"/>${smile(50, 53)}
        <path d="M24 48 L12 46 M24 52 L13 55 M76 48 L88 46 M76 52 L87 55" stroke="${siam ? "#fff" : cD}" stroke-width="1.4" stroke-linecap="round"/>`;
      break;
    }
    case "rabbit": {
      const ears = B === "lop"
        ? `<g class="pear"><ellipse cx="25" cy="54" rx="7.5" ry="18" fill="${c}" ${ol} transform="rotate(16 25 54)"/><ellipse cx="25" cy="55" rx="3.6" ry="12" fill="#FFB3C7" transform="rotate(16 25 55)"/><ellipse cx="75" cy="54" rx="7.5" ry="18" fill="${c}" ${ol} transform="rotate(-16 75 54)"/><ellipse cx="75" cy="55" rx="3.6" ry="12" fill="#FFB3C7" transform="rotate(-16 75 55)"/></g>`
        : `<g class="pear"><ellipse cx="38" cy="18" rx="7.5" ry="19" fill="${c}" ${ol} transform="rotate(-10 38 18)"/><ellipse cx="38" cy="19" rx="3.6" ry="13" fill="#FFB3C7" transform="rotate(-10 38 19)"/>
        <ellipse cx="62" cy="18" rx="7.5" ry="19" fill="${c}" ${ol} transform="rotate(14 62 18)"/><ellipse cx="62" cy="19" rx="3.6" ry="13" fill="#FFB3C7" transform="rotate(14 62 19)"/></g>`;
      body = `${blob(50, 77, 23, 17, fl, c, cD)}<circle cx="73" cy="82" r="${7 + fl * 2}" fill="#fff" ${ol}/>
        <ellipse cx="39" cy="91" rx="8" ry="4.6" fill="${c}" ${ol}/><ellipse cx="61" cy="91" rx="8" ry="4.6" fill="${c}" ${ol}/>${sock([[39, 91], [61, 91]])}
        ${B === "lop" ? "" : ears}
        ${B === "lionhead" ? blob(50, 46, 27, 24, 2, c2, shade(c2, 0.8)) : ""}
        ${blob(50, 48, 24, 21, B === "lionhead" ? 0 : fl, c, cD)}${patch(40, 46)}${spot([[62, 40, 3]])}${stripes(["M45 30 L46 36", "M55 30 L54 36"])}
        ${B === "lop" ? ears : ""}
        ${eyes(40, 60, 47, 3.9)}${cheeks(33, 67, 55)}<ellipse cx="50" cy="53" rx="3" ry="2.2" fill="#FF8FA3"/>${smile(50, 56)}<rect x="47.5" y="58" width="5" height="4.5" rx="1" fill="#fff" stroke="${cD}" stroke-width="1"/>`;
      break;
    }
    case "hamster":
      if (B === "guinea") {
        body = `${blob(50, 64, 37, 26, 0, c, cD)}<ellipse cx="62" cy="74" rx="18" ry="12" fill="#FFF4E3" opacity=".85"/>${spot([[30, 56, 6], [70, 54, 5]])}${stripes(["M30 46 Q28 60 32 76", "M70 46 Q72 60 68 76"])}
          <path d="M26 42 Q20 36 28 34 Q32 38 30 44Z M74 42 Q80 36 72 34 Q68 38 70 44Z" fill="#FFB3C7" ${ol}/>
          <g fill="${c2}"><circle cx="44" cy="40" r="5"/><circle cx="50" cy="37" r="5.4"/><circle cx="56" cy="40" r="5"/></g>
          ${patch(40, 55)}${eyes(39, 61, 54, 3.8)}${cheeks(30, 70, 63)}<ellipse cx="50" cy="61" rx="2.8" ry="2" fill="#FF8FA3"/>${smile(50, 64)}
          <ellipse cx="36" cy="88" rx="5" ry="3" fill="${cD}"/><ellipse cx="64" cy="88" rx="5" ry="3" fill="${cD}"/>`;
      } else if (B === "mouse") {
        body = `<path class="ptail" d="M70 80 Q90 84 88 66 Q86 58 92 54" fill="none" stroke="#FFB3C7" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="50" cy="72" rx="24" ry="20" fill="${c}" ${ol}/>${spot([[40, 72, 4]])}${stripes(["M42 58 L42 66", "M58 58 L58 66"])}
          <g class="pear"><circle cx="28" cy="32" r="14" fill="${c}" ${ol}/><circle cx="28" cy="32" r="8.5" fill="#FFB3C7"/><circle cx="72" cy="32" r="14" fill="${c}" ${ol}/><circle cx="72" cy="32" r="8.5" fill="#FFB3C7"/></g>
          <ellipse cx="50" cy="50" rx="22" ry="19" fill="${c}" ${ol}/>${patch(41, 48)}
          ${eyes(41, 59, 48, 3.8)}${cheeks(34, 66, 56)}<circle cx="50" cy="56" r="3" fill="#FF8FA3"/>${smile(50, 59)}
          <path d="M40 56 L28 54 M40 59 L29 61 M60 56 L72 54 M60 59 L71 61" stroke="${cD}" stroke-width="1.2" stroke-linecap="round"/>
          <ellipse cx="40" cy="90" rx="5" ry="3" fill="#FFB3C7"/><ellipse cx="60" cy="90" rx="5" ry="3" fill="#FFB3C7"/>`;
      } else {
        body = `<ellipse cx="50" cy="66" rx="33" ry="28" fill="${c}" ${ol}/><ellipse cx="50" cy="76" rx="21" ry="15" fill="#FFF4E3"/>${spot([[30, 56, 5], [72, 62, 4]])}${stripes(["M50 38 L50 50"])}
          <circle cx="26" cy="40" r="8" fill="${c}" ${ol}/><circle cx="74" cy="40" r="8" fill="${c}" ${ol}/><circle cx="26" cy="40" r="4" fill="#FFB3C7"/><circle cx="74" cy="40" r="4" fill="#FFB3C7"/>
          ${patch(40, 55)}${eyes(40, 60, 55, 3.8)}<ellipse cx="29" cy="64" rx="7" ry="5" fill="#FF8FA3" opacity=".5"/><ellipse cx="71" cy="64" rx="7" ry="5" fill="#FF8FA3" opacity=".5"/>
          <ellipse cx="50" cy="61" rx="2.6" ry="2" fill="#FF8FA3"/>${smile(50, 63.5)}
          <ellipse cx="42" cy="78" rx="4" ry="3" fill="${cD}"/><ellipse cx="58" cy="78" rx="4" ry="3" fill="${cD}"/>`;
      }
      break;
    case "bird": {
      const beak = B === "parrot"
        ? `<path d="M50 54 Q62 50 62 62 Q60 66 56 64 Q58 58 52 60Z" fill="#3A3133"/>`
        : `<path d="M50 56 L60 56 L55 63Z" fill="#FFB43A" stroke="#E08E1A" stroke-width="1.2" stroke-linejoin="round"/>`;
      const top = {
        budgie: `<path d="M50 28 Q48 18 56 20 Q52 24 54 29Z" fill="${c2}"/><path d="M32 40 Q52 30 72 40 Q52 36 32 40Z" fill="#fff" opacity=".5"/>`,
        parrot: `<g fill="${c2}"><path d="M46 30 Q40 14 52 12 Q50 22 52 29Z"/><path d="M52 29 Q56 14 66 16 Q58 22 56 30Z"/></g>`,
        cockatiel: `<g fill="#FFC845" stroke="#E0A020" stroke-width="1"><path d="M48 30 Q40 10 50 2 Q48 16 52 28Z"/><path d="M52 29 Q52 12 62 6 Q56 18 56 30Z"/></g>`,
        hen: `<g fill="#E8413B"><circle cx="45" cy="28" r="5"/><circle cx="51" cy="24" r="6"/><circle cx="58" cy="28" r="5"/></g>`
      }[B] || "";
      body = `${B === "parrot" ? `<path d="M60 80 L74 99 L66 99Z" fill="${c2}"/><path d="M64 80 L80 98 L74 99Z" fill="#FFC845"/>` : ""}
        ${B === "hen" ? `<g fill="${c2}"><path d="M24 62 Q8 44 16 34 Q22 50 30 54Z"/><path d="M26 66 Q6 58 8 46 Q18 58 30 60Z"/></g>` : `<path d="M24 64 Q8 60 10 76 Q20 72 28 74Z" fill="${c2}"/>`}
        <ellipse cx="52" cy="58" rx="30" ry="30" fill="${c}" ${ol}/><ellipse cx="54" cy="70" rx="18" ry="15" fill="#fff" opacity=".6"/>${spot([[38, 46, 3.4], [66, 44, 2.8]])}${stripes(["M38 36 Q52 32 66 36", "M36 42 Q52 38 68 42"])}
        <path class="pwing" d="M30 60 Q22 76 38 80 Q44 70 40 58Z" fill="${B === "parrot" ? "#FF6B4A" : c2}"/>
        ${top}
        ${eyes(44, 64, 50, 4)}${B === "cockatiel" ? `<circle cx="38" cy="60" r="5.4" fill="#FF9F45"/><circle cx="70" cy="60" r="5.4" fill="#FF9F45"/>` : cheeks(38, 70, 58)}${beak}
        ${B === "hen" ? `<ellipse cx="55" cy="67" rx="3" ry="4.6" fill="#E8413B"/>` : ""}
        <path d="M44 88 V94 M40 94 H48 M60 88 V94 M56 94 H64" stroke="#E08E1A" stroke-width="2.4" stroke-linecap="round"/>`;
      break;
    }
    case "fish": {
      const spikes = Array.from({ length: 12 }, (_, i) => {
        const t = i / 12 * 2 * Math.PI, x = 50 + Math.cos(t) * 21, y = 52 + Math.sin(t) * 21, f = v => v.toFixed(1);
        return `<path d="M${f(x - Math.sin(t) * 3)} ${f(y + Math.cos(t) * 3)} L${f(50 + Math.cos(t) * 28)} ${f(52 + Math.sin(t) * 28)} L${f(x + Math.sin(t) * 3)} ${f(y - Math.cos(t) * 3)}Z"/>`;
      }).join("");
      const fishBody = B === "puffer"
        ? `<g fill="${c2}">${spikes}</g><circle cx="50" cy="52" r="22" fill="${c}" ${ol}/><ellipse cx="50" cy="62" rx="15" ry="9" fill="#fff" opacity=".6"/>`
        : `<ellipse cx="50" cy="52" rx="24" ry="17" fill="${c}" ${ol}/>`;
      const tail = B === "betta"
        ? `<path class="ptail" d="M30 52 Q2 14 10 50 Q2 90 30 52Z" fill="${c2}" opacity=".9"/><path d="M40 66 Q42 90 58 68Z M44 37 Q50 18 62 37Z" fill="${c2}" opacity=".85"/>`
        : B === "puffer" ? `<path class="ptail" d="M28 52 L16 44 L17 52 L16 60Z" fill="${c2}"/>`
        : `<path class="ptail" d="M28 52 L12 40 L14 52 L12 64Z" fill="${c2}" stroke-linejoin="round"/>`;
      const bands = B === "clown"
        ? `<g fill="none" stroke-linecap="round"><path d="M40 37 Q36 52 40 67 M57 36 Q54 52 57 68" stroke="${ink}" stroke-width="7.5"/><path d="M40 37 Q36 52 40 67 M57 36 Q54 52 57 68" stroke="#fff" stroke-width="5"/></g>`
        : ["socks", "patch", "stripes"].includes(pat) ? `<path d="M40 37 Q36 52 40 67" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/>` : "";
      body = `<circle cx="50" cy="52" r="40" fill="#E3F3FF" stroke="#B8DDF5" stroke-width="2"/><path d="M14 78 Q50 70 86 78 L86 90 L14 90Z" fill="#CBE8F9" opacity=".8"/>
        <g class="pswim">${tail}
        ${fishBody}${spot([[46, 46, 3], [52, 58, 2.6]])}${bands}
        ${B === "puffer" || B === "betta" ? "" : `<path d="M46 36 Q54 26 62 37Z" fill="${c2}"/>`}<g class="peye"><ellipse cx="62" cy="48" rx="4" ry="4.5" fill="${ink}"/><circle cx="60.6" cy="46.4" r="1.5" fill="#fff"/></g><path d="M66 57 Q70 59 72 56" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>
        <ellipse cx="58" cy="56" rx="3.4" ry="2.2" fill="#FF8FA3" opacity=".6"/></g>
        <g class="pbub" fill="none" stroke="#9CCFF0" stroke-width="1.6"><circle cx="78" cy="30" r="3"/><circle cx="84" cy="20" r="2"/></g>`;
      break;
    }
    case "turtle":
      body = `<ellipse cx="22" cy="72" rx="10" ry="8" fill="#9CD68B" stroke="#6FAE5E" stroke-width="1.8"/>
        <ellipse cx="32" cy="86" rx="7" ry="5" fill="#9CD68B" stroke="#6FAE5E" stroke-width="1.6"/><ellipse cx="66" cy="86" rx="7" ry="5" fill="#9CD68B" stroke="#6FAE5E" stroke-width="1.6"/>
        <path d="M24 78 Q24 46 50 46 Q76 46 76 78Z" fill="${c}" ${ol}/>
        <g fill="none" stroke="${cD}" stroke-width="1.8"><path d="M40 52 L36 66 L44 76 M60 52 L64 66 L56 76 M36 66 H64"/></g>${spot([[50, 60, 4]])}
        <rect x="22" y="74" width="56" height="8" rx="4" fill="${c2}"/>
        <circle cx="76" cy="58" r="15" fill="#9CD68B" stroke="#6FAE5E" stroke-width="1.8"/>${eyes(72, 82, 55, 3.2)}<ellipse cx="70" cy="63" rx="3.4" ry="2" fill="#FF8FA3" opacity=".6"/>${smile(78, 63)}`;
      break;
    case "horse": {
      // Krúttlegur hestur sem situr: stórt höfuð, mjúkt snoppa, fax og tagl
      const uni = B === "unicorn", pony = B === "pony", isl = B === "icelandic";
      const mc = uni ? "#B79CFF" : c2, hoof = shade(c, light ? 0.62 : 0.55);
      const snout = light ? "#F3EEE6" : shade(c, 1.22);
      const rainbow = ["#FF7BB5", "#FFC845", "#7BC96F", "#7BD3FF", "#B79CFF"];
      const tail = uni
        ? `<g class="ptail" fill="none" stroke-linecap="round" stroke-width="4.5">${rainbow.map((col, i) => `<path d="M70 ${76 + i} Q${88 + i} ${70 + i * 2} ${84 + i * 2} ${88 + i}" stroke="${col}"/>`).join("")}</g>`
        : `<path class="ptail" d="M70 76 Q92 70 86 92" fill="none" stroke="${mc}" stroke-width="${isl ? 11 : 8}" stroke-linecap="round"/>`;
      // Fax aftan á hálsinum (á bak við höfuðið)
      const maneBack = uni
        ? `<g stroke-linecap="round" fill="none" stroke-width="6">${rainbow.map((col, i) => `<path d="M${58 + i * 3} 24 Q${76 + i * 2} ${36 + i * 3} ${70 + i} ${58 + i * 3}" stroke="${col}"/>`).join("")}</g>`
        : isl
        ? `<g fill="${mc}">${[[62, 24, 9], [71, 32, 9], [75, 43, 8.5], [74, 54, 8], [70, 63, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`
        : pony
        ? `<g fill="${mc}">${[[63, 26, 7], [70, 35, 7], [72, 46, 6.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`
        : `<path d="M58 22 Q80 30 72 62 Q66 48 60 38Z" fill="${mc}"/>`;
      // Toppur á enninu
      const forelock = uni
        ? `<g stroke-linecap="round" fill="none" stroke-width="4">${rainbow.slice(0, 3).map((col, i) => `<path d="M${48 + i * 3} 24 Q${40 + i * 2} 28 ${40 + i * 3} 34" stroke="${col}"/>`).join("")}</g>`
        : isl
        ? `<g fill="${mc}"><circle cx="44" cy="27" r="7"/><circle cx="52" cy="25" r="7.5"/><circle cx="58" cy="29" r="5.5"/><circle cx="40" cy="33" r="5"/></g>`
        : pony
        ? `<g fill="${mc}"><circle cx="45" cy="27" r="6"/><circle cx="53" cy="26" r="6"/></g>`
        : `<path d="M44 24 Q52 20 58 26 Q50 26 46 34 Q42 30 44 24Z" fill="${mc}"/>`;
      body = `${tail}
        ${blob(50, 79, 22, 14, 0, c, cD)}${spot([[40, 78, 3.6], [60, 82, 3], [56, 74, 2.6]])}${stripes(["M40 70 Q38 78 42 86", "M60 70 Q62 78 58 86"])}
        <g>${[38, 62].map(x => `<rect x="${x - 6}" y="80" width="12" height="11" rx="5" fill="${c}" ${ol}/><rect x="${x - 6}" y="87" width="12" height="5.5" rx="2.6" fill="${hoof}"/>`).join("")}</g>${sock([[38, 86], [62, 86]])}
        ${maneBack}
        <path d="M33 30 L${pony ? 30 : 29} ${pony ? 16 : 10} L44 24Z M67 30 L${pony ? 70 : 71} ${pony ? 16 : 10} L56 24Z" fill="${c}" ${ol} stroke-linejoin="round"/>
        <path d="M34 26 L32 15 L41 23Z M66 26 L68 15 L59 23Z" fill="#FFB3C7"/>
        <ellipse cx="50" cy="44" rx="22" ry="20" fill="${c}" ${ol}/>${patch(40, 40)}
        ${pat === "patch" ? "" : `<path d="M48 30 Q50 28 52 30 L51 40 L49 40Z" fill="#fff" opacity="${light ? 0 : .85}"/>`}
        <ellipse cx="50" cy="57" rx="15" ry="10.5" fill="${snout}" ${ol}/>
        <ellipse cx="44.5" cy="56" rx="2" ry="2.6" fill="${shade(snout, 0.6)}"/><ellipse cx="55.5" cy="56" rx="2" ry="2.6" fill="${shade(snout, 0.6)}"/>
        <path d="M45 61.5 Q50 65 55 61.5" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>
        ${forelock}
        ${uni ? `<path d="M46.5 25 L50 3 L53.5 25Z" fill="#FFD86B" stroke="#E0A020" stroke-width="1.4" stroke-linejoin="round"/><path d="M47.5 19 L52.5 17 M48.5 12 L51.5 10.5" stroke="#E0A020" stroke-width="1.4"/>` : ""}
        ${eyes(40, 60, 42, uni ? 4.6 : 4.2)}${cheeks(31, 69, 50)}
        ${uni ? `<g fill="#FFC845"><path d="M82 18 l1.4 3 l3.2 .4 l-2.4 2.2 l.7 3.2 l-2.9 -1.6 l-2.9 1.6 l.7 -3.2 l-2.4 -2.2 l3.2 -.4Z"/><circle cx="18" cy="28" r="1.8"/><circle cx="86" cy="44" r="1.4"/></g>` : ""}`;
      break;
    }
    case "pot": // Potti, gamla lukkudýrið
      body = `<g class="psteam" fill="none" stroke="#C9CDE0" stroke-width="3" stroke-linecap="round"><path d="M38 20 Q34 13 38 6"/><path d="M50 18 Q46 11 50 4"/><path d="M62 20 Q58 13 62 6"/></g>
        <rect x="12" y="44" width="12" height="7" rx="3.5" fill="#08704C"/><rect x="76" y="44" width="12" height="7" rx="3.5" fill="#08704C"/>
        <path d="M20 40 H80 V74 Q80 90 64 90 H36 Q20 90 20 74Z" fill="#13A26B"/><path d="M26 46 V72" stroke="#fff" stroke-opacity=".25" stroke-width="4" stroke-linecap="round"/>
        <g class="plid"><rect x="16" y="32" width="68" height="10" rx="5" fill="#3CCB8F"/><rect x="44" y="24" width="12" height="9" rx="4" fill="#08704C"/></g>
        ${eyes(40, 60, 60, 4.4)}<ellipse cx="33" cy="69" rx="5" ry="3" fill="#FF8FA3" opacity=".65"/><ellipse cx="67" cy="69" rx="5" ry="3" fill="#FF8FA3" opacity=".65"/>
        <path d="M44 68 Q50 75 56 68" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      break;
    default: { // hundur
      const long = B === "dachshund", shortLeg = long || B === "corgi", corgi = B === "corgi";
      const white = ["corgi", "collie", "husky", "icelandic"].includes(B);
      const eyeC = B === "husky" ? "#5AA9E6" : "";
      const tail = B === "poodle"
        ? `<g class="ptail"><path d="M70 74 Q82 68 82 58" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="82" cy="54" r="8" fill="${c}" ${ol}/></g>`
        : ["pug", "husky", "icelandic"].includes(B)
        ? `<path class="ptail" d="M70 72 Q90 70 86 54 Q82 44 74 52" fill="none" stroke="${c}" stroke-width="${B === "pug" ? 6 : 9 + fl * 2}" stroke-linecap="round"/>`
        : corgi ? `<ellipse class="ptail" cx="74" cy="70" rx="5" ry="4" fill="${c}" ${ol}/>`
        : `<path class="ptail" d="M${long ? 80 : 70} 74 Q${long ? 96 : 88} 66 ${long ? 92 : 84} 52" fill="none" stroke="${c}" stroke-width="${7 + fl * 3}" stroke-linecap="round"/>`;
      const ears = {
        up: `<path d="M27 36 L${corgi ? 22 : 27} ${corgi ? 4 : 10} L45 24Z M73 36 L${corgi ? 78 : 73} ${corgi ? 4 : 10} L55 24Z" fill="${c}" ${ol} stroke-linejoin="round"/><path d="M31 30 L${corgi ? 27 : 30} ${corgi ? 12 : 17} L40 25Z M69 30 L${corgi ? 73 : 70} ${corgi ? 12 : 17} L60 25Z" fill="#FFB3C7"/>`,
        flop: `<g class="pear"><path d="M26 30 Q14 34 18 56 Q26 56 30 42Z" fill="${c2}"/><path d="M74 30 Q86 34 82 56 Q74 56 70 42Z" fill="${c2}"/></g>`,
        long: `<g class="pear">${blob(22, 52, 8, 17, B === "spaniel" ? 1 : 0, c2, shade(c2, 0.85))}${blob(78, 52, 8, 17, B === "spaniel" ? 1 : 0, c2, shade(c2, 0.85))}</g>`,
        fold: `<g class="pear" fill="${shade(c, 0.45)}"><path d="M27 28 Q22 22 32 20 L40 26 Q34 32 27 28Z"/><path d="M73 28 Q78 22 68 20 L60 26 Q66 32 73 28Z"/></g>`,
        puff: `<g class="pear">${blob(22, 50, 8, 11, 1, c, cD)}${blob(78, 50, 8, 11, 1, c, cD)}</g>`,
        semi: `<path d="M28 34 L28 14 L44 24Z" fill="${c}" ${ol} stroke-linejoin="round"/><path d="M28 14 Q22 18 24 24 L32 22Z" fill="${c2}"/><path d="M72 34 L72 14 L56 24Z" fill="${c}" ${ol} stroke-linejoin="round"/><path d="M72 14 Q78 18 76 24 L68 22Z" fill="${c2}"/>`
      };
      const earK = ["husky", "corgi", "icelandic"].includes(B) ? "up" : B === "pug" ? "fold" : B === "poodle" ? "puff" : ["dachshund", "spaniel"].includes(B) ? "long" : B === "collie" ? "semi" : "flop";
      const behind = earK === "up" || earK === "semi";
      const muzzle = B === "pug"
        ? `<ellipse cx="50" cy="55" rx="13" ry="9.5" fill="#3A3133" opacity=".85"/><path d="M42 36 Q50 33 58 36 M44 40 Q50 38 56 40" stroke="${cD}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
        : B === "husky" ? `<path d="M28 50 Q30 68 50 68 Q70 68 72 50 Q66 42 58 44 Q54 36 50 36 Q46 36 42 44 Q34 42 28 50Z" fill="#fff"/>`
        : white ? `<path d="M46 22 Q50 20 54 22 L57 48 L43 48Z" fill="#fff"/><ellipse cx="50" cy="56" rx="13" ry="9.5" fill="#fff"/>`
        : `<ellipse cx="50" cy="55" rx="12" ry="9" fill="${light ? "#F3EEE6" : shade(c, 1.15)}"/>`;
      const lx = long ? 32 : 38, rx = long ? 74 : 62, ly = shortLeg ? 91 : 90, lry = shortLeg ? 3.6 : 5;
      body = `${tail}
        ${blob(long ? 54 : 50, 76, long ? 32 : 24, 17, fl, c, cD)}${spot([[40, 74, 4.4], [60, 80, 3.4], [70, 72, B === "dalmatian" ? 3 : 0]])}${stripes(["M40 62 Q38 72 42 82", "M52 60 Q50 72 54 84", "M64 62 Q62 72 66 82"])}
        ${white ? `<ellipse cx="50" cy="76" rx="10" ry="11" fill="#fff"/>` : ""}
        <ellipse cx="${lx}" cy="${ly}" rx="7.5" ry="${lry}" fill="${c}" ${ol}/><ellipse cx="${rx}" cy="${ly}" rx="7.5" ry="${lry}" fill="${c}" ${ol}/>${sock([[lx, 90], [rx, 90]])}
        ${behind ? ears[earK] : ""}
        ${B === "poodle" ? blob(50, 22, 12, 8, 1, c, cD) : ""}
        ${blob(50, 44, 26, 24, fl, c, cD)}${patch(40, 41)}${spot([[63, 32, 3.6], [36, 34, B === "dalmatian" ? 2.6 : 0]])}
        ${behind ? "" : ears[earK]}
        ${muzzle}
        ${eyes(40, 60, 42, B === "pug" ? 4.8 : 4.2, eyeC)}${cheeks(32, 68, 52)}<ellipse cx="50" cy="51" rx="4.4" ry="3.2" fill="${ink}"/><circle cx="48.6" cy="50" r="1.1" fill="#fff"/>
        <path d="M45 56 Q50 61 55 56" stroke="${B === "pug" ? "#fff" : ink}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M48 58 Q48 64 50.5 64 Q53 64 52.6 58Z" fill="#FF7B8A"/>`;
    }
  }
  // Fínar hárlínur á enninu gefa feldinum áferð
  if ((p.kind === "dog" || p.kind === "cat") && !["poodle", "sphynx", "pug"].includes(B) && !fl) {
    body += `<g fill="none" stroke="${cD}" stroke-width="1.2" stroke-linecap="round" opacity=".55"><path d="M45 26 Q46 23 48 22 M50 25.5 Q50.5 22.5 52 21 M55 26 Q55.5 23.5 57 22.5"/></g>`;
  }
  // Dýpt: hver hluti fær mjúkt ljós ofan frá vinstri og skugga neðst til hægri
  const id = "pg" + (n++);
  const grad = (k, col) => `<radialGradient id="${id}${k}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${shade(col, col === "#FFFFFF" ? 1 : 1.32)}"/><stop offset=".55" stop-color="${col}"/><stop offset="1" stop-color="${shade(col, col === "#FFFFFF" ? 0.88 : 0.8)}"/></radialGradient>`;
  const uses2 = c2 !== c && body.includes(`fill="${c2}"`);
  // Loðnir hlutar deila einu ljósi (annars verður hver hnoðri sér kúla)
  body = body.split(`fill="${c}" data-blob="1"`).join(`fill="url(#${id}u)"`);
  if (uses2) body = body.split(`fill="${c2}" data-blob="1"`).join(`fill="url(#${id}v)"`);
  body = body.split(` data-blob="1"`).join("");
  body = body.split(`fill="${c}"`).join(`fill="url(#${id}a)"`);
  if (uses2) body = body.split(`fill="${c2}"`).join(`fill="url(#${id}b)"`);
  const ugrad = (k, col) => `<radialGradient id="${id}${k}" gradientUnits="userSpaceOnUse" cx="38" cy="30" r="72"><stop offset="0" stop-color="${shade(col, col === "#FFFFFF" ? 1 : 1.3)}"/><stop offset=".55" stop-color="${col}"/><stop offset="1" stop-color="${shade(col, col === "#FFFFFF" ? 0.86 : 0.78)}"/></radialGradient>`;
  const defs = `<defs>${grad("a", c)}${ugrad("u", c)}${uses2 ? grad("b", c2) + ugrad("v", c2) : ""}<radialGradient id="${id}s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1E2340" stop-opacity=".22"/><stop offset="1" stop-color="#1E2340" stop-opacity="0"/></radialGradient></defs>`;
  // Mjúkar „leir“-brúnir í stað harðra útlína, og þrívíddarbirta yfir allt dýrið
  // Flati stíllinn: skýrar blekútlínur á hverjum hluta; þrívídd: mjúkar leirbrúnir
  body = want3d() ? body.replace(new RegExp(`stroke="${cD}"(?! stroke-opacity)`, "g"), `stroke="${cD}" stroke-opacity=".4"`)
    : body.replace(new RegExp(`stroke="${cD}"`, "g"), `stroke="#10231B" stroke-opacity=".8"`);
  let inner = `<g filter="url(#${id}c)">${body}</g>`;
  // Þrívídd: tilbúin mynd ef hún er til, annars gamla teikningin þar til hún er klár
  if (use3d()) {
    start3d();
    const fish = p.kind === "fish";
    const k = "pet1" + JSON.stringify([p.kind || "dog", B, fl, p.color || "", p.pattern || ""]), url = got3(k);
    const cam = fish ? [0, -.02, 1.55] : PET_CAM;
    const bowl = fish ? `<circle cx="50" cy="52" r="40" fill="#E3F3FF" stroke="#B8DDF5" stroke-width="2"/><path d="M14 78 Q50 70 86 78 L86 90 L14 90Z" fill="#CBE8F9" opacity=".8"/><ellipse cx="34" cy="30" rx="10" ry="6" fill="#fff" opacity=".6" transform="rotate(-30 34 30)"/>` : "";
    if (url) inner = `${bowl}<image class="av3d${fish ? " pswim" : ""}" width="100" height="100" href="${url}"/>`;
    else { ask3o(k, () => petObjs(p, B, fl), cam); inner = `<g data-k3="${k.replace(/"/g, "&quot;")}" data-sz="${size}"${fish ? ' data-c3="pswim"' : ""}>${known(k) ? "" : ph3(fish ? [[50, 54, 17, 11, c]] : p.kind === "bird" ? [[50, 62, 20, 22, c], [50, 38, 15, 14, c]] : [[50, 70, 26, 18, c], [50, 44, 22, 20, c]])}</g>`; if (fish) inner = bowl + inner; }
  }
  const out = `<svg class="pet-svg" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${defs}<defs>${clayF(id + "c", 2.6, 3.4)}</defs><ellipse class="pshadow" cx="50" cy="94.5" rx="32" ry="5.5" fill="url(#${id}s)"/><g class="pbreath">${inner}</g></svg>`;
  return want3d() ? out : flatSVG(out);
}

// Hvað segir gæludýrið (eða lukkufígúran)? Alltaf jákvætt.
export function petLine(pet, st) {
  const nm = pet.name;
  const B = breedOf(pet);
  const sound = pet.kind === "mascot" ? "" : B === "hen" ? "Gagg gagg!" : B === "mouse" ? "Píp!" : B === "unicorn" ? "✨ Hneggj!" : B === "parrot" ? `"Matur! Matur!"` :
    ({ dog: "Voff!", cat: "Mjá!", rabbit: "*nart nart*", hamster: "*tíst*", bird: "Tíst tíst!", fish: "*blúbb*", turtle: "Hæ hæ…", horse: "Hneggj!", pot: "Blúbb blúbb!" }[pet.kind] || "");
  const s = sound ? sound + " " : "";
  if (st.all) return `${s}Allir búnir að svara! Jibbí! 🎉`;
  if (st.menu) return `${s}Mmm… ${st.menu} í kvöld! 😋`;
  if (st.n >= 4) return `${s}${st.n} í mat, ég hlakka svo til!`;
  if (st.n > 0) return `${s}Hverjir fleiri koma? 👀`;
  if (pet.kind === "mascot") return `Hæ! Ég er ${nm}. Hverjir koma í mat í kvöld? 🍽️`;
  return pet.kind === "pot" ? "Ég er Potti! Hverjir koma í mat? 🍲" : `${s}${nm} bíður spennt eftir kvöldinu!`;
}

