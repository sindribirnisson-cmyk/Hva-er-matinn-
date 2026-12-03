// Alvöru þrívídd: fígúrurnar eru „mótaðar“ úr mjúkum formum (eins og leir) og lýstar með
// stúdíóljósi í skjákortinu. Hver fígúra er teiknuð einu sinni og geymd sem mynd.
// Ef síminn ræður ekki við þetta birtist áfram gamla teikningin (SVG).

// ---------- Hjálparföll fyrir GLSL ----------
const f = v => { const s = (Math.round(v * 10000) / 10000).toFixed(4); return v < 0 ? `(${s})` : s; };
const v3 = (a) => `vec3(${f(a[0])},${f(a[1])},${f(a[2])})`;
const hex = h => { if (h.length === 4) h = "#" + [...h.slice(1)].map(c => c + c).join(""); const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
export const col = h => v3(hex(h));
// Snúningur (gráður) um x, y, z -> mat3 sem fer úr heimi yfir í hlut
export function rot(rx = 0, ry = 0, rz = 0) {
  const [a, b, c] = [rx, ry, rz].map(d => d * Math.PI / 180);
  const Rx = [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]];
  const Ry = [[Math.cos(b), 0, Math.sin(b)], [0, 1, 0], [-Math.sin(b), 0, Math.cos(b)]];
  const Rz = [[Math.cos(c), -Math.sin(c), 0], [Math.sin(c), Math.cos(c), 0], [0, 0, 1]];
  const mul = (A, B) => A.map((r, i) => B[0].map((_, j) => r.reduce((s, _, k) => s + A[i][k] * B[k][j], 0)));
  const M = mul(Rz, mul(Ry, Rx)); // heimur = M * hlutur -> hlutur = M^T * heimur
  // GLSL mat3 er dálkaraðað: mat3(c0,c1,c2). M^T sem dálkar = raðir M.
  return `mat3(${M.map(r => r.map(f).join(",")).join(",")})`;
}
// Form. P er breytan (p eða q = spegluð um miðju)
export const E = (c, r, P = "p", M) => `sdE(${M ? `${M}*(${P}-${v3(c)})` : `${P}-${v3(c)}`},${v3(r)})`;
export const S = (c, r, P = "p") => `(length(${P}-${v3(c)})-${f(r)})`;
export const C = (a, b, r, P = "p") => `sdC(${P},${v3(a)},${v3(b)},${f(r)})`;
export const RC = (a, b, r1, r2, P = "p") => `sdRC(${P},${v3(a)},${v3(b)},${f(r1)},${f(r2)})`;
export const B = (c, b, r, P = "p", M) => `sdB(${M ? `${M}*(${P}-${v3(c)})` : `${P}-${v3(c)}`},${v3(b)},${f(r)})`;
// Bogi (hluti af kleinuhring) í xy-fleti, opinn niður: ra = radíus boga, rb = þykkt, an = hálfur bogi í gráðum
export const ARC = (c, ra, rb, an, P = "p", M) => { const t = an * Math.PI / 180; return `sdCT(${M ? `${M}*(${P}-${v3(c)})` : `${P}-${v3(c)}`},vec2(${f(Math.sin(t))},${f(Math.cos(t))}),${f(ra)},${f(rb)})`; };
export const T = (c, R, r, P = "p", M) => `sdT(${M ? `${M}*(${P}-${v3(c)})` : `${P}-${v3(c)}`},${f(R)},${f(r)})`;
export const U = (k, ...ds) => ds.reduce((a, b) => `smin(${a},${b},${f(k)})`);
export const SUB = (k, a, b) => `smax(${a},-(${b}),${f(k)})`;
export const AND = (k, a, b) => `smax(${a},${b},${f(k)})`;

