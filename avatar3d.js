// Fígúrur í þrívídd: hver valkostur (hár, augu, föt, hattar...) er mótaður úr mjúkum formum.
import { E, S, C, RC, B, T, ARC, U, SUB, AND, MAT, col, rot } from "./av3d.js";
import { AV, fixAvatar } from "./avatar.js";

const f = v => { const s = (Math.round(v * 10000) / 10000).toFixed(4); return v < 0 ? `(${s})` : s; };
const v3 = a => `vec3(${f(a[0])},${f(a[1])},${f(a[2])})`;
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))));
  return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
}
function mixC(a, b, t) {
  const p = h => [0, 2, 4].map(i => parseInt(h.slice(1 + i, 3 + i), 16));
  const A = p(a), B2 = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B2[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

// ---- Höfuðið (sama form í JS svo hægt sé að setja augu, nef og munn beint á yfirborðið)
const HC = [0, .47, 0], HR = [.42, .43, .40], JC = [0, .2, .04], JR = [.345, .31, .3];
const sdE = (p, c, r) => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2]; const k0 = Math.hypot(x, y, z), k1 = Math.hypot(x / r[0], y / r[1], z / r[2]); return k0 * (k0 - 1) / Math.max(k1, 1e-6); };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const head = p => smin(sdE(p, HC, HR), sdE(p, JC, JR), .16);
function fz(x, y) { let z = .8; for (let i = 0; i < 80; i++) { const d = head([x, y, z]); if (Math.abs(d) < 1e-5) break; z -= d * .9; } return z; }
// Punktur á andlitinu + snúningur svo hluturinn liggi að yfirborðinu
function on(x, y, out = 0) {
  const z = fz(x, y), e = 1e-3;
  const n = [head([x + e, y, z]) - head([x - e, y, z]), head([x, y + e, z]) - head([x, y - e, z]), head([x, y, z + e]) - head([x, y, z - e])];
  const l = Math.hypot(...n); n[0] /= l; n[1] /= l; n[2] /= l;
  const yaw = Math.atan2(n[0], n[2]) * 180 / Math.PI, pitch = -Math.asin(n[1]) * 180 / Math.PI;
  return { p: [x + n[0] * out, y + n[1] * out, z + n[2] * out], M: rot(pitch, yaw, 0), n };
}
// Hlutur á andliti, speglaður (x>0) -> notar q
const mirror = x => Math.abs(x);

// 2D form pressuð út í þrívídd (stjörnur, hjörtu)
const EXT = (d2, z, h, r) => `(length(max(vec2(${d2},abs(${z})-${f(h)}),0.))+min(max(${d2},abs(${z})-${f(h)}),0.)-${f(r)})`;
const STAR = (P, r) => `sdStar(${P},${f(r)})`;
const HEART = (P, s) => `sdHeart(${P},${f(s)})`;

