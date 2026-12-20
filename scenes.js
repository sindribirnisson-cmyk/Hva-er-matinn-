// Bakgrunnar frá fallegum og frægum stöðum, teiknaðir í sama mjúka stíl og fígúrurnar.
// Allt er teiknað á 100×100 reit. Fígúran hylur miðjuna og neðri hlutann, svo það helsta
// í hverri mynd er efst og til hliðanna.
export const SCENE_LABEL = {
  aurora: "Norðurljós", reykjavik: "Reykjavík", foss: "Foss", eldfjall: "Eldfjall",
  paris: "París", pyramidar: "Pýramídar", strond: "Strönd", borg: "Stórborg"
};
export const SCENES = Object.keys(SCENE_LABEL);

const sky = (id, a, b, c) => `<linearGradient id="${id}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient><rect width="100" height="100" fill="url(#${id}sk)"/>`;
const cloud = (x, y, s = 1, o = .9) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><ellipse cx="0" cy="0" rx="7" ry="3.6"/><ellipse cx="-4.5" cy="1" rx="4.4" ry="2.8"/><ellipse cx="5" cy="1.2" rx="4.6" ry="2.6"/><ellipse cx="1" cy="-2.2" rx="4" ry="3"/></g>`;
const starsAt = pts => `<g fill="#fff">${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r || .55}" opacity="${r ? .95 : .7}"/>`).join("")}</g>`;
// Lítið hús með þaki og gluggum (Reykjavík)
const house = (x, y, w, h, wall, roof) => `<path d="M${x} ${y} h${w} v${h} h${-w}Z" fill="${wall}"/><path d="M${x - .8} ${y + .4} L${x + w / 2} ${y - w * .45} L${x + w + .8} ${y + .4}Z" fill="${roof}"/><g fill="#FFF3C4" opacity=".9"><rect x="${x + w * .2}" y="${y + h * .25}" width="${w * .22}" height="${w * .22}" rx=".3"/><rect x="${x + w * .58}" y="${y + h * .25}" width="${w * .22}" height="${w * .22}" rx=".3"/></g>`;