const LIB = `
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float sdE(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-6);}
float sdC(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float sdRC(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1./l2;vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 xv=pa*l2-ba*y;float x2=dot(xv,xv),y2=y*y*l2,z2=z*z*l2;float k=sign(rr)*rr*rr*x2;if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il2-r2;if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il2-r1;return (sqrt(x2*a2*il2)+y*rr)*il2-r1;}
float sdB(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sdT(vec3 p,float R,float r){vec2 q=vec2(length(p.xz)-R,p.y);return length(q)-r;}
float sdCT(vec3 p,vec2 sc,float ra,float rb){p.y=-p.y;p.x=abs(p.x);float k=(sc.y*p.x>sc.x*p.y)?dot(p.xy,sc):length(p.xy);return sqrt(max(dot(p,p)+ra*ra-2.*ra*k,0.))-rb;}
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float spots(vec3 p,float s){vec3 c=floor(p*s),f=fract(p*s)-.5;return smoothstep(.3,.26,length(f))*step(.55,hash(c+7.));}
float sdStar(vec2 p,float r){const float rf=.5;const vec2 k1=vec2(.809016994375,-.587785252292);const vec2 k2=vec2(-k1.x,k1.y);p.x=abs(p.x);p-=2.*max(dot(k1,p),0.)*k1;p-=2.*max(dot(k2,p),0.)*k2;p.x=abs(p.x);p.y-=r;vec2 ba=rf*vec2(-k1.y,k1.x)-vec2(0,1);float h=clamp(dot(p,ba)/dot(ba,ba),0.,r);return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y);}
float sdHeart0(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.35355;return sqrt(min(dot(p-vec2(0,1),p-vec2(0,1)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}
float sdHeart(vec2 p,float s){return sdHeart0(p/s)*s;}
float vnoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;

// Hlutur: { d: fjarlægð (GLSL), c: litur (GLSL vec3), k: mýkt við aðra hluti, m: [gljái-veldi, gljái-styrkur, húð (sss), lakk], b: [x,y,z,r] umlykjandi kúla }
// Efni: leir (mattur, mjúkur gljái), húð, hár (silkimjúkt), plast/gler (mikill gljái)
export const MAT = {
  clay:  [18, .35, 0, 0],
  cloth: [10, .16, 0, 0],
  skin:  [10, .16, 1, 0],
  hair:  [22, .24, 0, 0],
  gloss: [90, 1.2, 0, 1],
  metal: [60, 1.1, 0, .6],
  eye:   [120, 1.6, 0, 1]
};

function build(objs) {
  const lines = (withCol) => objs.map((o, i) => {
    const bnd = o.b ? `if(length(p-${v3(o.b)})-${f(o.b[3])}<d+.08)` : "";
    const k = f(Math.max(o.k ?? .006, .002));
    const sh = o.t ? `vec3 p=p-${v3(o.t)};vec3 q=vec3(abs(p.x),p.yz);` : "";
    return withCol
      ? `${bnd}{${sh}float o=${o.d};float h=clamp(.5+.5*(d-o)/${k},0.,1.);d=mix(d,o,h)-${k}*h*(1.-h);c=mix(c,${o.c},h);m=mix(m,vec4(${(o.m || MAT.clay).map(f).join(",")}),h);}`
      : `${bnd}{${sh}d=smin(d,${o.d},${k});}`;
  }).join("\n");
  return `float map(vec3 p){vec3 q=vec3(abs(p.x),p.yz);float d=1e3;\n${lines(false)}\nreturn d;}
