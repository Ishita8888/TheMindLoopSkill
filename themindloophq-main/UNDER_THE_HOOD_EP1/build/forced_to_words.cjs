// Converts build/forced_words.txt (per-chunk forced alignment by Windows' recognizer) to build/words.json,
// using the script's own spelling and punctuation (CH texts from align_words.cjs).
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'align_words.cjs'), 'utf8');
const CH = eval(src.slice(src.indexOf('const CH = [') + 11, src.indexOf('];', src.indexOf('const CH = [')) + 1));
const rec = fs.readFileSync(path.join(__dirname, 'forced_words.txt'), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).map((l) => { const [c, w, a, b] = l.split('|'); return { c: +c, w, a: +a, b: +b }; });
const out = [];
CH.forEach(([a0, , text], c) => {
  const off = Math.max(0, a0 - 0.05);
  const r = rec.filter((x) => x.c === c);
  const ws = text.split(' ');
  let k = 0;
  ws.forEach((w) => {
    const n = w === 'ChatGPT' ? 4 : w === 'highest-scoring' ? 2 : 1;
    const first = r[k], last = r[k + n - 1]; k += n;
    out.push({ w, a: +(off + first.a).toFixed(3), b: +(off + last.b).toFixed(3), c });
  });
  if (k !== r.length) throw new Error('word count mismatch in chunk ' + c);
});
fs.writeFileSync(path.join(__dirname, 'words.json'), JSON.stringify(out));
console.log(out.length, 'words;', out.map((x) => `${x.a.toFixed(2)} ${x.w}`).join(' | '));
