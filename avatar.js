// Fígúrur: hver og einn býr til sína eigin. Teiknað sem SVG, engar myndaskrár.
// Krúttlegur stíll: stórt höfuð, stór augu með glampa, nef, augabrúnir, rjóðar kinnar.
// Fígúran er geymd sem lítill hlutur, t.d. { skin: 2, hair: "short", hat: "chef", ... }.
// Eldri fígúrur (með "acc") virka áfram.

import { use3d, key3, got3, ask3, start3d, known, ph3 } from "./avatar3d.js";
import { want3d, outlineF, softF, STYLE, flatSVG, INK } from "./flat.js";
import { SCENES, SCENE_LABEL, sceneSVG } from "./scenes.js";

export const AV = {
  skin:      ["#FFE7D6", "#FFDCC2", "#F8CDA8", "#EDB48B", "#DDA176", "#CF9168", "#B27650", "#8E5B3C", "#6E4430", "#B9E3FF", "#D8C8FF", "#C5F0C8"],
  hairColor: ["#2E2228", "#4A3328", "#6B4530", "#9A5B2E", "#C27A3A", "#E3B24F", "#F2D88A", "#E0663F", "#B93A2E", "#E8E4DC", "#8E8E9E", "#7B5CFF", "#FF7BB5", "#3BB39A", "#2F7DF6", "#FF9F45"],
  eyeColor:  ["#3B2A22", "#6B4A2E", "#3C7FD0", "#3E9A62", "#8E7A3A", "#6E7787", "#7B5CFF"],
  shirt:     ["#6C4DF6", "#13A26B", "#2F7DF6", "#F08A1C", "#FF6B4A", "#FF7BB5", "#FFC845", "#1E2340", "#E8E4DC", "#3BB39A", "#B93A2E", "#8E8E9E"],
  bg:        ["#FFE49A", "#BDEBD3", "#BFE3FF", "#FFD9B5", "#FFC9D6", "#FFF0B3", "#F4CDEB", "#C6EEE4", "#F3E3C7", "#10231B"],
  hair:      ["short", "swoop", "sidepart", "buzz", "spiky", "mohawk", "afro", "curly", "wavy", "bob", "long", "ponytail", "pigtails", "braids", "bun", "topknot", "none"],
  brows:     ["soft", "thick", "arched", "raised", "cross", "none"],
  eyes:      ["big", "lashes", "sparkle", "happy", "wink", "sleepy", "stars", "hearts", "dots"],
  nose:      ["button", "dot", "round", "long", "none"],
  mouth:     ["smile", "grin", "teeth", "gap", "cat", "o", "tongue", "smirk", "braces", "lips"],
  cheeks:    ["blush", "freckles", "both", "none"],
  beard:     ["none", "stubble", "mustache", "curly", "beard", "goatee"],
  glasses:   ["none", "round", "square", "sun", "hearts", "stars", "monocle"],
  hat:       ["none", "cap", "backcap", "beanie", "santa", "crown", "tiara", "party", "wizard", "chef", "viking", "bunny", "cat", "flowers", "headphones", "bandana", "cowboy", "tophat"],
  extra:     ["none", "bow", "flower", "earrings", "star", "bandaid", "paint", "heart"],
  outfit:    ["tee", "hoodie", "stripes", "lopi", "collar", "overalls", "dress", "jersey", "tie"],
  bgPattern: [...SCENES, "plain", "dots", "stars", "hearts", "stripes"]
};
export const AV_LABEL = {
  hair:  { short: "Stutt", swoop: "Toppur", sidepart: "Skipt", buzz: "Snoðað", spiky: "Broddar", mohawk: "Hanakambur", afro: "Afró", curly: "Krullur", wavy: "Liðað", bob: "Drengjakoll", long: "Sítt", ponytail: "Tagl", pigtails: "Tíkó", braids: "Fléttur", bun: "Snúður", topknot: "Hnútur", none: "Ekkert" },
  brows: { soft: "Mjúkar", thick: "Þykkar", arched: "Bogi", raised: "Hissa", cross: "Ákveðnar", none: "Engar" },
  eyes:  { big: "Stór", lashes: "Augnhár", sparkle: "Glitur", happy: "Glöð", wink: "Blikk", sleepy: "Syfjuð", stars: "Stjörnur", hearts: "Hjörtu", dots: "Punktar" },
  nose:  { button: "Takki", dot: "Punktur", round: "Kringlótt", long: "Langt", none: "Ekkert" },
  mouth: { smile: "Bros", grin: "Hlátur", teeth: "Tennur", gap: "Tannlaus", cat: "Kisa", o: "Vá", tongue: "Tunga", smirk: "Glott", braces: "Spangir", lips: "Varalitur" },
  cheeks:{ blush: "Rjóðar", freckles: "Freknur", both: "Bæði", none: "Ekkert" },
  beard: { none: "Ekkert", stubble: "Skeggrót", mustache: "Yfirvaraskegg", curly: "Hrokkið", beard: "Skegg", goatee: "Hökutoppur" },
  glasses:{ none: "Engin", round: "Kringlótt", square: "Ferköntuð", sun: "Sólgleraugu", hearts: "Hjörtu", stars: "Stjörnur", monocle: "Einglyrni" },
  hat:   { none: "Ekkert", cap: "Derhúfa", backcap: "Öfug derhúfa", beanie: "Lambhúshetta", santa: "Jólahúfa", crown: "Kóróna", tiara: "Tíara", party: "Partýhattur", wizard: "Galdrahattur", chef: "Kokkahúfa", viking: "Víkingahjálmur", bunny: "Kanínueyru", cat: "Kisueyru", flowers: "Blómakrans", headphones: "Heyrnartól", bandana: "Klútur", cowboy: "Kúrekahattur", tophat: "Pípuhattur" },
  extra: { none: "Ekkert", bow: "Slaufa", flower: "Blóm", earrings: "Eyrnalokkar", star: "Stjörnuspenna", bandaid: "Plástur", paint: "Andlitsmálning", heart: "Hjarta" },
  outfit:{ tee: "Bolur", hoodie: "Hettupeysa", stripes: "Röndótt", lopi: "Lopapeysa", collar: "Skyrta", overalls: "Smekkbuxur", dress: "Kjóll", jersey: "Treyja", tie: "Bindi" },
  bgPattern: { ...SCENE_LABEL, plain: "Einlitt", dots: "Doppur", stars: "Stjörnur", hearts: "Hjörtu", stripes: "Rendur" }
};

// Sama tilviljun fyrir sama fræ (svo hver og einn fái alltaf sömu sjálfgefnu fígúru).
function rng(seed) { let s = 7; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function randomAvatar(seed, wild) {
  const r = seed == null ? Math.random : rng(seed), pick = a => a[Math.floor(r() * a.length)], idx = (a, n) => Math.floor(r() * (n || a.length));
  const maybe = (p, a, d) => r() < p ? pick(a) : d;
  return {
    skin: idx(AV.skin, wild ? 12 : 9), hairColor: idx(AV.hairColor, wild ? 16 : 11), eyeColor: idx(AV.eyeColor, 6), shirt: idx(AV.shirt), bg: idx(AV.bg, 9),
    hair: pick(AV.hair.slice(0, 16)), brows: pick(["soft", "soft", "thick", "arched", "raised"]),
    eyes: pick(["big", "big", "lashes", "sparkle", "happy", "dots"]), nose: pick(["button", "button", "dot", "round"]),
    mouth: pick(["smile", "smile", "grin", "teeth", "cat", "gap"]), cheeks: pick(["blush", "blush", "freckles", "both"]),
    beard: wild ? maybe(0.15, ["stubble", "mustache", "beard", "goatee"], "none") : "none", glasses: maybe(0.25, ["round", "square", "sun"], "none"),
    hat: maybe(wild ? 0.7 : 0.35, wild ? AV.hat.slice(1) : ["cap", "beanie", "headphones", "bandana", "flowers"], "none"),
    extra: maybe(0.25, ["bow", "flower", "earrings", "star"], "none"), outfit: pick(AV.outfit), bgPattern: maybe(0.4, AV.bgPattern.filter(p => p !== "plain"), "plain")
  };
}
// Breytir eldri fígúrum (acc) yfir í nýja kerfið og fyllir í það sem vantar
export function fixAvatar(a) {
  a = { ...(a || {}) };
  if (a.acc) {
    if (a.acc === "glasses") a.glasses = a.glasses || "round";
    else if (a.acc === "bow" || a.acc === "flower") a.extra = a.extra || a.acc;
    else if (a.acc !== "none") a.hat = a.hat || a.acc;
    delete a.acc;
  }
  const d = { skin: 2, hairColor: 1, eyeColor: 0, shirt: 0, bg: 0, hair: "short", brows: "soft", eyes: "big", nose: "button", mouth: "smile", cheeks: "blush", beard: "none", glasses: "none", hat: "none", extra: "none", outfit: "tee", bgPattern: "plain" };
  return { ...d, ...a };
}

function mixC(a, b, t) {
  const p = h => [0, 2, 4].map(i => parseInt(h.slice(1 + i, 3 + i), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f))));
  return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
}