void mat(vec3 p,out vec3 c,out vec4 m){vec3 q=vec3(abs(p.x),p.yz);float d=1e3;c=vec3(1);m=vec4(10,.2,0,0);\n${lines(true)}\n}`;
}

const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const FS = (scene, cam) => `#version 300 es
precision highp float;
out vec4 outc;uniform vec2 R;uniform int Z;
${LIB}
${scene}
// Lykkjur með Z (alltaf 0) svo skjákortið afriti ekki map() mörgum sinnum (hraðari þýðing)
vec3 nor(vec3 p){vec3 n=vec3(0);for(int i=Z;i<4;i++){vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=e*map(p+.0007*e);}return normalize(n);}
float shad(vec3 ro,vec3 rd){float r=1.,t=.02;for(int i=Z;i<48;i++){float h=map(ro+rd*t);r=min(r,5.*h/t);t+=clamp(h,.006,.12);if(r<.002||t>3.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=Z+1;i<=5;i++){float h=.025*float(i)*float(i)*.6;o+=(h-map(p+n*h))*s;s*=.72;}return clamp(1.-1.6*o,0.,1.);}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;
  vec3 ro=vec3(${f(cam[3] ?? cam[0])},${f(cam[4] ?? cam[1])},7.),ta=vec3(${f(cam[0])},${f(cam[1])},0);
  vec3 rd=normalize(vec3(uv*${f(cam[2])},0)+ta-ro);
  float t=4.,hit=0.;
  for(int i=Z;i<140;i++){float h=map(ro+rd*t);if(h<.0004*t){hit=1.;break;}t+=h;if(t>10.)break;}
  if(hit<.5){outc=vec4(0);return;}
  vec3 p=ro+rd*t,n=nor(p),c;vec4 m;mat(p,c,m);
  c=pow(clamp(c,0.,1.),vec3(2.2));
  vec3 L=normalize(vec3(-.4,.62,.9)),F=normalize(vec3(.8,.1,.55)),V=-rd,H=normalize(L+V);
  float nl=dot(n,L),dif=clamp((nl+.25)/1.25,0.,1.),sh=shad(p+n*.003,L),oc=ao(p,n);
  float fil=clamp(dot(n,F),0.,1.),up=.5+.5*n.y,fr=pow(1.-clamp(dot(n,V),0.,1.),3.);
  vec3 amb=mix(vec3(.95,.82,.62),vec3(.78,.86,1.),up);
  vec3 lin=vec3(1.,.95,.9)*1.0*dif*mix(.62,1.,sh)+amb*.52*oc+vec3(.9,.95,1.)*.22*fil*oc;
  // Húð: ljós sem fer inn í húðina og kemur rauðleitt út við skuggaskilin
  float sss=m.z*clamp(.5+.5*nl,0.,1.)*(1.-clamp(nl,0.,1.))*.9;
  lin+=m.z*vec3(1.,.42,.3)*sss*.55;
  vec3 col=c*lin*mix(.8,1.,oc);
  float sp=pow(clamp(dot(n,H),0.,1.),m.x)*m.y*(.35+.65*sh)*(.4+.6*fr+.4);
  col+=vec3(1.,.98,.95)*sp;
  col+=m.w*vec3(1)*smoothstep(.55,.95,dot(reflect(rd,n),normalize(vec3(-.3,.8,.5))))*.35*oc;
  col+=amb*fr*.18*oc;
  col=col/(1.+col*.15);col*=1.0;
  outc=vec4(pow(col,vec3(1./2.2)),1.);
}`;

let GL = null, CV = null, BUF = null;
function gl() {
  if (GL !== null) return GL;
  try {
    CV = document.createElement("canvas");
    GL = CV.getContext("webgl2", { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false }) || false;
    if (GL) { BUF = GL.createBuffer(); GL.bindBuffer(GL.ARRAY_BUFFER, BUF); GL.bufferData(GL.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), GL.STATIC_DRAW); }
  } catch (e) { GL = false; }
  return GL;
}
export const can3d = () => !!gl();

// Teiknar senu í mynd (canvas). cam = [miðja x, miðja y, hálf hæð]
// Teiknar senu í mynd (canvas). cam = [miðja x, miðja y, hálf hæð].
// strips > 1: teiknað í ræmum með hléi á milli, svo síminn frjósi ekki (skilar Promise)
function setup(objs, px, cam) {
  const g = gl(); if (!g) return null;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
  const vs = sh(g.VERTEX_SHADER, VS), fs = sh(g.FRAGMENT_SHADER, FS(build(objs), cam));
  const pr = g.createProgram(); g.attachShader(pr, vs); g.attachShader(pr, fs); g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(pr));
  CV.width = CV.height = px; g.viewport(0, 0, px, px);
  g.useProgram(pr); g.uniform2f(g.getUniformLocation(pr, "R"), px, px); g.uniform1i(g.getUniformLocation(pr, "Z"), 0);
  const al = g.getAttribLocation(pr, "a"); g.bindBuffer(g.ARRAY_BUFFER, BUF); g.enableVertexAttribArray(al); g.vertexAttribPointer(al, 2, g.FLOAT, false, 0, 0);
  g.disable(g.SCISSOR_TEST); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
  return { g, pr, vs, fs };
}
function finish({ g, pr, vs, fs }, px) {
  g.disable(g.SCISSOR_TEST);
  const out = document.createElement("canvas"); out.width = out.height = px;
  out.getContext("2d").drawImage(CV, 0, 0);
  g.deleteProgram(pr); g.deleteShader(vs); g.deleteShader(fs);
  return out;
}
export function renderObjs(objs, px, cam = [0, 0, 1]) {
  const st = setup(objs, px, cam); if (!st) return null;
  st.g.drawArrays(st.g.TRIANGLES, 0, 3);
  return finish(st, px);
}
export async function renderObjsAsync(objs, px, cam = [0, 0, 1], strips = px > 300 ? 4 : 1) {
  const st = setup(objs, px, cam); if (!st) return null;
  const g = st.g, h = Math.ceil(px / strips);
  g.enable(g.SCISSOR_TEST);
  for (let i = 0; i < strips; i++) {
    g.scissor(0, i * h, px, h); g.drawArrays(g.TRIANGLES, 0, 3); g.finish();
    await new Promise(r => setTimeout(r, 0));
  }
  return finish(st, px);
}
