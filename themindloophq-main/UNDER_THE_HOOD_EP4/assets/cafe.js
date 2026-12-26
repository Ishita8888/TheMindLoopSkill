// UNDER THE HOOD Ep 04: 3D kit (Three.js). One shared renderer draws every shot into that shot's own 2D canvas.
// Everything is a pure function of the shot's time. 1 unit = 1 QR module; the code's centre is the origin. QR = assets/qr-data.js (build/qr.cjs).
(function () {
  const T = THREE, SS = 1.5, N = QR.N, V = (x, y, z) => new T.Vector3(x, y, z);
  const hash = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), k = (t, a, b) => cl((t - a) / (b - a));
  const io = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2), e = (t, a, b) => io(k(t, a, b)), out = (t, a, b) => 1 - Math.pow(1 - k(t, a, b), 3);
  const mix = (a, b, p) => a + (b - a) * p, X = (x) => x - N / 2, Y = (y) => N / 2 - y;
  const back = (p) => { const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  let R, ENV;
  function renderer() {
    if (R) return R;
    R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.3; R.setClearColor(0, 0); R.localClippingEnabled = true;
    const s = new T.Scene(); s.background = new T.Color(0x15171c);
    const strip = (x, y, z, w, h, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    strip(0, 8, 2, 9, 3, 0xffffff, 5); strip(-8, 4, 5, 3, 6, 0xffe2bd, 4); strip(8, 3, -4, 3, 7, 0xbfd6ff, 3); strip(0, 2, 9, 8, 3, 0xffffff, 1.3);
    ENV = new T.PMREMGenerator(R).fromScene(s, 0.04).texture; return R;
  }
  const drawn = [];
  function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const go = (a) => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h, a); t.needsUpdate = true; }; go(); drawn.push(() => go()); t.redraw = go; return t; }
  if (document.fonts) { const ready = Promise.all(['700 40px "JetBrains Mono"', '700 40px "Outfit"', '700 40px "Inter"'].map((f) => document.fonts.load(f).catch(() => 0))).then(() => drawn.forEach((g) => g())); window.__hf = window.__hf || {}; (window.__hf.buildReady = window.__hf.buildReady || {}).cafeFonts = ready; }
  const mat = (color, rough = 0.6, metal = 0, o = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, envMapIntensity: 0.7, ...o });
  const mesh = (g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; return o; };
  const rbox = (w, h, d, r) => new T.RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01));

  // ---------- the printed card: x -4..37, y -11..37 in module units ----------
  const CX0 = -4, CX1 = 37, CY0 = -11, CY1 = 37, CW = CX1 - CX0, CH = CY1 - CY0;
  const modules = (g, s, ok) => { g.fillStyle = '#0A0C10'; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (QR.mod[y][x] && (!ok || ok(x, y))) g.fillRect(x * s - .3, y * s - .3, s + .6, s + .6); };
  const cup = (g, x, y, s, c) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = g.fillStyle = c; g.lineWidth = .14; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.62, -.12); g.lineTo(.42, -.12); g.quadraticCurveTo(.42, .62, -.1, .62); g.quadraticCurveTo(-.62, .62, -.62, -.12); g.fill(); g.beginPath(); g.arc(.45, .14, .2, -1.3, 1.6); g.stroke(); for (const d of [-.36, -.1, .16]) { g.beginPath(); g.moveTo(d, -.3); g.quadraticCurveTo(d + .16, -.44, d, -.56); g.quadraticCurveTo(d - .14, -.68, d, -.8); g.stroke(); } g.restore(); };
  let CT, ST; const cardTex = () => CT || (CT = tex(CW * 40, CH * 40, (g, w, h) => { g.fillStyle = '#F4F1EA'; g.fillRect(0, 0, w, h); g.fillStyle = '#0A0C10'; g.font = '700 176px Outfit'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Scan me', w / 2, 190); g.save(); g.translate(160, 440); modules(g, 40); g.restore(); }));
  const stkTex = () => ST || (ST = tex(512, 512, (g) => { g.fillStyle = '#8A5637'; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill(); g.strokeStyle = '#F4F1EA'; g.lineWidth = 9; g.beginPath(); g.arc(256, 256, 226, 0, 7); g.stroke(); cup(g, 270, 285, 175, '#F4F1EA'); }));
  const shape = (pts) => { const s = new T.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); s.closePath(); return s; };
  const uvd = (g) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + N / 2 - CX0) / CW, 1 - (N / 2 - p.getY(i) - CY0) / CH); return g; };
  const TR = QR.TEAR, tear = (d) => [[CX1, TR[0][1] + d], ...TR.slice(1, -1).map(([x, y], i) => [x + d * (.6 + hash(i, 4)), y + d * (.6 + hash(i, 9))]), [TR[TR.length - 1][0] + d, CY1]];
  function card(top = CY0) {
    const g = new T.Group(), paper = mat(0xf4f1ea, 0.85), front = new T.MeshStandardMaterial({ map: cardTex(), roughness: 0.8, envMapIntensity: 0.6 });
    const add = (pts, back) => { const q = new T.Group(); q.add(mesh(uvd(new T.ShapeGeometry(shape(pts))), front, 0, 0, 0.42)); q.add(mesh(new T.ExtrudeGeometry(shape(back), { depth: 0.4, bevelEnabled: false }), paper)); g.add(q); return q; };
    g.main = add([[CX0, top], [CX1, top], ...tear(0), [CX0, CY1]], [[CX0, top], [CX1, top], ...tear(0.45), [CX0, CY1]]);
    g.corner = add([...tear(0), [CX1, CY1]], [...tear(0), [CX1, CY1]]);
    const st = new T.Group(), s = QR.STK; st.add(mesh(new T.CylinderGeometry(s.r, s.r, 0.25, 64).rotateX(Math.PI / 2), mat(0x6f4229, 0.7))); st.add(mesh(new T.CircleGeometry(s.r, 64), new T.MeshStandardMaterial({ map: stkTex(), roughness: 0.6 }), 0, 0, 0.13)); st.position.set(X(s.x), Y(s.y), 0.6); st.rotation.z = -0.12; g.add(st); g.stk = st; g.front = front; g.paper = paper;
    // tear p 0..1: the corner rips, lifts and falls away; stick p 0..1: the sticker lands
    g.damage = (t, tearAt, stickAt) => { const a = t - tearAt, r = out(t, tearAt, tearAt + .35), f = Math.max(0, a - .22); g.corner.visible = f < 1.3; g.corner.position.set(r * 2.2 + f * 13, -r * 1.6 + f * 3 - 58 * f * f, r * 4 + f * 9); g.corner.rotation.set(f * 1.5, f * 1.1, -r * .1 - f * .9);
      const p = k(t, stickAt - .28, stickAt); st.visible = p > 0; st.position.z = 0.6 + (1 - p * p) * 26; st.scale.setScalar(t < stickAt ? 1.25 - p * .25 : 1 + .05 * Math.sin(k(t, stickAt, stickAt + .3) * Math.PI)); };
    return g;
  }
  // ---------- the phone; draw(state) repaints its screen: { scan 0..1, lock 0..1, res 0..1 } ----------
  function phone() {
    const g = new T.Group(), W = 570, H = 1200; g.add(mesh(rbox(31, 64, 3, 1.45), mat(0x1c212b, 0.35, 0.7))); g.add(mesh(rbox(31.5, 60, 2.2, 1.1), mat(0x3b4454, 0.3, 0.8)));
    let S = { scan: 0, lock: 0, res: 0 };
    const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
    const tx = tex(W, H, (c) => {
      c.save(); rr(c, 0, 0, W, H, 62); c.clip(); const b = c.createLinearGradient(0, 0, 0, H); b.addColorStop(0, '#2b211b'); b.addColorStop(1, '#1a1512'); c.fillStyle = b; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(255,205,150,${.05 + .06 * hash(i, 3)})`; c.beginPath(); c.arc(hash(i, 1) * W, hash(i, 2) * 230, 26 + 34 * hash(i, 5), 0, 7); c.fill(); }
      const s = 11.4, x0 = (W - N * s) / 2, y0 = 330; c.fillStyle = '#3a2417'; c.fillRect(x0 - 6.5 * s, y0 - 13 * s, 46 * s, 54 * s); c.save(); c.translate(x0, y0);
      const P = [[CX0, CY0], [CX1, CY0], ...tear(0), [CX0, CY1]]; c.beginPath(); P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * s, y * s)); c.closePath(); c.fillStyle = '#F4F1EA'; c.fill(); c.clip(); modules(c, s); c.fillStyle = '#0A0C10'; c.font = '700 50px Outfit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Scan me', N * s / 2, -6.3 * s); c.restore();
      c.save(); c.translate(x0 + QR.STK.x * s, y0 + QR.STK.y * s); c.beginPath(); c.arc(0, 0, QR.STK.r * s, 0, 7); c.fillStyle = '#8A5637'; c.fill(); cup(c, 2, 5, 32, '#F4F1EA'); c.restore();
      if (S.scan > 0 && S.scan < 1) { const y = y0 - 20 + S.scan * (N * s + 40), q = c.createLinearGradient(0, y - 90, 0, y); q.addColorStop(0, 'rgba(56,225,211,0)'); q.addColorStop(1, 'rgba(56,225,211,.42)'); c.fillStyle = q; c.fillRect(x0 - 20, y - 90, N * s + 40, 90); c.fillStyle = '#38E1D3'; c.fillRect(x0 - 20, y - 3, N * s + 40, 6); }
      if (S.lock > 0) { const m = 30 + (1 - S.lock) * 40, a = x0 - m, z = x0 + N * s + m, u = y0 - m, v = y0 + N * s + m, L = 62; c.globalAlpha = S.lock; c.strokeStyle = '#FFB23E'; c.lineWidth = 10; for (const [p, q, i, j] of [[a, u, 1, 1], [z, u, -1, 1], [a, v, 1, -1], [z, v, -1, -1]]) { c.beginPath(); c.moveTo(p + i * L, q); c.lineTo(p, q); c.lineTo(p, q + j * L); c.stroke(); } c.globalAlpha = 1; }
      if (S.res > 0) { const o = 1 - S.res, y = 806 + o * 420; c.fillStyle = '#F4F1EA'; rr(c, 26, y, W - 52, 366, 48); c.fill(); c.fillStyle = '#12A79B'; c.beginPath(); c.arc(100, y + 76, 34, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(84, y + 77); c.lineTo(96, y + 90); c.lineTo(117, y + 63); c.stroke(); c.fillStyle = '#4A5262'; c.font = '700 46px Inter'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Scanned', 154, y + 78); c.fillStyle = '#0A0C10'; c.font = '700 78px Outfit'; c.fillText('Coffee is on', 64, y + 182); c.fillText('us today.', 64, y + 272); }
      c.fillStyle = '#05070a'; rr(c, W / 2 - 80, 24, 160, 44, 22); c.fill(); c.restore();
    });
    const sc = mesh(new T.PlaneGeometry(28.9, 60.8), new T.MeshBasicMaterial({ map: tx, toneMapped: false, transparent: true }), 0, 0, 1.52, false); g.add(sc);
    let key = ''; g.draw = (s) => { S = s; const q = [s.scan, s.lock, s.res].map((v) => v.toFixed(4)).join(); if (q !== key) { key = q; tx.redraw(); } }; return g;
  }
  // ---------- the cafe table: board, card, cup, soft lights behind ----------
  function cafe(w) {
    const S = w.scene, lights = [], grain = tex(1024, 1024, (g) => { g.fillStyle = '#6b452c'; g.fillRect(0, 0, 1024, 1024); for (let p = 0; p < 6; p++) { g.fillStyle = `rgba(${p % 2 ? '20,10,4' : '170,115,75'},${.05 + .1 * hash(p, 1)})`; g.fillRect(0, p * 171, 1024, 171); for (let i = 0; i < 70; i++) { const y = p * 171 + hash(i, p) * 171; g.strokeStyle = `rgba(${hash(i, p + 9) > .5 ? '30,15,6' : '190,135,92'},${.05 + .13 * hash(i, p + 3)})`; g.lineWidth = 1 + 2 * hash(i, p + 5); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x / 170 + i + p) * 4 * hash(i, 2)); g.stroke(); } g.fillStyle = 'rgba(10,5,2,.55)'; g.fillRect(0, p * 171, 1024, 3); } });
    grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.repeat.set(2, 2);
    const table = mesh(new T.PlaneGeometry(420, 260), new T.MeshStandardMaterial({ map: grain, roughness: 0.42, envMapIntensity: 0.5 }), 0, -26, -40); table.rotation.x = -Math.PI / 2; S.add(table);
    const wall = mesh(new T.PlaneGeometry(700, 320), mat(0x231a17, 0.95), 0, 60, -190, false); S.add(wall);
    const disc = tex(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 60, 128, 128, 126); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(.88, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
    for (let i = 0; i < 34; i++) { const r = 8 + 11 * hash(i, 5), m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: disc, color: [0xffb26b, 0xffd9a8, 0xd98a55, 0x7fa8a4][Math.floor(hash(i, 8) * 4)], transparent: true, opacity: .1 + .22 * hash(i, 6), depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.position.set((hash(i, 1) - .5) * 270, 2 + 95 * hash(i, 2), -150 - 25 * hash(i, 3)); m.userData.o = m.material.opacity; lights.push(m); S.add(m); }
    S.add(new T.HemisphereLight(0xffe9d2, 0x2a1d14, 0.75)); const key = new T.DirectionalLight(0xfff1de, 2.3); key.position.set(-55, 80, 75); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -80, right: 80, top: 70, bottom: -60, near: 10, far: 260 }); key.shadow.bias = -0.0006; key.shadow.radius = 5; S.add(key);
    const stand = new T.Group(), wd = mat(0x2c1a11, 0.55); stand.add(mesh(rbox(47, 53, 2, .8), wd, 0, 3.5, -1.3)); stand.add(mesh(rbox(47, 2.2, 5, .6), wd, 0, -22, 0.6)); const cd = card(); stand.add(cd); const pin = mesh(rbox(2.4, 6, 5, .4), wd, 0, -20, -7); stand.add(pin); stand.rotation.x = -0.07; S.add(stand);
    const cg = new T.Group(), cer = mat(0xe9e3d8, 0.25), pts = [[0, 0], [5, 0], [5.6, .6], [8, 5], [9.2, 11], [9.5, 15], [9, 15], [8.6, 11], [7.4, 5.4], [0, 4]].map(([a, b]) => new T.Vector2(a, b)); cg.add(mesh(new T.LatheGeometry(pts, 48), cer)); cg.add(mesh(new T.CylinderGeometry(8.8, 8.8, .3, 48), mat(0x2a160c, 0.12), 0, 13, 0)); const hd = mesh(new T.TorusGeometry(4, 1, 14, 30), cer, 10.8, 8.6, 0); cg.add(hd); cg.add(mesh(new T.CylinderGeometry(14, 9, 1.4, 48), cer, 0, -.3, 0)); S.add(cg); cg.position.set(-37, -25, -6); cg.rotation.y = -2.4;
    const ph = phone(); S.add(ph); return { lights, stand, card: cd, cup: cg, phone: ph };
  }
  // ---------- the code as a field of modules ----------
  // set(x, y, s): s = { z, c (Color), a scale 0..1, h height }
  function field(w) {
    const S = w.scene, im = new T.InstancedMesh(rbox(0.93, 0.93, 1, 0.14), mat(0xffffff, 0.85, 0, { envMapIntensity: 0.5 }), N * N); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; S.add(im);
    const M = new T.Matrix4(), q = new T.Quaternion(); for (let i = 0; i < N * N; i++) im.setColorAt(i, new T.Color(1, 1, 1));
    S.add(new T.HemisphereLight(0xffffff, 0x303846, 1.0)); const key = new T.DirectionalLight(0xffffff, 1.9); key.position.set(-26, 38, 62); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 5, far: 160 }); key.shadow.bias = -0.0008; key.shadow.radius = 4; S.add(key);
    return { each(f) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const s = f(x, y), a = Math.max(0, s.a ?? 1), h = s.h ?? 0.5; im.setMatrixAt(y * N + x, M.compose(V(X(x + .5), Y(y + .5), s.z + h / 2), q, V(a, a, a ? h : 0))); im.setColorAt(y * N + x, s.c); } im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; } };
  }
  const slab = (color) => { const m = mesh(rbox(41, 41, 1, .5), mat(color, 0.8, 0, { transparent: true }), 0, 0, -.52); return m; };
  // wipe(paper, dark): a line sweeps across x; paper things are cut away on its right, dark things on its left. at(x) moves it.
  function wipe(w, paper, dark) { const L = new T.Plane(V(-1, 0, 0), 0), Rr = new T.Plane(V(1, 0, 0), 0); const cut = (o, p) => o.traverse((m) => { if (m.material) { m.material = m.material.clone(); m.material.clippingPlanes = [p]; m.material.transparent = false; m.castShadow = false; } }); paper.forEach((o) => cut(o, L)); dark.forEach((o) => cut(o, Rr));
    const bar = new T.Mesh(new T.BoxGeometry(.3, 41, .3), new T.MeshBasicMaterial({ color: 0x38e1d3, toneMapped: false })); bar.position.z = 1; w.scene.add(bar);
    return (x) => { L.constant = x; Rr.constant = -x; bar.position.x = x; bar.visible = x > -20.4 && x < 20.4; }; }
  function stage(id, W, H, build, o = {}) {
    let w = null, up = null;
    const render = (t) => {
      const cv = document.getElementById(id); if (!cv) return; const r = renderer();
      if (!w) { w = { scene: new T.Scene(), cam: new T.PerspectiveCamera(o.fov || 30, W / H, 1, 900), W, H }; if (o.bg != null) { w.scene.background = new T.Color(o.bg); w.scene.fog = new T.Fog(o.bg, 150, 420); } w.scene.environment = ENV; w.scene.environmentIntensity = o.env ?? 0.5; w.look = (p, q) => { w.cam.position.copy(p); w.cam.lookAt(q); w.cam.updateMatrixWorld(); }; up = build(w); }
      up(t); r.setSize(W * SS, H * SS, false); r.render(w.scene, w.cam); const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = 'high'; g.drawImage(r.domElement, 0, 0, cv.width, cv.height);
    };
    let last = 0; return { get t() { return last; }, set t(v) { last = v; render(v); } };
  }
  window.K3 = { T, V, N, X, Y, hash, cl, k, io, e, out, mix, back, mat, mesh, card, phone, cafe, field, slab, wipe, stage };
})();
