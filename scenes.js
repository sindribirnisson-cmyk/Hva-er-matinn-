// Bakgrunnar frá fallegum og frægum stöðum, teiknaðir í sama mjúka stíl og fígúrurnar.
// Allt er teiknað á 100×100 reit. Fígúran hylur miðjuna og neðri hlutann (frá u.þ.b. x 24–76, y 18–100),
// svo kennileitin standa til hliðanna og himinninn og smáatriðin njóta sín efst.
// Allar teikningar eru frumlegar og einfaldaðar, engar myndir eða merki eru afrituð.
export const SCENE_LABEL = {
  aurora: "Norðurljós", reykjavik: "Reykjavík", jokull: "Jökulsárlón", geysir: "Goshver", foss: "Foss", eldfjall: "Eldfjall",
  paris: "París", london: "London", rom: "Róm", santorini: "Grikkland", fuji: "Japan", pyramidar: "Pýramídar",
  safari: "Safarí", strond: "Strönd", borg: "Stórborg"
};
export const SCENES = Object.keys(SCENE_LABEL);

const f = n => +n.toFixed(2);
const sky = (id, stops) => `<linearGradient id="${id}sk" x1="0" y1="0" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${f(i / (stops.length - 1))}" stop-color="${c}"/>`).join("")}</linearGradient><rect x="-2" y="-2" width="104" height="104" fill="url(#${id}sk)"/>`;
const glow = (id, k, x, y, r, c, o = .6) => `<radialGradient id="${id}${k}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}${k})"/>`;
const cloud = (x, y, s = 1, o = .95, c = "#fff") => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-9 2 Q-10 -2 -6 -2.6 Q-5 -6.4 -1 -5.6 Q1.6 -8.6 5.4 -5.8 Q9.6 -6 9.4 -1.6 Q12 -.6 10.4 2Z" fill="${c}"/><path d="M-9 2 H10.4 Q9 3.4 6 3.2 H-6 Q-8.6 3.2 -9 2Z" fill="#000" opacity=".06"/></g>`;
const birds = (pts, c = "#3A3A4A") => `<g stroke="${c}" stroke-width=".55" fill="none" stroke-linecap="round" opacity=".75">${pts.map(([x, y, s = 1]) => `<path d="M${f(x - 1.6 * s)} ${f(y)} Q${f(x - .8 * s)} ${f(y - .9 * s)} ${x} ${y} Q${f(x + .8 * s)} ${f(y - .9 * s)} ${f(x + 1.6 * s)} ${f(y)}"/>`).join("")}</g>`;
const stars = pts => `<g fill="#fff">${pts.map(([x, y, r = .45]) => r > .6 ? `<path d="M${x} ${f(y - r * 1.8)} L${f(x + r * .4)} ${f(y - r * .4)} L${f(x + r * 1.8)} ${y} L${f(x + r * .4)} ${f(y + r * .4)} L${x} ${f(y + r * 1.8)} L${f(x - r * .4)} ${f(y + r * .4)} L${f(x - r * 1.8)} ${y} L${f(x - r * .4)} ${f(y - r * .4)}Z"/>` : `<circle cx="${x}" cy="${y}" r="${r}" opacity=".8"/>`).join("")}</g>`;
const pine = (x, y, h, c = "#2E6B4F", s = "#24563F") => `<path d="M${x} ${f(y - h)} L${f(x + h * .32)} ${f(y - h * .35)} H${f(x + h * .14)} L${f(x + h * .4)} ${y} H${f(x - h * .4)} L${f(x - h * .14)} ${f(y - h * .35)} H${f(x - h * .32)}Z" fill="${c}"/><path d="M${x} ${f(y - h)} L${f(x + h * .32)} ${f(y - h * .35)} H${f(x + h * .14)} L${f(x + h * .4)} ${y} H${x}Z" fill="${s}"/>`;
// Lítið hús með þaki, gluggum og hurð
const house = (x, y, w, h, wall, roof, lit = "#FFF3C4") => `<path d="M${x} ${y} h${w} v${h} h${-w}Z" fill="${wall}"/><path d="M${x + w * .5} ${y} h${w * .5} v${h} h${-w * .5}Z" fill="#000" opacity=".08"/><path d="M${f(x - .8)} ${f(y + .4)} L${f(x + w / 2)} ${f(y - w * .5)} L${f(x + w + .8)} ${f(y + .4)}Z" fill="${roof}"/><g fill="${lit}"><rect x="${f(x + w * .16)}" y="${f(y + h * .2)}" width="${f(w * .24)}" height="${f(w * .26)}" rx=".25"/><rect x="${f(x + w * .6)}" y="${f(y + h * .2)}" width="${f(w * .24)}" height="${f(w * .26)}" rx=".25"/></g><rect x="${f(x + w * .38)}" y="${f(y + h * .62)}" width="${f(w * .24)}" height="${f(h * .38)}" fill="#5A3B33" opacity=".75"/>`;
const waves = (y, c = "#fff", o = .55) => `<g stroke="${c}" stroke-width=".6" fill="none" stroke-linecap="round" opacity="${o}">${[[4, 0], [14, 3], [86, 1], [94, 4], [8, 6], [90, 7]].map(([x, d]) => `<path d="M${x} ${y + d} q1.5 -1 3 0 t3 0"/>`).join("")}</g>`;

