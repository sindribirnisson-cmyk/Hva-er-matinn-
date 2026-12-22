import { clayF } from "./avatar.js";
import { want3d, flatSVG } from "./flat.js";
import { use3d, got3, ask3o, start3d, known, ph3 } from "./avatar3d.js";
import { mascotObjs, MASCOT_CAM } from "./mascot3d.js";
// Krúttkarakterar: fjölskyldur án gæludýrs fá sinn eigin karakter sem er hvorki manneskja né alvöru dýr.
// Allir karakterarnir eru frumsamdir fyrir appið (engar eftirlíkingar af teiknimyndapersónum).
// Teiknað sem SVG. Karakterinn er geymdur sem { type, color, deco, name }.

export const MASCOTS = {
  cloud:    { label: "Skýjahnoðri",   color: 0 },
  dragon:   { label: "Drekaungi",     color: 3 },
  dumpling: { label: "Bollukrútt",    color: 6 },
  plush:    { label: "Tuskubangsi",   color: 5 },
  ghost:    { label: "Draugsi",       color: 0 },
  sock:     { label: "Sokkaskrímsli", color: 2 },
  monster:  { label: "Loðskrímsli",   color: 8 },
  star:     { label: "Stjörnukrútt",  color: 4 },
  slime:    { label: "Slímkúla",      color: 3 },
  mushroom: { label: "Sveppakrútt",   color: 7 },
  toast:    { label: "Ristað brauð",  color: 6 },
  pot:      { label: "Potti",         color: 1 }
};
export const MASCOT_COLORS = ["#FFFFFF", "#34C38F", "#FF8FB8", "#7BD3A8", "#FFD45C", "#C9925E", "#F6E3C0", "#FF6B5A", "#7BC3FF", "#B79CFF"];
export const MASCOT_DECO = { none: "Ekkert", bow: "Slaufa", crown: "Kóróna", chef: "Kokkahúfa", party: "Partýhattur", flower: "Blóm", scarf: "Trefill", leaf: "Laufblað" };
export const MASCOT_NAMES = ["Lúlli", "Bína", "Gógó", "Dúddi", "Fía", "Mosi", "Lóa", "Bubbi", "Sóla", "Tumi", "Rúna", "Pési", "Gulla", "Nonni", "Dísa", "Bósi", "Mæja", "Skotta", "Hnoðri", "Krúsi", "Bolla", "Snúlli", "Pippa", "Dúlla"];

const ink = "#2B2033";
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f))));
  return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
}
// Stór glansandi augu sem blikka
const eyes = (x1, x2, y, r = 5) => `<g class="peye">${[x1, x2].map(x => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="${ink}"/><ellipse cx="${x}" cy="${y + r * 0.42}" rx="${r * 0.7}" ry="${r * 0.5}" fill="#4F7FA8" opacity=".5"/><ellipse cx="${x}" cy="${y + r * 0.58}" rx="${r * 0.4}" ry="${r * 0.26}" fill="#8EC3E8" opacity=".45"/><ellipse cx="${x - r * 0.34}" cy="${y - r * 0.42}" rx="${r * 0.44}" ry="${r * 0.36}" transform="rotate(-25 ${x - r * 0.34} ${y - r * 0.42})" fill="#fff"/><circle cx="${x + r * 0.42}" cy="${y + r * 0.42}" r="${r * 0.17}" fill="#fff"/><circle cx="${x + r * 0.08}" cy="${y - r * 0.62}" r="${r * 0.1}" fill="#fff" opacity=".8"/><path d="M${x - r * 0.62} ${y + r * 0.62} Q${x} ${y + r * 1.05} ${x + r * 0.62} ${y + r * 0.62}" stroke="#fff" stroke-opacity=".28" stroke-width="${r * 0.14}" fill="none" stroke-linecap="round"/>`).join("")}</g>`;
// Mjúkur kinnroði: þrjú lög sem dofna út í brúnirnar, og örlítill glampi
const blush = (x1, x2, y) => [x1, x2].map(x => `<ellipse cx="${x}" cy="${y}" rx="6.4" ry="3.9" fill="#FF8FA3" opacity=".22"/><ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="#FF8FA3" opacity=".3"/><ellipse cx="${x}" cy="${y}" rx="3.4" ry="2" fill="#FF7B95" opacity=".3"/><circle cx="${x + 1.6}" cy="${y - 1}" r=".9" fill="#fff" opacity=".7"/>`).join("");
const mouth = (x, y, happy) => happy
  ? `<path d="M${x - 5} ${y} Q${x} ${y} ${x + 5} ${y} Q${x + 4.5} ${y + 7} ${x} ${y + 7} Q${x - 4.5} ${y + 7} ${x - 5} ${y}Z" fill="${ink}"/><path d="M${x - 3} ${y + 4.5} Q${x} ${y + 2.5} ${x + 3} ${y + 4.5} Q${x + 2} ${y + 6.5} ${x} ${y + 6.5} Q${x - 2} ${y + 6.5} ${x - 3} ${y + 4.5}Z" fill="#FF7B8A"/>`
  : `<path d="M${x - 4} ${y} Q${x} ${y + 4.5} ${x + 4} ${y}" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
