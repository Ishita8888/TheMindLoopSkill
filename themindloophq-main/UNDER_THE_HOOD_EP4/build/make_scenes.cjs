// UNDER THE HOOD Ep 04: Why a damaged QR code still works
// One real QR code (build/qr.cjs: version 4, level H, "Coffee is on us today.") followed from a cafe table, into its codewords and back.
// Every number, block, module and damaged value on screen is the code's own. 3D kit: assets/cafe.js. Word timings: build/words.json.
const fs = require('fs'), path = require('path');
const H = require('./house.cjs'), Q = require('./qr.cjs');
const { r3, SX, SW, MIDY } = H;
const ROOT = path.join(__dirname, '..');
const words = H.loadWords(__dirname);
fs.writeFileSync(path.join(ROOT, 'assets/qr-data.js'), 'window.QR = ' + JSON.stringify({ N: Q.N, ND: Q.ND, mod: Q.mod, F: Q.F, cwOf: Q.cwOf, ec: Q.seq.map((s) => +s.ec), TEAR: Q.TEAR, STK: Q.STK, dmg: Q.mod.map((r, y) => r.map((_, x) => +(Q.torn(x, y) || Q.covered(x, y)))) }) + ';\n');
const MAIN_FRAMES = 2978; // voiceover 99.239 s -> 99.267 s
const CUTS = [0, 303, 474, 735, 1005, 1335, 1617, 2156, 2375, 2543, 2753, MAIN_FRAMES];
const NAMES = ['s01-scan', 's02-extra', 's03-codewords', 's04-reed-solomon', 's05-relationships', 's06-recover', 's07-interleaving', 's08-levels', 's09-tradeoff', 's10-limits', 's11-message'];
const START = (i) => r3(CUTS[i] / H.FPS), DUR = (i) => r3((CUTS[i + 1] - CUTS[i]) / H.FPS);
const S = [], shot = (i, css, html, js, o) => { S[i] = H.comp(NAMES[i], DUR(i), CSS + css, html, js, { cam: [0, 0], ...o }); };
const local = (i) => (t) => r3(t - START(i));

const CSS = `
    .vw { position: absolute; left: ${SX}px; width: ${SW}px; border-radius: 28px; overflow: hidden; background: #0A0C10; box-shadow: 0 30px 80px rgba(0,0,0,.55); }
    .vw canvas { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
    .vw .fr { position: absolute; inset: 0; border-radius: 28px; border: 2px solid #4A5468; }
    .sv { position: absolute; left: 0; top: 0; overflow: visible; }
    .cap { position: absolute; font: 700 36px/44px 'Inter', sans-serif; color: #F4F1EA; white-space: nowrap; display: flex; align-items: center; gap: 16px; } .cap i { width: 24px; height: 24px; border-radius: 6px; background: #F4F1EA; } .cap.e i { background: #38E1D3; }
    .cw4 { position: absolute; width: 96px; height: 116px; border-radius: 16px; background: #1D232E; border: 2px solid #A9B1C0; color: #F4F1EA; font: 700 38px/72px 'JetBrains Mono', monospace; text-align: center; }
    .cw4.e { background: #0E2B2B; border-color: #38E1D3; color: #8DF3EA; }
    .cw4 .n { position: absolute; left: 0; right: 0; top: 0; } .cw4 .bt { position: absolute; left: 10px; right: 10px; bottom: 16px; display: flex; justify-content: space-between; }
    .cw4 .bt b { width: 8px; height: 18px; border-radius: 2px; background: #434D5E; } .cw4 .bt b.o { background: #F4F1EA; } .cw4.e .bt b { background: #1C5854; } .cw4.e .bt b.o { background: #38E1D3; }
    .bad { position: absolute; inset: -2px; border-radius: 16px; background: repeating-linear-gradient(135deg, #10141b 0 9px, #1b2029 9px 18px); border: 3px dashed #8E97A8; color: #A9B1C0; opacity: 0; } .bad .bt b { background: #333b48 !important; } .bad .bt b.o { background: #8E97A8 !important; }
    .lk { position: absolute; opacity: 0; } .lk .cm { width: 24px; height: 24px; } .lk .cm.tl, .lk .cm.tr { border-top-width: 5px; } .lk .cm.bl, .lk .cm.br { border-bottom-width: 5px; } .lk .cm.tl, .lk .cm.bl { border-left-width: 5px; } .lk .cm.tr, .lk .cm.br { border-right-width: 5px; }`;
const canvasFull = (id, top, h) => `      <div id="${id}-w" style="position:absolute;left:0;top:${top}px;width:1080px;height:${h}px"><canvas id="${id}-cv" width="1080" height="${h}"></canvas></div>`;
const run3 = (id, dur, w, h, body, opts) => `    { const { T, V, N, X, Y, cl, k, io, e, out, mix, hash } = K3; const st = K3.stage('${id}-cv', ${w}, ${h}, (w) => {
${body}
    }, ${opts}); tl.fromTo(st, { t: 0 }, { t: ${dur}, duration: ${dur}, ease: 'none' }, 0); }`;
// a value that is a pure function of the shot's time: f(t) writes the DOM
const clock = (dur, f) => `    { const c = { v: 0, get t() { return this.v; }, set t(x) { this.v = x; (${f})(x); } }; tl.fromTo(c, { t: 0 }, { t: ${dur}, duration: ${dur}, ease: 'none' }, 0); }`;
const bin = (v) => v.toString(2).padStart(8, '0');
const bitRow = (v) => `<div class="bt">${[...bin(v)].map((b) => `<b${b === '1' ? ' class="o"' : ''}></b>`).join('')}</div>`;
const cwTile = (id, x, y, v, ec, bad) => `<div class="cw4${ec ? ' e' : ''}" id="${id}" style="left:${x}px;top:${y}px"><span class="n">${v}</span>${bitRow(v)}${bad != null ? `<div class="bad" data-layout-allow-overlap id="${id}-b"><span class="n">${bad}</span>${bitRow(bad)}</div>` : ''}</div>`;
const lk = (id, x, y, w, h, p = 9) => `<div class="lk" id="${id}" style="left:${x - p}px;top:${y - p}px;width:${w + 2 * p}px;height:${h + 2 * p}px">${H.corners}</div>`;
const cap = (id, y, txt, ec, x = SX) => `<div class="cap${ec ? ' e' : ''}" id="${id}" style="left:${x}px;top:${y}px"><i></i>${txt}</div>`;
const A = Q.blocks[0], wrong = new Map(); Q.seq.forEach((s, c) => { if (Q.rx[c] !== s.v) wrong.set(s.b + '-' + s.i, Q.rx[c]); });
// block A on stage in shots 3-5: 9 original codewords in a row, 16 error-correction codewords in two rows of 8
const RY = 596, EY = [1010, 1138], dx = (i) => SX + i * 105, ex = (j) => SX + 52 + (j % 8) * 105, ey = (j) => EY[j >> 3];

// ================= S01 a card on a cafe table: torn, covered, scanned =================
{
  const d = DUR(0), WY = 440, WH = 976;
  shot(0, ``,
  `      <div class="vw" style="top:${WY}px;height:${WH}px"><canvas id="s01-cv" width="${SW}" height="${WH}"></canvas><div class="fr"></div></div>`,
  run3('s01', d, SW, WH, `      const c = K3.cafe(w);
      return (t) => { c.card.damage(t, 3.1, 4.3); const a = e(t, 4.55, 5.75), z = e(t, 8.25, 10.0); c.stand.rotation.x = -0.07 * (1 - z); const i = out(t, 4.8, 5.8), o = Math.pow(k(t, 8.2, 8.95), 2), s = k(t, 6.0, 6.85);
        c.phone.position.set(mix(95, 42, i) + o * 62, mix(-34, 8, i) - o * 40, 16); c.phone.rotation.set(-0.05, mix(-0.9, -0.13, i), mix(-0.4, -0.03, i) - o * 0.3); c.phone.draw({ scan: s, lock: out(t, 5.75, 6.05), res: out(t, 6.9, 7.3) });
        const ti = 1 - e(t, 2.85, 4.25); /* opening: the card stands below the title, then the camera moves in */ const D = mix(mix(mix(140, 122, e(t, 0, 4.6)), 186, a), 83, z) + ti * 88, q = mix(mix(-0.16, -0.05, e(t, 0, 4.6)), 0.0, a), tx = mix(mix(-2, 17, a), 0, z), ty = mix(mix(2.5, 5, a), 0, z) + ti * 30.5; w.scene.fog.near = 150 + ti * 90; w.scene.fog.far = 420 + ti * 90; c.lights.forEach((m) => { m.material.opacity = m.userData.o * (1 - .45 * ti); });
        w.look(V(tx + Math.sin(q) * D, ty + D * mix(0.07, 0.0, z), Math.cos(q) * D), V(tx, ty, 0)); };`, '{ bg: 0x1a1310, env: 0.6 }'), { fade: false });
}

