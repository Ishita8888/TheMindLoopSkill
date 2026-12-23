// The noise -> image canvas of shots 07-11 (one continuous transformation, a pure function of episode time).
// Levels: s = how much of the picture, n = noise strength, b = blur level (index into the blurred copies), c = colour.
(function (g) {
  const KEY = [ // L, s, n, b, c
    [0, 0, 1, 5, 0], [.14, .42, .84, 5, 0], [.28, .74, .66, 4.4, .06], [.42, .9, .52, 3.4, .16], [.56, .97, .42, 2.5, .34], [.7, 1, .3, 1.7, .85], [.85, 1, .16, .8, 1], [1, 1, 0, 0, 1]];
  // each refinement pass: [start time, level reached]
  const PASS = [[44.85, .05], [45.3, .10], [45.85, .145], [46.65, .19], [47.2, .235], [47.8, .28], [48.7, .33], [49.5, .38], [50.0, .42], [50.75, .46], [51.65, .51], [52.2, .56], [52.85, .63], [53.4, .70], [54.15, .76], [54.7, .81], [55.15, .85], [56.05, .885], [56.55, .92], [57.0, .955], [57.6, 1]];
  const DUR = .42, SOFT = .35;
  const sm = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  const par = (L) => { let i = 1; while (i < KEY.length - 1 && L > KEY[i][0]) i++; const a = KEY[i - 1], b = KEY[i], k = Math.max(0, Math.min(1, (L - a[0]) / (b[0] - a[0]))); return a.map((v, j) => v + (b[j] - v) * k); };
  // level at height y (0..1): every pass moves down the picture once, softly
  const level = (t, y) => { let L = 0; for (const [a, v] of PASS) { if (t <= a) break; const k = (t - a) / DUR * (1 + SOFT); L += (v - L) * sm((k - y) / SOFT); } return L; };
  function mul(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const CELL = 4, NW = 331, NH = 293; let NZ = null, ON = null;
  function noise() { if (NZ) return; const r = mul(77); NZ = new Float32Array(NW * NH * 3); ON = new Float32Array(NW * NH); for (let i = 0; i < NW * NH; i++) { const g3 = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r()); const l = g3(); for (let c = 0; c < 3; c++) NZ[i * 3 + c] = (l * .72 + g3() * .62) * 52; ON[i] = r(); } }
  // px: RGBA output (w*h*4); src: six RGBA copies of the picture, sharp to very blurred; fill: 0..1 how much of the canvas has noise yet
  function frame(px, w, h, src, t, fill) {
    noise(); const f = Math.floor(t * 12 + 1e-6), h1 = mul(f * 911 + 5), ox = (h1() * NW) | 0, oy = (h1() * NH) | 0; // flicker 12x a second
    for (let y = 0; y < h; y++) {
      const L = level(t, y / h), [, s, n, b, c] = par(L), b0 = Math.min(5, b | 0), b1 = Math.min(5, b0 + 1), fb = b - b0, A = src[b0], B = src[b1], base = 96 * (1 - s), ny = (y / CELL) | 0;
      // half of the noise stays put, half flickers; with less noise it calms down
      const live = .35 + .65 * Math.max(0, 1 - L * 4), still = Math.sqrt(1 - live * live), r0 = ((ny + oy) % NH) * NW, r1 = (ny % NH) * NW;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4, nx = (x / CELL) | 0, q0 = r0 + (nx + ox) % NW, q1 = r1 + nx % NW; let r = 0, g2 = 0, bl = 0;
        if (s > 0) { r = A[i] + (B[i] - A[i]) * fb; g2 = A[i + 1] + (B[i + 1] - A[i + 1]) * fb; bl = A[i + 2] + (B[i + 2] - A[i + 2]) * fb; const l = .3 * r + .59 * g2 + .11 * bl; r = l + (r - l) * c; g2 = l + (g2 - l) * c; bl = l + (bl - l) * c; }
        if (fill < 1 && ON[q1] > fill) { px[i] = 7; px[i + 1] = 8; px[i + 2] = 11; px[i + 3] = 255; continue; }
        px[i] = r * s + base + n * (NZ[q0 * 3] * live + NZ[q1 * 3] * still); px[i + 1] = g2 * s + base + n * (NZ[q0 * 3 + 1] * live + NZ[q1 * 3 + 1] * still); px[i + 2] = bl * s + base + n * (NZ[q0 * 3 + 2] * live + NZ[q1 * 3 + 2] * still); px[i + 3] = 255;
      }
    }
  }
  // attach to a <canvas>: images are fetched once per page; ready resolves when the canvas can draw
  let load = null;
  function pixels() { return (load = load || Promise.all([0, 1, 2, 3, 4, 5].map((k) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 936; c.height = 836; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 936, 836); ok(x.getImageData(0, 0, 936, 836).data); }; im.onerror = no; im.src = 'assets/img/bk' + k + '.png'; })))); }
  function attach(cv, key) {
    const x = cv.getContext('2d'), W = cv.width, H = cv.height, id = x.createImageData(W, H); let src = null, last = null, want = [0, 0];
    const draw = (t, fill = 1) => { want = [t, fill]; if (!src) return; const k = Math.round(t * 30) + '_' + fill.toFixed(3); if (k === last) return; last = k; frame(id.data, W, H, src, t, fill); x.putImageData(id, 0, 0); };
    const p = pixels().then((s) => { src = s; draw(...want); }); const hf = (g.__hf = g.__hf || {}); hf.buildReady = hf.buildReady || {}; hf.buildReady[key] = p; return draw;
  }
  g.Denoise = { frame, attach, level, PASS };
  if (typeof module !== 'undefined') module.exports = g.Denoise;
})(typeof window !== 'undefined' ? window : globalThis);