export function sceneSVG(k, id) {
  switch (k) {
    // ----- Ísland
    case "aurora": return sky(id, ["#071028", "#0F2448", "#1E4366", "#3A6E8A"])
      + stars([[6, 6, .9], [17, 12], [28, 4], [44, 9, .7], [58, 3], [70, 10], [83, 5, 1], [94, 14], [5, 22], [52, 15], [36, 17], [90, 26], [12, 30], [66, 19, .7]])
      + `<circle cx="84" cy="14" r="4.2" fill="#FFF6D8"/><circle cx="85.8" cy="12.8" r="3.6" fill="#0F2448"/>`
      + `<linearGradient id="${id}au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DFFD8" stop-opacity="0"/><stop offset=".45" stop-color="#5BF0A9" stop-opacity=".85"/><stop offset="1" stop-color="#2FD08E" stop-opacity="0"/></linearGradient>`
      + `<linearGradient id="${id}av" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E0A8FF" stop-opacity="0"/><stop offset=".5" stop-color="#B07CFF" stop-opacity=".6"/><stop offset="1" stop-color="#7C5CFF" stop-opacity="0"/></linearGradient>`
      + `<path d="M-5 12 Q20 -2 40 10 Q60 22 80 6 L80 14 Q60 32 40 20 Q20 8 -5 22Z" fill="url(#${id}av)"/>`
      + `<path d="M-5 26 Q14 6 34 20 Q54 36 74 14 Q90 0 105 10 L105 30 Q90 18 74 32 Q54 52 34 36 Q14 22 -5 42Z" fill="url(#${id}au)"/>`
      + `<g stroke="#C9FFE9" stroke-width=".5" opacity=".35">${[4, 10, 16, 22, 28, 46, 52, 64, 70, 76, 88, 94].map((x, i) => `<path d="M${x} ${f(16 + Math.sin(i) * 6)} v${f(10 + (i % 3) * 4)}"/>`).join("")}</g>`
      + `<path d="M-5 70 L8 52 L14 57 L24 44 L36 58 L48 50 L60 60 L72 46 L84 56 L94 48 L105 58 V105 H-5Z" fill="#C8D9E8"/>`
      + `<path d="M24 44 L28 52 L25 51 L22 54Z M72 46 L76 54 L73 53 L70 56Z M94 48 L97 53 L93 53Z M8 52 L11 57 L7 56Z" fill="#fff"/>`
      + `<path d="M-5 70 L8 52 L12 56 L4 70Z M60 60 L72 46 L70 58Z" fill="#A9BED2" opacity=".7"/>`
      + `<path d="M-5 76 Q25 68 50 74 Q75 80 105 72 V105 H-5Z" fill="#EAF2F9"/>`
      + house(84, 66, 9, 7, "#C8433A", "#2B2F3A", "#FFD978") + glow(id, "hw", 88.5, 69, 7, "#FFD978", .35)
      + pine(6, 76, 10, "#1F4A3B", "#173A2E") + pine(13, 78, 8, "#1F4A3B", "#173A2E") + pine(97, 78, 7, "#1F4A3B", "#173A2E");
    case "reykjavik": return sky(id, ["#8CCBFF", "#BFE3FF", "#FFE6CF"])
      + cloud(20, 10, 1.1) + cloud(78, 7, .8) + cloud(52, 15, .6, .8) + birds([[40, 8], [45, 6, .8], [62, 11, .7]])
      + `<path d="M-5 60 Q10 44 24 48 Q36 38 50 44 Q66 36 80 44 Q92 40 105 50 V66 H-5Z" fill="#7FA6BF"/><path d="M24 48 Q36 38 50 44 Q42 42 36 46 Q30 44 24 48Z M66 38 Q74 39 80 44 Q74 42 70 43Z" fill="#fff" opacity=".85"/>`
      // Kirkjuturn: hár miðturn og stallaðar súlur til beggja hliða
      + `<g><path d="M3 70 V52 H5 V47 H7 V42 H9 V36 H11 V30 L13.4 10 L15.8 30 V36 H17.8 V42 H19.8 V47 H21.8 V52 H23.8 V70Z" fill="#EEF0F3"/><path d="M13.4 10 L15.8 30 V36 H17.8 V42 H19.8 V47 H21.8 V52 H23.8 V70 H13.4Z" fill="#D3D9E1"/><g stroke="#B9C1CB" stroke-width=".35">${[5, 7, 9, 11, 15.8, 17.8, 19.8, 21.8].map(x => `<path d="M${x} 52 V70"/>`).join("")}</g><circle cx="13.4" cy="33" r="1.4" fill="#fff" stroke="#9AA6B4" stroke-width=".4"/><path d="M13.4 32 V33 H14.2" stroke="#4A5566" stroke-width=".3" fill="none"/><path d="M11.8 60 h3.2 v10 h-3.2Z" fill="#8C97A6"/><path d="M13.4 6.6 V10" stroke="#9AA6B4" stroke-width=".5"/></g>`
      + house(76, 58, 7, 10, "#F25C54", "#2F3A4A") + house(83.5, 60, 6.5, 8, "#FFD24A", "#2F7D73") + house(90.5, 56, 7.5, 12, "#7FC8F8", "#B23A48") + house(97.5, 60, 6, 8, "#FFFFFF", "#3E4C5E")
      + `<path d="M-5 68 H105 V105 H-5Z" fill="#4F7F9E"/><path d="M-5 68 H105 V70 H-5Z" fill="#6E9CB8"/>` + waves(72)
      + `<path d="M86 75 h8 l-1.4 2 h-5.2Z" fill="#fff"/><path d="M90 75 V68 L94 74Z" fill="#fff"/><path d="M89.6 75 V67.6 L86.4 74Z" fill="#F25C54"/>`;
    case "jokull": return sky(id, ["#9AD7FF", "#CDEBFF", "#EAF6FF"])
      + cloud(70, 9, .9) + cloud(14, 14, .7, .85) + birds([[46, 10, .8], [52, 8, .6]])
      + `<path d="M-5 46 L10 30 L20 36 L32 24 L46 34 L60 22 L76 34 L88 26 L105 38 V56 H-5Z" fill="#B9C9D8"/><path d="M32 24 L36 30 L32 29 L29 31Z M60 22 L64 28 L60 27 L57 29Z M88 26 L91 31 L87 30Z" fill="#fff"/>`
      + `<path d="M-5 50 Q30 40 60 46 Q85 42 105 48 V58 H-5Z" fill="#E9F6FF"/><path d="M-5 54 Q30 46 60 52 Q85 48 105 54 V58 H-5Z" fill="#BFE3F7"/>`
      + `<path d="M-5 58 H105 V105 H-5Z" fill="#3E8FB8"/><path d="M-5 58 H105 V61 H-5Z" fill="#5FB0D6"/>`
      // Ísjakar með flötum (ljós hlið og skuggahlið)
      + `<g><path d="M2 66 L6 54 L12 50 L18 56 L22 66Z" fill="#E6F7FF"/><path d="M12 50 L18 56 L22 66 L13 66Z" fill="#9FD6F2"/><path d="M6 54 L12 50 L10 60Z" fill="#fff"/><path d="M2 66 H22 L20 69 H4Z" fill="#7FC0E3" opacity=".7"/></g>`
      + `<g><path d="M78 68 L82 58 L88 55 L95 60 L99 68Z" fill="#E6F7FF"/><path d="M88 55 L95 60 L99 68 L89 68Z" fill="#8FCBEA"/><path d="M82 58 L88 55 L86 63Z" fill="#fff"/></g><path d="M86 66 Q88 63.6 91 64.6 Q93 66 90.6 67.4 H86.4Z" fill="#6F6A73"/><circle cx="90.6" cy="64.9" r=".35" fill="#111"/>`
      + `<path d="M24 72 L27 66 L31 65 L34 72Z" fill="#DDF3FF"/><path d="M31 65 L34 72 H30Z" fill="#9FD6F2"/>` + waves(76, "#CFEFFF", .5);
    case "geysir": return sky(id, ["#7CC8FF", "#BFE6FF", "#F4FBFF"])
      + cloud(84, 8, .8) + birds([[58, 9, .8], [64, 12, .6]])
      + `<path d="M-5 54 Q20 44 45 50 Q70 42 105 52 V64 H-5Z" fill="#88B37A"/><path d="M-5 58 Q25 50 55 56 Q80 52 105 58 V70 H-5Z" fill="#6E9F63"/>`
      + `<g transform="translate(5 2)">`
      // Gosstrókur: vatnssúla sem breiðist út í gufuský
      + `<linearGradient id="${id}gs" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#EAF8FF"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".9"/></linearGradient>`
      + `<path d="M10 64 Q9.6 40 11.4 16 Q14.6 16 15 16 Q16.6 40 18 64Z" fill="url(#${id}gs)"/><path d="M13.4 62 Q13 40 13.6 20" stroke="#BFE6FF" stroke-width=".8" fill="none"/>`
      + `<g fill="#fff" opacity=".92"><circle cx="13" cy="16" r="6"/><circle cx="7" cy="20" r="4.6"/><circle cx="19" cy="20" r="4.8"/><circle cx="10" cy="11" r="4.4"/><circle cx="17" cy="11" r="4"/><circle cx="4" cy="26" r="3.4"/><circle cx="22" cy="27" r="3.6"/></g><g fill="#DDEFFA" opacity=".8"><circle cx="9" cy="22" r="3"/><circle cx="17" cy="22" r="3"/></g>`
      + `<ellipse cx="13.5" cy="66" rx="9" ry="2.4" fill="#2BB3D9"/><ellipse cx="13.5" cy="65.6" rx="6" ry="1.3" fill="#7FE0F5"/><ellipse cx="13.5" cy="66" rx="9" ry="2.4" fill="none" stroke="#D9CBB0" stroke-width="1"/>`
      + `</g>`
      + `<ellipse cx="88" cy="68" rx="8" ry="2" fill="#35B8DC"/><ellipse cx="88" cy="68" rx="8" ry="2" fill="none" stroke="#D9CBB0" stroke-width=".8"/><g fill="#fff" opacity=".7"><circle cx="86" cy="62" r="2.2"/><circle cx="89" cy="59" r="1.8"/><circle cx="91" cy="56" r="1.4"/></g>`
      + `<path d="M-5 72 Q30 66 60 72 Q85 76 105 70 V105 H-5Z" fill="#5C8E52"/>`;
    case "foss": return sky(id, ["#86CFFF", "#C4E8FF", "#EAF8FF"])
      + cloud(84, 8, .9) + cloud(46, 6, .6, .8) + birds([[60, 12, .7], [66, 10, .6]])
      // Regnbogi yfir fossinum
      + [["#FF7A7A", 0], ["#FFB259", 1.6], ["#FFE066", 3.2], ["#7BD88F", 4.8], ["#6FB8FF", 6.4], ["#A98BFF", 8]].map(([c, d]) => `<path d="M${-4 + d} 52 Q22 ${f(4 + d)} ${48 - d} 30" stroke="${c}" stroke-width="1.7" fill="none" opacity=".5"/>`).join("")
      + `<g transform="translate(5 0)">`
      // Klettur og foss vinstra megin
      + `<path d="M-5 14 Q6 10 22 14 L26 80 H-5Z" fill="#4E7F52"/><path d="M-5 14 Q6 10 22 14 L22.6 20 Q8 16 -5 20Z" fill="#79B86A"/><path d="M18 14 L22 14 L26 80 L20 80Z" fill="#3D6842"/>`
      + `<linearGradient id="${id}wf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2FBFF"/><stop offset="1" stop-color="#BDE6FB"/></linearGradient><path d="M4 16 Q10 15 16 16 L17 76 L3 76Z" fill="url(#${id}wf)"/>`
      + `<g stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".9">${[5.5, 8, 10.5, 13, 15.5].map((x, i) => `<path d="M${x} ${18 + i * 2} V${54 + (i % 2) * 10}"/>`).join("")}</g><g stroke="#9FD4F0" stroke-width=".5" opacity=".8">${[6.8, 9.2, 11.8, 14.3].map(x => `<path d="M${x} 20 V70"/>`).join("")}</g>`
      + `<g fill="#fff" opacity=".85"><ellipse cx="10" cy="76" rx="13" ry="5"/><circle cx="2" cy="73" r="3.4"/><circle cx="18" cy="72" r="3.2"/></g>`
      + `</g>`
      // Græn hlíð og kindur hægra megin
      + `<path d="M76 58 Q88 50 105 54 V105 H76Z" fill="#7CC46F"/><path d="M76 66 Q90 60 105 64 V105 H76Z" fill="#5FA85A"/>`
      + [[86, 60], [95, 62]].map(([x, y]) => `<g><ellipse cx="${x}" cy="${y}" rx="3" ry="2.1" fill="#fff"/><circle cx="${x - 2}" cy="${y - .6}" r="1.4" fill="#fff"/><ellipse cx="${x + 2.6}" cy="${y - .4}" rx="1.1" ry=".9" fill="#3A3238"/><path d="M${x - 1.4} ${y + 1.6} v1.4 M${x + 1.2} ${y + 1.6} v1.4" stroke="#3A3238" stroke-width=".6"/></g>`).join("");
    case "eldfjall": return sky(id, ["#3B2A4A", "#A0485A", "#FF8A5C", "#FFC58A"])
      + stars([[60, 5], [74, 8], [90, 4, .7], [48, 3]])
      + glow(id, "lv", 14, 28, 22, "#FF6A2A", .55)
      + `<g fill="#6B5664" opacity=".85"><circle cx="12" cy="14" r="6"/><circle cx="19" cy="8" r="6.6"/><circle cx="27" cy="12" r="5"/><circle cx="22" cy="17" r="5.2"/><circle cx="31" cy="6" r="4.4"/></g><g fill="#8C7484" opacity=".6"><circle cx="16" cy="11" r="3"/><circle cx="24" cy="6" r="2.6"/></g>`
      + `<path d="M-5 80 L4 42 Q10 30 16 32 Q22 30 28 40 L40 80Z" fill="#3E2F3B"/><path d="M16 32 Q22 30 28 40 L40 80 L22 80Z" fill="#2F2430"/>`
      + `<path d="M4 42 Q10 30 16 32 Q22 30 28 40 Q22 37 16 38 Q10 37 4 42Z" fill="#FF5A2A"/>`
      + `<path d="M14 38 Q12 48 8 58 Q6 66 9 76 Q11 66 13 58 Q16 48 17 40Z" fill="#FF7A2E"/><path d="M14.4 40 Q13 50 10.4 60 Q9 66 10 72" stroke="#FFD25A" stroke-width=".8" fill="none"/><path d="M20 38 Q23 50 22 60 Q24 52 22.4 39Z" fill="#FF8C3A"/>`
      + `<g fill="#FFB347">${[[13, 26, .9], [18, 24, .7], [9, 29, .6], [22, 28, .6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`
      + `<path d="M70 80 L84 46 Q88 42 92 46 L105 70 V80Z" fill="#5A4652"/><path d="M84 46 Q88 42 92 46 L90 49 L88 47 L86 50Z" fill="#EDE3E8" opacity=".9"/>`
      + `<path d="M-5 80 Q30 74 60 80 Q85 84 105 78 V105 H-5Z" fill="#2A2228"/><path d="M-5 84 Q20 80 40 86" stroke="#FF6A2A" stroke-width="1.4" fill="none" opacity=".8"/>`;
    // ----- Heimurinn
    case "paris": return sky(id, ["#AEDCFF", "#D8EEFF", "#FFE4EC"])
      + cloud(16, 10, 1.1) + cloud(52, 6, .7, .85) + birds([[36, 14, .8], [41, 12, .6]])
      + `<g transform="translate(64 6)"><ellipse cx="0" cy="0" rx="3.6" ry="4.2" fill="#FF7A8A"/><path d="M-3.6 0 Q0 -1 3.6 0 Q2 2.6 0 4.2 Q-2 2.6 -3.6 0Z" fill="#FFD24A"/><path d="M-1.6 4.2 L-.8 7 M1.6 4.2 L.8 7" stroke="#7A5A3A" stroke-width=".3"/><rect x="-1" y="7" width="2" height="1.4" fill="#9A6A3E"/></g>`
      // Járnturninn hægra megin, með pöllum og grindarkrossum
      + `<g transform="translate(88 0)"><g fill="none" stroke="#6E5A4E" stroke-linejoin="round"><path d="M0 4 L-2.2 26 L-6 48 L-12 76 M0 4 L2.2 26 L6 48 L12 76" stroke-width="1.5"/><path d="M-2.6 26 H2.6" stroke-width="1.6"/><path d="M-6.6 48 H6.6" stroke-width="1.8"/><path d="M-10 66 Q0 54 10 66" stroke-width="1.5"/></g><g stroke="#6E5A4E" stroke-width=".35" opacity=".85">${[8, 12, 16, 20, 24].map(y => `<path d="M${f(-y * .09)} ${y} L${f((y + 4) * .09)} ${y + 4} M${f(y * .09)} ${y} L${f(-(y + 4) * .09)} ${y + 4}"/>`).join("")}${[28, 33, 38, 43].map(y => { const w = 2.2 + (y - 26) * .17; return `<path d="M${f(-w)} ${y} L${f(w + .8)} ${y + 5} M${f(w)} ${y} L${f(-w - .8)} ${y + 5}"/>`; }).join("")}${[50, 56, 62].map(y => { const w = 6 + (y - 48) * .21; return `<path d="M${f(-w)} ${y} L${f(-w + 3)} ${y + 6} M${f(w)} ${y} L${f(w - 3)} ${y + 6}"/>`; }).join("")}</g><path d="M0 1 V4" stroke="#6E5A4E" stroke-width=".6"/><rect x="-1.2" y="24.6" width="2.4" height="1.2" fill="#6E5A4E"/></g>`
      // Þök með kvistgluggum og reykháfum vinstra megin
      + `<path d="M-5 60 H24 V100 H-5Z" fill="#E9DCC9"/><path d="M-5 60 L-2 52 H22 L24 60Z" fill="#6F8197"/><g fill="#E9DCC9">${[1, 8, 15].map(x => `<rect x="${x}" y="53.4" width="3.2" height="3.6" rx="1.4"/>`).join("")}</g><g fill="#3E4C5E">${[1.6, 8.6, 15.6].map(x => `<rect x="${x}" y="54.4" width="2" height="2.4" rx=".8"/>`).join("")}</g><rect x="4" y="48" width="2.4" height="5" fill="#B9806A"/><rect x="18" y="49" width="2.4" height="4" fill="#B9806A"/><g fill="#7A8CA3">${[0, 7, 14].map(x => `<rect x="${x}" y="64" width="3.4" height="5" rx=".4"/><rect x="${x}" y="73" width="3.4" height="5" rx=".4"/>`).join("")}</g><path d="M-5 70 H24" stroke="#C7B59E" stroke-width=".6"/>`
      + `<g fill="#7BC47F"><circle cx="78" cy="72" r="5"/><circle cx="74" cy="74" r="4"/></g><path d="M-5 80 H105 V105 H-5Z" fill="#E4D4BE"/>`;
    case "london": return sky(id, ["#9FC4E6", "#CFE2F2", "#F3E8DE"])
      + cloud(50, 8, 1, .9) + cloud(80, 14, .7, .8) + birds([[30, 10, .7], [35, 8, .6]])
      // Klukkuturn vinstra megin
      + `<g><path d="M6 80 V30 H20 V80Z" fill="#D8B87A"/><path d="M13 30 H20 V80 H13Z" fill="#C29E62"/><g stroke="#A8864E" stroke-width=".4">${[9, 13, 17].map(x => `<path d="M${x} 50 V80"/>`).join("")}${[56, 62, 68, 74].map(y => `<path d="M6 ${y} H20"/>`).join("")}</g><path d="M5 30 H21 V26 H5Z" fill="#B8955A"/><circle cx="13" cy="37" r="4.4" fill="#F6F1E4" stroke="#8A6A3A" stroke-width=".7"/><path d="M13 37 V34.4 M13 37 L15 38" stroke="#2B2B2B" stroke-width=".45" stroke-linecap="round"/><path d="M6 26 L13 8 L20 26Z" fill="#4E6B5E"/><path d="M13 8 L20 26 H13Z" fill="#3E584C"/><path d="M13 4 V8" stroke="#4E6B5E" stroke-width=".7"/><path d="M8.6 44 h8.8 v3 h-8.8Z" fill="#C29E62"/></g>`
      // Parísarhjól hægra megin
      + `<g transform="translate(88 40)"><circle r="15" fill="none" stroke="#E8EEF5" stroke-width="1.2"/><circle r="15" fill="none" stroke="#B8C6D6" stroke-width=".4"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, x = f(Math.cos(a) * 15), y = f(Math.sin(a) * 15); return `<path d="M0 0 L${x} ${y}" stroke="#D2DCE8" stroke-width=".35"/><ellipse cx="${x}" cy="${y}" rx="1.3" ry="1" fill="#F2F6FA" stroke="#9AAABD" stroke-width=".3"/>`; }).join("")}<circle r="1.4" fill="#9AAABD"/><path d="M0 0 L-6 40 M0 0 L6 40" stroke="#D2DCE8" stroke-width=".8"/></g>`
      + `<path d="M-5 80 H105 V105 H-5Z" fill="#6F8FA6"/>` + waves(84, "#E6F0F8", .5);
    case "rom": return sky(id, ["#8ECBFF", "#CBE8FF", "#FFEBD2"])
      + cloud(60, 8, .9) + cloud(22, 6, .6, .8) + birds([[42, 12, .7], [47, 10, .6]])
      // Hringleikahús vinstra megin: þrjár raðir af bogum, hluti hrunins
      + (() => {
          let s = `<path d="M-5 76 V30 Q6 24 26 28 V76Z" fill="#E7C79A"/><path d="M14 27 Q22 27 26 28 V76 H14Z" fill="#D7B482"/>`;
          for (const [y, h] of [[34, 8], [46, 9], [59, 10]]) for (let x = -3; x < 25; x += 4.4) s += `<path d="M${f(x)} ${y + h} V${y + 3} Q${f(x + 1.6)} ${y} ${f(x + 3.2)} ${y + 3} V${y + h}Z" fill="#9C7650" opacity=".85"/>`;
          s += `<g stroke="#C9A472" stroke-width=".6">${[32, 44, 57, 70].map(y => `<path d="M-5 ${y} H26"/>`).join("")}</g><path d="M18 27 L22 22 L26 24 V28Z" fill="#E7C79A"/>`;
          return s;
        })()
      + `<g fill="#3E7A4E">${[[84, 70, 4], [92, 72, 3.2]].map(([x, y, h]) => `<ellipse cx="${x}" cy="${y - h * 3}" rx="${h * .55}" ry="${h * 2.4}"/>`).join("")}</g><path d="M84 70 V76 M92 72 V76" stroke="#6B4A2E" stroke-width=".8"/>`
      + `<path d="M74 62 h20 v2 h-20Z M76 64 v12 M80 64 v12 M84 64 v12 M88 64 v12 M92 64 v12" stroke="#E1C59C" stroke-width="1.3" fill="#E1C59C"/>`
      + `<path d="M-5 76 H105 V105 H-5Z" fill="#E6D2B2"/>`;
    case "santorini": return sky(id, ["#5FB8FF", "#A8DAFF", "#E6F5FF"])
      + glow(id, "sn", 50, 4, 14, "#FFF6C8", .6) + cloud(84, 10, .7, .9) + birds([[66, 12, .7], [72, 9, .6]])
      + `<path d="M-5 56 H105 V105 H-5Z" fill="#1E7FC4"/><path d="M-5 56 H105 V58 H-5Z" fill="#3FA2DE"/>` + waves(64, "#fff", .45)
      // Hvít hús með bláum hvelfingum á klettum
      + `<path d="M-5 36 Q8 30 26 40 V105 H-5Z" fill="#C9A27E"/><path d="M76 42 Q90 34 105 38 V105 H76Z" fill="#C9A27E"/>`
      + (() => {
          const H = [[-3, 30, 8, 6], [5, 33, 7, 6], [12, 37, 8, 7], [0, 40, 9, 7], [10, 45, 8, 7], [-2, 50, 10, 6], [80, 36, 8, 7], [88, 33, 9, 7], [96, 36, 7, 6], [82, 44, 9, 7], [92, 42, 8, 7]];
          let s = H.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFFFFF"/><rect x="${f(x + w - 2)}" y="${y}" width="2" height="${h}" fill="#E3EAF2"/><rect x="${f(x + w * .3)}" y="${f(y + h * .45)}" width="${f(w * .22)}" height="${f(h * .4)}" rx=".5" fill="#2E7DC6"/>`).join("");
          s += `<path d="M6 33 A3.4 3.4 0 0 1 12.8 33Z" fill="#1F6FD1"/><rect x="9" y="27.6" width=".7" height="2.4" fill="#fff"/><path d="M8.6 28.4 h1.5" stroke="#fff" stroke-width=".5"/>`;
          s += `<path d="M88.6 33 A4 4 0 0 1 96.6 33Z" fill="#1F6FD1"/><rect x="92.3" y="26.6" width=".7" height="2.6" fill="#fff"/><path d="M91.9 27.4 h1.5" stroke="#fff" stroke-width=".5"/><path d="M20 37 A2.6 2.6 0 0 1 25.2 37Z" fill="#2E86E0"/>`;
          return s;
        })()
      + `<path d="M58 62 h10 l-1.6 2.2 h-6.8Z" fill="#fff"/><path d="M63 62 V54 L67.4 61Z" fill="#fff"/>`;
    case "fuji": return sky(id, ["#9ED6FF", "#D6EEFF", "#FFE9F0"])
      + glow(id, "fs", 86, 10, 12, "#FFD1D1", .7) + `<circle cx="86" cy="10" r="5" fill="#FF6B6B"/>`
      // Snævi þakið fjall fyrir aftan (toppurinn sést yfir höfðinu)
      + `<path d="M-5 60 L36 14 Q50 4 64 14 L105 60Z" fill="#7C90B8"/><path d="M50 7 L64 14 L105 60 L50 60Z" fill="#6A7EA6"/><path d="M36 14 Q50 4 64 14 L60 18 L56 15 L52 19 L48 15 L44 19 L40 16Z" fill="#fff"/>`
      + cloud(30, 30, .9, .85) + cloud(74, 34, .8, .85)
      // Kirsuberjatré vinstra megin
      + `<path d="M8 80 Q6 62 12 50 M10 58 Q18 52 22 46 M9 64 Q2 58 -2 56" stroke="#6B4A3E" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
      + `<g fill="#FFB7CF">${[[12, 46, 7], [4, 50, 6], [20, 42, 6], [-2, 54, 5], [16, 52, 5], [24, 48, 4.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g><g fill="#FF92B6">${[[14, 49, 3], [6, 53, 2.6], [21, 45, 2.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g><g fill="#FFD6E4">${[[30, 26], [40, 34], [28, 40], [36, 20], [34, 46]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".8" ry=".5" transform="rotate(30 ${x} ${y})"/>`).join("")}</g>`
      // Pagóða hægra megin
      + `<g transform="translate(90 0)">${[[44, 12], [52, 14], [60, 16], [68, 18]].map(([y, w]) => `<rect x="${f(-w * .32)}" y="${y - 6}" width="${f(w * .64)}" height="6" fill="#D9473A"/><path d="M${f(-w / 2 - 1)} ${y - 6} Q0 ${y - 9.4} ${f(w / 2 + 1)} ${y - 6} L${f(w / 2 - 1)} ${y - 4.6} H${f(-w / 2 + 1)}Z" fill="#3C3A48"/>`).join("")}<path d="M0 30 V38" stroke="#3C3A48" stroke-width=".8"/><rect x="-6.5" y="68" width="13" height="10" fill="#D9473A"/></g>`
      + `<path d="M-5 78 H105 V105 H-5Z" fill="#A9C98A"/>`;
    case "pyramidar": return sky(id, ["#FFC06A", "#FFDDA0", "#FFF2D4"])
      + glow(id, "ps", 80, 16, 20, "#FFF3B0", .8) + `<circle cx="80" cy="16" r="7" fill="#FFF6C4"/>` + birds([[46, 10, .7], [52, 12, .6]], "#7A5530")
      + `<path d="M-8 74 L14 28 L36 74Z" fill="#E8B866"/><path d="M14 28 L36 74 H24Z" fill="#C48D44"/><path d="M14 28 L17 34 L11 34Z" fill="#F6D9A0"/>`
      + `<g stroke="#B37E3B" stroke-width=".35" opacity=".55">${[38, 44, 50, 56, 62, 68].map(y => `<path d="M${f(14 - (y - 28) * .48)} ${y} H${f(14 + (y - 28) * .48)}"/>`).join("")}</g>`
      + `<path d="M66 74 L86 36 L106 74Z" fill="#EDC27A"/><path d="M86 36 L106 74 H96Z" fill="#CC9850"/><path d="M60 74 L70 58 L80 74Z" fill="#E2B064"/><path d="M70 58 L80 74 H75Z" fill="#BF8A44"/>`
      + `<g stroke="#B37E3B" stroke-width=".35" opacity=".5">${[44, 52, 60, 68].map(y => `<path d="M${f(86 - (y - 36) * .52)} ${y} H${f(86 + (y - 36) * .52)}"/>`).join("")}</g>`
      // Úlfaldi og pálmi
      + `<g fill="#9A6A3E" transform="translate(40 66) scale(.5)"><path d="M0 6 Q2 -2 6 2 Q8 -4 12 2 Q14 0 16 1 L18 -3 Q20 -5 21 -3 L19 3 Q18 6 16 6Z"/><path d="M2 6 V12 M5 6 V12 M12 6 V12 M15 6 V12" stroke="#9A6A3E" stroke-width="1.2"/></g>`
      + `<path d="M-5 74 Q25 68 50 75 Q75 82 105 72 V105 H-5Z" fill="#F2CD86"/><path d="M-5 84 Q30 78 60 86 Q85 90 105 84 V105 H-5Z" fill="#E6B868"/>`;
    case "safari": return sky(id, ["#FF8A5B", "#FFB36B", "#FFD98A", "#FFF0C2"])
      + `<circle cx="50" cy="44" r="18" fill="#FFE7A0" opacity=".9"/><circle cx="50" cy="44" r="12" fill="#FFF3C8"/>` + birds([[30, 14, .8], [36, 12, .7], [33, 18, .5]], "#5A2E2A")
      // Akasíutré vinstra megin
      + `<path d="M12 78 Q12 60 14 48 M14 56 Q8 50 4 46 M14 52 Q20 46 24 44" stroke="#4A2E2A" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-6 44 Q4 34 14 38 Q24 32 32 42 Q22 46 14 44 Q4 48 -6 44Z" fill="#4A3A2A"/><path d="M-6 44 Q4 40 14 42 Q24 38 32 42 Q22 46 14 44 Q4 48 -6 44Z" fill="#3A2C20"/>`
      // Gíraffi hægra megin
      + `<g transform="translate(80 4) scale(.9)"><path d="M-4 78 V62 M4 78 V62 M-2.6 78 V63 M2.6 78 V63" stroke="#C98A3E" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="0" cy="60" rx="6.4" ry="4" fill="#E6A94E"/><path d="M3 58 L7 34 L10 34 L7.6 59Z" fill="#E6A94E"/><path d="M6 36 Q8 30 12 31 Q14 32 13 34.4 L8 36Z" fill="#E6A94E"/><path d="M8 31 V28.6 M10 31 V28.4" stroke="#8A5A2A" stroke-width=".6" stroke-linecap="round"/><circle cx="11" cy="32.6" r=".5" fill="#2A1A14"/><g fill="#A86A2E">${[[-3, 59], [1, 61], [3.6, 58], [-1, 57.4], [6.8, 40], [6.2, 46], [5.4, 52], [8, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1"/>`).join("")}</g></g>`
      + `<path d="M-5 76 Q30 70 60 76 Q85 80 105 74 V105 H-5Z" fill="#D9A55A"/><g stroke="#B9843E" stroke-width=".5" opacity=".7">${[6, 18, 30, 70, 82, 96].map(x => `<path d="M${x} 78 l-1 -2.4 M${x + 1} 78 l0 -3 M${x + 2} 78 l1 -2.4"/>`).join("")}</g>`;
    case "strond": return sky(id, ["#6CC8FF", "#A6E0FF", "#E2F6FF"])
      + glow(id, "bs", 84, 14, 12, "#FFF1A0", .7) + `<circle cx="84" cy="14" r="6" fill="#FFE27A"/>` + cloud(44, 10, .9) + birds([[60, 16, .8], [66, 14, .6]])
      + `<path d="M-5 54 H105 V80 H-5Z" fill="#21A3D6"/><path d="M-5 54 H105 V57 H-5Z" fill="#4CC1EC"/><path d="M-5 64 H105 V80 H-5Z" fill="#33B5DE" opacity=".6"/>` + waves(60)
      + `<path d="M74 58 h9 l-1.4 2 h-6.2Z" fill="#fff"/><path d="M78.6 58 V50 L83 57Z" fill="#fff"/><path d="M78.2 58 V50.6 L75 57Z" fill="#FF7A6A"/>`
      + `<path d="M-5 74 Q30 68 60 74 Q85 78 105 72 V105 H-5Z" fill="#F7DFA6"/><path d="M-5 74 Q30 68 60 74 Q85 78 105 72" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/>`
      // Pálmatré með kókoshnetum
      + `<path d="M12 80 Q9 58 17 32" stroke="#9A6A3E" stroke-width="2.8" fill="none" stroke-linecap="round"/><g stroke="#7A4F2A" stroke-width=".5" opacity=".6">${[40, 48, 56, 64, 72].map(y => `<path d="M${f(11 + (80 - y) * .12)} ${y} h2.6"/>`).join("")}</g>`
      + `<g fill="#3FAF6A"><path d="M17 32 Q4 24 -4 34 Q8 28 17 34Z"/><path d="M17 32 Q12 18 2 18 Q12 23 16 34Z"/><path d="M17 32 Q24 18 34 20 Q24 24 18 34Z"/><path d="M17 32 Q32 28 38 38 Q28 31 18 34Z"/><path d="M17 32 Q14 40 8 46 Q16 38 18 34Z"/></g><g fill="#2E8F55"><path d="M17 32 Q6 27 -1 31 Q9 29 17 33Z"/><path d="M17 32 Q26 22 31 22 Q24 26 18 33Z"/></g><circle cx="16.4" cy="34.4" r="1.6" fill="#7A4F2A"/><circle cx="18.6" cy="35" r="1.5" fill="#6A4222"/>`
      // Sólhlíf hægra megin
      + `<path d="M92 82 V62" stroke="#fff" stroke-width=".8"/><path d="M80 64 Q92 52 104 64Z" fill="#FF6B6B"/><path d="M84 63 Q86 58 88 56 Q90 58 92 63 M96 63 Q98 58 100 57" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M80 64 Q92 52 104 64" stroke="#E04A4A" stroke-width=".5" fill="none"/>`;
    case "borg": return sky(id, ["#3E3A78", "#8A5A9E", "#FF9FB2", "#FFC79B"])
      + stars([[8, 6], [20, 3], [34, 8], [62, 4], [76, 7], [90, 3, .7]]) + `<circle cx="82" cy="14" r="3.6" fill="#FFF6D8"/><circle cx="83.6" cy="13" r="3" fill="#5A4A8A"/>`
      + glow(id, "cg", 50, 60, 30, "#FFD6A8", .5)
      + (() => {
          const B = [[-4, 40, 9, "#4E4378"], [5, 24, 8, "#5D5290", "spire"], [13, 46, 7, "#463C6E"], [19, 34, 7, "#5D5290", "tank"], [74, 36, 8, "#5D5290", "tank"], [82, 20, 8, "#4E4378", "spire"], [90, 42, 8, "#5D5290"], [97, 30, 8, "#463C6E"]];
          let s = "";
          for (const [x, y, w, c, top] of B) {
            s += `<rect x="${x}" y="${y}" width="${w}" height="${100 - y}" fill="${c}"/><rect x="${f(x + w - 1.6)}" y="${y}" width="1.6" height="${100 - y}" fill="#000" opacity=".12"/>`;
            if (top === "spire") s += `<path d="M${f(x + w * .2)} ${y} L${f(x + w / 2)} ${y - 8} L${f(x + w * .8)} ${y}Z" fill="${c}"/><path d="M${f(x + w / 2)} ${y - 8} V${y - 12}" stroke="${c}" stroke-width=".6"/><circle cx="${f(x + w / 2)}" cy="${y - 12}" r=".6" fill="#FF6B6B"/>`;
            if (top === "tank") s += `<rect x="${f(x + w * .3)}" y="${y - 4}" width="${f(w * .4)}" height="3" rx=".6" fill="#7A5A4A"/><path d="M${f(x + w * .25)} ${y - 4} L${f(x + w / 2)} ${y - 6} L${f(x + w * .75)} ${y - 4}Z" fill="#6A4A3A"/>`;
            for (let yy = y + 2.6; yy < 96; yy += 4) for (let xx = x + 1.2; xx < x + w - 2; xx += 2.6) if (((xx * 13 + yy * 7) | 0) % 4) s += `<rect x="${f(xx)}" y="${f(yy)}" width="1.3" height="1.7" fill="#FFE39A" opacity="${((xx * 3 + yy) | 0) % 3 ? .9 : .45}"/>`;
          }
          return s;
        })();
  }
  return "";
}