export function avatarObjs(a0, opts = {}) {
  const a = fixAvatar(a0);
  const O = [];
  let T0 = null;
  const add = (d, c, m = MAT.clay, k = .006, b) => O.push({ d, c, m, k, b, t: T0 });
  const skinH = AV.skin[a.skin] || AV.skin[0];
  const skinC = col(skinH), blushC = col(mixC(skinH, "#FF6F86", .5)), lowC = col(mixC(skinH, "#C97F8E", .35));
  const hcH = AV.hairColor[a.hairColor] || AV.hairColor[0], hc = col(hcH), hcD = col(shade(hcH, .7)), hcL = col(shade(hcH, 1.25));
  const irisH = AV.eyeColor[a.eyeColor] || AV.eyeColor[0];
  const shH = AV.shirt[a.shirt] || AV.shirt[0], sh = col(shH), shL = col(shade(shH, 1.22)), shD = col(shade(shH, .8));
  const dark = col("#221A20");
  const happy = opts.mood === "happy";
  const eyesK = happy && !["stars", "hearts"].includes(a.eyes) ? "happy" : a.eyes;
  const mouthK = happy && !["tongue", "gap", "braces", "teeth"].includes(a.mouth) ? "grin" : a.mouth;
  const hatK = opts.crown ? "crown" : a.hat;

  // ---------- Húð: höfuð, háls og bringa, með roða í kinnum, eyrum og undir höku
  let paint = `mix(mix(${skinC},${col(mixC(skinH, "#FF9E9E", .18))},smoothstep(.55,.9,p.y)),${lowC},smoothstep(.1,-.2,p.y)*.6)`;
  const spot = (x, y, r, s = 1) => `${f(s)}*smoothstep(${f(r)},0.,length(q.xy-vec2(${f(x)},${f(y)})))`;
  if (a.cheeks === "blush" || a.cheeks === "both") paint = `mix(${paint},${blushC},${spot(.24, .23, .1, .55)})`;
  if (a.cheeks === "freckles" || a.cheeks === "both") {
    const fr = [[.18, .27], [.22, .24], [.26, .27], [.2, .21], [.25, .21]].map(([x, y]) => `smoothstep(.012,.006,length(q.xy-vec2(${f(x)},${f(y)})))`).join("+");
    paint = `mix(${paint},${col(mixC(skinH, "#8A4B2E", .45))},clamp(${fr},0.,1.)*step(.2,p.z))`;
  }
  if (a.beard === "stubble") paint = `mix(${paint},${col(mixC(skinH, hcH, .45))},smoothstep(.13,.06,p.y)*step(.15,p.z)*(.55+.45*vnoise(p*140.))*.8)`;
  if (a.extra === "paint") paint = `mix(${paint},${col("#FF6B9A")},step(abs(q.y-.24+(q.x-.22)*.3),.012)*step(abs(q.x-.23),.06)*step(.15,p.z))`;
  add(U(.12, E(HC, HR), E(JC, JR), C([0, .12, -.03], [0, -.6, -.03], .13), E([0, -.31, .04], [.11, .2, .12])), paint, MAT.skin, .006);
  // eyru (holur að innan, bleikari)
  add(SUB(.03, E([.415, .33, -.03], [.065, .1, .06], "q"), E([.45, .33, 0], [.035, .065, .05], "q")), `mix(${skinC},${col(mixC(skinH, "#F28B8B", .45))},smoothstep(.4,.47,q.x)*.8)`, MAT.skin, .04);

  // ---------- Augu
  const ey = .36, ex = .175;
  const irisPaint = (cx, cy) => `mix(${col(shade(irisH, .35))},${col(shade(irisH, 1.15))},smoothstep(.0,.05,${f(cy)}-p.y)*.85)`;
  const eyeOval = (x, s = 1) => {
    const o = on(x, ey, .006 * s);
    add(E(o.p, [.046 * s, .062 * s, .026], "q", o.M), irisPaint(x, ey - .01), MAT.eye, .004);
    const h = on(x - .016 * s, ey + .025 * s, .026 * s);
    add(S(h.p, .014 * s, "q"), col("#FFFFFF"), MAT.gloss, .002);
  };
  const eyeArc = (x) => { const o = on(x, ey - .025, .012); add(ARC(o.p, .045, .014, 62, "q", `mat3(1,0,0,0,-1,0,0,0,1)*${o.M}`), dark, MAT.gloss, .006); };
  const eyesBy = {
    big: () => eyeOval(ex),
    dots: () => { const o = on(ex, ey, .004); add(E(o.p, [.03, .034, .022], "q", o.M), dark, MAT.eye, .004); const h = on(ex - .008, ey + .012, .016); add(S(h.p, .007, "q"), col("#FFFFFF"), MAT.gloss, .002); },
    lashes: () => { eyeOval(ex); [[.03, .03, 30], [.04, .016, 55]].forEach(([dx, dy, an]) => { const o = on(ex + dx, ey + dy, .004); add(C([o.p[0], o.p[1], o.p[2]], [o.p[0] + .028 * Math.cos(an * Math.PI / 180), o.p[1] + .028 * Math.sin(an * Math.PI / 180), o.p[2] - .006], .0065, "q"), dark, MAT.gloss, .004); }); },
    sparkle: () => { eyeOval(ex, 1.12); const h = on(ex + .006, ey + .046, .03); add(S(h.p, .007, "q"), col("#FFFFFF"), MAT.gloss, .002); },
    happy: () => eyeArc(ex, false),
    wink: () => {
      const o = on(-ex, ey, .006); add(E(o.p, [.046, .062, .026], "p", o.M), irisPaint(-ex, ey - .01), MAT.eye, .004);
      const h = on(-ex - .016, ey + .025, .026); add(S(h.p, .014, "p"), col("#FFFFFF"), MAT.gloss, .002);
      const r = on(ex, ey - .025, .012); add(ARC(r.p, .045, .014, 62, "p", `mat3(1,0,0,0,-1,0,0,0,1)*${r.M}`), dark, MAT.gloss, .006);
    },
    sleepy: () => { const o = on(ex, ey, .006); add(AND(.006, E(o.p, [.048, .05, .026], "q", o.M), `(q.y-${f(ey + .004)})`), irisPaint(ex, ey - .01), MAT.eye, .004); const A = on(ex - .052, ey + .006, .012), Bq = on(ex + .052, ey + .006, .012); add(C(A.p, Bq.p, .011, "q"), col(mixC(skinH, "#000000", .3)), MAT.skin, .006); },
    stars: () => { const o = on(ex, ey, .012); add(EXT(STAR(`(${o.M}*(q-${v3(o.p)})).xy`, .05), `(${o.M}*(q-${v3(o.p)})).z`, .008, .006), col("#FFC233"), MAT.gloss, .004); },
    hearts: () => { const o = on(ex, ey, .012); add(EXT(HEART(`(${o.M}*(q-${v3(o.p)})).xy+vec2(0,.045)`, .085), `(${o.M}*(q-${v3(o.p)})).z`, .008, .006), col("#FF4F7B"), MAT.gloss, .004); }
  };
  (eyesBy[eyesK] || eyesBy.big)();

  // ---------- Augabrúnir
  const by = .47;
  const brow = (x0, y0, x1, y1, r) => { const A = on(x0, y0, .008), Bp = on(x1, y1, .008); add(C(A.p, Bp.p, r, "q"), hcD, MAT.hair, .006); };
  ({
    soft: () => brow(.13, by, .215, by + .006, .024),
    thick: () => brow(.12, by, .22, by + .008, .034),
    arched: () => { brow(.115, by - .006, .165, by + .018, .022); brow(.165, by + .018, .225, by - .002, .022); },
    raised: () => { brow(.12, by + .035, .17, by + .052, .022); brow(.17, by + .052, .225, by + .038, .022); },
    cross: () => brow(.11, by - .018, .22, by + .02, .026),
    none: () => {}
  }[a.brows] || (() => {}))();

  // ---------- Nef
  const noseC = col(mixC(skinH, "#FF8E82", .35));
  ({
    button: () => { const o = on(0, .28, .012); add(E(o.p, [.042, .048, .04]), noseC, MAT.skin, .03); },
    dot: () => { const o = on(0, .285, .006); add(S(o.p, .026), noseC, MAT.skin, .025); },
    round: () => { const o = on(0, .275, .018); add(S(o.p, .055), noseC, MAT.skin, .035); },
    long: () => { const o = on(0, .29, .02); add(E(o.p, [.036, .07, .05], "p", rot(-20, 0, 0)), noseC, MAT.skin, .04); },
    none: () => {}
  }[a.nose] || (() => {}))();

  // ---------- Munnur
  const my = .165;
  const openMouth = (w, h, teeth, gap, braces, tongue = true) => {
    const o = on(0, my, -.006);
    const L = `(${o.M}*(p-${v3(o.p)}))`;
    let c = `mix(${col("#5B1F2E")},${col("#F27D8E")},smoothstep(${f(-h * .35)},${f(-h * .85)},${L}.y)*${tongue ? 1 : 0}.)`;
    if (teeth) c = `mix(${c},${col("#FFFFFF")},step(${f(-h * .3)},${L}.y)${gap ? `*step(.011,abs(${L}.x))` : ""})`;
    if (braces) c = `mix(${c},${col("#AEB6C2")},step(abs(${L}.y+${f(h * .16)}),.006)*step(${f(-h * .3)},${L}.y))`;
    add(AND(.006, `sdE(${L},vec3(${f(w)},${f(h)},.035))`, `(${L}.y)`), c, MAT.gloss, .008);
  };
  ({
    smile: () => { const o = on(0, my + .02, .002); add(ARC(o.p, .09, .012, 36, "p", o.M), dark, MAT.clay, .005); },
    smirk: () => { const o = on(.02, my + .02, .002); add(ARC(o.p, .09, .012, 30, "p", `${o.M}*${rot(0, 0, -14)}`), dark, MAT.clay, .005); },
    grin: () => openMouth(.095, .08, true, false, false),
    teeth: () => openMouth(.1, .07, true, false, false, false),
    gap: () => openMouth(.095, .08, true, true, false),
    braces: () => openMouth(.1, .075, true, false, true),
    o: () => { const o = on(0, my - .005, -.004); add(E(o.p, [.036, .045, .03], "p", o.M), col("#5B1F2E"), MAT.gloss, .012); },
    cat: () => { [-1, 1].forEach(s => { const o = on(s * .025, my + .012, .002); add(ARC(o.p, .032, .01, 70, "p", o.M), dark, MAT.clay, .005); }); },
    tongue: () => { const o = on(0, my + .02, .002); add(ARC(o.p, .09, .012, 36, "p", o.M), dark, MAT.clay, .005); const t = on(.015, my - .035, .012); add(E(t.p, [.036, .042, .022], "p", t.M), col("#F27D8E"), MAT.gloss, .01); },
    lips: () => { const o = on(0, my, .004); add(U(.01, E([o.p[0], o.p[1] + .016, o.p[2]], [.065, .02, .022], "p", o.M), E([o.p[0], o.p[1] - .016, o.p[2]], [.06, .024, .024], "p", o.M)), col("#E8415E"), MAT.gloss, .01); }
  }[mouthK] || (() => {}))();

  // ---------- Skegg
  ({
    mustache: () => { [-1, 1].forEach(s => { const o = on(s * .035, my + .045, .012); add(E(o.p, [.045, .02, .02], "p", `${o.M}*${rot(0, 0, s * -12)}`), hc, MAT.hair, .01); }); },
    goatee: () => { const o = on(0, .095, .01); add(E(o.p, [.045, .04, .03], "p", o.M), hc, MAT.hair, .015); },
    beard: () => add(SUB(.02, AND(.04, E([0, .2, .03], [.365, .355, .335]), `(p.y-.115-1.9*p.x*p.x)`), E([0, .165, .35], [.1, .045, .1])), hc, MAT.hair, .012),
    curly: () => add(`(${SUB(.02, AND(.04, E([0, .2, .03], [.37, .36, .34]), `(p.y-.115-1.9*p.x*p.x)`), E([0, .165, .35], [.1, .045, .1]))}+.012*sin(p.x*55.)*sin(p.y*55.)*sin(p.z*55.))`, hc, MAT.hair, .012)
  }[a.beard] || (() => {}))();

  // ---------- Hár
  const COVER = { cap: [.6, .47], backcap: [.6, .47], beanie: [.62, .47], santa: [.64, .46], viking: [.6, .47], bandana: [.6, .465], cowboy: [.72, .36], tophat: [.76, .31], chef: [.7, .4], wizard: [.88, .29] };
  const cv = COVER[hatK];
  const bigH = ["afro", "curly"].includes(a.hair) ? .2 : 0;
  const H = hairObjs(cv && a.hair === "afro" ? "curly" : a.hair, hatK).map(d => cv ? SUB(.02, d, AND(.02, E([0, cv[0], -.02], [cv[1] + .005 + bigH, .6 + bigH, cv[1] - .005 + bigH]), `(${f(cv[0] + .02 - bigH * .3)}-p.y)`)) : d);
  H.forEach(d => add(d, `mix(${hcD},${hc},clamp(.5+.6*dot(normalize(p-vec3(0,.45,-.05)),vec3(-.3,.8,.5)),0.,1.))`, MAT.hair, .008));

  if (a.hair === "pigtails" && !COVER[hatK]) add(T([.5, .6, -.12], .05, .022, "q", rot(0, 0, -62)), col("#FF6B9A"), MAT.gloss, .004);
  if (a.hair === "ponytail" && !COVER[hatK]) add(T([.36, .58, -.31], .07, .022, "p", rot(0, 0, -48)), col("#FF6B9A"), MAT.gloss, .004);
  // ---------- Gleraugu
  glasses(a.glasses, add);

  // ---------- Hattar og skraut
  hats(hatK, add, a.hair);
  extras(a.extra, add, a.hair);

  // ---------- Föt
  T0 = [0, .13, 0];
  outfit(a.outfit, add, { sh, shL, shD, shH, skinC });
  T0 = null;
  return O;
}

