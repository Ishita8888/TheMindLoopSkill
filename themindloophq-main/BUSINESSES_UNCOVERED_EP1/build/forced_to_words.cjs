// Converts build/forced_words.txt (force_align.ps1 output) into build/words.json [{ w, a, b, c }] for the captions,
// keeping the script's own spelling and punctuation. House kit: all episode data comes from build/chunks.json:
// {
//   "chunks": [ { "start": 0.00, "text": "We use ChatGPT for all kinds of things.", "spoken": "we use chat G P T for all kinds of things" }, ... ],
//   "join": { "ChatGPT": 4, "highest-scoring": 2 }   // script words spoken as several recognised words
// }
// "start" = the chunk's start in the full voiceover (s). Script words split on spaces; a dash with spaces round it
// ("tokens —") is joined to the word before it with a no-break space in "text".
const fs = require('fs'), path = require('path');
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'chunks.json'), 'utf8'));
const join = cfg.join || {};
const rec = fs.readFileSync(path.join(__dirname, 'forced_words.txt'), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).map((l) => { const [c, w, a, b] = l.split('|'); return { c: +c, w, a: +a, b: +b }; });
const miss = rec.filter((x) => x.w === 'MISS' || Number.isNaN(x.a));
if (miss.length) throw new Error('recognizer missed chunks: ' + [...new Set(miss.map((x) => x.c))].join(', ') + ' (check "spoken" wording)');
const out = [];
cfg.chunks.forEach(({ start, text }, c) => {
  const off = Math.max(0, start - 0.05);
  const r = rec.filter((x) => x.c === c);
  const ws = text.split(' ');
  let k = 0;
  ws.forEach((w) => {
    const n = join[w] || 1;
    const first = r[k], last = r[k + n - 1]; k += n;
    if (!first || !last) throw new Error(`chunk ${c}: ran out of recognised words at "${w}"`);
    out.push({ w, a: +(off + first.a).toFixed(3), b: +(off + last.b).toFixed(3), c });
  });
  if (k !== r.length) throw new Error('word count mismatch in chunk ' + c);
});
fs.writeFileSync(path.join(__dirname, 'words.json'), JSON.stringify(out));
console.log(out.length, 'words;', out.map((x) => `${x.a.toFixed(2)} ${x.w}`).join(' | '));