export function sceneSVG(k, id) {
  switch (k) {
    case "aurora": return sky(id, "#0B1733", "#16335A", "#2B5C7E")
      + starsAt([[8, 8, .8], [20, 14], [33, 6], [46, 11, .7], [62, 5], [74, 13], [88, 7, .8], [93, 22], [6, 26], [55, 18]])
      + `<linearGradient id="${id}au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CFFC8" stop-opacity="0"/><stop offset=".55" stop-color="#5BF0A9" stop-opacity=".75"/><stop offset="1" stop-color="#3FD39A" stop-opacity="0"/></linearGradient>`
      + `<linearGradient id="${id}av" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C49BFF" stop-opacity="0"/><stop offset=".6" stop-color="#A77CFF" stop-opacity=".55"/><stop offset="1" stop-color="#A77CFF" stop-opacity="0"/></linearGradient>`
      + `<path d="M-5 30 Q15 8 35 24 Q55 40 75 16 Q90 0 105 14 L105 34 Q90 20 75 34 Q55 56 35 40 Q15 26 -5 46Z" fill="url(#${id}au)"/>`
      + `<path d="M-5 20 Q20 4 40 16 Q60 28 80 10 L80 18 Q60 36 40 24 Q20 12 -5 28Z" fill="url(#${id}av)"/>`
      + `<path d="M-5 76 L12 58 L20 64 L32 50 L46 66 L58 56 L72 68 L84 54 L105 72 L105 105 L-5 105Z" fill="#DDE9F3"/>`
      + `<path d="M32 50 L36 60 L30 58 Z M84 54 L88 63 L82 61Z M12 58 L15 64 L10 63Z" fill="#fff"/>`
      + `<path d="M-5 84 Q25 76 50 82 Q75 88 105 80 L105 105 L-5 105Z" fill="#B7CCE0"/>`;
    case "reykjavik": return sky(id, "#9FD3FF", "#CFE9FF", "#FFE3C9")
      + cloud(16, 14, 1) + cloud(80, 9, .8)
      + `<path d="M-5 62 Q15 44 32 50 Q50 40 68 48 Q86 42 105 56 L105 70 L-5 70Z" fill="#8FB3C9"/>`
      // Kirkjuturn með stölluðum vængjum, teiknaður einfaldur
      + `<g fill="#EEF0F3" stroke="#B9C1CB" stroke-width=".5"><path d="M7 72 V48 H9.5 V40 H12 V30 L13.6 14 L15.2 30 V40 H17.7 V48 H20.2 V72Z"/></g><path d="M13.6 14 L15.2 30 H13.6Z" fill="#D5DAE1"/><rect x="12.6" y="33" width="2" height="2.6" rx=".8" fill="#8C97A6"/>`
      + house(74, 60, 8, 12, "#F25C54", "#3F4A5A") + house(84, 62, 7, 10, "#FFD24A", "#2F7D73") + house(91.5, 59, 8, 13, "#7FC8F8", "#B23A48")
      + `<path d="M-5 72 H105 V105 H-5Z" fill="#5F8BA8"/><path d="M-5 74 H105" stroke="#fff" stroke-opacity=".4" stroke-width=".8"/>`;
    case "foss": return sky(id, "#8ED4FF", "#D9F2FF")
      + `<path d="M24 34 Q40 6 50 4 Q60 6 76 34" stroke="#FF8A8A" stroke-width="2" fill="none" opacity=".55"/><path d="M26.5 34 Q41 9 50 7 Q59 9 73.5 34" stroke="#FFD24A" stroke-width="2" fill="none" opacity=".55"/><path d="M29 34 Q42 12 50 10 Q58 12 71 34" stroke="#7BD88F" stroke-width="2" fill="none" opacity=".55"/><path d="M31.5 34 Q43 15 50 13 Q57 15 68.5 34" stroke="#7CB8FF" stroke-width="2" fill="none" opacity=".55"/>`
      + `<path d="M-5 22 Q10 18 26 24 L30 105 L-5 105Z" fill="#4E9A5A"/><path d="M105 20 Q90 16 74 24 L70 105 L105 105Z" fill="#4E9A5A"/>`
      + `<path d="M-5 22 Q10 18 26 24 L27 30 Q12 24 -5 28Z M105 20 Q90 16 74 24 L73 30 Q88 24 105 26Z" fill="#7CC46F"/>`
      + `<linearGradient id="${id}wf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9F7FF"/><stop offset="1" stop-color="#B8E2FA"/></linearGradient><path d="M26 24 Q50 21 74 24 L72 105 L28 105Z" fill="url(#${id}wf)"/>`
      + `<g stroke="#fff" stroke-width="1" opacity=".8" stroke-linecap="round">${[32, 38, 44, 56, 62, 68].map(x => `<path d="M${x} 28 V${60 + (x % 7) * 4}"/>`).join("")}</g>`
      + `<g fill="#fff" opacity=".75"><ellipse cx="20" cy="90" rx="16" ry="7"/><ellipse cx="80" cy="90" rx="16" ry="7"/></g>`;
    case "eldfjall": return sky(id, "#FF9E7A", "#FFC9A0", "#FFE7C2")
      + `<g fill="#9A8F99" opacity=".75"><circle cx="22" cy="18" r="6"/><circle cx="29" cy="12" r="7"/><circle cx="36" cy="16" r="5"/><circle cx="31" cy="21" r="5.5"/></g>`
      + `<path d="M-5 80 L8 44 Q14 34 20 36 Q26 34 32 44 L50 90 L-5 90Z" fill="#4A3B45"/>`
      + `<path d="M8 44 Q14 34 20 36 Q26 34 32 44 Q24 40 20 42 Q15 40 8 44Z" fill="#FF6A3D"/><path d="M19 42 Q17 52 12 60 Q16 54 21 47 Q24 56 22 66 Q27 56 24 44Z" fill="#FF8A3D"/>`
      + `<path d="M60 90 L80 52 Q86 46 92 52 L105 70 L105 90Z" fill="#6C5A66"/><path d="M80 52 Q86 46 92 52 L88 55 L85 52 L82 56Z" fill="#fff" opacity=".85"/>`
      + `<path d="M-5 86 Q30 80 60 86 Q85 90 105 84 L105 105 L-5 105Z" fill="#3A3238"/>`;
    case "paris": return sky(id, "#BFE3FF", "#FFE2EC")
      + cloud(20, 16, 1.1) + cloud(56, 8, .7, .8)
      // Turn úr járngrind, teiknaður einfaldur
      + `<g fill="none" stroke="#7A6A5F" stroke-linejoin="round"><path d="M86 6 L83.5 30 L79 52 L73 76 M86 6 L88.5 30 L93 52 L99 76" stroke-width="1.6"/><path d="M83.5 30 H88.5 M81 42 H91 M78.5 54 H93.5" stroke-width="1.4"/><path d="M75 74 Q86 60 97 74" stroke-width="1.6"/><path d="M84 32 L88 40 M88 32 L84 40 M81.6 44 L90.4 52 M90.4 44 L81.6 52" stroke-width=".5" opacity=".7"/></g><path d="M86 3 V7" stroke="#7A6A5F" stroke-width="1"/>`
      + `<g fill="#7BC47F"><circle cx="6" cy="72" r="7"/><circle cx="14" cy="70" r="6"/><circle cx="70" cy="78" r="5"/></g>`
      + `<path d="M-5 78 H105 V105 H-5Z" fill="#E9D9C4"/>`;
    case "pyramidar": return sky(id, "#FFD28A", "#FFE9B8", "#FFF4D6")
      + `<circle cx="78" cy="18" r="9" fill="#FFF3B0"/><circle cx="78" cy="18" r="13" fill="#FFF3B0" opacity=".35"/>`
      + `<path d="M-6 76 L16 36 L38 76Z" fill="#E2AE5E"/><path d="M16 36 L38 76 L26 76Z" fill="#C48D44"/>`
      + `<path d="M64 76 L84 42 L104 76Z" fill="#E7B76A"/><path d="M84 42 L104 76 L93 76Z" fill="#C9944C"/>`
      + `<g stroke="#B37E3B" stroke-width=".4" opacity=".6">${[46, 54, 62, 70].map(y => `<path d="M${16 - (y - 36) * .55} ${y} H${16 + (y - 36) * .55}"/>`).join("")}${[50, 58, 66].map(y => `<path d="M${84 - (y - 42) * .59} ${y} H${84 + (y - 42) * .59}"/>`).join("")}</g>`
      + `<path d="M-5 74 Q25 68 50 76 Q75 82 105 72 L105 105 L-5 105Z" fill="#F2CD86"/><path d="M-5 86 Q30 80 60 88 Q85 92 105 86 L105 105 L-5 105Z" fill="#E8BC6E"/>`;
    case "strond": return sky(id, "#7FD0FF", "#C9EEFF")
      + `<circle cx="82" cy="16" r="7" fill="#FFE27A"/>` + cloud(46, 12, .8)
      + `<path d="M-5 58 H105 V80 H-5Z" fill="#2FA4D9"/><path d="M-5 58 H105 V62 H-5Z" fill="#5CC2EC"/><g stroke="#fff" stroke-width=".7" opacity=".7" stroke-linecap="round"><path d="M60 66 h8 M74 71 h6 M8 68 h7 M20 74 h5"/></g>`
      + `<path d="M-5 76 Q30 70 60 76 Q85 80 105 74 L105 105 L-5 105Z" fill="#F7DFA6"/>`
      // Pálmatré
      + `<path d="M12 80 Q10 56 17 34" stroke="#9A6A3E" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
      + `<g fill="#3FAF6A"><path d="M17 34 Q6 28 -2 36 Q8 31 17 36Z"/><path d="M17 34 Q12 22 3 22 Q12 26 16 36Z"/><path d="M17 34 Q24 22 33 24 Q24 27 18 36Z"/><path d="M17 34 Q30 30 36 38 Q28 33 18 36Z"/></g><circle cx="17.5" cy="36" r="1.6" fill="#7A4F2A"/>`;
    case "borg": return sky(id, "#FF9FB2", "#FFC49B", "#FFE3B0")
      + `<circle cx="50" cy="36" r="12" fill="#FFF1C7" opacity=".9"/>`
      + (() => {
          const B = [[-2, 46, 10, "#5B4A78"], [8, 34, 9, "#6B5A8E"], [17, 52, 8, "#4E4170"], [25, 40, 6, "#6B5A8E"], [70, 42, 8, "#5B4A78"], [78, 26, 7, "#4E4170"], [85, 48, 9, "#6B5A8E"], [94, 36, 8, "#5B4A78"]];
          let s = "";
          for (const [x, y, w, c] of B) {
            s += `<rect x="${x}" y="${y}" width="${w}" height="${100 - y}" fill="${c}"/>`;
            for (let yy = y + 3; yy < 96; yy += 4.5) for (let xx = x + 1.5; xx < x + w - 1.5; xx += 3) if (((xx * 7 + yy * 3) | 0) % 5) s += `<rect x="${xx.toFixed(1)}" y="${yy.toFixed(1)}" width="1.4" height="1.8" fill="#FFE39A" opacity=".85"/>`;
          }
          return s;
        })()
      + `<path d="M81.5 26 V18 M81.5 18 L80 22 H83Z" stroke="#4E4170" stroke-width="1" fill="#4E4170"/>`;
  }
  return "";
}
