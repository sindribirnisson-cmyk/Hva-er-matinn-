// Gæludýr fjölskyldunnar. Fjölskyldan setur inn sín eigin dýr (nafn, tegund, litur, mynstur).
// Ef ekkert dýr er skráð býr lukkudýrið Potti í pottinum.
// Gæludýrin verða aldrei veik, svöng eða leið: bara glaðari þegar vel gengur.

export const PET_KINDS = {
  dog:     { label: "Hundur",       emoji: "🐶" },
  cat:     { label: "Köttur",       emoji: "🐱" },
  rabbit:  { label: "Kanína",       emoji: "🐰" },
  hamster: { label: "Hamstur",      emoji: "🐹" },
  bird:    { label: "Fugl",         emoji: "🐦" },
  fish:    { label: "Fiskur",       emoji: "🐟" },
  turtle:  { label: "Skjaldbaka",   emoji: "🐢" },
  horse:   { label: "Hestur",       emoji: "🐴" }
};
export const PET_COLORS = ["#FFFFFF", "#F3E2C3", "#E3B26A", "#C47A3D", "#8A5634", "#3A3133", "#9C9AA6", "#F59A3C"];
export const PET_PATTERNS = { none: "Einlitt", spots: "Blettir", patch: "Augnblettur", socks: "Sokkar" };

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f))));
  return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
}
const ink = "#2B2033";
// Augu sem blikka (CSS sér um blikkið)
const eyes = (x1, x2, y, r = 4.2) => `<g class="peye">${[x1, x2].map(x => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.12}" fill="${ink}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.38}" fill="#fff"/>`).join("")}</g>`;
const cheeks = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="4.5" ry="2.8" fill="#FF8FA3" opacity=".55"/><ellipse cx="${x2}" cy="${y}" rx="4.5" ry="2.8" fill="#FF8FA3" opacity=".55"/>`;
const smile = (x, y) => `<path d="M${x - 4} ${y} Q${x - 2} ${y + 3} ${x} ${y} Q${x + 2} ${y + 3} ${x + 4} ${y}" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`;

