/* The lion that Leo stands for, made the way the tree is: long fine strands wrapped round a real body, so it can turn.
   x is forward, y up, z out of its left side. A pose is a handful of joints; every strand is laid over whatever pose it is given. */
export const Q = 28;
const mx = (a, b, t) => a + (b - a) * t, ez = t => t * t * (3 - 2 * t), fr = v => v - Math.floor(v), D = Math.PI / 180, TAU = 2 * Math.PI, cl = (v, a, b) => Math.max(a, Math.min(b, v));
/* a smooth run through joints, each a row of numbers */
const run = (P, n) => { const m = P.length - 1, at = i => P[cl(i, 0, m)]; return Array.from({ length: n }, (_, k) => { const s = Math.min(m - 1e-6, k / (n - 1) * m), i = s | 0, f = s - i, a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); return b.map((v, j) => .5 * (2 * v + (c[j] - a[j]) * f + (2 * a[j] - 5 * v + 4 * c[j] - e[j]) * f * f + (3 * v - a[j] - 3 * c[j] + e[j]) * f * f * f)); }); };
/* the skull: how far along, top, bottom, half width */
const SK = run([[-.170, .150, -.110, .130], [-.110, .205, -.170, .180], [-.030, .190, -.195, .190], [.040, .130, -.200, .168], [.095, .078, -.200, .132], [.150, .052, -.198, .116], [.195, .030, -.180, .106], [.226, -.006, -.140, .074], [.236, -.050, -.090, .018]], 60);
const skull = (u, th) => { const s = cl(u, 0, 1) * 59, i = Math.min(58, s | 0), f = s - i, a = SK[i], b = SK[i + 1], x = mx(a[0], b[0], f), t = mx(a[1], b[1], f), o = mx(a[2], b[2], f), w = mx(a[3], b[3], f), c = Math.cos(th), n = Math.sin(th), my = (t + o) / 2, h = (t - o) / 2, q = v => Math.sign(v) * Math.pow(Math.abs(v), .86); return [x, my + h * q(c), w * q(n), .12, c, n]; };

/* every strand of it: which part, where on that part, when it is drawn, how thick, how rosy, how bright */
export function lion() {
  let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, S = [], add = (k, a, b, w, hue, lit, sway, o) => S.push({ k, a, b, w, hue, lit, sway, ...o });
  for (let i = 0; i < 30; i++) add('body', .18 + .12 * rnd(), .52 + .12 * rnd(), 1.0, .5 * rnd(), .62, 0, { th: i / 30 * TAU, u0: .10 * rnd() * (i % 3 > 0), u1: 1 - .16 * rnd() });
  for (let i = 0; i < 7; i++) add('ring', .36 + .03 * i, .56 + .03 * i, .7, .5, .20, 0, { u: .12 + .115 * i });
  for (let l = 0; l < 4; l++) for (let i = 0; i < 11; i++) add('leg', .36 + .10 * rnd() + (l > 1 ? .05 : 0), .64 + .10 * rnd(), .95, .35 * rnd(), .80, 0, { l, th: i / 11 * TAU + .3 });
  for (let l = 0; l < 4; l++) for (let i = 0; i < 3; i++) add('toe', .64, .74, .7, 0, .7, 0, { l, i });
  for (let i = 0; i < 6; i++) add('tail', .50, .78, .95, .2 + .1 * i, .85, .004, { th: i / 6 * TAU }); for (let i = 0; i < 26; i++) add('tuft', .74 + .04 * rnd(), .88 + .06 * rnd(), .9, .3 + .7 * rnd(), .55 + .4 * rnd(), .008, { th: rnd() * TAU, r: .35 + .65 * rnd(), h: .75 + .35 * rnd() });
  for (let i = 0; i < 22; i++) add('head', .30, .62, .85, .15, .42, 0, { th: (i + .5) / 22 * TAU });
  for (const z of [-1, 1]) { add('lid', .60, .70, 1.7, 0, 1.45, 0, { z, up: 1 }); add('lid', .62, .72, 1.2, 0, 1.2, 0, { z, up: -.65 }); add('pupil', .68, .74, 2.2, -1, 1.7, 0, { z }); add('brow', .60, .70, 1.0, 0, .8, 0, { z }); add('mouth', .60, .72, 1.3, .3, 1.0, 0, { z }); add('nose', .58, .70, 1.4, 1, 1.15, 0, { z }); add('bridge', .52, .68, .9, 0, .6, 0, { z }); add('ear', .32, .46, 1.8, .1, 1.5, 0, { z, r: 1 }); add('ear', .36, .48, .9, 1, .7, 0, { z, r: .62 }); for (let i = 0; i < 3; i++) add('whisker', .70, .78, .55, 0, .45, .004, { z, i }); }
  for (let i = 0; i < 250; i++) { const ly = i % 5; add('mane', .20 + .22 * rnd(), .52 + .24 * rnd(), ly < 2 ? 1.15 : .95, 0 + .95 * rnd(), .22 + .50 * rnd() ** 1.6, .010, { th: rnd() * TAU, u: .02 + .075 * ly + .03 * rnd(), L: .74 + .46 * rnd(), c: rnd() * 2 - 1, i }); }
  return S;
}

