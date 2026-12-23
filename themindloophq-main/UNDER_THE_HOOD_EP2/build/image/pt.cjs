// Small CPU path tracer (worker threads). Renders this episode's pictures: the bookstore, its feature close-ups and the
// opening gallery. usage: node pt.cjs <view> <width> <spp> [workers]  -> out/<view>_<width>.f32 (linear RGB) + .json
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
const fs = require('fs'), path = require('path');
const V = require('./scenes.cjs');

function mkRnd(s) { s |= 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function build(prims) {
  prims.forEach((p) => {
    let lo, hi;
    if (p.t === 0) { const m = p.m, h = p.h; const e = [0, 1, 2].map((i) => Math.abs(m[i]) * h[0] + Math.abs(m[3 + i]) * h[1] + Math.abs(m[6 + i]) * h[2]); lo = p.c.map((v, i) => v - e[i]); hi = p.c.map((v, i) => v + e[i]); }
    else if (p.t === 1) { lo = p.c.map((v) => v - p.r); hi = p.c.map((v) => v + p.r); }
    else { lo = p.a.map((v, i) => Math.min(v, p.b[i]) - p.r); hi = p.a.map((v, i) => Math.max(v, p.b[i]) + p.r); }
    p.lo = lo.map((v) => v - 1e-4); p.hi = hi.map((v) => v + 1e-4); p.ct = lo.map((v, i) => (v + hi[i]) / 2);
  });
  const nodes = [], order = [];
  (function rec(ids) {
    const n = { lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], a: 0, n: 0, r: 0 }; const me = nodes.push(n) - 1;
    const cl = [1e9, 1e9, 1e9], ch = [-1e9, -1e9, -1e9];
    for (const i of ids) for (let k = 0; k < 3; k++) { const p = prims[i]; n.lo[k] = Math.min(n.lo[k], p.lo[k]); n.hi[k] = Math.max(n.hi[k], p.hi[k]); cl[k] = Math.min(cl[k], p.ct[k]); ch[k] = Math.max(ch[k], p.ct[k]); }
    if (ids.length <= 2) { n.a = order.length; n.n = ids.length; order.push(...ids); return me; }
    // binned SAH
    let best = null; const area = (l, h) => { const x = h[0] - l[0], y = h[1] - l[1], z = h[2] - l[2]; return x * y + y * z + z * x; };
    for (let k = 0; k < 3; k++) {
      const s = [...ids].sort((x, y) => prims[x].ct[k] - prims[y].ct[k]); const N = s.length, R = new Array(N); let l = [1e9, 1e9, 1e9], h = [-1e9, -1e9, -1e9];
      for (let i = N - 1; i > 0; i--) { for (let q = 0; q < 3; q++) { l[q] = Math.min(l[q], prims[s[i]].lo[q]); h[q] = Math.max(h[q], prims[s[i]].hi[q]); } R[i] = area(l, h); }
      l = [1e9, 1e9, 1e9]; h = [-1e9, -1e9, -1e9];
      for (let i = 0; i < N - 1; i++) { for (let q = 0; q < 3; q++) { l[q] = Math.min(l[q], prims[s[i]].lo[q]); h[q] = Math.max(h[q], prims[s[i]].hi[q]); } const c = area(l, h) * (i + 1) + R[i + 1] * (N - 1 - i); if (!best || c < best.c) best = { c, s, i: i + 1 }; }
    }
    rec(best.s.slice(0, best.i)); n.r = rec(best.s.slice(best.i)); return me;
  })(prims.map((_, i) => i));
  const B = new Float64Array(nodes.length * 6), L = new Int32Array(nodes.length * 3);
  nodes.forEach((n, i) => { B.set([...n.lo, ...n.hi], i * 6); L.set([n.a, n.n, n.r], i * 3); });
  return { B, L, P: order.map((i) => prims[i]) };
}

