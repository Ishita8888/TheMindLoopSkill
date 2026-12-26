// BUSINESSES UNCOVERED Ep 01: The strange truth about your flight ticket. Printed-paper version.
// Everything is paper on a dark mat: tickets, seat plans, stamps, tear-off pads, and cut-out portraits (build/art/people.cjs).
// One flight (ML 540), one 200-seat plan: 210 tickets sold, 10 expected no-shows, 205 people who arrive.
const path = require('path');
const H = require('./house.cjs');
const { r3, SX, SW, centre } = H;
const ROOT = path.join(__dirname, '..'), words = H.loadWords(__dirname);
const MAIN_FRAMES = 3141, CUTS = [0, 306, 575, 626, 854, 1094, 1435, 1496, 1739, 2026, 2128, 2434, 2874, MAIN_FRAMES];
const NAMES = ['s01-stopped', 's02-overbooking', 's03-aircraft', 's04-no-shows', 's05-empty-seat', 's06-records', 's07-waiting', 's08-two-risks', 's09-balance', 's10-goes-wrong', 's11-200-205', 's12-volunteers', 's13-prediction'];
const START = (i) => r3(CUTS[i] / H.FPS), DUR = (i) => r3((CUTS[i + 1] - CUTS[i]) / H.FPS), S = [], CAM = [centre(440, 1416), centre(440, 1416)];
const INK = '#14171c', TEAL = '#0c7f76', hash = H.hash, range = (n) => [...Array(n).keys()];

const CSS = `
    .stg { position: absolute; left: ${SX}px; top: 440px; width: ${SW}px; height: 976px; border-radius: 28px; overflow: hidden; background: url('assets/img/grain.png'), radial-gradient(760px 700px at 50% 42%, #2c3d4f 0%, #1b2734 78%); background-blend-mode: multiply; }
    .edge { position: absolute; inset: 0; border-radius: 28px; border: 2px solid #4A5468; box-shadow: inset 0 0 90px rgba(10,12,16,.35); }
    .stg div, .stg svg, .stg img { position: absolute; } .stg * { box-sizing: border-box; }
    .paper { background: url('assets/img/grain.png'), #f8f3e8; background-blend-mode: multiply; color: ${INK}; box-shadow: 0 3px 5px rgba(0,0,0,.28), 0 22px 44px rgba(0,0,0,.42); border-radius: 12px; white-space: nowrap; }
    .teal { background: url('assets/img/grain.png'), #38E1D3; background-blend-mode: multiply; } .dark { background: url('assets/img/grain.png'), #1b222d; background-blend-mode: multiply; color: #F4F1EA; }
    .o { font-family: 'Outfit', sans-serif; font-weight: 700; } .m { font-family: 'JetBrains Mono', monospace; font-weight: 700; } .i7 { font-family: 'Inter', sans-serif; font-weight: 700; } .i4 { font-family: 'Inter', sans-serif; font-weight: 400; color: #575e69; }
    .stp { border: 9px solid ${INK}; border-radius: 20px; padding: 0 28px; font-family: 'Outfit', sans-serif; font-weight: 700; color: ${INK}; background: rgba(250,246,236,.9); white-space: nowrap; opacity: 0; } .stp.t { color: ${TEAL}; border-color: ${TEAL}; }
    .pp { width: 400px; height: 520px; filter: drop-shadow(0 12px 16px rgba(0,0,0,.42)); } .pp img { left: 0; top: 0; width: 400px; height: 520px; } .pp .h { left: 0; top: 16px; width: 400px; height: 520px; transform-origin: 200px 292px; }
    .cut { filter: drop-shadow(0 10px 14px rgba(0,0,0,.42)); }`;
// ---- helpers inside every shot's script ----
const JS = `
    const E = gsap.utils, q = (s) => document.querySelector(s);
    const MOVE = (s, from, to, t, d = 0.6, ease = 'power3.out') => tl.fromTo(s, from, { ...to, duration: d, ease, immediateRender: true }, t);
    const TO = (s, to, t, d = 0.5, ease = 'power2.inOut') => tl.to(s, { ...to, duration: d, ease }, t);
    const STAMP = (s, t, hit) => { tl.fromTo(s, { opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, duration: 0.16, ease: 'power3.in' }, t); if (hit) { tl.to(hit, { y: '+=9', duration: 0.05, ease: 'power2.out' }, t + 0.15); tl.to(hit, { y: '-=9', duration: 0.22, ease: 'power2.out' }, t + 0.2); } };
    const BLINK = (id, ...ts) => ts.forEach((t) => { tl.set('#' + id + '_b', { opacity: 1 }, t); tl.set('#' + id + '_b', { opacity: 0 }, t + 0.12); });
    const FACES = (id) => [...document.querySelectorAll('[data-p="' + id + '"]')], EXS = (id, e, t) => FACES(id).forEach((m) => tl.set(m, { opacity: m.dataset.e === e ? 1 : 0 }, t));
    const EX = (id, e, t) => { BLINK(id, t - 0.06); EXS(id, e, t); };
    const TALK = (id, shut, open, a, b) => { let t = a, k = 0; while (t < b) { EXS(id, k % 2 ? shut : open, +t.toFixed(3)); t += [0.13, 0.1, 0.17, 0.08, 0.14, 0.12, 0.2, 0.1][k % 8]; k++; } EXS(id, shut, b); };
    const TILT = (id, r, t, d = 0.5) => tl.to('.' + id + '-h', { rotation: r, duration: d, ease: 'power2.inOut' }, t);
    const LIVE = (d, f) => { const o = { _t: 0, get t() { return this._t; }, set t(v) { this._t = v; f(v); } }; tl.fromTo(o, { t: 0 }, { t: d, duration: d, ease: 'none' }, 0); };
    const cl = (x) => Math.min(1, Math.max(0, x)), io = (x) => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);`;
const LIFE = (ids) => ids.length ? `
    // everyone breathes and sways a little, all the time
    { const L = ${JSON.stringify(ids)}.map((id) => q('#' + id + '_l')); LIVE(__D, (t) => L.forEach((e, k) => { e.style.transform = 'translateY(' + (2.2 * Math.sin(t * 1.9 + k * 1.7)).toFixed(2) + 'px) rotate(' + (0.45 * Math.sin(t * 0.9 + k * 2.3)).toFixed(3) + 'deg)'; })); }` : '';