// ===== HÁR =====
function hairObjs(k, hat) {
  // Grunnhúfa: aðeins stærri en höfuðið, með opi fyrir andlitið og eyrun
  const face = (cy = .28, ry = .44, rx = .36) => U(.02, E([0, cy, .3], [rx, ry, .36]), E([.42, .3, -.02], [.09, .12, .09], "q"));
  const shell = (r = [.45, .45, .43], c = [0, .5, -.03]) => E(c, r);
  const cap = (bottom = .2, faceCut = face()) => AND(.04, SUB(.05, shell(), faceCut), `(${f(bottom)}-p.y)`);
  // „lokkar“: mjúkar rákir í hárið svo það líti út eins og mótað hár
  const lob = (d, n = 7, amp = .006) => `(${d}+${f(amp)}*sin(atan(p.x,p.z+.15)*${n}.))`;
  switch (k) {
    case "none": return [];
    case "buzz": return [AND(.03, SUB(.04, E([0, .5, -.02], [.43, .44, .415]), face(.3, .43)), `(.24-p.y)`)];
    case "short": return [lob(cap(.2), 6, .004)];
    case "swoop": return [cap(.22), E([-.08, .74, .26], [.26, .11, .14], "p", rot(0, 0, 18)), E([.12, .8, .18], [.24, .12, .16], "p", rot(0, 0, -8))];
    case "sidepart": return [SUB(.02, cap(.22), C([-.14, .98, .1], [-.16, .7, .3], .02)), E([.06, .8, .2], [.3, .13, .18], "p", rot(0, 0, -10))];
    case "spiky": return [cap(.24), ...[[-.22, .78, -10, 35], [-.1, .86, 0, 15], [.04, .88, 0, -5], [.17, .83, 0, -25], [.27, .74, 0, -45], [-.02, .8, .25, 0]].map(([x, y, z, a]) => { const r = a * Math.PI / 180; return RC([x, y - .02, (z || .05)], [x - Math.sin(r) * .16, y + Math.cos(r) * .16, (z || .05) + .04], .085, .012); })];
    case "mohawk": return [AND(.02, SUB(.04, E([0, .5, -.02], [.43, .44, .415]), face(.3, .43)), `(.24-p.y)`), U(.04, ...[[.82, .3], [.9, .18], [.93, 0], [.88, -.18], [.78, -.32]].map(([y, z]) => RC([0, y - .08, z * .9], [0, y + .1, z * 1.05], .07, .025)))];
    case "afro": {
      const pts = [];
      for (let r = 0; r < 4; r++) { const ph = (r / 3) * 1.25 - .1, n = [9, 9, 7, 3][r]; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2 + r * .4; pts.push([Math.cos(t) * Math.cos(ph) * .52, .58 + Math.sin(ph) * .46, Math.sin(t) * Math.cos(ph) * .46 - .08]); } }
      return [SUB(.05, U(.06, E([0, .56, -.08], [.55, .5, .5]), ...pts.filter(p => p[1] > .2).map(p => S(p, .15))), U(.03, face(.24, .45, .37), `(p.y-.06+.25*p.z)`))];
    }
    case "curly": {
      const pts = [];
      for (let i = 0; i < 11; i++) { const t = (i / 10 - .5) * 2.7; pts.push([Math.sin(t) * .43, .55 + Math.cos(t) * .38, -.02 + Math.cos(t) * .15]); }
      [[-.24, .87, .12], [-.08, .93, .14], [.08, .93, .14], [.24, .87, .12], [-.16, .88, .28], [.0, .86, .3], [.16, .88, .28]].forEach(p => pts.push(p));
      [[-.44, .25, -.1], [.44, .25, -.1], [-.42, .12, -.15], [.42, .12, -.15]].forEach(p => pts.push(p));
      return [SUB(.03, U(.03, cap(.14), ...pts.map(p => S(p, .11))), face(.26, .42))];
    }
    case "wavy": return [cap(.22), `(${SUB(.04, AND(.05, E([0, .3, -.1], [.5, .55, .36]), `(-.12-p.y)`), U(.04, E([0, .2, .35], [.34, .55, .4]), E([0, -.3, .25], [.24, .4, .3])))}+.012*sin(p.y*28.+p.x*4.))`];
    case "bob": return [AND(.03, SUB(.04, E([0, .44, -.03], [.47, .5, .45]), U(.02, E([0, .22, .3], [.35, .32, .38]), E([0, -.1, .25], [.24, .3, .3]))), `(.02-p.y)`)];
    case "long": return [cap(.22), SUB(.05, E([0, .16, -.12], [.48, .66, .32]), U(.04, E([0, .25, .34], [.34, .6, .42]), E([0, -.35, .22], [.22, .5, .3])))];
    case "ponytail": return [lob(cap(.2), 6, .004), `(${U(.06, RC([.28, .66, -.32], [.5, .38, -.3], .07, .12), RC([.5, .38, -.3], [.5, -.02, -.24], .12, .045))}+.006*sin(p.y*40.+p.x*20.))`];
    case "pigtails": return [cap(.22), ...[-1, 1].map(s => `(${U(.06, RC([s * .5, .6, -.12], [s * .64, .32, -.12], .06, .115), RC([s * .64, .32, -.12], [s * .6, -.02, -.1], .115, .04))}+.007*sin(p.y*42.+q.x*20.))`)];
    case "braids": return [cap(.22), ...[-1, 1].flatMap(s => [0, 1, 2, 3, 4].map(i => S([s * (.38 + i * .015), .3 - i * .1, -.02], .07 - i * .005)))];
    case "bun": return [cap(.2), S([0, .98, -.08], .15)];
    case "topknot": return [cap(.2), E([0, 1.0, -.02], [.1, .09, .09]), RC([0, .92, -.02], [0, 1.08, -.02], .06, .03)];
    default: return [cap(.2)];
  }
}