/* Lay the strands over a pose. out: for each point its place and which way it faces, six numbers */
export function lay(S, J, out) {
  const N = 48, tube = P => { const c = run(P, N); return c.map((q, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [...q, dx / L, dy / L]; }); };
  /* rows are x, y, z, up, down, side */
  const body = tube(J.spine), legs = J.legs.map(tube), tail = tube(J.tail), pt = (T, u, th, g = 1) => { const s = cl(u, 0, 1) * (N - 1), i = Math.min(N - 2, s | 0), f = s - i, a = T[i], b = T[i + 1], c = Math.cos(th), n = Math.sin(th), r = mx(c > 0 ? a[3] : a[4], c > 0 ? b[3] : b[4], f) * g, w = mx(a[5], b[5], f) * g, tx = mx(a[6], b[6], f), ty = mx(a[7], b[7], f); return [mx(a[0], b[0], f) - ty * c * r, mx(a[1], b[1], f) + tx * c * r, mx(a[2], b[2], f) + n * w, -ty * c, tx * c, n]; };
  let last; const H = J.head, cy = Math.cos(H.yaw), sy = Math.sin(H.yaw), cp = Math.cos(H.pitch), sp = Math.sin(H.pitch), turn = (x, y, z) => { const X = cp * x - sp * y, Y = sp * x + cp * y; return [cy * X - sy * z, Y, sy * X + cy * z]; }, hd = q => { last = q; const p = turn(q[0], q[1], q[2]), n = turn(q[3], q[4], q[5]); return [H.C[0] + p[0] * H.k, H.C[1] + p[1] * H.k, H.C[2] + p[2] * H.k, ...n]; };
  const eye = z => { const c = skull(.60, z * .78); return c; }; const wind = J.wind, f = J.f;
  const FACE = { head: 1, lid: 1, pupil: 1, brow: 1, bridge: 1, mouth: 1, nose: 1, ear: 1, whisker: 1 }, k0 = H.k, bx = -Math.cos(H.yaw * .5), bz = -Math.sin(H.yaw * .5);
  let o = 0; for (const s of S) { let b, u3, lift, bk, dn;
    if (FACE[s.k] && s.kept) { const q = s.kept; for (let j = 0, i = 0; j < Q; j++, i += 6, o += 7) { const X = cp * q[i] - sp * q[i + 1], Y = sp * q[i] + cp * q[i + 1], Z = q[i + 2], A = cp * q[i + 3] - sp * q[i + 4], B = sp * q[i + 3] + cp * q[i + 4], C = q[i + 5]; out[o] = H.C[0] + (cy * X - sy * Z) * k0; out[o + 1] = H.C[1] + Y * k0; out[o + 2] = H.C[2] + (sy * X + cy * Z) * k0; out[o + 3] = cy * A - sy * C; out[o + 4] = B; out[o + 5] = sy * A + cy * C; out[o + 6] = 1; } continue; }
    if (s.k === 'mane') { const c = Math.cos(s.th), n = Math.sin(s.th), low = .5 - .5 * c; s.root ||= skull(.40 - s.u, s.th); b = hd([s.root[0], s.root[1], s.root[2], .05, c, n]); u3 = turn(-.05, c, n); lift = mx(mx(.115, .15, wind), .20, low) * s.L; bk = mx(.40, .26, low) * s.L * (1 + .75 * wind); dn = mx(.40, .27, low) * s.L * (1 - .80 * wind) * (.55 + .45 * Math.abs(n) + .3 * low); }
    const keep = FACE[s.k] ? [] : null; for (let j = 0; j < Q; j++) { const t = j / (Q - 1); let p;
    switch (s.k) {
      case 'body': p = pt(body, mx(s.u0, s.u1, t), s.th + .10 * Math.sin(t * 5 + s.th)); break;
      case 'ring': p = pt(body, s.u, t * TAU, 1.0); break;
      case 'leg': p = pt(legs[s.l], t, s.th); break;
      case 'toe': p = pt(legs[s.l], .885 + .10 * Math.sin(t * 2.2), (s.i - 1) * .62 + .0, 1.04); p[2] += 0; p = pt(legs[s.l], .90 + .09 * t, (s.i - 1) * .75, 1.05); break;
      case 'tail': p = pt(tail, t, s.th + t * 3); break;
      case 'tuft': { const e = tail[N - 1], h = s.h * J.tuft, c = Math.cos(s.th) * s.r, n = Math.sin(s.th) * s.r, b = Math.sin(Math.PI * Math.pow(t, .8)) * h * .30; p = [e[0] + e[6] * h * t - e[7] * c * b, e[1] + e[7] * h * t + e[6] * c * b, e[2] + n * b, -e[7] * c, e[6] * c, n]; break; }
      case 'head': p = hd(skull(.12 + .86 * t, s.th)); break;
      case 'lid': { const e = eye(s.z), a = (t - .5) * 2; p = [e[0] + a * .044, e[1] + s.up * .021 * (1 - a * a) + a * -.010, e[2] - s.z * (.012 + a * .020), .3, .3, s.z]; p[2] += s.z * .012; p = hd(p); break; }
      case 'pupil': { const e = eye(s.z), a = (t - .5) * 2; p = hd([e[0] + .004, e[1] + a * .012 + .002, e[2] + s.z * .004, .3, .3, s.z]); break; }
      case 'brow': p = hd(skull(.44 + .24 * t, s.z * (.62 - .16 * Math.sin(t * 3)))); break;
      case 'bridge': p = hd(skull(.56 + .38 * t, s.z * mx(.42, .52, t))); break;
      case 'mouth': { const q = skull(mx(.985, .70, t), s.z * mx(2.2, 1.98, ez(t))); q[1] -= .014 * Math.sin(t * 3.1); p = hd(q); break; }
      case 'nose': { const a = t * Math.PI; p = hd([.238 - .018 * (1 - Math.cos(a)) * .5, -.012 - .040 * t + .014 * Math.sin(a), s.z * .040 * Math.sin(a), 1, .1, s.z * .5]); break; }
      case 'ear': { const a = t * Math.PI, q = skull(.30, s.z * .66), w = .070 * s.r, h = .098 * s.r; p = hd([q[0] - .012 - .015 * Math.sin(a), q[1] - .022 + h * Math.pow(Math.sin(a), .7) + .010 * Math.cos(a), q[2] + s.z * (.018 * Math.sin(a) - w * Math.cos(a)), .8, .2, s.z * .5]); break; }
      case 'whisker': { const q = skull(.86, s.z * (1.55 + .16 * s.i)); p = hd([q[0] - .05 * t, q[1] + (.012 - .012 * s.i) * t - .02 * t * t, q[2] + s.z * .12 * t, q[3], q[4], q[5]]); break; }
      default: { /* mane: out of the edge of the face, back over the neck, down with its own weight, or streaming when it runs */
        const e = Math.sin(Math.min(1, t * 1.15) * 1.57), w = (Math.sin(TAU * (f - t * .8) + s.i) * .055 * wind + s.c * .035) * t, g = Math.pow(t, 1.25), v = lift * e * (1 - .45 * wind); out[o] = b[0] + k0 * (u3[0] * v + bx * bk * g); out[o + 1] = b[1] + k0 * (u3[1] * v - dn * Math.pow(t, 1.9) + w + .03 * wind * t); out[o + 2] = b[2] + k0 * (u3[2] * v + bz * bk * g + w * .8); out[o + 3] = u3[0]; out[o + 4] = u3[1]; out[o + 5] = u3[2]; out[o + 6] = 1 - .45 * t * t; o += 7; continue; }
    }
    if (keep) keep.push(...last); out[o] = p[0]; out[o + 1] = p[1]; out[o + 2] = p[2]; out[o + 3] = p[3]; out[o + 4] = p[4]; out[o + 5] = p[5]; out[o + 6] = s.k === 'leg' ? ez(cl(t / .16, 0, 1)) : s.k === 'body' ? ez(cl(t / .06, 0, 1)) * ez(cl((1 - t) / .10, 0, 1)) : 1; o += 7; } if (keep) s.kept = keep; }
  return out;
}

