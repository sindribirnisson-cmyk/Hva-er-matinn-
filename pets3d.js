// Gæludýr í þrívídd: sama leir-/vínylstíll og fígúrurnar. Hvert dýr er mótað úr mjúkum formum.
import { E, S, C, RC, B as BX, T, ARC, U, SUB, AND, MAT, col, rot } from "./av3d.js";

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
const ear = (base, tip, r1, r2, flat = 2.2, P = "q") => `(sdRC(vec3(${P}.x,${P}.y,(${P}.z-${f(base[2])})*${f(flat)}+${f(base[2])}),${v3(base)},${v3(tip)},${f(r1)},${f(r2)})/${f(flat * .8)})`;
const fur = (d, lvl, s = 1) => lvl ? `(${d}+${f((lvl === 2 ? .055 : .032) * s)}*(vnoise(p*${f(lvl === 2 ? 8.5 : 11)})-.5))` : d;
// z á yfirborði sporbaugs (til að setja augu og nef beint á andlitið)
const sz = (c, r, x, y) => c[2] + r[2] * Math.sqrt(Math.max(0, 1 - ((x - c[0]) / r[0]) ** 2 - ((y - c[1]) / r[1]) ** 2));
const PINK = col("#FFB3C7"), INK = col("#231C22"), WHITE = col("#FFFFFF");