// ===== GLERAUGU =====
function glasses(k, add) {
  if (!k || k === "none") return;
  const gy = .365, gx = .175, z = .425;
  const L = `(q-vec3(${f(gx)},${f(gy)},${f(z)}))`;
  const shapes = {
    round: [`(length(${L}.xy)-.085)`, col("#2B2F3A"), false],
    square: [`(length(max(abs(${L}.xy)-vec2(.07,.05),0.))-.025)`, col("#2B2F3A"), false],
    sun: [`(length(max(abs(${L}.xy-vec2(0,.005))-vec2(.085,.055),0.))-.02)`, col("#16161A"), true],
    hearts: [`sdHeart(${L}.xy+vec2(0,.07),.13)`, col("#FF4F7B"), true],
    stars: [`sdStar(${L}.xy,.11)`, col("#FFC233"), true],
    monocle: [`(length(${L}.xy)-.08)`, col("#D9A63A"), false]
  };
  const [d2, fc, tint] = shapes[k] || shapes.round;
  const ring = EXT(`(abs(${d2})-.011)`, `${L}.z`, .012, .006);
  const lens = EXT(d2, `${L}.z`, .004, .002);
  if (k === "monocle") {
    const Lm = `(p-vec3(.175,.365,.425))`;
    add(EXT(`(abs(length(${Lm}.xy)-.08)-.011)`, `${Lm}.z`, .012, .006), fc, MAT.metal, .004);
    add(C([.25, .32, .42], [.3, .0, .32], .006), fc, MAT.metal, .004);
    return;
  }
  add(U(.01, ring, C([0, gy + .02, z + .01], [.07, gy + .02, z], .012, "q"), C([.26, gy + .03, z - .02], [.42, gy + .03, -.06], .014, "q")), fc, MAT.gloss, .004);
  // Glær gler sjást ekki (augun sjást í gegn); lituð gler eru teiknuð
  if (tint) add(lens, k === "sun" ? col("#2A2226") : `mix(${fc},vec3(1),.35)`, MAT.eye, .003);
}

