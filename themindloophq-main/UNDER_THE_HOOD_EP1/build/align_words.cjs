// Word timings for the karaoke captions.
// Chunk boundaries come from silence detection + per-chunk speech recognition (verified text, see make_scenes.cjs header).
// Inside a chunk, each word gets a syllable-weighted share; every internal boundary is then moved to the quietest
// point of the 20 ms loudness envelope (build/rms20.txt) near its estimate (dynamic programming, monotonic, min 0.08 s a word).
// Output: build/words.json [{ w, a, b, c }]  (c = chunk index)
const fs = require('fs'), path = require('path');
const B = __dirname;
const CH = [
  [0.00, 3.01, 'We use ChatGPT for all kinds of things.'],
  [3.52, 6.41, 'But have you ever wondered how it actually comes up with an answer?'],
  [7.26, 9.25, 'Your message is split into tokens\u00a0—'],
  [9.60, 11.70, 'small pieces that can be whole words,'],
  [11.98, 12.80, 'parts of words'],
  [12.95, 13.85, 'or punctuation.'],
  [14.65, 15.43, 'During training,'],
  [15.73, 20.03, 'the model practised predicting what comes next across huge amounts of text.'],
  [20.67, 23.82, 'Its internal parameters were adjusted as it learned patterns.'],
  [24.58, 26.05, 'Now imagine it sees:'],
  [26.40, 27.99, '“The cat sat on the...”'],
  [28.59, 30.87, 'It uses all those words as context.'],
  [31.44, 33.24, 'Possible continuations might be'],
  [33.38, 33.79, '“mat”,'],
  [34.11, 34.66, '“sofa”'],
  [34.90, 35.49, 'or “floor”.'],
  [36.26, 38.64, 'The model scores possible next tokens,'],
  [39.01, 41.18, 'then its generation method selects one\u00a0—'],
  [41.59, 43.72, 'not necessarily the highest-scoring one.'],
  [44.38, 45.82, 'Say it selects “mat”.'],
  [46.39, 48.05, 'That piece joins the sentence:'],
  [48.40, 49.96, '“The cat sat on the mat...”'],
  [50.65, 52.61, 'Now the model has more context.'],
  [53.04, 53.92, 'It predicts again,'],
  [54.27, 54.88, 'then again,'],
  [55.23, 57.61, 'using each new piece to guide the next.'],
  [58.16, 59.83, 'That’s how a response grows,'],
  [60.20, 62.18, 'one small prediction at a time.'],
  [62.74, 63.57, 'That’s the loop'],
  [63.69, 64.36, 'under the hood.'],
];
const SYL_FIX = { chatgpt: 3, the: 1, practised: 2, predicting: 3, punctuation: 4, continuations: 5, parameters: 4, internal: 3, generation: 4, necessarily: 5, 'highest-scoring': 4, sentence: 2, response: 2, prediction: 3, wondered: 2, actually: 4, possible: 3, adjusted: 3, learned: 1, patterns: 2, imagine: 3, context: 2, every: 2, each: 1, piece: 1, guide: 1, sees: 1, uses: 2, those: 1, comes: 1, scores: 1, selects: 2, joins: 1, tokens: 2, message: 2, pieces: 2, whole: 1, amounts: 2, huge: 1 };
const syl = (w) => {
  const k = w.toLowerCase().replace(/[^a-z’'-]/g, '').replace(/[’']/g, '');
  if (SYL_FIX[k]) return SYL_FIX[k];
  const m = k.replace(/e$/, '').match(/[aeiouy]+/g); return Math.max(1, m ? m.length : 1);
};
const rms = fs.readFileSync(path.join(B, 'rms20.txt'), 'utf8').trim().split(/\r?\n/).map((l) => { const [t, v] = l.split(/\s+/); return [+t, v === '-inf' ? -120 : +v]; });
const lv = (t) => { let lo = 0, hi = rms.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (rms[m][0] <= t) lo = m; else hi = m; } return rms[lo][1]; };

const out = [];
CH.forEach(([a, b, text], c) => {
  const ws = text.split(' ');
  const wt = ws.map((w) => syl(w) + 0.35 + (/[,.?:—]$/.test(w) ? 0.4 : 0)); // vowels + onset/coda weight, pause after punctuation
  const tot = wt.reduce((x, y) => x + y, 0);
  const est = []; let acc = 0;
  for (let i = 0; i < ws.length - 1; i++) { acc += wt[i]; est.push(a + (b - a) * acc / tot); }
  // DP over candidate boundary positions (10 ms grid)
  const step = 0.01, MINW = 0.08, WIN = 0.15, LAMBDA = 55; // dB per second of deviation
  let prev = [{ t: a, cost: 0, back: -1 }];
  const layers = [];
  for (let k = 0; k < est.length; k++) {
    const cand = [];
    for (let t = est[k] - WIN; t <= est[k] + WIN + 1e-9; t += step) {
      if (t <= a + MINW || t >= b - MINW) continue;
      let best = null;
      prev.forEach((p, pi) => { if (t - p.t >= MINW) { const cost = p.cost + lv(t) + LAMBDA * Math.abs(t - est[k]); if (!best || cost < best.cost) best = { t, cost, back: pi }; } });
      if (best) cand.push(best);
    }
    if (!cand.length) cand.push({ t: est[k], cost: (prev[0] || { cost: 0 }).cost, back: 0 });
    layers.push(cand); prev = cand;
  }
  const bounds = []; let bi = prev.reduce((m, x, i) => (x.cost < prev[m].cost ? i : m), 0);
  for (let k = layers.length - 1; k >= 0; k--) { const n = layers[k][bi]; bounds.unshift(n.t); bi = n.back; }
  const edges = [a, ...bounds, b];
  ws.forEach((w, i) => out.push({ w, a: +edges[i].toFixed(3), b: +edges[i + 1].toFixed(3), c }));
});
fs.writeFileSync(path.join(B, 'words.json'), JSON.stringify(out, null, 0));
console.log(out.length, 'words');
console.log(out.map((x) => `${x.a.toFixed(2)} ${x.w}`).join(' | '));