function tracer(scene, rnd) {
  const { B, L, P } = build(scene.prims), M = scene.mats, lights = scene.lights, env = scene.env;
  const stack = new Int32Array(64);
  const H = { t: 0, p: null, nx: 0, ny: 0, nz: 0, lx: 0, ly: 0, lz: 0, f: 0 };
  // closest hit; shadow=true returns on first opaque blocker
  function hit(ox, oy, oz, dx, dy, dz, tmax, shadow) {
    const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let sp = 0, n = 0, bt = tmax; H.p = null;
    for (;;) {
      const b = n * 6; let x0 = (B[b] - ox) * ix, x1 = (B[b + 3] - ox) * ix, s; if (x0 > x1) { s = x0; x0 = x1; x1 = s; }
      let y0 = (B[b + 1] - oy) * iy, y1 = (B[b + 4] - oy) * iy; if (y0 > y1) { s = y0; y0 = y1; y1 = s; } if (y0 > x0) x0 = y0; if (y1 < x1) x1 = y1;
      y0 = (B[b + 2] - oz) * iz; y1 = (B[b + 5] - oz) * iz; if (y0 > y1) { s = y0; y0 = y1; y1 = s; } if (y0 > x0) x0 = y0; if (y1 < x1) x1 = y1;
      if (x0 <= x1 && x1 > 0 && x0 < bt) {
        const k = n * 3, cnt = L[k + 1];
        if (cnt) {
          for (let i = L[k]; i < L[k] + cnt; i++) {
            const p = P[i]; if (shadow && p.ns) continue;
            if (p.t === 0) {
              const m = p.m, rx = ox - p.c[0], ry = oy - p.c[1], rz = oz - p.c[2];
              const lox = m[0] * rx + m[1] * ry + m[2] * rz, loy = m[3] * rx + m[4] * ry + m[5] * rz, loz = m[6] * rx + m[7] * ry + m[8] * rz;
              const ldx = m[0] * dx + m[1] * dy + m[2] * dz, ldy = m[3] * dx + m[4] * dy + m[5] * dz, ldz = m[6] * dx + m[7] * dy + m[8] * dz;
              const h = p.h; let t0 = -1e30, t1 = 1e30, a0 = 0, a1 = 0, u, v;
              u = (-h[0] - lox) / ldx; v = (h[0] - lox) / ldx; if (u > v) { s = u; u = v; v = s; } if (u > t0) { t0 = u; a0 = 0; } if (v < t1) { t1 = v; a1 = 0; }
              u = (-h[1] - loy) / ldy; v = (h[1] - loy) / ldy; if (u > v) { s = u; u = v; v = s; } if (u > t0) { t0 = u; a0 = 1; } if (v < t1) { t1 = v; a1 = 1; }
              u = (-h[2] - loz) / ldz; v = (h[2] - loz) / ldz; if (u > v) { s = u; u = v; v = s; } if (u > t0) { t0 = u; a0 = 2; } if (v < t1) { t1 = v; a1 = 2; }
              if (t0 <= t1) {
                let t = t0, ax = a0; if (t < 1e-5) { t = t1; ax = a1; }
                if (t > 1e-5 && t < bt) { if (shadow) return true; bt = t; H.p = p; H.t = t; H.lx = lox + ldx * t; H.ly = loy + ldy * t; H.lz = loz + ldz * t; const lv = ax === 0 ? H.lx : ax === 1 ? H.ly : H.lz, sg = lv > 0 ? 1 : -1; H.nx = m[ax * 3] * sg; H.ny = m[ax * 3 + 1] * sg; H.nz = m[ax * 3 + 2] * sg; H.f = ax * 2 + (sg > 0 ? 1 : 0); }
              }
            } else if (p.t === 1) {
              const rx = ox - p.c[0], ry = oy - p.c[1], rz = oz - p.c[2], bq = rx * dx + ry * dy + rz * dz, c = rx * rx + ry * ry + rz * rz - p.r * p.r, D = bq * bq - c;
              if (D > 0) { const q = Math.sqrt(D); let t = -bq - q; if (t < 1e-4) t = -bq + q; if (t > 1e-4 && t < bt) { if (shadow) return true; bt = t; H.p = p; H.t = t; H.nx = (rx + dx * t) / p.r; H.ny = (ry + dy * t) / p.r; H.nz = (rz + dz * t) / p.r; H.lx = H.nx; H.ly = H.ny; H.lz = H.nz; } }
            } else { // capsule
              const bax = p.b[0] - p.a[0], bay = p.b[1] - p.a[1], baz = p.b[2] - p.a[2], oax = ox - p.a[0], oay = oy - p.a[1], oaz = oz - p.a[2];
              const baba = bax * bax + bay * bay + baz * baz, bard = bax * dx + bay * dy + baz * dz, baoa = bax * oax + bay * oay + baz * oaz, rdoa = dx * oax + dy * oay + dz * oaz, oaoa = oax * oax + oay * oay + oaz * oaz;
              const a = baba - bard * bard; let bb = baba * rdoa - baoa * bard, c = baba * oaoa - baoa * baoa - p.r * p.r * baba, h = bb * bb - a * c, t = -1;
              if (h >= 0) {
                const q = (-bb - Math.sqrt(h)) / a, y = baoa + q * bard;
                if (y > 0 && y < baba) t = q; else {
                  const ex = y <= 0 ? oax : ox - p.b[0], ey = y <= 0 ? oay : oy - p.b[1], ez = y <= 0 ? oaz : oz - p.b[2];
                  bb = dx * ex + dy * ey + dz * ez; c = ex * ex + ey * ey + ez * ez - p.r * p.r; h = bb * bb - c; if (h > 0) t = -bb - Math.sqrt(h);
                }
                if (t > 1e-4 && t < bt) { if (shadow) return true; bt = t; H.p = p; H.t = t; const px = oax + dx * t, py = oay + dy * t, pz = oaz + dz * t, k2 = Math.max(0, Math.min(1, (px * bax + py * bay + pz * baz) / baba)); H.nx = (px - k2 * bax) / p.r; H.ny = (py - k2 * bay) / p.r; H.nz = (pz - k2 * baz) / p.r; H.lx = k2; H.ly = 0; H.lz = 0; }
              }
            }
          }
        } else { stack[sp++] = L[k + 2]; n = n + 1; continue; }
      }
      if (!sp) break; n = stack[--sp];
    }
    return H.p !== null;
  }
  const S = { a: [0, 0, 0], rough: 0, f0: 0, n: [0, 0, 0], e: null, metal: false };
  let wT = 0; const LW = new Float64Array(lights.length); lights.forEach((l) => { l.w = l.w || (l.e[0] + l.e[1] + l.e[2]) * (l.r ? l.r * l.r * 12 : l.area); wT += l.w; });
  return function radiance(ox, oy, oz, dx, dy, dz, out) {
    let tr = 1, tg = 1, tb = 1, R = 0, G = 0, Bl = 0, spec = true, clear = true;
    for (let b = 0; b < 9; b++) {
      if (!hit(ox, oy, oz, dx, dy, dz, 1e9, false)) { const e = env(dx, dy, dz, spec); R += tr * e[0]; G += tg * e[1]; Bl += tb * e[2]; break; }
      const m = M[H.p.mat]; let x = ox + dx * H.t, y = oy + dy * H.t, z = oz + dz * H.t; let nx = H.nx, ny = H.ny, nz = H.nz; const pr = H.p;
      if (m.e) { if (spec || !m.L) { const q = b && !clear ? Math.min(1, 3.5 / Math.max(m.e[0], m.e[1], m.e[2])) : 1; R += tr * m.e[0] * q; G += tg * m.e[1] * q; Bl += tb * m.e[2] * q; } break; }
      if (m.thin) { // window pane: mostly passes, a little mirror
        const c = Math.abs(dx * nx + dy * ny + dz * nz), F = 0.05 + 0.85 * Math.pow(1 - c, 5);
        if (rnd() < F) { const d = 2 * (dx * nx + dy * ny + dz * nz); dx -= d * nx; dy -= d * ny; dz -= d * nz; } else { tr *= .96; tg *= .97; tb *= .95; }
        ox = x + dx * 3e-3; oy = y + dy * 3e-3; oz = z + dz * 3e-3; continue;
      }
      if (m.diel) {
        const ins = dx * nx + dy * ny + dz * nz > 0; if (ins) { nx = -nx; ny = -ny; nz = -nz; } const eta = ins ? 1.33 : 1 / 1.33, c = -(dx * nx + dy * ny + dz * nz), k = 1 - eta * eta * (1 - c * c); let F = 1;
        if (k > 0) F = 0.02 + 0.98 * Math.pow(1 - (ins ? Math.sqrt(k) : c), 5);
        if (rnd() < F) { dx += 2 * c * nx; dy += 2 * c * ny; dz += 2 * c * nz; } else { const q = eta * c - Math.sqrt(k); dx = eta * dx + q * nx; dy = eta * dy + q * ny; dz = eta * dz + q * nz; }
        const l = 1 / Math.hypot(dx, dy, dz); dx *= l; dy *= l; dz *= l; ox = x + dx * 1e-3; oy = y + dy * 1e-3; oz = z + dz * 1e-3; continue;
      }
      if (dx * nx + dy * ny + dz * nz > 0) { nx = -nx; ny = -ny; nz = -nz; }
      const gx = nx, gy = ny, gz = nz; clear = false;
      S.a[0] = m.a[0]; S.a[1] = m.a[1]; S.a[2] = m.a[2]; S.rough = m.rough || 0; S.f0 = m.f0 || 0; S.n[0] = nx; S.n[1] = ny; S.n[2] = nz; S.e = null; S.pud = undefined;
      if (pr.k) { S.a[0] *= pr.k[0]; S.a[1] *= pr.k[1]; S.a[2] *= pr.k[2]; }
      if (m.tex) { m.tex(S, x, y, z, H, pr); nx = S.n[0]; ny = S.n[1]; nz = S.n[2]; if (S.e) { R += tr * S.e[0]; G += tg * S.e[1]; Bl += tb * S.e[2]; } }
      // coat / metal lobe
      if (S.f0 > 0) {
        const c = Math.max(0, -(dx * nx + dy * ny + dz * nz)), F = S.f0 + (1 - S.f0) * Math.pow(1 - c, 5) * (1 - S.rough * .8), pF = m.metal ? 1 : Math.min(.95, Math.max(S.pud === undefined ? .08 : .4, F));
        if (rnd() < pF) {
          const a = S.rough * S.rough; let hx = nx, hy = ny, hz = nz;
          if (a > 0) { const u = rnd(), ph = 6.2832 * rnd(), ct = Math.sqrt((1 - u) / (1 + (a * a - 1) * u)), st = Math.sqrt(1 - ct * ct); let tx, ty, tz; if (Math.abs(nx) > .5) { tx = nz; ty = 0; tz = -nx; } else { tx = 0; ty = -nz; tz = ny; } let l = 1 / Math.hypot(tx, ty, tz); tx *= l; ty *= l; tz *= l; const ux = ny * tz - nz * ty, uy = nz * tx - nx * tz, uz = nx * ty - ny * tx, cp = Math.cos(ph) * st, sq = Math.sin(ph) * st; hx = tx * cp + ux * sq + nx * ct; hy = ty * cp + uy * sq + ny * ct; hz = tz * cp + uz * sq + nz * ct; }
          const d = 2 * (dx * hx + dy * hy + dz * hz); dx -= d * hx; dy -= d * hy; dz -= d * hz;
          let g = dx * gx + dy * gy + dz * gz; if (g < .001) { dx += gx * (.002 - 2 * g); dy += gy * (.002 - 2 * g); dz += gz * (.002 - 2 * g); const l = 1 / Math.hypot(dx, dy, dz); dx *= l; dy *= l; dz *= l; }
          if (m.metal) { tr *= S.a[0]; tg *= S.a[1]; tb *= S.a[2]; } else { const w = F / pF; tr *= w; tg *= w; tb *= w; }
          ox = x + gx * 1e-3; oy = y + gy * 1e-3; oz = z + gz * 1e-3; spec = true; if (b > 5) break; continue;
        }
        const w = (1 - F) / (1 - pF); tr *= w; tg *= w; tb *= w;
      }
      tr *= S.a[0]; tg *= S.a[1]; tb *= S.a[2];
      ox = x + gx * 1e-3; oy = y + gy * 1e-3; oz = z + gz * 1e-3;
      // direct light: one light, chosen by power
      if (lights.length) {
        let T = 0, li = 0; for (let i = 0; i < lights.length; i++) { const l = lights[i], a = l.c[0] - ox, b2 = l.c[1] - oy, c = l.c[2] - oz; T += LW[i] = l.w / (a * a + b2 * b2 + c * c + .05 + (l.area || 0) * .2); } let u = rnd() * T; while (li < lights.length - 1 && u > LW[li]) { u -= LW[li]; li++; } const l = lights[li], pl = LW[li] / T;
        let qx, qy, qz, g;
        if (l.r) { const cz = 1 - 2 * rnd(), ph = 6.2832 * rnd(), s = Math.sqrt(1 - cz * cz); let ax = s * Math.cos(ph), ay = s * Math.sin(ph), az = cz; if (ax * (ox - l.c[0]) + ay * (oy - l.c[1]) + az * (oz - l.c[2]) < 0) { ax = -ax; ay = -ay; az = -az; } qx = l.c[0] + ax * l.r - ox; qy = l.c[1] + ay * l.r - oy; qz = l.c[2] + az * l.r - oz; const d2 = qx * qx + qy * qy + qz * qz, d = Math.sqrt(d2); qx /= d; qy /= d; qz /= d; g = Math.max(0, -(ax * qx + ay * qy + az * qz)) * 6.2832 * l.r * l.r / d2; g *= Math.max(0, nx * qx + ny * qy + nz * qz); if (g > 0 && hit(ox, oy, oz, qx, qy, qz, d - l.r * .02 - 2e-3, true)) g = 0; }
        else { const a = rnd() * 2 - 1, c = rnd() * 2 - 1; qx = l.c[0] + a * l.u[0] + c * l.v[0] - ox; qy = l.c[1] + a * l.u[1] + c * l.v[1] - oy; qz = l.c[2] + a * l.u[2] + c * l.v[2] - oz; const d2 = qx * qx + qy * qy + qz * qz, d = Math.sqrt(d2); qx /= d; qy /= d; qz /= d; const cl = -(l.n[0] * qx + l.n[1] * qy + l.n[2] * qz); g = cl > 0 ? cl * l.area / d2 * Math.max(0, nx * qx + ny * qy + nz * qz) : 0; if (g > 0 && hit(ox, oy, oz, qx, qy, qz, d - 4e-3, true)) g = 0; }
        if (g > 0) { g = Math.min(g / (pl * Math.PI), 40); R += tr * l.e[0] * g; G += tg * l.e[1] * g; Bl += tb * l.e[2] * g; }
      }
      if (b > 2) { const q = Math.min(.95, Math.max(tr, tg, tb)); if (rnd() > q) break; tr /= q; tg /= q; tb /= q; }
      const r1 = 6.2832 * rnd(), r2 = 1 - 2 * rnd(), s = Math.sqrt(1 - r2 * r2); dx = nx + s * Math.cos(r1) * .999; dy = ny + s * Math.sin(r1) * .999; dz = nz + r2 * .999; const l = 1 / Math.hypot(dx, dy, dz); dx *= l; dy *= l; dz *= l; if (dx * gx + dy * gy + dz * gz < 0) break;
      spec = false;
    }
    out[0] = R; out[1] = G; out[2] = Bl;
  };
}