// ===== HATTAR =====
function hats(k, add, hair) {
  const big = ["afro", "curly"].includes(hair);
  const top = big ? 1.06 : .93;
  const s = { m: MAT.cloth };
  switch (k) {
    case "cap": add(U(.02, AND(.02, E([0, .62, -.02], [.47, .42, .46]), `(.6-p.y)`), AND(.02, E([0, .6, .3], [.32, .03, .3], "p", rot(28, 0, 0)), `(.25-p.z)`)), col("#E8413B"), MAT.cloth, .01); add(S([0, 1.0, -.02], .03), col("#FFFFFF"), MAT.cloth); break;
    case "backcap": add(U(.02, AND(.02, E([0, .62, -.02], [.47, .42, .46]), `(.6-p.y)`), AND(.02, E([0, .62, -.38], [.28, .03, .26], "p", rot(6, 0, 0)), `(-.3-p.z)`)), col("#2F7DF6"), MAT.cloth, .01); break;
    case "beanie": add(U(.03, AND(.03, `(${E([0, .62, -.02], [.47, .44, .46])}+.004*sin(atan(p.x,p.z)*24.))`, `(.62-p.y)`), T([0, .64, -.02], .43, .06, "p", rot(-4, 0, 0))), `mix(${col("#13A26B")},${col("#0E7E54")},step(p.y,.7))`, MAT.cloth, .01); add(S([0, 1.07, -.02], .08), col("#F7F2E8"), MAT.cloth, .02); break;
    case "santa": add(U(.08, AND(.02, E([0, .64, -.02], [.46, .4, .45]), `(.66-p.y)`), RC([0, .9, -.04], [.26, 1.08, -.06], .2, .05)), col("#E23B3B"), MAT.cloth, .01); add(T([0, .67, -.02], .44, .065, "p", rot(-4, 0, 0)), col("#FFFFFF"), MAT.cloth, .02); add(S([.3, 1.07, -.06], .075), col("#FFFFFF"), MAT.cloth); break;
    case "crown": add(U(.02, SUB(.02, AND(.01, `(length(p.xz-vec2(0,-.02))-.3)`, `(abs(p.y-.92)-.07)`), `(length(p.xz-vec2(0,-.02))-.27)`), ...[0, 1, 2, 3, 4].map(i => { const t = (i - 2) * .55; return RC([Math.sin(t) * .29, .95, Math.cos(t) * .29 - .02], [Math.sin(t) * .3, 1.07, Math.cos(t) * .3 - .02], .045, .012); })), col("#FFC233"), MAT.metal, .006); add(S([0, .92, .29], .03), col("#E8415E"), MAT.gloss); add(S([.0, 1.09, .27], .025), col("#FFE08A"), MAT.gloss); break;
    case "tiara": add(U(.01, ARC([0, .78, .05], .38, .018, 50, "p", rot(-70, 0, 0) + "*mat3(1,0,0,0,-1,0,0,0,1)"), RC([0, .86, .3], [0, .96, .29], .04, .01), RC([-.13, .86, .27], [-.14, .92, .26], .03, .008), RC([.13, .86, .27], [.14, .92, .26], .03, .008)), col("#E6E9F2"), MAT.metal, .006); add(S([0, .87, .32], .025), col("#FF7BB5"), MAT.gloss); break;
    case "party": add(RC([.05, top - .06, -.02], [.1, top + .2, -.02], .16, .012), `mix(${col("#2F7DF6")},${col("#FFC845")},step(.5,fract((p.y-p.x*.3)*9.)))`, MAT.clay, .01); add(S([.1, top + .22, -.02], .045), col("#FF6B9A"), MAT.clay); break;
    case "wizard": add(U(.03, RC([0, top - .06, -.03], [.22, top + .28, -.08], .29, .018), `(${E([0, top - .1, -.03], [.56, .035, .54])})`), col("#3B3FA8"), MAT.cloth, .01); add(EXT(`sdStar(p.xy-vec2(-.04,${f(top + .02)}),.065)`, `(p.z-.24)`, .01, .006), col("#FFC233"), MAT.gloss); break;
    case "chef": add(U(.05, AND(.02, `(length(p.xz-vec2(0,-.02))-.4)`, `(abs(p.y-.78)-.1)`), S([-.19, .93, 0], .16), S([.19, .93, 0], .16), S([0, .97, -.02], .18)), col("#FFFFFF"), MAT.cloth, .01); break;
    case "viking": add(AND(.02, E([0, .6, -.02], [.47, .44, .46]), `(.62-p.y)`), col("#B2B8C4"), MAT.metal, .01); add(T([0, .64, -.02], .45, .04), col("#8A6A3A"), MAT.cloth, .01); [-1, 1].forEach(s2 => add(RC([s2 * .4, .78, -.02], [s2 * .62, 1.12, -.04], .08, .02), col("#FFF4DC"), MAT.clay, .02)); break;
    case "bunny": [-1, 1].forEach(s2 => { add(E([s2 * .2, 1.0, -.06], [.075, .2, .06], "p", rot(0, 0, s2 * -18)), col("#FFFFFF"), MAT.cloth, .02); add(E([s2 * .2, 1.0, -.02], [.038, .15, .04], "p", rot(0, 0, s2 * -18)), col("#FFB3C7"), MAT.cloth, .01); }); add(ARC([0, .62, -.04], .46, .025, 70, "p", "mat3(1,0,0,0,-1,0,0,0,1)"), col("#FFFFFF"), MAT.clay, .01); break;
    case "cat": [-1, 1].forEach(s2 => { add(RC([s2 * .26, .88, -.04], [s2 * .34, 1.08, -.04], .11, .02), col("#3A3438"), MAT.cloth, .02); add(RC([s2 * .26, .9, .02], [s2 * .32, 1.04, .02], .06, .012), col("#FFB3C7"), MAT.cloth, .01); }); add(ARC([0, .62, -.04], .46, .025, 70, "p", "mat3(1,0,0,0,-1,0,0,0,1)"), col("#3A3438"), MAT.clay, .01); break;
    case "flowers": ["#FF7BB5", "#FFC845", "#7FD1FF", "#FF8A5B", "#B9F18C", "#FF7BB5", "#FFC845"].forEach((c, i) => { const t = (i - 3) * .42; const P = [Math.sin(t) * .43, .78 + Math.cos(t) * .14, Math.cos(t) * .28 - .04]; add(`(${S(P, .065)}+.012*sin(atan(p.y-(${f(P[1])}),p.x-(${f(P[0])}))*5.))`, col(c), MAT.clay, .006); add(S([P[0], P[1], P[2] + .05], .025), col("#FFF2B0"), MAT.clay); }); break;
    case "headphones": add(ARC([0, .6, -.02], .48, .035, 82, "p", "mat3(1,0,0,0,-1,0,0,0,1)"), col("#2B2F3A"), MAT.gloss, .01); [-1, 1].forEach(s2 => { add(C([s2 * .44, .34, -.02], [s2 * .5, .34, -.02], .11), col("#FF6B4A"), MAT.gloss, .02); }); break;
    case "bandana": add(U(.03, AND(.02, E([0, .6, -.02], [.465, .43, .455]), `(.64-p.y+.12*p.z)`), E([.36, .55, -.34], [.1, .12, .06])), `mix(${col("#E8413B")},${col("#FFFFFF")},smoothstep(.012,.006,length(fract(p.xy*14.)-.5)*.07))`, MAT.cloth, .01); break;
    case "cowboy": add(U(.04, `(${E([0, .7, -.02], [.85, .05, .7])})`, SUB(.04, E([0, .86, -.02], [.36, .3, .34]), E([0, 1.17, -.02], [.05, .06, .3]))), col("#B07A44"), MAT.cloth, .01); add(T([0, .76, -.02], .355, .03), col("#5A3A22"), MAT.cloth, .006); break;
    case "tophat": add(U(.01, `(${E([0, .76, -.02], [.6, .035, .54])})`, AND(.02, `(length(p.xz-vec2(0,-.02))-.31)`, `(abs(p.y-.96)-.2)`)), col("#2B2F4A"), MAT.cloth, .01); add(AND(.005, `(length(p.xz-vec2(0,-.02))-.338)`, `(abs(p.y-.84)-.04)`), col("#E8413B"), MAT.cloth, .004); break;
  }
}

