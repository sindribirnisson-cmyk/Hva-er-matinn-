// Fígúrur: hver og einn býr til sína eigin. Teiknað sem SVG, engar myndaskrár.
// Krúttlegur stíll: stórt höfuð, stór augu með glampa, rjóðar kinnar, mjúkar útlínur.
// Fígúran er geymd sem lítill hlutur, t.d. { skin: 2, hair: "short", hairColor: 1, ... }.

export const AV = {
  skin:      ["#FFE3CF", "#F8CDA8", "#EDB48B", "#CF9168", "#A56B47", "#734A33"],
  hairColor: ["#2E2228", "#5C3B28", "#9A5B2E", "#E3B24F", "#F2D27A", "#E0663F", "#8E8E9E", "#7B5CFF", "#FF7BB5", "#3BB39A"],
  shirt:     ["#6C4DF6", "#13A26B", "#2F7DF6", "#F08A1C", "#FF6B4A", "#FF7BB5", "#FFC845", "#1E2340"],
  bg:        ["#EEEAFF", "#DDF5EA", "#E3EEFF", "#FFEFD9", "#FFE3DC", "#FFF3C4", "#FCE4F2", "#E6F7F4"],
  hair:      ["short", "swoop", "long", "pigtails", "curly", "bun", "spiky", "bob", "none"],
  eyes:      ["big", "happy", "wink", "sleepy", "stars", "dots"],
  mouth:     ["smile", "grin", "cat", "o", "tongue", "smirk"],
  acc:       ["none", "glasses", "cap", "beanie", "bow", "flower", "crown", "headphones", "santa"]
};
export const AV_LABEL = {
  hair:  { short: "Stutt", swoop: "Toppur", long: "Sítt", pigtails: "Tíkó", curly: "Krullur", bun: "Snúður", spiky: "Broddar", bob: "Drengjakoll", none: "Ekkert" },
  eyes:  { big: "Stór", happy: "Glöð", wink: "Blikk", sleepy: "Syfjuð", stars: "Stjörnur", dots: "Punktar" },
  mouth: { smile: "Bros", grin: "Hlátur", cat: "Kisa", o: "Vá", tongue: "Tunga", smirk: "Glott" },
  acc:   { none: "Ekkert", glasses: "Gleraugu", cap: "Derhúfa", beanie: "Lambhúshetta", bow: "Slaufa", flower: "Blóm", crown: "Kóróna", headphones: "Heyrnartól", santa: "Jólahúfa" }
};

// Sama tilviljun fyrir sama fræ (svo hver og einn fái alltaf sömu sjálfgefnu fígúru).
function rng(seed) { let s = 7; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function randomAvatar(seed) {
  const r = seed == null ? Math.random : rng(seed), pick = a => Math.floor(r() * a.length);
  const hair = ["short", "swoop", "long", "pigtails", "curly", "bun", "spiky", "bob"];
  return {
    skin: pick(AV.skin), hairColor: pick(AV.hairColor.slice(0, 7)), shirt: pick(AV.shirt), bg: pick(AV.bg),
    hair: hair[pick(hair)], eyes: ["big", "big", "happy", "dots"][pick([0, 0, 0, 0])], mouth: ["smile", "grin", "cat", "smile"][pick([0, 0, 0, 0])],
    acc: r() < 0.6 ? "none" : ["glasses", "cap", "beanie", "bow", "flower", "headphones"][pick([0, 0, 0, 0, 0, 0])]
  };
}
export const fixAvatar = a => ({ ...randomAvatar(1), ...(a || {}) });

// Dekkri litur fyrir útlínur
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f))));
  return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
}