if (isMainThread) {
  const [view, w, spp, nw] = [process.argv[2], +process.argv[3], +process.argv[4], +(process.argv[5] || 7)];
  const cam = V.view(view).cam, W = w, Hh = Math.round(w / cam.aspect), t0 = Date.now();
  const sab = new SharedArrayBuffer(W * Hh * 12), next = new SharedArrayBuffer(4); let left = nw;
  for (let i = 0; i < nw; i++) new Worker(__filename, { workerData: { view, W, Hh, spp, sab, next } }).on('message', () => { if (!--left) { const n = path.join(__dirname, 'out', `${view}_${W}`); fs.writeFileSync(n + '.f32', Buffer.from(sab)); fs.writeFileSync(n + '.json', JSON.stringify({ w: W, h: Hh, spp })); console.log(view, W + 'x' + Hh, spp + 'spp', ((Date.now() - t0) / 1000).toFixed(1) + 's'); } });
} else {
  const { view, W, Hh, spp, sab, next } = workerData, F = new Float32Array(sab), N = new Int32Array(next), sc = V.view(view), c = sc.cam;
  let rnd = mkRnd(1); const rr = () => rnd(); const rad = tracer(sc, rr), o = [0, 0, 0];
  const sub = (a, b) => a.map((v, i) => v - b[i]), nrm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f = nrm(sub(c.to, c.from)), r = nrm(crs([0, 1, 0], f)), u = crs(f, r), th = Math.tan(c.fov * Math.PI / 360), sx = c.shiftX || 0, sy = c.shiftY || 0;
  for (;;) {
    const y = Atomics.add(N, 0, 1); if (y >= Hh) break; rnd = mkRnd(y * 7919 + 13);
    for (let x = 0; x < W; x++) {
      let R = 0, G = 0, B = 0; const q = Math.ceil(Math.sqrt(spp));
      for (let s = 0; s < spp; s++) {
        const jx = ((s % q) + rnd()) / q, jy = ((((s / q) | 0) % q) + rnd()) / q;
        const px = ((x + jx) / W * 2 - 1 + sx) * th * c.aspect, py = (1 - (y + jy) / Hh * 2 + sy) * th;
        let dx = f[0] + r[0] * px + u[0] * py, dy = f[1] + r[1] * px + u[1] * py, dz = f[2] + r[2] * px + u[2] * py; let ox = c.from[0], oy = c.from[1], oz = c.from[2];
        if (c.ap) { const a = 6.2832 * rnd(), k = c.ap * Math.sqrt(rnd()), ca = Math.cos(a) * k, sa = Math.sin(a) * k, X = r[0] * ca + u[0] * sa, Y = r[1] * ca + u[1] * sa, Z = r[2] * ca + u[2] * sa; ox += X; oy += Y; oz += Z; dx = dx * c.focus - X; dy = dy * c.focus - Y; dz = dz * c.focus - Z; }
        const l = 1 / Math.hypot(dx, dy, dz); rad(ox, oy, oz, dx * l, dy * l, dz * l, o);
        const m = Math.max(o[0], o[1], o[2]), k = m > 12 ? 12 / m : 1; if (m >= 0 && m < 1e9) { R += o[0] * k; G += o[1] * k; B += o[2] * k; }
      }
      const i = (y * W + x) * 3; F[i] = R / spp; F[i + 1] = G / spp; F[i + 2] = B / spp;
    }
  }
  parentPort.postMessage(1);
}
