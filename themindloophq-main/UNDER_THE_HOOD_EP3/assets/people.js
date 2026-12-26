// Illustrated people (side view) for the soft illustration look. Everything is a function of the numbers passed in, so renders repeat exactly.
// Passenger: 630 px tall, floor at y 880, facing right. Agent: waist up behind a desk, facing left.
(function () {
const G = { // shared drawing, 936 x 976, floor at y 880
  head: 'M280 368C282 348 264 326 264 298C264 266 286 248 312 250C338 252 350 270 348 288C349 296 358 304 358 309C358 313 350 313 349 316C351 320 350 323 346 325C349 329 347 333 345 335C345 345 334 348 322 345L324 368Z',
  hair: 'M270 332C250 300 254 258 284 243C310 230 350 238 354 270C342 280 330 276 320 284C318 296 314 302 308 302C304 290 292 292 294 306C296 316 300 318 300 324C290 336 280 338 270 332Z',
  torso: 'M280 360C250 366 234 390 231 432C228 490 232 550 230 606C262 616 326 616 356 604C352 550 360 480 352 424C348 386 340 368 324 362C312 372 292 372 280 360Z',
  legB: 'M238 598C240 660 236 700 226 752C220 790 214 826 210 856H250C260 820 274 782 282 744C290 700 304 650 308 604Z',
  legF: 'M282 604C288 660 298 700 300 748C302 790 304 824 306 856H346C350 820 352 784 350 744C350 700 358 650 354 600Z',
  shoeB: 'M208 852H250C262 862 282 864 286 880H206Z', shoeF: 'M304 852H347C358 862 380 864 384 880H302Z',
  arm: 'M268 398C268 376 312 378 314 400C318 440 326 470 336 494C356 514 382 530 404 546L386 576C356 566 324 548 300 524C282 490 270 440 268 398Z',
  hand: 'M386 574L403 544C416 544 432 550 436 560C438 572 428 582 414 582C404 582 392 580 386 574Z',
  pack: 'M240 392C204 384 186 404 184 440C180 490 180 530 186 556C200 570 226 568 236 562Z', strap: 'M284 366C262 384 256 440 262 500L276 498C272 440 280 396 298 372Z',
  caseH: 'M392 662V562H446V662', caseB: 'M376 652H462Q480 652 480 670V848Q480 866 462 866H376Q358 866 358 848V670Q358 652 376 652Z',
  ahead: 'M722 380C720 358 738 338 738 310C738 278 718 262 692 264C668 266 656 284 658 302C657 310 648 317 648 322C648 326 656 326 657 329C655 332 656 335 660 337C657 341 659 345 661 347C661 356 672 359 684 356L682 380Z',
  ahair: 'M736 338C754 306 750 270 724 256C698 244 660 250 654 284C672 286 690 288 700 300C704 312 708 318 716 316C724 306 728 318 720 328C724 338 730 340 736 338Z', bun: 'M736 262C736 236 780 236 780 264C780 290 744 292 736 262Z',
  atorso: 'M724 374C756 380 774 402 778 444C782 500 780 560 784 620H640C644 560 636 496 646 440C650 400 662 382 682 376C694 386 712 386 724 374Z',
  aarm: 'M738 412C736 388 694 390 692 414C690 452 684 478 674 498C652 506 622 508 600 508L598 542C632 548 668 546 700 534C722 504 738 456 738 412Z',
  ahand: 'M602 507L600 543C586 548 570 542 564 534C558 524 564 510 576 506C586 502 596 504 602 507Z', scarf: 'M684 366C698 380 714 378 724 366L728 382C712 396 692 396 680 384Z M694 388L682 428L704 420L708 390Z',
};
const NS = 'http://www.w3.org/2000/svg', mk = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const f2 = (x) => x.toFixed(2), sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
// a limb piece that narrows from radius a to radius b
const cap = (p, q, a, b) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return `M${f2(p[0] + nx * a)} ${f2(p[1] + ny * a)}A${a} ${a} 0 0 1 ${f2(p[0] - nx * a)} ${f2(p[1] - ny * a)}L${f2(q[0] - nx * b)} ${f2(q[1] - ny * b)}A${b} ${b} 0 0 1 ${f2(q[0] + nx * b)} ${f2(q[1] + ny * b)}Z`; };
// middle joint of a two-piece limb from p to q (lengths a, b); side = which way it bends
const joint = (p, q, a, b, side) => { let dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), m = a + b - 0.6; const c = Math.min(l, m), k = (a * a - b * b + c * c) / (2 * c), h = Math.sqrt(Math.max(0, a * a - k * k)); dx /= l; dy /= l; return [[p[0] + dx * k - dy * h * side, p[1] + dy * k + dx * h * side], [p[0] + dx * c, p[1] + dy * c]]; };
let N = 0;
// one drawn piece: flat colour, a warm edge on the window side, a soft shade on the far side
function piece(parent, d, fill, o = {}) {
  const id = 'pc' + (N++), g = mk('g', {}, parent), defs = mk('defs', {}, g), path = mk('path', { id, d }, defs), U = (p, a) => mk('use', { href: '#' + id, ...a }, p); U(mk('clipPath', { id: id + 'c' }, defs), {});
  const L = o.lit ?? 5, sh = o.shade ?? 17; U(g, { fill: o.light || '#ffe0ae' }); const c = mk('g', { 'clip-path': `url(#${id}c)` }, g);
  U(c, { fill, transform: `translate(${L} 1)` }); U(c, { fill: '#1a1430', opacity: 0.3, transform: `translate(${L} 1)` }); const c2 = mk('g', { transform: `translate(${L} 1)` }, c), c3 = mk('g', { 'clip-path': `url(#${id}c)` }, c2); U(c3, { fill, transform: `translate(${-sh} 0)` });
  g.set = (nd) => path.setAttribute('d', nd); return g;
}
const face = (p, m) => { const g = mk('g', { transform: m ? 'translate(1006 14) scale(-1 1)' : '' }, p), op = mk('g', {}, g); mk('ellipse', { cx: 339, cy: 296, rx: 3.6, ry: 5.4, fill: '#21131a' }, op); mk('path', { d: 'M332 290q6-5 13-1', stroke: '#21131a', 'stroke-width': 3.4, fill: 'none', 'stroke-linecap': 'round' }, op);
  const sh = mk('path', { d: 'M332 296q6 4 12 0', stroke: '#21131a', 'stroke-width': 3.6, fill: 'none', 'stroke-linecap': 'round', opacity: 0 }, g); mk('path', { d: 'M328 279q8-6 16-2', stroke: '#21131a', 'stroke-width': 4.4, fill: 'none', 'stroke-linecap': 'round' }, g); mk('path', { d: 'M329 325q8 7 17-1', stroke: '#6d2a26', 'stroke-width': 3.6, fill: 'none', 'stroke-linecap': 'round' }, g); mk('ellipse', { cx: 322, cy: 316, rx: 9, ry: 6, fill: '#e0553d', opacity: 0.2 }, g);
  return (b) => { op.setAttribute('opacity', b ? 0 : 1); sh.setAttribute('opacity', b ? 1 : 0); }; };