const shot = (i, css, html, js, o = {}) => { const ids = [...html.matchAll(/id="(\w+)_l"/g)].map((m) => m[1]); S[i] = H.comp(NAMES[i], DUR(i), CSS + css, `      <div class="stg">${html}<div class="edge"></div></div>`, JS + js + LIFE(ids).replace('__D', DUR(i)), { cam: CAM, ...o }); };
const box = (id, x, y, w, h, cls, inner = '', st = '') => `<div id="${id}" class="${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st}">${inner}</div>`;
const txt = (x, y, cls, size, t, st = '', id = '') => `<div ${id ? `id="${id}"` : ''} class="${cls}" style="left:${x}px;top:${y}px;font-size:${size}px;line-height:${Math.round(size * 1.2)}px;${st}">${t}</div>`;
const stamp = (id, x, y, rot, size, t, c = '') => `<div data-layout-allow-overlap style="left:${x}px;top:${y}px;transform:rotate(${rot}deg)"><div id="${id}" class="stp ${c}" style="position:relative;font-size:${size}px;line-height:${Math.round(size * 1.25)}px">${t}</div></div>`;
const bars = (w, h, s = 1, v = 0) => { let x = 0, o = '', i = 0; const L = v ? h : w; while (x < L) { const b = 3 + Math.floor(hash(i, s) * 4) * 2; if (i % 2 === 0) { const q = Math.min(b, L - x); o += v ? `M0 ${x}h${w}v${q}h-${w}z` : `M${x} 0h${q}v${h}h-${q}z`; } x += b; i++; } return `<path d="${o}" fill="${INK}"/>`; };
const bc = (x, y, w, h, s, v) => `<svg style="left:${x}px;top:${y}px" width="${w}" height="${h}">${bars(w, h, s, v)}</svg>`;
const HASB = { agent: 1, p1: 1, vol: 1, p4: 1, n2: 1 }, im = (f, id = '', st = '') => `<img ${id ? `id="${id}"` : ''} src="assets/img/${f}.png" style="${st}" alt="">`;
// a cut-out person: n = who, id = this copy; head layers turn together, expressions swap
const { EXTRA } = { EXTRA: { hero: ['nr', 'sr', 'wr', 'wd', 'sd', 'nu', 'wu'], agent: ['nl', 'sl', 'tl', 'wl', 'nd', 'sd', 'td', 'wd'], p1: ['nu', 'wu'], p2: ['nu', 'wu', 'nr'], vol: ['nu', 'su', 'wu'], p4: ['nu', 'wu'], n2: ['nl'] } };
const person = (id, n, x, y, s = 1, e = 'n') => `<div id="${id}" style="left:${x}px;top:${y}px;width:${400 * s}px;height:${520 * s}px"><div id="${id}_l" style="left:0;top:0;width:100%;height:100%;transform-origin:50% 100%"><div class="pp" style="transform:scale(${s});transform-origin:0 0"><div class="h ${id}-h">${HASB[n] ? im(`o_${n}_back`) : ''}${im(`o_${n}_n`)}</div>${im(`o_${n}_body`)}<div class="h ${id}-h">${HASB[n] ? im(`${n}_back`) : ''}</div>${im(`${n}_body`)}<div class="h ${id}-h">${['n', 'w', 's', ...(EXTRA[n] || [])].map((k) => im(`${n}_${k}`, '', `opacity:${k === e ? 1 : 0}`).replace('<img ', `<img data-p="${id}" data-e="${k}" `)).join('')}${im(`${n}_b`, `${id}_b`, 'opacity:0')}</div></div></div></div>`;
// a forearm at the person's scale (cell 400 x 520): raised hand, or the hand that holds the pass and its thumb
const arm = (id, f, x, y, s, flip) => `<div id="${id}" class="cut" style="left:${x}px;top:${y}px;width:${400 * s}px;height:${520 * s}px;transform-origin:${flip ? 54 : 46}% 100%"><div style="inset:0;${flip ? 'transform:scaleX(-1)' : ''}">${f === 'hero_holdt' ? '' : im('o_' + f, '', 'width:100%;height:100%')}${im(f, '', 'width:100%;height:100%')}</div></div>`;
const JET = 'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.500V19l-2 1.500V22l3.500-1 3.500 1v-1.500L13 19v-5.500z';
// the boarding pass, 860 x 430
const pass = (id, x, y, extra = '') => box(id, x, y, 860, 430, '', `<div class="paper" style="inset:0;border-radius:22px"></div><div class="teal" style="left:0;top:0;width:860px;height:82px;border-radius:22px 22px 0 0;color:${INK}">${txt(34, 18, 'i7', 38, 'Boarding pass')}${txt(660, 17, 'm', 40, 'ML 540')}</div>
  ${txt(36, 94, 'i4', 30, 'Lisbon')}${txt(34, 122, 'o', 126, 'LIS', 'letter-spacing:-3px')}<svg style="left:262px;top:158px;transform:rotate(90deg)" width="76" height="76" viewBox="0 0 24 24"><path d="${JET}" fill="${INK}"/></svg>${txt(372, 94, 'i4', 30, 'New York')}${txt(370, 122, 'o', 126, 'JFK', 'letter-spacing:-3px')}
  ${txt(36, 296, 'i4', 30, 'Passenger')}${txt(36, 332, 'm', 44, 'M. COSTA')}${txt(300, 296, 'i4', 30, 'Gate')}${txt(300, 332, 'm', 44, '12')}${txt(410, 296, 'i4', 30, 'Boards')}${txt(410, 332, 'm', 44, '14:20')}
  <div style="left:640px;top:96px;height:320px;border-left:5px dashed #b9b2a2"></div>${bc(684, 116, 130, 280, 9, 1)}${extra}`, 'color:' + INK);
// aircraft, seen from the side, as a cut-out (720 x 300)
const PLANE = (w) => `<svg class="cut" width="${w}" height="${w * 0.42}" viewBox="0 0 720 302"><g stroke="#fbf8f1" stroke-width="16" stroke-linejoin="round"><path d="M96 150L40 26H108L196 132Z" fill="#fff"/><path d="M60 148C160 126 520 122 600 132C660 140 700 166 700 182C700 200 640 216 580 216H190C120 210 70 180 60 148Z" fill="#fff"/><path d="M372 190L236 288H296L470 192Z" fill="#fff"/></g><path d="M96 150L40 26H108L196 132Z" fill="#38b9ad"/><path d="M62 74L84 74 138 74 112 50H51Z" fill="#fbf8f1" opacity=".9"/><path d="M100 164L44 176H92L190 172Z" fill="#aeb6c0"/><path d="M60 148C160 126 520 122 600 132C660 140 700 166 700 182C700 200 640 216 580 216H190C120 210 70 180 60 148Z" fill="#efe9dc"/><path d="M76 168C200 196 520 190 699 178C700 200 640 216 580 216H190C130 212 92 192 76 168Z" fill="#c9c6bd"/>${range(26).map((i) => `<rect x="${196 + i * 15}" y="150" width="8" height="13" rx="3.500" fill="${INK}"/>`).join('')}<path d="M622 146L656 154 664 166 620 162Z" fill="${INK}"/><rect x="172" y="146" width="15" height="34" rx="3" fill="none" stroke="#8b919a" stroke-width="3"/><rect x="592" y="146" width="15" height="34" rx="3" fill="none" stroke="#8b919a" stroke-width="3"/><path d="M340 222h72q14 0 14 17t-14 17h-72q-12-4-12-17t12-17z" fill="#8f98a5"/><path d="M412 222q14 0 14 17t-14 17q-8-6-8-17t8-17z" fill="${INK}"/><path d="M372 190L236 288H296L470 192Z" fill="#b5bcc6"/><path d="M372 190L236 288H262L420 191Z" fill="#cdd2d8"/></svg>`;
const cloud = (id, x, y, w, c = '#e7e4db') => `<svg id="${id}" class="cut" style="left:${x}px;top:${y}px" width="${w}" height="${w * 0.42}" viewBox="0 0 200 84"><path d="M30 80C4 80 4 46 32 46C34 20 72 14 84 34C98 8 146 14 146 44C176 36 196 56 188 80Z" fill="${c}"/></svg>`;
// jagged tear line down (v) or across a w x h piece: returns the two clip-paths
const tear = (w, h, seed, v = true) => { const n = 22, L = range(n + 1).map((k) => { const j = (hash(k, seed) - 0.5) * 34; return v ? [w / 2 + j + (k / n - 0.5) * 60, k / n * h] : [k / n * w, h / 2 + j + (k / n - 0.5) * 50]; }), P = (a) => 'polygon(' + a.map(([x, y]) => `${r3(x)}px ${r3(y)}px`).join(',') + ')'; return v ? [P([[-90, -90], [L[0][0], -90], ...L, [L[n][0], h + 90], [-90, h + 90]]), P([[w + 90, -90], [L[0][0], -90], ...L, [L[n][0], h + 90], [w + 90, h + 90]])] : [P([[-90, -90], [-90, L[0][1]], ...L, [w + 90, L[n][1]], [w + 90, -90]]), P([[-90, h + 90], [-90, L[0][1]], ...L, [w + 90, L[n][1]], [w + 90, h + 90]])]; };
// seat plan: 20 rows of 3-4-3. hor = rows run left to right. cls(i) names each seat
const plan = (id, x, y, u, g, a, hor, on) => { let o = ''; for (let r = 0; r < 20; r++) for (let c = 0; c < 10; c++) { const i = r * 10 + c, m = c * (u + g) + (c > 2 ? a : 0) + (c > 6 ? a : 0), n = r * (u + g), full = on(i); o += `<rect id="${id}${i}" x="${(hor ? n : m) + 3}" y="${(hor ? m : n) + 3}" width="${u}" height="${u}" rx="${u * 0.26}" fill="${full ? INK : 'rgba(20,23,28,0)'}" stroke="${INK}" stroke-width="3"/>`; } const A = 20 * (u + g) + 6, B = 10 * (u + g) + 2 * a + 6; return `<svg id="${id}" style="left:${x}px;top:${y}px" width="${hor ? A : B}" height="${hor ? B : A}">${o}</svg>`; };
const pick = (n, k, s) => new Set(range(n).sort((a, b) => hash(a, s) - hash(b, s)).slice(0, k));
const seatIcon = (x, y, w, c, dash) => `<svg style="left:${x}px;top:${y}px" width="${w}" height="${w * 1.18}" viewBox="0 0 110 130"><path d="M34 12H76Q86 12 87 22L90 70H20L23 22Q24 12 34 12ZM18 78H92Q100 78 100 86V98Q100 106 92 106H18Q10 106 10 98V86Q10 78 18 78Z" fill="${dash ? 'none' : c}" stroke="${c}" stroke-width="5" ${dash ? 'stroke-dasharray="11 9"' : ''}/></svg>`;