// ---------- the field shots share one module style: paper mode (ink on paper) and data mode (white = data, cyan = error correction, grey = fixed patterns) ----------
const FIELD = `
      const C = (h) => new T.Color(h), col = { ink: C(0x07080b), d1: C(0xf4f1ea), d0: C(0x39414f), e1: C(0x2fd9ca), e0: C(0x12504c), g1: C(0x7b8598), g0: C(0x242b36), w1: C(0x59647a), w0: C(0x222935) }, tmp = new T.Color(), f = K3.field(w), one = { z: 0, c: tmp, a: 1, h: 0.5 };
      const kind = (x, y) => (QR.cwOf[y][x] < 0 ? 2 : QR.ec[QR.cwOf[y][x]] ? 1 : 0);`;
const legend = (id, y) => `      <div id="${id}-lg" style="position:absolute;left:${SX}px;width:${SW}px;top:${y}px;display:flex;justify-content:center;gap:64px"><div class="cap" id="${id}-l0" style="position:relative"><i></i>Original data</div><div class="cap e" id="${id}-l1" style="position:relative"><i></i>Error-correction data</div></div>`;

// ================= S02 inside the code: the message, and the extra information beside it =================
{
  const i = 1, d = DUR(i), L = local(i);
  shot(i, '', canvasFull('s02', 400, 940) + legend('s02', 1330) + `\n      <div class="vw" id="s02-vw" style="top:440px;height:976px"><canvas id="s02b-cv" width="${SW}" height="976"></canvas><div class="fr"></div></div>`,
  run3('s02', d, 1080, 940, FIELD + `
      const cd = K3.card(-4), dk = K3.slab(0x161b24); w.scene.add(cd); w.scene.add(dk); cd.position.z = -.5; dk.position.z = -.53; cd.damage(9, 0, 1); cd.corner.visible = false; cd.stk.position.z = .8; cd.main.children[0].material = K3.mat(0xf4f1ea, .8);
      const wp = K3.wipe(w, [cd], [dk]);
      return (t) => { const ln = mix(21.5, -21.5, io(k(t, ${L(11.2)}, ${L(12.3)}))), rv = ${L(12.5)}, rc = ${L(14.05)}; wp(ln);
        f.each((x, y) => { const kd = kind(x, y), on = QR.mod[y][x], p = cl((X(x + .5) - ln + 1) / 3), dm = QR.dmg[y][x], r = k(t, rv + (x * .5 + y) * .014, rv + .45 + (x * .5 + y) * .014);
          one.h = .5; one.z = 0; if (p < .33) { tmp.copy(col.ink); one.a = on && !dm ? 1.13 : 0; one.h = .08; return one; }
          if (kd === 2) tmp.copy(on ? col.g1 : col.g0); else if (kd === 0) tmp.copy(on ? col.d1 : col.d0); else { tmp.copy(on ? col.w1 : col.w0).lerp(on ? col.e1 : col.e0, io(r)); one.z = io(r) * 2.6 + Math.sin(Math.PI * k(t, rc + x * .02, rc + .6 + x * .02)) * 1.1; }
          one.a = .5 + .5 * (p - .33) / .67; if (dm) { const s0 = rc + hash(x * 40 + y, 3) * .75; const g = k(t, s0, s0 + .35); if (t <= s0) { tmp.copy(col.g0); one.a *= .5; one.h = .12; one.z = 0; } else one.a = .5 + .5 * K3.back(g); } return one; });
        const u = e(t, ${L(11.6)}, ${L(13.4)}), v = mix(0, 1, k(t, ${L(13)}, ${d})); w.look(V(mix(0, -26, u) + v * 9, mix(0, -20, u) + v * 3, mix(79.5, 82, u)), V(0, 0, 0)); };`, '{}') + `
${run3('s02b', 0.5, SW, 976, `      const c = K3.cafe(w); c.phone.visible = false; c.stand.rotation.x = 0; return () => { c.card.damage(99, 0, 1); w.look(V(0, 0, 83), V(0, 0, 0)); };`, '{ bg: 0x1a1310, env: 0.6 }')}
    tl.to('#s02-vw', { opacity: 0, duration: 0.55, ease: 'power2.inOut' }, 0.05);
    tl.fromTo('#s02-w', { y: 58 }, { y: 0, duration: 0.7, ease: 'power2.inOut' }, ${L(11.5)});
    IN(tl, '#s02-l0', ${L(12.0)}); IN(tl, '#s02-l1', ${L(12.6)});`, { fade: false });
}

// ================= S03 message -> bits -> groups of eight =================
const GX = (g) => SX + (g % 3) * 318, GY = (g) => 700 + Math.floor(g / 3) * 92;
{
  const i = 2, d = DUR(i), L = local(i), NG = 12, bits = Q.data.slice(0, NG).map(bin).join(''), PICK = 1, EXY = 1130;
  let h = `      <div class="panel" id="s03-m" style="left:${SX}px;top:478px;width:${SW}px;height:150px"><div id="s03-mt">${[...Q.MSG].map((c, j) => `<span id="s03-c${j}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</div></div>\n`;
  let js = '';
  for (let g = 0; g < NG; g++) {
    h += `      <div class="gp" id="s03-g${g}" style="left:${GX(g)}px;top:${GY(g)}px"></div>` + [...bits.slice(g * 8, g * 8 + 8)].map((b, j) => `<span class="dg${b === '1' ? ' o' : ''}" id="s03-d${g * 8 + j}" style="left:${GX(g) + 14 + j * 34}px;top:${GY(g)}px">${b}</span>`).join('') + '\n';
  }
  h += `      <div id="s03-big">${[...bits.slice(PICK * 8, PICK * 8 + 8)].map((b, j) => `<div class="bg8${b === '1' ? ' o' : ''}" style="left:${SX + j * 119}px;top:${EXY}px">${b}</div>`).join('')}</div>${lk('s03-lk', GX(PICK), GY(PICK), 300, 76)}
      <div class="note" id="s03-n" style="top:${EXY + 160}px;font-weight:700;font-size:48px;line-height:56px"><i></i><span>1 codeword = 8 bits</span></div>
      ${cap('s03-cap', 536, 'Original data')}\n      ` + A.d.map((v, j) => cwTile('s03-t' + j, dx(j), RY, v)).join('');
  // digits arrive evenly spaced, then the gaps between groups open
  for (let n = 0; n < NG * 8; n++) { const g = n >> 3, col = n % 24, even = SX + 2 + col * 39.1, own = GX(g) + 14 + (n % 8) * 34; js += `tl.fromTo('#s03-d${n}',{opacity:0,x:${r3(even - own)},y:-26},{opacity:1,y:0,duration:.22,ease:'power3.out'},${r3(L(19.72) + n * .0085)});tl.to('#s03-d${n}',{x:0,duration:.45,ease:'power2.inOut'},${r3(L(20.75) + (g % 3) * .05)});`; if (n < 88) js += ''; }
  shot(i, `
    #s03-mt { position: absolute; left: 0; right: 0; top: 0; text-align: center; font: 700 58px/146px 'JetBrains Mono', monospace; color: #F4F1EA; white-space: nowrap; } #s03-mt span { opacity: 0; }
    .gp { position: absolute; width: 300px; height: 76px; border-radius: 16px; background: #1D232E; border: 2px solid #3E485A; opacity: 0; } .dg { position: absolute; width: 34px; font: 700 40px/76px 'JetBrains Mono', monospace; text-align: center; color: #7F899B; opacity: 0; } .dg.o { color: #F4F1EA; }
    .bg8 { position: absolute; width: 103px; height: 128px; border-radius: 18px; background: #161B24; border: 2px solid #3E485A; font: 700 76px/124px 'JetBrains Mono', monospace; text-align: center; color: #8E97A8; } .bg8.o { background: #F4F1EA; border-color: #F4F1EA; color: #0A0C10; }`, h,
  `    IN(tl, '#s03-m', 0.25);
    tl.fromTo('#s03-codewords-cam', { y: 375 }, { y: 0, duration: 0.7, ease: 'power2.inOut' }, ${L(19.0)});
    tl.to('#s03-mt span', { opacity: 1, duration: 0.03, stagger: 0.07 }, ${L(17.2)});
    tl.to('#s03-mt span', { color: '#38E1D3', duration: 0.12, stagger: 0.036 }, ${L(19.68)}); tl.to('#s03-mt span', { color: '#F4F1EA', duration: 0.25, stagger: 0.036 }, ${L(19.86)});
    ${js}
    tl.to('.gp', { opacity: 1, duration: 0.3, stagger: 0.03 }, ${L(20.95)});
    tl.fromTo('#s03-lk', { scale: 1.12 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.4)' }, ${L(21.45)});
    tl.fromTo('#s03-big .bg8', { opacity: 0, y: -120, scale: 0.4 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out', stagger: 0.035 }, ${L(21.6)});
    IN(tl, '#s03-n', ${L(22.3)});
    OUTF(tl, ['#s03-m', '#s03-big', '#s03-n', '#s03-lk', '#s03-g9', '#s03-g10', '#s03-g11'], ${L(23.4)}, 0.3); tl.to('.dg', { opacity: 0, duration: 0.18 }, ${L(23.4)}); tl.to('.gp', { opacity: 0, duration: 0.25 }, ${L(23.6)});
${A.d.map((v, j) => `    tl.fromTo('#s03-t${j}', { opacity: 0, scale: .66, x: ${GX(j) + 150 - dx(j) - 48}, y: ${GY(j) + 38 - RY - 58} }, { opacity: 1, duration: 0.18 }, ${L(23.56)}); tl.to('#s03-t${j}', { x: 0, duration: 0.4, ease: 'power2.inOut' }, ${L(23.76)}); tl.to('#s03-t${j}', { y: 0, scale: 1, duration: 0.42, ease: 'power2.inOut' }, ${L(24.05)});`).join('\n')}
    tl.to('#s03-codewords-cam', { y: 304, duration: 0.71, ease: 'power2.inOut' }, ${L(23.76)});
    tl.fromTo('#s03-cap', { opacity: 0 }, { opacity: 1, duration: 0.2 }, ${L(24.25)});`, { cam: undefined });
}

