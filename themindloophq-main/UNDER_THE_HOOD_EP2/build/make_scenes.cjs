// UNDER THE HOOD Ep 02: How does AI generate images from just text?
// One bookstore prompt followed from words, to numbers, to learned patterns, to noise, to the finished picture.
// Word timings: build/words.json. Pictures: build/image (path traced) + build/make_pictures.cjs. Denoise canvas: assets/denoise.js.
const path = require('path');
const H = require('./house.cjs');
const { r3, hash, SX, SW, AX, MIDY, centre } = H;
const ROOT = path.join(__dirname, '..');
const words = H.loadWords(__dirname);
const MAIN_FRAMES = 2061; // voiceover 68.676 s -> 68.7 s
const CUTS = [0, 156, 300, 666, 708, 872, 1119, 1289, 1457, 1676, 1808, MAIN_FRAMES];
const NAMES = ['s01-gallery', 's02-prompt-ui', 's03-bookstore', 's04-separate', 's05-numbers', 's06-patterns', 's07-noise', 's08-denoise', 's09-emerge', 's10-reveal', 's11-new'];
const START = (i) => r3(CUTS[i] / H.FPS), DUR = (i) => r3((CUTS[i + 1] - CUTS[i]) / H.FPS), L = (i, t) => r3(t - START(i));
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9’-]/g, '');
const at = (w, from = 0) => { const h = words.find((x) => norm(x.w) === w && x.a >= from); if (!h) throw new Error('no word ' + w); return h.a; };
const S = [];

// ================= S01 a gallery of generated images around the opening title =================
{
  const G = [['g_robot', 220, 557, 300, 600], ['g_city', 540, 557, 780, 600], ['g_moon', 860, 557, 780, 928], ['g_island', 220, 1312, 300, 928], ['g_fruit', 540, 1312, 300, 1256], ['g_balloon', 860, 1312, 780, 1256]];
  const pop = [0.15, 0.85, 1.75, 1.2, 0.5, 2.2], d = DUR(0);
  S[0] = H.comp(NAMES[0], d, `
    .g1 { position: absolute; width: 456px; height: 304px; margin: -152px 0 0 -228px; }
    .g1 div { width: 100%; height: 100%; border-radius: 28px; overflow: hidden; border: 2px solid #2A3140; box-shadow: 0 24px 60px rgba(0,0,0,.55); }
    .g1 img { width: 100%; height: 100%; object-fit: cover; display: block; }`,
  G.map(([n, x, y], i) => `      <div class="g1" id="s01-g${i}" style="left:${x}px;top:${y}px"><div id="s01-d${i}"><img src="assets/img/${n}.png" alt="" /></div></div>`).join('\n'),
  G.map(([, x, y, X, Y], i) => `    gsap.set('#s01-g${i}', { scale: 0.649 });
    tl.fromTo('#s01-d${i}', { opacity: 0.32, scale: 0.94, filter: 'blur(12px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.5, ease: 'power3.out' }, ${pop[i]});
    tl.to('#s01-g${i}', { y: ${Y - y}, duration: 0.55, ease: 'power2.inOut' }, ${[3.2, 3.2, 3.0, 3.0, 3.2, 3.2][i]}); tl.to('#s01-g${i}', { x: ${X - x}, duration: 0.55, ease: 'power2.inOut' }, ${[3.3, 3.3, 3.2, 3.2, 3.3, 3.3][i]}); tl.to('#s01-g${i}', { scale: 1, duration: 0.45, ease: 'power2.out' }, 3.7);
    tl.to('#s01-d${i}', { opacity: 0, scale: 0.82, filter: 'blur(10px)', duration: 0.32, ease: 'power2.in' }, ${r3(4.8 + i * 0.015)});`).join('\n'), { fade: false });
}