// ================= S01 the pass, the passenger, the raised hand, the stamp =================
shot(0, ` #s01-pw { transform-origin: 0 100%; }`,
  `${person('s01h', 'hero', -62, 250, 1.4)}${arm('s01-hb', 'hero_hold', 68, 570, 1.4)}
   ${box('s01-bd', 28, 28, 880, 150, 'dark paper', `${txt(34, 24, 'i4', 30, 'Flight', 'color:#a9b1c0')}${txt(34, 64, 'm', 50, 'ML 540')}${txt(290, 24, 'i4', 30, 'To', 'color:#a9b1c0')}${txt(290, 64, 'i7', 46, 'New York')}${txt(600, 24, 'i4', 30, 'Gate 12', 'color:#a9b1c0')}<div style="left:592px;top:62px;width:262px;height:66px;overflow:hidden">${txt(8, 2, 'i7', 46, 'On time', 'color:#F4F1EA', 's01-f0')}${txt(8, 2, 'i7', 46, 'Boarding', 'color:#38E1D3', 's01-f1')}</div>`)}
   <div id="s01-pw" data-layout-allow-overlap style="left:38px;top:520px;width:860px;height:430px">${pass('s01-p', 0, 0)}${stamp('s01-st', 120, 110, -9, 150, 'No seat')}</div>${arm('s01-hf', 'hero_holdt', 68, 570, 1.4)}
   ${person('s01a', 'agent', 438, 250, 1.4, 'sl')}${arm('s01-ph', 'agent_raised', 200, 456, 1.4, 1)}`, `
    // the title has the stage to itself; the passenger walks in only once it has gone, and takes the pass
    const HOLD = ['#s01-pw', '#s01-hb', '#s01-hf'], HERO = ['#s01h', '#s01-hb', '#s01-hf'];
    tl.fromTo('#s01-pw', { rotation: -2, scale: 0.92, x: 34, y: 14 }, { rotation: 0, scale: 0.94, x: 26, y: 14, duration: 2.4, ease: 'sine.inOut' }, 0);
    tl.to('#s01-pw', { x: -16, y: -65, scale: 0.48, rotation: -4, duration: 0.8, ease: 'power3.inOut' }, 2.65);
    MOVE(HERO, { x: -640 }, { x: 0 }, 3.28, 0.6); tl.to(HOLD, { y: '-=14', duration: 0.35, ease: 'power2.out' }, 3.85); EX('s01h', 'sd', 3.4); BLINK('s01h', 4.35, 6.3, 9.6);
    MOVE('#s01-bd', { y: -230 }, { y: 0 }, 3.4, 0.5); tl.set('#s01-f1', { y: 70 }, 0); TO('#s01-f0', { y: -70 }, 4.15, 0.25); TO('#s01-f1', { y: 0 }, 4.15, 0.25); EX('s01h', 's', 4.0); TILT('s01h', 3, 3.9);
    MOVE('#s01a', { x: 560 }, { x: 0 }, 4.75, 0.6); EX('s01h', 'sr', 5.0); TILT('s01h', 5, 5.0, 0.4); BLINK('s01a', 5.4);
    MOVE('#s01-ph', { y: 640, rotation: 24 }, { y: 0, rotation: 0 }, 5.6, 0.55, 'power3.out'); EX('s01a', 'nl', 5.6); TALK('s01a', 'nl', 'tl', 5.75, 7.5); TILT('s01a', -4, 5.6); TILT('s01a', 2, 6.5); EX('s01h', 'nr', 5.95); TILT('s01h', 0, 5.95, 0.4);
    tl.to('#s01-ph', { rotation: -4, duration: 0.32, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 6.2);
    STAMP('#s01-st', 6.88, HOLD); EX('s01h', 'wd', 7.08); TILT('s01h', 6, 7.08, 0.35);
    TO('#s01-ph', { y: 660, rotation: 14 }, 7.95, 0.55, 'power2.in'); EX('s01h', 'wr', 8.2); TILT('s01h', -4, 8.2, 0.5); EX('s01a', 'wl', 8.45); TILT('s01a', -5, 8.45); BLINK('s01a', 9.3); tl.to(HOLD, { y: '-=10', duration: 0.6, ease: 'power2.inOut' }, 8.5);`, { fade: false });

// ================= S02 the printer runs to 200, and keeps going =================
{
  const RH = 122, LH = 92;
  shot(1, ` .rw2 { left: 98px; width: 740px; height: ${RH}px; border-radius: 0; box-shadow: none; border-bottom: 4px dashed #c4bdac; } #s02-full { left: 98px; width: 740px; height: ${LH}px; background: ${INK}; color: #F4F1EA; text-align: center; } #s02-rs { left: 98px; top: 0; width: 740px; height: 900px; box-shadow: 0 0 50px rgba(0,0,0,.6); }
    #s02-sh { left: 98px; top: 0; width: 740px; height: 880px; background: linear-gradient(90deg, rgba(20,23,28,.22), rgba(20,23,28,0) 8%, rgba(20,23,28,0) 92%, rgba(20,23,28,.22)); }`,
    `<div id="s02-rs"></div>${range(10).map((k) => `<div id="s02-r${k}" data-layout-allow-overlap class="paper rw2">${txt(36, 22, 'm', 64, '', '', `s02-n${k}`)}${txt(214, 18, 'i7', 38, 'Lisbon to New York')}${txt(214, 66, 'i4', 30, 'ML 540, confirmed')}${bc(606, 24, 104, 72, k + 2)}</div>`).join('')}<div id="s02-full">${txt(0, 21, 'i7', 42, 'Aircraft full: 200 seats', 'width:740px')}</div><div id="s02-sh"></div>
     ${box('s02-pr', 38, 852, 860, 150, 'dark paper', `<div style="left:44px;top:14px;width:772px;height:14px;border-radius:7px;background:#07090c"></div><div id="s02-led" style="left:60px;top:66px;width:24px;height:24px;border-radius:50%;background:#38E1D3"></div>${txt(104, 54, 'i7', 38, 'Ticket printer')}${txt(560, 54, 'i4', 36, 'Sold', 'color:#a9b1c0')}${txt(660, 44, 'm', 54, '', 'color:#38E1D3;width:150px;text-align:right', 's02-c')}`, 'border-radius:26px 26px 0 0')}${stamp('s02-st', 118, 330, -8, 118, 'Overbooking', 't')}`, `
    // s = tickets printed so far. A fast run to 200, the "full" line, then ten more, one by one
    const f = (t) => { if (t < 3.35) { const u = cl((t - 0.3) / 3.05); return 6 + 194 * (u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2); } let n = 200; for (let i = 0; i < 10; i++) n += io(cl((t - 4.0 - i * 0.29) / 0.17)); return n; }, L = (t) => io(cl((t - 3.45) / 0.3));
    const nm = q('#s02-c'), fl = q('#s02-full'), R = Array.from({ length: 10 }, (_, k) => [q('#s02-r' + k), q('#s02-n' + k)]);
    LIVE(${DUR(1)}, (t) => { const s = f(t), l = L(t) * ${LH}, B = 856; R.forEach(([el, n], k) => { const top = Math.ceil(s - 1e-6), v = top - ((top - k) % 10 + 10) % 10; el.style.transform = 'translateY(' + (B - (s - v + 1) * ${RH} - (v <= 200 ? l : 0)).toFixed(2) + 'px)'; el.style.visibility = v > 0 ? 'visible' : 'hidden'; n.textContent = v; const x = v > 200; el.style.backgroundColor = x ? '#a5ece4' : '#f8f3e8'; }); fl.style.transform = 'translateY(' + (B - (Math.max(200, s) - 200) * ${RH} - l).toFixed(2) + 'px)'; fl.style.visibility = l > 0 ? 'visible' : 'hidden'; nm.textContent = Math.floor(s + 0.02); });
    tl.to('#s02-pr', { y: 3, duration: 0.05, ease: 'sine.inOut', yoyo: true, repeat: 57 }, 0.3);
    STAMP('#s02-st', 7.6, '#s02-pr');`);
}

// ================= S03 the aircraft behind the ticket =================
shot(2, '', `${cloud('s03-c1', 40, 150, 330, '#c8d3da')}${cloud('s03-c2', 560, 90, 420, '#dfe4e4')}<div id="s03-p" style="left:58px;top:330px">${PLANE(820)}</div><div id="s03-g" class="paper" style="left:-40px;top:742px;width:1020px;height:300px;border-radius:0;background-color:#8a99a6"><div style="left:0;top:92px;width:1020px;border-top:10px dashed #efe9dc"></div></div>${cloud('s03-c3', 330, 640, 420, '#b3c3cd')}`, `
    MOVE('#s03-p', { x: -760, rotation: 3 }, { x: 0, rotation: 0 }, 0, 0.85); tl.to('#s03-p', { scale: 1.06, duration: 0.85, ease: 'sine.inOut' }, 0.85); tl.fromTo('#s03-c1', { x: 60 }, { x: -30, duration: 1.7, ease: 'none' }, 0); tl.fromTo('#s03-c2', { x: 120 }, { x: -60, duration: 1.7, ease: 'none' }, 0); tl.fromTo('#s03-c3', { x: 260, y: 40 }, { x: -200, y: 40, duration: 1.7, ease: 'none' }, 0);`);