let n = 0, LASTBIG = null;
// Fígúrur við borðið eru „bakaðar“ í venjulega mynd (PNG) einu sinni og geymdar,
// svo síminn þurfi ekki að reikna birtuna aftur og aftur.
const PNG = new Map();
const figKey = (a, size, opts) => JSON.stringify([a, size, opts.crown || 0, opts.mood || 0]);
export function bakeFigs(root = document) {
  root.querySelectorAll("image.figin[data-k]").forEach(el => {
    const k = el.dataset.k; el.removeAttribute("data-k");
    if (PNG.has(k)) { if (typeof PNG.get(k) === "string") el.setAttribute("href", PNG.get(k)); return; }
    PNG.set(k, null);
    const img = new Image(), px = Math.min(512, Math.round((+el.getAttribute("width") || 40) * Math.max(5, (window.devicePixelRatio || 1) * 2.5)));
    img.onload = () => {
      try {
        const c = document.createElement("canvas"); c.width = c.height = px;
        c.getContext("2d").drawImage(img, 0, 0, px, px);
        const u = c.toDataURL("image/png"); PNG.set(k, u);
        document.querySelectorAll("image.figin").forEach(x => { if (x.getAttribute("href") === img.src) x.setAttribute("href", u); });
      } catch (e) { PNG.delete(k); }
    };
    img.src = el.getAttribute("href");
  });
}
// Leir-/vínyláferð eins og í þrívíddarteikningum: mjúk birta ofan frá vinstri, skuggi á brúnum og mjúkur gljái.
// Unnið úr útlínu hvers hluta (höfuð, hár, föt) svo allar samsetningar fái sama þrívíddarútlit.
export function clayF(fid, blur, depth, spec = .5, warm = "#fff", pad = 15) {
  if (!want3d()) return STYLE === "soft" ? softF(fid, blur, depth, spec) : outlineF(fid, blur);
  return `<filter id="${fid}" x="-${pad}%" y="-${pad}%" width="${100 + 2 * pad}%" height="${100 + 2 * pad}%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="${blur}" result="b"/>
    <feDiffuseLighting in="b" surfaceScale="${depth}" diffuseConstant="1.24" lighting-color="${warm}" result="d0"><feDistantLight azimuth="240" elevation="62"/></feDiffuseLighting><feGaussianBlur in="d0" stdDeviation="${blur * .35}" result="d"/>
    <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1" result="sh"/>
    <feSpecularLighting in="b" surfaceScale="${depth}" specularConstant="${spec}" specularExponent="22" lighting-color="#fff" result="s0"><feDistantLight azimuth="240" elevation="52"/></feSpecularLighting><feGaussianBlur in="s0" stdDeviation="${blur * .35}" result="s"/>
    <feComposite in="sh" in2="s" operator="arithmetic" k2="1" k3=".38" result="lit"/>
    <feComposite in="lit" in2="SourceAlpha" operator="in"/>
  </filter>`;
}
// opts: { x, y } = teikna inni í annarri SVG-mynd; crown = kóróna í kvöld; mood = "happy"; anim = hreyfing (blikk og vagg)
const CURL = {
  afro: [[22,44],[26,28],[38,17],[50,13],[62,17],[74,28],[78,44],[20,58],[80,58]],
  curlyB: [[24,40],[30,27],[41,19],[54,17],[66,22],[75,32],[78,45],[22,53],[79,56]],
  curlyT: [[34,28],[46,25],[58,26],[68,31]]
};
function backStrands(hc) {
  const dk = shade(hc, 0.5), hl = shade(hc, 1.5);
  let d = "", h = "";
  for (let i = 0; i < 7; i++) {
    const x = 16 + i * 2.6, X = 100 - x;
    d += `M${x + 6} 40 Q${x} 62 ${x - 1} 88 M${X - 6} 40 Q${X} 62 ${X + 1} 88 `;
  }
  h = `M22 46 Q19 62 20 78 M78 46 Q81 62 80 78`;
  if (STYLE === "soft") return `<path d="${d}" stroke="${dk}" stroke-width=".7" stroke-opacity=".45" fill="none" stroke-linecap="round"/><g stroke="${mixC(hl, "#FFF6E8", .2)}" stroke-opacity=".45" fill="none" stroke-linecap="round"><path d="M23 44 Q20 56 20.5 66" stroke-width="1.8"/><path d="M26 47 Q24 56 24.2 62" stroke-width="1"/><path d="M77 44 Q80 56 79.5 66" stroke-width="1.8"/><path d="M74 47 Q76 56 75.8 62" stroke-width="1"/></g>`;
  return `<path d="${d}" stroke="${dk}" stroke-width=".9" stroke-opacity=".5" fill="none" stroke-linecap="round"/><path d="${h}" stroke="${hl}" stroke-width="2.2" stroke-opacity=".55" fill="none" stroke-linecap="round" stroke-dasharray="9 4"/>`;
}
// Flati stíllinn: hárlínur sem fylgja hárinu frá hvirflinum og ljós gljáabogi, svo hárið virki raunverulegra
function hairStrands(hc, hcS, fid = "") {
  const hl = shade(hc, 1.5), dk = shade(hc, 0.5);
  const soft = STYLE === "soft";
  let d = "", d2 = "", hi = "";
  const N = soft ? 22 : 12;
  for (let i = 0; i <= N; i++) {
    const t = i / N, x1 = 18 + t * 64, y1 = 50 - Math.sin(t * Math.PI) * 8, cx = 50 + (x1 - 50) * .45, cy = 16 + Math.abs(x1 - 50) * .05, x0 = 50 + (t - .5) * 8;
    const seg = `M${x0.toFixed(1)} 15 Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)} `;
    if (!soft || i % 2 === 0) d += seg; else d2 += seg;
    if (soft) {
      // Gljáhringur: stuttir ljósir lokkar þvert yfir kollinn, eins og ljós sem endurkastast af hári
      const q = u => [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1, (1 - u) ** 2 * 15 + 2 * (1 - u) * u * cy + u * u * y1];
      const j = (i * 7919 % 13) / 13, u0 = .4 + j * .07, u1 = u0 + .1 + ((i * 31) % 7) / 7 * .09;
      const [ax, ay] = q(u0), [mx, my] = q((u0 + u1) / 2), [bx, by] = q(u1);
      const w = (1 + ((i * 17) % 5) * .25) * (1 - Math.abs(t - .42) * 1.1);
      if (w > .3) hi += `<path d="M${ax.toFixed(2)} ${ay.toFixed(2)} Q${(2 * mx - (ax + bx) / 2).toFixed(2)} ${(2 * my - (ay + by) / 2).toFixed(2)} ${bx.toFixed(2)} ${by.toFixed(2)}" stroke-width="${w.toFixed(2)}"/>`;
    }
  }
  if (soft) return `<path d="${d}" stroke="${dk}" stroke-width=".8" stroke-opacity=".5" fill="none" stroke-linecap="round"/>
    <path d="${d2}" stroke="${dk}" stroke-width=".5" stroke-opacity=".35" fill="none" stroke-linecap="round"/>
    <path d="M50 15 Q50 22 50 26" stroke="${dk}" stroke-width="2.6" stroke-opacity=".25" fill="none" stroke-linecap="round"/>
    ${fid ? `<filter id="${fid}gs" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation=".35"/></filter>` : ""}<g filter="${fid ? `url(#${fid}gs)` : "none"}" stroke="${(n => ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) < 45)(parseInt(hc.slice(1), 16)) ? "#8C8AB4" : mixC(shade(hc, 1.7), "#FFF6E8", .25)}" stroke-opacity=".55" fill="none" stroke-linecap="round">${hi}</g>
    `;
  return `<path d="${d}" stroke="${dk}" stroke-width=".9" stroke-opacity=".55" fill="none" stroke-linecap="round"/>
    <path d="M33 27.5 Q41 22.5 48 22" stroke="${hl}" stroke-width="2.2" stroke-opacity=".7" fill="none" stroke-linecap="round"/>
    <path d="M53 22 Q60 22.6 65 25.5" stroke="${hl}" stroke-width="1.6" stroke-opacity=".55" fill="none" stroke-linecap="round"/>`;
}
export function avatarSVG(a, size = 40, opts = {}) {
  a = fixAvatar(a);
  const id = "av" + (n++);
  const skin = AV.skin[a.skin] || AV.skin[0], skinD = shade(skin, 0.82), skinL = shade(skin, 1.25);
  const hc = AV.hairColor[a.hairColor] || AV.hairColor[0], hcD = shade(hc, 0.75);
  const iris = AV.eyeColor[a.eyeColor] || AV.eyeColor[0];
  const shirt = AV.shirt[a.shirt] || AV.shirt[0], shirtD = shade(shirt, 0.8), bg = AV.bg[a.bg] || AV.bg[0];
  const ink = "#2B2033", line = "";
  const eyesK = opts.mood === "happy" && !["stars", "hearts"].includes(a.eyes) ? "happy" : a.eyes;
  // Gljái í hárinu: í flata stílnum ljósir hárlokkar (í þrívídd kemur gljáinn frá birtunni)
  const flatSt = !want3d();
  const shine = d => flatSt && STYLE !== "soft" && d ? `<path d="${d}" stroke="${shade(hc, 1.55)}" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".75"/><path d="${d.replace(/M(\d+) (\d+)/, (m, x, y) => `M${+x + 3} ${+y + 4}`)}" stroke="${shade(hc, 1.35)}" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".5"/>` : "";

  // ---- Bakgrunnur
  const pat = SCENES.includes(a.bgPattern) ? sceneSVG(a.bgPattern, id) : {
    dots:    `<g fill="#fff" opacity=".45">${[[14,18],[34,10],[86,30],[90,62],[10,60],[22,86],[80,88]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join("")}</g>`,
    stars:   `<g fill="#fff" opacity=".6">${[[14,20],[86,24],[12,64],[88,66]].map(([x,y]) => `<path d="M${x} ${y-5} L${x+1.5} ${y-1.5} L${x+5} ${y} L${x+1.5} ${y+1.5} L${x} ${y+5} L${x-1.5} ${y+1.5} L${x-5} ${y} L${x-1.5} ${y-1.5}Z"/>`).join("")}</g>`,
    hearts:  `<g fill="#FF8FB8" opacity=".45">${[[14,22],[86,26],[12,66],[89,68]].map(([x,y]) => `<path d="M${x} ${y+4} Q${x-7} ${y-1} ${x-3} ${y-5} Q${x} ${y-6} ${x} ${y-2} Q${x} ${y-6} ${x+3} ${y-5} Q${x+7} ${y-1} ${x} ${y+4}Z"/>`).join("")}</g>`,
    stripes: `<g stroke="#fff" stroke-opacity=".35" stroke-width="6">${[-40,-20,0,20,40,60,80,100,120].map(x => `<path d="M${x} 110 L${x+60} -10"/>`).join("")}</g>`
  }[a.bgPattern] || `<circle cx="78" cy="20" r="14" fill="#fff" opacity=".35"/>`;

  // ---- Hár fyrir aftan höfuðið
  // Teiknimyndahár: lokkar (mjóir oddar) með dökkum skilum og ljósum lokkum, krullur með ljósi og skugga
  const lk = (x0, y0, cx, cy, x1, y1, w) => `M${x0} ${y0} Q${cx - w} ${cy} ${x1} ${y1} Q${cx + w} ${cy} ${x0} ${y0}Z`;
  const hcS = shade(hc, 0.58), hcL = shade(hc, 1.6);
  const darkHair = (h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) < 70; })(hc);
  const curls = (pts, r) => pts.map(([x, y]) => `<path d="M${x - r * .62} ${y - r * .1} A${r * .66} ${r * .66} 0 0 1 ${x + r * .15} ${y - r * .62}" stroke="${hcL}" stroke-opacity=".5" stroke-width="${r * .2}" fill="none" stroke-linecap="round"/><path d="M${x + r * .7} ${y + r * .05} A${r * .72} ${r * .72} 0 0 1 ${x - r * .1} ${y + r * .72}" stroke="${hcS}" stroke-opacity=".45" stroke-width="${r * .22}" fill="none" stroke-linecap="round"/><path d="M${x - r * .25} ${y + r * .15} q${r * .3} ${-r * .45} ${r * .5} 0 q${-r * .1} ${r * .35} ${-r * .45} ${r * .15}" stroke="${hcS}" stroke-opacity=".35" stroke-width="${r * .12}" fill="none" stroke-linecap="round"/>`).join("");
  const curlB = a.hair === "afro" ? curls(CURL.afro, 14) : a.hair === "curly" ? curls(CURL.curlyB, 10.5) : "";
  const curlT = a.hair === "curly" ? curls(CURL.curlyT, 8) : "";
  const curlyHair = a.hair === "afro" || a.hair === "curly";
  const back = {
    long:     `<path d="M20 50 Q18 14 50 14 Q82 14 80 50 L84 84 Q66 80 64 66 L36 66 Q34 80 16 84Z" fill="${hc}"/>`,
    wavy:     `<path d="M20 48 Q18 14 50 14 Q82 14 80 48 Q86 58 80 66 Q86 74 78 82 L64 70 L36 70 L22 82 Q14 74 20 66 Q14 58 20 48Z" fill="${hc}"/>`,
    pigtails: `<g fill="${hc}"><ellipse cx="16" cy="58" rx="9" ry="15" transform="rotate(18 16 58)"/><ellipse cx="84" cy="58" rx="9" ry="15" transform="rotate(-18 84 58)"/></g><g fill="#FF7BB5"><circle cx="23" cy="45" r="3.6"/><circle cx="77" cy="45" r="3.6"/></g>`,
    braids:   [22, 78].map(x => { const d = x < 50 ? 1 : -1;
                const seg = [0, 1, 2, 3, 4].map(i => { const y = 52 + i * 6.4, w = 4.6 - i * .25, cx = x + d * i * .5;
                  return `<ellipse cx="${cx - 1.9}" cy="${y}" rx="${w}" ry="3.3" transform="rotate(-32 ${cx - 1.9} ${y})"/><ellipse cx="${cx + 1.9}" cy="${y + 3.2}" rx="${w}" ry="3.3" transform="rotate(32 ${cx + 1.9} ${y + 3.2})"/>`; }).join("");
                const ex = x + d * 2.2;
                return `<g fill="${hc}" stroke="${darkHair ? hcL : hcD}" stroke-opacity="${STYLE === "soft" ? .45 : 1}" stroke-width=".9">${seg}<path d="M${ex - 3} 86 Q${ex - 4.6} 92 ${ex - 2.4} 95 Q${ex} 92.5 ${ex + 2.4} 95 Q${ex + 4.6} 92 ${ex + 3} 86Z"/></g><rect x="${ex - 3.6}" y="83.6" width="7.2" height="3.6" rx="1.8" fill="${shirt}" stroke="${shade(shirt, .7)}" stroke-width=".8"/>`; }).join(""),
    ponytail: `<path d="M70 28 Q94 30 88 60 Q84 74 76 80 Q82 60 72 44Z" fill="${hc}"/><circle cx="74" cy="31" r="3.4" fill="${shirt}"/>`,
    afro:     `<g fill="${hc}">${CURL.afro.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="14"/>`).join("")}</g>`,
    curly:    `<g fill="${hc}">${CURL.curlyB.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="10.5"/>`).join("")}</g>`,
    bun:      `<circle cx="50" cy="13" r="11" fill="${hc}"/>${shine("M43 10 Q50 6 57 10")}`,
    topknot:  `<circle cx="50" cy="15" r="8" fill="${hc}"/><rect x="45" y="20" width="10" height="5" rx="2" fill="${shirt}"/>`,
    bob:      `<path d="M21 50 Q19 16 50 16 Q81 16 79 50 L79 66 Q72 70 66 64 L34 64 Q28 70 21 66Z" fill="${hc}"/>`
  }[a.hair] || "";
  const hairG = t => t.split(`fill="${hc}"`).join(`fill="url(#${id}h)"`);
  // Hvítt afrit af hárinu, notað sem gríma fyrir glans, hárlínur og skugga á enni
  const hairM = t => t.split(`fill="${hc}"`).join(`fill="#fff"`).replace(/stroke="#fff" stroke-opacity="\.3"/g, 'stroke="#000" stroke-opacity="0"');
  // ---- Hár ofan á höfðinu
  const top = {
    short:    `<path d="M23 48 Q21 18 50 18 Q79 18 77 48 Q74 36 62 33 Q52 37 40 34 Q28 38 23 48Z" fill="${hc}"/>${shine("M38 24 Q46 21 54 22")}`,
    swoop:    `<path d="M23 48 Q20 17 52 17 Q80 19 77 46 Q72 31 56 30 Q44 42 23 48Z" fill="${hc}"/>${shine("M40 23 Q50 20 60 23")}`,
    sidepart: `<path d="M23 48 Q21 18 50 18 Q79 18 77 48 Q76 34 66 31 L40 31 Q30 34 27 40 Q25 44 23 48Z" fill="${hc}"/><path d="M40 20 Q38 26 40 31" stroke="${hcD}" stroke-width="1.6" fill="none"/>${shine("M44 22 Q54 20 64 23")}`,
    buzz:     `<path d="M24 44 Q23 20 50 20 Q77 20 76 44 Q70 30 50 29 Q30 30 24 44Z" ${flatSt ? `fill="${mixC(hc, skin, .3)}"` : `fill="${hc}" opacity=".75"`}/>`,
    spiky:    `<path d="M22 47 L25 25 L34 31 L38 15 L47 27 L53 12 L59 27 L67 16 L69 31 L78 26 L78 47 Q70 34 50 33 Q30 34 22 47Z" fill="${hc}"/>`,
    mohawk:   `<path d="M24 44 Q23 24 50 22 Q77 24 76 44 Q70 32 50 31 Q30 32 24 44Z" ${flatSt ? `fill="${mixC(hc, skin, .55)}"` : `fill="${hc}" opacity=".45"`}/><path d="M42 33 L40 18 L46 22 L48 6 L53 20 L58 10 L58 24 L62 20 L60 33Z" fill="${hc}"/>`,
    afro:     "",
    curly:    `<g fill="${hc}">${CURL.curlyT.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join("")}</g>`,
    wavy:     `<path d="M23 48 Q21 18 50 18 Q79 18 77 48 Q72 36 64 34 Q58 40 50 34 Q42 40 36 34 Q28 36 23 48Z" fill="${hc}"/>${shine("M38 24 Q46 21 54 22")}`,
    long:     `<path d="M24 50 Q22 19 50 19 Q78 19 76 50 Q72 33 58 31 Q50 36 42 31 Q28 33 24 50Z" fill="${hc}"/>${shine("M38 25 Q46 22 53 23")}`,
    ponytail: `<path d="M24 47 Q22 19 50 19 Q78 19 76 47 Q70 32 50 31 Q30 32 24 47Z" fill="${hc}"/>${shine("M38 25 Q46 22 53 23")}`,
    pigtails: `<path d="M24 48 Q22 19 50 19 Q78 19 76 48 Q70 32 50 33 Q30 32 24 48Z" fill="${hc}"/><path d="M50 19 L50 33" stroke="${hcD}" stroke-width="1.6"/>`,
    braids:   `<path d="M24 48 Q22 19 50 19 Q78 19 76 48 Q70 32 50 33 Q30 32 24 48Z" fill="${hc}"/><path d="M50 19 L50 33" stroke="${hcD}" stroke-width="1.6"/>`,
    bun:      `<path d="M24 48 Q23 20 50 20 Q77 20 76 48 Q70 33 50 32 Q30 33 24 48Z" fill="${hc}"/>${shine("M38 26 Q46 23 54 24")}`,
    topknot:  `<path d="M24 48 Q23 21 50 21 Q77 21 76 48 Q70 33 50 32 Q30 33 24 48Z" fill="${hc}"/>`,
    bob:      `<path d="M23 50 Q21 18 50 18 Q79 18 77 50 Q76 36 70 33 L30 33 Q24 36 23 50Z" fill="${hc}"/>${shine("M36 24 Q46 21 56 22")}`,
    none:     ""
  }[a.hair] || "";

  // ---- Augu
  const eye = (x, lash) => `<ellipse cx="${x}" cy="51" rx="5.8" ry="6.8" fill="url(#${id}w)"/><g class="avlook"><circle cx="${x + 0.6}" cy="52" r="4.5" fill="url(#${id}i)"/><circle cx="${x + 0.6}" cy="52.3" r="2.4" fill="${ink}"/></g>${flatSt ? `<path d="M${x - 5.8} 51.4 A5.8 6.8 0 0 1 ${x + 5.8} 51.4" stroke="${ink}" stroke-width="1.7" fill="none" stroke-linecap="round"/>` : `<path d="M${x - 5.6} 49.2 Q${x} 43.6 ${x + 5.6} 49.2" stroke="${ink}" stroke-opacity=".22" stroke-width="1.6" fill="none"/>`}<ellipse cx="${x - 1.2}" cy="49.6" rx="1.9" ry="2.1" fill="#fff"/><circle cx="${x + 2.2}" cy="54.3" r=".95" fill="#fff" opacity=".9"/>${lash ? `<path d="M${x - 6} 47 L${x - 8.5} 44.5 M${x - 3} 45 L${x - 4} 41.8 M${x + 6} 47 L${x + 8.5} 44.5" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>` : ""}`;
  // Flati stíllinn: stór, glansandi teiknimyndaaugu (stór lithimna, ljós máni neðst, tveir glampar)
  const SOFT = STYLE === "soft";
  const irisW = f => ((n => ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) < 100)(parseInt(iris.slice(1), 16)) ? mixC(iris, "#D98E45", (f - 1) * .8) : shade(iris, f));
  const irisL = shade(iris, 1.55), irisD = shade(iris, 0.55);
  const eyeF = (x, lash) => {
    const cy = 51.6, rx = 6.6, ry = 7.6, ix = x + 0.4;
    return `<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/>`
      + (SOFT ? `<path d="M${x - rx} ${cy} A${rx} ${ry} 0 0 1 ${x + rx} ${cy} Q${x} ${cy - 3.4} ${x - rx} ${cy}Z" fill="${ink}" opacity=".12"/>` : "")
      + `<g class="avlook"><circle cx="${ix}" cy="${cy + 1}" r="5.5" fill="${SOFT ? `url(#${id}i)` : iris}"/>`
      + `<path d="M${ix - 4.6} ${cy + 2.4} A5.5 5.5 0 0 0 ${ix + 4.6} ${cy + 2.4} A6.2 4.4 0 0 1 ${ix - 4.6} ${cy + 2.4}Z" fill="${irisL}"/>`
      + `<circle cx="${ix}" cy="${cy + 1}" r="5.5" fill="none" stroke="${irisD}" stroke-width="${SOFT ? .6 : .9}"/>`
      + `<circle cx="${ix}" cy="${cy + 1.2}" r="2.9" fill="${ink}"/></g>`
      + `<path d="M${x - rx} ${cy} A${rx} ${ry} 0 0 1 ${x + rx} ${cy}" stroke="${ink}" stroke-width="2.3" fill="none" stroke-linecap="round"/>`
      + `<ellipse cx="${ix - 1.9}" cy="${cy - 1.6}" rx="2.3" ry="2.6" fill="#fff"/><circle cx="${ix + 2.4}" cy="${cy + 3.4}" r="1.1" fill="#fff"/>`
      + (lash ? (d => `<path d="M${x + d * (rx - .5)} ${cy - 3} Q${x + d * (rx + 2)} ${cy - 4} ${x + d * (rx + 3.2)} ${cy - 6.6} M${x + d * (rx - 2.6)} ${cy - 5.6} Q${x + d * (rx - .4)} ${cy - 7.8} ${x + d * (rx + .4)} ${cy - 10.2}" stroke="${ink}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`)(x < 50 ? -1 : 1) : "");
  };
  // Millistigið: vönduð teiknimyndaaugu. Stór lithimna með mynstri og dökkum hring, lítill augasteinn,
  // skuggi undir augnlokinu, þrír glampar og augnhárlína sem þykknar út í lítinn væng.
  const eyeS = (x, lash) => {
    const d = x < 50 ? -1 : 1, cy = 52, rx = 6.3, ry = 7, ix = x + 0.2, iy = cy + .3, r = 5.7, cid = `${id}ec${x}`;
    const irisDark = (n => ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) < 100)(parseInt(iris.slice(1), 16));
    const irisHi = irisDark ? mixC(iris, "#E9A35A", .6) : shade(iris, 1.75);
    let rays = "";
    for (let i = 0; i < 18; i++) { const t = i / 18 * Math.PI * 2, c = Math.cos(t), s2 = Math.sin(t); rays += `M${(ix + c * 2.3).toFixed(2)} ${(iy + s2 * 2.3).toFixed(2)} L${(ix + c * 4.7).toFixed(2)} ${(iy + s2 * 4.7).toFixed(2)} `; }
    const out = x + d * rx, inn = x - d * rx;
    return `<clipPath id="${cid}"><ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>`
      + `<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF"/>`
      + `<g clip-path="url(#${cid})">`
      +   `<g class="avlook"><circle cx="${ix}" cy="${iy}" r="${r}" fill="url(#${id}i2)"/>`
      +     `<path d="${rays}" stroke="${irisHi}" stroke-width=".3" stroke-opacity=".28" stroke-linecap="round"/>`
      +     `<path d="M${ix - 4.2} ${iy + 1.6} A4.6 4.6 0 0 0 ${ix + 4.2} ${iy + 1.6} A5.4 3.6 0 0 1 ${ix - 4.2} ${iy + 1.6}Z" fill="${irisHi}" opacity=".55"/>`
      +     `<circle cx="${ix}" cy="${iy}" r="${r - .35}" fill="none" stroke="${irisD}" stroke-width=".55"/>`
      +     `<circle cx="${ix}" cy="${iy + .3}" r="2.4" fill="#1C1218"/></g>`
      +   `<ellipse cx="${x}" cy="${cy - ry - .6}" rx="${rx + 2}" ry="4.2" fill="${mixC(skin, "#7A4A52", .45)}" opacity=".38"/>`
      + `</g>`
      + `<ellipse cx="${ix - 1.8}" cy="${iy - 2}" rx="2" ry="2.4" fill="#fff"/><circle cx="${ix + 2.1}" cy="${iy + 2.3}" r=".8" fill="#fff"/><circle cx="${ix + 1.1}" cy="${iy - 3.3}" r=".45" fill="#fff" opacity=".85"/>`
      + (() => { const P = (t, k = 1) => [(x + d * rx * k * Math.cos(t * Math.PI / 180)).toFixed(2), (cy - ry * k * Math.sin(t * Math.PI / 180)).toFixed(2)].join(" ");
          let top = "", bot = "";
          for (let t = 158; t >= 14; t -= 6) top += (top ? " L" : "M") + P(t, 1.05 + .12 * Math.max(0, (100 - t) / 96) - .02 * Math.max(0, (t - 100) / 58));
          for (let t = 14; t <= 158; t += 6) bot += " L" + P(t, .97);
          const tip = P(14, 1.08).split(" ").map(Number);
          return `<path d="${top} L${(tip[0] + d * 1.2).toFixed(2)} ${(tip[1] - 1.3).toFixed(2)} L${(tip[0] - d * .3).toFixed(2)} ${(tip[1] + .6).toFixed(2)}${bot}Z" fill="${ink}" stroke="${ink}" stroke-width=".7" stroke-linejoin="round"/>`; })()
      + `<path d="M${x - d * 1} ${cy + ry - .4} Q${out - d * 1.2} ${cy + ry - 1.4} ${out - d * .2} ${cy + 2.4}" stroke="${shade(skin, .7)}" stroke-width=".6" fill="none" stroke-linecap="round" opacity=".45"/>`
      + (lash ? `<path d="M${out + d * .9} ${cy - 3.2} Q${out + d * 3} ${cy - 4} ${out + d * 3.6} ${cy - 6.4} M${out - d * .6} ${cy - 5.4} Q${out + d * 1.6} ${cy - 7} ${out + d * 1.8} ${cy - 9.6} " stroke="${ink}" stroke-width="1.25" fill="none" stroke-linecap="round"/>` : "");
  };
  const arc = x => `<path d="M${x - 5} 52 Q${x} 45.5 ${x + 5} 52" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  const star = x => `<path d="M${x} 45 L${x + 1.9} 49.6 L${x + 6.6} 50 L${x + 3} 53.2 L${x + 4.1} 58 L${x} 55.4 L${x - 4.1} 58 L${x - 3} 53.2 L${x - 6.6} 50 L${x - 1.9} 49.6Z" fill="#FFC845" stroke="#E09A1A" stroke-width="1" stroke-linejoin="round"/>`;
  const heart = (x, c) => `<path d="M${x} 57 Q${x - 8} 51 ${x - 5} 47 Q${x - 2} 44 ${x} 48 Q${x + 2} 44 ${x + 5} 47 Q${x + 8} 51 ${x} 57Z" fill="${c || "#FF4F7B"}"/>`;
  const E = flatSt ? (SOFT ? eyeS : eyeF) : eye;
  const eyes = {
    big:     E(39) + E(61),
    lashes:  E(39, 1) + E(61, 1),
    sparkle: E(39) + E(61) + `<g fill="#fff"><path d="M36 50 l1 -2 l1 2 l2 1 l-2 1 l-1 2 l-1 -2 l-2 -1Z"/><path d="M58 50 l1 -2 l1 2 l2 1 l-2 1 l-1 2 l-1 -2 l-2 -1Z"/></g>`,
    happy:   arc(39) + arc(61),
    wink:    E(39) + `<path d="M56 52 Q61 49 66 52" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    sleepy:  `<path d="M34 52 Q39 55 44 52 M56 52 Q61 55 66 52" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    stars:   star(39) + star(61),
    hearts:  heart(39) + heart(61),
    dots:    `<circle cx="39" cy="51" r="3.3" fill="${ink}"/><circle cx="61" cy="51" r="3.3" fill="${ink}"/><circle cx="38" cy="50" r="1" fill="#fff"/><circle cx="60" cy="50" r="1" fill="#fff"/>`
  }[eyesK] || E(39) + E(61);
  const browC = a.hair === "none" || a.hair === "buzz" ? shade(skin, 0.6) : hcD;
  const brows = {
    soft:   `<path d="M34 42 Q39 39.5 44 41.5 M56 41.5 Q61 39.5 66 42" stroke="${browC}" stroke-width="2.9" fill="none" stroke-linecap="round"/>`,
    thick:  `<path d="M33 42 Q39 38.5 45 41 M55 41 Q61 38.5 67 42" stroke="${browC}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`,
    arched: `<path d="M33 43 Q38 36.5 45 41 M55 41 Q62 36.5 67 43" stroke="${browC}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    raised: `<path d="M34 39 Q39 35 44 38 M56 38 Q61 35 66 39" stroke="${browC}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    cross:  `<path d="M34 40 L44 43 M56 43 L66 40" stroke="${browC}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
  }[a.brows] || "";
  // Nef eins og lítill mótaður hnúður, örlítið bleikari en húðin
  const noseC = mixC(skin, "#FF8E82", .28);
  const nose = {
    button: `<g filter="url(#${id}c2)"><ellipse cx="50" cy="56.6" rx="3.3" ry="3.6" fill="${noseC}"/></g>`,
    dot:    `<g filter="url(#${id}c2)"><ellipse cx="50" cy="57" rx="2.3" ry="2" fill="${noseC}"/></g>`,
    round:  `<g filter="url(#${id}c2)"><ellipse cx="50" cy="56.4" rx="4.4" ry="3.9" fill="${noseC}"/></g>`,
    long:   `<g filter="url(#${id}c2)"><path d="M48 49 Q47 56 47 58 Q50 61 53 58 Q53 56 52 49Z" fill="${noseC}"/></g>`
  }[a.nose] || "";
  // Flati stíllinn: nefið teiknað með skugga og ljósi, ekki útlínu
  // Millistigið: lítið, kringlótt og krúttlegt nef með mjúkri birtu, örsmáum nösum og glampa
  const nsD = shade(skin, .7), nsG = `<radialGradient id="${id}ns" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="${mixC(skin, "#FFFFFF", .35)}"/><stop offset=".55" stop-color="${mixC(skin, "#FF8E82", .22)}"/><stop offset="1" stop-color="${mixC(skin, "#E0706A", .32)}"/></radialGradient>`;
  const noseSo = (rx, ry, cy, nost) => `${nsG}<ellipse cx="50" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id}ns)"/>`
    + (nost ? `<path d="M${50 - rx * .55} ${cy + ry * .55} Q${50 - rx * .35} ${cy + ry * .9} ${50 - rx * .12} ${cy + ry * .7} M${50 + rx * .55} ${cy + ry * .55} Q${50 + rx * .35} ${cy + ry * .9} ${50 + rx * .12} ${cy + ry * .7}` + `" stroke="${nsD}" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".75"/>` : "")
    + `<ellipse cx="${50 - rx * .32}" cy="${cy - ry * .38}" rx="${rx * .28}" ry="${ry * .22}" fill="#fff" opacity=".75"/>`;
  const noseSoft = SOFT && a.nose !== "none" ? {
    button: noseSo(3.2, 2.5, 57.6, 1),
    dot:    noseSo(2.2, 1.8, 57.8, 0),
    round:  noseSo(4, 3, 57.4, 1),
    long:   `<path d="M49.4 50 Q48.4 55 47.6 57.6" stroke="${nsD}" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".55"/>` + noseSo(3, 2.3, 58, 1)
  }[a.nose] || "" : null;
  const noseF = flatSt && a.nose !== "none" ? {
    button: `<ellipse cx="50" cy="57" rx="3.6" ry="3.2" fill="${noseC}"/><path d="M46.6 58.6 Q50 61.4 53.4 58.6" stroke="${shade(skin, 0.62)}" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="48.8" cy="55.8" r="1" fill="#fff" opacity=".7"/>`,
    dot:    `<ellipse cx="50" cy="57.2" rx="2.4" ry="2" fill="${noseC}"/><path d="M48 58.6 Q50 60 52 58.6" stroke="${shade(skin, 0.62)}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
    round:  `<ellipse cx="50" cy="56.6" rx="4.6" ry="3.9" fill="${noseC}"/><path d="M45.6 58.4 Q50 62 54.4 58.4" stroke="${shade(skin, 0.62)}" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="48.4" cy="55" r="1.2" fill="#fff" opacity=".7"/>`,
    long:   `<path d="M49 49 Q47.6 55 46.8 58.4 Q50 61 53.2 58.4" stroke="${shade(skin, 0.62)}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  }[a.nose] || "" : null;
  const ckB = `<ellipse cx="34" cy="60" rx="6.4" ry="4.2" fill="url(#${id}k)"/><ellipse cx="66" cy="60" rx="6.4" ry="4.2" fill="url(#${id}k)"/>`;
  const ckF = `<g fill="${shade(skin, 0.7)}" opacity=".6">${[[31,58],[35,60],[33,62],[65,58],[69,60],[67,62]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r=".9"/>`).join("")}</g>`;
  const ckBF = `<g fill="#FF7F98" opacity=".42"><ellipse cx="33" cy="61" rx="7" ry="4.6"/><ellipse cx="67" cy="61" rx="7" ry="4.6"/></g><g fill="#fff" opacity=".55"><circle cx="31" cy="59.4" r="1.1"/><circle cx="65" cy="59.4" r="1.1"/></g>`;
  const cheeks = { blush: flatSt && !SOFT ? ckBF : ckB, freckles: ckF, both: (flatSt && !SOFT ? ckBF : ckB) + ckF }[a.cheeks] || "";

  // ---- Munnur
  const mk = opts.mood === "happy" && !["tongue", "gap", "braces", "teeth"].includes(a.mouth) ? "grin" : a.mouth;
  const mouth = {
    smile:  `<path d="M44 63 Q50 68.5 56 63" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    grin:   `<path d="M42.5 62 Q50 62 57.5 62 Q57 71 50 71 Q43 71 42.5 62Z" fill="${ink}"/><path d="M45.5 67 Q50 64.5 54.5 67 Q53 70 50 70 Q47 70 45.5 67Z" fill="#FF7B8A"/>`,
    teeth:  `<path d="M42 62 Q50 62 58 62 Q57.5 71 50 71 Q42.5 71 42 62Z" fill="${ink}"/><path d="M43.5 62.6 H56.5 V65 Q50 66 43.5 65Z" fill="#fff"/>`,
    gap:    `<path d="M42.5 62 Q50 62 57.5 62 Q57 70.5 50 70.5 Q43 70.5 42.5 62Z" fill="${ink}"/><rect x="44" y="62.4" width="4.5" height="3.4" rx="1" fill="#fff"/><rect x="52" y="62.4" width="4.5" height="3.4" rx="1" fill="#fff"/>`,
    cat:    `<path d="M43 63 Q46.5 67 50 63 Q53.5 67 57 63" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    o:      `<ellipse cx="50" cy="65" rx="3.4" ry="4.2" fill="${ink}"/>`,
    tongue: `<path d="M44 63 Q50 68 56 63" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M48 65.6 Q48 71 51 71 Q54 71 53.4 65.2Z" fill="#FF7B8A"/>`,
    smirk:  `<path d="M44 65 Q51 67 57 61.5" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    braces: `<path d="M42.5 62 Q50 62 57.5 62 Q57 70.5 50 70.5 Q43 70.5 42.5 62Z" fill="${ink}"/><path d="M43.5 62.6 H56.5 V65.2 Q50 66 43.5 65.2Z" fill="#fff"/><path d="M43.5 64 H56.5" stroke="#9EA3AE" stroke-width="1.2"/><g fill="#6C4DF6">${[45.5, 48.5, 51.5, 54.5].map(x => `<rect x="${x - .8}" y="63.2" width="1.6" height="1.6"/>`).join("")}</g>`,
    lips:   `<path d="M43.5 63 Q47 61 50 62.5 Q53 61 56.5 63 Q53 68 50 68 Q47 68 43.5 63Z" fill="#E0456A"/><path d="M44 63.2 Q50 64.6 56 63.2" stroke="#B9304F" stroke-width="1" fill="none"/>`
  }[mk] || "";
  // Millistigið: sætir munnar í sama stíl og augun (mjúkir litir, tunga, tennur, ljós á neðri vör)
  const MI = "#6A2635", ML = "#4A2430", TG = "#FF8C9C", TGD = "#E8687E", TE = "#FFFDF7", lipL = shade(skin, 1.12), lipD = mixC(skin, "#C2566A", .35);
  const open = (dp, extra = "") => `<clipPath id="${id}mc"><path d="${dp}Z"/></clipPath><path d="${dp}Z" fill="${MI}"/><g clip-path="url(#${id}mc)"><ellipse cx="50" cy="70.6" rx="5" ry="3.2" fill="${TG}"/><path d="M50 68.6 V71.4" stroke="${TGD}" stroke-width=".6" stroke-linecap="round"/>${extra}</g><path d="${dp}Z" fill="none" stroke="${ML}" stroke-width=".9" stroke-linejoin="round"/>`;
  const lip = `<path d="M47.2 72.6 Q50 73.6 52.8 72.6" stroke="${lipL}" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".8"/>`;
  const dimples = `<path d="M42.8 62.4 Q42.2 63.4 43.1 64.2 M57.2 62.4 Q57.8 63.4 56.9 64.2" stroke="${ML}" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".7"/>`;
  const topTeeth = `<path d="M43 61.6 H57 V64.4 Q50 65.4 43 64.4Z" fill="${TE}"/>`;
  const mouthSoft = {
    smile:  `<path d="M43.6 62.8 Q50 69.4 56.4 62.8 Q50 66.6 43.6 62.8Z" fill="${ML}" stroke="${ML}" stroke-width=".6" stroke-linejoin="round"/>${dimples}<path d="M47.6 68.2 Q50 69 52.4 68.2" stroke="${lipD}" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".6"/>`,
    grin:   open("M42.6 62 Q50 63.2 57.4 62 Q56.6 71.6 50 71.8 Q43.4 71.6 42.6 62", topTeeth) + lip,
    teeth:  open("M42.4 61.8 Q50 62.8 57.6 61.8 Q56.8 71 50 71.2 Q43.2 71 42.4 61.8", `<path d="M42 61.4 H58 V65.6 Q50 66.8 42 65.6Z" fill="${TE}"/><path d="M50 61.6 V66.2" stroke="#E6DDD2" stroke-width=".5"/>`) + lip,
    gap:    open("M42.6 62 Q50 63.2 57.4 62 Q56.6 71 50 71.2 Q43.4 71 42.6 62", `<path d="M43 61.6 H48 V64.8 Q45.5 65.3 43 64.6Z M52 61.6 H57 V64.6 Q54.5 65.3 52 64.8Z" fill="${TE}"/>`) + lip,
    cat:    `<path d="M43.2 62.6 Q46.6 67.2 50 63.4 Q53.4 67.2 56.8 62.6" stroke="${ML}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    o:      `<ellipse cx="50" cy="65.4" rx="3.2" ry="3.9" fill="${MI}" stroke="${ML}" stroke-width=".8"/><ellipse cx="50" cy="67.6" rx="2" ry="1.2" fill="${TG}"/><path d="M48.4 72 Q50 72.6 51.6 72" stroke="${lipL}" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".8"/>`,
    tongue: `<path d="M43.6 62.8 Q50 68.6 56.4 62.8 Q50 66 43.6 62.8Z" fill="${ML}" stroke="${ML}" stroke-width=".6" stroke-linejoin="round"/><path d="M47.4 65.6 Q47.2 71.4 50.4 71.4 Q53.6 71.4 53.2 65.2 Q50.4 66.6 47.4 65.6Z" fill="${TG}" stroke="${ML}" stroke-width=".7" stroke-linejoin="round"/><path d="M50.3 66.4 V69.6" stroke="${TGD}" stroke-width=".6" stroke-linecap="round"/>${dimples}`,
    smirk:  `<path d="M44.4 64.8 Q51 67.6 56.8 61.8 Q51 65.6 44.4 64.8Z" fill="${ML}" stroke="${ML}" stroke-width=".7" stroke-linejoin="round"/><path d="M57.1 61 Q57.9 62 57.2 63" stroke="${ML}" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".7"/>`,
    braces: open("M42.6 62 Q50 63.2 57.4 62 Q56.6 71 50 71.2 Q43.4 71 42.6 62", topTeeth + `<path d="M43 63.2 H57" stroke="#A9B0BC" stroke-width=".9"/><g fill="#7BC3FF" stroke="#5E8FB8" stroke-width=".25">${[45, 48.3, 51.7, 55].map(x => `<rect x="${x - .8}" y="62.4" width="1.6" height="1.6" rx=".3"/>`).join("")}</g>`) + lip,
    lips:   `<path d="M43.4 63.4 Q46.6 60.8 50 62.4 Q53.4 60.8 56.6 63.4 Q53.6 68.6 50 68.6 Q46.4 68.6 43.4 63.4Z" fill="#E4577A"/><path d="M43.4 63.4 Q50 64.4 56.6 63.4" stroke="#A93352" stroke-width=".8" fill="none" stroke-linecap="round"/><path d="M47.6 66.4 Q50 67.2 52.4 66.4" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".55"/><path d="M45.6 62.4 Q47 61.6 48.4 62.2" stroke="#fff" stroke-width=".6" fill="none" stroke-linecap="round" opacity=".5"/>`
  }[mk] || "";
  const mouthS = SOFT ? mouthSoft : mouth;
  const beard = {
    stubble:  `<path d="M28 58 Q30 76 50 77 Q70 76 72 58 Q68 70 50 71 Q32 70 28 58Z" fill="${hc}" opacity=".28"/>`,
    mustache: `<path d="M42 61.5 Q46 57.5 50 60.5 Q54 57.5 58 61.5 Q54 63 50 61.8 Q46 63 42 61.5Z" fill="${hc}"/>`,
    curly:    `<path d="M50 60.5 Q45 57 40 60 Q37 62 38.5 58.5 M50 60.5 Q55 57 60 60 Q63 62 61.5 58.5" stroke="${hc}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    beard:    `<path d="M26 54 Q26 80 50 82 Q74 80 74 54 Q70 68 58 68 Q54 72 50 71 Q46 72 42 68 Q30 68 26 54Z" fill="${hc}"/><path d="M42 61.5 Q46 58 50 60.5 Q54 58 58 61.5" stroke="${hc}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    goatee:   `<path d="M45 71 Q50 80 55 71 Q50 73 45 71Z" fill="${hc}"/><path d="M43 61.5 Q46.5 59 50 60.5 Q53.5 59 57 61.5" stroke="${hc}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
  }[a.beard] || "";

  // ---- Gleraugu
  const glasses = {
    round:   `<g fill="#fff" fill-opacity=".22" stroke="${ink}" stroke-width="2.2"><circle cx="39" cy="51" r="8.4"/><circle cx="61" cy="51" r="8.4"/></g><path d="M47.4 50 Q50 48 52.6 50 M30.6 49 L24 46 M69.4 49 L76 46" stroke="${ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    square:  `<g fill="#fff" fill-opacity=".22" stroke="${ink}" stroke-width="2.4"><rect x="30" y="44" width="18" height="14" rx="3.5"/><rect x="52" y="44" width="18" height="14" rx="3.5"/></g><path d="M48 50 H52 M30 48 L24 46 M70 48 L76 46" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`,
    sun:     `<g fill="#1E2340" stroke="${ink}" stroke-width="2"><path d="M29 45 H48 Q48 58 38.5 58 Q29 58 29 45Z"/><path d="M52 45 H71 Q71 58 61.5 58 Q52 58 52 45Z"/></g><path d="M48 46 H52 M29 46 L24 45 M71 46 L76 45" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/><path d="M32 48 L37 48" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/><path d="M55 48 L60 48" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>`,
    hearts:  [39, 61].map(x => `<path d="M${x} 60 Q${x - 10} 53 ${x - 8.5} 46.5 Q${x - 5} 41.5 ${x} 46 Q${x + 5} 41.5 ${x + 8.5} 46.5 Q${x + 10} 53 ${x} 60Z" fill="#FF4F7B" fill-opacity=".7" stroke="#E0456A" stroke-width="2" stroke-linejoin="round"/>`).join("") + `<path d="M47 48 Q50 46.5 53 48 M30.5 47 L24 45 M69.5 47 L76 45" stroke="#E0456A" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    stars:   `${star(39)}${star(61)}<path d="M44 50 H56" stroke="#E09A1A" stroke-width="2"/>`,
    monocle: `<circle cx="61" cy="51" r="8.4" fill="#fff" fill-opacity=".22" stroke="#C9A227" stroke-width="2.4"/><path d="M68 56 Q72 70 66 80" stroke="#C9A227" stroke-width="1.2" fill="none"/>`
  }[a.glasses] || "";

  // ---- Höfuðföt
  const hatK = opts.crown ? "crown" : a.hat;
  const hat = {
    cap:       `<path d="M22 42 Q22 16 50 16 Q78 16 78 42Z" fill="${shirt}"/><path d="M50 38 Q74 33 90 41 Q74 46 50 44Z" fill="${shirtD}"/><circle cx="50" cy="17" r="3" fill="#fff" opacity=".8"/>`,
    backcap:   `<path d="M22 42 Q22 16 50 16 Q78 16 78 42Z" fill="${shirt}"/><path d="M30 40 Q14 36 6 42 Q18 46 32 44Z" fill="${shirtD}"/><rect x="42" y="36" width="16" height="5" rx="2.5" fill="${shirtD}"/>`,
    beanie:    `<path d="M21 42 Q21 12 50 12 Q79 12 79 42Z" fill="${shirt}"/><rect x="19" y="36" width="62" height="10" rx="5" fill="${shirtD}"/><circle cx="50" cy="10" r="7" fill="#fff"/><path d="M33 20 V36 M42 15 V36 M58 15 V36 M67 20 V36" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>`,
    santa:     `<path d="M22 40 Q30 8 58 10 Q78 12 86 34 L80 38 Q72 22 62 22 Q60 30 78 40Z" fill="#E8413B"/><rect x="19" y="35" width="62" height="10" rx="5" fill="#fff"/><circle cx="84" cy="38" r="6" fill="#fff"/>`,
    crown:     `<path d="M29 30 L31 9 L41 19 L50 5 L59 19 L69 9 L71 30Z" fill="#FFC845" stroke="#E0A020" stroke-width="1.8" stroke-linejoin="round"/><path d="M31 25 H69" stroke="#E0A020" stroke-width="1.6"/><circle cx="50" cy="19" r="3" fill="#FF6B4A"/><circle cx="39" cy="22" r="2.2" fill="#6C4DF6"/><circle cx="61" cy="22" r="2.2" fill="#13A26B"/><circle cx="50" cy="5" r="2" fill="#fff"/>`,
    tiara:     `<path d="M30 30 Q50 22 70 30 L66 22 L58 24 L50 12 L42 24 L34 22Z" fill="#E8E4F4" stroke="#B8B0D8" stroke-width="1.4" stroke-linejoin="round"/><circle cx="50" cy="20" r="3" fill="#FF7BB5"/><circle cx="40" cy="26" r="1.6" fill="#7BD3FF"/><circle cx="60" cy="26" r="1.6" fill="#7BD3FF"/>`,
    party:     `<path d="M36 28 L50 -2 L64 28Z" fill="${shirt}"/><path d="M40 20 L60 20 M44 11 L56 11" stroke="#fff" stroke-width="3" stroke-opacity=".7"/><circle cx="50" cy="-1" r="5" fill="#FFC845"/><path d="M34 28 Q50 33 66 28" stroke="${shirtD}" stroke-width="3" fill="none"/>`,
    wizard:    `<path d="M18 36 Q50 28 82 36 Q50 44 18 36Z" fill="#3B2C8F"/><path d="M30 34 L48 -6 Q52 -2 56 2 L70 34Z" fill="#4A37B0"/><g fill="#FFC845"><circle cx="46" cy="16" r="2"/><circle cx="58" cy="24" r="1.6"/><path d="M50 4 l1.2 2.6 l2.8 .3 l-2.1 1.9 l.6 2.8 l-2.5 -1.4 l-2.5 1.4 l.6 -2.8 l-2.1 -1.9 l2.8 -.3Z"/></g>`,
    chef:      `<rect x="30" y="22" width="40" height="14" rx="3" fill="#fff" stroke="#E2E2EA" stroke-width="1.4"/><g fill="#fff" stroke="#E2E2EA" stroke-width="1.4"><circle cx="36" cy="16" r="10"/><circle cx="50" cy="11" r="12"/><circle cx="64" cy="16" r="10"/></g><rect x="31" y="20" width="38" height="8" fill="#fff"/>`,
    viking:    `<path d="M22 40 Q22 14 50 14 Q78 14 78 40Z" fill="#A9AEB8"/><rect x="20" y="34" width="60" height="8" rx="3" fill="#8A6A3A"/><path d="M48 14 V40 M52 14 V40" stroke="#8A8F9A" stroke-width="1.6"/><g fill="#FFF4DC" stroke="#D8C49A" stroke-width="1.4"><path d="M23 32 Q8 24 10 6 Q16 20 28 24Z"/><path d="M77 32 Q92 24 90 6 Q84 20 72 24Z"/></g>`,
    bunny:     `<g fill="#fff" stroke="#E2DCE8" stroke-width="1.6"><ellipse cx="38" cy="10" rx="7" ry="17" transform="rotate(-12 38 10)"/><ellipse cx="62" cy="10" rx="7" ry="17" transform="rotate(12 62 10)"/></g><g fill="#FFB3C7"><ellipse cx="38" cy="11" rx="3.4" ry="11" transform="rotate(-12 38 11)"/><ellipse cx="62" cy="11" rx="3.4" ry="11" transform="rotate(12 62 11)"/></g><path d="M26 30 Q50 18 74 30" stroke="#FFB3C7" stroke-width="3" fill="none"/>`,
    cat:       `<g fill="${hc}"><path d="M26 32 L28 10 L44 24Z"/><path d="M74 32 L72 10 L56 24Z"/></g><g fill="#FFB3C7"><path d="M30 27 L31 16 L39 23Z"/><path d="M70 27 L69 16 L61 23Z"/></g>`,
    flowers:   `<path d="M24 34 Q50 24 76 34" stroke="#6FAE5E" stroke-width="2.4" fill="none"/>${[[26,33,"#FF7BB5"],[38,28,"#FFC845"],[50,26,"#7B5CFF"],[62,28,"#FF6B4A"],[74,33,"#7BD3FF"]].map(([x,y,c]) => `<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(r => `<ellipse rx="2.6" ry="4.2" transform="rotate(${r}) translate(0 -3.4)" fill="${c}"/>`).join("")}<circle r="2.2" fill="#FFF3C4"/></g>`).join("")}`,
    headphones:`<path d="M21 50 Q21 15 50 15 Q79 15 79 50" fill="none" stroke="${ink}" stroke-width="4.2"/><rect x="14" y="43" width="12" height="18" rx="5" fill="${shirt}" stroke="${ink}" stroke-width="1.6"/><rect x="74" y="43" width="12" height="18" rx="5" fill="${shirt}" stroke="${ink}" stroke-width="1.6"/>`,
    bandana:   `<path d="M22 38 Q22 18 50 18 Q78 18 78 38 Q50 30 22 38Z" fill="#E8413B"/><g fill="#fff" opacity=".8"><circle cx="36" cy="27" r="1.4"/><circle cx="50" cy="23" r="1.4"/><circle cx="64" cy="27" r="1.4"/><circle cx="43" cy="32" r="1.2"/><circle cx="57" cy="32" r="1.2"/></g><path d="M76 34 L88 30 L84 40Z" fill="#C9302B"/>`,
    cowboy:    `<ellipse cx="50" cy="32" rx="40" ry="8" fill="#9A6644"/><path d="M28 32 Q28 8 42 10 Q50 14 58 10 Q72 8 72 32Z" fill="#B07A52"/><path d="M28 28 H72" stroke="#5A3A26" stroke-width="4"/>`,
    tophat:    `<rect x="16" y="30" width="68" height="7" rx="3.5" fill="#1E2340"/><rect x="30" y="2" width="40" height="30" rx="3" fill="#2B2F4A"/><rect x="30" y="23" width="40" height="6" fill="#E8413B"/>`
  }[hatK] || "";
  // ---- Skraut
  const extra = {
    bow:      `<g transform="translate(70 24) rotate(18)"><path d="M0 0 Q-12 -10 -13 0 Q-12 10 0 0Z M0 0 Q12 -10 13 0 Q12 10 0 0Z" fill="#FF6B9A"/><circle r="3.4" fill="#E04A7C"/></g>`,
    flower:   `<g transform="translate(72 28)">${[0, 72, 144, 216, 288].map(r => `<ellipse rx="4" ry="6.5" transform="rotate(${r}) translate(0 -5)" fill="#FFB3D1"/>`).join("")}<circle r="3.6" fill="#FFC845"/></g>`,
    earrings: `<g fill="#FFC845" stroke="#E0A020" stroke-width="1"><circle cx="23" cy="61" r="2.6"/><circle cx="77" cy="61" r="2.6"/></g>`,
    star:     `<path d="M70 26 l2 4.4 l4.8 .5 l-3.6 3.2 l1 4.7 l-4.2 -2.4 l-4.2 2.4 l1 -4.7 l-3.6 -3.2 l4.8 -.5Z" fill="#FFC845" stroke="#E09A1A" stroke-width="1"/>`,
    bandaid:  `<g transform="rotate(-25 66 62)"><rect x="58" y="59" width="16" height="6" rx="3" fill="#F3C9A0"/><rect x="63" y="59" width="6" height="6" fill="#E8B48A"/></g>`,
    paint:    `<g stroke-width="1.8" fill="none" stroke-linecap="round"><path d="M27 63 Q32 58 37 63" stroke="#FF6B4A"/><path d="M28 65 Q32 61 36 65" stroke="#FFC845"/><path d="M29 67 Q32 64 35 67" stroke="#13A26B"/></g>`,
    heart:    `<path d="M68 66 Q62 62 64 59 Q66 57 68 60 Q70 57 72 59 Q74 62 68 66Z" fill="#FF4F7B"/>`
  }[a.extra] || "";

  // ---- Föt
  // Brjóstmynd eins og þrívíddarleikfang: breiðar, ávalar axlir og stuttur háls.
  // base = flíkin sjálf (undir hálsinum), top = kragi, tölur og annað sem liggur ofan á.
  const torso = `M8 118 V96 Q8 83 26 80.6 Q38 79 50 79 Q62 79 74 80.6 Q92 83 92 96 V118Z`;
  const c2 = t => `<g filter="url(#${id}c2)">${t}</g>`;
  const shirtL = shade(shirt, 1.22), dark = shade(shirt, 0.62);
  const crew = col => c2(`<path d="M38.5 80.6 Q50 88.5 61.5 80.6" stroke="${col}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
  const btn = (x, y) => `<circle cx="${x}" cy="${y}" r="1.25" fill="#1E2340"/><circle cx="${x - .35}" cy="${y - .4}" r=".4" fill="#fff" opacity=".7"/>`;
  const fits = {
    tee:      { base: `<path d="${torso}" fill="${shirt}"/>`, top: crew(shirtL) },
    collar:   { base: `<path d="${torso}" fill="${shirt}"/>${c2(`<path d="M40 78 Q50 72 60 78" stroke="#F4F4F7" stroke-width="5.6" fill="none" stroke-linecap="round"/>`)}`,
                top: `<path d="M44.6 80.5 L50 94 L55.4 80.5Z" fill="url(#${id}n)"/><path d="M44.6 80.5 L50 94 L55.4 80.5" fill="none" stroke="${shirtD}" stroke-width=".8" opacity=".6"/><path d="M50 93.5 V118" stroke="${shirtD}" stroke-width="1" opacity=".7"/>${btn(51.6, 87.5)}${btn(51.6, 92)}` +
                     c2(`<path d="M38 76.6 Q37.6 83.4 45.8 85.2 Q47.2 84 46.8 81.6 Q42.6 80.6 42.6 76.2 Q40.2 75.4 38 76.6Z M62 76.6 Q62.4 83.4 54.2 85.2 Q52.8 84 53.2 81.6 Q57.4 80.6 57.4 76.2 Q59.8 75.4 62 76.6Z" fill="#F4F4F7"/>`) +
                     c2(`<rect x="61" y="88.5" width="11" height="11" rx="2.2" fill="${shirt}"/><rect x="61" y="88.5" width="11" height="2.8" rx="1.2" fill="#F4F4F7"/>`) },
    hoodie:   { base: `<path d="${torso}" fill="${shirt}"/>${c2(`<path d="M33 84 Q36 73 50 73 Q64 73 67 84 Q50 80 33 84Z" fill="${shirtD}"/>`)}`,
                top: c2(`<path d="M35.5 80.5 Q50 93 64.5 80.5 Q61 88.5 50 89.5 Q39 88.5 35.5 80.5Z" fill="${shirtD}"/>`) + `<path d="M45.5 88 Q45 93 45.6 98.5 M54.5 88 Q55 93 54.4 98.5" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/>` + c2(`<rect x="44.3" y="97.6" width="2.6" height="3.6" rx="1.2" fill="#E8E8EE"/><rect x="53.1" y="97.6" width="2.6" height="3.6" rx="1.2" fill="#E8E8EE"/>`) },
    stripes:  { base: `<path d="${torso}" fill="${shirt}"/><clipPath id="${id}t"><path d="${torso}"/></clipPath><g clip-path="url(#${id}t)" stroke="#fff" stroke-opacity=".78" stroke-width="3.6"><path d="M0 88 H100 M0 96 H100 M0 104 H100"/></g>`, top: crew("#fff") },
    lopi:     { base: `<path d="${torso}" fill="${shade(shirt, 1.55)}"/>`,
                top: c2(`<path d="M24 83.5 Q50 105 76 83.5 Q64 79 50 79 Q36 79 24 83.5Z" fill="${shirt}"/>`) + `<g fill="#fff">${[30,36.5,43,50,57,63.5,70].map((x, i) => `<path d="M${x} ${85.5 + Math.abs(3 - i) * -0.6 + 3} l2.3 2.3 l-2.3 2.3 l-2.3 -2.3Z"/>`).join("")}</g><g fill="${shirtD}">${[33,40,46.5,53.5,60,67].map((x, i) => `<circle cx="${x}" cy="${93 - Math.abs(2.5 - i) * 1.1}" r="1.2"/>`).join("")}</g>` + crew(shade(shirt, 1.35)) },
    overalls: { base: `<path d="${torso}" fill="#F3F3F7"/>`,
                top: crew("#FFFFFF") + c2(`<path d="M33 118 V91 Q33 88 36 88 H64 Q67 88 67 91 V118Z" fill="${shirt}"/><path d="M36.5 89 L33 81.5 M63.5 89 L67 81.5" stroke="${shirt}" stroke-width="4.6" stroke-linecap="round"/><rect x="43" y="93" width="14" height="8" rx="2" fill="${shirtD}" opacity=".45"/>`) + `<circle cx="37.5" cy="91.5" r="1.7" fill="#FFC845"/><circle cx="62.5" cy="91.5" r="1.7" fill="#FFC845"/>` },
    dress:    { base: `<path d="${torso}" fill="${shirt}"/><g fill="#fff" opacity=".7">${[[22,94],[34,100],[46,95],[60,101],[72,94],[82,100],[28,86],[76,86]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join("")}</g>`,
                top: c2(`<path d="M50 84 Q44 89.5 38.5 86.5 Q36 83 39 80.2 Q44 82 50 84Z M50 84 Q56 89.5 61.5 86.5 Q64 83 61 80.2 Q56 82 50 84Z" fill="#fff"/>`) + `<circle cx="50" cy="86" r="1.5" fill="#FF6B9A"/>` },
    jersey:   { base: `<path d="${torso}" fill="${shirt}"/><clipPath id="${id}t"><path d="${torso}"/></clipPath><g clip-path="url(#${id}t)"><path d="M8 118 V92 Q10 84 22 81.6 L27 118Z M92 118 V92 Q90 84 78 81.6 L73 118Z" fill="#fff" opacity=".9"/></g><text x="50" y="102" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="12.5" fill="#fff" stroke="${dark}" stroke-width="1.3" paint-order="stroke" text-anchor="middle">10</text>`,
                top: c2(`<path d="M39 80.4 L50 90 L61 80.4" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`) },
    tie:      { base: `<path d="${torso}" fill="${shirt}"/><path d="M39.5 80 L50 99 L60.5 80Z" fill="#F7F7FA"/>`,
                top: c2(`<path d="M45 80.6 L50 86.5 L42.5 85.5Z M55 80.6 L50 86.5 L57.5 85.5Z" fill="#fff"/>`) + c2(`<path d="M50 86.5 L47.6 89 L48.8 101 L50 102.5 L51.2 101 L52.4 89Z" fill="${shade(shirt, shirt === "#1E2340" ? 2.2 : 0.7)}"/>`) + c2(`<path d="M39.5 80 L50 99 L44 118 L30 118 L35 86Z M60.5 80 L50 99 L56 118 L70 118 L65 86Z" fill="${shade(shirt, 0.88)}"/>`) + btn(50, 103.5) }
  };
  const fit = fits[a.outfit] || fits.tee;
  const outfit = fit.base;

  const animCls = opts.anim ? " anim" : "";
  // Mýkri, „málaðri“ áferð: litbrigði á húð, hári, fötum og bakgrunni, skuggar og ljós
  const g = (k, a1, b1, stops) => `<radialGradient id="${id}${k}" cx="${a1}" cy="${b1}" r=".75">${stops}</radialGradient>`;
  const st = (o, c, op = 1) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`;
  const defs = `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath>
      ${g("f", ".4", ".32", st(0, skinL) + st(.5, skin) + st(1, shade(skin, 0.93)))}
      ${g("e", ".4", ".35", st(0, skin) + st(1, shade(skin, 0.84)))}
      ${g("b", ".5", ".38", st(0, shade(bg, 1.35)) + st(.7, bg) + st(1, shade(bg, 0.93)))}
      ${g("k", ".5", ".5", st(0, "#FF6F8C", SOFT ? .8 : .55) + st(SOFT ? .45 : 0, "#FF6F8C", SOFT ? .5 : .55) + st(1, "#FF7F98", 0))}
      ${g("w", ".45", ".35", st(0, "#FFFFFF") + st(1, "#EEF0F6"))}
      ${g("i", ".5", ".8", st(0, shade(iris, 1.45)) + st(.6, iris) + st(1, shade(iris, 0.6)))}
      ${g("i2", ".5", ".72", st(0, irisW(1.65)) + st(.35, irisW(1.25)) + st(.7, iris) + st(.92, shade(iris, .7)) + st(1, shade(iris, .5)))}
      <linearGradient id="${id}h" x1="0" y1="0" x2=".35" y2="1">${st(0, shade(hc, 1.28))}${st(.45, hc)}${st(1, shade(hc, 0.78))}</linearGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1">${st(0, "#fff", .22)}${st(.35, "#fff", 0)}${st(1, "#000", .14)}</linearGradient>
      <clipPath id="${id}fc"><ellipse cx="50" cy="49" rx="27" ry="26"/></clipPath>
      <mask id="${id}mt"><g fill="#fff" stroke="#fff">${hairM(top)}</g></mask>
      <mask id="${id}ms"><g transform="translate(1 3.4)">${hairM(top)}</g></mask>
      <mask id="${id}mb"><g>${hairM(back)}</g></mask>
      ${clayF(id + "c", 4.5, 5)}${clayF(id + "cf", 5, 4.2, .26, "#FFEAE0")}${clayF(id + "c2", 1.8, 2.6, .5, "#fff", 40)}${clayF(id + "c3", 1, 1.6, .5, "#fff", 120)}<filter id="${id}bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
      <linearGradient id="${id}n" x1="0" y1="0" x2="0" y2="1">${st(0, shade(skin, 0.66))}${st(.45, shade(skin, 0.8))}${st(1, shade(skin, 0.94))}</linearGradient>
    </defs>`;
  let inner = `${defs}
    <g clip-path="url(#${id})">
      <rect width="100" height="100" fill="url(#${id}b)"/>${pat}
      <g transform="translate(50 16) scale(.86) translate(-50 -16)">
      <g class="avbody"><ellipse cx="50" cy="86" rx="20" ry="5" fill="#000" opacity=".2" filter="url(#${id}bl)"/><g filter="url(#${id}c)">${outfit}</g><g filter="url(#${id}c2)"><path d="M42.4 86 V64 H57.6 V86 Q50 88 42.4 86Z" fill="url(#${id}n)"/></g><ellipse cx="50" cy="71" rx="9" ry="3.6" fill="${shade(skin, 0.55)}" opacity=".35" filter="url(#${id}bl)"/>${fit.top}<path d="${torso}" fill="url(#${id}s)" opacity=".6"/></g>
      <g class="avhead">
        <g filter="url(#${id}c)">${hairG(back)}</g>${back && !curlyHair ? `<g mask="url(#${id}mb)"><g fill="${hcS}" opacity=".28"><path d="${lk(27, 38, 23, 60, 22, 84, 1.3)}"/><path d="${lk(73, 38, 77, 60, 78, 84, 1.3)}"/><path d="${lk(31, 52, 28, 68, 30, 82, 1)}"/><path d="${lk(69, 52, 72, 68, 70, 82, 1)}"/><path d="${lk(22, 56, 19, 70, 18, 84, .9)}"/><path d="${lk(78, 56, 81, 70, 82, 84, .9)}"/></g><g fill="${hcL}" opacity=".3"><path d="${lk(24, 42, 20, 60, 20, 76, 1.5)}"/><path d="${lk(76, 42, 80, 60, 80, 76, 1.5)}"/></g>${flatSt ? backStrands(hc) : ""}</g>` : ""}${curlB}
        <g filter="url(#${id}c2)"><circle cx="23.5" cy="53" r="5.5" fill="url(#${id}e)"/><circle cx="76.5" cy="53" r="5.5" fill="url(#${id}e)"/></g>
        <ellipse cx="23.5" cy="53.5" rx="2.6" ry="3.2" fill="#FF8FA3" opacity=".22"/><ellipse cx="76.5" cy="53.5" rx="2.6" ry="3.2" fill="#FF8FA3" opacity=".22"/><path d="M22 54 Q23.5 50.5 25.5 54" stroke="${skinD}" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M78 54 Q76.5 50.5 74.5 54" stroke="${skinD}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
        <g filter="url(#${id}cf)"><ellipse cx="50" cy="49" rx="27" ry="26" fill="url(#${id}f)"/></g>${SOFT && top && !curlyHair ? `<clipPath id="${id}fc"><ellipse cx="50" cy="49" rx="27" ry="26"/></clipPath><filter id="${id}hb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.3"/></filter><g clip-path="url(#${id}fc)"><g transform="translate(0 3)" filter="url(#${id}hb)" opacity=".42">${top.split(`fill="${hc}"`).join(`fill="${mixC(skin, "#6B2E3A", .55)}"`)}</g></g>` : ""}
        <path d="M29 62 Q34 74 50 75 Q66 74 71 62 Q66 71 50 72 Q34 71 29 62Z" fill="${skinD}" opacity=".22"/>
        
        ${cheeks}${beard}
        <g class="aveyes">${eyes}</g>${flatSt ? "" : `<g filter="url(#${id}c3)">${brows}</g>`}${a.nose !== "none" ? `<ellipse cx="50.6" cy="60.6" rx="4" ry="1.5" fill="${shade(skin, 0.6)}" opacity=".3" filter="url(#${id}bl)"/>` : ""}${noseSoft != null ? noseSoft : noseF != null ? noseF : nose}${mouthS}${glasses ? `<g filter="url(#${id}c3)">${glasses}</g>` : ""}
        ${top ? `<g clip-path="url(#${id}fc)"><g filter="url(#${id}bl)"><rect width="100" height="100" fill="${shade(skin, 0.55)}" opacity=".42" mask="url(#${id}ms)"/></g></g>` : ""}
        <g filter="url(#${id}c)">${hairG(top)}</g>${top && !curlyHair ? `<g mask="url(#${id}mt)"><g fill="${hcS}" opacity=".3"><path d="${lk(49, 17, 39, 24, 30, 42, 1.5)}"/><path d="${lk(50, 18, 46, 26, 42, 35, 1.1)}"/><path d="${lk(53, 18, 59, 25, 64, 34, 1.1)}"/><path d="${lk(54, 17, 65, 23, 73, 40, 1.5)}"/><path d="${lk(47, 17, 33, 21, 25, 44, 1.1)}"/><path d="${lk(55, 17, 70, 21, 76, 44, 1)}"/></g><g fill="${hcL}" opacity=".22"><path d="${lk(48, 19, 40, 22, 35, 31, 1.7)}"/><path d="${lk(55, 19, 62, 22, 67, 30, 1.4)}"/><path d="${lk(51, 20, 50, 25, 48, 30, 1)}"/></g>${flatSt ? hairStrands(hc, hcS, id) : ""}</g>` : ""}${curlT}
        ${flatSt && brows ? `<g class="avbrows" transform="translate(0 -2.6)">${brows.replace(/stroke="([^"]+)" stroke-width="([\d.]+)"/g, (m, c, w) => `stroke="${skin}" stroke-opacity="${SOFT ? 0 : 1}" stroke-width="${(w * (SOFT ? 1 : 1.45) + (SOFT ? 1.4 : 2.2)).toFixed(1)}"`)}${brows.replace(/stroke="([^"]+)" stroke-width="([\d.]+)"/g, (m, c, w) => `stroke="${c}" stroke-width="${(w * (SOFT ? 1 : 1.45)).toFixed(1)}"`)}</g>` : ""}<g filter="url(#${id}c2)">${hat}${extra}</g>
      </g>
      </g>
      <circle cx="50" cy="50" r="49.2" fill="none" stroke="#000" stroke-opacity=".06" stroke-width="1.6"/>
    </g>`;
  // Þrívídd: tilbúin mynd úr skjákortinu ef hún er til, annars gamla teikningin þar til hún er klár
  const is3 = use3d();
  // Flati stíllinn: heilir litir, blekútlína og blekhringur utan um myndina
  if (!want3d()) inner = flatSVG(inner, { hi: false }).replace('stroke="#000" stroke-opacity=".06" stroke-width="1.6"', `stroke="${INK}" stroke-width="${Math.max(1.6, Math.min(3, 120 / size)).toFixed(2)}"`);
  if (is3) {
    start3d();
    const zb = opts.zb, k = key3(a, opts) + (zb ? "|z" + zb.join(",") : ""), url = got3(k);
    const imgAt = zb ? `x="${zb[0]}" y="${zb[1]}" width="${zb[2]}" height="${zb[2]}"` : `width="100" height="100"`;
    const s0 = inner.indexOf('<g transform="translate(50 16)'), s1 = inner.lastIndexOf('<circle cx="50" cy="50" r="49.2"');
    if (url && size >= 120) LASTBIG = url;
    let fig;
    if (url) fig = `<image class="av3d" ${imgAt} href="${url}"/>`;
    else if (opts.img) {
      // Smámynd í ritlinum: tilbúna myndin strax, þín fígúra teiknuð í rólegheitum og látin birtast ofan á
      ask3(k, a, opts);
      fig = `<g data-k3="${k.replace(/"/g, "&quot;")}" data-sz="${size}" data-keep="1" data-rect="${zb.join(" ")}"><image class="av3d" ${imgAt} href="${opts.img}"/></g>`;
    } else {
      ask3(k, a, opts);
      // Meðan nýja útlitið er teiknað: núverandi útlit (í ritlinum) eða mjúk skuggamynd, aldrei gamla flata teikningin
      const prev = (opts.base && got3(key3(opts.base, opts))) || (opts.base || size >= 120 ? LASTBIG : null);
      const hairOn = a.hair !== "none" && a.hair !== "bald";
      fig = `<g data-k3="${k.replace(/"/g, "&quot;")}" data-sz="${size}"${zb ? ` data-rect="${zb.join(" ")}"` : ""}>${known(k) ? "" : ph3([[50, 112, 42, 32, shirt], [50, 76, 11, 10, skin], hairOn && [50, 37, 25, 20, hc], [50, 48, 22.5, 24.5, skin]], prev)}</g>`;
    }
    inner = inner.slice(0, s0) + fig + inner.slice(s1);
  }
  // Inni í borðmyndinni: teiknað sem tilbúin mynd svo birtan sé reiknuð einu sinni, ekki í hvert sinn sem eitthvað hreyfist við borðið
  if (opts.x != null && !opts.anim && !is3) {
    const k = figKey(a, size, opts), done = PNG.get(k);
    const href = done || `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size * 5}" height="${size * 5}" viewBox="0 0 100 100">${inner}</svg>`)}`;
    return `<image class="figin" x="${opts.x}" y="${opts.y}" width="${size}" height="${size}"${done ? "" : ` data-k="${k.replace(/"/g, "&quot;")}"`} href="${href}"/>`;
  }
  if (opts.x != null) return `<svg class="figin${animCls}" x="${opts.x}" y="${opts.y}" width="${size}" height="${size}" viewBox="0 0 100 100" overflow="visible">${inner}</svg>`;
  return `<svg class="fig${animCls}" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
}