let n = 0;
export function petSVG(p, size = 72) {
  p = p || {};
  const id = "pt" + (n++);
  const c = p.color || PET_COLORS[2], cD = shade(c, c === "#FFFFFF" ? 0.86 : 0.8), c2 = shade(c, c === "#3A3133" ? 1.9 : 0.62);
  const ol = `stroke="${cD}" stroke-width="1.8"`;
  const spot = p.pattern === "spots" ? (pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c2}" opacity=".75"/>`).join("") : () => "";
  const patch = (x, y) => p.pattern === "patch" ? `<ellipse cx="${x}" cy="${y}" rx="8" ry="7.5" fill="${c2}" opacity=".8"/>` : "";
  const sock = (pts) => p.pattern === "socks" ? pts.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7.4" ry="5" fill="#fff"/>`).join("") : "";
  let body = "";
  switch (p.kind) {
    case "cat":
      body = `<path class="ptail" d="M70 80 Q92 76 88 54 Q86 46 80 50" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
        <ellipse cx="50" cy="76" rx="24" ry="17" fill="${c}" ${ol}/>${spot([[40, 78, 4], [60, 74, 3]])}
        <ellipse cx="38" cy="90" rx="7" ry="5" fill="${c}" ${ol}/><ellipse cx="62" cy="90" rx="7" ry="5" fill="${c}" ${ol}/>${sock([[38, 90], [62, 90]])}
        <path d="M27 36 L25 12 L44 26Z M73 36 L75 12 L56 26Z" fill="${c}" ${ol} stroke-linejoin="round"/><path d="M30 30 L29 18 L39 26Z M70 30 L71 18 L61 26Z" fill="#FFB3C7"/>
        <ellipse cx="50" cy="44" rx="27" ry="23" fill="${c}" ${ol}/>${patch(39, 42)}${spot([[64, 34, 3.4]])}
        ${eyes(39, 61, 43)}${cheeks(32, 68, 52)}<path d="M47.5 49 L52.5 49 L50 52Z" fill="#FF8FA3"/>${smile(50, 53)}
        <path d="M24 48 L12 46 M24 52 L13 55 M76 48 L88 46 M76 52 L87 55" stroke="${cD}" stroke-width="1.4" stroke-linecap="round"/>`;
      break;
    case "rabbit":
      body = `<ellipse cx="50" cy="77" rx="23" ry="17" fill="${c}" ${ol}/><circle cx="73" cy="82" r="7" fill="#fff" ${ol}/>
        <ellipse cx="39" cy="91" rx="8" ry="4.6" fill="${c}" ${ol}/><ellipse cx="61" cy="91" rx="8" ry="4.6" fill="${c}" ${ol}/>${sock([[39, 91], [61, 91]])}
        <g class="pear"><ellipse cx="38" cy="18" rx="7.5" ry="19" fill="${c}" ${ol} transform="rotate(-10 38 18)"/><ellipse cx="38" cy="19" rx="3.6" ry="13" fill="#FFB3C7" transform="rotate(-10 38 19)"/>
        <ellipse cx="62" cy="18" rx="7.5" ry="19" fill="${c}" ${ol} transform="rotate(14 62 18)"/><ellipse cx="62" cy="19" rx="3.6" ry="13" fill="#FFB3C7" transform="rotate(14 62 19)"/></g>
        <ellipse cx="50" cy="48" rx="24" ry="21" fill="${c}" ${ol}/>${patch(40, 46)}${spot([[62, 40, 3]])}
        ${eyes(40, 60, 47, 3.9)}${cheeks(33, 67, 55)}<ellipse cx="50" cy="53" rx="3" ry="2.2" fill="#FF8FA3"/>${smile(50, 56)}<rect x="47.5" y="58" width="5" height="4.5" rx="1" fill="#fff" stroke="${cD}" stroke-width="1"/>`;
      break;
    case "hamster":
      body = `<ellipse cx="50" cy="66" rx="33" ry="28" fill="${c}" ${ol}/><ellipse cx="50" cy="76" rx="21" ry="15" fill="#FFF4E3"/>${spot([[30, 56, 5], [72, 62, 4]])}
        <circle cx="26" cy="40" r="8" fill="${c}" ${ol}/><circle cx="74" cy="40" r="8" fill="${c}" ${ol}/><circle cx="26" cy="40" r="4" fill="#FFB3C7"/><circle cx="74" cy="40" r="4" fill="#FFB3C7"/>
        ${patch(40, 55)}${eyes(40, 60, 55, 3.8)}<ellipse cx="29" cy="64" rx="7" ry="5" fill="#FF8FA3" opacity=".5"/><ellipse cx="71" cy="64" rx="7" ry="5" fill="#FF8FA3" opacity=".5"/>
        <ellipse cx="50" cy="61" rx="2.6" ry="2" fill="#FF8FA3"/>${smile(50, 63.5)}
        <ellipse cx="42" cy="78" rx="4" ry="3" fill="${cD}"/><ellipse cx="58" cy="78" rx="4" ry="3" fill="${cD}"/>`;
      break;
    case "bird":
      body = `<path d="M24 64 Q8 60 10 76 Q20 72 28 74Z" fill="${c2}"/>
        <ellipse cx="52" cy="58" rx="30" ry="30" fill="${c}" ${ol}/><ellipse cx="54" cy="70" rx="18" ry="15" fill="#fff" opacity=".6"/>${spot([[38, 46, 3.4], [66, 44, 2.8]])}
        <path class="pwing" d="M30 60 Q22 76 38 80 Q44 70 40 58Z" fill="${c2}"/>
        <path d="M50 28 Q48 18 56 20 Q52 24 54 29Z" fill="${c2}"/>
        ${eyes(44, 64, 50, 4)}${cheeks(38, 70, 58)}<path d="M50 56 L60 56 L55 63Z" fill="#FFB43A" stroke="#E08E1A" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M44 88 V94 M40 94 H48 M60 88 V94 M56 94 H64" stroke="#E08E1A" stroke-width="2.4" stroke-linecap="round"/>`;
      break;
    case "fish":
      body = `<circle cx="50" cy="52" r="40" fill="#E3F3FF" stroke="#B8DDF5" stroke-width="2"/><path d="M14 78 Q50 70 86 78 L86 90 L14 90Z" fill="#CBE8F9" opacity=".8"/>
        <g class="pswim"><path class="ptail" d="M28 52 L12 40 L14 52 L12 64Z" fill="${c2}" stroke-linejoin="round"/>
        <ellipse cx="50" cy="52" rx="24" ry="17" fill="${c}" ${ol}/>${spot([[46, 46, 3], [52, 58, 2.6]])}${p.pattern === "socks" || p.pattern === "patch" ? `<path d="M40 37 Q36 52 40 67" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/>` : ""}
        <path d="M46 36 Q54 26 62 37Z" fill="${c2}"/><g class="peye"><ellipse cx="62" cy="48" rx="4" ry="4.5" fill="${ink}"/><circle cx="60.6" cy="46.4" r="1.5" fill="#fff"/></g><path d="M66 57 Q70 59 72 56" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>
        <ellipse cx="58" cy="56" rx="3.4" ry="2.2" fill="#FF8FA3" opacity=".6"/></g>
        <g class="pbub" fill="none" stroke="#9CCFF0" stroke-width="1.6"><circle cx="78" cy="30" r="3"/><circle cx="84" cy="20" r="2"/></g>`;
      break;
    case "turtle":
      body = `<ellipse cx="22" cy="72" rx="10" ry="8" fill="#9CD68B" stroke="#6FAE5E" stroke-width="1.8"/>
        <ellipse cx="32" cy="86" rx="7" ry="5" fill="#9CD68B" stroke="#6FAE5E" stroke-width="1.6"/><ellipse cx="66" cy="86" rx="7" ry="5" fill="#9CD68B" stroke="#6FAE5E" stroke-width="1.6"/>
        <path d="M24 78 Q24 46 50 46 Q76 46 76 78Z" fill="${c}" ${ol}/>
        <g fill="none" stroke="${cD}" stroke-width="1.8"><path d="M40 52 L36 66 L44 76 M60 52 L64 66 L56 76 M36 66 H64"/></g>${spot([[50, 60, 4]])}
        <rect x="22" y="74" width="56" height="8" rx="4" fill="${c2}"/>
        <circle cx="76" cy="58" r="15" fill="#9CD68B" stroke="#6FAE5E" stroke-width="1.8"/>${eyes(72, 82, 55, 3.2)}<ellipse cx="70" cy="63" rx="3.4" ry="2" fill="#FF8FA3" opacity=".6"/>${smile(78, 63)}`;
      break;
    case "horse":
      body = `<path d="M30 58 Q26 30 50 26 Q74 30 70 58 L70 84 Q50 94 30 84Z" fill="${c}" ${ol}/>${spot([[38, 70, 4], [62, 66, 3.4], [56, 78, 3]])}
        <path d="M36 30 L32 12 L44 24Z M64 30 L68 12 L56 24Z" fill="${c}" ${ol} stroke-linejoin="round"/>
        <path d="M40 22 Q50 10 60 22 Q66 32 58 40 Q60 30 50 28 Q42 34 38 44 Q32 32 40 22Z" fill="${c2}"/>
        ${p.pattern === "patch" ? `<path d="M46 34 L54 34 L52 58 L48 58Z" fill="#fff"/>` : ""}
        <ellipse cx="50" cy="74" rx="16" ry="12" fill="${shade(c, 0.9)}" ${ol}/><ellipse cx="44" cy="74" rx="2.2" ry="3" fill="${cD}"/><ellipse cx="56" cy="74" rx="2.2" ry="3" fill="${cD}"/>
        ${eyes(39, 61, 50, 4)}${cheeks(34, 66, 60)}<path d="M45 80 Q50 84 55 80" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      break;
    case "pot": // Potti, lukkudýr appsins
      body = `<g class="psteam" fill="none" stroke="#C9CDE0" stroke-width="3" stroke-linecap="round"><path d="M38 20 Q34 13 38 6"/><path d="M50 18 Q46 11 50 4"/><path d="M62 20 Q58 13 62 6"/></g>
        <rect x="12" y="44" width="12" height="7" rx="3.5" fill="#4A2FD0"/><rect x="76" y="44" width="12" height="7" rx="3.5" fill="#4A2FD0"/>
        <path d="M20 40 H80 V74 Q80 90 64 90 H36 Q20 90 20 74Z" fill="#6C4DF6"/><path d="M26 46 V72" stroke="#fff" stroke-opacity=".25" stroke-width="4" stroke-linecap="round"/>
        <g class="plid"><rect x="16" y="32" width="68" height="10" rx="5" fill="#8A70FF"/><rect x="44" y="24" width="12" height="9" rx="4" fill="#4A2FD0"/></g>
        ${eyes(40, 60, 60, 4.4)}<ellipse cx="33" cy="69" rx="5" ry="3" fill="#FF8FA3" opacity=".65"/><ellipse cx="67" cy="69" rx="5" ry="3" fill="#FF8FA3" opacity=".65"/>
        <path d="M44 68 Q50 75 56 68" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      break;
    default: // hundur
      body = `<path class="ptail" d="M70 74 Q88 66 84 52" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
        <ellipse cx="50" cy="76" rx="24" ry="17" fill="${c}" ${ol}/>${spot([[40, 74, 4.4], [60, 80, 3.4]])}
        <ellipse cx="38" cy="90" rx="7.5" ry="5" fill="${c}" ${ol}/><ellipse cx="62" cy="90" rx="7.5" ry="5" fill="${c}" ${ol}/>${sock([[38, 90], [62, 90]])}
        <ellipse cx="50" cy="44" rx="26" ry="24" fill="${c}" ${ol}/>${patch(40, 41)}${spot([[63, 32, 3.6]])}
        <g class="pear"><path d="M26 30 Q14 34 18 56 Q26 56 30 42Z" fill="${c2}"/><path d="M74 30 Q86 34 82 56 Q74 56 70 42Z" fill="${c2}"/></g>
        <ellipse cx="50" cy="55" rx="12" ry="9" fill="${c === "#FFFFFF" ? "#F3EEE6" : shade(c, 1.15)}"/>
        ${eyes(40, 60, 42, 4.2)}${cheeks(32, 68, 52)}<ellipse cx="50" cy="51" rx="4.4" ry="3.2" fill="${ink}"/><circle cx="48.6" cy="50" r="1.1" fill="#fff"/>
        <path d="M45 56 Q50 61 55 56" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M48 58 Q48 64 50.5 64 Q53 64 52.6 58Z" fill="#FF7B8A"/>`;
  }
  return `<svg class="pet-svg" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="95" rx="28" ry="4" fill="rgba(30,35,64,.12)"/>${body}</svg>`;
}

// Hvað segir gæludýrið? Alltaf jákvætt.
export function petLine(pet, st) {
  const nm = pet.name;
  const sound = { dog: "Voff!", cat: "Mjá!", rabbit: "*nart nart*", hamster: "*tíst*", bird: "Tíst tíst!", fish: "*blúbb*", turtle: "Hæ hæ…", horse: "Hneggj!", pot: "Blúbb blúbb!" }[pet.kind] || "";
  if (st.all) return `${sound} Allir búnir að svara! Jibbí! 🎉`;
  if (st.menu) return `${sound} Mmm… ${st.menu} í kvöld! 😋`;
  if (st.n >= 4) return `${sound} ${st.n} í mat, ég hlakka svo til!`;
  if (st.n > 0) return `${sound} Hverjir fleiri koma? 👀`;
  return pet.kind === "pot" ? "Ég er Potti! Hverjir koma í mat? 🍲" : `${sound} ${nm} bíður spennt eftir kvöldinu!`;
}