// ================= S04 three bookings that come to nothing =================
{
  const z = START(3), CUE = [24.68, 25.6, 27.4].map((t) => r3(t - z)), who = ['n1', 'n2', 'n3'], nm = ['J. WEBER', 'A. PEREIRA', 'S. KAYA'], [cA, cB] = tear(600, 236, 5);
  const face = (n, k) => `<div class="paper" style="inset:0"></div><div class="paper" style="left:14px;top:14px;width:202px;height:220px;overflow:hidden;background-color:${['#cfe0dc', '#e3d3bd', '#c9d3e0'][k]};border-radius:6px;box-shadow:none">${person('s04p' + k, n, -7, 12, 0.54)}</div>`;
  const stub = (k) => `<div class="paper" style="inset:0"></div><div class="teal" style="left:0;top:0;width:20px;height:236px;border-radius:12px 0 0 12px"></div>${txt(50, 26, 'm', 52, 'ML 540', 'color:' + INK)}${txt(50, 100, 'i4', 32, nm[k])}${txt(50, 152, 'i7', 40, 'Confirmed', 'color:' + TEAL)}${bc(430, 30, 134, 176, k + 21)}`;
  shot(3, ' .cd4 { width: 600px; height: 236px; } .ph4 { width: 230px; height: 248px; } .em4 { width: 230px; height: 248px; border: 4px dashed #8E97A8; border-radius: 14px; }',
    [0, 1, 2].map((k) => { const y = 34 + k * 318; return `<div class="em4" style="left:28px;top:${y}px" id="s04-e${k}">${seatIcon(38, 34, 150, '#8E97A8', 1)}</div><div class="ph4" id="s04-f${k}" style="left:28px;top:${y}px">${face(who[k], k)}</div>${k === 0 ? `<div data-layout-allow-overlap class="cd4" id="s04-a" style="left:300px;top:${y + 6}px;clip-path:${cA}">${stub(0)}</div><div data-layout-allow-overlap class="cd4" id="s04-b" style="left:300px;top:${y + 6}px;clip-path:${cB}">${stub(0)}</div>` : `<div data-layout-allow-overlap class="cd4" id="s04-t${k}" style="left:300px;top:${y + 6}px">${stub(k)}</div>`}${stamp('s04-s' + k, [400, 312, 372][k], y + 76, -6, [78, 64, 78][k], ['Cancelled', 'Missed connection', 'Never arrived'][k])}`; }).join(''), `
    [0, 1, 2].forEach((k) => { const t = 0.05 + k * 0.45; MOVE('#s04-f' + k, { x: -330, rotation: -8 }, { x: 0, rotation: [-2, 1.5, -1][k] }, t, 0.5); MOVE(k ? '#s04-t' + k : ['#s04-a', '#s04-b'], { x: 700, rotation: 5 }, { x: 0, rotation: [0, -1, 1][k] }, t + 0.1, 0.5); tl.fromTo('#s04-e' + k, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t + 0.5); BLINK('s04p' + k, 1.5 + k * 0.7, 2.9 + k * 0.5); TILT('s04p' + k, [4, -4, 3][k], 1.4 + k * 0.4); });
    const C = ${JSON.stringify(CUE)};
    TO('#s04-a', { x: -10, rotation: -5, y: 6 }, C[0], 0.35, 'power3.out'); TO('#s04-b', { x: 34, rotation: 8, y: 26 }, C[0], 0.35, 'power3.out'); STAMP('#s04-s0', C[0] + 0.2); STAMP('#s04-s1', C[1] + 0.3, '#s04-t1'); STAMP('#s04-s2', C[2] - 0.3, '#s04-t2');
    EX('s04p1', 'w', C[1]); [0, 1, 2].forEach((k) => TO('#s04-f' + k, { x: -340, rotation: -16, y: 40 }, [C[0] + 0.45, C[1] + 0.55, C[2] - 0.6][k], 0.45, 'power2.in'));`);
}

// ================= S05 the empty seat; take-off; the seat torn away =================
{
  const z = START(4), T = (g) => r3(g - z), [cA, cB] = tear(300, 600, 8);
  const seat = (c, d, h) => `<svg class="cut" style="left:0;top:0" width="300" height="600" viewBox="0 0 300 600"><path d="M54 48Q58 14 96 14H204Q242 14 246 48L262 380H38Z" fill="${c}"/><path d="M172 14H204Q242 14 246 48L262 380H196Q206 200 172 14Z" fill="${d}"/><path d="M78 40Q80 26 98 26H202Q220 26 222 40L226 128H74Z" fill="${h}"/><path d="M60 170H240M56 260H246" stroke="${d}" stroke-width="5"/><rect x="26" y="372" width="248" height="112" rx="34" fill="${c}"/><path d="M200 372H240Q274 372 274 406V450Q274 484 240 484H190Q216 440 200 372Z" fill="${d}"/><rect x="4" y="318" width="40" height="150" rx="18" fill="#3a4554"/><rect x="256" y="318" width="40" height="150" rx="18" fill="#2f3946"/><path d="M56 484H92L84 592H50ZM208 484H244L250 592H216Z" fill="#2a323d"/></svg>`;
  const N = ['#5a779a', '#48617f', '#dcd6c8'], E = ['#38cfc2', '#25a99e', '#f3efe6'];
  shot(4, ` #s05-in, #s05-out { inset: 0; } .wn5 { width: 150px; height: 196px; border-radius: 70px; overflow: hidden; background: #86b3cf; border: 12px solid #f3eee2; box-shadow: 0 4px 10px rgba(0,0,0,.3); } #s05-wall { left: -20px; top: 0; width: 980px; height: 800px; border-radius: 0; background-color: #d8d2c4; box-shadow: none; } #s05-fl { left: -20px; top: 790px; width: 980px; height: 200px; border-radius: 0; background-color: #56687c; }
    #s05-out { background: url('assets/img/grain.png'), linear-gradient(#2f5f86, #a9c8d8 72%); background-blend-mode: multiply; opacity: 0; } #s05-in > .paper { z-index: 0; } .tg5 { transform-origin: 50% -30px; }`,
    `<div id="s05-in"><div id="s05-wall" class="paper"></div>${[73, 393, 713].map((x, k) => `<div class="wn5" style="left:${x}px;top:56px">${cloud('s05-w' + k, 0, 70, 190, '#f4f2ec')}</div>`).join('')}<div id="s05-fl" class="paper"></div>
      <div style="left:2px;top:300px;width:300px;height:600px">${seat(...N)}</div>${person('s05a', 'p2', -10, 318, 0.82)}<div style="left:634px;top:300px;width:300px;height:600px">${seat(...N)}</div>${person('s05b', 'n2', 622, 318, 0.82)}
      <svg id="s05-gh" style="left:318px;top:300px;opacity:0" width="300" height="600" viewBox="0 0 300 600"><path d="M54 48Q58 14 96 14H204Q242 14 246 48L262 372Q276 380 274 406V450Q274 484 240 484H60Q26 484 26 450V406Q26 380 38 372Z" fill="none" stroke="${TEAL}" stroke-width="7" stroke-dasharray="18 14"/></svg>
      <div id="s05-sa" style="left:318px;top:300px;width:300px;height:600px;clip-path:${cA}">${seat(...E)}</div><div id="s05-sb" style="left:318px;top:300px;width:300px;height:600px;clip-path:${cB}">${seat(...E)}</div>
      <div id="s05-tg" class="tg5" style="left:332px;top:466px;width:272px;height:128px"><svg style="left:116px;top:-52px" width="40" height="70"><path d="M20 0V62" stroke="${INK}" stroke-width="4"/></svg><div class="paper" style="inset:0">${txt(0, 18, 'i4', 32, 'Empty seat', 'width:272px;text-align:center')}${txt(0, 58, 'o', 40, 'Lost revenue', 'width:272px;text-align:center')}</div></div>${[-160, 156, 472, 788].map((x) => `<svg class="cut" style="left:${x}px;top:726px" width="308" height="270" viewBox="0 0 308 270"><path d="M10 270L26 44Q30 8 70 8H238Q278 8 282 44L298 270Z" fill="#33475c"/><path d="M216 8H238Q278 8 282 44L298 270H236Q244 130 216 8Z" fill="#293a4c"/><rect x="62" y="70" width="184" height="104" rx="12" fill="#3f566e"/><rect x="142" y="58" width="24" height="26" rx="6" fill="#8f98a5"/></svg>`).join('')}</div>
     <div id="s05-out">${cloud('s05-k1', 90, 120, 360, '#e9ecea')}${cloud('s05-k2', 560, 260, 420, '#d5e1e6')}<div id="s05-gd" class="paper" style="left:-60px;top:760px;width:1100px;height:320px;border-radius:0;background-color:#7d8d99"><div style="left:0;top:76px;width:1100px;border-top:12px dashed #efe9dc"></div></div><div id="s05-pl" style="left:58px;top:430px;transform-origin:30% 70%">${PLANE(820)}</div></div>`, `
    tl.fromTo('#s05-in', { scale: 1.55, transformOrigin: '50% 58%' }, { scale: 1, duration: 1.7, ease: 'power3.inOut' }, 0.35); tl.set('#s05-tg', { opacity: 0 }, 0); tl.set('#s05-tg', { opacity: 1 }, ${T(30.85)}); tl.fromTo('#s05-tg', { rotation: 16, y: -30 }, { rotation: 0, y: 0, duration: 1.3, ease: 'elastic.out(1,0.4)' }, ${T(30.85)});
    BLINK('s05a', 1.7, 3.3, 6.9); BLINK('s05b', 2.4, 3.9, 6.4); TILT('s05a', 5, 2.2); TILT('s05b', -5, 2.6); EX('s05a', 'nr', 2.45); EX('s05b', 'nl', 2.75);
    [0, 1, 2].forEach((k) => { tl.fromTo('#s05-w' + k, { x: 60 }, { x: 20, duration: 4, ease: 'none' }, 0); tl.fromTo('#s05-w' + k, { x: 170 }, { x: -230, duration: 2.2, ease: 'none', immediateRender: false }, ${T(34.2)} + k * 0.05); });
    tl.set('#s05-out', { opacity: 1 }, ${T(32.75)}); tl.set('#s05-out', { opacity: 0 }, ${T(34.25)});
    tl.fromTo('#s05-pl', { x: -420, y: 40, rotation: 0 }, { x: -40, y: 20, duration: 0.65, ease: 'power1.in', immediateRender: false }, ${T(32.75)}); tl.to('#s05-pl', { x: 420, y: -480, rotation: -17, duration: 0.9, ease: 'power1.in' }, ${T(33.4)}); tl.fromTo('#s05-gd', { x: 0, y: 0 }, { x: -300, y: 330, duration: 1.1, ease: 'power2.in', immediateRender: false }, ${T(33.2)}); tl.fromTo('#s05-k1', { x: 80 }, { x: -200, y: 160, duration: 1.5, ease: 'power1.in', immediateRender: false }, ${T(32.75)}); tl.fromTo('#s05-k2', { x: 120 }, { x: -160, y: 200, duration: 1.5, ease: 'power1.in', immediateRender: false }, ${T(32.75)});
    tl.set('#s05-tg', { opacity: 0 }, ${T(34.2)}); tl.to('#s05-sa', { x: -26, rotation: -4, duration: 0.25, ease: 'power2.out' }, ${T(34.85)}); tl.to('#s05-sb', { x: 26, rotation: 4, duration: 0.25, ease: 'power2.out' }, ${T(34.85)}); tl.to('#s05-sa', { y: 900, x: -90, rotation: -22, duration: 0.6, ease: 'power2.in' }, ${T(35.1)}); tl.to('#s05-sb', { y: 900, x: 90, rotation: 20, duration: 0.6, ease: 'power2.in' }, ${T(35.16)}); tl.to('#s05-gh', { opacity: 1, duration: 0.25 }, ${T(35.2)});`);
}

