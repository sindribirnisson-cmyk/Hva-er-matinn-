// Fígúrur: hver og einn býr til sína eigin. Teiknað sem SVG, engar myndaskrár.
// Krúttlegur stíll: stórt höfuð, stór augu með glampa, nef, augabrúnir, rjóðar kinnar.
// Fígúran er geymd sem lítill hlutur, t.d. { skin: 2, hair: "short", hat: "chef", ... }.
// Eldri fígúrur (með "acc") virka áfram.

export const AV = {
  skin:      ["#FFE7D6", "#FFDCC2", "#F8CDA8", "#EDB48B", "#DDA176", "#CF9168", "#B27650", "#8E5B3C", "#6E4430", "#B9E3FF", "#D8C8FF", "#C5F0C8"],
  hairColor: ["#2E2228", "#4A3328", "#6B4530", "#9A5B2E", "#C27A3A", "#E3B24F", "#F2D88A", "#E0663F", "#B93A2E", "#E8E4DC", "#8E8E9E", "#7B5CFF", "#FF7BB5", "#3BB39A", "#2F7DF6", "#FF9F45"],
  eyeColor:  ["#3B2A22", "#6B4A2E", "#3C7FD0", "#3E9A62", "#8E7A3A", "#6E7787", "#7B5CFF"],
  shirt:     ["#6C4DF6", "#13A26B", "#2F7DF6", "#F08A1C", "#FF6B4A", "#FF7BB5", "#FFC845", "#1E2340", "#E8E4DC", "#3BB39A", "#B93A2E", "#8E8E9E"],
  bg:        ["#EEEAFF", "#DDF5EA", "#E3EEFF", "#FFEFD9", "#FFE3DC", "#FFF3C4", "#FCE4F2", "#E6F7F4", "#F1F1F4", "#1E2340"],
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
  bgPattern: ["plain", "dots", "stars", "hearts", "stripes"]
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
  bgPattern: { plain: "Einlitt", dots: "Doppur", stars: "Stjörnur", hearts: "Hjörtu", stripes: "Rendur" }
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
    extra: maybe(0.25, ["bow", "flower", "earrings", "star"], "none"), outfit: pick(AV.outfit), bgPattern: maybe(0.4, AV.bgPattern.slice(1), "plain")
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

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f))));
  return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
}

