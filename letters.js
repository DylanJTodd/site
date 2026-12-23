/* Words as real objects: each letter is cut from the same lines the tree is made of, has depth, and can be pushed, thrown and turned. */
const EM = 160, PAD = 22, CW = 210, CH = 240, BASE = 172, COLS = 9, ROWS = 9, FONT = 'Brico', INF = 1e20;
export const TXT = [`uniform float uZ,uPix,uDp;layout(location=0) in vec4 aP;/* x,y,em,alpha */layout(location=1) in vec4 aR;/* turns, light */layout(location=2) in vec4 aU;/* cell, width, seed */layout(location=3) in vec3 aC;
out vec2 uv,lp;out float al,em,hot,sd,fz,lit;out vec3 ac;
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);float w=aU.z,x=mix(-.12,w+.12,k.x),y=mix(-.30,1.02,k.y);uv=(aU.xy*vec2(${CW}.,${CH}.)+vec2(${PAD}.+x*${EM}.,${BASE}.-y*${EM}.))/vec2(${CW * COLS}.,${CH * ROWS}.);lp=vec2(x-w*.5,y);
float cx=cos(aR.x),sx=sin(aR.x),cy=cos(aR.y),sy=sin(aR.y),cz=cos(aR.z),sz=sin(aR.z);float fc=cx*cy>=0.?uZ:1.-uZ;fz=uZ;vec3 p=vec3(x-w*.5,y-.34,(fc-.5)*uDp);p=vec3(cy*p.x+sy*p.z,p.y,cy*p.z-sy*p.x);p=vec3(p.x,cx*p.y-sx*p.z,cx*p.z+sx*p.y);p.xy=vec2(cz*p.x-sz*p.y,sz*p.x+cz*p.y);p*=aP.z;p.xy/=1.-p.z/(1100.*uR);
lit=.93+.16*sy*sign(cx*cy)-.10*sx;al=aP.w;em=aP.z;hot=aR.w;sd=aU.w;ac=aC;gl_Position=al<.01?vec4(3.,3.,3.,1.):vec4((aP.xy+p.xy)/uV*2.,0.,1.);}`,
`layout(location=0) out vec4 o;layout(location=1) out vec4 e;in vec2 uv,lp;in float al,em,hot,sd,fz,lit;in vec3 ac;uniform sampler2D uAt;uniform float uPix;
float hs(float x){return fract(sin(x*91.7)*4375.5);}
void main(){float d=texture(uAt,uv).r,fw=max(.5*(length(dFdx(lp))+length(dFdy(lp))),.35/em);float a=clamp(d/fw+.5,0.,1.)*al;if(a<.01)discard;vec3 bone=vec3(.95,.885,.865);float big=smoothstep(46.,120.,em),ht=clamp(lp.y/.74,0.,1.);
if(fz<.995){/* the sides: strands running round the letter */float s=.5+.5*sin(fz*6.2832*(big>.5?5.:3.));vec3 k=ac*mix(.16,.62,fz)*(.35+.65*s)*lit*mix(.62,1.,big);k=mix(k,mix(ac,vec3(1.),.30)*lit,.45*s*fz*big);o=vec4(k,a);e=vec4(ac*(.10+.20*s+.30*hot)*fz*mix(.35,1.,big),a);return;}
float q=d*em/uPix,pr=mix(9.,max(4.2,em/uPix*.026),big),r=(q-.2)/pr,id=floor(r),f=abs(fract(r)-.5)*pr;float ln=1.-smoothstep(pr*.5-1.5,pr*.5-.3,f);ln=mix(1.,ln,big);
float rim=1.-smoothstep(1.1,2.3,q);float an=atan(lp.x,lp.y-.36)/6.2832+.5;float g=fract(uT*(.05+.05*hs(id+sd))+hs(id*3.1+sd*7.)),w=abs(fract(an-g+.5)-.5);float pu=exp(-w*w*190.)*step(.42,hs(id*5.3+sd*2.))*big;
vec3 k=mix(bone*.46,bone,ln)*mix(.86,1.06,ht)*lit;k=mix(k,ac*mix(.55,1.10,ln)*lit,mix(.12,mix(.42,.62,big),smoothstep(.05,1.,ht))+.15*hot);k=mix(k,mix(ac,vec3(1.),.42),max(rim*(.55+.3*hot)*big,pu*.85*ln));
o=vec4(k,a);e=vec4(ac*(rim*(.26+.5*hot)*mix(.5,1.,big)+pu*ln*.95+.05+.12*hot),a);}`];