// ================= S06 years of passenger lists; the no-shows circled; the patterns; the estimate =================
{
  const z = START(5), T = (g) => r3(g - z), Y = [2021, 2022, 2023, 2024, 2025, 2026], NS = [9, 12, 7, 11, 8, 13], LN = 'Silva Osei Lindt Rahman Moreau Okafor Rossi Tanaka Almeida Banda Castro Dubois Eriksen Farah Gomez Hassan Ivanov Jensen Kimura Lopes Marin Nunes Ortega Petit Quinn Ramos Sato Torres Usman Vega Wong Yilmaz Zhang Abbas Berg Costa'.split(' ').filter((n) => n !== 'Costa'), NM = (k) => range(8).map((r) => 'ABDEFGHJKLMNPRST'[(r * 5 + k * 3) % 16] + '. ' + LN[(k * 8 + r) % LN.length]);
  const GP = Y.map((_, k) => [28 + (k % 3) * 300, 28 + Math.floor(k / 3) * 470]);
  const sheet = (k) => `<div id="s06-p${k}" data-layout-allow-overlap class="paper" style="left:168px;top:68px;width:600px;height:840px;z-index:${10 - k}"><div class="teal" style="left:0;top:0;width:600px;height:14px;border-radius:12px 12px 0 0"></div>${txt(40, 44, 'm', 56, 'ML 540')}${txt(410, 40, 'o', 64, Y[k])}${txt(40, 122, 'i4', 32, 'Passenger list')}<div class="ls6" style="left:0;top:176px;width:600px;height:500px">${NM(k).map((n, r) => { const no = r === (k * 3 + 2) % 8; return `<div style="left:40px;top:${r * 62}px;width:520px;height:62px;border-top:3px solid #d6cfbf">${txt(0, 10, 'i4', 34, n, no ? '' : 'color:' + INK)}${no ? txt(330, 10, 'i7', 34, 'No-show', 'color:' + TEAL) : `<svg style="left:370px;top:14px" width="44" height="36"><path d="M4 18L16 30L40 5" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`}</div>`; }).join('')}</div>${txt(40, 716, 'i7', 44, 'No-shows')}${txt(400, 690, 'm', 84, NS[k], 'width:150px;text-align:center')}<svg style="left:376px;top:676px" width="200" height="130"><path class="pn6" d="M30 70C28 22 70 10 108 12C160 14 186 40 178 74C170 112 116 122 76 116C36 110 16 88 34 46" stroke="${TEAL}" stroke-width="9" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></svg></div>`;
  const BL = [['Route', [['Lisbon', 55], ['New York', 92], ['Dubai', 38]], 44.4], ['Booking period', [['Months ahead', 88], ['Weeks ahead', 60], ['Days ahead', 24]], 45.1], ['Passenger behaviour', [['Changed plans', 74], ['Missed before', 96], ['Always flew', 16]], 46.25]];
  shot(5, ' .cd6 { left: 28px; width: 880px; height: 214px; } .br6 { left: 330px; height: 34px; border-radius: 5px; transform-origin: 0 50%; box-shadow: 0 3px 5px rgba(0,0,0,.25); }',
    `<div id="s06-a" style="inset:0">${Y.map((_, k) => sheet(k)).join('')}</div>${BL.map(([t, rows], b) => `<div id="s06-c${b}" class="paper cd6" style="top:${24 + b * 232}px">${txt(30, 12, 'i7', 36, t)}${rows.map(([n, w], r) => `${txt(30, 62 + r * 47, 'i4', 34, n)}<div id="s06-b${b}${r}" class="br6 teal" style="top:${66 + r * 47}px;width:${w * 5.2}px"></div>`).join('')}</div>`).join('')}
     <div style="left:28px;top:722px;width:880px;height:240px;overflow:hidden"><div id="s06-r" class="paper" style="left:40px;top:0;width:800px;height:226px;border-radius:0 0 12px 12px">${txt(44, 44, 'i4', 38, 'Next flight, ML 540')}${txt(44, 100, 'o', 60, 'Expected no-shows')}${txt(610, 28, 'o', 150, '10', 'color:' + TEAL)}</div></div><div id="s06-sl" class="dark" style="left:28px;top:712px;width:880px;height:22px;border-radius:11px"></div>`, `
    [0, 1, 2, 3, 4, 5].forEach((k) => { tl.set('#s06-p' + k, { rotation: [0, 1.6, -1.8, 2.2, -1.2, 1][k], transformOrigin: '50% 50%' }, 0); }); MOVE('#s06-a', { y: 1000 }, { y: 0 }, 0.02, 0.5);
    // leaf through the years: each list is lifted off the pile, then all six are laid out
    [0, 1, 2, 3, 4].forEach((k) => tl.to('#s06-p' + k, { x: k % 2 ? 940 : -940, rotation: k % 2 ? 14 : -14, duration: 0.42, ease: 'power2.in' }, 1.05 + k * 0.33));
    const G = ${JSON.stringify(GP)}; tl.set('.ls6', { opacity: 1 }, 0);
    G.forEach((g, k) => { const t = ${T(39.75)} + k * 0.07; tl.to('#s06-p' + k, { x: g[0] - 168 - 160, y: g[1] - 68 - 195, scale: 0.4667, rotation: [-1.5, 1, -0.6, 1.2, -1, 1.6][k], duration: 0.55, ease: 'power3.out' }, t); });
    document.querySelectorAll('.pn6').forEach((p, k) => tl.to(p, { strokeDashoffset: 0, duration: 0.3, ease: 'power1.inOut' }, ${T(40.75)} + k * 0.2));
    TO('#s06-a', { y: -1040 }, ${T(43.0)}, 0.55, 'power2.in');
    ${BL.map(([, , t], b) => `MOVE('#s06-c${b}', { x: ${b % 2 ? 960 : -960}, rotation: ${b % 2 ? 3 : -3} }, { x: 0, rotation: ${[-0.6, 0.5, -0.4][b]} }, ${T(t - 0.5)}, 0.5); [0, 1, 2].forEach((r) => tl.fromTo('#s06-b${b}' + r, { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'power3.out' }, ${T(t - 0.1)} + r * 0.09));`).join('\n    ')}
    tl.set('#s06-r', { opacity: 0 }, 0); tl.set('#s06-r', { opacity: 1 }, ${T(46.08)}); tl.fromTo('#s06-sl', { opacity: 0 }, { opacity: 1, duration: 0.2 }, ${T(45.95)}); MOVE('#s06-r', { y: -250 }, { y: 0 }, ${T(46.1)}, 0.5, 'steps(7)');`);
}

