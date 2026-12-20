// Flatur teiknistíll (einkenni 2026): heilir litir og dökk blekútlína, eins og límmiði.
// Fígúrur, lukkukarakterar og gæludýr eru teiknuð með sömu SVG-teikningunum og áður,
// en litbrigðin eru gerð að einum lit og „leir“-birtan verður að útlínu.
// Þrívíddin er enn til og hægt að kveikja á henni í Stillingum.
export const INK = "#10231B";
const pref = () => { try { return localStorage.getItem("km-fig3d") === "1"; } catch (e) { return false; } };
export const want3d = () => pref();

// Útlína í stað birtu. Þykktin fer eftir stærð hlutarins (blur var notað fyrir birtuna).
export function outlineF(fid, blur) {
  const r = blur >= 4 ? 1.7 : blur >= 2.5 ? 1.5 : blur >= 1.5 ? 1.1 : 0;
  if (!r) return `<filter id="${fid}"><feMerge><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  return `<filter id="${fid}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/>
    <feFlood flood-color="${INK}"/><feComposite in2="d" operator="in" result="o"/>
    <feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`;
}

// Gerir öll litbrigði að einum lit (miðjulitnum) og tekur mýktina úr skuggum.
export function flatSVG(s) {
  s = s.replace(/<(radialGradient|linearGradient)\b([^>]*)>([\s\S]*?)<\/\1>/g, (m, tag, attrs, body) => {
    const stops = [...body.matchAll(/<stop\b[^>]*>/g)].map(x => x[0]);
    if (!stops.length) return m;
    const off = t => { const v = /offset="([^"]+)"/.exec(t); return v ? parseFloat(v[1]) * (v[1].endsWith("%") ? .01 : 1) : 0; };
    // Ljósi bletturinn (gljái) á að hverfa; annars miðjuliturinn
    let pick = stops.reduce((b, t) => Math.abs(off(t) - .5) < Math.abs(off(b) - .5) ? t : b, stops[0]);
    const col = (/stop-color="([^"]+)"/.exec(pick) || [])[1] || "#fff";
    const op = (/stop-opacity="([^"]+)"/.exec(pick) || [])[1];
    const stop = `<stop offset="0" stop-color="${col}"${op != null ? ` stop-opacity="${op}"` : ""}/>`;
    return `<${tag}${attrs}>${stop}</${tag}>`;
  });
  // Mjúkir skuggar verða að hreinum flötum skuggum
  s = s.replace(/<feGaussianBlur\b[^>]*\/>/g, "");
  return s;
}