let n = 0;
// Leir-/vínyláferð eins og í þrívíddarteikningum: mjúk birta ofan frá vinstri, skuggi á brúnum og mjúkur gljái.
// Unnið úr útlínu hvers hluta (höfuð, hár, föt) svo allar samsetningar fái sama þrívíddarútlit.
export function clayF(fid, blur, depth) {
  return `<filter id="${fid}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="${blur}" result="b"/>
    <feDiffuseLighting in="b" surfaceScale="${depth}" diffuseConstant="1.24" lighting-color="#fff" result="d0"><feDistantLight azimuth="240" elevation="62"/></feDiffuseLighting><feGaussianBlur in="d0" stdDeviation="${blur * .35}" result="d"/>
    <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1" result="sh"/>
    <feSpecularLighting in="b" surfaceScale="${depth}" specularConstant=".5" specularExponent="22" lighting-color="#fff" result="s0"><feDistantLight azimuth="240" elevation="52"/></feSpecularLighting><feGaussianBlur in="s0" stdDeviation="${blur * .35}" result="s"/>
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
export function avatarSVG(a, size = 40, opts = {}) {
  a = fixAvatar(a);
  const id = "av" + (n++);
  const skin = AV.skin[a.skin] || AV.skin[0], skinD = shade(skin, 0.82), skinL = shade(skin, 1.25);
  const hc = AV.hairColor[a.hairColor] || AV.hairColor[0], hcD = shade(hc, 0.75);
  const iris = AV.eyeColor[a.eyeColor] || AV.eyeColor[0];
  const shirt = AV.shirt[a.shirt] || AV.shirt[0], shirtD = shade(shirt, 0.8), bg = AV.bg[a.bg] || AV.bg[0];
  const ink = "#2B2033", line = "";
  const eyesK = opts.mood === "happy" && !["stars", "hearts"].includes(a.eyes) ? "happy" : a.eyes;
  const shine = d => `<path d="${d}" stroke="#fff" stroke-opacity=".3" stroke-width="2.4" stroke-dasharray="6 2.5 3 2.5" fill="none" stroke-linecap="round"/>`;

  // ---- Bakgrunnur
  const pat = {
    dots:    `<g fill="#fff" opacity=".45">${[[14,18],[34,10],[86,30],[90,62],[10,60],[22,86],[80,88]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join("")}</g>`,
    stars:   `<g fill="#fff" opacity=".6">${[[14,20],[86,24],[12,64],[88,66]].map(([x,y]) => `<path d="M${x} ${y-5} L${x+1.5} ${y-1.5} L${x+5} ${y} L${x+1.5} ${y+1.5} L${x} ${y+5} L${x-1.5} ${y+1.5} L${x-5} ${y} L${x-1.5} ${y-1.5}Z"/>`).join("")}</g>`,
    hearts:  `<g fill="#FF8FB8" opacity=".45">${[[14,22],[86,26],[12,66],[89,68]].map(([x,y]) => `<path d="M${x} ${y+4} Q${x-7} ${y-1} ${x-3} ${y-5} Q${x} ${y-6} ${x} ${y-2} Q${x} ${y-6} ${x+3} ${y-5} Q${x+7} ${y-1} ${x} ${y+4}Z"/>`).join("")}</g>`,
    stripes: `<g stroke="#fff" stroke-opacity=".35" stroke-width="6">${[-40,-20,0,20,40,60,80,100,120].map(x => `<path d="M${x} 110 L${x+60} -10"/>`).join("")}</g>`
  }[a.bgPattern] || `<circle cx="78" cy="20" r="14" fill="#fff" opacity=".35"/>`;

  // ---- Hár fyrir aftan höfuðið
  // Teiknimyndahár: lokkar (mjóir oddar) með dökkum skilum og ljósum lokkum, krullur með ljósi og skugga
  const lk = (x0, y0, cx, cy, x1, y1, w) => `M${x0} ${y0} Q${cx - w} ${cy} ${x1} ${y1} Q${cx + w} ${cy} ${x0} ${y0}Z`;
  const hcS = shade(hc, 0.58), hcL = shade(hc, 1.6);
  const curls = (pts, r) => pts.map(([x, y]) => `<path d="M${x - r * .62} ${y - r * .1} A${r * .66} ${r * .66} 0 0 1 ${x + r * .15} ${y - r * .62}" stroke="${hcL}" stroke-opacity=".5" stroke-width="${r * .2}" fill="none" stroke-linecap="round"/><path d="M${x + r * .7} ${y + r * .05} A${r * .72} ${r * .72} 0 0 1 ${x - r * .1} ${y + r * .72}" stroke="${hcS}" stroke-opacity=".45" stroke-width="${r * .22}" fill="none" stroke-linecap="round"/><path d="M${x - r * .25} ${y + r * .15} q${r * .3} ${-r * .45} ${r * .5} 0 q${-r * .1} ${r * .35} ${-r * .45} ${r * .15}" stroke="${hcS}" stroke-opacity=".35" stroke-width="${r * .12}" fill="none" stroke-linecap="round"/>`).join("");
  const curlB = a.hair === "afro" ? curls(CURL.afro, 14) : a.hair === "curly" ? curls(CURL.curlyB, 10.5) : "";
  const curlT = a.hair === "curly" ? curls(CURL.curlyT, 8) : "";
  const curlyHair = a.hair === "afro" || a.hair === "curly";
  const back = {
    long:     `<path d="M20 50 Q18 14 50 14 Q82 14 80 50 L84 84 Q66 80 64 66 L36 66 Q34 80 16 84Z" fill="${hc}"/>`,
    wavy:     `<path d="M20 48 Q18 14 50 14 Q82 14 80 48 Q86 58 80 66 Q86 74 78 82 L64 70 L36 70 L22 82 Q14 74 20 66 Q14 58 20 48Z" fill="${hc}"/>`,
    pigtails: `<g fill="${hc}"><ellipse cx="16" cy="58" rx="9" ry="15" transform="rotate(18 16 58)"/><ellipse cx="84" cy="58" rx="9" ry="15" transform="rotate(-18 84 58)"/></g><g fill="#FF7BB5"><circle cx="23" cy="45" r="3.6"/><circle cx="77" cy="45" r="3.6"/></g>`,
    braids:   `<g fill="${hc}">${[0,1,2,3].map(i => `<ellipse cx="22" cy="${56 + i * 8}" rx="6" ry="5"/><ellipse cx="78" cy="${56 + i * 8}" rx="6" ry="5"/>`).join("")}</g><g fill="${shirt}"><circle cx="22" cy="88" r="3"/><circle cx="78" cy="88" r="3"/></g>`,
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
    buzz:     `<path d="M24 44 Q23 20 50 20 Q77 20 76 44 Q70 30 50 29 Q30 30 24 44Z" fill="${hc}" opacity=".75"/>`,
    spiky:    `<path d="M22 47 L25 25 L34 31 L38 15 L47 27 L53 12 L59 27 L67 16 L69 31 L78 26 L78 47 Q70 34 50 33 Q30 34 22 47Z" fill="${hc}"/>`,
    mohawk:   `<path d="M24 44 Q23 24 50 22 Q77 24 76 44 Q70 32 50 31 Q30 32 24 44Z" fill="${hc}" opacity=".45"/><path d="M42 33 L40 18 L46 22 L48 6 L53 20 L58 10 L58 24 L62 20 L60 33Z" fill="${hc}"/>`,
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
  const eye = (x, lash) => `<ellipse cx="${x}" cy="51" rx="5.8" ry="6.8" fill="url(#${id}w)"/><g class="avlook"><circle cx="${x + 0.6}" cy="52" r="4.5" fill="url(#${id}i)"/><circle cx="${x + 0.6}" cy="52.3" r="2.4" fill="${ink}"/></g><path d="M${x - 5.6} 49.2 Q${x} 43.6 ${x + 5.6} 49.2" stroke="${ink}" stroke-opacity=".22" stroke-width="1.6" fill="none"/><ellipse cx="${x - 1.2}" cy="49.6" rx="1.9" ry="2.1" fill="#fff"/><circle cx="${x + 2.2}" cy="54.3" r=".95" fill="#fff" opacity=".9"/>${lash ? `<path d="M${x - 6} 47 L${x - 8.5} 44.5 M${x - 3} 45 L${x - 4} 41.8 M${x + 6} 47 L${x + 8.5} 44.5" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>` : ""}`;
  const arc = x => `<path d="M${x - 5} 52 Q${x} 45.5 ${x + 5} 52" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  const star = x => `<path d="M${x} 45 L${x + 1.9} 49.6 L${x + 6.6} 50 L${x + 3} 53.2 L${x + 4.1} 58 L${x} 55.4 L${x - 4.1} 58 L${x - 3} 53.2 L${x - 6.6} 50 L${x - 1.9} 49.6Z" fill="#FFC845" stroke="#E09A1A" stroke-width="1" stroke-linejoin="round"/>`;
  const heart = (x, c) => `<path d="M${x} 57 Q${x - 8} 51 ${x - 5} 47 Q${x - 2} 44 ${x} 48 Q${x + 2} 44 ${x + 5} 47 Q${x + 8} 51 ${x} 57Z" fill="${c || "#FF4F7B"}"/>`;
  const eyes = {
    big:     eye(39) + eye(61),
    lashes:  eye(39, 1) + eye(61, 1),
    sparkle: eye(39) + eye(61) + `<g fill="#fff"><path d="M36 50 l1 -2 l1 2 l2 1 l-2 1 l-1 2 l-1 -2 l-2 -1Z"/><path d="M58 50 l1 -2 l1 2 l2 1 l-2 1 l-1 2 l-1 -2 l-2 -1Z"/></g>`,
    happy:   arc(39) + arc(61),
    wink:    eye(39) + `<path d="M56 52 Q61 49 66 52" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    sleepy:  `<path d="M34 52 Q39 55 44 52 M56 52 Q61 55 66 52" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    stars:   star(39) + star(61),
    hearts:  heart(39) + heart(61),
    dots:    `<circle cx="39" cy="51" r="3.3" fill="${ink}"/><circle cx="61" cy="51" r="3.3" fill="${ink}"/><circle cx="38" cy="50" r="1" fill="#fff"/><circle cx="60" cy="50" r="1" fill="#fff"/>`
  }[eyesK] || eye(39) + eye(61);
  const browC = a.hair === "none" || a.hair === "buzz" ? shade(skin, 0.6) : hcD;
  const brows = {
    soft:   `<path d="M34 42 Q39 39.5 44 41.5 M56 41.5 Q61 39.5 66 42" stroke="${browC}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    thick:  `<path d="M33 42 Q39 38.5 45 41 M55 41 Q61 38.5 67 42" stroke="${browC}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`,
    arched: `<path d="M33 43 Q38 36.5 45 41 M55 41 Q62 36.5 67 43" stroke="${browC}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    raised: `<path d="M34 39 Q39 35 44 38 M56 38 Q61 35 66 39" stroke="${browC}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    cross:  `<path d="M34 40 L44 43 M56 43 L66 40" stroke="${browC}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
  }[a.brows] || "";
  const nose = {
    button: `<path d="M47.5 57.5 Q50 59.5 52.5 57.5" stroke="${skinD}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    dot:    `<ellipse cx="50" cy="57" rx="1.8" ry="1.3" fill="${skinD}"/>`,
    round:  `<ellipse cx="50" cy="56.5" rx="4" ry="3.2" fill="${shade(skin, 0.92)}"/><ellipse cx="49" cy="55.6" rx="1.4" ry="1" fill="#fff" opacity=".5"/>`,
    long:   `<path d="M49 50 Q47 57 50 59 Q52.5 59.5 53 58" stroke="${skinD}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
  }[a.nose] || "";
  const ckB = `<ellipse cx="34" cy="60" rx="6.4" ry="4.2" fill="url(#${id}k)"/><ellipse cx="66" cy="60" rx="6.4" ry="4.2" fill="url(#${id}k)"/>`;
  const ckF = `<g fill="${shade(skin, 0.7)}" opacity=".6">${[[31,58],[35,60],[33,62],[65,58],[69,60],[67,62]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r=".9"/>`).join("")}</g>`;
  const cheeks = { blush: ckB, freckles: ckF, both: ckB + ckF }[a.cheeks] || "";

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
  const torso = `M17 104 Q17 80 50 80 Q83 80 83 104Z`;
  const outfit = {
    tee:      `<path d="${torso}" fill="${shirt}"/><path d="M40 81 Q50 89 60 81" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>`,
    hoodie:   `<path d="${torso}" fill="${shirt}"/><path d="M30 84 Q50 98 70 84 Q66 80 50 80 Q34 80 30 84Z" fill="${shirtD}"/><path d="M45 88 V98 M55 88 V98" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="45" cy="99" r="1.6" fill="#fff"/><circle cx="55" cy="99" r="1.6" fill="#fff"/>`,
    stripes:  `<path d="${torso}" fill="${shirt}"/><clipPath id="${id}t"><path d="${torso}"/></clipPath><g clip-path="url(#${id}t)" stroke="#fff" stroke-opacity=".7" stroke-width="3.5"><path d="M10 87 H90 M10 95 H90 M10 103 H90"/></g>`,
    lopi:     `<path d="${torso}" fill="${shade(shirt, 1.5)}"/><path d="M26 82 Q50 102 74 82 Q66 79 50 79 Q34 79 26 82Z" fill="${shirt}"/><g fill="#fff">${[32,38,44,50,56,62,68].map((x, i) => `<path d="M${x} ${84 + (i % 2) * 2} l2.5 2.5 l-2.5 2.5 l-2.5 -2.5Z"/>`).join("")}</g><g fill="${shirtD}">${[35,47,53,65].map(x => `<circle cx="${x}" cy="92" r="1.4"/>`).join("")}</g>`,
    collar:   `<path d="${torso}" fill="${shirt}"/><path d="M38 80 L50 90 L44 92Z M62 80 L50 90 L56 92Z" fill="#fff"/><path d="M50 90 V104" stroke="${shirtD}" stroke-width="1.4"/><circle cx="50" cy="96" r="1.2" fill="${shirtD}"/>`,
    overalls: `<path d="${torso}" fill="#fff"/><path d="M34 104 V88 H66 V104Z" fill="${shirt}"/><path d="M36 88 L32 80 M64 88 L68 80" stroke="${shirt}" stroke-width="5" stroke-linecap="round"/><circle cx="38" cy="91" r="1.8" fill="#FFC845"/><circle cx="62" cy="91" r="1.8" fill="#FFC845"/>`,
    dress:    `<path d="${torso}" fill="${shirt}"/><path d="M40 81 Q50 90 60 81" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><g fill="#fff" opacity=".6">${[[32,92],[44,98],[56,92],[68,98],[50,86]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join("")}</g>`,
    jersey:   `<path d="${torso}" fill="${shirt}"/><path d="M17 104 Q17 86 28 82 L32 104Z M83 104 Q83 86 72 82 L68 104Z" fill="#fff" opacity=".85"/><text x="50" y="99" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="13" fill="#fff" stroke="${shade(shirt, 0.6)}" stroke-width="1.4" paint-order="stroke" text-anchor="middle">10</text>`,
    tie:      `<path d="${torso}" fill="#fff"/><path d="M36 80 L50 88 L64 80" fill="none" stroke="#E2E2EA" stroke-width="2"/><path d="M50 86 L46 90 L48 104 L52 104 L54 90Z" fill="${shirt}"/><path d="M17 104 Q17 84 34 81 L42 104Z M83 104 Q83 84 66 81 L58 104Z" fill="${shirtD}"/>`
  }[a.outfit] || `<path d="${torso}" fill="${shirt}"/>`;

  const animCls = opts.anim ? " anim" : "";
  // Mýkri, „málaðri“ áferð: litbrigði á húð, hári, fötum og bakgrunni, skuggar og ljós
  const g = (k, a1, b1, stops) => `<radialGradient id="${id}${k}" cx="${a1}" cy="${b1}" r=".75">${stops}</radialGradient>`;
  const st = (o, c, op = 1) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`;
  const defs = `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath>
      ${g("f", ".38", ".3", st(0, skinL) + st(.45, skin) + st(1, shade(skin, 0.86)))}
      ${g("e", ".4", ".35", st(0, skin) + st(1, shade(skin, 0.84)))}
      ${g("b", ".5", ".38", st(0, shade(bg, 1.35)) + st(.7, bg) + st(1, shade(bg, 0.93)))}
      ${g("k", ".5", ".5", st(0, "#FF7F98", .55) + st(1, "#FF7F98", 0))}
      ${g("w", ".45", ".35", st(0, "#FFFFFF") + st(1, "#EEF0F6"))}
      ${g("i", ".5", ".8", st(0, shade(iris, 1.45)) + st(.6, iris) + st(1, shade(iris, 0.6)))}
      <linearGradient id="${id}h" x1="0" y1="0" x2=".35" y2="1">${st(0, shade(hc, 1.28))}${st(.45, hc)}${st(1, shade(hc, 0.78))}</linearGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1">${st(0, "#fff", .22)}${st(.35, "#fff", 0)}${st(1, "#000", .14)}</linearGradient>
      <clipPath id="${id}fc"><ellipse cx="50" cy="49" rx="27" ry="26"/></clipPath>
      <mask id="${id}mt"><g fill="#fff" stroke="#fff">${hairM(top)}</g></mask>
      <mask id="${id}ms"><g transform="translate(1 3.4)">${hairM(top)}</g></mask>
      <mask id="${id}mb"><g>${hairM(back)}</g></mask>
      ${clayF(id + "c", 4.5, 5)}${clayF(id + "c2", 1.8, 2.6)}<filter id="${id}bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
      <linearGradient id="${id}n" x1="0" y1="0" x2="0" y2="1">${st(0, shade(skin, 0.7))}${st(.6, skinD)}${st(1, skin)}</linearGradient>
    </defs>`;
  const inner = `${defs}
    <g clip-path="url(#${id})">
      <rect width="100" height="100" fill="url(#${id}b)"/>${pat}
      <g class="avbody"><ellipse cx="50" cy="84" rx="14" ry="4" fill="#000" opacity=".22" filter="url(#${id}bl)"/><g filter="url(#${id}c)">${outfit}<rect x="44" y="68" width="12" height="14" rx="5" fill="url(#${id}n)"/></g><g style="display:none"><path d="${torso}" fill="url(#${id}s)"/><g fill="none" stroke="#000" stroke-opacity=".1" stroke-width="1.4" stroke-linecap="round"><path d="M27 90 Q31 96 29 104 M73 90 Q69 96 71 104 M42 96 Q46 99 44 104"/></g><ellipse cx="50" cy="81" rx="15" ry="3.2" fill="#000" opacity=".1"/></g><ellipse cx="50" cy="80.5" rx="10" ry="3.4" fill="#000" opacity=".22" filter="url(#${id}bl)"/></g>
      <g class="avhead">
        <g filter="url(#${id}c)">${hairG(back)}</g>${back && !curlyHair ? `<g mask="url(#${id}mb)"><g fill="${hcS}" opacity=".28"><path d="${lk(27, 38, 23, 60, 22, 84, 1.3)}"/><path d="${lk(73, 38, 77, 60, 78, 84, 1.3)}"/><path d="${lk(31, 52, 28, 68, 30, 82, 1)}"/><path d="${lk(69, 52, 72, 68, 70, 82, 1)}"/><path d="${lk(22, 56, 19, 70, 18, 84, .9)}"/><path d="${lk(78, 56, 81, 70, 82, 84, .9)}"/></g><g fill="${hcL}" opacity=".3"><path d="${lk(24, 42, 20, 60, 20, 76, 1.5)}"/><path d="${lk(76, 42, 80, 60, 80, 76, 1.5)}"/></g></g>` : ""}${curlB}
        <g filter="url(#${id}c2)"><circle cx="23.5" cy="53" r="5.5" fill="url(#${id}e)"/><circle cx="76.5" cy="53" r="5.5" fill="url(#${id}e)"/></g>
        <ellipse cx="23.5" cy="53.5" rx="2.6" ry="3.2" fill="#FF8FA3" opacity=".22"/><ellipse cx="76.5" cy="53.5" rx="2.6" ry="3.2" fill="#FF8FA3" opacity=".22"/><path d="M22 54 Q23.5 50.5 25.5 54" stroke="${skinD}" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M78 54 Q76.5 50.5 74.5 54" stroke="${skinD}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
        <g filter="url(#${id}c)"><ellipse cx="50" cy="49" rx="27" ry="26" fill="url(#${id}f)"/></g>
        <path d="M29 62 Q34 74 50 75 Q66 74 71 62 Q66 71 50 72 Q34 71 29 62Z" fill="${skinD}" opacity=".22"/>
        
        ${cheeks}${beard}
        <g class="aveyes">${eyes}</g>${brows}${a.nose !== "none" ? `<ellipse cx="50" cy="60.2" rx="4.2" ry="1.6" fill="${skinD}" opacity=".28"/><circle cx="48.6" cy="55.4" r="1.1" fill="#fff" opacity=".45"/>` : ""}${nose}${mouth}${glasses}
        ${top ? `<g clip-path="url(#${id}fc)"><rect width="100" height="100" fill="${shade(skin, 0.62)}" opacity=".32" mask="url(#${id}ms)"/></g>` : ""}
        <g filter="url(#${id}c)">${hairG(top)}</g>${top && !curlyHair ? `<g mask="url(#${id}mt)"><g fill="${hcS}" opacity=".3"><path d="${lk(49, 17, 39, 24, 30, 42, 1.5)}"/><path d="${lk(50, 18, 46, 26, 42, 35, 1.1)}"/><path d="${lk(53, 18, 59, 25, 64, 34, 1.1)}"/><path d="${lk(54, 17, 65, 23, 73, 40, 1.5)}"/><path d="${lk(47, 17, 33, 21, 25, 44, 1.1)}"/><path d="${lk(55, 17, 70, 21, 76, 44, 1)}"/></g><g fill="${hcL}" opacity=".22"><path d="${lk(48, 19, 40, 22, 35, 31, 1.7)}"/><path d="${lk(55, 19, 62, 22, 67, 30, 1.4)}"/><path d="${lk(51, 20, 50, 25, 48, 30, 1)}"/></g></g>` : ""}${curlT}
        <g filter="url(#${id}c2)">${hat}${extra}</g>
      </g>
      <circle cx="50" cy="50" r="49.2" fill="none" stroke="#000" stroke-opacity=".06" stroke-width="1.6"/>
    </g>`;
  if (opts.x != null) return `<svg class="figin${animCls}" x="${opts.x}" y="${opts.y}" width="${size}" height="${size}" viewBox="0 0 100 100" overflow="visible">${inner}</svg>`;
  return `<svg class="fig${animCls}" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
}