// ---- tear-off number pad: n sheets, the top one is pulled away at each time ----
const pad = (id, x, y, w, h, label, nums, fs, col = INK) => `<div class="paper" style="left:${x + 10}px;top:${y + 14}px;width:${w}px;height:${h}px;background-color:#d8d1c0"></div>${nums.map((n, k) => `<div id="${id}${k}" data-layout-allow-overlap class="paper" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${nums.length - k};transform-origin:50% 0">${txt(0, Math.round(h * 0.17), 'i7', Math.min(46, Math.round(w / 9)), label, `width:${w}px;text-align:center`)}${txt(0, Math.round(h * 0.56 - fs * 0.6), 'o', fs, n, `width:${w}px;text-align:center;letter-spacing:-.03em;color:${col}`)}</div>`).join('')}<div class="dark paper" style="left:${x - 14}px;top:${y - 18}px;width:${w + 28}px;height:64px;z-index:40">${[0.2, 0.8].map((p) => `<div style="left:${(w + 28) * p - 14}px;top:18px;width:28px;height:28px;border-radius:50%;background:#07090c"></div>`).join('')}</div>`;
const pull = (id, ts) => ts.map((t, k) => `tl.to('#${id}${k}', { y: ${k % 2 ? 1150 : 1100}, x: ${k % 2 ? 260 : -240}, rotation: ${k % 2 ? 24 : -22}, duration: 0.5, ease: 'power2.in' }, ${t});`).join(' ');

// ================= S07 tickets sold, still climbing =================
shot(6, '', pad('s07-', 128, 62, 680, 860, 'Tickets sold, ML 540', [196, 197, 198, 199, 200], 330), `${pull('s07-', [0.2, 0.5, 0.8, 1.1])}`);

// ================= S08 the same seat plan twice =================
{
  const z = START(7), T = (g) => r3(g - z), em = pick(200, 24, 31), E = JSON.stringify([...em]);
  const sh = (id, y, t, on, right) => `<div id="${id}" class="paper" style="left:28px;top:${y}px;width:880px;height:446px">${txt(30, 20, 'o', 48, t)}${plan(id + 'q', 28, 96, 24, 7, 10, 1, on)}${right}</div>`;
  shot(7, '', `${sh('s08a', 28, 'Too few tickets', () => true, `${txt(650, 150, 'o', 130, '24', `width:222px;text-align:center;color:${TEAL}`, 's08-n1')}${txt(650, 306, 'i7', 34, 'empty seats', 'width:222px;text-align:center', 's08-l1')}`)}${sh('s08b', 502, 'Too many tickets', () => true, `${range(12).map((k) => `<div id="s08-k${k}" class="paper" style="left:${676 + (k % 2) * 14}px;top:${26 + k * 21}px;width:172px;height:62px;border-radius:8px;background-color:#a5ece4;box-shadow:0 3px 6px rgba(0,0,0,.35)">${k === 11 ? txt(16, 12, 'm', 32, 212) + bc(96, 14, 60, 34, 50) : ''}</div>`).join('')}${txt(650, 336, 'i7', 34, '12 too many', 'width:222px;text-align:center', 's08-l2')}`)}`, `
    MOVE('#s08a', { y: -560, rotation: -3 }, { y: 0, rotation: -0.6 }, 0.0, 0.55); ${E}.forEach((i, k) => tl.to('#s08aq' + i, { fill: '#7fe3d9', duration: 0.12 }, 1.55 + k * 0.035)); IN(tl, ['#s08-n1', '#s08-l1'], ${T(52.3)});
    MOVE('#s08b', { y: 560, rotation: 3 }, { y: 0, rotation: 0.5 }, 0.25, 0.55); tl.fromTo('#s08b', { opacity: 0.4 }, { opacity: 1, duration: 0.3, immediateRender: true }, ${T(53.5)});
    for (let k = 0; k < 12; k++) MOVE('#s08-k' + k, { x: 420, rotation: 20 }, { x: 0, rotation: ((k * 37) % 9) - 4 }, ${T(54.7)} + k * 0.13, 0.35); IN(tl, '#s08-l2', ${T(56.7)});`);
}

// ================= S09 the balance, worked out on paper =================
{
  const z = START(8), a = r3(61.35 - z), em = [...pick(200, 10, 57)];
  shot(8, '', `<div id="s09a" class="paper" style="left:28px;top:28px;width:880px;height:446px">${txt(30, 20, 'o', 48, 'The forecast')}${plan('s09q', 28, 96, 24, 7, 10, 1, (i) => !em.includes(i))}${txt(650, 150, 'o', 130, '10', `width:222px;text-align:center;color:${TEAL}`, 's09-e')}${txt(650, 306, 'i7', 34, 'empty seats', 'width:222px;text-align:center')}</div>
    <div id="s09b" class="paper" style="left:28px;top:502px;width:880px;height:446px">${[['Tickets sold', '200', 's09-n0'], ['Expected no-shows', '−10', 's09-n1'], ['Expected to arrive', '190', 's09-n2']].map(([t, n, id], k) => `<div id="s09-r${k}" style="left:40px;top:${24 + k * 136 + (k === 2 ? 8 : 0)}px;width:800px;height:124px">${txt(0, 34, k === 2 ? 'i7' : 'i4', 46, t, k === 2 ? '' : 'color:' + INK)}${txt(480, 6, 'o', 96, n, 'width:320px;text-align:right;' + (k === 2 ? 'color:' + TEAL : ''), id)}</div>`).join('')}<div id="s09-ln" style="left:40px;top:296px;width:800px;height:7px;background:${INK};transform-origin:0 50%"></div></div>`, `
    MOVE('#s09a', { y: -560, rotation: 3 }, { y: 0, rotation: 0.5 }, 0, 0.55); MOVE('#s09b', { y: 560, rotation: -3 }, { y: 0, rotation: -0.5 }, 0.12, 0.55); IN(tl, '#s09-r0', 0.6); IN(tl, '#s09-r1', 1.0); tl.fromTo('#s09-ln', { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: 'power2.inOut' }, 1.35); IN(tl, '#s09-r2', 1.6);
    const M = ${JSON.stringify(em)}; M.forEach((i, k) => { tl.set('#s09q' + i, { fill: '#7fe3d9' }, 0); tl.to('#s09q' + i, { fill: '${INK}', duration: 0.15 }, ${a} + k * 0.21); });
    const n0 = q('#s09-n0'), n2 = q('#s09-n2'), ne = q('#s09-e'); LIVE(${DUR(8)}, (t) => { const n = Math.max(0, Math.min(10, Math.floor((t - ${a}) / 0.21 + 1))); n0.textContent = 200 + n; n2.textContent = 190 + n; ne.textContent = 10 - n; });`);
}