const face = (cx, y, happy, gap = 10, r = 5) => eyes(cx - gap, cx + gap, y, r) + blush(cx - gap - 6, cx + gap + 6, y + 8) + mouth(cx, y + 7, happy);
const arms = (c, y, wave) => `<path d="M24 ${y} Q16 ${y + 2} 14 ${y + 8}" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/><path class="${wave ? "marm" : ""}" d="M76 ${y} Q86 ${y - 4} 88 ${y - 12}" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`;

// Skraut ofan á höfuðið. top = hæsti punktur höfuðsins
function deco(k, top, c) {
  const y = top;
  return {
    bow: `<g transform="translate(64 ${y + 6}) rotate(15)"><path d="M0 0 Q-11 -9 -12 0 Q-11 9 0 0Z M0 0 Q11 -9 12 0 Q11 9 0 0Z" fill="#FF6B9A"/><path d="M-2 -1 Q-9 -6 -10 -1 M2 -1 Q9 -6 10 -1" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M0 0 Q-7 5 -11 2 M0 0 Q7 5 11 2" stroke="#C93A6A" stroke-opacity=".45" stroke-width="1.4" fill="none"/><circle r="3.4" fill="#E04A7C"/><circle cx="-1" cy="-1.2" r="1.1" fill="#fff" opacity=".6"/></g>`,
    crown: `<path d="M38 ${y + 4} L39 ${y - 12} L45 ${y - 5} L50 ${y - 15} L55 ${y - 5} L61 ${y - 12} L62 ${y + 4}Z" fill="#FFC845" stroke="#E0A020" stroke-width="1.6" stroke-linejoin="round"/><path d="M38.6 ${y + 0.5} H61.4 V${y + 4} H38.6Z" fill="#E8A92A"/><path d="M41 ${y - 6} L41.6 ${y - 1} M48 ${y - 8} L48.4 ${y - 2}" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" stroke-linecap="round"/><circle cx="50" cy="${y - 3}" r="2.4" fill="#FF6B4A"/><circle cx="43" cy="${y - 1.5}" r="1.5" fill="#2F7DF6"/><circle cx="57" cy="${y - 1.5}" r="1.5" fill="#13A26B"/><circle cx="49.3" cy="${y - 3.8}" r=".8" fill="#fff" opacity=".8"/><circle cx="39" cy="${y - 12}" r="1.6" fill="#FFE08A"/><circle cx="50" cy="${y - 15}" r="1.8" fill="#FFE08A"/><circle cx="61" cy="${y - 12}" r="1.6" fill="#FFE08A"/>`,
    chef: `<rect x="38" y="${y - 6}" width="24" height="10" rx="2" fill="#fff" stroke="#E2E2EA" stroke-width="1.2"/><g fill="#fff" stroke="#E2E2EA" stroke-width="1.2"><circle cx="42" cy="${y - 10}" r="7"/><circle cx="50" cy="${y - 14}" r="8.5"/><circle cx="58" cy="${y - 10}" r="7"/></g><rect x="39" y="${y - 9}" width="22" height="6" fill="#fff"/><path d="M39 ${y + 1} H61" stroke="#E2E2EA" stroke-width="1.2"/><path d="M45 ${y - 5} V${y + 3} M50 ${y - 6} V${y + 3} M55 ${y - 5} V${y + 3}" stroke="#ECECF2" stroke-width="1.2"/><circle cx="47" cy="${y - 17}" r="2.4" fill="#fff"/><ellipse cx="57" cy="${y - 6}" rx="5" ry="2" fill="#EEEEF4" opacity=".8"/>`,
    party: `<path d="M41 ${y + 3} L50 ${y - 22} L59 ${y + 3}Z" fill="#2F7DF6"/><path d="M50 ${y - 22} L59 ${y + 3} L54 ${y + 3}Z" fill="#1E5FC8" opacity=".55"/><path d="M44 ${y - 4} L56 ${y - 4} M46.5 ${y - 12} L53.5 ${y - 12}" stroke="#FFC845" stroke-width="2.6"/><path d="M46 ${y - 8} L48.5 ${y - 16}" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/><circle cx="50" cy="${y - 22}" r="4.2" fill="#FFC845"/><circle cx="48.8" cy="${y - 23.2}" r="1.4" fill="#fff" opacity=".7"/>`,
    flower: `<g transform="translate(62 ${y + 4})">${[0, 72, 144, 216, 288].map(r => `<ellipse rx="3.6" ry="6" transform="rotate(${r}) translate(0 -4.6)" fill="#FFB3D1"/>`).join("")}<circle r="3.4" fill="#FFC845"/></g>`,
    leaf: `<path d="M50 ${y + 2} Q48 ${y - 8} 52 ${y - 12}" stroke="#4E9A3A" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M52 ${y - 8} Q62 ${y - 18} 68 ${y - 10} Q60 ${y - 2} 52 ${y - 8}Z" fill="#7BC96F"/>`,
    scarf: ""
  }[k] || "";
}
const scarf = (y, on) => on ? `<path d="M26 ${y} Q50 ${y + 8} 74 ${y} L74 ${y + 7} Q50 ${y + 15} 26 ${y + 7}Z" fill="#FF6B5A"/><path d="M62 ${y + 8} L66 ${y + 22} L72 ${y + 20} L68 ${y + 7}Z" fill="#E8413B"/><path d="M30 ${y + 3} V${y + 9} M38 ${y + 5} V${y + 11} M46 ${y + 6} V${y + 12}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>` : "";

