// Fígúrur: hver og einn býr til sína eigin. Teiknað sem SVG, engar myndaskrár.
// Fígúran er geymd sem lítill hlutur, t.d. { skin: 2, hair: "short", hairColor: 1, ... }.

export const AV = {
  skin:      ["#FFE0C7", "#F6C9A3", "#E8B08A", "#C98E64", "#9C6644", "#6B4430"],
  hairColor: ["#2B2020", "#5A3A26", "#A8642F", "#E8B84A", "#E0603A", "#8E8E99", "#6C4DF6", "#FF7BB5"],
  shirt:     ["#6C4DF6", "#13A26B", "#2F7DF6", "#F08A1C", "#FF6B4A", "#1E2340"],
  bg:        ["#EEEAFF", "#DDF5EA", "#EAF2FF", "#FFEFD9", "#FFE3DC", "#FFF5CC"],
  hair:      ["short", "long", "curly", "bun", "spiky", "none"],
  eyes:      ["dots", "happy", "wink", "big"],
  mouth:     ["smile", "grin", "o", "tongue"],
  acc:       ["none", "glasses", "cap", "bow", "crown", "headphones"]
};
export const AV_LABEL = {
  hair:  { short: "Stutt", long: "Sítt", curly: "Krullur", bun: "Snúður", spiky: "Broddar", none: "Ekkert" },
  eyes:  { dots: "Punktar", happy: "Glöð", wink: "Blikk", big: "Stór" },
  mouth: { smile: "Bros", grin: "Hlátur", o: "Vá", tongue: "Tunga" },
  acc:   { none: "Ekkert", glasses: "Gleraugu", cap: "Derhúfa", bow: "Slaufa", crown: "Kóróna", headphones: "Heyrnartól" }
};