/* at rest: lying down on a wide screen, sitting up on a tall one. Units are half the window's height from Earth, and Earth is in its belly */
export function rest(up) {
  if (up) return { f: 0, wind: 0, tuft: .13, head: { C: [.105, .475, .06], yaw: .58, pitch: -.02, k: .66 }, spine: [[-.150, -.420, 0, .03, .03, .03], [-.140, -.330, 0, .19, .19, .17], [-.075, -.150, 0, .29, .28, .25], [-.030, .040, 0, .31, .29, .26], [.000, .210, 0, .25, .24, .21], [.030, .330, .02, .17, .17, .15], [.065, .425, .04, .11, .11, .11]],
    legs: [[-1, 1].map(z => [[-.150, -.170, z * .13, .15, .16, .09], [.020, -.215, z * .19, .10, .11, .06], [-.120, -.375, z * .20, .05, .05, .05], [.030, -.402, z * .20, .034, .030, .045], [.110, -.402, z * .20, .032, .028, .046], [.150, -.412, z * .20, .008, .008, .012]]), [-1, 1].map(z => [[.170, .130, z * .10, .11, .12, .08], [.215, -.070, z * .12, .062, .066, .052], [.235, -.250, z * .115, .042, .042, .040], [.245, -.375, z * .115, .036, .036, .042], [.300, -.402, z * .115, .032, .026, .044], [.350, -.412, z * .115, .008, .008, .012]])].flat(), tail: [[-.250, -.390, 0, .020, .020, .020], [-.340, -.405, .02, .016, .016, .016], [-.400, -.350, .03, .014, .014, .014], [-.412, -.240, .02, .010, .010, .010]] };
  return { f: 0, wind: 0, tuft: .20, head: { C: [1.170, .345, .08], yaw: .55, pitch: -.02, k: .92 }, spine: [[-1.020, -.215, 0, .04, .04, .03], [-.930, -.190, 0, .20, .20, .16], [-.680, -.095, 0, .33, .32, .27], [-.300, -.025, 0, .37, .37, .34], [.120, -.010, 0, .37, .38, .36], [.480, .000, 0, .36, .36, .31], [.760, .080, .02, .29, .30, .24], [.960, .240, .05, .19, .20, .17]],
    legs: [[-1, 1].map(z => [[-.700, -.030, z * .17, .20, .20, .10], [-.480, -.170, z * .27, .13, .14, .07], [-.760, -.360, z * .29, .065, .065, .06], [-.500, -.405, z * .29, .042, .038, .055], [-.370, -.405, z * .29, .042, .036, .058], [-.300, -.420, z * .29, .010, .010, .014]]), [-1, 1].map(z => [[.700, .000, z * .15, .19, .20, .10], [.640, -.300, z * .20, .10, .10, .07], [.950, -.390, z * .20, .054, .052, .055], [1.220 - z * .04, -.402, z * .19, .046, .040, .055], [1.350 - z * .04, -.400, z * .19, .046, .038, .060], [1.430 - z * .04, -.418, z * .19, .010, .010, .014]])].flat(), tail: [[-.960, -.060, 0, .030, .030, .030], [-1.130, -.020, .03, .024, .024, .024], [-1.290, -.130, .05, .020, .020, .020], [-1.450, -.210, .05, .018, .018, .018], [-1.590, -.120, .03, .014, .014, .014]] };
}