// ===== SKRAUT =====
function extras(k, add) {
  switch (k) {
    case "bow": add(U(.02, E([.24, .84, .26], [.075, .05, .04], "p", rot(0, -20, 25)), E([.37, .75, .2], [.075, .05, .04], "p", rot(0, -20, 25))), col("#FF5C8A"), MAT.gloss, .01); add(S([.305, .795, .25], .03), col("#FF3F75"), MAT.gloss); break;
    case "flower": for (let i = 0; i < 5; i++) { const t = i / 5 * Math.PI * 2; add(S([.32 + Math.cos(t) * .055, .78 + Math.sin(t) * .055, .24], .045), col("#FF8AC2"), MAT.clay); } add(S([.32, .78, .27], .03), col("#FFD43B"), MAT.clay); break;
    case "earrings": add(S([.43, .2, .0], .03, "q"), col("#FFC233"), MAT.metal); break;
    case "star": add(EXT(`sdStar(p.xy-vec2(.3,.78),.075)`, `(p.z-.24)`, .012, .008), col("#FFC233"), MAT.gloss); break;
    case "bandaid": add(B([-.22, .2, .31], [.06, .022, .01], .02, "p", rot(0, -30, 25)), col("#F2C89A"), MAT.cloth, .006); break;
    case "heart": add(EXT(`sdHeart((p.xy-vec2(.24,.17))+vec2(0,.035),.07)`, `(p.z-.3)`, .008, .006), col("#FF4F7B"), MAT.gloss); break;
  }
}