let n = 0;
export function mascotSVG(m, size = 72, opts = {}) {
  m = m || {};
  const type = MASCOTS[m.type] ? m.type : "cloud";
  const c = MASCOT_COLORS[m.color != null ? m.color : MASCOTS[type].color] || MASCOT_COLORS[0];
  const cD = shade(c, c === "#FFFFFF" ? 0.85 : 0.8), cL = shade(c, 1.35);
  const ol = want3d() ? `stroke="${cD}" stroke-width="2" stroke-opacity=".4"` : `stroke="#10231B" stroke-width="1.8" stroke-opacity=".9"`;
  const happy = !!opts.happy, d = m.deco || "none", id = "ms" + (n++);
  let body = "", top = 20, neck = 0;
  switch (type) {
    case "cloud": {
      const puffs = [[30, 58, 16], [44, 44, 18], [60, 42, 17], [72, 56, 15], [50, 64, 22], [34, 70, 12], [68, 70, 12]];
      body = `<g fill="${c}">${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" stroke="${cD}" stroke-width="2"/>`).join("")}${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>
        <ellipse cx="44" cy="38" rx="8" ry="4" fill="#fff" opacity=".6"/>${face(51, 56, happy)}
        <g class="mrain" fill="#7BC3FF"><path d="M30 86 Q28 90 30 92 Q32 90 30 86Z"/><path d="M70 88 Q68 92 70 94 Q72 92 70 88Z"/></g>`;
      top = 26; neck = 74;
      break;
    }
    case "dragon":
      body = `<path class="mtail" d="M70 78 Q90 80 88 64 L94 60 L86 58 Q84 70 70 70Z" fill="${c}" ${ol} stroke-linejoin="round"/>
        <g fill="${cL}" ${ol}><path class="mwing" d="M26 52 Q8 40 10 60 Q16 58 18 64 Q22 58 28 62Z"/><path class="mwing r" d="M74 52 Q92 40 90 60 Q84 58 82 64 Q78 58 72 62Z"/></g>
        <ellipse cx="50" cy="62" rx="27" ry="29" fill="${c}" ${ol}/><ellipse cx="50" cy="72" rx="16" ry="16" fill="${shade(c, 1.5)}"/>
        <path d="M42 62 H58 M40 69 H60 M42 76 H58" stroke="${cD}" stroke-width="1.4" opacity=".5"/>
        <g fill="#FFE7A8" stroke="#E0B45A" stroke-width="1.4" stroke-linejoin="round"><path d="M36 38 L32 24 L42 34Z"/><path d="M64 38 L68 24 L58 34Z"/></g>
        <g fill="${cD}"><path d="M50 33 L46 27 L54 27Z"/></g>
        ${face(50, 52, happy)}<g fill="${cD}"><circle cx="47" cy="58.5" r="1"/><circle cx="53" cy="58.5" r="1"/></g>
        <ellipse cx="38" cy="91" rx="8" ry="4.6" fill="${c}" ${ol}/><ellipse cx="62" cy="91" rx="8" ry="4.6" fill="${c}" ${ol}/>`;
      top = 33; neck = 78;
      break;
    case "dumpling":
      body = `<path d="M16 78 Q14 46 50 34 Q86 46 84 78 Q84 90 50 90 Q16 90 16 78Z" fill="${c}" ${ol}/>
        <path d="M38 38 Q42 46 40 52 M50 34 Q52 44 50 52 M62 38 Q58 46 60 52" stroke="${cD}" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M46 30 Q50 24 54 30 Q50 34 46 30Z" fill="${c}" ${ol}/>
        <ellipse cx="30" cy="62" rx="7" ry="4" fill="#fff" opacity=".5"/>${face(50, 64, happy, 12)}
        <g class="psteam" fill="none" stroke="#C9CDE0" stroke-width="2.4" stroke-linecap="round"><path d="M34 26 Q31 20 34 14"/><path d="M66 26 Q63 20 66 14"/></g>`;
      top = 30; neck = 84;
      break;
    case "plush":
      body = `<circle cx="28" cy="30" r="11" fill="${c}" ${ol}/><circle cx="72" cy="30" r="11" fill="${c}" ${ol}/><circle cx="28" cy="30" r="5.5" fill="${cL}"/><circle cx="72" cy="30" r="5.5" fill="${cL}"/>
        <ellipse cx="50" cy="80" rx="22" ry="16" fill="${c}" ${ol}/><ellipse cx="50" cy="82" rx="12" ry="10" fill="${cL}"/>
        <path d="M44 78 Q50 74 56 78 Q50 88 44 78Z" fill="#FF7B8A"/><path d="M42 74 L46 76 M58 74 L54 76" stroke="${ink}" stroke-width="1" opacity=".5"/>
        ${arms(c, 74, true)}
        <ellipse cx="50" cy="48" rx="28" ry="25" fill="${c}" ${ol}/>
        <ellipse cx="50" cy="58" rx="11" ry="8" fill="${cL}"/><ellipse cx="50" cy="54" rx="4" ry="3" fill="${ink}"/><ellipse cx="48.8" cy="53" rx="1.4" ry=".9" fill="#fff" opacity=".7"/><path d="M50 24 Q49 32 50 40 M50 66 Q51 70 50 74" stroke="${cD}" stroke-width="1.3" stroke-dasharray="2.2 2" fill="none" stroke-linecap="round" opacity=".8"/>
        ${eyes(39, 61, 45, 4.6)}${blush(31, 69, 55)}${happy ? mouth(50, 59, 1) : `<path d="M46 59 Q50 63 54 59" stroke="${ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`}
        <path d="M64 30 L66 34 M68 28 L68 33 M72 30 L70 34" stroke="${cD}" stroke-width="1.4" stroke-linecap="round"/>
        <ellipse cx="36" cy="93" rx="8" ry="4.4" fill="${c}" ${ol}/><ellipse cx="64" cy="93" rx="8" ry="4.4" fill="${c}" ${ol}/>`;
      top = 24; neck = 70;
      break;
    case "ghost":
      body = `<path d="M22 54 Q22 20 50 20 Q78 20 78 54 L78 86 Q72 80 66 88 Q60 80 54 88 Q48 80 42 88 Q36 80 30 88 Q26 80 22 86Z" fill="${c}" ${ol} stroke-linejoin="round" opacity=".95"/>
        <ellipse cx="38" cy="30" rx="8" ry="4" fill="#fff" opacity=".7"/>
        ${arms(c, 60, true).replace(/stroke-width="6"/g, 'stroke-width="7"')}${face(50, 48, happy)}`;
      top = 20; neck = 66;
      break;
    case "sock":
      body = `<path d="M30 16 H62 V58 Q62 66 70 70 Q86 76 82 88 Q78 96 62 92 L40 86 Q30 82 30 70Z" fill="${c}" ${ol} stroke-linejoin="round"/>
        <rect x="28" y="12" width="36" height="10" rx="4" fill="#fff" ${ol}/><path d="M30 28 H62 M30 34 H62" stroke="#fff" stroke-width="3.4"/>
        <path d="M70 70 Q86 76 82 88 Q78 96 62 92 Q72 84 70 70Z" fill="#fff" opacity=".85"/>
        <g class="peye"><circle cx="38" cy="48" r="6" fill="#fff" stroke="${ink}" stroke-width="1.6"/><circle cx="54" cy="48" r="6" fill="#fff" stroke="${ink}" stroke-width="1.6"/><circle cx="39" cy="49" r="3" fill="${ink}"/><circle cx="55" cy="49" r="3" fill="${ink}"/></g>
        <path d="M33 41 L35 45 M38 40 V44 M43 41 L41 45" stroke="${ink}" stroke-width="1" opacity=".5"/>
        ${blush(33, 59, 58)}${mouth(46, 60, happy)}`;
      top = 12; neck = 0;
      break;
    case "monster": {
      const k = 20, pts = Array.from({ length: k }, (_, i) => { const t = i / k * 2 * Math.PI; return [50 + Math.cos(t) * 30, 58 + Math.sin(t) * 30]; });
      const fur = st => pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6"${st}/>`).join("");
      body = `<g fill="${c}">${fur(` stroke="${cD}" stroke-width="2"`)}${fur("")}<circle cx="50" cy="58" r="30"/></g>
        <g fill="#FFF4DC" stroke="#D8C49A" stroke-width="1.4"><path d="M32 32 Q26 18 34 14 Q34 24 40 30Z"/><path d="M68 32 Q74 18 66 14 Q66 24 60 30Z"/></g>
        ${face(50, 54, happy, 11, 5.6)}<path d="M44 61 L46 64 L48 61 M52 61 L54 64 L56 61" fill="#fff" stroke="none"/>
        <ellipse cx="38" cy="92" rx="8" ry="4.4" fill="${cD}"/><ellipse cx="62" cy="92" rx="8" ry="4.4" fill="${cD}"/>`;
      top = 28; neck = 82;
      break;
    }
    case "star":
      body = `<path d="M50 12 L61 38 L89 40 L68 58 L75 86 L50 71 L25 86 L32 58 L11 40 L39 38Z" fill="${c}" ${ol} stroke-linejoin="round"/>
        <path d="M50 20 L57 37" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>
        ${face(50, 50, happy, 9, 4.6)}
        <g class="mspark" fill="${c}"><path d="M86 16 l1.4 3 l3 .4 l-2.2 2 l.6 3 l-2.8 -1.5 l-2.8 1.5 l.6 -3 l-2.2 -2 l3 -.4Z"/><circle cx="14" cy="20" r="2"/><circle cx="88" cy="74" r="1.6"/></g>`;
      top = 18; neck = 0;
      break;
    case "slime":
      body = `<path d="M50 14 Q60 30 76 46 Q90 64 82 80 Q74 92 50 92 Q26 92 18 80 Q10 64 24 46 Q40 30 50 14Z" fill="${c}" ${ol} opacity=".92"/>
        <path d="M32 50 Q28 60 32 70" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="36" cy="42" r="3" fill="#fff" opacity=".7"/>
        <g fill="${cD}" opacity=".5"><circle cx="66" cy="76" r="3"/><circle cx="60" cy="84" r="2"/></g>
        ${face(51, 62, happy)}`;
      top = 22; neck = 0;
      break;
    case "mushroom":
      body = `<path d="M34 54 H66 L64 86 Q50 92 36 86Z" fill="#FFF4E3" stroke="#E6D3B8" stroke-width="2"/>
        <path d="M12 56 Q12 18 50 16 Q88 18 88 56 Q50 64 12 56Z" fill="${c}" ${ol}/>
        <g fill="#fff"><circle cx="32" cy="36" r="6"/><circle cx="54" cy="28" r="5"/><circle cx="72" cy="42" r="6.4"/><circle cx="44" cy="48" r="3.4"/></g>
        ${eyes(43, 57, 68, 4.2)}${blush(37, 63, 76)}${mouth(50, 74, happy)}`;
      top = 16; neck = 0;
      break;
    case "toast":
      body = `<path d="M22 44 Q12 40 14 28 Q18 14 34 16 Q42 10 50 14 Q58 10 66 16 Q82 14 86 28 Q88 40 78 44 L78 86 Q78 92 72 92 H28 Q22 92 22 86Z" fill="${shade(c, 0.85)}" stroke="${shade(c, 0.65)}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M28 46 Q20 42 22 32 Q24 22 36 24 Q42 18 50 21 Q58 18 64 24 Q76 22 78 32 Q80 42 72 46 L72 84 Q72 86 70 86 H30 Q28 86 28 84Z" fill="${shade(c, 1.25)}"/>
        <rect x="40" y="30" width="20" height="13" rx="3" fill="#FFD45C" stroke="#E0A020" stroke-width="1.2"/><path d="M44 34 H52" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>
        ${face(50, 58, happy, 11)}`;
      top = 14; neck = 0;
      break;
    case "pot":
      body = `<g class="psteam" fill="none" stroke="#C9CDE0" stroke-width="3" stroke-linecap="round"><path d="M38 20 Q34 13 38 6"/><path d="M50 18 Q46 11 50 4"/><path d="M62 20 Q58 13 62 6"/></g>
        <rect x="12" y="44" width="12" height="7" rx="3.5" fill="${cD}"/><rect x="76" y="44" width="12" height="7" rx="3.5" fill="${cD}"/>
        <path d="M20 40 H80 V74 Q80 90 64 90 H36 Q20 90 20 74Z" fill="${c}" ${ol}/><path d="M26 46 V72" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/>
        <g class="plid"><rect x="16" y="32" width="68" height="10" rx="5" fill="${cL}" ${ol}/><rect x="44" y="24" width="12" height="9" rx="4" fill="${cD}"/></g>
        ${face(50, 60, happy, 10, 4.6)}`;
      top = 24; neck = 0;
      break;
  }
  const dk = d === "scarf" ? "" : deco(d, top, c);
  // Mjúk „tuskudýra“-áferð: hver hluti fær ljós ofan frá vinstri og skugga neðst
  const white = c === "#FFFFFF";
  const gr = (k, col, hi, lo) => `<radialGradient id="${id}${k}" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="${shade(col, hi)}"/><stop offset=".5" stop-color="${col}"/><stop offset="1" stop-color="${shade(col, lo)}"/></radialGradient>`;
  body = body.split(`fill="${c}"`).join(`fill="url(#${id}g)"`).split(`fill="${cL}"`).join(`fill="url(#${id}l)"`);
  const mdefs = `<defs>${gr("g", c, white ? 1 : 1.3, white ? 0.86 : 0.8)}${gr("l", cL, 1.15, 0.88)}<radialGradient id="${id}sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1E2340" stop-opacity=".24"/><stop offset="1" stop-color="#1E2340" stop-opacity="0"/></radialGradient></defs>`;
  let inner = `<g filter="url(#${id}c)">${body}${scarf(neck - 4, d === "scarf" && neck)}${dk}</g>`;
  // Þrívídd: tilbúin mynd ef hún er til, annars gamla teikningin þar til hún er klár
  if (use3d()) {
    start3d();
    const k = "m1" + JSON.stringify([type, c, d, happy ? 1 : 0]), url = got3(k);
    if (url) inner = `<image class="av3d" x="-5" y="-5" width="110" height="110" href="${url}"/>`;
    else { ask3o(k, () => mascotObjs(type, c, d, happy), MASCOT_CAM); inner = `<g data-k3="${k.replace(/"/g, "&quot;")}" data-sz="${size}" data-box="-5">${known(k) ? "" : ph3([[50, 58, 32, 34, c]])}</g>`; }
  }
  const w = opts.wear; // föt úr krutt.js: { back, over, sweater }
  if (w) inner = w.back + inner + (w.sweater ? w.sweater(body) : "") + w.over;
  const out = `<svg class="mascot-svg${opts.anim === false ? "" : " anim"}" width="${size}" height="${size}" viewBox="0 0 100 100" overflow="visible" aria-hidden="true">${mdefs}<defs>${clayF(id + "c", 2.8, 3.6)}</defs><ellipse cx="50" cy="95.5" rx="30" ry="5" fill="url(#${id}sh)"/><g class="mbody" id="${id}">${inner}</g></svg>`;
  return want3d() ? out : flatSVG(out);
}

export function randomMascot(seed) {
  let s = 7; for (const ch of String(seed == null ? Math.random() : seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const r = seed == null ? Math.random : () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const types = Object.keys(MASCOTS), decos = Object.keys(MASCOT_DECO);
  const type = types[Math.floor(r() * types.length)];
  return {
    type,
    color: r() < 0.5 ? MASCOTS[type].color : Math.floor(r() * MASCOT_COLORS.length),
    deco: r() < 0.5 ? "none" : decos[1 + Math.floor(r() * (decos.length - 1))],
    name: MASCOT_NAMES[Math.floor(r() * MASCOT_NAMES.length)]
  };
}
