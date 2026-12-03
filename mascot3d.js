// Lukkudýrin í þrívídd: frumsamdir krúttkarakterar, mótaðir úr mjúkum formum.
import { E, S, C, RC, B as BX, T, ARC, U, SUB, AND, MAT, col, rot } from "./av3d.js";

const f = v => { const s = (Math.round(v * 10000) / 10000).toFixed(4); return v < 0 ? `(${s})` : s; };
const v3 = a => `vec3(${f(a[0])},${f(a[1])},${f(a[2])})`;
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))));
  return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
}
const INK = col("#231C22"), WHITE = col("#FFFFFF"), PINK = col("#FF8FA3");
// svg-hnit (0-100) -> heimur
const X = sx => (sx - 50) / 50, Y = sy => (50 - sy) / 50;

export function mascotObjs(type, ch, deco, happy) {
  const O = [];
  const add = (d, c, m = MAT.clay, k = .006) => O.push({ d, c, m, k });
  const c = col(ch), cL = col(shade(ch, 1.35)), cD = col(shade(ch, ch === "#FFFFFF" ? .85 : .78));
  const white = ch === "#FFFFFF";
  // Andlit: stór glansandi augu, roði og munnur. z = framhlið
  const face = (cx, y, z, gap = .2, r = .1, opt = {}) => {
    add(E([gap, y, z - r * .35], [r * .8, r, r * .55], "q", rot(-6, 12, 0)), `mix(${INK},${col("#4F7FA8")},smoothstep(.0,.09,${f(y)}-p.y)*.55)`, MAT.eye, .004);
    add(S([gap - r * .28, y + r * .42, z + r * .1], r * .3, "q"), WHITE, MAT.gloss, .002);
    add(S([gap + r * .3, y - r * .4, z + r * .02], r * .12, "q"), WHITE, MAT.gloss, .002);
    if (!opt.noBlush) add(E([gap + .13, y - .15, z - .045], [.075, .045, .03], "q"), PINK, MAT.cloth, .03);
    if (happy) {
      add(AND(.008, E([cx, y - .13, z - .02], [.1, .1, .05], "p", rot(-10, 0, 0)), `(p.y-${f(y - .13)})`), `mix(${col("#4A1A28")},${col("#FF7B8A")},smoothstep(${f(y - .17)},${f(y - .21)},p.y))`, MAT.gloss, .01);
    } else add(ARC([cx, y - .1, z + .005], .07, .016, 42, "p", rot(-10, 0, 0)), INK, MAT.clay, .004);
  };
  const feet = (y, z, w = .24, cc = c) => add(U(.01, E([-w, y, z], [.15, .08, .14]), E([w, y, z], [.15, .08, .14])), cc, MAT.clay, .03);
  const arms = (y, z) => { add(RC([-.48, y, z], [-.66, y - .14, z + .06], .07, .06), c, MAT.clay, .04); add(RC([.48, y, z], [.68, y + .14, z + .06], .07, .06), c, MAT.clay, .04); };
  let top = .6, neck = null, front = .45;
  switch (type) {
    case "cloud": {
      const puffs = [[30, 58, 16], [44, 44, 18], [60, 42, 17], [72, 56, 15], [50, 64, 22], [34, 70, 12], [68, 70, 12]];
      add(U(.08, ...puffs.map(([x, y, r]) => S([X(x), Y(y), -.05], r / 50 * 1.05))), `mix(${c},${col("#DDE6F5")},smoothstep(.0,-.5,p.y)*${white ? .7 : .25})`, MAT.clay, .006);
      face(X(51), Y(56), .44); top = Y(26); neck = Y(74); front = .44;
      add(U(.01, `(${E([X(30), Y(88), .1], [.035, .055, .035])})`, `(${E([X(70), Y(90), .1], [.035, .055, .035])})`), col("#7BC3FF"), MAT.gloss, .004);
      break;
    }
    case "dragon": {
      add(U(.05, RC([.36, -.6, -.2], [.72, -.36, -.18], .14, .05), RC([.72, -.36, -.18], [.86, -.2, -.18], .05, .015)), c, MAT.clay, .03);
      [[.0, .2, -.32], [-.04, -.1, -.34], [.0, -.4, -.3]].forEach(([x, y, z]) => add(RC([x, y, z], [x, y + .02, z - .14], .06, .01), cL, MAT.clay, .02));
      add(E([.5, -.1, -.1], [.26, .16, .03], "q", rot(0, 0, 30)), cL, MAT.clay, .03);
      add(E([0, -.24, 0], [.54, .58, .48]), `mix(mix(${c},${col(shade(ch, 1.5))},smoothstep(.3,.18,length(vec2(p.x,(p.y+.44)*.9)))*step(.0,p.z)),${cD},smoothstep(.006,.0,abs(fract((p.y+.44)*7.)-.5)-.45)*smoothstep(.32,.18,length(vec2(p.x,(p.y+.44)*.9)))*step(.0,p.z)*.6)`, MAT.clay, .006);
      add(RC([.22, .36, .1], [.32, .56, .02], .06, .015, "q"), col("#FFE7A8"), MAT.gloss, .02);
      face(0, .08, .46); feet(-.82, .12); top = .36; neck = -.56;
      add(U(.01, S([-.06, -.06, .47], .012), S([.06, -.06, .47], .012)), cD, MAT.clay, .004);
      break;
    }
    case "dumpling": {
      add(`(${AND(.1, E([0, -.3, 0], [.7, .58, .55]), `(-.82-p.y)`)}+.012*smoothstep(-.1,.3,p.y)*sin(atan(p.x,p.z)*12.))`, `mix(${c},${col(shade(ch, .92))},smoothstep(.0,.3,p.y))`, MAT.clay, .006);
      add(E([0, .32, 0], [.08, .06, .08]), c, MAT.clay, .04);
      face(0, -.28, .57, .24); top = .38; neck = -.62; front = .57;
      break;
    }
    case "plush": {
      add(U(.06, E([0, -.6, -.02], [.44, .32, .34])), `mix(${c},${cL},smoothstep(.22,.12,length(vec2(p.x,(p.y+.64)*.9)))*step(.0,p.z))`, MAT.cloth, .006);
      arms(-.46, .06); feet(-.86, .14, .28);
      add(U(.04, E([0, .04, 0], [.56, .5, .46]), S([.44, .4, -.04], .2, "q")), `mix(${c},${cL},max(smoothstep(.12,.05,length(q.xy-vec2(.44,.4)))*step(.0,p.z),smoothstep(.2,.14,length(vec2(p.x,(p.y+.16)*1.3)))*step(.2,p.z)))`, MAT.cloth, .006);
      add(E([0, -.12, .44], [.08, .06, .05]), INK, MAT.gloss, .02);
      add(C([0, .52, .18], [0, .46, .34], .006), cD, MAT.cloth, .004);
      face(0, .08, .43, .22, .09, {}); top = .52; neck = -.38;
      break;
    }
    case "ghost": {
      add(`(${U(.1, E([0, .1, 0], [.56, .62, .46]), BX([0, -.4, 0], [.54, .4, .44], .3))}+.035*smoothstep(-.55,-.85,p.y)*sin(p.x*16.))`, `mix(${c},${col("#DDE6F5")},smoothstep(.0,-.7,p.y)*${white ? .6 : .2})`, MAT.clay, .006);
      arms(-.2, .1); face(0, .06, .46); top = .6; neck = -.32;
      break;
    }
    case "sock": {
      add(U(.12, RC([-.1, .6, 0], [-.1, -.3, 0], .32, .34), RC([-.1, -.48, .0], [.46, -.6, .08], .3, .26)), `mix(mix(${c},${WHITE},step(.45,p.y)*step(p.y,.7)*step(.5,fract(p.y*14.))),${WHITE},smoothstep(.36,.42,p.x)*step(p.y,-.3))`, MAT.cloth, .006);
      add(T([-.1, .7, 0], .31, .06), WHITE, MAT.cloth, .03);
      add(E([-.24, .04, .28], [.11, .11, .06]), WHITE, MAT.gloss, .01); add(E([.08, .04, .28], [.11, .11, .06]), WHITE, MAT.gloss, .01);
      add(S([-.22, .02, .33], .055), INK, MAT.eye, .004); add(S([.1, .02, .33], .055), INK, MAT.eye, .004);
      add(S([-.24, .05, .38], .016), WHITE, MAT.gloss, .002); add(S([.08, .05, .38], .016), WHITE, MAT.gloss, .002);
      if (happy) add(AND(.008, E([-.08, -.18, .3], [.1, .1, .05]), `(p.y+.18)`), `mix(${col("#4A1A28")},${col("#FF7B8A")},smoothstep(-.22,-.26,p.y))`, MAT.gloss, .01);
      else add(ARC([-.08, -.16, .33], .07, .016, 42), INK, MAT.clay, .004);
      add(E([-.36, -.1, .26], [.07, .04, .03]), PINK, MAT.cloth, .03); add(E([.2, -.1, .26], [.07, .04, .03]), PINK, MAT.cloth, .03);
      top = .76; neck = null;
      break;
    }
    case "monster": {
      add(`(${E([0, -.18, 0], [.62, .62, .54])}+.06*(vnoise(p*8.)-.5))`, c, [8, .1, 0, 0], .006);
      add(U(.01, RC([.3, .32, .05], [.38, .6, -.02], .08, .02, "q")), col("#FFF4DC"), MAT.gloss, .02);
      face(0, -.08, .5, .22, .11); feet(-.84, .1, .24, cD);
      add(U(.004, RC([-.05, -.24, .5], [-.05, -.3, .51], .02, .004), RC([.05, -.24, .5], [.05, -.3, .51], .02, .004)), WHITE, MAT.gloss, .004);
      top = .44; neck = -.64; front = .52;
      break;
    }
    case "star": {
      add(`(length(max(vec2(sdStar(p.xy-vec2(0,-.04),.78),abs(p.z)-.14),0.))+min(max(sdStar(p.xy-vec2(0,-.04),.78),abs(p.z)-.14),0.)-.12)`, c, MAT.gloss, .006);
      face(0, 0, .26, .18, .09); top = .76; neck = null; front = .26;
      add(`(length(max(vec2(sdStar(p.xy-vec2(.72,.66),.08),abs(p.z)-.02),0.))-.02)`, c, MAT.gloss, .004);
      break;
    }
    case "slime": {
      add(`(${U(.25, E([0, -.42, 0], [.66, .44, .5]), RC([0, -.2, 0], [0, .62, -.04], .42, .03))}+.015*sin(p.x*9.+p.y*6.))`, `mix(${c},${cL},smoothstep(.4,.0,length(p.xy-vec2(-.25,.0)))*.5)`, [70, .9, 0, .8], .006);
      add(E([0, -.84, 0], [.7, .08, .55]), c, [70, .9, 0, .8], .02);
      face(X(51), Y(62), .48); top = .6; neck = null; front = .48;
      break;
    }
    case "mushroom": {
      add(U(.05, RC([0, -.8, 0], [0, -.15, 0], .34, .3)), col("#FFF4E3"), MAT.clay, .006);
      add(AND(.08, E([0, .12, -.02], [.8, .66, .66]), `(-.02-p.y)`), `mix(${c},${WHITE},smoothstep(.13,.1,length(fract(vec2(atan(p.x,p.z)*1.2,p.y*2.6)+vec2(.1,.0))-.5)))`, MAT.gloss, .006);
      face(0, -.34, .33, .14, .085); top = .74; neck = null; front = .33;
      feet(-.84, .12, .16, col("#F0DCC0"));
      break;
    }
    case "toast": {
      add(U(.14, BX([0, -.38, 0], [.56, .5, .14], .1), E([-.36, .3, 0], [.32, .32, .19]), E([.36, .3, 0], [.32, .32, .19]), E([0, .4, 0], [.32, .32, .19])), `mix(${col("#C98A4B")},mix(${c},${WHITE},.35),smoothstep(.17,.21,p.z))`, MAT.clay, .006);
      add(BX([0, .18, .17], [.2, .12, .03], .04), col("#FFD45C"), MAT.gloss, .01);
      face(0, -.16, .25, .22); feet(-.94, .05, .22, col("#C98A4B")); top = .72; neck = null; front = .25;
      break;
    }
    default: { // pot
      add(AND(.03, `(length(p.xz)-.6)`, `(abs(p.y+.3)-.5)`), c, MAT.gloss, .02);
      add(U(.02, BX([-.68, .05, 0], [.1, .05, .07], .04), BX([.68, .05, 0], [.1, .05, .07], .04)), cD, MAT.gloss, .01);
      add(AND(.02, `(length(p.xz)-.66)`, `(abs(p.y-.26)-.06)`), cL, MAT.gloss, .01);
      add(BX([0, .4, 0], [.1, .07, .1], .05), cD, MAT.gloss, .01);
      face(0, -.18, .6, .22, .1); top = .5; neck = null; front = .6;
      break;
    }
  }
  // Skraut
  const t = top;
  switch (deco) {
    case "bow": add(U(.02, E([.2, t - .02, .1], [.13, .08, .06], "p", rot(0, 0, 25)), E([.44, t - .14, .1], [.13, .08, .06], "p", rot(0, 0, 25))), col("#FF6B9A"), MAT.gloss, .01); add(S([.32, t - .08, .14], .05), col("#E04A7C"), MAT.gloss); break;
    case "crown": add(U(.02, AND(.01, `(length(p.xz-vec2(0,0))-.24)`, `(abs(p.y-${f(t + .02)})-.06)`), ...[-1, 0, 1].map(i => RC([i * .18, t + .02, .14 - Math.abs(i) * .04], [i * .2, t + .26 - Math.abs(i) * .06, .14 - Math.abs(i) * .04], .06, .015))), col("#FFC845"), MAT.metal, .006); add(S([0, t + .02, .25], .035), col("#FF6B4A"), MAT.gloss); break;
    case "chef": add(U(.05, AND(.02, `(length(p.xz)-.26)`, `(abs(p.y-${f(t + .06)})-.08)`), S([-.14, t + .22, 0], .14), S([.14, t + .22, 0], .14), S([0, t + .3, 0], .17)), WHITE, MAT.cloth, .01); break;
    case "party": add(RC([0, t - .02, 0], [0, t + .44, 0], .18, .012), `mix(${col("#2F7DF6")},${col("#FFC845")},step(.6,fract(p.y*6.)))`, MAT.clay, .01); add(S([0, t + .46, 0], .07), col("#FFC845"), MAT.clay); break;
    case "flower": for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(S([.28 + Math.cos(a) * .08, t - .04 + Math.sin(a) * .08, .2], .065), col("#FFB3D1"), MAT.clay); } add(S([.28, t - .04, .25], .05), col("#FFC845"), MAT.clay); break;
    case "leaf": add(C([0, t - .04, 0], [.04, t + .18, 0], .02), col("#4E9A3A"), MAT.clay, .01); add(E([.18, t + .2, 0], [.16, .07, .03], "p", rot(0, 0, 25)), col("#7BC96F"), MAT.clay, .01); break;
    case "scarf": if (neck != null) { add(T([0, neck, 0], .46, .07, "p", rot(-6, 0, 0)), `mix(${col("#FF6B5A")},${WHITE},step(.6,fract(atan(p.x,p.z)*2.)))`, MAT.cloth, .02); add(RC([.26, neck - .04, .4], [.32, neck - .3, .44], .07, .06), col("#E8413B"), MAT.cloth, .02); } break;
  }
  return O;
}
export const MASCOT_CAM = [0, .02, 1.1];