// ===== FÖT =====
function outfit(k, add, c) {
  const { sh, shL, shD, shH, skinC } = c;
  const torso = U(.12, E([0, -.42, -.06], [.3, .14, .26]), B([0, -.8, -.06], [.6, .42, .27], .26));
  const grad = base => `mix(${base},${shL},smoothstep(-.3,.7,p.x)*.55)`;
  const neckHole = (r = .145) => `(length(p.xz-vec2(0,-.03))-${f(r)})`;
  const body = (cut, paint) => add(cut ? SUB(.015, torso, cut) : torso, paint || grad(sh), MAT.cloth, .006);
  const crew = (cc) => add(T([0, -.29, -.03], .15, .03, "p", rot(-8, 0, 0)), cc, MAT.cloth, .01);
  const W = col("#FAFAFC");
  switch (k) {
    case "collar":
      body(E([0, -.45, .25], [.03, .16, .2]));
      add(SUB(.02, T([0, -.27, -.03], .15, .042, "p", rot(-8, 0, 0)), E([0, -.28, .2], [.035, .08, .08])), W, MAT.cloth, .01);
      add(U(.001, S([.05, -.42, .255], .015), S([.05, -.5, .262], .015)), col("#1A1A1F"), MAT.gloss);
      add(B([.27, -.6, .235], [.085, .095, .025], .02), `mix(${sh},${W},step(-.535,p.y))`, MAT.cloth, .01);
      break;
    case "hoodie":
      body(null);
      add(SUB(.03, T([0, -.3, -.08], .2, .085, "p", rot(-14, 0, 0)), E([0, -.3, .2], [.06, .2, .14])), grad(col(shade(shH, .9))), MAT.cloth, .03);
      [-1, 1].forEach(s => add(C([s * .07, -.34, .2], [s * .075, -.58, .27], .012), W, MAT.clay, .006));
      [-1, 1].forEach(s => add(S([s * .075, -.6, .275], .02), W, MAT.clay));
      add(B([0, -.72, .22], [.2, .08, .03], .03), grad(col(shade(shH, .9))), MAT.cloth, .01);
      break;
    case "stripes": body(null, `mix(${grad(sh)},${W},step(.5,fract(p.y*7.+.2)))`); crew(sh); break;
    case "lopi": {
      const base = col("#F4EEE2"), r = `length(vec2(p.x,(p.y+.28)*1.25))`, an = `atan(p.x,-(p.y+.28)*1.25)`;
      const tri = `abs(fract(${an}*3.82)-.5)*2.`;
      const pat = `max(max(step(abs(${r}-.215),.022),step(abs(${r}-.29),.05*(1.-${tri}))),step(abs(${r}-.365),.012))`;
      const dots = `step(abs(${r}-.33),.012)*step(.6,fract(${an}*7.64))`;
      body(null, `mix(mix(${base},vec3(.88,.85,.8),smoothstep(-.3,.7,-p.x)*.25),${sh},clamp(${pat}+${dots},0.,1.))`);
      crew(sh);
      break;
    }
    case "overalls":
      body(null, grad(W));
      crew(W);
      add(U(.02, B([0, -.76, .13], [.22, .26, .1], .06), C([-.2, -.52, .2], [-.28, -.3, .1], .03), C([.2, -.52, .2], [.28, -.3, .1], .03)), grad(sh), MAT.cloth, .012);
      [-1, 1].forEach(s => add(S([s * .17, -.53, .24], .025), col("#FFC845"), MAT.metal));
      break;
    case "dress":
      body(null, `mix(${grad(sh)},${W},smoothstep(.024,.016,length(mod(p.xy+vec2(p.y*.0,0.),vec2(.14,.14))-.07)))`);
      [-1, 1].forEach(s => add(E([s * .085, -.33, .13], [.1, .05, .03], "p", rot(-30, 0, s * 18)), W, MAT.cloth, .01));
      add(S([0, -.37, .18], .022), col("#FF6B9A"), MAT.gloss);
      break;
    case "jersey": {
      const one = `step(abs(p.x+.06),.018)*step(abs(p.y+.65),.1)`;
      const zero = `step(abs(length(vec2((p.x-.06)*1.5,p.y+.65))-.075),.022)`;
      body(null, `mix(mix(${grad(sh)},${W},step(.42,abs(p.x))),${W},clamp(${one}+${zero},0.,1.)*step(.1,p.z))`);
      add(SUB(.01, T([0, -.29, -.03], .155, .03, "p", rot(-10, 0, 0)), `(-p.z+.05)`), W, MAT.cloth, .01);
      break;
    }
    case "tie":
      body(E([0, -.4, .3], [.12, .22, .2]));
      add(AND(.01, E([0, -.48, .02], [.16, .24, .2]), `(-.3-p.y)*-1.`), W, MAT.cloth, .01);
      add(U(.01, E([0, -.36, .19], [.035, .025, .03]), RC([0, -.39, .2], [0, -.62, .23], .025, .045)), col(shade(shH, shH === "#1E2340" ? 2 : .62)), MAT.gloss, .006);
      break;
    default: body(null); crew(col(shade(shH, .88)));
  }
}

export const AV_CAM = [0, .32, .86];

// ===== Smámyndir í fígúrusmiðnum =====
// Hver valmöguleiki er sýndur á hlutlausri fígúru sem tilbúin mynd (img/av3/<flokkur>-<gildi>.webp),
// svo smámyndirnar birtist strax. Búnar til með tools/bake-thumbs.js: endurgera ef lögun hluta breytist.
export const AV_ZOOM3 = { eyes: "30 28 40 40", brows: "30 22 40 40", glasses: "24 21 52 52", nose: "33 35 34 34", mouth: "32 41 36 36", cheeks: "24 29 52 52", beard: "20 33 60 60", hair: "4 2 92 92", hat: "4 -2 92 92" };
export const AV_THUMB_BASE = { skin: 2, hairColor: 2, eyeColor: 0, shirt: 1, hair: "short", brows: "soft", eyes: "big", nose: "button", mouth: "smile", cheeks: "blush", beard: "none", glasses: "none", hat: "none", extra: "none", outfit: "tee" };
export const AV_THUMB_TABS = ["hair", "eyes", "brows", "nose", "mouth", "cheeks", "beard", "glasses", "hat", "extra", "outfit"];
export const AV_THUMB_PX = 192;


