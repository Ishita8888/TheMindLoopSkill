// EP4: the episode's one QR code, built for real: version 4 (33 x 33), level H, byte mode, 4 blocks of 9 data + 16 error-correction codewords.
// Exports every codeword, its block, its modules on the symbol, the damage (torn corner + sticker) and what a scanner reads through it.
const MSG = 'Coffee is on us today.', N = 33, ND = 9, NE = 16, NB = 4;
const EXP = [], LOG = []; { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; }
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
let G = [1]; for (let i = 0; i < NE; i++) { const n = Array(G.length + 1).fill(0); G.forEach((c, j) => { n[j] ^= c; n[j + 1] ^= mul(c, EXP[i]); }); G = n; }
// Reed-Solomon as the shift register that computes it; steps[k] = the 16 register values after k data codewords
function rs(data) { let r = Array(NE).fill(0); const steps = [r]; for (const d of data) { const f = d ^ r[0]; r = r.slice(1).concat(0).map((v, i) => v ^ mul(G[i + 1], f)); steps.push(r); } return { ec: r, steps }; }
// message -> bits -> 36 data codewords
let bits = '0100' + MSG.length.toString(2).padStart(8, '0') + [...MSG].map((c) => c.charCodeAt(0).toString(2).padStart(8, '0')).join('') + '0000';
bits += '0'.repeat((8 - bits.length % 8) % 8);
const used = bits.length / 8, data = bits.match(/.{8}/g).map((b) => parseInt(b, 2)); for (let i = 0; data.length < ND * NB; i++) data.push(i % 2 ? 17 : 236);
const blocks = Array.from({ length: NB }, (_, b) => { const d = data.slice(b * ND, (b + 1) * ND), r = rs(d); return { d, ec: r.ec, steps: r.steps, all: [...d, ...r.ec] }; });
// interleave: A1 B1 C1 D1 A2 B2 ...
const seq = []; for (let i = 0; i < ND + NE; i++) for (let b = 0; b < NB; b++) seq.push({ b, i, v: blocks[b].all[i], ec: i >= ND });
// function patterns
const M = Array.from({ length: N }, () => Array(N).fill(0)), F = Array.from({ length: N }, () => Array(N).fill(0)); // F: 1 finder, 2 other function module
const set = (x, y, v, f = 2) => { if (x >= 0 && y >= 0 && x < N && y < N) { M[y][x] = v ? 1 : 0; F[y][x] = f; } };
for (const [ox, oy] of [[0, 0], [N - 7, 0], [0, N - 7]]) for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) { const e = Math.max(Math.abs(x - 3), Math.abs(y - 3)); set(ox + x, oy + y, e === 3 || e < 2, 1); }
for (let i = 8; i < N - 8; i++) { set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) set(26 + x, 26 + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
const fmtCells = []; for (let i = 0; i < 15; i++) fmtCells.push([i < 6 ? [8, i] : i < 8 ? [8, i + 1] : i === 8 ? [7, 8] : [14 - i, 8], i < 8 ? [N - 1 - i, 8] : [8, N - 15 + i]]);
fmtCells.forEach((p) => p.forEach(([x, y]) => set(x, y, 0))); set(8, N - 8, 1);
// place codewords in the real zig-zag
const cells = seq.map(() => []); { let k = 0; for (let r = N - 1, up = true; r > 0; r -= 2, up = !up) { if (r === 6) r--; for (let j = 0; j < N; j++) for (const x of [r, r - 1]) { const y = up ? N - 1 - j : j; if (F[y][x]) continue; const c = k >> 3; if (c < seq.length) { cells[c].push([x, y]); M[y][x] = (seq[c].v >> (7 - (k & 7))) & 1; } k++; } } }
const MASK = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
function finish(m) {
  const o = M.map((r) => r.slice()); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && MASK[m](x, y)) o[y][x] ^= 1;
  const d = (2 << 3) | m; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537); const f = ((d << 10) | r) ^ 0x5412;
  fmtCells.forEach((p, i) => p.forEach(([x, y]) => { o[y][x] = (f >> i) & 1; })); return o;
}
const penalty = (o) => { let p = 0, dk = 0; for (const g of [(a, b) => o[a][b], (a, b) => o[b][a]]) for (let a = 0; a < N; a++) { let run = 1, s = '' + g(a, 0); for (let b = 1; b < N; b++) { s += g(a, b); if (g(a, b) === g(a, b - 1)) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } for (let b = 0; b + 11 <= N; b++) if (/^(10111010000|00001011101)$/.test(s.substr(b, 11))) p += 40; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { dk += o[y][x]; if (x && y && o[y][x] === o[y - 1][x] && o[y][x] === o[y][x - 1] && o[y][x] === o[y - 1][x - 1]) p += 3; } return p + 10 * Math.floor(Math.abs(dk * 20 - N * N * 10) / (N * N)); };
const mask = [0, 1, 2, 3, 4, 5, 6, 7].sort((a, b) => penalty(finish(a)) - penalty(finish(b)))[0], mod = finish(mask);
// ---------- damage, in module units (same place and shape in every shot) ----------
const TEAR = [[36.9, 20.2], [35.2, 22.0], [34.6, 22.4], [33.4, 24.4], [31.9, 25.2], [31.3, 26.9], [29.9, 27.9], [29.4, 29.4], [27.6, 30.2], [26.9, 31.7], [25.0, 32.8], [24.2, 34.6], [22.3, 35.4], [20.9, 36.9]]; // jagged line across the card's bottom-right corner
const STK = { x: 19.2, y: 13.6, r: 4.1 };
const torn = (x, y) => { x += .5; y += .5; for (let i = 0; i + 1 < TEAR.length; i++) { const [ax, ay] = TEAR[i], [bx, by] = TEAR[i + 1]; if (y >= Math.min(ay, by) && y <= Math.max(ay, by)) return x > ax + (bx - ax) * (y - ay) / (by - ay); } return y > TEAR[TEAR.length - 1][1] || false; };
const covered = (x, y, s = STK) => Math.hypot(x + .5 - s.x, y + .5 - s.y) < s.r;
const cwOf = Array.from({ length: N }, () => Array(N).fill(-1)); cells.forEach((l, c) => l.forEach(([x, y]) => { cwOf[y][x] = c; }));
// what a scanner reads: torn modules dark, stickered modules dark
const rx = seq.map((s, c) => { let v = 0; cells[c].forEach(([x, y]) => { const b = torn(x, y) || covered(x, y) ? 1 : mod[y][x]; v = v * 2 + (b ^ (MASK[mask](x, y) ? 1 : 0)); }); return v; });
const hitT = seq.map((s, c) => cells[c].some(([x, y]) => torn(x, y))), hitS = seq.map((s, c) => cells[c].some(([x, y]) => covered(x, y)));
module.exports = { MSG, N, ND, NE, NB, bits, used, data, blocks, seq, cells, cwOf, mod, F, mask, MASK, TEAR, STK, torn, covered, rx, hitT, hitS, rs };
if (require.main === module) {
  const cnt = (h) => blocks.map((_, b) => seq.filter((s, c) => s.b === b && h[c]).length).join(' ');
  console.log('mask', mask, 'used', used, 'torn/block', cnt(hitT), '| sticker/block', cnt(hitS), '| wrong values/block', cnt(seq.map((s, c) => rx[c] !== s.v)));
  console.log('A', blocks[0].all.join(' ')); console.log('A bad', seq.map((s, c) => (s.b === 0 && rx[c] !== s.v ? `#${s.i}:${s.v}->${rx[c]}` : '')).filter(Boolean).join(' '));
  const g = data.slice(); seq.forEach((s, c) => { if (!s.ec) g[s.b * ND + s.i] = rx[c]; }); const b = g.map((v) => v.toString(2).padStart(8, '0')).join('').slice(12); console.log('garbled', JSON.stringify(Array.from({ length: MSG.length }, (_, i) => String.fromCharCode(parseInt(b.substr(i * 8, 8), 2))).join('')));
}
