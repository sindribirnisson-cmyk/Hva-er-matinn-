// Flatur teiknistíll (einkenni 2026): heilir litir og dökk blekútlína, eins og límmiði.
// Fígúrur, lukkukarakterar og gæludýr eru teiknuð með sömu SVG-teikningunum og áður,
// en litbrigðin eru gerð að einum lit og „leir“-birtan verður að útlínu.
// Þrívíddin er enn til og hægt að kveikja á henni í Stillingum.
export const INK = "#10231B";
const pref = () => { try { return localStorage.getItem("km-fig3d") === "1"; } catch (e) { return false; } };
export const want3d = () => pref();
// Útlit teiknuðu fígúranna: "soft" = millistig (mjúk birta + blekútlína, sjálfgefið), "flat" = alveg flatt (?figstyle=flat)
export const STYLE = (() => { try { return new URLSearchParams(location.search).get("figstyle") || "soft"; } catch (e) { return "soft"; } })();

// Útlína í stað birtu. Þykktin fer eftir stærð hlutarins (blur var notað fyrir birtuna).
// Millistig: mjúk birta (eins og í þrívíddinni) inni í hlutnum og blekútlína utan um
export function softF(fid, blur, depth = 4, spec = .5) {
  const r = blur >= 4 ? 1.5 : blur >= 2.5 ? 1.3 : blur >= 1.5 ? 1 : 0;
  const b = Math.max(1.2, blur * .9), dp = Math.min(depth, 5) * .8;
  return `<filter id="${fid}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="${b}" result="b"/>
    <feDiffuseLighting in="b" surfaceScale="${dp}" diffuseConstant="1.18" lighting-color="#fff" result="d0"><feDistantLight azimuth="235" elevation="64"/></feDiffuseLighting><feGaussianBlur in="d0" stdDeviation="${b * .3}" result="d"/>
    <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1" result="sh"/>
    <feSpecularLighting in="b" surfaceScale="${dp}" specularConstant="${spec * .8}" specularExponent="26" lighting-color="#fff" result="s0"><feDistantLight azimuth="235" elevation="54"/></feSpecularLighting><feGaussianBlur in="s0" stdDeviation="${b * .3}" result="s"/>
    <feComposite in="sh" in2="s" operator="arithmetic" k2="1" k3=".3" result="lit"/>
    <feComposite in="lit" in2="SourceAlpha" operator="in" result="body"/>
    ${r ? `<feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="dl"/><feFlood flood-color="${INK}"/><feComposite in2="dl" operator="in" result="o"/>
    <feMerge><feMergeNode in="o"/><feMergeNode in="body"/></feMerge>` : ""}
  </filter>`;
}
export function outlineF(fid, blur) {
  const r = blur >= 4 ? 1.7 : blur >= 2.5 ? 1.5 : blur >= 1.5 ? 1.1 : 0;
  if (!r) return `<filter id="${fid}"><feMerge><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  return `<filter id="${fid}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/>
    <feFlood flood-color="${INK}"/><feComposite in2="d" operator="in" result="o"/>
    <feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`;
}

// Litbrigðum er breytt í teiknimyndaskyggingu („cel“): ljós flötur, harður skuggi á annarri hliðinni
// og lítill glampi. Engin mýkt, en dýpt eins og í vandaðri myndskreytingu.
const hex = c => /^#[0-9a-f]{6}$/i.test(c);
function tone(c, f) {
  if (!hex(c)) return c;
  const n = parseInt(c.slice(1), 16), v = [n >> 16, (n >> 8) & 255, n & 255].map(x => Math.max(0, Math.min(255, Math.round(f > 1 ? x + (255 - x) * (f - 1) : x * f))));
  return "#" + v.map(x => x.toString(16).padStart(2, "0")).join("");
}
export function flatSVG(s, opt = {}) {
  if (STYLE === "soft") return s;
  s = s.replace(/<(radialGradient|linearGradient)\b([^>]*)>([\s\S]*?)<\/\1>/g, (m, tag, attrs, body) => {
    const stops = [...body.matchAll(/<stop\b[^>]*>/g)].map(x => x[0]);
    if (!stops.length) return m;
    const off = t => { const v = /offset="([^"]+)"/.exec(t); return v ? parseFloat(v[1]) * (v[1].endsWith("%") ? .01 : 1) : 0; };
    const pick = stops.reduce((b, t) => Math.abs(off(t) - .5) < Math.abs(off(b) - .5) ? t : b, stops[0]);
    const col = (/stop-color="([^"]+)"/.exec(pick) || [])[1] || "#fff";
    const op = (/stop-opacity="([^"]+)"/.exec(pick) || [])[1];
    const o = op != null ? ` stop-opacity="${op}"` : "";
    // Gegnsæ lög (ljós ofan, skuggi neðan): bara harði skugginn neðst helst
    if (op != null && parseFloat(op) < 1) {
      const last = stops[stops.length - 1], lc = (/stop-color="([^"]+)"/.exec(last) || [])[1] || "#000", lo = (/stop-opacity="([^"]+)"/.exec(last) || [])[1] || "0";
      if (parseFloat(lo) > 0 && stops.length > 2) return `<${tag}${attrs}><stop offset="0" stop-color="${lc}" stop-opacity="0"/><stop offset=".64" stop-color="${lc}" stop-opacity="0"/><stop offset=".64" stop-color="${lc}" stop-opacity="${lo}"/><stop offset="1" stop-color="${lc}" stop-opacity="${lo}"/></${tag}>`;
      return `<${tag}${attrs}><stop offset="0" stop-color="${col}"${o}/></${tag}>`;
    }
    if (!hex(col) || stops.length < 2) return `<${tag}${attrs}><stop offset="0" stop-color="${col}"${o}/></${tag}>`;
    const hi = tone(col, 1.22), sh = tone(col, opt.hi === false ? 0.9 : 0.84);
    const st = (a, c) => `<stop offset="${a}" stop-color="${c}"${o}/>`;
    // Geislalitbrigði: glampi efst til vinstri, skuggi á ytri brún. Línuleg: skuggi neðst.
    const bands = tag === "radialGradient"
      ? (opt.hi === false ? st(0, col) : st(0, hi) + st(.16, hi) + st(.16, col)) + st(.72, col) + st(.72, sh) + st(1, sh)
      : st(0, col) + st(.62, col) + st(.62, sh) + st(1, sh);
    return `<${tag}${attrs}>${bands}</${tag}>`;
  });
  // Mjúkir skuggar verða að hreinum flötum skuggum
  s = s.replace(/<feGaussianBlur\b[^>]*\/>/g, "");
  return s;
}