// ================= S10 the count runs past the forecast; the forecast tears =================
{
  const z = START(9), T = (g) => r3(g - z), nums = [197, 198, 199, 200, 201, 202, 203, 204, 205], [cA, cB] = tear(410, 610, 12, false);
  const exp = `<div class="paper" style="inset:0">${txt(0, 104, 'i7', 44, 'Expected', 'width:410px;text-align:center')}${txt(0, 226, 'o', 184, '200', 'width:410px;text-align:center;letter-spacing:-.03em')}</div>`;
  shot(9, '', `<div id="s10-a" style="left:36px;top:52px;width:410px;height:610px;clip-path:${cA}">${exp}</div><div id="s10-b" style="left:36px;top:52px;width:410px;height:610px;clip-path:${cB}">${exp}</div>${pad('s10-', 494, 60, 400, 602, 'Arrived', nums, 200, TEAL)}
    <div id="s10-s" class="paper" style="left:36px;top:716px;width:864px;height:216px">${txt(40, 32, 'i4', 40, 'Seats on the aircraft')}${txt(40, 84, 'o', 88, '200')}${txt(470, 32, 'i4', 40, 'Without a seat', '', 's10-l')}${txt(470, 84, 'o', 88, '0', 'color:' + TEAL, 's10-n')}</div>`, `
    ${pull('s10-', nums.slice(0, -1).map((_, k) => r3(0.45 + k * 0.215)))} const nn = q('#s10-n'); LIVE(${DUR(9)}, (t) => { nn.textContent = Math.max(0, Math.min(5, Math.floor((t - 0.45) / 0.215) - 2)); });
    tl.to('#s10-a', { x: -8, y: -14, rotation: -5, duration: 0.3, ease: 'power3.out' }, ${T(69.95)}); tl.to('#s10-b', { x: 14, y: 26, rotation: 6, duration: 0.3, ease: 'power3.out' }, ${T(69.95)});`);
}

// ================= S11 200 seats, 205 passengers, five people left over =================
const FIVE = [['hero', 'M. Costa', '#cfe0dc'], ['p1', 'I. Mensah', '#d7dbe4'], ['p2', 'R. Novak', '#e3d3bd'], ['vol', 'L. Martin', '#c9dbe2'], ['p4', 'N. Haddad', '#e4dccd']];
{
  const z = START(10), T = (g) => r3(g - z), a = T(74.15), b = T(76.55);
  shot(10, ' .stg .stp { border-width: 6px; border-radius: 12px; padding: 4px 12px; }', `<div id="s11p" class="paper" style="left:28px;top:28px;width:400px;height:920px">${txt(30, 20, 'o', 48, 'Seats')}${txt(220, 14, 'o', 60, '200', 'width:150px;text-align:right')}${plan('s11q', 30, 104, 25, 7.6, 7, 0, () => false).replace('<svg ', '<svg preserveAspectRatio="none" ').replace(/width="([\d.]+)" height="([\d.]+)"/, (_, w, h) => `width="340" height="786" viewBox="0 0 ${w} ${h}"`)}</div>
    <div id="s11c" class="paper" style="left:456px;top:28px;width:452px;height:182px">${txt(28, 18, 'i7', 38, 'Passengers')}${txt(26, 60, 'o', 100, '0', 'color:' + TEAL, 's11-n')}</div>
    ${FIVE.map(([n, nm, bg], k) => `<div id="s11-f${k}" data-layout-allow-overlap class="paper" style="left:456px;top:${232 + k * 145}px;width:452px;height:132px"><div style="left:10px;top:10px;width:112px;height:112px;overflow:hidden;border-radius:6px;background:${bg}">${person('s11h' + k, n, -20, 2, 0.38)}</div>${txt(136, 20, 'i7', 34, nm)}${txt(136, 70, 'i7', 30, 'Confirmed', 'color:' + TEAL)}${stamp('s11-s' + k, 304, 62, -5, 30, 'No seat')}</div>`).join('')}`, `
    MOVE('#s11p', { y: 980, x: 240, rotation: -4 }, { y: 0, rotation: 0 }, 0.05, 0.55); TO('#s11p', { x: 0, rotation: -0.5 }, ${T(73.35)}, 0.5); MOVE('#s11c', { x: 520, rotation: 4 }, { x: 0, rotation: 0.6 }, ${T(73.6)}, 0.45);
    // passengers are ticked off row by row as they board: the plan fills up with ink, and stops at 200
    const nn = q('#s11-n'), R = Array.from({ length: 200 }, (_, i) => q('#s11q' + i)); LIVE(${DUR(10)}, (t) => { const u = cl((t - ${a}) / ${r3(b - a)}), n = Math.round(205 * io(u)); nn.textContent = n; R.forEach((r, i) => r.setAttribute('fill', i < n ? '${INK}' : 'rgba(20,23,28,0)')); });
    for (let k = 0; k < 5; k++) { MOVE('#s11-f' + k, { x: 540, rotation: 9 }, { x: 0, rotation: [-0.8, 0.9, -0.5, 0.8, -0.9][k] }, ${T(76.95)} + k * 0.17, 0.42); BLINK('s11h' + k, ${T(78.6)} + k * 0.23); STAMP('#s11-s' + k, ${T(79.75)} + k * 0.13); EX('s11h' + k, 'w', ${T(79.95)} + k * 0.13); TILT('s11h' + k, k % 2 ? 4 : -4, ${T(79.9)} + k * 0.13, 0.35); }`);
}

// ================= S12 the gate asks for a volunteer; one says yes; the others are denied boarding =================
{
  const z = START(11), T = (g) => r3(g - z), X = [[1, -44], [0, 128], [3, 300], [2, 472], [4, 644]];
  const slip = (id, y, t, s, r) => `<div id="${id}" class="paper" style="left:470px;top:${y}px;width:438px;height:146px"><div class="teal" style="left:0;top:0;width:16px;height:146px;border-radius:12px 0 0 12px"></div>${txt(40, 22, 'i4', 32, s)}${txt(40, 66, 'o', 48, t)}${r ? txt(292, 62, 'm', 42, r, 'color:' + TEAL) : ''}</div>`;
  shot(11, ' #s12-ct { left: -20px; top: 500px; width: 980px; height: 92px; border-radius: 0; background-color: #38485b; }',
    `<div style="left:0;top:0;width:936px;height:520px;overflow:hidden">${person('s12a', 'agent', 34, 4, 0.98, 'nd')}${arm('s12-ph', 'agent_raised', 226, 176, 0.98)}</div>${slip('s12-o', 24, 'Fly later', 'ML 542', '18:40')}${slip('s12-c', 182, 'Compensation', 'In return')}${slip('s12-v', 340, 'Travel voucher', 'In return')}
     <div id="s12-ps" data-layout-allow-overlap style="left:476px;top:120px;width:440px;height:215px"><div style="left:0;top:0;transform:scale(.5);transform-origin:0 0">${pass('s12-p', 0, 0)}</div>${stamp('s12-d', 8, 72, -6, 44, 'Boarding denied')}</div>
     <div id="s12-ct" class="paper">${txt(0, 20, 'i7', 44, 'Gate 12', 'width:460px;text-align:center;color:#F4F1EA')}</div>
     ${[0, 1, 3, 4, 2].map((k) => { const [f, x] = X[k]; const n = FIVE[f][0]; return (f === 3 ? `${arm('s12-vh', 'vol_raised', x + 84, 446, 0.82)}` : '') + person('s12f' + f, n, x, 552, 0.82, 'nu'); }).join('')}`, `
    MOVE('#s12a', { y: 560 }, { y: 0 }, 0.0, 0.5); MOVE('#s12-ct', { y: 520 }, { y: 0 }, 0.0, 0.4); [1, 0, 3, 2, 4].forEach((f, k) => MOVE('#s12f' + f, { y: 480 }, { y: [16, 0, 0, 14, 4][k] }, 0.12 + k * 0.08, 0.5));
    MOVE('#s12-ph', { y: 420, rotation: -18 }, { y: 0, rotation: 0 }, 0.55, 0.45, 'back.out(1.2)'); tl.to('#s12-ph', { rotation: 7, duration: 0.3, ease: 'sine.inOut', yoyo: true, repeat: 5 }, 1.0); TO('#s12-ph', { y: 420 }, 2.9, 0.4, 'power2.in'); TILT('s12a', 4, 0.8); TILT('s12a', -3, 2.0); TALK('s12a', 'nd', 'td', 1.0, 2.7); EX('s12a', 'sd', 2.85); BLINK('s12a', 1.7, 3.9, 6.6, 9.4, 12.8);
    MOVE('#s12-o', { x: 520, rotation: 6 }, { x: 0, rotation: -0.8 }, ${T(83.6)}, 0.45);
    TILT('s12f1', 5, 1.6); TILT('s12f2', -5, 2.1); TILT('s12f4', -4, 1.9); TILT('s12f0', 4, 2.4); BLINK('s12f0', 2.2, 5.2, 10.9); BLINK('s12f1', 1.5, 4.6, 9.9); BLINK('s12f2', 2.8, 5.6, 11.6); BLINK('s12f3', 1.9, 3.9, 6.9); BLINK('s12f4', 2.5, 6.1, 10.4);
    // the volunteer: thinks it over, smiles, raises a hand, and steps forward
    TILT('s12f3', -6, 3.3); TILT('s12f3', 3, 4.7); EX('s12f3', 'su', ${T(86.0)}); tl.to('#s12f2', { x: 40, duration: 0.45, ease: 'power2.inOut' }, ${T(85.85)}); tl.to('#s12f4', { x: 26, duration: 0.45, ease: 'power2.inOut' }, ${T(85.85)}); EX('s12f2', 'nr', ${T(88.3)}); EX('s12f2', 'nu', ${T(90.2)}); MOVE('#s12-vh', { y: 560, rotation: -10 }, { y: 0, rotation: 2 }, ${T(86.0)}, 0.45, 'back.out(1.3)'); tl.to('#s12-vh', { rotation: -2, duration: 0.26, ease: 'sine.inOut', yoyo: true, repeat: 3 }, ${T(86.5)});
    tl.to('#s12f3', { scale: 1.04, y: 14, transformOrigin: '50% 100%', duration: 0.5, ease: 'power2.inOut' }, ${T(86.9)}); tl.to(['#s12f0', '#s12f1', '#s12f2', '#s12f4'], { y: 96, duration: 0.5, ease: 'power2.inOut' }, ${T(86.9)}); TO('#s12-vh', { y: 560 }, ${T(87.7)}, 0.4, 'power2.in');
    MOVE('#s12-c', { x: 520, rotation: -6 }, { x: 0, rotation: 0.8 }, ${T(87.4)}, 0.45); MOVE('#s12-v', { x: 520, rotation: 6 }, { x: 0, rotation: -0.6 }, ${T(88.45)}, 0.45);
    // she leaves with the offer; four are still here
    ['#s12-o', '#s12-c', '#s12-v'].forEach((s, k) => TO(s, { x: 560, rotation: 8 }, ${T(90.5)} + k * 0.06, 0.45, 'power2.in')); TO('#s12f3', { y: 620 }, ${T(90.6)}, 0.5, 'power2.in');
    tl.to('#s12f1', { x: 44, y: 10, duration: 0.6, ease: 'power2.inOut' }, ${T(91.1)}); tl.to('#s12f0', { x: 88, y: 0, duration: 0.6, ease: 'power2.inOut' }, ${T(91.1)}); tl.to('#s12f2', { x: -36, y: 8, duration: 0.6, ease: 'power2.inOut' }, ${T(91.1)}); tl.to('#s12f4', { x: 6, y: 0, duration: 0.6, ease: 'power2.inOut' }, ${T(91.1)});
    EX('s12a', 'nd', ${T(90.9)}); EX('s12a', 'wd', ${T(92.3)}); TILT('s12a', 4, ${T(92.3)}); MOVE('#s12-ps', { x: 560, rotation: 8 }, { x: 0, rotation: 2 }, ${T(92.9)}, 0.5);
    STAMP('#s12-d', ${T(94.42)}, '#s12-p'); [0, 1, 2, 4].forEach((f, k) => { EX('s12f' + f, 'wu', ${T(94.55)} + k * 0.07); TILT('s12f' + f, [-5, 4, -4, 5][k], ${T(94.55)} + k * 0.07, 0.35); });`);
}

