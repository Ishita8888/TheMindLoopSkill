// out/<view>_<w>.f32 -> PNG: denoise, bloom, rain, filmic tone map. usage: node post.cjs <view> <w> <out.png> [rain 0..1] [exposure] [denoise 0/1]
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const [view, w, out, rain = '0', ex = '1', dn = '1'] = process.argv.slice(2); const base = path.join(__dirname, 'out', `${view}_${w}`);
const { w: W, h: H } = JSON.parse(fs.readFileSync(base + '.json')); const b = fs.readFileSync(base + '.f32'); let F = new Float32Array(b.buffer, b.byteOffset, W * H * 3); const E = +ex;
F = F.map((v) => (v > 0 ? v * E : 0));
const S = W / 936;
function blur(src, sig) { // 3 box passes
  const r = Math.max(1, Math.round(sig * 0.98)); let a = Float32Array.from(src), t = new Float32Array(a.length);
  for (let p = 0; p < 3; p++) {
    for (let c = 0; c < 3; c++) for (let y = 0; y < H; y++) { let s = 0; const g = (x) => a[(y * W + Math.max(0, Math.min(W - 1, x))) * 3 + c]; for (let x = -r; x <= r; x++) s += g(x); for (let x = 0; x < W; x++) { t[(y * W + x) * 3 + c] = s / (2 * r + 1); s += g(x + r + 1) - g(x - r); } }
    for (let c = 0; c < 3; c++) for (let x = 0; x < W; x++) { let s = 0; const g = (y) => t[(Math.max(0, Math.min(H - 1, y)) * W + x) * 3 + c]; for (let y = -r; y <= r; y++) s += g(y); for (let y = 0; y < H; y++) { a[(y * W + x) * 3 + c] = s / (2 * r + 1); s += g(y + r + 1) - g(y - r); } }
  } return a;
}
if (dn === '1') { // small NL-means in log space
  const L = F.map((v) => Math.log1p(v * 8)), o = new Float32Array(F.length), R = 4, P = 1, h2 = +(process.env.DN || 0.014);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s0 = 0, s1 = 0, s2 = 0, ws = 0;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const xx = x + i, yy = y + j; if (xx < P || yy < P || xx >= W - P || yy >= H - P || x < P || y < P || x >= W - P || y >= H - P) { if (i || j) continue; }
      let d = 0; if (i || j) for (let q = -P; q <= P; q++) for (let p = -P; p <= P; p++) { const A = ((y + q) * W + x + p) * 3, B = ((yy + q) * W + xx + p) * 3; const a = L[A] - L[B], b2 = L[A + 1] - L[B + 1], c = L[A + 2] - L[B + 2]; d += a * a + b2 * b2 + c * c; }
      const wt = Math.exp(-Math.max(0, d / 27 - 0.002) / h2); const B = (yy * W + xx) * 3; s0 += L[B] * wt; s1 += L[B + 1] * wt; s2 += L[B + 2] * wt; ws += wt;
    } const i = (y * W + x) * 3; o[i] = s0 / ws; o[i + 1] = s1 / ws; o[i + 2] = s2 / ws;
  } F = o.map((v) => Math.expm1(v) / 8);
}
const br = F.map((v) => Math.max(0, v - .7)); const b1 = blur(br, 6 * S), b2 = blur(br, 28 * S); for (let i = 0; i < F.length; i++) F[i] += .12 * b1[i] + .13 * b2[i];
if (+rain) { // slanted streaks, brighter where the scene is bright
  const amb = blur(F, 34 * S); let s = 5; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const n = Math.round(1500 * +rain); for (let k = 0; k < n; k++) { const z = Math.pow(rnd(), 1.6), len = (18 + 70 * z) * S, wd = (0.45 + 0.75 * z) * S, x0 = rnd() * W * 1.1 - .05 * W, y0 = rnd() * H * 1.1 - .1 * H, al = .10 + .20 * z; for (let q = 0; q < len; q++) { const y = Math.round(y0 + q), xc = x0 - q * .12, env = Math.sin(Math.PI * q / len); if (y < 0 || y >= H) continue; for (let x = Math.floor(xc - wd - 1); x <= xc + wd + 1; x++) { if (x < 0 || x >= W) continue; const c = Math.max(0, Math.min(1, wd - Math.abs(x + .5 - xc) + .5)) * env * al; const i = (y * W + x) * 3; F[i] += c * (.035 + amb[i] * .9); F[i + 1] += c * (.045 + amb[i + 1] * .95); F[i + 2] += c * (.065 + amb[i + 2]); } } }
}
const aces = (x) => Math.max(0, Math.min(1, (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14))); const o8 = Buffer.alloc(W * H * 3);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 3, vx = x / W - .5, vy = y / H - .5, vg = 1 - .55 * Math.pow((vx * vx + vy * vy) * 2, 1.5); for (let c = 0; c < 3; c++) o8[i + c] = Math.round(255 * Math.pow(aces(F[i + c] * vg * .9), 1 / 2.2)); }
const ow = process.env.OW || W; const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-i', '-', '-vf', `scale=${ow}:-2:flags=lanczos`, out], { input: o8 }); if (r.status) console.log(String(r.stderr)); else console.log('wrote', out);
