// Teiknaðir réttir í flata stílnum (einkenni 2026): heilir litir og blekútlína.
// Hver mynd er tengd við emoji svo allt sem áður notaði emoji fær teikninguna sjálfkrafa.
// Emoji sem engin teikning er til fyrir birtist áfram eins og áður.
const K = "#10231B";
const S = `stroke="${K}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const C = { bun: "#F2B45A", bunD: "#D98E35", meat: "#7A4128", cheese: "#FFD24A", lettuce: "#5CC27A", tomato: "#F2553D", cream: "#FFF7EA",
  fish: "#8EC9F0", pasta: "#F7D774", sauce: "#E2483A", green: "#2FA66A", rice: "#FFFDF8", brown: "#B86B3C", pink: "#FF9BB3", plate: "#FFFFFF" };

const ART = {
  "🍔": `<path d="M10 30c0-11 10-18 22-18s22 7 22 18z" fill="${C.bun}"/><path d="M8 34h48" stroke="${C.lettuce}" stroke-width="6"/><path d="M8 34c4 3 8-2 12 1s8-2 12 1 8-2 12 1 8-2 12 0" fill="none"/>
    <rect x="9" y="37" width="46" height="8" rx="4" fill="${C.meat}"/><path d="M12 37l6 6 6-6 6 6 6-6 6 6 6-6" fill="${C.cheese}"/><path d="M10 47h44c0 5-4 8-9 8H19c-5 0-9-3-9-8z" fill="${C.bun}"/>
    <g fill="${C.cream}" stroke="none"><ellipse cx="24" cy="20" rx="2" ry="1.2"/><ellipse cx="34" cy="17" rx="2" ry="1.2"/><ellipse cx="42" cy="22" rx="2" ry="1.2"/></g>`,
  "🍕": `<path d="M32 58L8 16c14-8 34-8 48 0z" fill="${C.cheese}"/><path d="M8 16c14-8 34-8 48 0l-3 6c-12-6-30-6-42 0z" fill="${C.bunD}"/>
    <circle cx="30" cy="28" r="4.5" fill="${C.tomato}"/><circle cx="40" cy="36" r="4" fill="${C.tomato}"/><circle cx="27" cy="42" r="3.5" fill="${C.tomato}"/><path d="M36 25l3 2M22 32l2 3" stroke="${C.green}"/>`,
  "🌮": `<path d="M6 46c0-16 12-28 26-28s26 12 26 28z" fill="${C.cheese}"/><path d="M12 40c2-8 6-12 10-12 2 4 6 4 8 0 3 4 7 4 9 0 3 4 7 2 9-1 3 3 5 8 4 13" fill="${C.lettuce}"/>
    <circle cx="22" cy="36" r="3" fill="${C.tomato}"/><circle cx="36" cy="34" r="3" fill="${C.tomato}"/><circle cx="44" cy="38" r="2.6" fill="${C.meat}" stroke="none"/><path d="M6 46c0-16 12-28 26-28s26 12 26 28" fill="none"/><path d="M6 46h52" />`,
  "🍝": `<ellipse cx="32" cy="44" rx="26" ry="10" fill="${C.plate}"/><path d="M12 42c0-10 9-16 20-16s20 6 20 16c-6 4-34 4-40 0z" fill="${C.pasta}"/>
    <path d="M18 36c6 4 10-4 14 0s8-4 12 0M16 40c6 3 12-3 16 1s10-2 16 0" fill="none" stroke-width="1.8"/><path d="M22 30c4-6 16-6 20 0 0 5-20 5-20 0z" fill="${C.sauce}"/><circle cx="28" cy="29" r="3" fill="${C.meat}"/><circle cx="37" cy="30" r="3" fill="${C.meat}"/>
    <path d="M46 6l-4 24M50 8l-5 22" fill="none"/>`,
  "🍣": `<rect x="8" y="30" width="22" height="16" rx="7" fill="${C.rice}"/><path d="M6 30c2-8 22-8 26 0-4 4-22 4-26 0z" fill="#FF8C5A"/><path d="M12 27l3 4M18 25l3 5M24 26l3 4" stroke="${C.cream}" stroke-width="2"/>
    <rect x="34" y="28" width="24" height="20" rx="8" fill="${C.rice}"/><rect x="34" y="28" width="24" height="20" rx="8" fill="none"/><path d="M34 34h24v8H34z" fill="#1F3A2E"/><circle cx="46" cy="38" r="4" fill="#FF8C5A"/>`,
  "🐟": `<path d="M8 32c8-12 30-14 40 0-10 14-32 12-40 0z" fill="${C.fish}"/><path d="M48 32l10-10v20z" fill="${C.fish}"/><circle cx="18" cy="30" r="2.4" fill="${K}" stroke="none"/>
    <path d="M28 24c3 5 3 11 0 16M35 24c3 5 3 11 0 16" fill="none" stroke-width="2"/><path d="M14 38c3 2 6 2 8 0" fill="none" stroke-width="2"/>`,
  "🍲": `<path d="M24 10c-3 4 3 6 0 10M32 8c-3 4 3 6 0 10M40 10c-3 4 3 6 0 10" fill="none" stroke-width="2.2"/><path d="M6 28h52c0 15-11 26-26 26S6 43 6 28z" fill="${C.tomato}"/>
    <ellipse cx="32" cy="28" rx="26" ry="6" fill="#F9A46B"/><circle cx="22" cy="28" r="3" fill="${C.green}"/><circle cx="34" cy="27" r="3" fill="#FFB03A"/><circle cx="44" cy="29" r="2.6" fill="${C.brown}"/><path d="M14 40c4 3 10 3 14 0" fill="none" stroke-width="2"/>`,
  "🍗": `<path d="M30 10c12-4 24 6 20 18-3 9-12 12-20 10l-10 10c2 4-2 9-6 7 0 0-3-1-3-4-3 0-4-3-4-3-2-4 3-8 7-6l10-10c-2-8 0-19 6-22z" fill="${C.brown}"/>
    <path d="M36 18c5-1 9 3 8 8" fill="none" stroke="${C.cream}" stroke-width="2.4"/>`,
  "🍖": `<path d="M14 40c-6-10 4-28 22-28 12 0 18 10 14 20-4 12-20 18-30 14z" fill="${C.tomato}"/><path d="M20 36c-2-8 6-18 16-18" fill="none" stroke="#F9A46B" stroke-width="3"/>
    <path d="M18 44l-8 8c-4-1-6 3-3 5 2 3 6 1 5-3l8-8" fill="${C.cream}"/>`,
  "🌭": `<path d="M8 34c0-6 4-8 10-8h28c6 0 10 2 10 8 0 8-8 14-24 14S8 42 8 34z" fill="${C.bun}"/><rect x="4" y="27" width="56" height="10" rx="5" fill="${C.tomato}"/>
    <path d="M10 31c4-3 6 3 10 0s6 3 10 0 6 3 10 0 6 3 10 0 4 2 4 2" fill="none" stroke="${C.cheese}" stroke-width="2.6"/><path d="M4 32h0" />`,
  "🥞": `<ellipse cx="32" cy="50" rx="26" ry="7" fill="${C.plate}"/><g fill="${C.bun}"><rect x="10" y="38" width="44" height="9" rx="4.5"/><rect x="11" y="29" width="42" height="9" rx="4.5"/><rect x="12" y="20" width="40" height="9" rx="4.5"/></g>
    <path d="M18 20c0 6 4 10 6 8s2-8 8-8c4 0 4 8 8 8 3 0 4-6 6-8" fill="${C.bunD}"/><rect x="27" y="13" width="10" height="7" rx="2" fill="${C.cheese}"/>`,
  "🥗": `<path d="M6 30h52c0 14-11 24-26 24S6 44 6 30z" fill="${C.cream}"/><path d="M10 30c0-8 6-12 10-10 2-6 10-8 14-4 4-4 12-2 12 4 6-2 10 4 8 10z" fill="${C.lettuce}"/>
    <circle cx="24" cy="24" r="3.5" fill="${C.tomato}"/><circle cx="40" cy="25" r="3.5" fill="${C.tomato}"/><path d="M30 22l4-4" stroke="${C.green}"/><path d="M14 40c6 4 30 4 36 0" fill="none" stroke-width="2"/>`,
  "🍚": `<path d="M8 30h48c0 14-10 24-24 24S8 44 8 30z" fill="#7CC4E8"/><path d="M12 30c0-10 9-16 20-16s20 6 20 16z" fill="${C.rice}"/>
    <g fill="${K}" stroke="none" opacity=".35"><ellipse cx="24" cy="22" rx="1.4" ry=".8"/><ellipse cx="34" cy="19" rx="1.4" ry=".8"/><ellipse cx="40" cy="25" rx="1.4" ry=".8"/><ellipse cx="28" cy="27" rx="1.4" ry=".8"/></g><path d="M14 40c6 3 30 3 36 0" fill="none" stroke="${C.cream}" stroke-width="2.4"/>`,
  "🍛": `<ellipse cx="32" cy="40" rx="27" ry="14" fill="${C.plate}"/><path d="M10 40c0-8 8-12 18-12 6 0 8 4 8 12 0 6-4 10-12 10S10 46 10 40z" fill="${C.rice}"/>
    <path d="M32 30c6-4 22-2 22 8s-12 14-22 12c4-6 4-14 0-20z" fill="#E8A030"/><circle cx="44" cy="38" r="3" fill="${C.brown}"/><circle cx="40" cy="44" r="2.4" fill="${C.green}"/>`,
  "🍜": `<path d="M40 6l-8 26M46 8l-8 24" fill="none"/><path d="M6 30h52c0 14-11 24-26 24S6 44 6 30z" fill="${C.tomato}"/><ellipse cx="32" cy="30" rx="26" ry="6" fill="#F9C66B"/>
    <path d="M14 30c4-3 6 3 10 0s6 3 10 0 6 3 10 0 4 2 6 1" fill="none" stroke-width="2"/><circle cx="22" cy="29" r="4" fill="${C.cream}"/><circle cx="22" cy="29" r="1.8" fill="${C.cheese}" stroke="none"/><path d="M12 42c4 2 8 2 12 0" fill="none" stroke="${C.cream}" stroke-width="2.4"/>`,
  "🍳": `<path d="M44 40l14 12" stroke-width="5"/><circle cx="28" cy="32" r="22" fill="#3B4A43"/><path d="M16 32c-2-8 6-14 12-12 4-6 14-2 14 4 6 2 6 12 0 14-2 6-12 8-16 4-6 2-12-4-10-10z" fill="${C.rice}"/>
    <circle cx="29" cy="31" r="6" fill="${C.cheese}"/><path d="M27 28c1-1 3-1 4 0" fill="none" stroke="#fff" stroke-width="1.8"/>`,
  "🍟": `<g fill="${C.cheese}"><rect x="16" y="8" width="6" height="26" rx="1.5" transform="rotate(-10 19 21)"/><rect x="25" y="5" width="6" height="28" rx="1.5"/><rect x="34" y="6" width="6" height="28" rx="1.5" transform="rotate(8 37 20)"/><rect x="42" y="10" width="6" height="24" rx="1.5" transform="rotate(16 45 22)"/></g>
    <path d="M12 26h40l-5 30H17z" fill="${C.tomato}"/><path d="M12 26c6 6 14 8 20 8s14-2 20-8" fill="none"/><circle cx="32" cy="44" r="4" fill="${C.cream}"/>`,
  "🍽️": `<circle cx="32" cy="34" r="22" fill="${C.plate}"/><circle cx="32" cy="34" r="14" fill="${C.cream}"/><path d="M6 12v12a4 4 0 0 0 4 4v26M10 12v10M14 12v12a4 4 0 0 1-4 4" fill="none"/><path d="M58 12c-4 0-6 6-6 12 0 4 2 6 4 6v24" fill="none"/>`
};
ART["🍽"] = ART["🍽️"];

// Skilar teikningu fyrir emoji (eða emoji sjálft ef engin teikning er til)
export function foodArt(e) {
  const a = ART[e];
  return a ? `<svg class="food-svg" viewBox="0 0 64 64" aria-hidden="true"><g ${S}>${a}</g></svg>` : e;
}
export const hasFoodArt = e => !!ART[e];
// Inni í SVG (diskarnir á borðinu): teikning í miðju (cx, cy) með breidd w, annars emoji sem texti
export function foodAt(e, cx, cy, w, cls = "food") {
  const a = ART[e];
  return a ? `<svg class="${cls}-art" x="${cx - w / 2}" y="${cy - w / 2}" width="${w}" height="${w}" viewBox="0 0 64 64"><g ${S}>${a}</g></svg>`
    : `<text class="${cls}" x="${cx}" y="${cy + 0.5}">${e}</text>`;
}