// Sama tilviljun fyrir sama fræ (svo sýnifjölskyldan fái alltaf sömu fígúrur).
function rng(seed) { let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function randomAvatar(seed) {
  const r = seed == null ? Math.random : rng(seed), pick = a => Math.floor(r() * a.length);
  return {
    skin: pick(AV.skin), hairColor: pick(AV.hairColor), shirt: pick(AV.shirt), bg: pick(AV.bg),
    hair: AV.hair[pick(AV.hair)], eyes: AV.eyes[pick(AV.eyes)], mouth: AV.mouth[pick(AV.mouth)],
    acc: r() < 0.55 ? "none" : AV.acc[1 + pick(AV.acc.slice(1))]
  };
}
export const fixAvatar = a => ({ ...randomAvatar(1), ...(a || {}) });

let n = 0;
export function avatarSVG(a, size = 40) {
  a = fixAvatar(a);
  const id = "av" + (n++);
  const skin = AV.skin[a.skin] || AV.skin[0], hc = AV.hairColor[a.hairColor] || AV.hairColor[0];
  const shirt = AV.shirt[a.shirt] || AV.shirt[0], bg = AV.bg[a.bg] || AV.bg[0];
  const back = {
    long:  `<path d="M24 46 Q22 16 50 16 Q78 16 76 46 L79 78 Q64 74 62 62 L38 62 Q36 74 21 78Z" fill="${hc}"/>`,
    curly: `<g fill="${hc}">${[[28,34],[36,24],[50,19],[64,24],[72,34],[25,47],[75,47]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join("")}</g>`,
    bun:   `<circle cx="50" cy="15" r="10" fill="${hc}"/>`
  }[a.hair] || "";
  const top = {
    short: `<path d="M26 46 Q25 20 50 20 Q75 20 74 46 Q70 33 56 31 Q40 30 30 38Z" fill="${hc}"/>`,
    long:  `<path d="M26 46 Q25 20 50 20 Q75 20 74 46 Q66 31 50 30 Q34 31 26 46Z" fill="${hc}"/>`,
    curly: "",
    bun:   `<path d="M26 44 Q26 22 50 22 Q74 22 74 44 Q66 32 50 31 Q34 32 26 44Z" fill="${hc}"/>`,
    spiky: `<path d="M25 44 L28 24 L36 30 L40 16 L48 27 L54 14 L60 27 L67 18 L69 31 L76 27 L75 44 Q66 33 50 32 Q34 33 25 44Z" fill="${hc}"/>`,
    none:  ""
  }[a.hair] || "";
  const ink = "#2B2033";
  const eyes = {
    dots:  `<circle cx="41" cy="48" r="2.8" fill="${ink}"/><circle cx="59" cy="48" r="2.8" fill="${ink}"/>`,
    happy: `<path d="M37 49 Q41 44 45 49 M55 49 Q59 44 63 49" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    wink:  `<circle cx="41" cy="48" r="2.8" fill="${ink}"/><path d="M55 48 Q59 45 63 48" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    big:   `<circle cx="41" cy="48" r="5" fill="#fff"/><circle cx="59" cy="48" r="5" fill="#fff"/><circle cx="42" cy="49" r="3" fill="${ink}"/><circle cx="60" cy="49" r="3" fill="${ink}"/>`
  }[a.eyes] || "";
  const mouth = {
    smile:  `<path d="M43 58 Q50 64 57 58" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    grin:   `<path d="M42 57 Q50 57 58 57 Q57 66 50 66 Q43 66 42 57Z" fill="${ink}"/><path d="M45 61 Q50 64 55 61 Q53 65 50 65 Q47 65 45 61Z" fill="#FF7B8A"/>`,
    o:      `<ellipse cx="50" cy="60" rx="3.6" ry="4.4" fill="${ink}"/>`,
    tongue: `<path d="M43 58 Q50 63 57 58" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M48 61 Q48 66 51 66 Q54 66 53 60.5Z" fill="#FF7B8A"/>`
  }[a.mouth] || "";
  const acc = {
    glasses:    `<g fill="none" stroke="${ink}" stroke-width="2.4"><circle cx="41" cy="48" r="7"/><circle cx="59" cy="48" r="7"/><path d="M48 48 H52 M34 47 L27 45 M66 47 L73 45"/></g>`,
    cap:        `<path d="M25 40 Q25 18 50 18 Q75 18 75 40Z" fill="${shirt}"/><path d="M48 38 Q72 34 86 40 Q70 44 50 42Z" fill="${shirt}"/><circle cx="50" cy="19" r="2.5" fill="#fff" opacity=".7"/>`,
    bow:        `<g transform="translate(68 28) rotate(20)"><path d="M0 0 L-10 -7 L-10 7Z M0 0 L10 -7 L10 7Z" fill="#FF6B9A"/><circle r="3" fill="#E04A7C"/></g>`,
    crown:      `<path d="M34 24 L36 10 L43 18 L50 7 L57 18 L64 10 L66 24Z" fill="#FFC845" stroke="#E0A020" stroke-width="1.5" stroke-linejoin="round"/>`,
    headphones: `<path d="M24 48 Q24 18 50 18 Q76 18 76 48" fill="none" stroke="${ink}" stroke-width="4"/><rect x="18" y="42" width="10" height="16" rx="4" fill="${shirt}"/><rect x="72" y="42" width="10" height="16" rx="4" fill="${shirt}"/>`
  }[a.acc] || "";
  return `<svg class="fig" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <defs><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath></defs>
    <g clip-path="url(#${id})">
      <rect width="100" height="100" fill="${bg}"/>
      ${back}
      <path d="M18 104 Q18 76 50 76 Q82 76 82 104Z" fill="${shirt}"/>
      <rect x="44" y="64" width="12" height="12" rx="4" fill="${skin}"/>
      <circle cx="50" cy="47" r="24" fill="${skin}"/>
      <circle cx="35" cy="56" r="4" fill="#FF8FA3" opacity=".35"/><circle cx="65" cy="56" r="4" fill="#FF8FA3" opacity=".35"/>
      ${top}${eyes}${mouth}${acc}
    </g>
  </svg>`;
}