const SHOE = 'M-21 -6H20C31 6 53 7 58 24H-24Z', HAND = 'M-6 -15C8 -18 24 -14 30 -4C33 6 25 16 12 17C4 17 -4 16 -8 13Z';
const HIP = [296, 604], TH = 131, SN = 122, STEP = 160, A = 96;
// o: skin, hair, top, sleeve, pack (false = none), work (jacket with bright bands and a cap)
function passenger(root, o = {}) {
  const g = mk('g', {}, root), sha = mk('ellipse', { cx: 296, cy: 884, rx: 120, ry: 12, fill: '#120c24', opacity: 0.34 }, g), skin = o.skin || '#c98a63', back = mk('g', {}, g), armF = piece(back, '', o.sleeve2 || '#bfae90'), handF = piece(back, HAND, o.skin2 || '#a56d4b'), pack = piece(back, G.pack, '#1f9c92');
  const legs = [['#26364a', '#d9d2c4'], ['#34485f', '#fff8ea']].map(([c, s]) => { const w = mk('g', {}, g), sh = mk('g', {}, w), shoe = piece(sh, SHOE, s, { lit: 3, shade: 8 }), leg = piece(w, '', c); return { sh, leg }; });
  const body = mk('g', {}, g); const head = mk('g', {}, body); piece(head, G.head, skin); piece(body, G.torso, o.top || '#f1e5cb'); if (o.work) mk('path', { d: 'M232 478Q292 494 354 476V500Q292 518 231 502Z M232 540Q292 556 354 538V562Q292 580 231 564Z', fill: '#fff3cf' }, body); if (o.pack === false) pack.setAttribute('display', 'none'); else piece(body, G.strap, '#1f9c92', { shade: 5, lit: 3 }); piece(head, G.hair, o.hair || '#2a1b17', { lit: 3 }); const hd2 = mk('g', {}, body); hd2.appendChild(head.lastChild); const blink = face(hd2, 0); if (o.work) piece(hd2, 'M255 290C250 250 280 232 312 234C344 236 358 256 357 276L388 284Q390 291 382 292L330 285C300 282 276 286 255 290Z', '#24405e', { lit: 3 });
  const mid = mk('g', {}, g), front = mk('g', {}, g), handN = mk('g', {}, front); piece(handN, HAND, skin, { lit: 3, shade: 8 }); const armN = piece(front, '', o.sleeve || '#e9dbbd');
  const hf = mk('g', {}, back); hf.appendChild(handF); back.insertBefore(hf, armF);
  const arm = (P, H, hand, S, T, a = 104, b = 100) => { const [E, W] = joint(S, T, a, b, 1), an = Math.atan2(W[1] - E[1], W[0] - E[0]) * 57.2958; P.set(cap(S, E, 25, 20) + cap(E, W, 20, 15)); hand.setAttribute('transform', `translate(${f2(W[0])} ${f2(W[1])}) rotate(${f2(an)})`); };
  // the plan of footfalls for a walk that ends with the body at D: every foot is put down once and stays exactly there
  const plan = (D) => { const F = [[], []]; F[0].push({ x: D - 38, on: D - 5, off: 1e9 }); F[1].push({ x: D + 26, on: D + 26 - A, off: 1e9 }); for (let j = 1; j < 40; j++) { const x = D + 26 - j * STEP; F[j % 2 ? 0 : 1].unshift({ x, on: x - A, off: x + A }); } return F; };
  const foot = (F, d) => { let k = F.length - 1; while (k > 0 && d < F[k].on) k--; const c = F[k], n = F[k + 1]; const pose = (x, th) => { const r = th * 0.01745, pv = th > 0 ? [38, 24] : [-22, 24]; return [x + pv[0] - (pv[0] * Math.cos(r) - pv[1] * Math.sin(r)), 24 - (pv[0] * Math.sin(r) + pv[1] * Math.cos(r)), th]; };
    const last = !n, w = last ? 0 : 1, TO = 34, HS = k === F.length - 1 ? -6 : -15; const st = (d - c.on) / ((last ? c.on + 2 * A : c.off) - c.on);
    if (last || d <= c.off) return pose(c.x, st < 0.16 ? HS * (1 - sm(st / 0.16)) : st > 0.62 && !last ? TO * sm((st - 0.62) / 0.38) : 0);
    const u = (d - c.off) / (n.on - c.off), q = pose(c.x, TO), e = pose(n.x, k + 1 === F.length - 1 ? -6 : -15), v = sm(u) * 0.75 + u * 0.25; return [q[0] + (e[0] - q[0]) * v, q[1] + (e[1] - q[1]) * sm(u) - 24 * Math.sin(Math.PI * u) * (1 - 0.3 * u), TO + (e[2] - TO) * sm(u * 1.15)]; };
  let F = plan(0);
  return { g, mid, blink, setEnd: (D) => { F = plan(D); },
    // d = how far the body has moved, go = 0 standing .. 1 walking, hand = [x, y] for the near hand (null: it swings)
    pose: (d, go, o = {}) => {
      const ph = 2 * Math.PI * (d - F[1][F[1].length - 1].on) / STEP, dy = 1 + go * (8 + 9 * Math.cos(ph)), hx = HIP[0], hy = HIP[1] + dy, lean = go * 1.6 + (o.lean || 0);
      g.setAttribute('transform', `translate(${f2(d)} 0)`); const bt = `translate(0 ${f2(dy)}) rotate(${f2(lean)} 296 600)`; body.setAttribute('transform', bt); hd2.setAttribute('transform', `rotate(${f2((o.head || 0) - lean * 0.6)} 300 350)`); head.setAttribute('transform', hd2.getAttribute('transform')); pack.setAttribute('transform', bt);
      [0, 1].forEach((i) => { const a = foot(F[i], d), an = [HIP[0] + a[0] - d, 856 + a[1]], H = [hx + (i ? 6 : -10), hy], [K, W] = joint(H, an, TH, SN, -1); legs[i].leg.set(cap(H, K, 34, 25) + cap(K, W, 25, 18)); legs[i].sh.setAttribute('transform', `translate(${f2(W[0])} ${f2(W[1])}) rotate(${f2(a[2])})`); });
      const S = [292 + lean * 3.4, 402 + dy], sw = Math.cos(ph / 2) * go, R = (an, b) => { const p = 1.5708 - an, e = [S[0] + 104 * Math.cos(p), S[1] + 104 * Math.sin(p)], q = p - b; return [e[0] + 99 * Math.cos(q), e[1] + 99 * Math.sin(q)]; };
      const fr = R(-0.3 * sw + 0.05, 0.2 + 0.08 * go * (1 - sw)), nr = R(0.3 * sw + 0.05, 0.2 + 0.08 * go * (1 + sw)); arm(armF, 0, hf, S, fr); const h = o.hand, k = o.hold ?? (h ? 1 : 0); arm(armN, 0, handN, S, h ? [nr[0] + (h[0] - nr[0]) * k, nr[1] + (h[1] - nr[1]) * k] : nr);
    } };
}
function agent(root, over) {
  const g = mk('g', {}, root), sk = '#8a573b'; const hd = mk('g', {}, g); piece(hd, G.bun, '#1b1312', { lit: 3 }); piece(hd, G.ahead, sk); piece(g, G.atorso, '#274a6b'); piece(g, G.scarf, '#38c9bd', { lit: 3, shade: 5 }); const h2 = mk('g', {}, g); piece(h2, G.ahair, '#1b1312', { lit: 3 }); const blink = face(h2, 1);
  const f = mk('g', {}, over || root), hn = mk('g', {}, f); piece(hn, HAND, sk, { lit: 3, shade: 8 }); const armP = piece(f, '', '#315a80');
  return { g, f, blink, pose: (lean, T, head = 0) => { const r = -lean * 0.01745, S0 = [713 - 720, 410 - 640], S = [720 + S0[0] * Math.cos(r) - S0[1] * Math.sin(r), 640 + S0[0] * Math.sin(r) + S0[1] * Math.cos(r)]; g.setAttribute('transform', `rotate(${f2(-lean)} 720 640)`); [hd, h2].forEach((e) => e.setAttribute('transform', `rotate(${f2(head)} 700 362)`)); const [E, W] = joint(S, T, 112, 108, -1); armP.set(cap(S, E, 25, 20) + cap(E, W, 20, 15)); hn.setAttribute('transform', `translate(${f2(W[0])} ${f2(W[1])}) rotate(${f2(Math.atan2(W[1] - E[1], W[0] - E[0]) * 57.2958)}) scale(1 -1)`); return W; } };
}
// head and shoulders in a circle of radius rad at (x, y)
function portrait(root, x, y, rad, o) {
  const g = mk('g', { transform: 'translate(' + x + ' ' + y + ')' }, root), id = 'pt' + (N++); mk('circle', { r: rad }, mk('clipPath', { id }, g)); mk('circle', { r: rad, fill: o.bg || '#f0a988' }, g); const c = mk('g', { 'clip-path': 'url(#' + id + ')' }, g), k = rad / (o.w ? 112 : 92), w = mk('g', { transform: 'scale(' + k + ') translate(' + (o.w ? -696 : -300) + ' ' + (o.w ? -322 : -308) + ')' }, c);
  if (o.w) { piece(w, G.bun, o.hair, { lit: 3 }); piece(w, G.ahead, o.skin); piece(w, G.atorso, o.top); if (o.scarf) piece(w, G.scarf, o.scarf, { lit: 3, shade: 5 }); piece(w, G.ahair, o.hair, { lit: 3 }); face(w, 1); } else { piece(w, G.head, o.skin); piece(w, G.torso, o.top); piece(w, G.hair, o.hair, { lit: 3 }); face(w, 0); }
  mk('circle', { r: rad, fill: 'none', stroke: '#fff3e2', 'stroke-width': 5 }, g); return g;
}
window.PEOPLE = { passenger, agent, portrait, mk, sm };
})();
