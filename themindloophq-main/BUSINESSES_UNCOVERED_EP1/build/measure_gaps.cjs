// House-style spacing check. Usage (from the episode folder):
//   node build/measure_gaps.cjs <frame.png> [more.png ...]
// For each 1080x1920 snapshot it finds the bottom of the series tag (y 300-440), the top of the caption line
// (y 1440-1620) and the first/last bright rows of the content in between, and prints the gap above and below.
// House rule: the two gaps differ by <= 40 px, and neither is 0 (0 means the content touches the tag or captions).
const { execFileSync } = require('child_process');
for (const f of process.argv.slice(2)) {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-vf', 'format=gray', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 26 });
  const W = 1080, rowMax = (y) => { let m = 0; for (let x = 0; x < W; x++) if (b[y * W + x] > m) m = b[y * W + x]; return m; };
  let tagB = -1; for (let y = 300; y < 440; y++) if (rowMax(y) > 70) tagB = y;
  let capT = -1; for (let y = 1440; y < 1620; y++) if (rowMax(y) > 70) { capT = y; break; }
  const lo = (tagB > 0 ? tagB : 392) + 1, hi = (capT > 0 ? capT : 1464) - 14; // -14 skips the caption box's top handle
  let top = -1, bot = -1; for (let y = lo; y < hi; y++) if (rowMax(y) > 70) { if (top < 0) top = y; bot = y; }
  const above = top - (tagB > 0 ? tagB : 392), below = (capT > 0 ? capT : 1464) - bot;
  console.log(f.split(/[\\/]/).pop().padEnd(28), 'above', above, 'below', below, Math.abs(above - below) <= 40 && above > 0 && below > 0 ? 'OK' : 'FIX');
}