let n = 0;
// opts: { x, y } = teikna inni í annarri SVG-mynd; crown = kóróna í kvöld; mood = "happy" (fagnar)
export function avatarSVG(a, size = 40, opts = {}) {
  a = fixAvatar(a);
  const id = "av" + (n++);
  const skin = AV.skin[a.skin] || AV.skin[0], skinD = shade(skin, 0.82);
  const hc = AV.hairColor[a.hairColor] || AV.hairColor[0], hcD = shade(hc, 0.78);
  const shirt = AV.shirt[a.shirt] || AV.shirt[0], bg = AV.bg[a.bg] || AV.bg[0];
  const ink = "#2B2033", line = `stroke="${skinD}" stroke-width="1.6"`;
  const eyesK = opts.mood === "happy" ? "happy" : a.eyes;

  // Hár fyrir aftan höfuðið
  const back = {
    long:     `<path d="M20 50 Q18 14 50 14 Q82 14 80 50 L84 84 Q66 80 64 66 L36 66 Q34 80 16 84Z" fill="${hc}"/>`,
    pigtails: `<g fill="${hc}"><ellipse cx="17" cy="56" rx="9" ry="14" transform="rotate(18 17 56)"/><ellipse cx="83" cy="56" rx="9" ry="14" transform="rotate(-18 83 56)"/></g><g fill="#FF7BB5"><circle cx="24" cy="44" r="3.4"/><circle cx="76" cy="44" r="3.4"/></g>`,
    curly:    `<g fill="${hc}">${[[24,40],[30,27],[41,19],[54,17],[66,22],[75,32],[78,45],[22,53],[79,56]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="10.5"/>`).join("")}</g>`,
    bun:      `<circle cx="50" cy="13" r="11" fill="${hc}"/><path d="M43 10 Q50 6 57 10" stroke="#fff" stroke-opacity=".3" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    bob:      `<path d="M21 50 Q19 16 50 16 Q81 16 79 50 L79 66 Q72 70 66 64 L34 64 Q28 70 21 66Z" fill="${hc}"/>`
  }[a.hair] || "";
  // Hár ofan á höfðinu
  const shine = (d) => `<path d="${d}" stroke="#fff" stroke-opacity=".28" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  const top = {
    short:    `<path d="M23 48 Q21 18 50 18 Q79 18 77 48 Q74 36 62 33 Q52 37 40 34 Q28 38 23 48Z" fill="${hc}"/>${shine("M38 24 Q46 21 54 22")}`,
    swoop:    `<path d="M23 48 Q20 17 52 17 Q80 19 77 46 Q72 31 56 30 Q44 42 23 48Z" fill="${hc}"/>${shine("M40 23 Q50 20 60 23")}`,
    long:     `<path d="M24 50 Q22 19 50 19 Q78 19 76 50 Q72 33 58 31 Q50 36 42 31 Q28 33 24 50Z" fill="${hc}"/>${shine("M38 25 Q46 22 53 23")}`,
    pigtails: `<path d="M24 48 Q22 19 50 19 Q78 19 76 48 Q70 32 50 33 Q30 32 24 48Z" fill="${hc}"/><path d="M50 19 L50 33" stroke="${hcD}" stroke-width="1.6"/>`,
    curly:    `<g fill="${hc}">${[[34,28],[46,25],[58,26],[68,31]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join("")}</g>`,
    bun:      `<path d="M24 48 Q23 20 50 20 Q77 20 76 48 Q70 33 50 32 Q30 33 24 48Z" fill="${hc}"/>${shine("M38 26 Q46 23 54 24")}`,
    spiky:    `<path d="M22 47 L25 25 L34 31 L38 15 L47 27 L53 12 L59 27 L67 16 L69 31 L78 26 L78 47 Q70 34 50 33 Q30 34 22 47Z" fill="${hc}"/>`,
    bob:      `<path d="M23 50 Q21 18 50 18 Q79 18 77 50 Q76 36 70 33 L30 33 Q24 36 23 50Z" fill="${hc}"/>${shine("M36 24 Q46 21 56 22")}`,
    none:     ""
  }[a.hair] || "";

  const eye = (x) => `<ellipse cx="${x}" cy="51" rx="5.6" ry="6.6" fill="#fff"/><circle cx="${x + 0.6}" cy="52" r="4.2" fill="${ink}"/><circle cx="${x - 1.2}" cy="49.6" r="1.6" fill="#fff"/><circle cx="${x + 2}" cy="54" r=".8" fill="#fff"/>`;
  const arc = (x) => `<path d="M${x - 5} 52 Q${x} 45.5 ${x + 5} 52" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  const star = (x) => `<path d="M${x} 45 L${x + 1.9} 49.6 L${x + 6.6} 50 L${x + 3} 53.2 L${x + 4.1} 58 L${x} 55.4 L${x - 4.1} 58 L${x - 3} 53.2 L${x - 6.6} 50 L${x - 1.9} 49.6Z" fill="#FFC845" stroke="#E09A1A" stroke-width="1" stroke-linejoin="round"/>`;
  const eyes = {
    big:    eye(39) + eye(61),
    happy:  arc(39) + arc(61),
    wink:   eye(39) + `<path d="M56 52 Q61 49 66 52" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    sleepy: `<path d="M34 52 Q39 55 44 52 M56 52 Q61 55 66 52" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    stars:  star(39) + star(61),
    dots:   `<circle cx="39" cy="51" r="3.3" fill="${ink}"/><circle cx="61" cy="51" r="3.3" fill="${ink}"/><circle cx="38" cy="50" r="1" fill="#fff"/><circle cx="60" cy="50" r="1" fill="#fff"/>`
  }[eyesK] || eye(39) + eye(61);
  const mk = opts.mood === "happy" && a.mouth !== "tongue" ? "grin" : a.mouth;
  const mouth = {
    smile:  `<path d="M44 62 Q50 67.5 56 62" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    grin:   `<path d="M42.5 61 Q50 61 57.5 61 Q57 70 50 70 Q43 70 42.5 61Z" fill="${ink}"/><path d="M45.5 66 Q50 63.5 54.5 66 Q53 69 50 69 Q47 69 45.5 66Z" fill="#FF7B8A"/>`,
    cat:    `<path d="M43 62 Q46.5 66 50 62 Q53.5 66 57 62" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    o:      `<ellipse cx="50" cy="64" rx="3.4" ry="4.2" fill="${ink}"/>`,
    tongue: `<path d="M44 62 Q50 67 56 62" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M48 64.6 Q48 70 51 70 Q54 70 53.4 64.2Z" fill="#FF7B8A"/>`,
    smirk:  `<path d="M44 64 Q51 66 57 60.5" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
  }[mk] || "";
  const accK = opts.crown ? "crown" : a.acc;
  const acc = {
    glasses:    `<g fill="#fff" fill-opacity=".25" stroke="${ink}" stroke-width="2.2"><circle cx="39" cy="51" r="8"/><circle cx="61" cy="51" r="8"/></g><path d="M47 50 Q50 48 53 50 M31 49 L24 46 M69 49 L76 46" stroke="${ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    cap:        `<path d="M22 42 Q22 16 50 16 Q78 16 78 42Z" fill="${shirt}"/><path d="M50 38 Q74 33 90 41 Q74 46 50 44Z" fill="${shade(shirt, .8)}"/><circle cx="50" cy="17" r="3" fill="#fff" opacity=".8"/>`,
    beanie:     `<path d="M21 42 Q21 12 50 12 Q79 12 79 42Z" fill="${shirt}"/><rect x="19" y="36" width="62" height="10" rx="5" fill="${shade(shirt, .8)}"/><circle cx="50" cy="10" r="7" fill="#fff"/><path d="M33 20 V36 M42 15 V36 M58 15 V36 M67 20 V36" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>`,
    bow:        `<g transform="translate(70 24) rotate(18)"><path d="M0 0 Q-12 -10 -13 0 Q-12 10 0 0Z M0 0 Q12 -10 13 0 Q12 10 0 0Z" fill="#FF6B9A"/><circle r="3.4" fill="#E04A7C"/></g>`,
    flower:     `<g transform="translate(72 28)">${[0, 72, 144, 216, 288].map(r => `<ellipse rx="4" ry="6.5" transform="rotate(${r}) translate(0 -5)" fill="#FFB3D1"/>`).join("")}<circle r="3.6" fill="#FFC845"/></g>`,
    crown:      `<path d="M29 30 L31 9 L41 19 L50 5 L59 19 L69 9 L71 30Z" fill="#FFC845" stroke="#E0A020" stroke-width="1.8" stroke-linejoin="round"/><path d="M31 25 H69" stroke="#E0A020" stroke-width="1.6"/><circle cx="50" cy="19" r="3" fill="#FF6B4A"/><circle cx="39" cy="22" r="2.2" fill="#6C4DF6"/><circle cx="61" cy="22" r="2.2" fill="#13A26B"/><circle cx="50" cy="5" r="2" fill="#fff"/>`,
    headphones: `<path d="M21 50 Q21 15 50 15 Q79 15 79 50" fill="none" stroke="${ink}" stroke-width="4.2"/><rect x="14" y="43" width="12" height="18" rx="5" fill="${shirt}" stroke="${ink}" stroke-width="1.6"/><rect x="74" y="43" width="12" height="18" rx="5" fill="${shirt}" stroke="${ink}" stroke-width="1.6"/>`,
    santa:      `<path d="M22 40 Q30 8 58 10 Q78 12 86 34 L80 38 Q72 22 62 22 Q60 30 78 40Z" fill="#E8413B"/><rect x="19" y="35" width="62" height="10" rx="5" fill="#fff"/><circle cx="84" cy="38" r="6" fill="#fff"/>`
  }[accK] || "";

  const inner = `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath></defs>
    <g clip-path="url(#${id})">
      <rect width="100" height="100" fill="${bg}"/>
      <circle cx="78" cy="20" r="14" fill="#fff" opacity=".35"/>
      ${back}
      <path d="M17 104 Q17 80 50 80 Q83 80 83 104Z" fill="${shirt}"/>
      <path d="M40 81 Q50 89 60 81" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="44" y="68" width="12" height="14" rx="5" fill="${skinD}"/>
      <circle cx="23.5" cy="53" r="5.5" fill="${skin}" ${line}/><circle cx="76.5" cy="53" r="5.5" fill="${skin}" ${line}/>
      <ellipse cx="50" cy="49" rx="27" ry="26" fill="${skin}" ${line}/>
      <ellipse cx="34" cy="60" rx="5.4" ry="3.4" fill="#FF8FA3" opacity=".5"/><ellipse cx="66" cy="60" rx="5.4" ry="3.4" fill="#FF8FA3" opacity=".5"/>
      ${top}${eyes}${mouth}${acc}
    </g>`;
  if (opts.x != null) return `<svg class="figin" x="${opts.x}" y="${opts.y}" width="${size}" height="${size}" viewBox="0 0 100 100" overflow="visible">${inner}</svg>`;
  return `<svg class="fig" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
}