// opts: { kind, breed (B), fl (0-2), color, pattern }
export function petObjs(p, B, fl) {
  const O = [];
  const add = (d, c, m = MAT.cloth, k = .006) => O.push({ d, c, m, k });
  let ch = p.color || "#E3B26A";
  if (B === "dalmatian") ch = "#FFFFFF";
  if (B === "sphynx") ch = "#F2C4BA";
  if (B === "clown") ch = "#F59A3C";
  const light = ["#FFFFFF", "#F3E2C3"].includes(ch);
  const c = col(ch), c2H = shade(ch, ch === "#3A3133" ? 1.9 : light ? .7 : .62), c2 = col(c2H);
  const pat = p.pattern || "none";
  const furM = fl ? [8, .1, 0, 0] : MAT.cloth;
  // Mynstur málað á yfirborðið
  const paint = (base, o = {}) => {
    let s = base;
    if (pat === "spots" || B === "dalmatian") s = `mix(${s},${B === "dalmatian" ? INK : c2},spots(p+vec3(.3,.1,.2),${B === "dalmatian" ? "6." : "4.5"})${o.face ? `*(1.-step(.25,p.z)*step(abs(p.x),.3)*step(abs(p.y-${f(o.face)}),.18))` : ""})`;
    if (pat === "stripes") s = `mix(${s},${c2},smoothstep(.45,.6,sin(p.x*22.+sin(p.y*8.)*1.6))*(1.-step(.2,p.z)*smoothstep(.3,.1,abs(p.x)))*.85)`;
    if (pat === "patch" && o.eye) s = `mix(${s},${c2},smoothstep(.15,.13,length(p.xy-vec2(${f(-o.eye[0])},${f(o.eye[1])})))*step(.1,p.z))`;
    if (pat === "socks") s = `mix(${s},${WHITE},smoothstep(${f((o.sock ?? -.68) + .02)},${f((o.sock ?? -.68) - .02)},p.y))`;
    return s;
  };
  // Augu: glansandi svört (eða lituð) með hvítum glampa
  const eyes = (x, y, z, r = .075, iris) => {
    add(E([x, y, z], [r * .82, r, r * .55], "q", rot(-6, x > 0 ? 14 : 0, 0)), iris ? `mix(${col(shade(iris, .35))},${col(iris)},smoothstep(.0,.07,${f(y)}-p.y)*.9)` : INK, MAT.eye, .004);
    add(S([x - r * .3, y + r * .4, z + r * .45], r * .28, "q"), WHITE, MAT.gloss, .002);
  };
  const blush = (x, y) => `${f(.6)}*smoothstep(.1,0.,length(q.xy-vec2(${f(x)},${f(y)})))*step(.1,p.z)`;
  const smile = (y, z, w = .05) => add(ARC([0, y, z], w, .011, 40, "p", rot(-12, 0, 0)), INK, MAT.clay, .004);
  const tongue = (y, z) => add(E([0, y, z], [.045, .05, .025], "p", rot(-30, 0, 0)), col("#FF7B8A"), MAT.gloss, .006);
  const kind = p.kind;

  if (kind === "dog" || !kind) {
    const long = B === "dachshund", shortLeg = long || B === "corgi";
    const earK = ["husky", "corgi", "icelandic"].includes(B) ? "up" : B === "pug" ? "fold" : B === "poodle" ? "puff" : ["dachshund", "spaniel"].includes(B) ? "long" : B === "collie" ? "semi" : "flop";
    const whiteFace = ["corgi", "collie", "husky", "icelandic"].includes(B);
    const hy = .1;
    // líkami
    let bodyP = paint(c, { sock: -.7 });
    if (whiteFace) bodyP = `mix(${bodyP},${WHITE},smoothstep(.16,.1,length(vec2(p.x*1.1,(p.y+.45)*.7)))*step(.0,p.z))`;
    add(fur(U(.08, E([long ? .08 : 0, -.5, -.08], [long ? .56 : .42, shortLeg ? .3 : .36, .34]), E([-.17, -.82, .16], [.12, .08, .14]), E([.17, -.82, .16], [.12, .08, .14])), fl), bodyP, furM, .006);
    // skott
    if (["pug", "husky", "icelandic"].includes(B)) add(fur(T([.38, -.3, -.28], .12, .055 + fl * .012, "p", rot(80, 0, 20)), fl), c, furM, .03);
    else if (B === "poodle") { add(C([.38, -.5, -.25], [.5, -.25, -.25], .04), c, furM, .03); add(fur(S([.52, -.2, -.25], .12), 2), c, furM, .02); }
    else if (B === "corgi") add(S([.46, -.55, -.25], .08), c, furM, .03);
    else { add(fur(RC([.34, -.62, -.25], [.6, -.42, -.22], .075, .07), fl), c, furM, .04); add(fur(RC([.6, -.42, -.22], [.62, -.12, -.2], .07, .05), fl), c, furM, .04); }
    // höfuð
    let headP = paint(c, { face: hy - .08, eye: [.19, hy + .05] });
    if (B === "husky") headP = `mix(${headP},${WHITE},smoothstep(.02,-.02,p.y-${f(hy + .02)}+.25*abs(p.x)-.05*smoothstep(.12,.0,abs(p.x))*smoothstep(.0,.3,p.y))*step(-.1,p.z))`;
    else if (whiteFace) headP = `mix(${headP},${WHITE},max(smoothstep(.06,.03,abs(p.x)-.02*(p.y-${f(hy)}))*step(p.y,${f(hy + .32)})*step(.1,p.z),smoothstep(-.02,-.06,p.y-${f(hy - .06)})))`;
    headP = `mix(${headP},${col("#FF8FA3")},${blush(.28, hy - .1)})`;
    add(fur(U(.06, E([0, hy, 0], [.5, .44, .42]), B === "poodle" ? `(${S([0, hy + .4, -.04], .2)})` : "1e3"), B === "poodle" ? 2 : fl), headP, B === "poodle" ? [8, .1, 0, 0] : furM, .006);
    // trýni
    const snoutC = B === "pug" ? col("#3A3133") : whiteFace || light ? WHITE : col(shade(ch, 1.18));
    add(E([0, hy - .13, .3], [B === "pug" ? .2 : .2, B === "pug" ? .13 : .14, B === "pug" ? .12 : .17]), snoutC, MAT.cloth, .05);
    add(E([0, hy - .06, .47 - (B === "pug" ? .04 : 0)], [.07, .05, .04]), INK, MAT.gloss, .01);
    smile(hy - .14, .47 - (B === "pug" ? .04 : 0), .045);
    tongue(hy - .23, .42);
    eyes(.19, hy + .06, sz([0, hy, 0], [.5, .44, .42], .19, hy + .06) - .025, B === "pug" ? .085 : .075, B === "husky" ? "#5AA9E6" : null);
    if (B === "pug") add(U(.01, ARC([0, hy + .16, .42], .1, .01, 40, "p", rot(-20, 0, 0)), ARC([0, hy + .21, .4], .08, .01, 40, "p", rot(-25, 0, 0))), col(shade(ch, .8)), MAT.cloth, .01);
    // eyru
    const earC = earK === "up" || earK === "semi" ? c : earK === "puff" ? c : c2;
    if (earK === "up") { add(ear([.27, hy + .3, -.05], [.36, hy + .62, -.05], .14, .025), earC, furM, .04); add(ear([.27, hy + .32, .0], [.34, hy + .56, .0], .07, .015, 3), PINK, MAT.cloth, .01); }
    else if (earK === "semi") { add(ear([.27, hy + .3, -.05], [.36, hy + .54, -.04], .13, .03), c, furM, .04); add(ear([.27, hy + .32, .0], [.34, hy + .5, .0], .065, .015, 3), PINK, MAT.cloth, .01); }
    else if (earK === "fold") add(E([.3, hy + .3, .08], [.11, .07, .05], "q", rot(0, 0, -30)), col(shade(ch, .45)), MAT.cloth, .03);
    else if (earK === "puff") add(fur(E([.45, hy - .1, -.02], [.14, .2, .12], "q"), 2), c, [8, .1, 0, 0], .03);
    else if (earK === "long") add(fur(E([.45, hy - .12, -.02], [.11, .28, .08], "q", rot(0, 0, 12)), B === "spaniel" ? 1 : 0), earC, furM, .03);
    else add(E([.44, hy + .02, -.02], [.11, .23, .07], "q", rot(0, 0, 24)), earC, furM, .03);
  }

  else if (kind === "cat") {
    const siam = B === "siamese", pt = col("#5A4034");
    const hy = .1;
    const eyeC = { siamese: "#5AA9E6", persian: "#E08E2B", mainecoon: "#8BBF3F", sphynx: "#8BBF3F" }[B] || "#9BBF3F";
    let bodyP = paint(c, { sock: -.7 });
    if (siam) bodyP = `mix(${bodyP},${pt},smoothstep(-.7,-.82,p.y))`;
    add(fur(U(.08, E([0, -.5, -.08], [.4, .36, .34]), E([-.15, -.82, .15], [.11, .08, .13]), E([.15, -.82, .15], [.11, .08, .13])), fl), bodyP, furM, .006);
    add(fur(`(${RC([.36, -.72, -.2], [.62, -.45, -.1], .065 + fl * .02, .06 + fl * .02)})`, fl), siam ? pt : c, furM, .03);
    add(fur(`(${RC([.62, -.45, -.1], [.6, -.08, -.12], .06 + fl * .02, .07 + fl * .02)})`, fl), siam ? pt : c, furM, .03);
    let headP = paint(c, { face: hy - .08, eye: [.2, hy + .04] });
    if (siam) headP = `mix(${headP},${pt},smoothstep(.3,.12,length(vec2(p.x*.9,(p.y-${f(hy - .06)})*1.1)))*step(.0,p.z)*.8)`;
    if (pat === "stripes") headP = `mix(${headP},${c2},step(.25,p.y-${f(hy)})*smoothstep(.4,.6,sin(p.x*40.))*.8)`;
    headP = `mix(${headP},${col("#FF8FA3")},${blush(.28, hy - .1)})`;
    add(fur(E([0, hy, 0], [.54, .44, .42]), fl), headP, furM, .006);
    // eyru
    const earC = siam ? pt : c;
    if (B === "fold") add(E([.26, hy + .34, .04], [.12, .07, .06], "q", rot(-30, 0, -25)), earC, furM, .04);
    else {
      const big = B === "sphynx" ? 1.3 : B === "persian" ? .75 : 1;
      add(ear([.28, hy + .26, -.04], [.36 + .04 * big, hy + .26 + .34 * big, -.04], .15 * big, .02), earC, furM, .04);
      add(ear([.28, hy + .3, .02], [.35 + .03 * big, hy + .26 + .26 * big, .02], .08 * big, .012, 3), PINK, MAT.cloth, .01);
      if (B === "mainecoon") add(C([.42, hy + .6, -.04], [.44, hy + .72, -.04], .012, "q"), c, furM, .02);
    }
    // andlit
    add(E([0, hy - .05, .41], [.05, .035, .03]), col("#FF8FA3"), MAT.gloss, .015);
    add(U(.01, ARC([-.035, hy - .1, .42], .035, .009, 60, "p", rot(-10, 0, 0)), ARC([.035, hy - .1, .42], .035, .009, 60, "p", rot(-10, 0, 0))), INK, MAT.clay, .004);
    eyes(.2, hy + .05, sz([0, hy, 0], [.54, .44, .42], .2, hy + .05) - .025, B === "persian" ? .085 : .078, eyeC);
    [[.06, .02], [-.04, -.02]].forEach(([dy, a]) => add(C([.2, hy - .08 + dy, .34], [.5, hy - .06 + dy * 2.2 + a, .3], .006, "q"), siam ? WHITE : col(shade(ch, light ? .7 : .55)), MAT.clay, .004));
    if (B === "sphynx") add(U(.01, ARC([0, hy + .2, .41], .1, .008, 40, "p", rot(-30, 0, 0)), ARC([0, hy + .26, .38], .08, .008, 40, "p", rot(-36, 0, 0))), col(shade(ch, .82)), MAT.cloth, .01);
  }

  else if (kind === "rabbit") {
    const hy = .06;
    add(fur(U(.08, E([0, -.52, -.06], [.42, .34, .34]), E([-.17, -.83, .15], [.13, .07, .14]), E([.17, -.83, .15], [.13, .07, .14])), fl), paint(c, { sock: -.72 }), furM, .006);
    add(fur(S([.42, -.62, -.2], .13 + fl * .02), 1), WHITE, [8, .1, 0, 0], .03);
    if (B === "lionhead") add(fur(E([0, hy + .02, -.08], [.6, .55, .4]), 2), c2, [8, .1, 0, 0], .03);
    add(fur(E([0, hy, 0], [.46, .41, .4]), B === "lionhead" ? 0 : fl), `mix(${paint(c, { eye: [.18, hy + .04] })},${col("#FF8FA3")},${blush(.26, hy - .12)})`, furM, .006);
    if (B === "lop") { add(E([.42, hy - .12, .0], [.11, .3, .08], "q", rot(0, 0, 14)), c, furM, .03); add(E([.43, hy - .14, .07], [.05, .22, .03], "q", rot(0, 0, 14)), PINK, MAT.cloth, .01); }
    else { add(E([.16, hy + .58, -.05], [.1, .32, .07], "q", rot(0, 0, -10)), c, furM, .03); add(E([.16, hy + .56, .01], [.05, .25, .03], "q", rot(0, 0, -10)), PINK, MAT.cloth, .01); }
    add(E([0, hy - .08, .4], [.05, .035, .03]), col("#FF8FA3"), MAT.gloss, .015);
    add(U(.01, ARC([-.03, hy - .13, .4], .03, .009, 60, "p", rot(-10, 0, 0)), ARC([.03, hy - .13, .4], .03, .009, 60, "p", rot(-10, 0, 0))), INK, MAT.clay, .004);
    add(BX([0, hy - .2, .37], [.035, .035, .01], .01, "p", rot(-20, 0, 0)), WHITE, MAT.gloss, .004);
    eyes(.18, hy + .05, sz([0, hy, 0], [.46, .41, .4], .18, hy + .05) - .022, .072);
  }

  else if (kind === "hamster") {
    if (B === "guinea") {
      add(fur(E([0, -.32, -.05], [.62, .44, .42]), 1), `mix(mix(${paint(c, { eye: [.2, -.12] })},${c2},smoothstep(.02,-.02,length(p.xy-vec2(-.35,-.05))-.22)),${col("#FFF4E3")},smoothstep(-.4,-.6,p.y)*step(.0,p.z))`, [8, .1, 0, 0], .006);
      add(fur(U(.03, S([-.1, .1, .1], .1), S([0, .14, .12], .11), S([.1, .1, .1], .1)), 1), c2, [8, .1, 0, 0], .02);
      add(E([.4, .02, .02], [.08, .06, .04], "q", rot(0, 30, -20)), PINK, MAT.cloth, .02);
      eyes(.21, -.12, .33, .07);
      add(E([0, -.24, .41], [.04, .03, .03]), col("#FF8FA3"), MAT.gloss, .015);
      smile(-.29, .41, .04);
      add(E([-.22, -.74, .2], [.09, .05, .08]), col(shade(ch, .8)), MAT.cloth, .02);
      add(E([.22, -.74, .2], [.09, .05, .08]), col(shade(ch, .8)), MAT.cloth, .02);
    } else if (B === "mouse") {
      add(RC([.3, -.68, -.2], [.62, -.55, -.15], .025, .015), PINK, MAT.clay, .02);
      add(RC([.62, -.55, -.15], [.66, -.2, -.15], .015, .01), PINK, MAT.clay, .02);
      add(U(.08, E([0, -.48, -.05], [.4, .36, .32]), E([0, -.02, .02], [.4, .36, .36])), `mix(${paint(c, { eye: [.17, .0] })},${col("#FF8FA3")},${blush(.24, -.13)})`, MAT.cloth, .006);
      add(E([.33, .3, -.06], [.2, .2, .05], "q"), c, MAT.cloth, .03); add(E([.33, .3, -.02], [.13, .13, .03], "q"), PINK, MAT.cloth, .01);
      add(E([0, -.08, .37], [.05, .04, .04]), col("#FF8FA3"), MAT.gloss, .02);
      smile(-.15, .37, .035);
      eyes(.17, .02, .3, .07);
      [[.03], [-.03]].forEach(([dy]) => add(C([.12, -.08 + dy, .34], [.42, -.06 + dy * 2.2, .28], .005, "q"), col(shade(ch, .6)), MAT.clay, .004));
      add(E([.15, -.82, .15], [.08, .05, .08], "q"), PINK, MAT.cloth, .02);
    } else {
      add(U(.1, E([0, -.34, -.04], [.62, .52, .48])), `mix(mix(${paint(c, { eye: [.2, -.1] })},${col("#FFF4E3")},smoothstep(.3,.18,length(vec2(p.x*.9,(p.y+.5)*.9)))*step(.0,p.z)),${col("#FF8FA3")},smoothstep(.12,0.,length(q.xy-vec2(.34,-.26)))*step(.1,p.z)*.55)`, [8, .1, 0, 0], .006);
      add(E([.37, .12, -.02], [.1, .1, .06], "q"), c, MAT.cloth, .03); add(E([.37, .12, .02], [.055, .055, .03], "q"), PINK, MAT.cloth, .01);
      add(E([.13, -.64, .3], [.07, .05, .06], "q"), col(shade(ch, .8)), MAT.cloth, .02);
      eyes(.2, -.08, .4, .07);
      add(E([0, -.2, .47], [.04, .03, .03]), col("#FF8FA3"), MAT.gloss, .015);
      smile(-.26, .47, .04);
    }
  }

  else if (kind === "bird") {
    const cock = B === "cockatiel", hen = B === "hen", parrot = B === "parrot";
    const wingC = parrot ? col("#FF6B4A") : c2;
    if (parrot) { add(E([.18, -.8, -.25], [.08, .25, .03], "p", rot(0, 0, 25)), c2, MAT.cloth, .02); add(E([.27, -.78, -.22], [.07, .25, .03], "p", rot(0, 0, 38)), col("#FFC845"), MAT.cloth, .02); }
    else if (hen) { add(E([-.42, -.1, -.2], [.1, .3, .06], "p", rot(0, 0, 35)), c2, MAT.cloth, .03); add(E([-.5, -.22, -.15], [.1, .28, .06], "p", rot(0, 0, 55)), c2, MAT.cloth, .03); }
    else add(E([-.45, -.45, -.2], [.1, .25, .04], "p", rot(0, 0, 55)), c2, MAT.cloth, .02);
    let bp = `mix(${paint(c, {})},${WHITE},smoothstep(.3,.15,length(vec2(p.x-.03,(p.y+.38)*.9)))*step(.0,p.z)*.6)`;
    if (B === "budgie") bp = `mix(${bp},${col("#FFE27A")},smoothstep(.0,.08,p.y-.08)*step(.1,p.z))`;
    if (cock) bp = `mix(${bp},${col("#FFE27A")},smoothstep(.0,.08,p.y-.0)*step(.1,p.z))`;
    add(U(.12, E([0, -.3, 0], [.56, .55, .48]), E([0, .08, .05], [.42, .38, .38])), bp, MAT.cloth, .006);
    add(E([.5, -.32, .08], [.1, .26, .1], "q", rot(0, 20, -18)), wingC, MAT.cloth, .03);
    if (parrot) add(U(.02, E([0, -.02, .42], [.1, .1, .1]), RC([0, -.02, .48], [0, -.18, .5], .07, .02)), col("#3A3133"), MAT.gloss, .02);
    else add(RC([0, -.04, .4], [0, -.08, .55], .07, .012), col("#FFB43A"), MAT.gloss, .02);
    eyes(.19, .12, sz([0, .08, .05], [.42, .38, .38], .19, .12) - .02, .07);
    if (cock) add(E([.3, -.03, .3], [.08, .07, .04], "q"), col("#FF9F45"), MAT.cloth, .02);
    else add(E([.3, -.04, .3], [.08, .05, .03], "q"), col("#FF8FA3"), MAT.cloth, .03);
    if (B === "budgie") add(E([.06, .42, .05], [.07, .1, .05], "p", rot(0, 0, -20)), c2, MAT.cloth, .03);
    if (parrot) add(U(.04, E([-.02, .48, .0], [.06, .16, .05], "p", rot(0, 0, 20)), E([.12, .48, .0], [.06, .16, .05], "p", rot(0, 0, -25))), c2, MAT.cloth, .03);
    if (cock) add(U(.03, RC([.0, .38, 0], [-.06, .74, -.05], .05, .015), RC([.1, .38, 0], [.12, .7, -.05], .05, .015)), col("#FFC845"), MAT.cloth, .02);
    if (hen) { add(U(.03, S([-.06, .45, .05], .08), S([.06, .5, .05], .09), S([.18, .45, .05], .08)), col("#E8413B"), MAT.gloss, .02); add(E([0, -.2, .44], [.05, .07, .04]), col("#E8413B"), MAT.gloss, .02); }
    add(U(.01, C([-.12, -.82, .1], [-.12, -.92, .14], .025), C([.18, -.82, .1], [.18, -.92, .14], .025)), col("#FFB43A"), MAT.clay, .02);
  }

  else if (kind === "fish") {
    const puff = B === "puffer", betta = B === "betta", clown = B === "clown";
    let fp = paint(c, {});
    if (clown) fp = `mix(mix(${c},${INK},step(abs(abs(p.x+.06+.0)-.16),.075)),${WHITE},step(abs(abs(p.x+.06)-.16),.055))`;
    fp = `mix(${fp},${WHITE},smoothstep(-.05,-.2,p.y)*.45)`;
    if (puff) {
      add(S([0, 0, 0], .42), fp, MAT.gloss, .006);
      for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2; add(RC([Math.cos(t) * .38, Math.sin(t) * .38, .05], [Math.cos(t) * .56, Math.sin(t) * .56, .05], .05, .008), c2, MAT.clay, .02); }
      add(E([-.5, 0, 0], [.08, .16, .03]), c2, MAT.clay, .03);
    } else {
      add(E([0, 0, 0], [.46, .32, .22]), fp, MAT.gloss, .006);
      if (betta) {
        add(`(${E([-.55, 0, 0], [.3, .5, .03])}+.01*sin(p.y*30.))`, c2, MAT.gloss, .03);
        add(`(${E([-.05, .32, 0], [.3, .16, .025])}+.01*sin(p.x*30.))`, c2, MAT.gloss, .03);
        add(`(${E([-.05, -.34, 0], [.28, .18, .025])}+.01*sin(p.x*30.))`, c2, MAT.gloss, .03);
      } else {
        add(E([-.55, 0, 0], [.16, .22, .03], "p", rot(0, 0, 0)), c2, MAT.gloss, .04);
        add(E([-.02, .3, 0], [.18, .1, .025], "p", rot(0, 0, -10)), c2, MAT.gloss, .03);
      }
    }
    if (puff) { eyes(.15, .08, .36, .075); add(E([.22, -.06, .34], [.06, .035, .02], "q"), col("#FF8FA3"), MAT.cloth, .03); add(ARC([0, -.12, .41], .05, .011, 40), INK, MAT.clay, .004); }
    else { add(E([.26, .06, .17], [.07, .08, .06]), INK, MAT.eye, .004);
    add(S([.24, .1, .22], .022), WHITE, MAT.gloss, .002);
    add(E([.24, -.08, .19], [.05, .03, .02]), col("#FF8FA3"), MAT.cloth, .03);
    add(E([.18, -.08, .2], [.05, .07, .02], "p", rot(0, 0, -30)), c2, MAT.gloss, .03); }
  }

  else if (kind === "turtle") {
    const sk = col("#9CD68B");
    add(U(.05, E([.55, -.2, .05], [.25, .24, .24]), C([.3, -.4, .0], [.5, -.25, .05], .13)), `mix(${sk},${col("#FF8FA3")},smoothstep(.07,0.,length(p.xy-vec2(.5,-.3)))*.6)`, MAT.cloth, .006);
    add(U(.04, E([-.32, -.68, .16], [.13, .1, .13]), E([.28, -.68, .16], [.13, .1, .13]), E([-.56, -.52, -.05], [.11, .08, .1])), sk, MAT.cloth, .02);
    const hex = `smoothstep(.02,.0,abs(fract(atan(p.x,p.z)*1.2)-.5)-.47)`;
    add(AND(.04, E([-.08, -.42, 0], [.6, .55, .48]), `(-.5-p.y)`), `mix(${paint(c, {})},${col(shade(ch, .7))},clamp(smoothstep(.015,.0,abs(length(vec2(p.x+.08,(p.y+.1)*1.4))-.32))+smoothstep(.015,0.,abs(fract((atan(p.x+.08,p.y+.1)+3.1416)*.95)-.5)-.46)*step(.32,length(vec2(p.x+.08,(p.y+.1)*1.4))),0.,1.))`, MAT.gloss, .006);
    add(AND(.02, E([-.08, -.52, 0], [.64, .12, .52]), `(abs(p.y+.52)-.06)`), c2, MAT.cloth, .01);
    eyes(.48, -.12, .26, .055);
    add(ARC([.56, -.26, .28], .04, .008, 40, "p", rot(-10, 30, 0)), INK, MAT.clay, .004);
  }

  else if (kind === "horse") {
    const uni = B === "unicorn", pony = B === "pony", isl = B === "icelandic";
    const mc = uni ? col("#B79CFF") : c2;
    const rainbow = `mix(mix(mix(${col("#FF7BB5")},${col("#FFC845")},step(.2,fract(p.y*2.2+p.x))),${col("#7BC96F")},step(.4,fract(p.y*2.2+p.x))),${col("#7BD3FF")},step(.7,fract(p.y*2.2+p.x)))`;
    const maneC = uni ? rainbow : mc;
    const hy = .14;
    add(fur(RC([.4, -.6, -.25], [.6, -.85, -.2], .1, .14), isl ? 2 : 1), maneC, [8, .1, 0, 0], .03);
    add(U(.08, E([0, -.55, -.08], [.4, .3, .32]), RC([-.17, -.6, .1], [-.17, -.84, .16], .1, .095), RC([.17, -.6, .1], [.17, -.84, .16], .1, .095)), `mix(${paint(c, { sock: -.68 })},${col(shade(ch, light ? .6 : .5))},smoothstep(-.82,-.86,p.y))`, MAT.cloth, .006);
    // fax aftan við
    add(fur(isl || pony ? U(.06, ...[[.18, hy + .32], [.3, hy + .18], [.36, hy + .0], [.34, hy - .2]].map(([x, y]) => S([x, y, -.22], isl ? .16 : .13))) : E([.22, hy + .02, -.2], [.18, .42, .14], "p", rot(0, 0, -15)), isl ? 2 : 1), maneC, [8, .1, 0, 0], .03);
    add(U(.04, E([0, hy, 0], [.42, .4, .38]), E([0, hy - .22, .2], [.28, .2, .24])), `mix(mix(${paint(c, { eye: [.18, hy + .04] })},${col(light ? "#F3EEE6" : shade(ch, 1.22))},smoothstep(.0,-.06,p.y-${f(hy - .14)})*step(.0,p.z)),${col("#FF8FA3")},${blush(.3, hy - .1)})`, MAT.cloth, .006);
    if (!light && pat !== "patch") add(E([0, hy + .16, .36], [.03, .1, .02], "p", rot(-30, 0, 0)), WHITE, MAT.cloth, .02);
    add(E([.1, hy - .2, .42], [.03, .04, .02], "q", rot(-30, 0, 0)), col(shade(light ? "#F3EEE6" : shade(ch, 1.22), .55)), MAT.cloth, .01);
    add(ARC([0, hy - .3, .38], .07, .01, 40, "p", rot(-40, 0, 0)), INK, MAT.clay, .004);
    add(ear([.22, hy + .3, -.02], [.3, hy + (pony ? .52 : .6), -.02], .1, .02), c, MAT.cloth, .03);
    add(ear([.22, hy + .32, .03], [.28, hy + (pony ? .47 : .54), .03], .05, .01, 3), PINK, MAT.cloth, .01);
    add(fur(isl ? U(.05, S([-.12, hy + .36, .14], .12), S([.04, hy + .38, .16], .13), S([.14, hy + .32, .12], .1)) : pony ? U(.04, S([-.08, hy + .36, .14], .1), S([.08, hy + .36, .14], .1)) : E([-.04, hy + .32, .16], [.14, .09, .1], "p", rot(0, 0, 20)), isl ? 2 : 1), maneC, [8, .1, 0, 0], .02);
    eyes(.18, hy + .07, .32, uni ? .08 : .072);
    if (uni) add(`(${RC([0, hy + .38, .12], [0, hy + .78, .2], .06, .01)}+.008*sin(p.y*90.))`, col("#FFD86B"), MAT.metal, .02);
  }

  else if (kind === "pot") {
    add(U(.03, AND(.02, `(length(p.xz)-.5)`, `(abs(p.y+.2)-.38)`)), col("#13A26B"), MAT.gloss, .02);
    add(U(.02, BX([-.6, -.02, 0], [.1, .04, .06], .03), BX([.6, -.02, 0], [.1, .04, .06], .03)), col("#08704C"), MAT.gloss, .01);
    add(AND(.02, `(length(p.xz)-.56)`, `(abs(p.y-.22)-.05)`), col("#3CCB8F"), MAT.gloss, .01);
    add(BX([0, .33, 0], [.08, .06, .08], .04), col("#08704C"), MAT.gloss, .01);
    eyes(.2, -.18, .48, .08);
    add(ARC([0, -.34, .5], .08, .014, 40), WHITE, MAT.clay, .004);
  }
  return O;
}
export const PET_CAM = [0, -.06, 1.02];
