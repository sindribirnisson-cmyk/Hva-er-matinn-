// Teiknaðir réttir í flata stílnum (einkenni 2026): heilir litir og blekútlína.
// Hver mynd er tengd við emoji svo allt sem áður notaði emoji fær teikninguna sjálfkrafa.
// Emoji sem engin teikning er til fyrir birtist áfram eins og áður.
const K = "#10231B";
const S = `stroke="${K}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"`;
const C = { bun: "#F2B45A", bunD: "#D98E35", meat: "#7A4128", cheese: "#FFD24A", lettuce: "#5CC27A", tomato: "#F2553D", cream: "#FFF7EA",
  fish: "#8EC9F0", pasta: "#F7D774", sauce: "#E2483A", green: "#2FA66A", rice: "#FFFDF8", brown: "#B86B3C", pink: "#FF9BB3", plate: "#FFFFFF" };

// Hver réttur: grunnlitir með blekútlínu, harður skuggi (dekkri tónn án útlínu) og ljósir glampar.
const SH = (d, c = K, o = .16) => `<path d="${d}" fill="${c}" fill-opacity="${o}" stroke="none"/>`;   // skuggi
const HL = (d, w = 2.2) => `<path d="${d}" stroke="#fff" stroke-opacity=".75" stroke-width="${w}" fill="none"/>`; // glampi
const ART = {
  "🍔": `<path d="M9 31c0-12 10-20 23-20s23 8 23 20z" fill="${C.bun}"/>${SH("M40 13c8 3 13 9 13 18H40c4-5 4-12 0-18z", "#B8641E", .35)}${HL("M17 22c3-4 7-6 11-7")}
    <g fill="#FFF1C9" stroke="none"><ellipse cx="22" cy="21" rx="1.8" ry="1" transform="rotate(-25 22 21)"/><ellipse cx="30" cy="16" rx="1.8" ry="1"/><ellipse cx="38" cy="19" rx="1.8" ry="1" transform="rotate(20 38 19)"/><ellipse cx="45" cy="24" rx="1.8" ry="1" transform="rotate(30 45 24)"/><ellipse cx="27" cy="25" rx="1.8" ry="1"/><ellipse cx="35" cy="26" rx="1.8" ry="1"/></g>
    <path d="M7 34c3-3 6 2 9-1s6 2 9-1 6 2 9-1 6 2 9-1 6 2 9-1c2 2 4 3 5 3l-2 4H7z" fill="${C.lettuce}"/>
    <path d="M10 37h44c2 0 3 2 2 4H8c-1-2 0-4 2-4z" fill="${C.tomato}"/>
    <rect x="7" y="40" width="50" height="8" rx="4" fill="${C.meat}"/>${SH("M9 45h46c0 1-1 3-3 3H11c-2 0-2-2-2-3z", K, .3)}<path d="M14 42.5h4M24 43h5M36 42.5h4M46 43h4" stroke="#A4613F" stroke-width="1.6"/>
    <path d="M9 39h46l-3 3c-2 0-3 1-3 3s-2 3-3 1-1-3-3-3H35c-2 0-2 2-2 4s-3 2-3 0-1-4-3-4h-9c-2 0-3 1-3 3s-3 2-3 0z" fill="${C.cheese}"/>
    <path d="M9 49h46c0 5-4 8-9 8H18c-5 0-9-3-9-8z" fill="${C.bun}"/>${SH("M40 49h15c0 5-4 8-9 8h-8c3-2 3-6 2-8z", "#B8641E", .35)}`,
  "🍕": `<path d="M32 59L7 15c15-9 35-9 50 0z" fill="${C.cheese}"/>${SH("M32 59L44 14c5 0 9 1 13 1z", "#E0A21E", .5)}
    <path d="M7 15c15-9 35-9 50 0l-3 6c-14-7-30-7-44 0z" fill="${C.bunD}"/>${HL("M14 13c6-3 14-4 22-4", 1.8)}
    <path d="M24 30c3 3 1 6 4 8M37 41c2 2 1 5 3 6" stroke="#F7C23A" stroke-width="3" fill="none"/>
    <circle cx="29" cy="27" r="5" fill="${C.tomato}"/><circle cx="41" cy="33" r="4.4" fill="${C.tomato}"/><circle cx="27" cy="42" r="4" fill="${C.tomato}"/><circle cx="35" cy="51" r="2.8" fill="${C.tomato}"/>
    <g stroke="none" fill="#FFB0A0"><circle cx="27.5" cy="25.5" r="1.2"/><circle cx="39.8" cy="31.6" r="1"/><circle cx="25.8" cy="40.6" r="1"/></g>
    <path d="M35 24c2-2 4-1 4 1-2 1-3 0-4-1zM20 33c2-1 3 0 3 2-2 0-3-1-3-2zM33 45c2-1 3 0 3 2-2 0-3 0-3-2z" fill="${C.green}" stroke-width="1.4"/>`,
  "🌮": `<path d="M5 47c0-17 12-30 27-30s27 13 27 30z" fill="${C.cheese}"/>
    <path d="M11 41c1-9 6-14 10-14 3 4 6 4 8-1 3 4 7 4 9-1 3 4 7 3 9-1 4 3 7 9 7 16z" fill="${C.lettuce}"/>
    <path d="M14 41c3-5 7-6 10-5 2-4 7-4 10-1 3-3 8-2 10 1 3-1 6 1 7 5z" fill="#8A4A2A"/>
    <g stroke="none" fill="#5E2F18"><circle cx="20" cy="39" r="1.4"/><circle cx="29" cy="37" r="1.4"/><circle cx="38" cy="38" r="1.4"/><circle cx="46" cy="39" r="1.4"/></g>
    <circle cx="22" cy="33" r="3" fill="${C.tomato}"/><circle cx="34" cy="31" r="3" fill="${C.tomato}"/><circle cx="44" cy="34" r="2.6" fill="${C.tomato}"/>
    <path d="M26 30l2 3M38 29l2 2" stroke="#FFF1C9" stroke-width="2.4"/>
    <path d="M5 47c0-17 12-30 27-30s27 13 27 30" fill="none"/>${SH("M5 47c0-6 2-11 4-15 2 6 8 12 23 15z", "#E0A21E", .55)}<path d="M5 47h54"/>
    <g stroke="none" fill="#E9B23B"><circle cx="16" cy="44" r="1"/><circle cx="48" cy="43" r="1"/><circle cx="40" cy="45" r=".9"/></g>`,
  "🍝": `<ellipse cx="32" cy="46" rx="28" ry="11" fill="${C.plate}"/><ellipse cx="32" cy="45" rx="20" ry="6.5" fill="none" stroke="#E8DCC6" stroke-width="1.6"/>
    <path d="M11 43c0-11 10-18 21-18s21 7 21 18c-7 5-35 5-42 0z" fill="${C.pasta}"/>${SH("M38 26c8 2 15 8 15 17-4 3-11 4-17 4 5-6 6-15 2-21z", "#C99A2E", .45)}
    <path d="M16 39c5 4 9-4 13 0s8-4 12 0 6-3 9 0M14 43c6 3 12-3 16 1s10-2 16 0M20 34c4-3 7 3 10 0s6 3 9 0" fill="none" stroke-width="1.5"/>
    <path d="M21 31c4-7 18-7 22 0 0 6-22 6-22 0z" fill="${C.sauce}"/>${HL("M25 29c3-2 6-3 9-3", 1.6)}
    <circle cx="27" cy="31" r="3.2" fill="${C.meat}"/><circle cx="36" cy="32" r="3.2" fill="${C.meat}"/><circle cx="32" cy="28" r="2.8" fill="${C.meat}"/>
    <g stroke="none" fill="${C.green}"><circle cx="30" cy="33" r="1.1"/><circle cx="39" cy="29" r="1.1"/><circle cx="24" cy="29" r="1"/></g>
    <path d="M45 5l-5 25M50 7l-6 23" fill="none"/>`,
  "🍣": `<ellipse cx="32" cy="50" rx="28" ry="7" fill="#2E3A33"/>
    <rect x="7" y="31" width="23" height="16" rx="7" fill="${C.rice}"/><g stroke="none" fill="#E8E2D4"><ellipse cx="12" cy="40" rx="1.6" ry="1"/><ellipse cx="18" cy="43" rx="1.6" ry="1"/><ellipse cx="24" cy="40" rx="1.6" ry="1"/></g>
    <path d="M5 31c3-9 24-9 27 0-4 5-23 5-27 0z" fill="#FF8C5A"/><path d="M10 28l4 4M17 26l3 5M24 27l3 4" stroke="#FFD2B8" stroke-width="2"/>
    <rect x="35" y="27" width="24" height="21" rx="9" fill="#1F3A2E"/><ellipse cx="47" cy="30" rx="10" ry="4.5" fill="${C.rice}"/><circle cx="47" cy="30" r="3.6" fill="#FF8C5A"/><circle cx="47" cy="30" r="1.4" fill="${C.lettuce}" stroke="none"/>${HL("M38 36v6", 1.6)}`,
  "🐟": `<ellipse cx="32" cy="50" rx="27" ry="8" fill="${C.plate}"/>
    <path d="M7 33c8-13 31-15 41 0-10 15-33 13-41 0z" fill="${C.fish}"/>${SH("M8 35c10 8 30 9 40-2-6 10-20 14-30 10-5-2-8-5-10-8z", "#2E6E9A", .4)}
    <path d="M47 33l11-11v22z" fill="${C.fish}"/><path d="M50 27l4-3M50 39l4 3" stroke-width="1.6"/>
    <path d="M24 22c4-5 12-5 16 0" fill="#6FB2E0"/>
    <circle cx="17" cy="31" r="3" fill="#fff"/><circle cx="17.6" cy="31" r="1.6" fill="${K}" stroke="none"/>
    <path d="M27 25c3 5 3 11 0 16M34 25c3 5 3 11 0 16" fill="none" stroke-width="1.8"/>${HL("M14 26c4-3 9-4 13-4", 1.8)}
    <path d="M12 38c3 2 6 2 8 0" fill="none" stroke-width="1.8"/>
    <path d="M14 50c4-2 6 2 10 0M40 50c4-2 6 2 10 0" stroke="${C.green}" stroke-width="2"/>`,
  "🍲": `<path d="M22 9c-3 4 3 6 0 10M32 6c-3 4 3 6 0 10M42 9c-3 4 3 6 0 10" fill="none" stroke-width="2.2"/>
    <path d="M5 28h54c0 15-12 27-27 27S5 43 5 28z" fill="${C.tomato}"/>${SH("M44 31h15c0 12-9 23-22 24 9-5 10-15 7-24z", K, .2)}${HL("M10 34c1 5 4 9 7 12", 2)}
    <path d="M14 50h36" /><ellipse cx="32" cy="28" rx="27" ry="6.5" fill="#F9A46B"/>
    <path d="M14 27c4-2 7 1 10 0" fill="none" stroke="#FFF1C9" stroke-width="1.6" stroke-opacity=".8"/>
    <rect x="18" y="24" width="7" height="5" rx="1.5" fill="#FFB03A"/><rect x="36" y="23" width="6" height="5" rx="1.5" fill="#FFB03A"/>
    <circle cx="29" cy="28" r="3" fill="${C.brown}"/><circle cx="46" cy="28" r="2.8" fill="${C.brown}"/><path d="M32 25c2-2 4-1 4 1-2 1-3 0-4-1z" fill="${C.green}" stroke-width="1.4"/>`,
  "🍗": `<ellipse cx="32" cy="52" rx="26" ry="7" fill="${C.plate}"/>
    <path d="M30 9c13-4 25 6 21 19-3 10-13 13-21 11l-10 10c2 4-2 9-6 7 0 0-3-1-3-4-3 0-4-3-4-3-2-4 3-8 7-6l10-10c-2-9 0-21 6-24z" fill="${C.brown}"/>
    ${SH("M47 20c2 9-5 17-17 18l-4 4c-1-3 1-6 4-7 9 0 15-7 17-15z", "#5A2A12", .45)}
    <path d="M17 46c-1 2-3 3-5 2M15 50c-2 1-3 3-1 5" stroke="${C.cream}" stroke-width="2" fill="none"/>
    ${HL("M34 15c6-1 11 3 11 8", 2.4)}<g stroke="none" fill="#E89A5E"><circle cx="37" cy="27" r="1.3"/><circle cx="43" cy="30" r="1.1"/><circle cx="31" cy="22" r="1.1"/></g>`,
  "🍖": `<ellipse cx="32" cy="52" rx="26" ry="7" fill="${C.plate}"/>
    <path d="M12 40c-5-12 7-28 24-28 13 0 19 10 15 21-4 13-20 18-31 13z" fill="#A9582E"/>${SH("M48 20c4 10-3 24-18 26-4 0-8-1-11-3 14 1 26-8 29-23z", K, .28)}
    <path d="M17 36c-1-10 8-19 19-19 6 0 10 3 11 7" fill="none" stroke="#D98A52" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M22 30l4 4M28 24l4 4M35 21l3 4M41 24l2 4" stroke="#6E3417" stroke-width="1.6"/>
    <path d="M16 44l-7 7c-4-1-6 3-3 5 2 3 6 1 5-3l7-7" fill="${C.cream}"/>${HL("M27 16c5-2 11-1 14 2", 2)}
    <path d="M40 50c3-2 5 1 8-1M18 52c3-2 5 1 8-1" stroke="${C.green}" stroke-width="2"/>`,
  "🌭": `<path d="M7 35c0-7 4-9 11-9h28c7 0 11 2 11 9 0 9-9 15-25 15S7 44 7 35z" fill="${C.bun}"/>${SH("M8 39c4 6 12 10 24 10 13 0 21-5 24-11 0 7-9 12-24 12S9 45 8 39z", "#B8641E", .4)}
    <rect x="3" y="27" width="58" height="11" rx="5.5" fill="#D9573E"/>${HL("M9 30h44", 1.8)}
    <path d="M9 33c4-3 6 3 10 0s6 3 10 0 6 3 10 0 6 3 10 0 4 1 6 1" fill="none" stroke="${C.cheese}" stroke-width="2.8"/>
    <path d="M12 35c4-2 6 2 10 0s6 2 10 0 6 2 10 0 6 2 10 0" fill="none" stroke="#F2553D" stroke-width="1.6" stroke-opacity=".7"/>`,
  "🥞": `<ellipse cx="32" cy="52" rx="27" ry="7" fill="${C.plate}"/>
    <g fill="${C.bun}"><rect x="9" y="40" width="46" height="10" rx="5"/><rect x="10" y="30" width="44" height="10" rx="5"/><rect x="11" y="20" width="42" height="10" rx="5"/></g>
    ${SH("M46 20h2a5 5 0 0 1 0 10h-2zM47 30h2a5 5 0 0 1 0 10h-2zM48 40h2a5 5 0 0 1 0 10h-2z", "#B8641E", .45)}
    <path d="M13 21c0-1 1-1 2-1h34c1 0 2 0 2 1 0 3-2 4-3 4s-1 3-1 6-3 3-3 0v-4c0-2-2-2-3 0-1 3-3 3-3 0s-2-3-4-1c-2 3-1 9-4 9s-2-6-3-8-3-2-4 0-3 2-3-1-2-3-3-1-4 2-4-1z" fill="#B5651D"/>${HL("M19 23c2-1 4-1 6 0", 1.8)}
    <rect x="27" y="13" width="11" height="8" rx="2" fill="${C.cheese}"/>${HL("M29 15h4", 1.6)}
    <circle cx="16" cy="14" r="2.8" fill="#4F6BD8"/><circle cx="48" cy="15" r="2.6" fill="#4F6BD8"/><circle cx="44" cy="10" r="2.4" fill="${C.tomato}"/>`,
  "🥗": `<path d="M5 30h54c0 15-12 25-27 25S5 45 5 30z" fill="${C.cream}"/>${SH("M44 31h15c0 12-10 22-24 24 8-6 10-15 9-24z", K, .12)}
    <path d="M9 30c0-8 6-13 11-11 2-7 10-9 15-5 4-4 12-3 13 3 6-2 11 4 9 13z" fill="${C.lettuce}"/>
    <path d="M14 27c3-4 7-5 10-3M30 21c3-2 7-2 9 1M44 24c3-1 6 1 7 4" stroke="#2C8A52" stroke-width="1.6" fill="none"/>
    <circle cx="23" cy="25" r="3.8" fill="${C.tomato}"/><circle cx="41" cy="25" r="3.8" fill="${C.tomato}"/>${HL("M21.5 23.5l1-1M39.5 23.5l1-1", 1.4)}
    <circle cx="32" cy="27" r="3.6" fill="#F0E8C0"/><circle cx="32" cy="27" r="1.6" fill="${C.cheese}" stroke="none"/>
    <path d="M27 19l3 3M48 27l3 2" stroke="#B072D0" stroke-width="2.6"/>${HL("M12 38c3 6 8 10 14 12", 2)}`,
  "🍚": `<path d="M7 30h50c0 15-11 25-25 25S7 45 7 30z" fill="#7CC4E8"/>${SH("M44 31h13c0 12-9 22-21 24 7-6 9-15 8-24z", K, .2)}
    <path d="M10 38c4 3 7 3 10 0s7-3 10 0 7 3 10 0 7-3 10 0" fill="none" stroke="${C.cream}" stroke-width="2"/>
    <path d="M11 30c0-11 9-17 21-17s21 6 21 17z" fill="${C.rice}"/>${SH("M40 14c8 3 13 9 13 16H40c3-5 3-11 0-16z", "#C9BFA6", .5)}
    <g fill="#D8CEB6" stroke="none"><ellipse cx="22" cy="23" rx="1.6" ry=".9"/><ellipse cx="30" cy="19" rx="1.6" ry=".9"/><ellipse cx="38" cy="22" rx="1.6" ry=".9"/><ellipse cx="26" cy="27" rx="1.6" ry=".9"/><ellipse cx="34" cy="26" rx="1.6" ry=".9"/><ellipse cx="44" cy="26" rx="1.6" ry=".9"/></g>
    <path d="M44 8l-8 18M50 10l-9 17" fill="none"/>`,
  "🍛": `<ellipse cx="32" cy="42" rx="28" ry="15" fill="${C.plate}"/><ellipse cx="32" cy="41" rx="21" ry="10" fill="none" stroke="#E8DCC6" stroke-width="1.6"/>
    <path d="M9 41c0-8 8-13 19-13 6 0 8 4 8 13 0 7-4 11-13 11S9 48 9 41z" fill="${C.rice}"/><g fill="#D8CEB6" stroke="none"><ellipse cx="17" cy="38" rx="1.5" ry=".9"/><ellipse cx="24" cy="35" rx="1.5" ry=".9"/><ellipse cx="20" cy="45" rx="1.5" ry=".9"/></g>
    <path d="M32 31c7-4 24-2 24 9s-13 15-24 13c4-7 4-15 0-22z" fill="#E8A030"/>${SH("M54 40c0 8-10 13-22 13 10-3 16-7 22-13z", "#A86410", .45)}
    <circle cx="44" cy="38" r="3.2" fill="${C.brown}"/><circle cx="39" cy="45" r="2.8" fill="#FFB03A"/><circle cx="48" cy="45" r="2.4" fill="${C.brown}"/>
    <path d="M42 33c2-2 4-1 4 1-2 1-3 0-4-1z" fill="${C.green}" stroke-width="1.4"/>${HL("M38 34c3-1 6-1 9 0", 1.6)}`,
  "🍜": `<path d="M41 4l-8 27M47 6l-8 25" fill="none"/>
    <path d="M5 30h54c0 15-12 25-27 25S5 45 5 30z" fill="#F2553D"/>${SH("M44 31h15c0 12-10 22-24 24 8-6 10-15 9-24z", K, .2)}
    <path d="M12 39h40M14 45h36" stroke="#FFF1C9" stroke-width="1.6" stroke-dasharray="3 3"/>
    <ellipse cx="32" cy="30" rx="27" ry="6.5" fill="#F6C46B"/>
    <path d="M12 30c4-3 6 3 10 0s6 3 10 0 6 3 10 0 6 3 10 0" fill="none" stroke="#FFF1C9" stroke-width="2"/>
    <circle cx="20" cy="29" r="4.6" fill="${C.cream}"/><circle cx="20" cy="29" r="2.2" fill="#FFB03A" stroke="none"/>
    <path d="M36 26l8 1-1 5-8-1z" fill="#E88F8F"/><path d="M47 27c2-2 4-1 4 1-2 1-3 0-4-1zM29 27c2-2 4-1 4 1-2 1-3 0-4-1z" fill="${C.green}" stroke-width="1.4"/>`,
  "🍳": `<path d="M44 41l15 13" stroke-width="6"/><path d="M44 41l15 13" stroke="#6B4A2E" stroke-width="2.6"/>
    <circle cx="28" cy="32" r="23" fill="#3B4A43"/><circle cx="28" cy="32" r="19" fill="none" stroke="#56665D" stroke-width="2"/>
    <path d="M15 32c-2-9 6-15 13-13 4-6 15-2 15 5 6 2 6 13 0 15-2 6-13 8-17 4-6 2-13-4-11-11z" fill="${C.rice}"/>${SH("M43 26c4 4 3 11-2 13-2 5-10 7-14 5 8-2 15-9 16-18z", "#C9BFA6", .6)}
    <circle cx="29" cy="31" r="6.4" fill="${C.cheese}"/>${SH("M33 29c1 4-1 7-5 8 3-2 5-5 5-8z", "#E0A21E", .6)}${HL("M26 28c1-1 3-2 5-1", 1.8)}
    <g fill="#5E2F18" stroke="none"><circle cx="20" cy="38" r=".9"/><circle cx="36" cy="40" r=".9"/><circle cx="38" cy="24" r=".9"/></g>`,
  "🍟": `<g fill="${C.cheese}"><rect x="15" y="7" width="6.5" height="27" rx="1.5" transform="rotate(-10 18 20)"/><rect x="24" y="4" width="6.5" height="29" rx="1.5"/><rect x="33" y="5" width="6.5" height="29" rx="1.5" transform="rotate(8 36 20)"/><rect x="41" y="9" width="6.5" height="25" rx="1.5" transform="rotate(16 44 22)"/></g>
    <g stroke="none" fill="#E0A21E"><rect x="28.5" y="6" width="2" height="25"/><rect x="37.5" y="8" width="2" height="24" transform="rotate(8 38 20)"/></g>
    <path d="M11 25h42l-5 31H16z" fill="${C.tomato}"/>${SH("M43 25h10l-5 31h-8c3-9 4-20 3-31z", K, .2)}<path d="M11 25c6 7 14 9 21 9s15-2 21-9" fill="none"/>
    <circle cx="32" cy="44" r="5" fill="${C.cream}"/><path d="M30 44l2 2 3-4" stroke="${C.tomato}" stroke-width="1.6" fill="none"/>`,
  "🍽️": `<circle cx="32" cy="34" r="23" fill="${C.plate}"/><circle cx="32" cy="34" r="15" fill="${C.cream}"/>${SH("M48 22c5 9 3 22-8 28 9-7 11-18 8-28z", K, .1)}${HL("M18 24c3-5 8-8 13-9", 2)}
    <path d="M5 11v12a4 4 0 0 0 4 4v26M9 11v10M13 11v12a4 4 0 0 1-4 4" fill="none"/><path d="M59 11c-4 0-6 6-6 12 0 4 2 6 4 6v24" fill="none"/>`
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