/* The run. One stride is one turn of f (0 to 1): hind feet land, push, both pairs stretch out; front feet land, push, everything gathers underneath.
   Hip to shoulder is about .86, the ground is .62 below. */
const foot = (u, land, push, duty, lift) => { u = fr(u); if (u < duty) { const s = u / duty; return { x: mx(land, push, s), y: -.62, s, on: true }; } const s = (u - duty) / (1 - duty); return { x: mx(push, land, ez(s)), y: -.62 + lift * Math.sin(Math.PI * Math.pow(s, .85)), s, on: false }; };
const knee = (a, b, l1, l2, side) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.min(l1 + l2 - .002, Math.hypot(dx, dy)), c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), g = Math.atan2(dy, dx) + side * Math.acos(cl(c, -1, 1)); return [a[0] + Math.cos(g) * l1, a[1] + Math.sin(g) * l1]; };
export function gallop(f) {
  const g = Math.cos(TAU * (f - .93)), bob = .035 * Math.sin(TAU * (f + .02)), hip = [-.43 + .065 * g, .02 + .030 * g + bob], sh = [.43 - .055 * g, .02 - .035 * g + bob * .8], ar = .055 * g;
  const hind = (u, z) => { const t = foot(u, .30, -.44, .30, .24), F = [hip[0] + t.x, t.y + bob * .3], a = (t.on ? mx(112, 58, t.s) : 58 - 62 * Math.sin(Math.PI * t.s) + 54 * t.s) * D, h = [F[0] + Math.cos(a) * .185, F[1] + Math.sin(a) * .185], H = [hip[0], hip[1] - .02], k = knee(H, h, .285, .270, 1), q = t.on ? 0 : a - Math.PI / 2 - .25 * Math.sin(Math.PI * t.s), c = Math.cos(q), n = Math.sin(q); return [[H[0], H[1], z * .085, .185, .185, .105], [k[0], k[1], z * .15, .100, .096, .072], [h[0], h[1], z * .135, .040, .040, .036], [F[0], F[1], z * .125, .036, .034, .040], [F[0] + c * .065, F[1] + n * .065 + .004, z * .125, .036, .030, .048], [F[0] + c * .120, F[1] + n * .120 - .012, z * .125, .008, .008, .012]]; };
  const fore = (u, z) => { const t = foot(u, .34, -.30, .28, .26), F = [sh[0] + t.x, t.y + bob * .3], a = (t.on ? mx(108, 66, t.s) : 66 - 88 * Math.sin(Math.PI * Math.pow(t.s, .8)) + 42 * t.s) * D, h = [F[0] + Math.cos(a) * .125, F[1] + Math.sin(a) * .125], H = [sh[0], sh[1] - .03], k = knee(H, h, .270, .265, -1), q = t.on ? 0 : a - Math.PI / 2 - .15, c = Math.cos(q), n = Math.sin(q); return [[H[0], H[1], z * .080, .165, .185, .095], [k[0], k[1], z * .125, .078, .078, .060], [h[0], h[1], z * .11, .042, .042, .038], [F[0], F[1], z * .105, .037, .034, .042], [F[0] + c * .065, F[1] + n * .065 + .004, z * .105, .037, .030, .050], [F[0] + c * .120, F[1] + n * .120 - .012, z * .105, .008, .008, .012]]; };
  const nod = .028 * Math.sin(TAU * (f + .18)), C = [sh[0] + .40, sh[1] + .245 + nod, 0], mid = (t, dy) => [mx(hip[0], sh[0], t), mx(hip[1], sh[1], t) + dy];
  const T = u => [hip[0] - .150 - .66 * u, hip[1] + .055 + .17 * u + .085 * Math.sin(TAU * (f - u * .75)) * u, .10 * Math.sin(TAU * (f * 1 - u * .6) + 1) * u];
  return { f, wind: 1, tuft: .20, head: { C, yaw: .07 * Math.sin(TAU * f), pitch: -.14 + .10 * Math.sin(TAU * (f + .30)), k: .82 }, spine: [[hip[0] - .170, hip[1] + .010, 0, .02, .02, .02], [hip[0] - .115, hip[1] + .010, 0, .125, .110, .110], [hip[0] + .030, hip[1] + .010, 0, .158, .140, .145], [...mid(.36, ar), 0, .130, .118, .125], [...mid(.66, ar * .8), 0, .145, .180, .145], [sh[0], sh[1] + .010, 0, .180, .225, .155], [sh[0] + .150, sh[1] + .080, 0, .140, .150, .120], [sh[0] + .290, sh[1] + .185, 0, .110, .115, .100]], legs: [hind(f - .10, -1), hind(f, 1), fore(f - .53, -1), fore(f - .42, 1)], tail: [0, .25, .5, .75, 1].map(u => [...T(u), .022 - .010 * u, .022 - .010 * u, .022 - .010 * u]),
    /* where the worlds ride: tail, hips, thigh, withers, heart; and the stars in the mane */
    at: { den: T(1), zos: [hip[0] - .02, hip[1] + .11, 0], che: [hip[0] + .05, hip[1] - .15, 0], alg: [sh[0] + .08, sh[1] + .17, 0], reg: [sh[0] + .10, sh[1] - .10, 0], eta: [C[0] - .24, C[1] - .10, 0], zet: [C[0] - .34, C[1] + .10, 0], mu: [C[0] - .06, C[1] + .20, 0], eps: [C[0] + .06, C[1] + .10, 0] } };
}

/* how bright a point is from where you stand: outlines strong, the middle quiet, the far side almost gone */
export const seen = (k, d) => k === 'mane' || k === 'tuft' ? .30 + .70 * cl(d * 1.4 + .35, 0, 1) : k === 'body' || k === 'leg' || k === 'tail' || k === 'head' ? (d < 0 ? .05 + .75 * cl(1 + d * 5, 0, 1) : mx(1, .34, ez(cl((d - .10) / .65, 0, 1)))) : cl(d * 3 + .25, .03, 1);