function edt1(f, o, st, n, v, z, g) { v[0] = 0; z[0] = -INF; z[1] = INF; g[0] = f[o]; for (let q = 1, k = 0, s = 0; q < n; q++) { g[q] = f[o + q * st]; const q2 = q * q; do { const r = v[k]; s = (g[q] - g[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k], t = q - r; f[o + q * st] = g[r] + t * t; } }
export class Letters {
  constructor(gl) {
    this.gl = gl; this.map = new Map(); this.words = []; this.grab = null; const c = this.c = document.createElement('canvas'); c.width = CW; c.height = CH; this.x = c.getContext('2d', { willReadFrequently: true });
    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, CW * COLS, CH * ROWS, 0, gl.RED, gl.FLOAT, new Float32Array(CW * COLS * CH * ROWS).fill(-.2));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.buf = gl.createBuffer(); this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); [4, 4, 4, 3].forEach((s, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 60, i * 16); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null);
    const n = Math.max(CW, CH); this.t = [new Uint16Array(n), new Float64Array(n + 1), new Float64Array(n)]; this.x.font = `700 ${EM}px ${FONT}`; const m = this.x.measureText('Hg'); this.asc = (m.fontBoundingBoxAscent ?? EM * .93) / EM;
  }
  /* one letter's distance to its own edge, so it can be drawn at any size and carry lines inside */
  cell(ch) {
    let g = this.map.get(ch); if (g) return g; const n = this.map.size; if (n >= COLS * ROWS) return this.map.get('o'); const { x, gl } = this; x.clearRect(0, 0, CW, CH); x.font = `700 ${EM}px ${FONT}`; x.fillStyle = '#fff'; x.fillText(ch, PAD, BASE); const px = x.getImageData(0, 0, CW, CH).data, N = CW * CH, a = new Float64Array(N), b = new Float64Array(N);
    for (let i = 0; i < N; i++) { const v = px[i * 4 + 3] / 255; a[i] = v === 1 ? 0 : v === 0 ? INF : Math.max(0, .5 - v) ** 2; b[i] = v === 1 ? INF : v === 0 ? 0 : Math.max(0, v - .5) ** 2; }
    for (const f of [a, b]) { for (let i = 0; i < CW; i++) edt1(f, i, CW, CH, ...this.t); for (let j = 0; j < CH; j++) edt1(f, j * CW, 1, CW, ...this.t); }
    const out = new Float32Array(N); for (let i = 0; i < N; i++) out[i] = (Math.sqrt(b[i]) - Math.sqrt(a[i])) / EM; g = [n % COLS, n / COLS | 0]; gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, g[0] * CW, g[1] * CH, CW, CH, gl.RED, gl.FLOAT, out); this.map.set(ch, g); return g;
  }
  /* read where the page put each letter; the page keeps the layout, the tree draws it */
  add(el, o) {
    const w = this.words.find(q => q.el === el) || { el, L: [] }; Object.assign(w, o); const old = w.L; w.L = []; w.a = 0; w.tx ??= 0; w.ty ??= 0; const size = parseFloat(getComputedStyle(el).fontSize), it = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(); let n;
    while (n = it.nextNode()) for (let i = 0; i < n.data.length; i++) { const ch = n.data[i]; if (!ch.trim()) continue; r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); this.x.font = `700 ${EM}px ${FONT}`; const adv = this.x.measureText(ch).width / EM, k = w.L.length, p = old[k]; w.L.push({ ch, g: this.cell(ch), adv, x: b.left - w.tx + adv * size / 2, y: b.top - w.ty + (this.asc - .34) * size, em: size, ox: p?.ox || 0, oy: p?.oy || 0, vx: 0, vy: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, turn: 0, s: (k * .618 + size * .13) % 1, h: 0 }); }
    const xs = w.L.map(q => q.x), a = Math.min(...xs), z = Math.max(...xs); w.L.forEach((q, i) => { q.u = z > a ? (q.x - a) / (z - a) : .5; q.k = w.L.length > 1 ? i / (w.L.length - 1) : .5; }); if (!this.words.includes(w)) this.words.push(w); return w;
  }
  drop(el) { this.words = this.words.filter(w => w.el !== el); if (this.grab && !this.words.includes(this.grab.w)) this.grab = null; }
  at(x, y) { let best = null, bd = 1; for (const w of this.words) if (w.a > .5) for (const q of w.L) { const d = Math.max(Math.abs(x - q.x - w.tx - q.ox) / (q.em * (q.adv * .5 + .06)), Math.abs(y - q.y - w.ty - q.oy) / (q.em * .52)); if (d < bd) { bd = d; best = { w, q }; } } return best; }
  down(x, y) { const h = this.at(x, y); if (h) this.grab = { ...h, x: x - h.q.ox, y: y - h.q.oy, x0: x, y0: y, px: x, py: y, far: 0 }; return h; }
  move(x, y) { const g = this.grab; if (!g) return; g.px = x; g.py = y; g.far = Math.max(g.far, Math.hypot(x - g.x0, y - g.y0)); }
  up() { const g = this.grab; this.grab = null; return g; }
  step(dt, T, pt, W, yaw, still) {
    for (let n = Math.ceil(dt / .012), i = 0; i < n; i++) this.sub(dt / n, T, pt, W, yaw, still);
  }
  sub(dt, T, pt, W, yaw, still) {
    const g = this.grab;
    for (const w of this.words) { if (w.a < .01) continue; const gi = g && g.w === w ? w.L.indexOf(g.q) : -1; w.L.forEach((q, i) => {
      const X = q.x + w.tx + q.ox, Y = q.y + w.ty + q.oy, held = i === gi; let tx = 0, ty = 0, k = 70, c = 8.5; if (gi >= 0) { const f = held ? 1 : .42 * Math.exp(-(Math.abs(i - gi) - 1) * .9); tx = (g.px - g.x) * f; ty = (g.py - g.y) * f; if (held) { k = 420; c = 34; } }
      q.vx += ((tx - q.ox) * k - q.vx * c) * dt; q.vy += ((ty - q.oy) * k - q.vy * c) * dt; q.ox += q.vx * dt; q.oy += q.vy * dt;
      let ry = (X < W / 2 ? 1 : -1) * (.22 + .40 * Math.abs(.5 - X / W)) + yaw * 1.6, rx = .20, rz = 0, hot = 0; if (!still) { ry += Math.sin(T * .7 + i * .55 + q.em) * .06; rx += Math.sin(T * .9 + i * .8) * .035; }
      if (pt.on && !pt.touch && !g) { const dx = (pt.x - X) / q.em, dy = (pt.y - Y) / q.em, f = Math.exp(-(dx * dx + dy * dy) * 1.5), am = q.em > 80 ? .85 : .42; if (!still) { ry += Math.max(-1, Math.min(1, dx * 1.8)) * f * am; rx += Math.max(-1, Math.min(1, dy * 1.8)) * f * am * .8; } hot = f; } if (held) hot = 1;
      ry += Math.max(-1.1, Math.min(1.1, q.vx / q.em * .20)); rx += Math.max(-.9, Math.min(.9, q.vy / q.em * .20)); rz -= Math.max(-.35, Math.min(.35, q.vx / q.em * .05)); ry += q.turn * 6.28318;
      if (still) { q.rx = rx; q.ry = ry; q.rz = 0; } else for (const [a, v, t] of [['rx', 'wx', rx], ['ry', 'wy', ry], ['rz', 'wz', rz]]) { const K = a === 'ry' && Math.abs(t - q[a]) > 1.6 ? 26 : 60; q[v] += ((t - q[a]) * K - q[v] * 9) * dt; q[a] += q[v] * dt; }
      if (q.turn && Math.abs(q.ry - ry) < .05) { q.ry -= q.turn * 6.28318; q.turn = 0; } q.h += (Math.max(hot, w.hot || 0) - q.h) * (1 - Math.exp(-dt * 7)); }); }
  }
  draw(u, bind, W, H, D, grow) {
    const gl = this.gl, A = []; let big = 0; for (const w of this.words) if (w.a > .01) for (const q of w.L) { const o = q.pose, m = o ? o.m : 0, l = (a, b) => a + (b - a) * m, em = o ? l(q.em, o.em) : q.em, X = q.x + w.tx + q.ox, Y = q.y + w.ty + q.oy; if (o && o.a < .01) continue; A.push(((o ? l(X, o.x) : X) - W / 2) * D, (H / 2 - (o ? l(Y, o.y) - o.up : Y)) * D, em * D, w.a * (o ? o.a : 1), o ? l(q.rx, o.rx) : q.rx, o ? l(q.ry, o.ry) + o.sp : q.ry, o ? l(q.rz, o.rz) : q.rz, o ? l(q.h, o.hot) : q.h, q.g[0], q.g[1], q.adv, q.s, ...w.col(q.u, q)); big = Math.max(big, em * D); }
    const n = A.length / 15; if (!n) return; gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(A), gl.DYNAMIC_DRAW); bind(u.uAt, 0, this.tex); gl.uniform1f(u.uDp, .36 * grow); /* only as many slices as the turn can show */ let sl = 0; for (let i = 0; i < A.length; i += 15) sl = Math.max(sl, A[i + 2] * Math.min(1, Math.abs(Math.sin(A[i + 4])) + Math.abs(Math.sin(A[i + 5])))); const m = Math.max(5, Math.min(big > 90 ? 34 : 14, Math.ceil(sl * .36 * grow / 1.35 / Math.min(D, 1.5)) + 2)); for (let i = 0; i < m; i++) { gl.uniform1f(u.uZ, i / (m - 1)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
  }
}