// ================= S02 the chat app: a prompt is typed, Generate is tapped, the app gives way to the example =================
{
  const T = 'A robot in a flower field', wh = 720, top = Math.round(MIDY - wh / 2), i = 1, ty = L(i, at('type')) - 0.35, tap = L(i, at('generate', 8)), d = DUR(i);
  const pills = [['Create an image', 1], ['Write or edit'], ['Look something up']];
  S[i] = H.comp(NAMES[i], d, `
    #s02-hi { position: absolute; left: 0; right: 0; top: 176px; text-align: center; font: 700 52px/64px 'Inter', sans-serif; color: #FFFFFF; }
    .pl2 { position: absolute; left: 50%; transform: translateX(-50%); height: 76px; padding: 0 36px; border-radius: 38px; border: 2px solid #3A3A3A; font: 400 36px/72px 'Inter', sans-serif; color: #CFCFCF; white-space: nowrap; }
    .pl2.on { background: #2F2F2F; color: #FFFFFF; }
    #s02-tx { position: absolute; left: 126px; bottom: 26px; font: 400 38px/100px 'Inter', sans-serif; color: #FFFFFF; white-space: nowrap; }
    #s02-tx span { opacity: 0; } #s02-tx i { position: absolute; width: 3px; height: 46px; top: 27px; background: #3D83F7; }
    #s02-gen { position: absolute; right: 36px; bottom: 36px; width: 212px; height: 84px; border-radius: 42px; background: #3D83F7; font: 700 36px/84px 'Inter', sans-serif; color: #FFFFFF; text-align: center; }
    #s02-rip { position: absolute; right: 36px; bottom: 36px; width: 212px; height: 84px; border-radius: 42px; border: 4px solid #8DB8FF; }`,
  `      <div id="s02-w">${H.chatWindow('s02-win', top, wh, `<div id="s02-hi">What can I help with?</div>${pills.map(([t, on], k) => `<div class="pl2${on ? ' on' : ''}" style="top:${276 + k * 96}px">${t}</div>`).join('')}`)
    .replace(/<\/div>$/, `<div id="s02-tx">${[...T].map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</div><div id="s02-rip"></div><div id="s02-gen">Generate</div></div>`)}</div>`,
  `    gsap.set(['#s02-gen', '#s02-rip'], { opacity: 0 });
    tl.fromTo('#s02-win', { opacity: 0, y: 50, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power3.out' }, 0.05);
    tl.to('#s02-win .ph', { opacity: 0, duration: 0.08 }, ${r3(ty - 0.05)});
    tl.to('#s02-tx span', { opacity: 1, duration: 0.02, stagger: 0.048 }, ${r3(ty)});
    tl.to(['#s02-win .mic', '#s02-win .vb'], { opacity: 0, duration: 0.15 }, ${r3(ty + 0.1)});
    tl.fromTo('#s02-gen', { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(1.4)' }, ${r3(ty + 0.2)});
    tl.to('#s02-gen', { scale: 0.92, duration: 0.1, ease: 'power2.out' }, ${tap}); tl.to('#s02-gen', { scale: 1, duration: 0.2, ease: 'power2.out' }, ${r3(tap + 0.1)});
    tl.fromTo('#s02-rip', { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.35, duration: 0.45, ease: 'power2.out' }, ${r3(tap + 0.08)});
    tl.to('#s02-w', { opacity: 0, scale: 1.06, filter: 'blur(12px)', duration: 0.4, ease: 'power2.in' }, ${r3(d - 0.42)});`);
}

// ================= the bookstore prompt, set in mono so every word has a fixed place (shots 03–05) =================
const PF = 54, CW = PF * 0.6, LH = 82, PX = 117, PY = 540, PH = 6 * LH + 88;
const LINES = ['A small bookstore on a', 'rainy evening, warm light', 'glowing through its', 'windows, books stacked', 'outside, and a bicycle by', 'the entrance.'];
const KEYS = { bookstore: 1, rainy: 1, evening: 1, warm: 1, light: 1, windows: 1, books: 1, bicycle: 1 };
const pw = []; { const from = words.findIndex((w) => /^“A$/.test(w.w)); let n = 0; LINES.forEach((ln, l) => { let c = 0; ln.split(' ').forEach((w) => { const s = words[from + n++]; if (norm(s.w) !== norm(w)) throw new Error(s.w + ' / ' + w); pw.push({ w, l, c, t: s.a, key: !!KEYS[norm(w)] }); c += w.length + 1; }); }); }
const promptHTML = (p, skip = () => false) => pw.map((q, i) => (skip(q) ? '' : `<span class="pw${q.key ? ' key' : ''}" id="${p}-p${i}" style="left:${r3(PX + q.c * CW)}px;top:${PY + 44 + q.l * LH}px">${q.w}</span>`)).join('');
const PCSS = `
    .pw { position: absolute; font: 400 ${PF}px/${LH}px 'JetBrains Mono', monospace; color: #F4F1EA; white-space: nowrap; } .pw.key { font-weight: 700; color: #38E1D3; }`;
const st = (d, o = '') => `<path d="${d}" pathLength="1" ${o}/>`;
const HINT = [ // line drawings, 171 x 171
  ['bookstore', st('M35 70 L46 42 H125 L136 70 Z M42 70 V134 H129 V70 M52 84 H92 V116 H52 Z M102 84 H120 V134 H102 Z')],
  ['rainy', st('M48 34 L40 62 M84 30 L76 58 M120 36 L112 64 M62 72 L54 100 M100 70 L92 98 M136 78 L128 106 M42 108 L36 130 M80 110 L74 132 M116 112 L110 134')],
  ['warm', st('M44 38 H127 V132 H44 Z M85.5 38 V132 M44 85 H127', 'class="wm"')],
  ['books', st('M46 112 H126 V132 H46 Z M52 92 H120 V112 H52 Z M44 72 H112 V92 H44 Z M56 52 H124 V72 H56 Z')],
  ['bicycle', st('M24 106 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0 M99 106 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0 M48 106 L64 68 H108 L82 106 H48 M64 68 L82 106 M123 106 L104 56 H118 M56 62 H72')]];
const HY = PY + PH + 28, hintsHTML = (p) => HINT.map(([k, d], i) => `<div class="ht" id="${p}-h${i}" style="left:${SX + i * 191}px;top:${HY}px"><div class="gl${k === 'warm' ? ' wg' : ''}" id="${p}-gl${i}"></div><svg viewBox="0 0 171 171" fill="none" stroke="#F4F1EA" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${d}</svg></div>`).join('');
const HCSS = `
    .ht { position: absolute; width: 172px; height: 172px; border-radius: 28px; background: #12161D; border: 2px solid #252C39; overflow: hidden; } .ht svg { position: absolute; left: 0; top: 0; width: 168px; height: 168px; } .ht path { stroke-dasharray: 1; stroke-dashoffset: 0; }
    .ht .gl { position: absolute; inset: 0; opacity: 0; background: radial-gradient(90px 90px at 50% 50%, rgba(56,225,211,.22), rgba(56,225,211,0)); } .ht .wg { background: radial-gradient(80px 80px at 50% 50%, rgba(255,214,150,.75), rgba(255,190,110,0)); } .ht .wm { stroke: #FFE2B0; }`;
const PANEL = (p) => `<div class="panel" id="${p}-pan" style="left:${SX}px;top:${PY}px;width:${SW}px;height:${PH}px;border-color:#4A5468"></div>`;
const C3 = centre(PY, HY + 172);

// ================= S03 the prompt builds word by word; each phrase wakes a small visual hint =================
{
  const i = 2, d = DUR(i);
  const ht = [at('bookstore', 13), at('rainy', 14), at('warm', 16), at('books', 18), at('bicycle', 20)];
  S[i] = H.comp(NAMES[i], d, PCSS + HCSS + `
    #s03-car { position: absolute; left: ${PX}px; top: ${PY + 58}px; width: 5px; height: 56px; background: #38E1D3; }
    .ht.off { border-style: dashed; background: rgba(18,22,29,.5); }`,
  `      ${PANEL('s03')}
      ${HINT.map((_, k) => `<div class="ht off" id="s03-o${k}" style="left:${SX + k * 191}px;top:${HY}px"></div>`).join('')}
      ${hintsHTML('s03')}
      <i id="s03-car"></i>
      ${promptHTML('s03')}`,
  `    tl.fromTo('#s03-pan', { opacity: 0, y: 40, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power3.out' }, 0.05);
    IN(tl, '.ht.off', 0.35);
    tl.fromTo('#s03-car', { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.5);
    ${[1.0, 1.9, 2.75].map((t) => `tl.to('#s03-car', { opacity: 0, duration: 0.05 }, ${t}); tl.to('#s03-car', { opacity: 1, duration: 0.05 }, ${r3(t + 0.35)});`).join(' ')}
    ${pw.map((q, k) => `IN(tl, '#s03-p${k}', ${r3(L(i, q.t) - 0.06)}, { d: 0.22, y: 10 }); tl.set('#s03-car', { x: ${r3((q.c + q.w.length) * CW + 6)}, y: ${q.l * LH} }, ${r3(L(i, q.t))});`).join('\n    ')}
    tl.to('#s03-car', { opacity: 0, duration: 0.2 }, ${r3(d - 0.6)});
    ${ht.map((t, k) => { const a = r3(L(i, t) - 0.1), e = r3((k < 4 ? L(i, ht[k + 1]) : L(i, 21.75)) - 0.1); return `tl.fromTo('#s03-h${k}', { opacity: 0 }, { opacity: 1, duration: 0.2 }, ${a}); tl.fromTo('#s03-h${k} path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, ${a});
    tl.to('#s03-h${k}', { borderColor: '#38E1D3', boxShadow: '0 0 32px rgba(56,225,211,.3)', duration: 0.2 }, ${a}); tl.to('#s03-gl${k}', { opacity: 1, duration: 0.6 }, ${r3(a + 0.3)});
    tl.to('#s03-h${k}', { borderColor: '#252C39', boxShadow: '0 0 0px rgba(56,225,211,0)', duration: 0.3 }, ${e}); ${k === 2 ? '' : `tl.to('#s03-gl${k}', { opacity: 0, duration: 0.3 }, ${e});`}`; }).join('\n    ')}`,
  { cam: [C3, C3] });
}

// ================= shots 04–06: the four phrases as rows =================
const TERM = ['bookstore', 'rainy evening', 'warm light', 'bicycle'], TF = 40, TW = 24;
const RH = 172, RG = 60, RY = (k) => 494 + k * (RH + RG), LBW = 360, VX = SX + LBW + 40, CEW = 82, CEH = 82, CG = 8.8;
const chipX = SX, lblH = 96; // label chip, vertically centred in its row
const termCSS = `
    .tm { position: absolute; left: ${SX}px; width: ${LBW}px; height: ${lblH}px; border-radius: 22px; background: #161B24; border: 2px solid #38E1D3; box-shadow: 0 0 26px rgba(56,225,211,.18); font: 700 ${TF}px/${lblH - 4}px 'JetBrains Mono', monospace; color: #F4F1EA; text-align: center; white-space: nowrap; }`;

// ================= S04 the sentence comes apart into its meaningful groups =================
{
  const i = 3, d = DUR(i); let mv = '';
  const term = { bookstore: [0, 0], rainy: [1, 0], evening: [1, 6], warm: [2, 0], light: [2, 5], bicycle: [3, 0] };
  pw.forEach((q, k) => {
    const m = term[norm(q.w)]; if (!m) { mv += `\n    tl.to('#s04-p${k}', { opacity: 0, filter: 'blur(8px)', duration: 0.35, ease: 'power2.in' }, ${r3(0.2 + (k % 5) * 0.03)});`; return; }
    const w = norm(q.w), n = TERM[m[0]].length, x = SX + LBW / 2 - n * TW / 2 + m[1] * TW, y = RY(m[0]) + RH / 2 - LH / 2;
    mv += `\n    tl.to('#s04-p${k}', { x: ${r3(x - (PX + q.c * CW))}, y: ${r3(y - (PY + 44 + q.l * LH) + (LH - LH * TF / PF) / 2 - C3)}, scale: ${r3(TF / PF)}, color: '#F4F1EA', duration: 0.75, ease: 'power2.inOut' }, ${r3(0.42 + m[0] * 0.05)});`;
    if (q.w !== w) mv += `\n    tl.to('#s04-c${k}', { opacity: 0, duration: 0.2 }, 0.3);`;
  });
  S[i] = H.comp(NAMES[i], d, PCSS + HCSS + termCSS + ` .pw { transform-origin: 0 0; }`,
  `      ${PANEL('s04')}${hintsHTML('s04')}
      ${TERM.map((_, k) => `<div class="tm" id="s04-t${k}" style="top:${RY(k) + (RH - lblH) / 2 - C3}px"></div>`).join('')}
      ${pw.reduce((h, q, k) => h.replace(`>${q.w}</span>`, term[norm(q.w)] && norm(q.w) !== q.w ? `>${norm(q.w)}<b id="s04-c${k}">${q.w.slice(norm(q.w).length)}</b></span>` : `>${q.w}</span>`), promptHTML('s04'))}`,
  `    gsap.set('#s04-gl2', { opacity: 1 }); gsap.set('.tm', { opacity: 0 });
    OUTF(tl, '.ht', 0.1, 0.3);
    tl.to('#s04-pan', { opacity: 0, scale: 1.04, duration: 0.45, ease: 'power2.inOut' }, 0.25);${mv}
    tl.fromTo('.tm', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.05 }, 0.9);`, { fade: false, cam: [C3, C3] });
}

// ================= S05 words -> vectors; related meanings share similar values =================
const V = [ // 12 values per phrase; the linked columns end up close to each other
  [.8, -.3, .5, .9, -.6, .2, .4, .7, -.2, .6, -.8, .3], [-.5, .7, .3, .5, -.7, .9, .2, .8, -.4, -.9, .6, .5],
  [.3, .8, -.2, .6, -.5, .7, .9, -.6, .4, .5, .7, -.3], [.9, -.4, .8, .5, .6, -.2, -.7, .3, .5, .8, -.5, .4]];
const LINKS = [[0, 1], [0, 3], [1, 0], [1, 4], [2, 1], [2, 5], [2, 3]]; // [upper row, column]: bottom cell of the row ~ top cell of the next
LINKS.forEach(([r, c]) => { V[r + 1][c] = V[r][6 + c]; });
const fmt = (v) => (v < 0 ? '-' : '') + '.' + Math.round(Math.abs(v) * 10), cellBG = (v) => (v > 0 ? `rgba(56,225,211,${r3(0.06 + 0.42 * v)})` : `rgba(142,151,168,${r3(0.05 + 0.22 * -v)})`);
const cx = (c) => r3(VX + (c % 6) * (CEW + CG));
{
  const i = 4, d = DUR(i), t0 = L(i, at('converts', 24)), tl0 = L(i, at('relationships')) - 0.45;
  const cells = S.cells = V.map((v, r) => v.map((x, c) => `<div class="ce" id="s05-c${r}_${c}" style="left:${cx(c)}px;top:${RY(r) + (c > 5 ? CEH + 8 : 0)}px;background:${cellBG(x)}">${fmt(x)}</div>`).join('')).join('\n      ');
  S[i] = H.comp(NAMES[i], d, termCSS + (S.ceCSS = `
    .ce { position: absolute; width: ${CEW}px; height: ${CEH}px; border-radius: 16px; border: 2px solid #2A3140; font: 700 32px/${CEH - 4}px 'JetBrains Mono', monospace; color: #F4F1EA; text-align: center; }
    .ln { position: absolute; width: 4px; height: ${RG}px; margin-left: -2px; border-radius: 2px; background: #38E1D3; box-shadow: 0 0 12px rgba(56,225,211,.7); transform-origin: 50% 0; }`),
  `      ${TERM.map((t, k) => `<div class="tm" id="s05-t${k}" style="top:${RY(k) + (RH - lblH) / 2}px">${t}</div>`).join('')}
      ${cells}
      ${S.lines = LINKS.map(([r, c], k) => `<div class="ln" id="s05-l${k}" style="left:${r3(cx(c) + CEW / 2)}px;top:${RY(r) + RH}px"></div>`).join('')}`,
  `    const CE = ${JSON.stringify(V.map((v) => v.map(fmt)))}.map((v, r) => v.map((x, c) => ({ el: Q('#s05-c' + r + '_' + c), x, on: ${r3(t0 - 0.1)} + r * 0.14 + (c % 6) * 0.08 + (c > 5 ? 0.12 : 0), r, c })));
    const digits = (t) => CE.forEach((v) => v.forEach((e) => { const k = Math.floor(t * 15), q = Math.sin((e.r * 12 + e.c + 1) * 12.9898 + k * 78.233) * 43758.5453, f = q - Math.floor(q), s = t < e.on + 0.55 ? (f > 0.5 ? '' : '-') + '.' + Math.floor(1 + f * 97 % 9) : e.x; if (e.el.textContent !== s) e.el.textContent = s; }));
    CE.forEach((v) => v.forEach((e) => tl.fromTo(e.el, { opacity: 0, x: -36, filter: 'blur(8px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.35, ease: 'power3.out' }, e.on)));
    ${TERM.map((_, k) => `tl.fromTo('#s05-t${k}', { boxShadow: '0 0 26px rgba(56,225,211,.18)' }, { boxShadow: '0 0 46px rgba(56,225,211,.6)', duration: 0.25, yoyo: true, repeat: 1 }, ${r3(t0 - 0.15 + k * 0.14)});`).join('\n    ')}
    ${LINKS.map(([r, c], k) => { const t = r3(tl0 + k * 0.1); return `tl.fromTo('#s05-l${k}', { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: 'power2.out' }, ${t}); tl.to(['#s05-c${r}_${c + 6}', '#s05-c${r + 1}_${c}'], { borderColor: '#38E1D3', boxShadow: '0 0 20px rgba(56,225,211,.4)', duration: 0.25 }, ${t});`; }).join('\n    ')}
    digits(0); tl.to({}, { duration: ${d}, onUpdate: () => digits(tl.time()) }, 0);`, { fade: false });
}

// ================= S06 what training tied to each phrase: picture patterns wake up beside the numbers =================
const IMG = { x: SX, w: 936, h: 836, y: 492 };
{
  const i = 5, d = DUR(i), PS = 250, GP = 50, Y6 = (k) => 503 + k * (PS + GP), X6 = [488, 758];
  const F = [['f_shelf', 'f_books'], ['f_drops', 'f_wet'], ['f_glow', 'f_refl']];
  const conn = L(i, at('connect')), full = [L(i, at('bookstore', 33)), L(i, at('wet')) - 0.1, L(i, at('light', 35))], w0 = [conn - 0.1, conn + 0.4, conn + 0.8], out = d - 0.62;
  const mini = (k) => V[k].map((v, c) => `<i style="left:${(c % 6) * 57}px;top:${c > 5 ? 36 : 0}px;background:${cellBG(v)}"></i>`).join('');
  const cyR = (k) => Y6(k) + 73, cyc = (k) => Y6(k) + PS / 2;
  const links = [0, 1, 2].map((k) => [0, 1].map((j) => (j === 0 ? `M${SX + LBW - 20 + 0} ${cyR(k) + 30} C${SX + LBW + 20} ${cyR(k) + 30} ${X6[0] - 40} ${cyc(k)} ${X6[0]} ${cyc(k)}` : `M${X6[0] + PS} ${cyc(k)} H${X6[1]}`)));
  const crossY = Y6(1) + PS + GP / 2, cross = `M${SX + LBW - 20} ${cyR(2) + 14} C${SX + LBW + 34} ${cyR(2) + 14} ${SX + LBW + 6} ${crossY} ${SX + LBW + 66} ${crossY} H${X6[1] + PS / 2 - 24} Q${X6[1] + PS / 2} ${crossY} ${X6[1] + PS / 2} ${crossY - GP / 2}`;
  S[i] = H.comp(NAMES[i], d, termCSS.replace(`width: ${LBW}px`, `width: ${LBW - 20}px`) + S.ceCSS + `
    .mv { position: absolute; left: ${SX}px; width: 340px; height: 66px; } .mv i { position: absolute; width: 51px; height: 30px; border-radius: 8px; border: 1px solid #2A3140; }
    .pt { position: absolute; width: ${PS}px; height: ${PS}px; border-radius: 26px; overflow: hidden; border: 2px solid #2A3140; background: #0E1218; } .pt img { position: absolute; left: -2px; top: -2px; width: ${PS}px; height: ${PS}px; }
    #s06-sv { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: visible; } #s06-sv path { fill: none; stroke: #38E1D3; stroke-width: 4; stroke-linecap: round; filter: drop-shadow(0 0 6px rgba(56,225,211,.6)); stroke-dasharray: 1; }
    #s06-fr { position: absolute; left: ${IMG.x}px; top: ${MIDY - IMG.h / 2}px; width: ${IMG.w}px; height: ${IMG.h}px; border-radius: 28px; border: 2px solid #252C39; background: #07080B; }`,
  `      <div id="s06-fr"></div>
      <div id="s06-old">${(S.cells + S.lines).replace(/s05-/g, 's06-o')}</div>
      <div id="s06-net">
      <svg id="s06-sv" viewBox="0 0 1080 1920">${links.map((a, k) => a.map((p, j) => `<path id="s06-k${k}${j}" d="${p}" pathLength="1"/>`).join('')).join('')}<path id="s06-x" d="${cross}" pathLength="1"/></svg>
      ${[0, 1, 2].map((k) => `<div class="tm" id="s06-t${k}" style="top:${Y6(k) + 30}px">${TERM[k]}</div><div class="mv" id="s06-m${k}" style="top:${Y6(k) + 150}px">${mini(k)}</div>`).join('\n      ')}
      </div>
      <div class="tm" id="s06-t3" style="width:${LBW}px;top:${RY(3) + (RH - lblH) / 2}px">${TERM[3]}</div>
      ${F.map((a, k) => a.map((f, j) => `<div class="pt" id="s06-p${k}${j}" style="left:${X6[j]}px;top:${Y6(k)}px"><img src="assets/img/${f}_a.png" alt="" /><img id="s06-b${k}${j}" src="assets/img/${f}_b.png" alt="" /><img id="s06-f${k}${j}" src="assets/img/${f}.png" alt="" /></div>`).join('')).join('\n      ')}
      ${H.lockAround('s06-lock', X6[1], Y6(1), PS, PS, 12)}`,
  `    gsap.set('#s06-lock', { opacity: 0 });
    ${[0, 1, 2].map((k) => `tl.fromTo('#s06-t${k}', { y: ${RY(k) + (RH - lblH) / 2 - (Y6(k) + 30)}, width: ${LBW} }, { y: 0, width: ${LBW - 20}, duration: 0.7, ease: 'power2.inOut' }, 0); IN(tl, '#s06-m${k}', ${r3(0.45 + k * 0.08)});`).join('\n    ')}
    OUTF(tl, '#s06-t3', 0, 0.3); tl.fromTo('#s06-old', { opacity: 1, x: 0 }, { opacity: 0, x: -60, filter: 'blur(8px)', duration: 0.45, ease: 'power2.in' }, 0);
    gsap.set(${JSON.stringify([...new Set(LINKS.flatMap(([r, c]) => [`#s06-oc${r}_${c + 6}`, `#s06-oc${r + 1}_${c}`]))])}, { borderColor: '#38E1D3', boxShadow: '0 0 20px rgba(56,225,211,.4)' });
    ${F.map((a, k) => a.map((_, j) => `tl.fromTo('#s06-k${k}${j}', { strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 0.4, ease: 'power2.inOut' }, ${r3(w0[k] + j * 0.35)});
    tl.fromTo('#s06-p${k}${j}', { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out' }, ${r3(w0[k] + 0.25 + j * 0.3)});
    tl.fromTo('#s06-b${k}${j}', { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'none' }, ${r3(Math.min(w0[k] + 0.9 + j * 0.25, full[k] - 0.5))});
    tl.fromTo('#s06-f${k}${j}', { opacity: 0 }, { opacity: 1, duration: 0.55, ease: 'power1.inOut' }, ${r3(full[k] - 0.1 + j * 0.25)});`).join('\n    ')).join('\n    ')}
    tl.fromTo('#s06-x', { strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 0.6, ease: 'power2.inOut' }, ${r3(L(i, at('reflects')) - 0.1)});
    tl.fromTo('#s06-lock', { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.4)' }, ${r3(L(i, at('wet')))});
    tl.to('#s06-lock', { opacity: 0, duration: 0.2 }, ${r3(out - 0.1)}); tl.to('#s06-net', { opacity: 0, duration: 0.35, ease: 'power2.in' }, ${r3(out)});
    ${F.map((a, k) => a.map((_, j) => `tl.to('#s06-p${k}${j}', { x: ${AX - X6[j] - PS / 2}, y: ${MIDY - cyc(k)}, scale: 0.3, opacity: 0, filter: 'blur(8px)', duration: 0.5, ease: 'power2.in' }, ${r3(out + 0.02 * (k + j))});`).join('\n    ')).join('\n    ')}
    tl.fromTo('#s06-fr', { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' }, ${r3(d - 0.47)});`, { fade: false });
}

// ================= S07–S10 one image canvas: noise -> picture =================
const STY = IMG.y + IMG.h + 24, STH = 112, C7 = centre(IMG.y, IMG.y + IMG.h), C8 = centre(IMG.y, STY + STH), Z0 = 1.09;
const STEPS = 21; // = refinement passes in assets/denoise.js
const PTXT = [['A small '], ['bookstore', 1], [' on a '], ['rainy evening', 1], [', '], ['warm light', 1], [' glowing through its windows, '], ['books', 1], [' stacked outside, and a '], ['bicycle', 1], [' by the entrance.']];
const IMGCSS = `
    .im { position: absolute; left: ${IMG.x}px; top: ${IMG.y}px; width: ${IMG.w}px; height: ${IMG.h}px; border-radius: 28px; overflow: hidden; background: #07080B; } .im canvas, .im img { position: absolute; left: 0; top: 0; width: ${IMG.w}px; height: ${IMG.h}px; } .im img { object-fit: cover; } .im .z { position: absolute; inset: 0; }
    .im .bd { position: absolute; inset: 0; border-radius: 28px; border: 2px solid rgba(244,241,234,.14); }
    .strip { position: absolute; left: ${SX}px; top: ${STY}px; width: ${SW}px; height: ${STH}px; border-radius: 24px; background: #12161D; border: 2px solid #252C39; }
    .strip p { position: absolute; left: 22px; right: 10px; top: 10px; font: 400 28px/36px 'Inter', sans-serif; letter-spacing: -.028em; color: #C9CDD6; } .strip b { font-weight: 700; color: #F4F1EA; }
    .strip .tr { position: absolute; left: 22px; right: 22px; bottom: 12px; height: 8px; display: flex; gap: 6px; } .strip .tr i { flex: 1; border-radius: 4px; background: #38E1D3; opacity: .16; }`;
const canvasHTML = (p) => `<div class="im" id="${p}-im"><div class="z" id="${p}-z"><canvas id="${p}-cv" width="${IMG.w}" height="${IMG.h}"></canvas>${p === 's10' ? `<img id="${p}-fin" src="assets/img/bookstore.png" alt="" />` : ''}</div><div class="bd"></div></div>`;
const stripHTML = (p) => `<div class="strip" id="${p}-st"><p>${(() => { let k = 0; return PTXT.map(([t, b]) => (b ? `<b id="${p}-b${k++}">${t}</b>` : t)).join(''); })()}</p><div class="tr">${Array.from({ length: STEPS }, (_, k) => `<i id="${p}-i${k}"></i>`).join('')}</div></div>`;
const drawJS = (p, i, fill = '1') => `const draw = Denoise.attach(Q('#${p}-cv'), '${p}'); const D = () => { const t = tl.time(); draw(t + ${START(i)}, ${fill}); }; D(); tl.to({}, { duration: ${DUR(i)}, onUpdate: D }, 0);`;
require('../assets/denoise.js'); const { PASS } = globalThis.Denoise; if (PASS.length !== STEPS) throw new Error('STEPS');
const ticks = (p, i) => PASS.map(([t], k) => { const a = L(i, t); return a <= -0.3 ? `tl.set('#${p}-i${k}', { opacity: 1 }, 0);` : a < DUR(i) ? `tl.to('#${p}-i${k}', { opacity: 1, duration: 0.25 }, ${r3(Math.max(0, a))});` : ''; }).join(' ');
const LIB = (s) => s.replace('<script>', '<script src="assets/denoise.js"></script>\n  <script>');
{
  const i = 6; // empty canvas -> dense random noise
  S[i] = LIB(H.comp(NAMES[i], DUR(i), IMGCSS, `      ${canvasHTML('s07')}`,
    `    gsap.set('#s07-z', { scale: ${Z0} });
    ${drawJS('s07', i, `Math.max(0, Math.min(1, (t - ${r3(L(i, at('diffusion-based')) - 0.35)}) / 1.5))`)}`, { fade: false, cam: [C7, C7] }));
}
{
  const i = 7; // the prompt sits beside the picture; every pass removes some noise
  S[i] = LIB(H.comp(NAMES[i], DUR(i), IMGCSS, `      ${canvasHTML('s08')}
      ${stripHTML('s08')}`,
    `    gsap.set('#s08-z', { scale: ${Z0} });
    ${drawJS('s08', i)}
    tl.fromTo('#s08-st', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 0.5);
    tl.to('#s08-st', { borderColor: '#38E1D3', boxShadow: '0 0 36px rgba(56,225,211,.35)', duration: 0.25 }, ${r3(L(i, at('guidance', 43)) - 0.05)}); tl.to('#s08-st', { borderColor: '#252C39', boxShadow: '0 0 0px rgba(56,225,211,0)', duration: 0.5 }, ${r3(L(i, 44.7))});
    ${ticks('s08', i)}`, { fade: false, cam: [C7, C8] }));
}
{
  const i = 8;
  S[i] = LIB(H.comp(NAMES[i], DUR(i), IMGCSS, `      ${canvasHTML('s09')}
      ${stripHTML('s09')}`, `    gsap.set('#s09-z', { scale: ${Z0} });
    ${drawJS('s09', i)}
    ${ticks('s09', i)}`, { fade: false, cam: [C8, C8] }));
}
{
  const i = 9, m = L(i, at('matching'));
  S[i] = LIB(H.comp(NAMES[i], DUR(i), IMGCSS, `      ${canvasHTML('s10')}
      ${stripHTML('s10')}`, `    ${drawJS('s10', i)}
    tl.fromTo('#s10-fin', { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' }, ${r3(L(i, PASS[STEPS - 1][0] + 0.5))});
    tl.fromTo('#s10-z', { scale: ${Z0} }, { scale: 1, duration: 2.6, ease: 'power2.inOut' }, 0.5);
    tl.to(['#s10-b0', '#s10-b1', '#s10-b2', '#s10-b3', '#s10-b4'], { color: '#38E1D3', duration: 0.2, stagger: 0.16 }, ${r3(m - 0.1)});
    ${ticks('s10', i)}`, { fade: false, cam: [C8, C8] }));
}

// ================= S11 not a search result: something new. Closing diagram: words -> numbers -> noise -> refined -> image =================
{
  const i = 10, d = DUR(i), n0 = L(i, at('something')) - 0.45;
  const k1 = 0.66, k2 = 0.9, W2 = IMG.w * k2, H2 = IMG.h * k2, SH = 170, GY = 30, blockT = MIDY - (H2 + GY + SH) / 2, stripY = blockT + H2 + GY, c0 = C8 + IMG.y + IMG.h / 2, cN = blockT + H2 / 2;
  const T = [['t_a', 72, 476], ['f_glow', 392, 448], ['t_c', 712, 476], ['t_c', 72, 820], ['t_b', 712, 820], ['t_b', 72, 1164], ['f_front', 392, 1192], ['t_a', 712, 1164]];
  const TX = (k) => SX + k * 240, dg = [0, 3, 7, 9, 5, 11];
  S[i] = H.comp(NAMES[i], d, IMGCSS + `
    #s11-im { left: ${SX}px; top: ${c0 - IMG.h / 2}px; }
    .sr { position: absolute; width: 296px; height: 216px; border-radius: 20px; overflow: hidden; border: 2px solid #3A4252; } .sr img { width: 100%; height: 100%; object-fit: cover; display: block; filter: grayscale(1) brightness(1.15); }
    .fl { position: absolute; top: ${r3(stripY)}px; width: 216px; height: ${SH}px; border-radius: 24px; overflow: hidden; background: #12161D; border: 2px solid #2A3140; } .fl img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .fl p { position: absolute; left: 20px; top: 26px; font: 700 30px/38px 'JetBrains Mono', monospace; color: #F4F1EA; white-space: pre; } .fl p em { font-style: normal; color: #38E1D3; }
    .fl u { position: absolute; width: 58px; height: 58px; border-radius: 12px; font: 700 28px/58px 'JetBrains Mono', monospace; color: #F4F1EA; text-align: center; text-decoration: none; }
    .ar { position: absolute; top: ${r3(stripY + SH / 2 - 12)}px; width: 24px; height: 24px; } .ar svg { width: 24px; height: 24px; }`,
  `      ${T.map(([n, x, y], k) => `<div class="sr" id="s11-s${k}" style="left:${x}px;top:${y}px"><img src="assets/img/${n}.png" alt="" /></div>`).join('')}
      <div class="im" id="s11-im"><div class="z" id="s11-z"><img src="assets/img/bookstore.png" alt="" /></div><div class="bd" id="s11-bd"></div></div>
      <div id="s11-stw" style="position:absolute;inset:0;transform:translateY(${C8}px)">${stripHTML('s11')}</div>
      <div class="fl" id="s11-f0" style="left:${TX(0)}px"><p>A small\n<em>bookstore</em>\non a…</p></div>
      <div class="fl" id="s11-f1" style="left:${TX(1)}px">${dg.map((q, k) => `<u style="left:${13 + (k % 3) * 64}px;top:${22 + (k > 2 ? 64 : 0)}px;background:${cellBG(V[0][q])}">${fmt(V[0][q])}</u>`).join('')}</div>
      <div class="fl" id="s11-f2" style="left:${TX(2)}px"><img src="assets/img/st_noise.png" alt="" /></div>
      <div class="fl" id="s11-f3" style="left:${TX(3)}px"><img src="assets/img/st_half.png" alt="" /></div>
      ${[0, 1, 2].map((k) => `<div class="ar" style="left:${TX(k) + 216}px">${H.SV('<path d="M8 5l8 7-8 7"/>', 3.4, '#38E1D3')}</div>`).join('')}`,
  `    tl.set(['#s11-b0', '#s11-b1', '#s11-b2', '#s11-b3', '#s11-b4'], { color: '#38E1D3' }, 0); tl.set('#s11-st .tr i', { opacity: 1 }, 0);
    gsap.set(['.sr', '.fl', '.ar'], { opacity: 0 });
    tl.to('#s11-st', { opacity: 0, y: 20, duration: 0.3, ease: 'power2.in' }, 0.05);
    tl.fromTo('#s11-im', { y: 0, scale: 1 }, { y: ${r3(MIDY - c0)}, scale: ${k1}, duration: 0.75, ease: 'power2.inOut' }, 0.1);
    tl.fromTo('.sr', { opacity: 0, scale: 0.9 }, { opacity: 0.5, scale: 1, duration: 0.4, ease: 'power2.out', stagger: 0.07 }, ${r3(L(i, at('isn’t')) - 0.1)});
    tl.to('.sr', { opacity: 0, scale: 0.92, filter: 'blur(10px)', duration: 0.6, ease: 'power2.in', stagger: 0.03 }, ${r3(L(i, 63.35))});
    tl.to('#s11-im', { y: ${r3(cN - c0)}, scale: ${k2}, duration: 0.8, ease: 'power2.inOut' }, ${r3(L(i, 64.15))});
    ${[0, 1, 2, 3].map((k) => `IN(tl, '#s11-f${k}', ${r3(n0 + k * 0.22)});`).join(' ')} tl.to('.ar', { opacity: 1, duration: 0.3, stagger: 0.12 }, ${r3(n0 + 0.4)});
    tl.fromTo('#s11-z', { scale: 1 }, { scale: 1.07, duration: ${r3(d - 4.3)}, ease: 'power1.inOut', transformOrigin: '50% 58%' }, 4.3);
    ${[0, 1].map((lap) => [0, 1, 2, 3, 4].map((k) => { const t = r3(L(i, at('using', 66)) - 0.1 + lap * 1.15 + k * 0.2), e = k < 4 ? `#s11-f${k}` : '#s11-bd'; return `tl.to('${e}', { borderColor: '#38E1D3', boxShadow: '0 0 34px rgba(56,225,211,.55)', duration: 0.12 }, ${t}); tl.to('${e}', { borderColor: '${k < 4 ? '#2A3140' : 'rgba(244,241,234,.14)'}', boxShadow: '0 0 0px rgba(56,225,211,0)', duration: 0.35 }, ${r3(t + 0.14)});`; }).join(' ')).join('\n    ')}`, { fade: false });
}

const res = H.writeEpisode({
  root: ROOT, total: r3(MAIN_FRAMES / H.FPS), words,
  shots: NAMES.map((name, i) => ({ name, start: START(i), dur: DUR(i), html: S[i] })),
  series: 'Under the Hood', episode: 'Episode 02', title: 'How does AI generate images from just text?', emphasis: 'IMAGES',
});
console.log('wrote', NAMES.length, 'shots +', res.phrases, 'caption phrases');