// ================= S13 the same ticket, one of 210: a prediction =================
{
  const z = START(12), T = (g) => r3(g - z), NX = 14, NY = 15, HI = 7 * NX + 6, off = new Set([...pick(210, 12, 77)].filter((i) => i !== HI).slice(0, 10)), CX = 60, CY = 48;
  shot(12, ` #s13-pw { transform-origin: 0 100%; } #s13-ft { left: 28px; top: 758px; width: 880px; height: 190px; border-color: #38E1D3; }`,
    `${person('s13h', 'hero', 148, 150, 1.6, 'sd')}${arm('s13-hb', 'hero_hold', 284, 547, 1.6)}<div id="s13-pw" style="left:38px;top:322px;width:860px;height:430px">${pass('s13-p', 0, 0, `<svg style="left:346px;top:126px" width="290" height="140" viewBox="0 0 290 190" preserveAspectRatio="none"><path id="s13-c" d="M40 104C30 40 90 16 150 18C226 20 276 48 268 98C260 154 180 172 112 164C50 156 14 126 44 66" stroke="${TEAL}" stroke-width="10" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></svg>`)}</div>${arm('s13-hf', 'hero_holdt', 284, 547, 1.6)}
     <div id="s13-g" class="paper" style="left:28px;top:28px;width:880px;height:702px"><svg style="left:20px;top:0" width="840" height="702">${range(210).map((i) => { const x = (i % NX) * CX + 5, y = Math.floor(i / NX) * (CY - 3.4) + 18, o = off.has(i); return `<g class="tk13"><rect x="${x}" y="${y}" width="50" height="33" rx="5" fill="${i === HI ? '#38E1D3' : o ? 'none' : '#fffdf7'}" stroke="${o ? '#a49d8d' : INK}" stroke-width="2.500" ${o ? 'stroke-dasharray="6 5"' : ''}/>${o ? '' : `<path d="M${x + 7} ${y + 11}h20M${x + 7} ${y + 21}h13" stroke="${INK}" stroke-width="3.500"/><path d="M${x + 35} ${y + 7}v19M${x + 40} ${y + 7}v19M${x + 44} ${y + 7}v19" stroke="${INK}" stroke-width="2.500"/>`}</g>`; }).join('')}</svg></div>${H.lockAround('s13-lk', 28 + 20 + (HI % NX) * CX + 5, 28 + Math.floor(HI / NX) * (CY - 3.4) + 18, 50, 33, 24)}
     <div id="s13-ft" class="paper">${txt(40, 30, 'i4', 38, '210 tickets sold')}${txt(40, 88, 'o', 58, 'Expected to show up')}${txt(614, 30, 'o', 122, '200', 'color:' + TEAL)}</div>`, `
    const HERO = ['#s13h', '#s13-hb', '#s13-hf']; tl.fromTo('#s13-pw', { rotation: -3 }, { rotation: 0, duration: 1.5, ease: 'sine.inOut' }, 0);
    tl.to('#s13-pw', { y: 155, x: 132, scale: 0.62, rotation: -3, duration: 0.8, ease: 'power3.inOut' }, 1.1); MOVE(HERO, { x: -900 }, { x: 0 }, 1.4, 0.65); BLINK('s13h', 2.4, 4.6); TILT('s13h', 4, 2.2, 0.7); EX('s13h', 's', 3.1); TILT('s13h', -3, 4.2, 0.7);
    tl.to('#s13-c', { strokeDashoffset: 0, duration: 0.45, ease: 'power1.inOut' }, ${T(100.75)});
    // the pass becomes one small ticket on a sheet of 210
    TO(HERO, { y: 1000 }, ${T(101.35)}, 0.36, 'power2.in'); tl.to('#s13-pw', { x: 354, y: -350, scale: 0.058, rotation: 0, duration: 0.7, ease: 'power3.inOut' }, ${T(101.5)}); tl.set('#s13-pw', { opacity: 0 }, ${T(102.2)});
    MOVE('#s13-g', { y: 1010, rotation: 2 }, { y: 0, rotation: 0 }, ${T(101.55)}, 0.6); MOVE('#s13-ft', { y: 260 }, { y: 0 }, ${T(102.45)}, 0.45);
    tl.fromTo('#s13-lk', { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power3.out' }, ${T(102.3)});`);
}

const res = H.writeEpisode({
  root: ROOT, total: r3(MAIN_FRAMES / H.FPS), words,
  shots: NAMES.map((name, i) => ({ name, start: START(i), dur: DUR(i), html: S[i] })),
  series: 'Businesses Uncovered', episode: 'Episode 01', title: 'The strange truth about your flight ticket', emphasis: 'strange',
});
// The title sits in the upper half so the boarding pass shows below it from frame 0.
const fs = require('fs'), idx = path.join(ROOT, 'index.html');
fs.writeFileSync(idx, fs.readFileSync(idx, 'utf8').replace(/style="z-index: 15"/, 'style="z-index: 15; margin-top: -236px; margin-left: 44px"'));
// the title's light sweep shows as a grey box on this episode's mat, so it is off here
const tl0 = path.join(ROOT, 'compositions/title-lockup.html'); fs.writeFileSync(tl0, fs.readFileSync(tl0, 'utf8').replace('#tl-sweep { position', '#tl-sweep { display: none; position').replace('{ scale: 1.04,', '{ scale: 1.012,'));
console.log('wrote', NAMES.length, 'shots +', res.phrases, 'caption phrases');