// ================= S04 Reed-Solomon: sixteen extra codewords are calculated =================
const reg = (j, x0, w) => x0 + j * w;
{
  const i = 3, d = DUR(i), L = local(i), BY = 780, BH = 160, F0 = L(29.95), FS = 0.25;
  const wires = A.d.map((_, j) => `<path id="s04-w${j}" d="M ${dx(j) + 48} ${RY + 118} V ${BY}" />`).join('') + Array.from({ length: 8 }, (_, j) => `<path class="o" d="M ${ex(j) + 48} ${BY + BH} V ${EY[0]}" />`).join('');
  shot(i, `
    #s04-sv path { stroke: #465166; stroke-width: 3; fill: none; } #s04-sv path.o { stroke: #38E1D3; }
    #s04-bx { left: ${SX}px; top: ${BY}px; width: ${SW}px; height: ${BH}px; border-color: #38E1D3; } #s04-nm { position: absolute; left: 0; right: 0; top: 24px; text-align: center; font: 700 44px/52px 'Inter', sans-serif; }
    .rg { position: absolute; top: 98px; width: 40px; height: 34px; border-radius: 8px; background: #38E1D3; }
    .sl { position: absolute; width: 96px; height: 116px; border-radius: 16px; border: 3px dashed #2A8D86; background: rgba(56,225,211,.05); font: 700 38px/110px 'JetBrains Mono', monospace; color: #4FB9B1; text-align: center; opacity: 0; }`,
  `      <svg class="sv" id="s04-sv" width="1080" height="1920">${wires}</svg>
      ${cap('s04-c0', 536, 'Original data')}${A.d.map((v, j) => cwTile('s04-t' + j, dx(j), RY, v)).join('')}
      <div class="panel" id="s04-bx"><div id="s04-nm">Reed–Solomon error correction</div>${A.ec.map((_, j) => `<div class="rg" id="s04-r${j}" style="left:${reg(j, 36, 54.8)}px"></div>`).join('')}</div>
      ${A.ec.map((v, j) => `<div class="sl" id="s04-s${j}" style="left:${ex(j)}px;top:${ey(j)}px"></div>` + cwTile('s04-e' + j, ex(j), ey(j), v, 1)).join('')}
      ${cap('s04-c1', 1276, 'Error-correction data', 1, SX + 52)}
      ${A.d.map((_, j) => `<div class="pz" id="s04-p${j}" style="position:absolute;left:${dx(j) + 39}px;top:${RY + 112}px;width:18px;height:18px;border-radius:50%;background:#F4F1EA;box-shadow:0 0 18px #F4F1EA;opacity:0"></div>`).join('')}`,
  `    tl.fromTo('#s04-reed-solomon-cam', { y: 304 }, { y: 0, duration: 0.7, ease: 'power2.inOut' }, ${L(25.2)});
    tl.fromTo('#s04-t0, #s04-t1, #s04-t2, #s04-t3, #s04-t4, #s04-t5, #s04-t6, #s04-t7, #s04-t8', { y: 0 }, { y: -12, duration: 0.16, ease: 'power2.out', stagger: 0.045, yoyo: true, repeat: 1 }, ${L(24.6)});
    IN(tl, '#s04-bx', ${L(25.6)}); IN(tl, '#s04-nm', ${L(27.72)}); tl.fromTo('#s04-sv path:not(.o)', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.03 }, ${L(26.1)}); tl.fromTo('#s04-sv path.o', { opacity: 0 }, { opacity: 0.55, duration: 0.3, stagger: 0.03 }, ${L(28.7)});
    tl.to('.sl', { opacity: 1, duration: 0.2, stagger: 0.03 }, ${L(28.8)}); IN(tl, '#s04-c1', ${L(29.07)});
${A.d.map((_, j) => `    tl.set('#s04-p${j}', { opacity: 1 }, ${r3(F0 + j * FS)}); tl.fromTo('#s04-p${j}', { y: 0 }, { y: ${BY - RY - 112}, duration: 0.2, ease: 'power2.in' }, ${r3(F0 + j * FS)}); tl.set('#s04-p${j}', { opacity: 0 }, ${r3(F0 + j * FS + .2)}); tl.fromTo('#s04-t${j}', { boxShadow: '0 0 0px rgba(244,241,234,0)' }, { boxShadow: '0 0 30px rgba(244,241,234,.55)', duration: 0.12, yoyo: true, repeat: 1 }, ${r3(F0 + j * FS)});`).join('\n')}
    { const ST = ${JSON.stringify(A.steps)}, rg = [...document.querySelectorAll('.rg')], sl = [...document.querySelectorAll('.sl')];
${clock(d, `(t) => { const n = Math.max(0, Math.min(9, Math.floor((t - ${r3(F0 + .2)}) / ${FS}) + 1)), r = ST[n]; for (let j = 0; j < 16; j++) { rg[j].style.opacity = n ? (.14 + .86 * r[j] / 255).toFixed(3) : (.14 + .16 * (1 + Math.sin(t * 5 - j * .7))).toFixed(3); sl[j].textContent = n ? r[j] : ''; } }`)} }
${A.ec.map((_, j) => `    tl.fromTo('#s04-e${j}', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(1.4)' }, ${r3(L(32.3) + j * .035)}); tl.set('#s04-s${j}', { opacity: 0 }, ${r3(L(32.4) + j * .035)});`).join('\n')}`, { fade: false, cam: undefined });
}

// ================= S05 not a copy: relationships that expose and repair errors =================
{
  const i = 4, d = DUR(i), L = local(i), BY = 780, KY = 803;
  const badD = A.d.map((_, j) => wrong.get('0-' + j)), badE = A.ec.map((_, j) => wrong.get('0-' + (j + 9)));
  const bads = [...badD.map((v, j) => v != null && { id: 't' + j, x: dx(j), y: RY, d: j }), ...badE.map((v, j) => v != null && { id: 'e' + j, x: ex(j), y: ey(j), e: j })].filter(Boolean);
  const lines = []; for (let a = 0; a < 9; a++) for (let b = 0; b < 8; b++) lines.push({ a, b, bad: badD[a] != null || badE[b] != null || badE[b + 8] != null });
  const y1 = RY + 118, y2 = EY[0] - 2;
  shot(i, `
    #s05-sv path { fill: none; stroke: #38E1D3; stroke-width: 2.5; }
    #s05-st { position: absolute; left: 60px; width: 960px; top: ${KY + 53}px; height: 10px; border-radius: 5px; background: #F4F1EA; box-shadow: 0 0 0 5px #0A0C10; transform-origin: 0 50%; }`,
  `      <svg class="sv" id="s05-sv" width="1080" height="1920">${lines.map((l, n) => `<path id="s05-l${n}" d="M ${dx(l.a) + 48} ${y1} C ${dx(l.a) + 48} ${y1 + 120}, ${ex(l.b) + 48} ${y2 - 120}, ${ex(l.b) + 48} ${y2}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`).join('')}</svg>
      ${cap('s05-c0', 536, 'Original data')}
      <div class="panel" id="s05-bx" style="left:${SX}px;top:${BY}px;width:${SW}px;height:160px;border-color:#38E1D3"><div style="position:absolute;left:0;right:0;top:24px;text-align:center;font:700 44px/52px 'Inter',sans-serif">Reed–Solomon error correction</div>${A.ec.map((v, j) => `<div style="position:absolute;top:98px;width:40px;height:34px;border-radius:8px;background:#38E1D3;left:${reg(j, 36, 54.8)}px;opacity:${r3(.14 + .86 * v / 255)}"></div>`).join('')}</div>
      <div id="s05-cp">${cap('s05-cl', KY - 58, 'Copy')}${A.d.map((v, j) => cwTile('s05-k' + j, dx(j), KY, v)).join('')}</div><div id="s05-st"></div>
      ${A.d.map((v, j) => cwTile('s05-t' + j, dx(j), RY, v, 0, badD[j])).join('')}
      ${A.ec.map((v, j) => cwTile('s05-e' + j, ex(j), ey(j), v, 1, badE[j])).join('')}
      ${cap('s05-c1', 1276, 'Error-correction data', 1, SX + 52)}
      ${bads.map((b, n) => lk('s05-q' + n, b.x, b.y, 96, 116)).join('')}`,
  `    OUTF(tl, '#s05-bx', ${L(33.65)});
    tl.fromTo('#s05-cp', { opacity: 0, y: ${RY - KY} }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.inOut' }, ${L(34.2)});
    tl.fromTo('#s05-st', { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'power2.inOut' }, ${L(35.2)}); OUTF(tl, ['#s05-cp', '#s05-st'], ${L(36.35)}, 0.3);
${lines.map((l, n) => `    tl.set('#s05-l${n}', { opacity: .5 }, 0); tl.to('#s05-l${n}', { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, ${r3(L(37.0) + (l.a * 8 + l.b) * .014)});${l.bad ? ` tl.to('#s05-l${n}', { opacity: .07, duration: 0.25 }, ${L(40.05)});` : ''}`).join('\n')}
    tl.fromTo('#s05-sv', { opacity: 1 }, { opacity: 0.55, duration: 0.3, yoyo: true, repeat: 1 }, ${L(38.6)});
${bads.map((b, n) => {
    const rt = r3(L(41.95) + n * .27);
    const own = lines.map((l, m) => ((b.d != null ? l.a === b.d : l.b === b.e % 8) ? '#s05-l' + m : 0)).filter(Boolean);
    return `    tl.to('#s05-${b.id}-b', { opacity: 1, duration: 0.1 }, ${r3(L(39.45) + n * .05)}); tl.fromTo('#s05-${b.id}', { x: 0 }, { keyframes: { x: [0, -7, 6, -4, 0] }, duration: 0.3 }, ${r3(L(39.45) + n * .05)});
    tl.fromTo('#s05-q${n}', { scale: 1.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: 'back.out(1.4)' }, ${r3(L(40.3) + n * .08)});
    tl.to(${JSON.stringify(own)}, { opacity: 1, duration: 0.2 }, ${r3(rt - .2)}); tl.to(${JSON.stringify(own)}, { opacity: .5, duration: 0.4 }, ${r3(rt + .15)});
    tl.to('#s05-${b.id}-b', { opacity: 0, duration: 0.12 }, ${rt}); tl.fromTo('#s05-${b.id}', { scale: 1 }, { scale: 1.13, duration: 0.13, yoyo: true, repeat: 1 }, ${rt}); tl.to('#s05-q${n}', { opacity: 0, duration: 0.2 }, ${r3(rt + .2)});`;
  }).join('\n')}`, { fade: false });
}

// ================= S06 the same card, the same phone: read, corrected, recovered =================
{
  const i = 5, d = DUR(i), L = local(i), WY = 451, WH = 600, PY = 1075, tw = 66, tp = 73.6;
  const bad = Q.data.slice(0, 24).map((v, n) => wrong.get(Math.floor(n / 9) + '-' + n % 9)), badN = bad.map((v, n) => (v != null ? n : -1)).filter((n) => n >= 0);
  const tx = (n) => 24 + (n % 12) * tp, ty = (n) => 28 + Math.floor(n / 12) * 94;
  const chBad = [...Q.MSG].map((_, j) => bad[j + 1] != null || bad[j + 2] != null);
  shot(i, `
    .mt { position: absolute; width: ${tw}px; height: 84px; border-radius: 14px; background: #1D232E; border: 2px solid #A9B1C0; font: 700 30px/80px 'JetBrains Mono', monospace; color: #F4F1EA; text-align: center; } .mt .bad { border-radius: 14px; font: inherit; line-height: 78px; }
    #s06-tx { position: absolute; left: 0; right: 0; top: 226px; height: 76px; text-align: center; font: 700 54px/76px 'JetBrains Mono', monospace; white-space: nowrap; } #s06-tx span { position: relative; display: inline-block; width: 33px; height: 76px; vertical-align: top; } #s06-tx s { position: absolute; left: 2px; right: 2px; top: 12px; height: 54px; border-radius: 6px; background: repeating-linear-gradient(135deg, #10141b 0 7px, #4a5466 7px 11px); }`,
  `      <div class="vw" style="top:${WY}px;height:${WH}px"><canvas id="s06-cv" width="${SW}" height="${WH}"></canvas><div class="fr"></div></div>
      <div class="panel" id="s06-pn" style="left:${SX}px;top:${PY}px;width:${SW}px;height:330px">
        ${Q.data.slice(0, 24).map((v, n) => `<div class="mt" id="s06-m${n}" style="left:${tx(n)}px;top:${ty(n)}px">${v}${bad[n] != null ? `<div class="bad" data-layout-allow-overlap id="s06-b${n}" style="opacity:1">${bad[n]}</div>` : ''}</div>`).join('')}
        ${badN.map((n) => lk('s06-q' + n, tx(n), ty(n), tw, 84, 5)).join('')}
        <div id="s06-tx">${[...Q.MSG].map((c, j) => `<span><b id="s06-c${j}" style="opacity:${chBad[j] ? 0 : 1}">${c === ' ' ? '&nbsp;' : c}</b>${chBad[j] ? `<s id="s06-h${j}"></s>` : ''}</span>`).join('')}</div>
      </div>`,
  run3('s06', d, SW, WH, `      const c = K3.cafe(w); c.phone.position.set(43, 7.5, 16); c.phone.rotation.set(-0.05, -0.13, -0.03);
      return (t) => { c.card.damage(99, 0, 1); const a = k(t, .6, ${L(52.6)}), s = t > .6 && a < 1 ? ((t - .6) / 1.25) % 1 : 0; c.phone.draw({ scan: s, lock: out(t, .2, .55), res: out(t, ${L(52.75)}, ${L(53.1)}) });
        const q = mix(-0.1, 0.04, e(t, 0, ${d})), D = mix(150, 141, e(t, 0, ${d})); w.look(V(15 + Math.sin(q) * D, 12, Math.cos(q) * D), V(15, 5.5, 0)); };`, '{ bg: 0x1a1310, env: 0.6 }') + `
    IN(tl, '#s06-pn', 0.15); tl.fromTo('.mt', { opacity: 0 }, { opacity: 1, duration: 0.12, stagger: 0.05 }, ${L(45.3)}); tl.fromTo('#s06-tx', { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${L(47.2)});
${badN.map((n, m) => { const rt = r3(L(51.45) + m * (1.0 / badN.length)); return `    tl.fromTo('#s06-q${n}', { scale: 1.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(1.4)' }, ${r3(L(49.55) + m * .11)}); tl.to('#s06-b${n}', { opacity: 0, duration: 0.12 }, ${rt}); tl.fromTo('#s06-m${n}', { scale: 1 }, { scale: 1.12, duration: 0.12, yoyo: true, repeat: 1 }, ${rt}); tl.to('#s06-q${n}', { opacity: 0, duration: 0.15 }, ${r3(rt + .15)});`; }).join('\n')}
${chBad.map((b, j) => { if (!b) return ''; const m = Math.max(...[j + 1, j + 2].map((n) => badN.indexOf(n))), rt = r3(L(51.6) + m * (1.0 / badN.length)); return `    tl.to('#s06-h${j}', { opacity: 0, duration: 0.15 }, ${rt}); tl.fromTo('#s06-c${j}', { opacity: 0, color: '#38E1D3' }, { opacity: 1, duration: 0.15 }, ${rt}); tl.to('#s06-c${j}', { color: '#F4F1EA', duration: 0.4 }, ${r3(rt + .4)});`; }).join('\n')}`);
}

// ================= S07 interleaving: one patch of damage, shared between four blocks =================
const LET = ['A', 'B', 'C', 'D'], BC = [['#A8F5ED', '#0A0C10'], ['#38E1D3', '#0A0C10'], ['#1C8A83', '#F4F1EA'], ['#17474A', '#F4F1EA']];
const modPath = (f, s = 1) => { let p = ''; for (let y = 0; y < Q.N; y++) for (let x = 0; x < Q.N; x++) if (f(x, y)) p += `M${r3(x * s)} ${r3(y * s)}h${s}v${s}h-${s}z`; return p; };
{
  const i = 6, d = DUR(i), L = local(i), u = 22, SZ = 774, SYX = 153, SYY = 541, pad = 24;
  const cen = (c) => [r3(SYX + pad + (Q.cells[c].reduce((a, p) => a + p[0] + .5, 0) / 8) * u), r3(SYY + pad + (Q.cells[c].reduce((a, p) => a + p[1] + .5, 0) / 8) * u)];
  // split codewords (round the alignment pattern) put their letter on their own nearest module pair
  const letAt = (c) => { const [x, y] = cen(c), P = Q.cells[c].map((p) => [SYX + pad + (p[0] + .5) * u, SYY + pad + (p[1] + .5) * u]); const best = P.map((p) => { const nb = P.filter((q) => Math.abs(q[0] - p[0]) <= u + 1 && Math.abs(q[1] - p[1]) <= u + 1); return [nb.reduce((a, q) => a + q[0], 0) / nb.length, nb.reduce((a, q) => a + q[1], 0) / nb.length, nb.length]; }).sort((a, b) => b[2] - a[2] || Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0]; return [r3(best[0]), r3(best[1])]; };
  const PH = 205, PT = (b) => 488 + b * 225, tx = (k) => SX + 132 + (k % 13) * 60, ty = (b, k) => PT(b) + 24 + Math.floor(k / 13) * 82;
  const RT = (b) => 993 + b * 102, cx = (k) => SX + 92 + k * 25;
  const fly = (c) => (c < 8 ? 60.75 + c * .1 : 61.55 + (c - 8) * .0095);
  const hit = Q.seq.map((s, c) => (Q.hitS[c] ? c : -1)).filter((c) => c >= 0), stx = SYX + pad + Q.STK.x * u, sty = SYY + pad + Q.STK.y * u, SCL = 494 / SZ, TOP = 459;
  const small = (c) => { const [x, y] = letAt(c); return [540 + (x - 540) * SCL, TOP + (y - SYY) * SCL]; };
  const cnt = LET.map((_, b) => hit.filter((c) => Q.seq[c].b === b).length);
  const fin = modPath((x, y) => Q.cwOf[y][x] < 0 && Q.mod[y][x], u), dat = modPath((x, y) => Q.cwOf[y][x] >= 0 && Q.mod[y][x], u), rg = (c) => Q.cells[c].map(([x, y]) => `M${x * u} ${y * u}h${u}v${u}h-${u}z`).join('');
  const edge = (c) => { const Sx = new Set(Q.cells[c].map((p) => p.join())); let p = ''; for (const [x, y] of Q.cells[c]) { if (!Sx.has([x, y - 1].join())) p += `M${x * u} ${y * u}h${u}`; if (!Sx.has([x, y + 1].join())) p += `M${x * u} ${(y + 1) * u}h${u}`; if (!Sx.has([x - 1, y].join())) p += `M${x * u} ${y * u}v${u}`; if (!Sx.has([x + 1, y].join())) p += `M${(x + 1) * u} ${y * u}v${u}`; } return p; };
  shot(i, `
    #s07-sy { position: absolute; left: ${SYX}px; top: ${SYY}px; width: ${SZ}px; height: ${SZ}px; border-radius: 24px; background: #161B24; border: 2px solid #3A4456; transform-origin: 50% 0; box-shadow: 0 30px 80px rgba(0,0,0,.55); } #s07-sy svg { position: absolute; left: ${pad - 2}px; top: ${pad - 2}px; overflow: visible; }
    .bp { left: ${SX}px; width: ${SW}px; height: ${PH}px; opacity: 0; } .bp b { position: absolute; left: 0; width: 124px; top: 0; text-align: center; font: 700 88px/${PH - 4}px 'Outfit', sans-serif; }
    .fl { position: absolute; width: 52px; height: 74px; border-radius: 10px; font: 700 34px/74px 'JetBrains Mono', monospace; text-align: center; opacity: 0; }
    .rw { position: absolute; left: ${SX}px; width: ${SW}px; height: 92px; } .rw .h { position: absolute; left: 0; top: 0; width: 72px; height: 92px; border-radius: 16px; font: 700 52px/92px 'Outfit', sans-serif; text-align: center; } .rw .s { position: absolute; right: 0; top: 0; font: 700 36px/92px 'Inter', sans-serif; color: #F4F1EA; text-align: right; }
    .ce { position: absolute; top: 12px; width: 21px; height: 68px; border-radius: 5px; } .ho { position: absolute; top: 12px; width: 21px; height: 68px; border-radius: 5px; background: #0A0C10; border: 2px dashed #A9B1C0; opacity: 0; }`,
  `      <div id="s07-sy"><svg width="726" height="726"><path id="s07-fn" d="${fin}" fill="#8E97A8"/><path id="s07-dt" d="${dat}" fill="#F4F1EA"/>
        ${Q.seq.map((s, c) => { const [x, y] = letAt(c); return `<g id="s07-r${c}" opacity="0"><path d="${rg(c)}" fill="${BC[s.b][0]}" stroke="${BC[s.b][0]}" stroke-width=".6"/><path d="${edge(c)}" fill="none" stroke="#161B24" stroke-width="4" stroke-linecap="square"/><text class="lt" data-layout-allow-overlap x="${r3(x - SYX - pad)}" y="${r3(y - SYY - pad + 10)}" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="29" fill="${BC[s.b][1]}">${LET[s.b]}</text></g>`; }).join('')}
        <g id="s07-ht">${hit.map((c) => `<path d="${edge(c)}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="square"/>`).join('')}</g>
        <g transform="translate(${Q.STK.x * u} ${Q.STK.y * u})"><g id="s07-st"><circle r="${Q.STK.r * u}" fill="#8A5637"/><circle r="${Q.STK.r * u - 9}" fill="none" stroke="#F4F1EA" stroke-width="3.5"/><g transform="translate(4 10) scale(62)" fill="#F4F1EA" stroke="#F4F1EA" stroke-width=".13" stroke-linecap="round"><path d="M-.62-.12H.42Q.42.62-.1.62-.62.62-.62-.12z" stroke="none"/><path d="M.45-.06a.2.2 0 0 1 0 .4M-.36-.3q.16-.14 0-.26-.14-.12 0-.24M-.1-.3q.16-.14 0-.26-.14-.12 0-.24M.16-.3q.16-.14 0-.26-.14-.12 0-.24" fill="none"/></g></g></g></svg>
        ${lk('s07-lk', pad + (Q.STK.x - Q.STK.r) * u, pad + (Q.STK.y - Q.STK.r) * u, Q.STK.r * 2 * u, Q.STK.r * 2 * u, 16)}</div>
      ${LET.map((l, b) => `<div class="panel bp" id="s07-p${b}" style="top:${PT(b)}px"><b style="color:${b === 3 ? '#4E9AA0' : b === 2 ? '#27ADA4' : BC[b][0]}">${l}</b></div>`).join('')}
      ${Q.seq.map((s, c) => { const [x, y] = letAt(c); return `<div class="fl" data-layout-allow-overlap id="s07-f${c}" style="left:${r3(x - 26)}px;top:${r3(y - 37)}px;background:${BC[s.b][0]};color:${BC[s.b][1]}">${LET[s.b]}</div>`; }).join('')}
      ${LET.map((l, b) => `<div class="rw" id="s07-w${b}" style="top:${RT(b)}px"><div class="h" style="background:${BC[b][0]};color:${BC[b][1]}">${l}</div>${Array.from({ length: 25 }, (_, k) => `<div class="ce" style="left:${92 + k * 25}px;background:${BC[b][0]}"></div>`).join('')}${hit.filter((c) => Q.seq[c].b === b).map((c) => `<div class="ho" id="s07-h${c}" style="left:${92 + Q.seq[c].i * 25}px"></div>`).join('')}<div class="s" id="s07-s${b}">${cnt[b]} lost</div><div class="s" id="s07-v${b}" style="color:#38E1D3">Recovered</div></div>`).join('')}
      ${hit.map((c) => { const [x, y] = small(c), s = Q.seq[c]; return `<div class="fl" data-layout-allow-overlap id="s07-g${c}" style="left:${r3(x - 26)}px;top:${r3(y - 37)}px;background:#F4F1EA;color:#0A0C10">${LET[s.b]}</div>`; }).join('')}`,
  `    tl.set('#s07-ht, #s07-st, .rw .s', { opacity: 0 }, 0); tl.set('.rw', { opacity: 0 }, 0);
${Q.seq.map((s, c) => {
    const [x, y] = letAt(c), px = r3(tx(s.i) + 26 - x), py = r3(ty(s.b, s.i) + 37 - y), t0 = r3(L(55.0) + c * .009), t1 = r3(L(56.55) + c * .008), t2 = L(fly(c));
    return `    tl.to('#s07-r${c}', { opacity: 1, duration: 0.2 }, ${t0}); tl.fromTo('#s07-f${c}', { opacity: 0 }, { opacity: 1, duration: 0.08 }, ${t1}); tl.fromTo('#s07-f${c}', { x: 0, y: 0 }, { x: ${px}, y: ${py}, duration: 0.6, ease: 'power2.inOut' }, ${t1}); tl.set('#s07-r${c}', { opacity: 0 }, ${r3(t1 + .08)}); tl.to('#s07-f${c}', { opacity: .22, duration: 0.25 }, ${L(60.35)}); tl.set('#s07-f${c}', { zIndex: 5 }, ${t2}); tl.to('#s07-f${c}', { opacity: 1, duration: 0.08 }, ${t2}); tl.to('#s07-f${c}', { x: 0, y: 0, duration: 0.45, ease: 'power2.inOut' }, ${t2}); tl.to('#s07-r${c}', { opacity: 1, duration: 0.08 }, ${r3(t2 + .4)}); tl.to('#s07-f${c}', { opacity: 0, duration: 0.1 }, ${r3(t2 + .46)});`;
  }).join('\n')}
    tl.to('#s07-dt', { opacity: 0, duration: 0.3 }, ${L(56.2)}); tl.to('#s07-sy', { opacity: 0, duration: 0.35 }, ${L(56.75)}); tl.to('.bp', { opacity: 1, duration: 0.3, stagger: 0.08 }, ${L(56.95)});
    tl.to('.bp', { opacity: 0, duration: 0.3 }, ${L(60.35)}); tl.to('#s07-sy', { opacity: 1, duration: 0.3 }, ${L(60.4)}); tl.set('#s07-fn', { opacity: 0 }, ${L(57.3)}); tl.to('#s07-fn', { opacity: 1, duration: 0.4 }, ${L(62.2)});
    tl.fromTo('#s07-st', { scale: 2, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.28, ease: 'power2.in' }, ${L(63.5)}); tl.fromTo('#s07-lk', { scale: 1.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.4)' }, ${L(64.2)});
    tl.to('#s07-st', { opacity: 0.3, duration: 0.3 }, ${L(65.0)}); tl.to('#s07-ht', { opacity: 1, duration: 0.3 }, ${L(65.0)}); tl.to('#s07-lk', { opacity: 0, duration: 0.2 }, ${L(65.55)});
    tl.to('#s07-sy', { scale: ${r3(SCL)}, y: ${TOP - SYY}, duration: 0.6, ease: 'power2.inOut' }, ${L(65.6)}); tl.to('.lt', { opacity: 0, duration: 0.25 }, ${L(65.6)}); tl.to('.rw', { opacity: 1, duration: 0.3, stagger: 0.05 }, ${L(65.95)});
${hit.map((c, n) => { const s = Q.seq[c], [x, y] = small(c), t0 = r3(L(66.3) + n * .1); return `    tl.fromTo('#s07-g${c}', { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: 0.12 }, ${t0}); tl.fromTo('#s07-g${c}', { x: 0, y: 0 }, { x: ${r3(cx(s.i) + 10.5 - x)}, y: ${r3(RT(s.b) + 46 - y)}, duration: 0.55, ease: 'power2.inOut' }, ${r3(t0 + .1)}); tl.to('#s07-g${c}', { opacity: 0, scale: .5, duration: 0.12 }, ${r3(t0 + .6)}); tl.to('#s07-h${c}', { opacity: 1, duration: 0.1 }, ${r3(t0 + .6)}); tl.to('#s07-h${c}', { opacity: 0, duration: 0.2 }, ${r3(L(69.9) + n * .06)});`; }).join('\n')}
${LET.map((_, b) => `    tl.to('#s07-s${b}', { opacity: 1, duration: 0.25 }, ${r3(L(67.9) + b * .12)}); tl.to('#s07-s${b}', { opacity: 0, duration: 0.15 }, ${r3(L(70.35) + b * .1)}); tl.to('#s07-v${b}', { opacity: 1, duration: 0.25 }, ${r3(L(70.5) + b * .1)});`).join('\n')}`);
}

// ================= S08 four protection levels =================
{
  const i = 7, d = DUR(i), L = local(i), LV = [['L', 7, 'Low'], ['M', 15, 'Medium'], ['Q', 25, 'Quartile'], ['H', 30, 'High']], PT = (n) => 555 + n * 212;
  shot(i, `
    .lv { left: ${SX}px; width: ${SW}px; height: 192px; } .lv b { position: absolute; left: 0; width: 170px; text-align: center; font: 700 104px/132px 'Outfit', sans-serif; } .lv em { position: absolute; left: 0; width: 170px; top: 124px; text-align: center; font: 700 34px/44px 'Inter', sans-serif; color: #A9B1C0; }
    .c1 { position: absolute; width: 18px; height: 20px; border-radius: 4px; background: #333C4A; } .c1 i { position: absolute; inset: 0; border-radius: 4px; background: #38E1D3; opacity: 0; } .pc { position: absolute; right: 32px; font: 700 96px/188px 'Outfit', sans-serif; color: #38E1D3; }`,
  `      ${H.noteHTML('s08-n', 477, 'Damaged codewords it can recover')}
      ${LV.map(([l, p, nm], n) => `<div class="panel lv" id="s08-p${n}" style="top:${PT(n)}px"><b>${l}</b><em>${nm}</em>${Array.from({ length: 100 }, (_, c) => `<div class="c1" style="left:${172 + (c % 20) * 23.5}px;top:${33 + Math.floor(c / 20) * 26}px">${c < p ? `<i class="s08-k${n}"></i>` : ''}</div>`).join('')}<div class="pc" id="s08-v${n}">~${p}%</div></div>`).join('\n      ')}`,
  `    IN(tl, '#s08-n', 0.1);
${LV.map((_, n) => `    IN(tl, '#s08-p${n}', ${r3(L(72.1) + n * .3)}); tl.to('.s08-k${n}', { opacity: 1, duration: 0.1, stagger: ${r3(.45 / LV[n][1])} }, ${[L(75.5), L(75.85), L(76.2), L(76.55)][n]}); IN(tl, '#s08-v${n}', ${[L(75.5), L(75.85), L(76.2), L(76.55)][n]});`).join('\n')}`);
}

// ================= S09 the trade-off: 100 codewords, shared between message and protection (version 4) =================
{
  const i = 8, d = DUR(i), L = local(i), LV = [['L', 80, 78, 'Low'], ['M', 64, 62, 'Medium'], ['Q', 48, 46, 'Quartile'], ['H', 36, 34, 'High']], T = [0, L(81.6), L(82.5), L(83.4)], Y0 = 568;
  shot(i, `
    .tb { position: absolute; top: ${Y0}px; width: 219px; height: 140px; border-radius: 24px; background: #161B24; border: 2px solid #2A3140; font: 700 64px/88px 'Outfit', sans-serif; text-align: center; color: #8E97A8; } .tb em { display: block; font: 700 34px/40px 'Inter', sans-serif; } #s09-on { position: absolute; left: ${SX}px; top: ${Y0}px; width: 219px; height: 140px; border-radius: 24px; border: 3px solid #38E1D3; box-shadow: 0 0 32px rgba(56,225,211,.3); }
    #s09-g { left: ${SX}px; width: ${SW}px; top: ${Y0 + 172}px; height: 320px; } .cc { position: absolute; width: 36px; height: 46px; border-radius: 7px; background: #F4F1EA; } .cc i { position: absolute; inset: 0; border-radius: 7px; background: #38E1D3; opacity: 0; }
    .cd { top: ${Y0 + 524}px; width: 456px; height: 260px; } .cd .cap { left: 32px; top: 32px; } .cd p { position: absolute; left: 32px; top: 90px; font: 700 104px/120px 'Outfit', sans-serif; } .cd u { position: absolute; left: 32px; top: 204px; text-decoration: none; font: 400 34px/40px 'Inter', sans-serif; color: #A9B1C0; }`,
  `      ${H.noteHTML('s09-n', 500, 'Protection level')}${LV.map(([l, , , nm], n) => `<div class="tb" id="s09-t${n}" style="left:${SX + n * 239}px">${l}<em>${nm}</em></div>`).join('')}<div id="s09-on"></div>
      <div class="panel" id="s09-g">${Array.from({ length: 100 }, (_, c) => `<div class="cc" style="left:${23 + (c % 20) * 44.6}px;top:${22 + Math.floor(c / 20) * 56}px"><i id="s09-k${c}"></i></div>`).join('')}</div>
      <div class="panel cd" id="s09-a" style="left:${SX}px">${cap('s09-ca', 32, 'Message', 0, 32)}<p id="s09-na">78</p><u>characters</u></div><div class="panel cd" id="s09-b" style="left:${SX + 480}px">${cap('s09-cb', 32, 'Protection', 1, 32)}<p id="s09-nb" style="color:#38E1D3">20</p><u>codewords</u></div>`,
  `    IN(tl, '#s09-n', 0.02); IN(tl, ['#s09-t0', '#s09-t1', '#s09-t2', '#s09-t3', '#s09-on'], 0.05, { s: 0.03 }); IN(tl, '#s09-g', 0.15); IN(tl, ['#s09-a', '#s09-b'], 0.25);
${LV.map(([, dt], n) => (n ? `    tl.to('#s09-on', { x: ${n * 239}, duration: 0.4, ease: 'power2.inOut' }, ${T[n]});` : '') + ` tl.to('#s09-t${n}', { color: '#F4F1EA', duration: 0.2 }, ${n ? r3(T[n] + .2) : 0.1});` + (n < 3 ? ` tl.to('#s09-t${n}', { color: '#8E97A8', duration: 0.2 }, ${T[n + 1]});` : '')).join('\n')}
${Array.from({ length: 100 }, (_, c) => { const n = LV.findIndex(([, dt]) => c >= dt); return n < 0 ? '' : n === 0 ? `    tl.set('#s09-k${c}', { opacity: 1 }, 0);` : `    tl.to('#s09-k${c}', { opacity: 1, duration: 0.15 }, ${r3(T[n] + .1 + (LV[n - 1][1] - 1 - c) * .022)});`; }).join('\n')}
${clock(d, `(t) => { const T = ${JSON.stringify(T)}, A = [78, 62, 46, 34], B = [20, 36, 52, 64]; let a = 78, b = 20; for (let n = 1; n < 4; n++) { const p = Math.max(0, Math.min(1, (t - T[n] - .1) / .4)); a += (A[n] - A[n - 1]) * p; b += (B[n] - B[n - 1]) * p; } Q('#s09-na').textContent = Math.round(a); Q('#s09-nb').textContent = Math.round(b); }`)}`);
}

// ================= S10 two separate ways to fail =================
{
  const i = 9, d = DUR(i), L = local(i), PT = [463, 938], u = 10.6, K = 400, off = (K - 33 * u) / 2, all = modPath((x, y) => Q.mod[y][x], u);
  const blob = (r) => { let p = ''; for (let a = 0; a < 40; a++) { const q = a / 40 * Math.PI * 2, rr = r * (1 + .12 * Math.sin(q * 5 + 1) + .07 * Math.sin(q * 11)); p += `${a ? 'L' : 'M'}${r3((16.5 + rr * Math.cos(q)) * u)} ${r3((16.8 + rr * Math.sin(q)) * u)}`; } return p + 'z'; };
  const RM = 10.2, inB = (x, y, r) => { const q = (Math.atan2(y + .5 - 16.8, x + .5 - 16.5) + 2 * Math.PI) % (2 * Math.PI), rr = r * (1 + .12 * Math.sin(q * 5 + 1) + .07 * Math.sin(q * 11)); return Math.hypot(x + .5 - 16.5, y + .5 - 16.8) < rr; };
  const count = (r) => { const per = [0, 0, 0, 0]; Q.seq.forEach((s, c) => { let v = 0; Q.cells[c].forEach(([x, y]) => { v = v * 2 + ((inB(x, y, r) ? 1 : Q.mod[y][x]) ^ (Q.MASK[Q.mask](x, y) ? 1 : 0)); }); if (v !== s.v) per[s.b]++; }); return per; };
  const ST = Array.from({ length: 21 }, (_, n) => count(RM * n / 20).reduce((a, b) => a + b, 0)); console.log('S10 burn: wrong codewords per block', count(RM).join(' '), '(limit 8 each)', ST.join(','));
  if (require.main === module) fs.writeFileSync(path.join(__dirname, 'fail_masks.json'), JSON.stringify({ burn: Q.mod.map((r, y) => r.map((_, x) => +inB(x, y, RM))) }));
  const code = (id, inner) => `<svg class="sv" style="left:26px;top:26px" width="${K}" height="${K}"><rect width="${K}" height="${K}" rx="18" fill="#F4F1EA"/><g transform="translate(${off} ${off})"><path d="${all}" fill="#0A0C10"/>${inner}</g></svg>`;
  const X = (id) => `<div class="xx" id="${id}"><svg width="56" height="56" viewBox="0 0 56 56"><circle cx="28" cy="28" r="28" fill="#F4F1EA"/><path d="M18 18l20 20M38 18L18 38" stroke="#0A0C10" stroke-width="7" stroke-linecap="round"/></svg>Scan failed</div>`;
  const FP = [[0, 0], [26, 0], [0, 26]], TM = 45;
  shot(i, `
    .fp { left: ${SX}px; width: ${SW}px; height: 455px; } .fp h3 { position: absolute; left: 466px; top: 46px; font: 700 52px/62px 'Outfit', sans-serif; } .xx { position: absolute; left: 466px; bottom: 44px; display: flex; align-items: center; gap: 20px; font: 700 40px/56px 'Inter', sans-serif; }
    #s10-m { position: absolute; left: 466px; top: 196px; width: 430px; height: 30px; border-radius: 15px; background: #2A3140; } #s10-mf { position: absolute; left: 0; top: 0; height: 30px; border-radius: 15px; background: #F4F1EA; width: 0; } #s10-ml { position: absolute; left: ${r3(430 * 32 / TM)}px; top: -12px; width: 6px; height: 54px; border-radius: 3px; background: #38E1D3; } #s10-mt { position: absolute; left: 466px; top: 246px; font: 400 36px/48px 'Inter', sans-serif; color: #F4F1EA; white-space: nowrap; } #s10-mt b { font: 700 36px/48px 'JetBrains Mono', monospace; }`,
  `      <div class="panel fp" id="s10-a" style="top:${PT[0]}px">${code('a', `<path id="s10-bl" d="${blob(RM)}" fill="#3A2417"/>`)}<h3>Too much damage</h3><div id="s10-m"><div id="s10-mf"></div><div id="s10-ml"></div></div><div id="s10-mt"><b id="s10-mn">0</b> damaged, <span style="color:#38E1D3">limit <b>32</b></span></div>${X('s10-xa')}</div>
      <div class="panel fp" id="s10-b" style="top:${PT[1]}px">${code('b', FP.map(([x, y], n) => { let p = ''; const j = (q) => H.hash(q, n + 3) * .9; const P = []; for (let q = 0; q < 8; q++) P.push([x - .9 + q * 1.13, y - 1 + j(q)]); for (let q = 0; q < 8; q++) P.push([x + 7.2 + j(q + 9), y - .9 + q * 1.13]); for (let q = 8; q > 0; q--) P.push([x - .9 + q * 1.03, y + 7.2 + j(q + 20)]); for (let q = 8; q > 0; q--) P.push([x - 1 + j(q + 30), y - .9 + q * 1.03]); p = P.map(([a, b], m) => `${m ? 'L' : 'M'}${r3(a * u)} ${r3(b * u)}`).join('') + 'z'; return `<path id="s10-f${n}" d="${p}" fill="#3A2417"/>`; }).join(''))}<h3>Locating patterns<br><span id="s10-ds">destroyed</span></h3>${X('s10-xb')}
        ${FP.map(([x, y], n) => lk('s10-q' + n, 26 + off + x * u, 26 + off + y * u, 7 * u, 7 * u, 10)).join('')}</div>`,
  `    IN(tl, '#s10-a', 0.05); tl.fromTo('#s10-bl', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 1.3, ease: 'none' }, ${L(85.45)});
${clock(d, `(t) => { const S = ${JSON.stringify(ST)}, p = Math.max(0, Math.min(1, (t - ${L(85.45)}) / 1.3)) * 20, v = S[Math.floor(p)]; Q('#s10-mn').textContent = v; Q('#s10-mf').style.width = (430 * Math.min(1, v / ${TM})).toFixed(1) + 'px'; }`)}
    IN(tl, '#s10-b', ${L(87.1)}); tl.fromTo('#s10-limits-cam', { y: 238 }, { y: 0, duration: 0.6, ease: 'power2.inOut' }, ${L(86.75)}); IN(tl, '#s10-ds', ${L(89.0)});
${FP.map((_, n) => `    tl.fromTo('#s10-q${n}', { scale: 1.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: 'back.out(1.4)' }, ${r3(L(87.35) + n * .15)}); tl.fromTo('#s10-f${n}', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.22, ease: 'power3.out' }, ${r3(L(88.95) + n * .14)}); tl.to('#s10-q${n}', { opacity: 0, duration: 0.2 }, ${r3(L(89.3) + n * .14)});`).join('\n')}
    IN(tl, ['#s10-xa', '#s10-xb'], ${L(90.0)}, { s: 0.12 });`, { cam: undefined });
}

// ================= S11 black and white squares; a message with its own recovery system =================
{
  const i = 10, d = DUR(i), L = local(i), a0 = L(95.55), b0 = L(97.75);
  shot(i, '', canvasFull('s11', 400, 940) + legend('s11', 1330),
  run3('s11', d, 1080, 940, FIELD + `
      const pp = K3.slab(0xf4f1ea), dk = K3.slab(0x161b24); w.scene.add(pp); w.scene.add(dk); const wp = K3.wipe(w, [pp], [dk]);
      return (t) => { const ln = 21.5 - 43 * (io(k(t, ${r3(a0 - .1)}, ${r3(a0 + .6)})) - io(k(t, ${b0}, ${r3(b0 + .7)}))), lift = e(t, ${r3(a0 + .2)}, ${r3(a0 + 1)}) - e(t, ${r3(b0 - .3)}, ${r3(b0 + .3)}); wp(ln);
        const run = k(t, ${r3(a0 + .85)}, ${r3(b0 - .1)}) * 112 - 6;
        f.each((x, y) => { const kd = kind(x, y), on = QR.mod[y][x], p = cl((X(x + .5) - ln + 1) / 3); one.h = .5; one.z = 0; if (p < .33) { tmp.copy(col.ink); one.a = on ? 1.13 : 0; one.h = .08; return one; }
          one.a = .5 + .5 * (p - .33) / .67; if (kd === 2) tmp.copy(on ? col.g1 : col.g0); else { tmp.copy(kd ? (on ? col.e1 : col.e0) : (on ? col.d1 : col.d0)); const q = Math.max(0, 1 - Math.abs(QR.cwOf[y][x] - run) / 5); one.z = lift * (kd ? 10 : 5) + q * 2 * lift; if (!on) tmp.lerp(kd ? col.e1 : col.d1, q * .5); } return one; });
        const u = e(t, ${r3(a0 - .1)}, ${r3(a0 + 1)}) - e(t, ${b0}, ${r3(b0 + .8)}), s = mix(-.12, 0, e(t, 0, 3)) * (1 - u); w.look(V(Math.sin(s) * 80 - 34 * u, -34 * u, mix(80, 82, u)), V(0, 0, 3 * u)); };`, '{}') + `
    tl.fromTo('#s11-w', { y: 58 }, { y: 0, duration: 0.7, ease: 'power2.inOut' }, ${r3(a0 - .1)}); tl.to('#s11-w', { y: 58, duration: 0.7, ease: 'power2.inOut' }, ${b0});
    IN(tl, ['#s11-l0', '#s11-l1'], ${r3(a0 + .3)}, { s: 0.15 }); OUTF(tl, '#s11-lg', ${b0});`);
}

const res = H.writeEpisode({
  root: ROOT, total: r3(MAIN_FRAMES / H.FPS), words,
  shots: NAMES.map((name, i) => ({ name, start: START(i), dur: DUR(i), html: S[i] })),
  series: 'Under the Hood', episode: 'Episode 04', title: 'Why a damaged QR code still\u00a0works', emphasis: 'damaged',
});
// title on three lines, inside the picture (the lockup is this episode's own copy)
const lock = path.join(ROOT, 'compositions/title-lockup.html'); fs.writeFileSync(lock, fs.readFileSync(lock, 'utf8').replace('top: 722px; width: 936px', 'top: 722px; width: 800px'));
const idx = path.join(ROOT, 'index.html');
fs.writeFileSync(idx, fs.readFileSync(idx, 'utf8')
  .replace('<script src="assets/vendor/gsap.min.js"></script>', '$&\n    <script src="assets/vendor/three.bundle.min.js"></script>\n    <script src="assets/qr-data.js"></script>\n    <script src="assets/cafe.js"></script>')
  .replace(/style="z-index: 15"/, 'style="z-index: 15; margin-top: -246px; margin-left: 52px"'));
console.log('wrote', NAMES.length, 'shots +', res.phrases, 'caption phrases');