// ===== Teikning, geymsla og skipti =====
// Hver fígúra er teiknuð einu sinni (í skjákortinu), geymd í minni og í skyndiminni símans,
// og sett inn í staðinn fyrir bráðabirgðamyndina.
import { renderObjsAsync as _render, can3d as _can } from "./av3d.js";
const VER = "v1";
const IMG = new Map(), PX = 448, THUMB = 240;
import { want3d } from "./flat.js";
// Sjálfgefið er flati teiknistíllinn; þrívíddin bara ef kveikt er á henni í Stillingum
export const use3d = () => want3d() && _can();
export function key3(a, opts = {}) {
  const x = { ...fixAvatar(a) }; delete x.bg; delete x.bgPattern;
  return VER + JSON.stringify([x, opts.crown ? 1 : 0, opts.mood === "happy" ? 1 : 0]);
}
export const got3 = k => IMG.get(k) || null;
// Listi (í vafranum) yfir myndir sem eru þegar geymdar, svo gamla teikningin blikki ekki við opnun
const hk = k => { let h = 5381; for (let i = 0; i < k.length; i++) h = (h * 33 + k.charCodeAt(i)) >>> 0; return h.toString(36); };
let KN = null;
function knownSet() { if (!KN) { try { KN = new Set(JSON.parse(localStorage.getItem("av3d-known") || "[]")); } catch (e) { KN = new Set(); } } return KN; }
export function known(k, add) {
  const s = knownSet(), h = hk(k);
  if (!add) return s.has(h);
  if (!s.has(h)) { s.add(h); try { localStorage.setItem("av3d-known", JSON.stringify([...s].slice(-800))); } catch (e) {} }
  return true;
}
const want = new Map(); // lykill -> [avatar, opts]
// Bráðabirgðamynd meðan fígúran er teiknuð: mjúk, ljós skuggamynd sem dofnar inn og út (aldrei gamla útlitið).
// parts = [[cx, cy, rx, ry, litur], ...]; img = eldri þrívíddarmynd sem má sýna í staðinn
let PH = 0;
export function ph3(parts, img, box = 0) {
  if (img) { const w = 100 - 2 * box; return `<image class="av3d av3ph" x="${box}" y="${box}" width="${w}" height="${w}" href="${img}"/>`; }
  const id = "p3h" + (PH++);
  return `<g class="av3ph"><defs><radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></radialGradient></defs>${parts.filter(Boolean).map(([x, y, rx, ry, c]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`).join("")}</g>`;
}
// Myndavél sem sýnir bara hlutann [x, y, breidd] (0..100) af venjulegu fígúrumyndinni, frá sama sjónarhorni
export function thumbCam([x, y, w]) {
  const [cx, cy, h] = AV_CAM, u = x + w / 2, v = y + w / 2;
  return [cx + (u - 50) / 50 * h, cy - (v - 50) / 50 * h, h * w / 100, cx, cy];
}
// opts.zb = [x, y, breidd] í 0..100 hnitum: lítil mynd (t.d. í ritlinum) sem sýnir bara þann hluta, teiknuð smærri og miklu hraðar
export function ask3(k, a, opts) {
  if (IMG.has(k) || want.has(k)) return;
  const cam = opts.zb ? thumbCam(opts.zb) : AV_CAM, px = opts.zb ? THUMB : PX;
  want.set(k, { objs: () => avatarObjs(a, { crown: opts.crown, mood: opts.mood }), cam, px });
}
// Önnur form (gæludýr, lukkudýr): objs = fall sem skilar formunum, cam = myndavél
export function ask3o(k, objs, cam) { if (!IMG.has(k) && !want.has(k)) want.set(k, { objs, cam }); }
let CH = null;
const cacheP = () => CH || (CH = (typeof caches !== "undefined" ? caches.open("av3d-" + VER) : Promise.reject()).catch(() => null));
const urlOf = k => "./__av3d/" + encodeURIComponent(k);
function place(k, url) {
  IMG.set(k, url);
  document.querySelectorAll(`[data-k3="${CSS.escape(k)}"]`).forEach(g => {
    const im = document.createElementNS("http://www.w3.org/2000/svg", "image");
    const bx = +(g.dataset.box || 0), r = g.dataset.rect ? g.dataset.rect.split(" ").map(Number) : [bx, bx, 100 - 2 * bx];
    im.setAttribute("class", "av3d in" + (g.dataset.c3 ? " " + g.dataset.c3 : "")); im.setAttribute("x", r[0]); im.setAttribute("y", r[1]); im.setAttribute("width", r[2]); im.setAttribute("height", r[2]); im.setAttribute("href", url);
    if (g.dataset.keep) { g.removeAttribute("data-k3"); g.appendChild(im); } else g.replaceWith(im);
  });
}
let busy = false;
async function pump() {
  if (busy) return; busy = true;
  try {
    while (want.size) {
      // Það sem sést á skjánum fyrst, og stóru myndirnar á undan litlu
      const els = [...document.querySelectorAll("[data-k3]")];
      if (!els.length) { want.clear(); break; }
      const vh = innerHeight, vw = innerWidth;
      const score = e => { const r = e.getBoundingClientRect(), vis = r.width > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw; return (vis ? 1e4 : 0) + (+e.dataset.sz || 0) - (r.top + r.left) / 1e4; };
      let el = els[0], best = -1e9;
      for (const e of els) { const v = score(e); if (v > best) { best = v; el = e; } }
      const k = el.dataset.k3, job = want.get(k);
      if (IMG.has(k)) { place(k, IMG.get(k)); want.delete(k); continue; }
      if (!job) { el.removeAttribute("data-k3"); continue; }
      want.delete(k);
      const c = await cacheP();
      let url = null;
      if (c) { const r = await c.match(urlOf(k)); if (r) { url = await r.text(); known(k, true); } }
      if (!url) {
        await new Promise(r => setTimeout(r, 16));
        try {
          const cv = await _render(job.objs(), job.px || PX, job.cam);
          url = cv.toDataURL("image/webp", .92);
          if (!url.startsWith("data:image/webp")) url = cv.toDataURL("image/png");
          if (c) c.put(urlOf(k), new Response(url)).then(() => known(k, true)).catch(() => {});
        } catch (e) { console.warn("3D", e); url = null; }
      }
      if (url) place(k, url); else document.querySelectorAll(`[data-k3="${CSS.escape(k)}"]`).forEach(g => g.removeAttribute("data-k3"));
    }
  } finally { busy = false; }
}
let started = false;
export function start3d() {
  if (started || !use3d()) return; started = true;
  const kick = () => { if (want.size) setTimeout(pump, 0); };
  new MutationObserver(kick).observe(document.body, { childList: true, subtree: true });
  kick();
}
