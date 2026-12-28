// Shared library for stories: detailed sets, props, poses and shot helpers.  Use as E.lib in setup()/shots().
//   const { lib } = E;
//   setup:  K = lib.kitchen(3000, 0);  P = lib.park(3400, 0);  lib.furnishBedroom();  lib.decorateStreet();  car = lib.car(0xd03030);
//   shots:  K.show(); K.light(); lib.pose(C.kid, 'wave', t); lib.cut(t, D, k => {...}, k => {...}); lib.glide(t, D, a, b, target, fov)
// Every set is a THREE.Group placed far from the street (pick its origin x >= 3000, 400 apart), hidden by default; call S.show() in the
// shot that uses it (all sets are hidden again by lib.hideSets(), which draw() calls through hideAll). S.light() sets bright interior light.
// S.spots holds handy world positions ([x, y, z]) for placing characters and cameras.
export function makeLib(E) {
  const { THREE, scene, std, basic, box, canvasTex, hash, hemi, pts, sun, setSun, skyMat, stars, moon, renderer, bloom, street, room, LA, RA, LL, RL, HD, cam, v3, ease } = E;
  const PI = Math.PI;
  const V = a => new THREE.Vector3(...a);
  const sets = [];
  const ball = (g, p, r, mat, s = [1, 1, 1], seg = 20) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * .6 | 0)), mat); m.position.set(...p); m.scale.set(...s); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const cyl = (g, p, r0, r1, h, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, seg), mat); m.position.set(...p); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const plane = (g, w, h, mat, p, rot = [0, 0, 0]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...p); m.rotation.set(...rot); m.receiveShadow = true; g.add(m); return m; };
  const txt = (s, { w = 512, h = 128, bg = '#ffffff', fg = '#111111', font = 'bold 72px sans-serif', border = null } = {}) => canvasTex(w, h, (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H); if (border) { c.strokeStyle = border; c.lineWidth = 10; c.strokeRect(6, 6, W - 12, H - 12); }
    c.fillStyle = fg; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
    const lines = String(s).split('\n'); lines.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * parseInt(font.match(/(\d+)px/)[1]) * 1.15)); });
  const tile = (a, b, n = 8) => { const t = canvasTex(256, 256, (c, W) => { const s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * s, j * s, s, s); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const planks = (base = [150, 98, 60]) => { const t = canvasTex(512, 512, (c, W, H) => { for (let i = 0; i < 16; i++) { const k = .85 + hash(i * 3.1) * .3;
      c.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`; c.fillRect(0, i * 32, W, 32); c.fillStyle = 'rgba(40,20,5,.45)'; c.fillRect(0, i * 32, W, 2);
      c.fillRect((hash(i + 7) * W) | 0, i * 32, 2, 32); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const stripes = (a, b, n = 10) => { const t = canvasTex(256, 256, (c, W, H) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * W / n, 0, W / n, H); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  function newSet(name, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); g.visible = false; scene.add(g); const S = { name, g, x, z, spots: {},
    show() { g.visible = true; street.visible = false; room.visible = false; E.sky.position.set(x, 0, z); E.clouds.position.set(x, 150, z); return S; },
    w(lx, ly, lz) { return [x + lx, ly, z + lz]; } }; sets.push(S); return S; }
  function hideSets() { sets.forEach(S => S.g.visible = false); E.sky.position.set(0, 0, 0); E.clouds.position.set(0, 150, 0); Object.values(E.C).forEach(c => { if (c._emo) c._emo.forEach(m => m.visible = false); }); }
  // bright, warm, colourful interior light around a set-local point
  function interior(S, { warm = 1, at = [0, 0, 0], I = 1 } = {}) {
    street.visible = false; scene.fog = null; skyMat.uniforms.top.value.set(0x8ec8ff); skyMat.uniforms.bot.value.set(0xe8f4ff); stars.visible = moon.visible = false;
    hemi.color.set(warm ? 0xfff0dc : 0xeef4ff); hemi.groundColor.set(0x7a6048); hemi.intensity = 1.1 * I; bloom.strength = .3; renderer.toneMappingExposure = 1.08;
    setSun(0xfff2dc, 1.8 * I, S.w(at[0], 0, at[2]), [-14, 40, 30], 26);
    pts[0].color.set(0xfff0d8); pts[0].intensity = 140 * I; pts[0].distance = 50; pts[0].position.set(...S.w(at[0] + 2, 11, at[2] + 6));
    pts[1].color.set(0xfff6ec); pts[1].intensity = 80 * I; pts[1].distance = 40; pts[1].position.set(...S.w(at[0] - 8, 9, at[2] + 2));
  }
  const room3 = (S, W, D, H, wallMat, floorMat, { front = false, ceil = true } = {}) => {   // floor + back/left/right walls (+ceiling); camera side (+z) open
    const g = S.g; const f = box(W, .4, D, floorMat, 0, -.2, 0, g, false); f.receiveShadow = true;
    const apron = box(W + 40, .4, 60, floorMat.clone ? floorMat : floorMat, 0, -.25, D / 2 + 30, g, false); apron.receiveShadow = true;   // floor continues past the open side so wide shots never see the void
    box(W, H, .5, wallMat, 0, H / 2, -D / 2, g); box(.5, H, D, wallMat, -W / 2, H / 2, 0, g); box(.5, H, D, wallMat, W / 2, H / 2, 0, g);
    if (ceil) box(W, .4, D, std(0xf4f0e8), 0, H, 0, g, false);
    if (front) box(W, H, .5, wallMat, 0, H / 2, D / 2, g);
    box(W, .6, .3, std(0xf8f6f0), 0, .3, -D / 2 + .4, g, false);                           // skirting
  };
  const windowOn = (g, p, w, h, rotY = 0, frame = 0xffffff) => {   // bright daylight window (glow + frame + cross)
    const grp = new THREE.Group(); grp.position.set(...p); grp.rotation.y = rotY; g.add(grp);
    plane(grp, w, h, basic(0xcfeaff), [0, 0, .02]);
    const fm = std(frame); box(w + .6, .4, .4, fm, 0, h / 2, .2, grp, false); box(w + .6, .5, .6, fm, 0, -h / 2, .25, grp, false);
    box(.4, h, .4, fm, -w / 2, 0, .2, grp, false); box(.4, h, .4, fm, w / 2, 0, .2, grp, false); box(.25, h, .3, fm, 0, 0, .2, grp, false); box(w, .25, .3, fm, 0, 0, .2, grp, false);
    return grp; };
  const chair = (g, p, rotY, col) => { const c = new THREE.Group(); c.position.set(...p); c.rotation.y = rotY; g.add(c); const m = std(col);
    box(2.2, .35, 2.2, m, 0, 2.0, 0, c); box(2.2, 2.6, .3, m, 0, 3.3, -1.0, c); for (const [a, b] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) box(.25, 2, .25, m, a, 1.0, b, c, false); return c; };
  const table = (g, p, w, d, col = 0x9a6a40, h = 3.2) => { const t = new THREE.Group(); t.position.set(...p); g.add(t); const m = std(col, { roughness: .5 });
    box(w, .35, d, m, 0, h, 0, t); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(.35, h, .35, m, a * (w / 2 - .4), h / 2, b * (d / 2 - .4), t, false); return t; };
  const plant = (g, p, s = 1) => { const q = new THREE.Group(); q.position.set(...p); q.scale.setScalar(s); g.add(q); cyl(q, [0, .8, 0], .7, 1.0, 1.6, std(0xc8643a));
    for (let i = 0; i < 7; i++) ball(q, [Math.cos(i * .9) * .6, 2.2 + hash(i + p[0]) * 1.3, Math.sin(i * .9) * .6], .75, std(i % 2 ? 0x3f9a3a : 0x55b048)); return q; };
  const frame = (g, p, w, h, rotY, col) => { const f = new THREE.Group(); f.position.set(...p); f.rotation.y = rotY; g.add(f); box(w + .3, h + .3, .15, std(0x5a3a22), 0, 0, 0, f, false);
    const t = canvasTex(128, 128, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(W * .3, H * .35, 18, 0, 7); c.fill();
      c.fillStyle = 'rgba(40,120,60,.9)'; c.beginPath(); c.moveTo(0, H); c.lineTo(W * .45, H * .45); c.lineTo(W, H); c.fill(); });
    plane(f, w, h, new THREE.MeshStandardMaterial({ map: t }), [0, 0, .09]); return f; };

  // ======================= props =======================
  function car(col = 0xd03030) {
    const g = new THREE.Group(); scene.add(g); const body = std(col, { roughness: .35, metalness: .3 }), dark = std(0x1a1a1e), glass = std(0x9fc4dc, { roughness: .1, metalness: .4 });
    box(11, 2.2, 5.2, body, 0, 2.0, 0, g); box(6, 2.0, 4.8, body, -.6, 4.0, 0, g); box(5.6, 1.7, 4.9, glass, -.6, 4.0, 0, g, false); box(6.2, .3, 5.0, body, -.6, 5.1, 0, g, false);
    for (const s of [-1, 1]) { const w = cyl(g, [3.4 * s, 1.1, 0], 1.1, 1.1, 5.4, dark, 18); w.rotation.x = PI / 2; }
    for (const s of [-1, 1]) { box(.2, .5, .9, basic(0xfff6d0), 5.5, 2.4, s * 1.8, g, false); box(.2, .5, .9, basic(0xd02020), -5.5, 2.4, s * 1.8, g, false); }
    box(11.3, .5, 5.3, dark, 0, 1.1, 0, g, false); g.visible = false; return g; }
  function sign(text, opts = {}) { const t = txt(text, opts); const m = new THREE.Mesh(new THREE.PlaneGeometry(opts.pw || 4, opts.ph || 1), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide })); scene.add(m); return m; }
  function tree(g, p, s = 1, seed = 0) { const q = new THREE.Group(); q.position.set(...p); q.scale.setScalar(s); g.add(q); cyl(q, [0, 3, 0], .7, .5, 6, std(0x7a4f2c));
    const greens = [0x3f9a3a, 0x4fae42, 0x2f8a35, 0x5cbc4a]; for (let i = 0; i < 6; i++) ball(q, [(hash(seed + i) - .5) * 4, 7.5 + hash(seed + i * 2) * 2.5, (hash(seed + i * 3) - .5) * 4], 2.4 + hash(seed + i * 5), std(greens[i % 4]), [1, .9, 1], 14);
    return q; }
  function bush(g, p, s = 1, flowers = 0) { const q = new THREE.Group(); q.position.set(...p); q.scale.setScalar(s); g.add(q);
    for (let i = 0; i < 4; i++) ball(q, [(i - 1.5) * .9, 1 + hash(i + p[0]) * .3, (hash(i * 7 + p[2]) - .5) * .8], 1.1, std(i % 2 ? 0x3d8f38 : 0x4aa842), [1, .85, 1], 12);
    if (flowers) for (let i = 0; i < 8; i++) ball(q, [(hash(i * 3 + p[0]) - .5) * 3.4, 1.4 + hash(i) * .8, (hash(i * 5) - .5) * 1.6 + .7], .22, basic([0xff5a8a, 0xffd23a, 0xffffff, 0xb46aff][i % 4]), [1, 1, 1], 8);
    return q; }
  function fence(g, x0, x1, z, col = 0xffffff, h = 2.6) { const m = std(col); const n = Math.floor((x1 - x0) / 1.1);
    for (let i = 0; i <= n; i++) { const p = box(.4, h, .25, m, x0 + i * 1.1, h / 2, z, g, true); const c = new THREE.Mesh(new THREE.ConeGeometry(.29, .5, 4), m); c.position.set(x0 + i * 1.1, h + .25, z); c.rotation.y = PI / 4; g.add(c); }
    box(x1 - x0, .3, .15, m, (x0 + x1) / 2, h * .7, z + .18, g, false); box(x1 - x0, .3, .15, m, (x0 + x1) / 2, h * .3, z + .18, g, false); }

  // ======================= sets =======================
  // KITCHEN (bright, checker floor, counter + stove + sink along the back, fridge, table with 4 chairs). spots: table, fridge, stove, door
  function kitchen(x = 3000, z = 0) {
    const S = newSet('kitchen', x, z), g = S.g; const W = 28, D = 22, H = 13;
    const ft = tile('#f4f0e8', '#d84a4a', 2); ft.repeat.set(7, 6);
    room3(S, W, D, H, std(0xbfe3d8), new THREE.MeshStandardMaterial({ map: ft, roughness: .6 }));
    windowOn(g, [-4, 8.6, -D / 2 + .3], 7, 4);
    const cab = std(0xf6f2ea, { roughness: .5 }), top = std(0x4a4f5a, { roughness: .3 }), wood = std(0xb07a48);
    box(20, 3.6, 2.8, cab, -2, 1.8, -D / 2 + 1.7, g); box(20.4, .35, 3.1, top, -2, 3.75, -D / 2 + 1.7, g);
    for (let i = 0; i < 6; i++) { box(3, 3, .1, std(0xe8e2d6), -10.5 + i * 3.4, 1.9, -D / 2 + 3.15, g, false); box(.8, .15, .15, std(0xb8b8b8, { metalness: .7 }), -10.5 + i * 3.4, 3, -D / 2 + 3.25, g, false); }
    for (let i = 0; i < 3; i++) box(3.2, 3, 1.6, cab, 4 + i * 3.4, 10.5, -D / 2 + 1.0, g); for (let i = 0; i < 2; i++) box(3.2, 3, 1.6, cab, -11.2 + i * 3.4, 10.5, -D / 2 + 1.0, g);
    // stove + burners, sink
    box(4, .2, 2.6, std(0x1a1a1a), 4, 3.95, -D / 2 + 1.7, g, false); for (const [a, b] of [[-1, -.6], [1, -.6], [-1, .6], [1, .6]]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.45, .08, 6, 20), basic(0xff6a2a)); r.rotation.x = PI / 2; r.position.set(4 + a, 4.08, -D / 2 + 1.7 + b); g.add(r); }
    box(3, .3, 2, std(0xb8c4cc, { metalness: .6, roughness: .3 }), -4, 3.85, -D / 2 + 1.7, g, false); cyl(g, [-4, 4.7, -D / 2 + .7], .1, .1, 1.6, std(0xb8b8b8, { metalness: .8 }));
    // fridge
    const fr = new THREE.Group(); fr.position.set(11.5, 0, -D / 2 + 2); g.add(fr); box(4, 10, 3.6, std(0xf0f4f8, { roughness: .3 }), 0, 5, 0, fr); box(4.02, .12, 3.62, std(0xc8ccd0), 0, 6.6, 0, fr, false);
    box(.25, 2.2, .3, std(0xa8a8a8, { metalness: .8 }), -1.4, 8.2, 1.9, fr, false); box(.25, 2.6, .3, std(0xa8a8a8, { metalness: .8 }), -1.4, 4.4, 1.9, fr, false);
    for (let i = 0; i < 4; i++) box(.8, .8, .05, basic([0xff5a5a, 0x5ab8ff, 0xffd23a, 0x7ad85a][i]), .3 + (i % 2) * .9, 7.4 + (i >> 1) * 1.1, 1.82, fr, false);   // magnets
    // table + chairs + fruit bowl
    table(g, [-1, 0, 3], 8, 5, 0xb07a48); chair(g, [-3, 0, .2], 0, 0xd85a3a); chair(g, [1, 0, .2], 0, 0x3a8ad8); chair(g, [-3, 0, 5.8], PI, 0xffc83a); chair(g, [1, 0, 5.8], PI, 0x5ac86a);
    cyl(g, [-1, 3.6, 3], 1.1, .8, .5, std(0xf4f0e8)); for (let i = 0; i < 5; i++) ball(g, [-1 + Math.cos(i * 1.3) * .5, 4.0, 3 + Math.sin(i * 1.3) * .5], .4, std([0xe83a2a, 0xf4c42a, 0x6ac83a, 0xff8a2a, 0xe83a2a][i]));
    plant(g, [-12, 0, -6], 1.1); frame(g, [-13.7, 8, 2], 3, 2.4, PI / 2, '#7ac8f0'); const clk = new THREE.Group(); clk.position.set(-4, 11.6, -D / 2 + .3); g.add(clk);
    { const f = new THREE.Mesh(new THREE.CircleGeometry(.9, 24), basic(0xffffff)); clk.add(f); const r = new THREE.Mesh(new THREE.TorusGeometry(.9, .1, 6, 24), std(0xd84a4a)); clk.add(r); }
    // door on the right wall
    box(.3, 8.5, 4.4, std(0x8a5a32), W / 2 - .3, 4.25, 5, g, false); ball(g, [W / 2 - .55, 4.3, 3.3], .2, std(0xd8b04a, { metalness: .6 }));
    box(1.6, 1.0, .1, std(0xffffff), 0, 0, 0, g, false).visible = false;
    S.spots = { table: S.w(-1, 0, 3), seatA: [...S.w(-3, 1.5, .2), 0], seatB: [...S.w(1, 1.5, .2), 0], seatC: [...S.w(-3, 1.5, 5.8), PI], seatD: [...S.w(1, 1.5, 5.8), PI],   // [x, y, z, yaw] for place(c, x, z, yaw, y) + sit(c)
    fridge: S.w(11.5, 0, -6), stove: S.w(4, 0, -6.5), door: S.w(12, 0, 5), center: S.w(0, 0, 0) };
    S.light = (o = {}) => interior(S, o); return S; }

  // CLASSROOM (chalkboard with your text, 3x3 desks, teacher desk, windows on the left, posters). board text: S.board('2 + 2 = 5')
  function classroom(x = 3400, z = 0, boardText = '') {
    const S = newSet('classroom', x, z), g = S.g; const W = 32, D = 30, H = 14;
    const fl = planks([170, 120, 75]); fl.repeat.set(4, 4);
    room3(S, W, D, H, std(0xf2e6c4), new THREE.MeshStandardMaterial({ map: fl, roughness: .7 }));
    for (const zz of [-8, 4]) windowOn(g, [-W / 2 + .3, 8, zz], 7, 5, PI / 2);
    // chalkboard
    box(16, 6.4, .3, std(0x6b4326), 0, 8, -D / 2 + .4, g, false); const bm = new THREE.MeshStandardMaterial({ map: txt(boardText, { w: 1024, h: 384, bg: '#2f5a3a', fg: '#f4f4ec', font: 'bold 110px sans-serif' }) });
    const bp = plane(g, 15.2, 5.6, bm, [0, 8, -D / 2 + .6]); S.board = s => { bm.map = txt(s, { w: 1024, h: 384, bg: '#2f5a3a', fg: '#f4f4ec', font: 'bold 110px sans-serif' }); bm.needsUpdate = true; };
    box(16, .3, .8, std(0x6b4326), 0, 4.7, -D / 2 + .8, g, false);
    // teacher desk + apple
    box(8, 3.6, 3, std(0x8a5a32), 6, 1.8, -D / 2 + 5.5, g); box(8.4, .3, 3.3, std(0x6b4326), 6, 3.7, -D / 2 + 5.5, g); ball(g, [8, 4.25, -D / 2 + 5.5], .45, std(0xe02a2a));
    // student desks 3x3
    const deskCols = [0xffc83a, 0x5ab8ff, 0xff7a5a];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const px = -8 + c * 8, pz = -3 + r * 7; table(g, [px, 0, pz], 4.6, 3, 0xd8b07a, 3.0); chair(g, [px, 0, pz + 2.6], PI, deskCols[(r + c) % 3]);
      box(1.2, .2, 1.6, std(0xffffff), px - .8, 3.25, pz, g, false); }
    // posters, clock, alphabet strip
    frame(g, [W / 2 - .4, 8, -6], 4, 3, -PI / 2, '#ff9a5a'); frame(g, [W / 2 - .4, 8, 4], 4, 3, -PI / 2, '#9a7aff');
    const abc = plane(g, 30, 1.2, new THREE.MeshStandardMaterial({ map: txt('A  B  C  D  E  F  G  H  I  J  K  L  M', { w: 1024, h: 64, bg: '#ffffff', fg: '#d04040', font: 'bold 48px sans-serif' }) }), [0, 12.2, -D / 2 + .35]);
    { const clk = new THREE.Group(); clk.position.set(11, 11.5, -D / 2 + .35); g.add(clk); clk.add(new THREE.Mesh(new THREE.CircleGeometry(1, 24), basic(0xffffff))); const r = new THREE.Mesh(new THREE.TorusGeometry(1, .12, 6, 24), std(0x222222)); clk.add(r); }
    plant(g, [-14, 0, -13]);
    S.spots = { board: S.w(0, 0, -12), teacher: S.w(6, 0, -10.5), desk: (r, c) => [...S.w(-8 + c * 8, 1.5, -3 + r * 7 + 2.6), PI],   // [x, y, z, yaw], faces the board
    center: S.w(0, 0, 0) };
    S.light = (o = {}) => interior(S, { warm: 0, ...o }); return S; }

  // PARK (grass, curvy path, trees, bench, swings, slide, pond, flower beds, picket fence). Outdoor: call DAY() then S.show(); S.light() aims the sun.
  function park(x = 3800, z = 0) {
    const S = newSet('park', x, z), g = S.g;
    const gt = E.tex('/assets/tex/grass_col.jpg', 40); plane(g, 220, 220, new THREE.MeshStandardMaterial({ map: gt, color: 0xa8e078, roughness: .95 }), [0, .01, 0], [-PI / 2, 0, 0]);
    backdrop(g, { r0: 62, r1: 120, n: 44, seed: 3 });
    const path = new THREE.Mesh(new THREE.RingGeometry(14, 18, 48, 1, 0, PI * 1.4), E.surf('cobble', .12, .12, 0xfff0dc)); path.rotation.x = -PI / 2; path.position.set(0, .03, 0); path.receiveShadow = true; g.add(path);
    const pond = new THREE.Mesh(new THREE.CircleGeometry(7, 40), std(0x4aa8e0, { roughness: .15, metalness: .2 })); pond.rotation.x = -PI / 2; pond.position.set(-8, .04, -8); g.add(pond);
    for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, r = 34 + hash(i) * 14; tree(g, [Math.cos(a) * r, 0, Math.sin(a) * r - 6], 1 + hash(i + 3) * .5, i); }
    tree(g, [10, 0, -14], 1.3, 40); tree(g, [-20, 0, 6], 1.2, 41);
    // bench
    { const b = new THREE.Group(); b.position.set(6, 0, 6); b.rotation.y = -.5; g.add(b); const w = std(0xb06a3a); for (let i = 0; i < 3; i++) box(6, .25, .5, w, 0, 2.1, -.6 + i * .6, b);
      for (let i = 0; i < 2; i++) box(6, .5, .25, w, 0, 3 + i * .7, -1.05, b); for (const s of [-1, 1]) { box(.3, 2.1, 1.8, std(0x333333), s * 2.6, 1.05, -.2, b); box(.3, 1.8, .3, std(0x333333), s * 2.6, 3, -1.05, b); } S.spots.bench = [x + 6, 1.6, z + 6]; S.spots.benchYaw = -.5; }   // benchYaw = the direction a person sitting on it faces
    // swings
    { const s = new THREE.Group(); s.position.set(-6, 0, 10); g.add(s); const m = std(0xd8402a);
      for (const sx of [-5, 5]) { const a = box(.4, 10, .4, m, sx, 4.6, -1.6, s); a.rotation.x = .3; const b2 = box(.4, 10, .4, m, sx, 4.6, 1.6, s); b2.rotation.x = -.3; }
      box(10.4, .4, .4, m, 0, 9.4, 0, s); for (const sx of [-2.2, 2.2]) { box(.08, 6, .08, std(0x888888), sx - .8, 6.3, 0, s, false); box(.08, 6, .08, std(0x888888), sx + .8, 6.3, 0, s, false); box(2, .25, 1, std(0x3a6ad8), sx, 3.3, 0, s); }
      S.spots.swing = [x - 8.2, 0, z + 10]; }
    // slide
    { const s = new THREE.Group(); s.position.set(12, 0, -2); s.rotation.y = .6; g.add(s); const m = std(0x3ab8e0), y = std(0xffd23a);
      box(3, .3, 3, y, 0, 6, 0, s); for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) box(.3, 6, .3, m, a, 3, b, s);
      const r = box(2.6, .25, 9, std(0xff5a8a), 0, 3.2, 5.6, s); r.rotation.x = .62; for (let i = 0; i < 6; i++) box(2.6, .2, .3, y, 0, i, -2, s, false); }
    for (const [fx, fz] of [[-16, -2], [2, -12], [16, 10]]) bush(g, [fx, 0, fz], 1.2, 1);
    fence(g, -40, 40, 30, 0xffffff);
    S.spots.center = S.w(0, 0, 0); S.spots.path = S.w(16, 0, 0);
    S.light = (at = [0, 0, 0]) => { E.sky.position.set(x, 0, z); setSun(0xfff2d8, 2.6, S.w(at[0], 0, at[2]), [40, 60, 40], 50); hemi.intensity = 1.2; scene.fog = new THREE.Fog(0xcfe8ff, 120, 400); };
    return S; }

  // SHOP (corner store: shelves of colourful products, counter + register, fridge with glass doors, sign with your name)
  function shop(x = 4200, z = 0, name = 'CORNER SHOP') {
    const S = newSet('shop', x, z), g = S.g; const W = 30, D = 24, H = 13;
    const ft = tile('#dcdcdc', '#8aa4c0', 2); ft.repeat.set(8, 6);
    room3(S, W, D, H, std(0xffe6b8), new THREE.MeshStandardMaterial({ map: ft, roughness: .5 }));
    const sg = plane(g, 12, 2.4, new THREE.MeshStandardMaterial({ map: txt(name, { w: 1024, h: 200, bg: '#d83a3a', fg: '#ffffff', font: 'bold 120px sans-serif' }) }), [0, 11.2, -D / 2 + .35]);
    const prodCols = [0xff5a5a, 0xffd23a, 0x5ab8ff, 0x7ad85a, 0xff8adc, 0xff9a3a, 0xffffff, 0x9a6aff];
    for (const sx of [-10, -3, 4]) { const sh = new THREE.Group(); sh.position.set(sx, 0, -4); g.add(sh); const m = std(0xe8e8ec);
      box(5, 8, .4, m, 0, 4, 0, sh); for (let l = 0; l < 4; l++) { box(5, .2, 3.2, m, 0, .8 + l * 1.9, 0, sh, false);
        for (const side of [-1, 1]) for (let i = 0; i < 6; i++) { const h = .9 + hash(sx + l * 9 + i + side) * .6; box(.7, h, .9, std(prodCols[(i + l * 3 + (side > 0 ? 2 : 0) + (sx | 0)) % 8]), -2 + i * .8, .9 + l * 1.9 + h / 2, side * .9, sh, false); } } }
    // drinks fridge on the back wall
    { const f = new THREE.Group(); f.position.set(-8, 0, -D / 2 + 1.6); g.add(f); box(10, 9, 2.6, std(0x3a4a5a), 0, 4.5, 0, f); plane(f, 9.4, 8.2, std(0xbfe4ff, { roughness: .1, metalness: .3, transparent: true, opacity: .45 }), [0, 4.6, 1.32]);
      for (let l = 0; l < 4; l++) for (let i = 0; i < 10; i++) cyl(f, [-4.2 + i * .93, 1.4 + l * 2, .6], .28, .28, 1.2, std(prodCols[(i + l) % 8], { roughness: .3 }), 10); }
    // counter + register + candy
    { const c = new THREE.Group(); c.position.set(9, 0, 4); g.add(c); box(3, 3.8, 9, std(0x8a5a32), 0, 1.9, 0, c); box(3.4, .3, 9.4, std(0x5a3a22), 0, 3.95, 0, c);
      box(1.6, 1.2, 1.6, std(0x2a2a30), 0, 4.7, -2, c); box(1.4, .6, .1, basic(0x6aff8a), 0, 5.3, -1.2, c, false); for (let i = 0; i < 6; i++) ball(c, [-.6 + (i % 3) * .6, 4.35, 1.5 + (i >> 1) * .5], .25, basic(prodCols[i]), [1, 1, 1], 8); }
    plant(g, [13, 0, -10]);
    S.spots = { counter: S.w(9, 0, 4), cashier: S.w(12, 0, 4), aisle: S.w(0.5, 0, -1), door: S.w(0, 0, 11), center: S.w(0, 0, 0) };
    S.light = (o = {}) => interior(S, { I: .75, ...o }); return S; }

  // LIVING ROOM (open-plan family room: kitchenette with stove + fridge along the back, a back window that REALLY opens onto the garden next door
  // (someone can stand outside at spots.outside and pass things through), dining table with 4 chairs, sofa, bookshelf on the left wall, front door
  // on the right wall that opens (S.door.rotation.y = 1.6 opens inward) onto a sunny porch, wall clock S.clock(h, m)). spots: see below.
  function livingRoom(x = 4600, z = 0) {
    const S = newSet('livingRoom', x, z), g = S.g; const W = 36, D = 26, H = 13, hx = W / 2, hz = D / 2;
    const fl = planks([196, 142, 88]); fl.repeat.set(5, 4); const floorM = new THREE.MeshStandardMaterial({ map: fl, roughness: .6 });
    box(W, .4, D, floorM, 0, -.2, 0, g, false).receiveShadow = true; box(W + 40, .4, 60, floorM, 0, -.25, hz + 30, g, false).receiveShadow = true;
    const wp = canvasTex(256, 256, (c, Wd, Hd) => { c.fillStyle = '#ffd6b0'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#ffe8d2'; for (let i = 0; i < 8; i++) c.fillRect(i * 32 + 8, 0, 14, Hd);
      c.fillStyle = '#ff9a7a'; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(i * 32 + 15, j * 64 + 32, 4, 0, 7); c.fill(); } });
    wp.wrapS = wp.wrapT = THREE.RepeatWrapping; wp.repeat.set(4, 1.5); const wallM = new THREE.MeshStandardMaterial({ map: wp, roughness: .9 });
    // back wall with a window hole x 2..8, y 4.5..9.5
    const wx0 = 2, wx1 = 8, wy0 = 4.5, wy1 = 9.5;
    box(wx0 + hx, H, .5, wallM, (-hx + wx0) / 2, H / 2, -hz, g); box(hx - wx1, H, .5, wallM, (wx1 + hx) / 2, H / 2, -hz, g);
    box(wx1 - wx0, wy0, .5, wallM, (wx0 + wx1) / 2, wy0 / 2, -hz, g); box(wx1 - wx0, H - wy1, .5, wallM, (wx0 + wx1) / 2, (H + wy1) / 2, -hz, g);
    // left wall; right wall with a door hole z -4..0, height 8.5
    box(.5, H, D, wallM, -hx, H / 2, 0, g);
    const dz0 = -4, dz1 = 0, dh = 8.5;
    box(.5, H, dz0 + hz, wallM, hx, H / 2, (-hz + dz0) / 2, g); box(.5, H, hz - dz1, wallM, hx, H / 2, (dz1 + hz) / 2, g); box(.5, H - dh, dz1 - dz0, wallM, hx, (H + dh) / 2, (dz0 + dz1) / 2, g);
    box(W, .4, D, std(0xfff6ea), 0, H, 0, g, false);
    // white wainscot band + skirting
    const wn = std(0xffffff, { roughness: .5 }); box(wx0 + hx - .2, 3.2, .2, wn, (-hx + wx0) / 2, 1.6, -hz + .35, g, false); box(hx - wx1 - .2, 3.2, .2, wn, (wx1 + hx) / 2, 1.6, -hz + .35, g, false);
    box(wx1 - wx0, 3.2, .2, wn, (wx0 + wx1) / 2, 1.6, -hz + .35, g, false); box(.2, 3.2, D, wn, -hx + .35, 1.6, 0, g, false);
    box(.2, 3.2, dz0 + hz, wn, hx - .35, 1.6, (-hz + dz0) / 2, g, false); box(.2, 3.2, hz - dz1, wn, hx - .35, 1.6, (dz1 + hz) / 2, g, false);
    // window frame, sill, curtains
    const fm = std(0xffffff, { roughness: .4 }); box(wx1 - wx0 + .8, .4, .9, fm, (wx0 + wx1) / 2, wy1 + .2, -hz, g, false); box(wx1 - wx0 + 1.2, .45, 1.6, fm, (wx0 + wx1) / 2, wy0 - .2, -hz + .3, g, false);
    box(.4, wy1 - wy0, .9, fm, wx0 - .2, (wy0 + wy1) / 2, -hz, g, false); box(.4, wy1 - wy0, .9, fm, wx1 + .2, (wy0 + wy1) / 2, -hz, g, false);
    for (const s of [-1, 1]) box(1.6, 6.4, .3, std(0xffd23a), (wx0 + wx1) / 2 + s * 4.1, 8, -hz + .5, g);
    box(9, .3, .3, std(0x8a5a32), (wx0 + wx1) / 2, 11.2, -hz + .55, g, false);
    // outside the window: lawn, hedge, the blue house next door, sky
    const gt = E.tex('/assets/tex/grass_col.jpg', 12); plane(g, 80, 40, new THREE.MeshStandardMaterial({ map: gt, color: 0xa8e078, roughness: .95 }), [0, 0, -hz - 20.3], [-PI / 2, 0, 0]);
    for (let i = 0; i < 6; i++) bush(g, [-4 + i * 3.2, 0, -hz - 9], 1.2, i % 2);
    box(40, 14, 2, std(0x8ac8f0), 6, 7, -hz - 22, g); for (const ox of [-2, 12]) { box(4, 4, .2, basic(0xfff2c0), ox, 8, -hz - 20.9, g, false); box(4.6, .4, .4, fm, ox, 5.8, -hz - 20.8, g, false); }
    plane(g, 200, 80, basic(0x9fd8ff, { fog: false }), [0, 30, -hz - 40]);
    // kitchenette: mint cabinets + counter + stove + upper cabinets, fridge
    const cab = std(0x9fe0c8, { roughness: .5 }), top = std(0xf4f4f0, { roughness: .3 });
    box(12, 3.6, 2.8, cab, -10.5, 1.8, -hz + 1.7, g); box(12.3, .35, 3.1, top, -10.5, 3.75, -hz + 1.7, g);
    for (let i = 0; i < 4; i++) box(.8, .15, .15, std(0xd8b04a, { metalness: .6 }), -15 + i * 3, 3.0, -hz + 3.2, g, false);
    box(3.8, .2, 2.6, std(0x2a2a2e), -9, 3.95, -hz + 1.7, g, false);
    for (const [a, b] of [[-.9, -.6], [.9, -.6], [-.9, .6], [.9, .6]]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.45, .08, 6, 20), basic(0xff6a2a)); r.rotation.x = PI / 2; r.position.set(-9 + a, 4.08, -hz + 1.7 + b); g.add(r); }
    for (let i = 0; i < 3; i++) box(3.6, 2.8, 1.5, cab, -14.5 + i * 4, 10.2, -hz + 1.0, g);
    { const fr = new THREE.Group(); fr.position.set(-2.4, 0, -hz + 2); g.add(fr); box(3.6, 9.5, 3.4, std(0xff8a7a, { roughness: .35 }), 0, 4.75, 0, fr); box(3.62, .12, 3.42, std(0xd86a5a), 0, 6.4, 0, fr, false);
      box(.25, 2, .3, std(0xf0f0f0, { metalness: .6 }), 1.3, 7.8, 1.8, fr, false); box(.25, 2.4, .3, std(0xf0f0f0, { metalness: .6 }), 1.3, 4.2, 1.8, fr, false); }
    // dining table + 4 chairs + rug
    const rug = new THREE.Mesh(new THREE.CircleGeometry(7, 40), std(0x5a9ae0, { roughness: .9 })); rug.rotation.x = -PI / 2; rug.position.set(2, .02, 1); rug.receiveShadow = true; g.add(rug);
    table(g, [2, 0, 1], 8, 4.6, 0xc88a4a); chair(g, [0, 0, -1.6], 0, 0xff6a5a); chair(g, [4, 0, -1.6], 0, 0x5ab8ff); chair(g, [-3.2, 0, 1], PI / 2, 0xffc83a); chair(g, [7.2, 0, 1], -PI / 2, 0x7ad86a);
    // sofa against the left wall, facing +x
    { const so = new THREE.Group(); so.position.set(-15.5, 0, 6.5); so.rotation.y = PI / 2; g.add(so); const m = std(0xe8604a, { roughness: .8 });
      box(8, 1.8, 3, m, 0, 1.4, 0, so); box(8, 3.2, 1, m, 0, 3, -1.4, so); for (const s of [-1, 1]) box(1, 2.6, 3, m, s * 4.3, 1.9, 0, so); for (const s of [-1.8, 1.8]) box(3.4, .6, 2.6, std(0xf07a62), s, 2.55, .15, so);
      ball(so, [-2.6, 3.2, -.7], .7, std(0xffd23a), [1, 1, .5]); }
    // bookshelf on the left wall (z -6..-1): top shelf middle is left free for a story's photo frame (spots.shelf)
    { const sh = new THREE.Group(); sh.position.set(-17.1, 0, -3.5); g.add(sh); const w = std(0xb07a48);
      box(1.8, 9, .3, w, 0, 4.5, -2.6, sh); box(1.8, 9, .3, w, 0, 4.5, 2.6, sh); box(.2, 9, 5.4, w, -.8, 4.5, 0, sh, false);
      for (let l = 0; l < 4; l++) box(1.8, .25, 5.2, w, 0, .4 + l * 2.6, 0, sh, false);
      for (let l = 0; l < 3; l++) for (let i = 0; i < 7; i++) { if (l === 2 && i > 1 && i < 6) continue; const h = 1.3 + hash(i + l * 7) * .7;
        box(1.1, h, .55, std([0xff5a5a, 0x5ab8ff, 0xffd23a, 0x7ad85a, 0xff9a3a, 0x9a6aff][(i + l) % 6]), .1, .55 + l * 2.6 + h / 2, -2.1 + i * .7, sh, false); } }
    plant(g, [-16, 0, 11], 1.2); plant(g, [16, 0, -11], 1.1); frame(g, [-17.6, 8.5, 6.5], 4, 3, PI / 2, '#7ac8f0'); frame(g, [-6, 8.5, -hz + .35], 3, 2.4, 0, '#ffb0d0');
    // wall clock (analog, big) on the back wall
    const clk = new THREE.Group(); clk.position.set(12.5, 9.6, -hz + .4); g.add(clk);
    clk.add(new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), basic(0xffffff))); { const r = new THREE.Mesh(new THREE.TorusGeometry(1.6, .18, 8, 32), std(0x3a7ad8)); clk.add(r); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const tk = new THREE.Mesh(new THREE.BoxGeometry(i % 3 ? .08 : .16, i % 3 ? .25 : .4, .02), basic(0x222222)); tk.position.set(Math.sin(a) * 1.3, Math.cos(a) * 1.3, .02); tk.rotation.z = -a; clk.add(tk); }
    const hand = (len, w) => { const p = new THREE.Group(); p.position.z = .05; clk.add(p); const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, .03), basic(0x111111)); m.position.y = len / 2 - .1; p.add(m); return p; };
    const hH = hand(.85, .14), hM = hand(1.25, .08); S.clock = (h, m) => { hM.rotation.z = -m / 60 * PI * 2; hH.rotation.z = -((h % 12) + m / 60) / 12 * PI * 2; }; S.clock(7, 50);
    // front door (hinge at z = 0 edge, opens inward with rotation.y > 0), porch + sunny front yard outside
    const door = new THREE.Group(); door.position.set(hx - .1, 0, dz1); g.add(door); S.door = door;
    box(.3, dh, dz1 - dz0, std(0x2a8a7a, { roughness: .5 }), 0, dh / 2, (dz0 - dz1) / 2, door); ball(door, [-.3, 4.2, -3.4], .22, std(0xffd23a, { metalness: .6 })); box(.1, 1.6, 1.2, basic(0xcfeaff), -.17, 6.6, -2, door, false);
    box(.7, dh + .6, .5, fm, hx - .2, dh / 2, dz0 - .25, g, false); box(.7, dh + .6, .5, fm, hx - .2, dh / 2, dz1 + .25, g, false); box(.7, .5, dz1 - dz0 + 1, fm, hx - .2, dh + .25, (dz0 + dz1) / 2, g, false);
    plane(g, 30, 30, new THREE.MeshStandardMaterial({ map: gt, color: 0xa8e078, roughness: .95 }), [hx + 15.3, 0, -2], [-PI / 2, 0, 0]);
    box(5, .3, 7, std(0xd8c4a0), hx + 2.7, .15, -2, g); box(1, 14, 30, std(0x8ac8f0), hx + 16, 7, -2, g);
    for (let i = 0; i < 4; i++) bush(g, [hx + 10, 0, -10 + i * 5], 1.2, 1);
    { const r = new THREE.Group(); r.position.set(hx - 1.4, 0, 3); g.add(r); cyl(r, [0, 3.5, 0], .15, .15, 7, std(0x6a4a2a)); for (let i = 0; i < 3; i++) { const a = i * 2.1; cyl(r, [Math.cos(a) * .45, 6.4, Math.sin(a) * .45], .08, .08, .9, std(0x6a4a2a)); }
      box(1.1, 2.4, .6, std(0x3a6ad8), .1, 5.3, .5, r); }
    S.spots = { table: S.w(2, 0, 1), seatA: [...S.w(0, 1.5, -1.6), 0], seatB: [...S.w(4, 1.5, -1.6), 0], seatL: [...S.w(-3.2, 1.5, 1), PI / 2], seatR: [...S.w(7.2, 1.5, 1), -PI / 2],
      stove: S.w(-9, 0, -9.6), fridge: S.w(-2.4, 0, -9), window: S.w(5, 0, -10.6), outside: S.w(5, 0, -15.2), door: S.w(15.5, 0, -2), doorway: S.w(19.6, 0, -2),
      shelf: S.w(-16.8, 5.65, -3.5), sofa: S.w(-15, 1.6, 6.5), clock: S.w(12.5, 9.6, -hz + .4), center: S.w(0, 0, 0) };
    S.light = (o = {}) => interior(S, { at: [2, 0, 0], ...o }); return S; }

  // extra furniture for the engine bedroom (room at z=400): desk + chair + lamp, posters, bookshelf, toy box, beanbag. Parented to room.
  let furnished = null;
  function furnishBedroom() { if (furnished) return furnished; const g = new THREE.Group(); room.add(g); furnished = g;
    box(2.6, 3.2, 6, std(0xffffff), -13.4, 1.6, 4, g); box(3, .3, 6.4, std(0x8ad0ff), -13.2, 3.3, 4, g); chair(g, [-10.6, 0, 4], -PI / 2, 0xff5a5a);
    cyl(g, [-13.6, 3.6, 6.2], .5, .5, .3, std(0x333333)); cyl(g, [-13.6, 4.6, 6.2], .08, .08, 2, std(0x333333)); cyl(g, [-13.4, 5.6, 6.2], .4, .8, .8, basic(0xfff0b0));
    box(1.6, 1.1, 1.2, std(0x2a2a30), -13.6, 4.0, 3.2, g, false);
    frame(g, [-14.6, 9, 4], 3.4, 2.6, PI / 2, '#ff7ab8'); frame(g, [6, 10.4, -12.6], 3, 2.2, 0, '#7affc8');
    const shelf = new THREE.Group(); shelf.position.set(-14, 0, -4); g.add(shelf); box(1.6, 7, 4, std(0xb07a48), .3, 3.5, 0, shelf);
    for (let l = 0; l < 3; l++) for (let i = 0; i < 6; i++) box(1.0, 1.2 + hash(i + l) * .5, .45, std([0xff5a5a, 0x5ab8ff, 0xffd23a, 0x7ad85a, 0xff9a3a, 0x9a6aff][(i + l) % 6]), .5, 1.3 + l * 2.2, -1.5 + i * .6, shelf, false);
    box(4, 2.2, 2.4, std(0xffc83a), 10, 1.1, 8, g); box(4.2, .4, 2.6, std(0xff7a3a), 10, 2.4, 8, g); ball(g, [9, 2.9, 8], .7, std(0x5ab8ff)); ball(g, [-6, 1.3, 8], 1.8, std(0x9a6aff), [1.3, .75, 1.2]);
    return g; }

  // brighter, fuller street: fences, flowering bushes, round trees in the yards, a parked car every few houses. Call once in setup().
  let decorated = false;
  function decorateStreet() { if (decorated) return; decorated = true; const g = new THREE.Group(); street.add(g);
    const fenceCols = [0xffffff, 0xffffff, 0xf4e4c8, 0xffffff];
    for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, hx = E.houseX(i), zf = side * 12.4;
      fence(g, hx - 12, hx - 3, zf, fenceCols[i % 4]); fence(g, hx + .5, hx + 12, zf, fenceCols[i % 4]);
      bush(g, [hx + 4.5, 0, side * 19.6], 1, 1); bush(g, [hx - 7, 0, side * 19.6], .9, 1);
      if (i % 3 === 0) tree(g, [hx + 9, 0, side * 16], .9, i * 7);
      if (i % 4 === 1) { const c = car([0x3a7ad8, 0xd83a3a, 0xf4c42a, 0x5ac86a][(i >> 2) % 4]); street.add(c); c.visible = true; c.position.set(hx + 6, 0, side * 5.3); c.rotation.y = side > 0 ? PI : 0; } } }

  // ======================= channel mascot =======================
  // The channel's signature: a small yellow rubber duck hidden in EVERY Short (once, small but findable in a mid-story shot) and revealed in the
  // last shot (in someone's hand, on a shelf, in grandma's hair...). lib.duck(s) returns a new duck group (height ~1.2*s, base at y=0, faces +z).
  function duck(s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); scene.add(g); const y = std(0xffd21a, { roughness: .35 }), o = std(0xff8a1a, { roughness: .4 });
    ball(g, [0, .38, 0], .45, y, [1.1, .8, 1.35], 18); ball(g, [0, .86, .3], .3, y, [1, 1, 1], 16); ball(g, [0, .5, -.55], .18, y, [1.2, 1, 1], 10);   // body, head, tail
    const bk = ball(g, [0, .8, .6], .13, o, [1.4, .55, 1.3], 10);
    for (const sx of [-1, 1]) { ball(g, [sx * .13, .95, .54], .055, basic(0x111111), [1, 1, 1], 8); ball(g, [sx * .145, .975, .58], .018, basic(0xffffff), [1, 1, 1], 6); ball(g, [sx * .42, .42, .02], .16, y, [.5, .9, 1.3], 10); }
    g.visible = false; return g; }

  // ======================= poses =======================
  // lib.pose(c, name, t = 0, k = 1): sets arm/leg/head joints on top of reset(). k blends 0..1 (for easing into a pose).
  // names: wave, point, pointUp, armsUp, cheer, crossed, hipHands, headHands, facepalm, shrug, think, scared, cry, hold, give, talk, jump, sitFloor, kneel, run, sneak, lookBack
  const POSES = {
    wave: (c, t, k) => { LA(c).rotation.set(0, 0, k * 2.6); LA(c).rotation.x = Math.sin(t * 9) * .25 * k; },
    point: (c, t, k) => { RA(c).rotation.x = -1.55 * k; HD(c).rotation.y = -.15 * k; },
    pointUp: (c, t, k) => { RA(c).rotation.x = -2.8 * k; HD(c).rotation.x = -.35 * k; },
    armsUp: (c, t, k) => { LA(c).rotation.x = RA(c).rotation.x = -3.0 * k; LA(c).rotation.z = .25 * k; RA(c).rotation.z = -.25 * k; },
    cheer: (c, t, k) => { const w = Math.sin(t * 7) * .25; LA(c).rotation.set((-2.8 + w) * k, 0, .45 * k); RA(c).rotation.set((-2.8 - w) * k, 0, -.45 * k); HD(c).rotation.x = -.15 * k; },
    crossed: (c, t, k) => { LA(c).rotation.set(-1.15 * k, 0, -.3 * k); RA(c).rotation.set(-1.05 * k, 0, .3 * k); HD(c).rotation.z = .08 * k; },   // arms folded in front (unclip keeps them apart)
    hipHands: (c, t, k) => { LA(c).rotation.set(.2 * k, 0, .65 * k); RA(c).rotation.set(.2 * k, 0, -.65 * k); },
    headHands: (c, t, k) => { LA(c).rotation.set(-2.75 * k, 0, .12 * k); RA(c).rotation.set(-2.75 * k, 0, -.12 * k); HD(c).rotation.x = .1 * k; },   // hands up beside the head
    facepalm: (c, t, k) => { RA(c).rotation.set(-2.25 * k, 0, .05 * k); HD(c).rotation.set(.35 * k, .25 * k, 0); },   // hand in front of the face, head bowed
    shrug: (c, t, k) => { LA(c).rotation.set(-.5 * k, 0, .9 * k); RA(c).rotation.set(-.5 * k, 0, -.9 * k); HD(c).rotation.z = .15 * k; },
    think: (c, t, k) => { RA(c).rotation.set(-1.95 * k, 0, .05 * k); LA(c).rotation.set(-.7 * k, 0, -.1 * k); HD(c).rotation.set(-.15 * k, -.25 * k, .12 * k); },
    scared: (c, t, k) => { const s = Math.sin(t * 30) * .03; LA(c).rotation.set(-1.9 * k, 0, -.3 * k + s); RA(c).rotation.set(-1.9 * k, 0, .3 * k - s); c.J.Torso.rotation.x = -.12 * k; },
    cry: (c, t, k) => { const s = Math.sin(t * 9) * .04; LA(c).rotation.set((-2.2 + s) * k, 0, .06 * k); RA(c).rotation.set((-2.2 - s) * k, 0, -.06 * k); HD(c).rotation.x = .4 * k; },   // hands in front of the face, shoulders shaking
    hold: (c, t, k) => { LA(c).rotation.set(-1.25 * k, 0, -.25 * k); RA(c).rotation.set(-1.25 * k, 0, .25 * k); },
    give: (c, t, k) => { RA(c).rotation.set(-1.4 * k, 0, .1 * k); LA(c).rotation.set(-1.4 * k, 0, -.1 * k); c.J.Torso.rotation.x = .12 * k; },
    talk: (c, t, k) => { RA(c).rotation.set((-.6 + Math.sin(t * 5) * .3) * k, 0, -.15 * k); LA(c).rotation.set((-.3 + Math.sin(t * 4 + 1) * .2) * k, 0, .1 * k); HD(c).rotation.y = Math.sin(t * 2) * .12 * k; },
    jump: (c, t, k) => hop(c, (t % 1.1) / 1.1, 1.8 * k),   // one real hop (crouch, air, land) per 1.1 s; for a single jump use lib.hop(c, u)
    sitFloor: (c, t, k) => { LL(c).rotation.x = RL(c).rotation.x = -PI / 2 * k; c.body.position.y = -1.5 * k; LA(c).rotation.x = RA(c).rotation.x = -.4 * k; },
    kneel: (c, t, k) => { LL(c).rotation.x = RL(c).rotation.x = PI / 2 * k; c.body.position.y = -1.5 * k; },   // on both knees, shins behind
    run: (c, t, k) => { const s = Math.sin(t * 10); LA(c).rotation.x = s * 1.25 * k; RA(c).rotation.x = -s * 1.25 * k; LL(c).rotation.x = -s * 1.1 * k; RL(c).rotation.x = s * 1.1 * k; c.body.position.y = Math.abs(Math.cos(t * 10)) * .35 * k; c.J.Torso.rotation.x = .15 * k; },
    sneak: (c, t, k) => { const s = Math.sin(t * 4); LL(c).rotation.x = -s * .45 * k; RL(c).rotation.x = s * .45 * k; LA(c).rotation.set(-.9 * k, 0, .2 * k); RA(c).rotation.set(-.9 * k, 0, -.2 * k); c.body.position.y = -.35 * k; c.J.Torso.rotation.x = .3 * k; HD(c).rotation.x = -.25 * k; },
    lookBack: (c, t, k) => { HD(c).rotation.y = 1.1 * k; c.J.Torso.rotation.y = .25 * k; },
  };
  function pose(c, name, t = 0, k = 1) { const f = POSES[name]; if (!f) throw new Error('unknown pose ' + name + ' (have: ' + Object.keys(POSES).join(', ') + ')'); f(c, t, k); }


  // ======================= real movement (no running on the spot) =======================
  // walkTo(c, [x0,z0], [x1,z1], u, {gait, y}) : u = 0..1 progress (e.g. clamp01(t / D)). The character really travels, eases in/out,
  // faces where it goes, and the leg cycle follows the distance covered, so feet never slide. At u >= 1 it stands (idle).
  const STRIDE = { walk: 5.2, run: 7.4, sneak: 3.2 };
  function walkTo(c, a, b, u, { gait = 'walk', y = 0, face = true } = {}) {
    const k = ease(Math.min(1, Math.max(0, u))), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    c.root.position.set(a[0] + dx * k, y, a[1] + dz * k); if (face && L > .01) c.root.rotation.y = Math.atan2(dx, dz);
    if (u >= 1 || L < .01) { E.idle(c, u * 3); return; }
    const ph = (L * k) / STRIDE[gait] * PI * 2;
    if (gait === 'run') E.run(c, ph); else if (gait === 'sneak') { pose(c, 'sneak', 0); const s = Math.sin(ph); LL(c).rotation.x = -s * .45; RL(c).rotation.x = s * .45; }
    else { E.walk(c, ph, .7); c.body.position.y = Math.abs(Math.cos(ph)) * .12; }
  }
  // hop(c, u, h): one jump over u = 0..1: crouch (0-.2), air (.2-.8), land (.8-1). Optional travel: call walkTo first with face, then hop.
  function hop(c, u, h = 1.8) {
    const crouch = u < .2 ? Math.sin(u / .2 * PI / 2) : u > .8 ? Math.sin((1 - u) / .2 * PI / 2) : 0;
    const air = u > .2 && u < .8 ? (u - .2) / .6 : -1;
    c.body.position.y = air >= 0 ? 4 * h * air * (1 - air) : -.35 * crouch;
    const arms = air >= 0 ? -2.6 * Math.sin(air * PI) : .5 * crouch;
    LA(c).rotation.set(arms, 0, .3); RA(c).rotation.set(arms, 0, -.3);
    LL(c).rotation.x = air >= 0 ? -.4 * Math.sin(air * PI) : -.3 * crouch; RL(c).rotation.x = air >= 0 ? .25 * Math.sin(air * PI) : -.3 * crouch;
    c.J.Torso.rotation.x = .25 * crouch;
  }

  // ======================= alive faces =======================
  // speak(c, t, mood): mouth flaps between 'talk' and the mood face while the character speaks (use on the speaker in dialogue lines).
  function speak(c, t, mood = 'happy') { c.face(Math.sin(t * 21) + Math.sin(t * 13.7) > .2 ? 'talk' : mood); HD(c).rotation.x += Math.sin(t * 6) * .04; }
  // react(c, t, at, face): the moment a feeling hits (at = seconds into the shot): face switches, the body jolts (stretch + head snap), then settles.
  function react(c, t, at, face) { if (t < at) return false; if (face) c.face(face); const a = Math.max(0, 1 - (t - at) / .35);
    if (a > 0) { const w = Math.sin((t - at) / .35 * PI) * a; c.root.scale.set(1 - .05 * w, 1 + .09 * w, 1 - .05 * w); HD(c).rotation.x -= .25 * w; } return true; }
  // emote(c, kind, t, k): floating sign above the head that pops in: '!', '?', 'heart', 'anger', 'sweat', 'sparkle', 'note', 'zzz', or 'tears' (drops from the eyes).
  const emoTex = {};
  const drawEmo = kind => emoTex[kind] || (emoTex[kind] = canvasTex(128, 128, (g, W, H) => { g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#111';
    const fillText = (s, col) => { g.font = 'bold 104px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(s, 64, 70); g.fillStyle = col; g.fillText(s, 64, 70); };
    if (kind === '!') fillText('!', '#ff3030'); else if (kind === '?') fillText('?', '#ffd21a'); else if (kind === 'note') fillText('♪', '#6ad0ff'); else if (kind === 'zzz') { g.font = 'bold 60px sans-serif'; g.fillStyle = '#9ad0ff'; g.strokeText('Z z', 64, 64); g.fillText('Z z', 64, 64); }
    else if (kind === 'heart') { g.beginPath(); g.moveTo(64, 112); g.bezierCurveTo(4, 70, 14, 12, 64, 40); g.bezierCurveTo(114, 12, 124, 70, 64, 112); g.stroke(); g.fillStyle = '#ff3a6a'; g.fill(); }
    else if (kind === 'anger') { g.strokeStyle = '#e02020'; g.lineWidth = 16; for (const [a, b] of [[0, 1], [PI / 2, 1], [PI, 1], [PI * 1.5, 1]]) { g.beginPath(); g.arc(64 + Math.cos(a + PI / 4) * 30, 64 + Math.sin(a + PI / 4) * 30, 22, a + PI * .75, a + PI * 1.25 + .6); g.stroke(); } }
    else if (kind === 'sweat' || kind === 'tear') { g.beginPath(); g.moveTo(64, 10); g.bezierCurveTo(30, 60, 30, 112, 64, 112); g.bezierCurveTo(98, 112, 98, 60, 64, 10); g.stroke(); g.fillStyle = '#5ac8ff'; g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(54, 80, 9, 0, 7); g.fill(); }
    else if (kind === 'sparkle') { g.fillStyle = '#ffe23a'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 18 : 58, a = i / 8 * PI * 2; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.stroke(); g.fill(); } }));
  function emoSprites(c) { if (!c._emo) { c._emo = [0, 1, 2].map(() => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: drawEmo('!'), depthTest: true })); m.visible = false; scene.add(m); return m; }); } return c._emo; }
  function emote(c, kind, t, k = 1) {
    const [m, m2, m3] = emoSprites(c); c.root.updateMatrixWorld(true); const hd = new THREE.Vector3(); HD(c).getWorldPosition(hd);
    if (kind === 'tears') { for (const [i, sx] of [[0, -.28], [1, .28]]) { const d = [m, m2][i]; d.material.map = drawEmo('tear'); d.visible = true;
        const f = ((t * 1.6) + i * .5) % 1, p = new THREE.Vector3(sx, 1.45 - f * 1.1, .7); HD(c).localToWorld(p); d.position.copy(p); d.scale.setScalar(.38 * k); } return; }
    const pop = Math.min(1, t / .18), sc = (pop < 1 ? pop * 1.25 : 1 + Math.max(0, .25 - (t - .18) * 1.5)) * k;
    m.material.map = drawEmo(kind); m.material.needsUpdate = true; m.visible = true;
    const off = kind === 'sweat' ? new THREE.Vector3(.8, 1.7, .4) : new THREE.Vector3(.85, 2.6 + Math.sin(t * 4) * .08, 0); HD(c).localToWorld(off); m.position.copy(off);
    m.scale.setScalar((kind === 'sweat' ? .6 : 1.1) * sc); if (kind === 'sweat') m.position.y -= (t % 1.2) * .3;
  }

  // ======================= real motion capture (Mixamo, retargeted to R6 by tools/anim_convert.py) =======================
  // lib.anim(c, 'Talking_2', t, opts) plays a recorded human motion on an R6 character (60 fps data, interpolated). Names: see
  // assets/anim/index.json (lib.ANIMS lists them). opts: speed (1), mirror (false: left/right swapped), loop (true), inPlace (false: keep the
  // recorded hip travel), k (1: blend weight over the pose already set, e.g. to cross-fade two clips), ground (true: feet never sink into the floor),
  // offset (seconds into the clip). Returns the hip offset {x, y, z} (root motion, in the character's own frame).
  // Use it INSTEAD of hand-made poses for people: standing, talking, walking, sitting, reacting. Faces still come from c.face()/react().
  const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _va = new THREE.Vector3(), _vb = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0);
  const ANIMS = E.ANIM || {};
  function sampleQ(arr, i0, i1, a, mir, out) { _qa.fromArray(arr, i0 * 4); _qb.fromArray(arr, i1 * 4); out.copy(_qa).slerp(_qb, a); if (mir) { out.y = -out.y; out.z = -out.z; } return out; }
  function sampleV(arr, i0, i1, a, mir, out) { _va.fromArray(arr, i0 * 3); _vb.fromArray(arr, i1 * 3); out.copy(_va).lerp(_vb, a); if (mir) out.x = -out.x; return out; }
  const _q = new THREE.Quaternion(), _d = new THREE.Vector3(), _h = new THREE.Vector3(), _tq = new THREE.Quaternion();
  // R6 shoulders are as wide as the torso, so a relaxed human arm (hand beside the thigh, elbow bent) would stick out and forward on a straight
  // R6 brick. CORR turns the recorded relaxed-arm direction (mean of Breathing_Idle) into straight down; gestures keep their shape around it.
  const CORR = { L: new THREE.Quaternion(), R: new THREE.Quaternion() };
  if (ANIMS.Breathing_Idle) for (const [side, key] of [['L', 'la'], ['R', 'ra']]) { const a = ANIMS.Breathing_Idle[key], N = a.length / 3, m = new THREE.Vector3();
    for (let i = 0; i < N; i++) m.x += a[i * 3], m.y += a[i * 3 + 1], m.z += a[i * 3 + 2]; m.normalize(); CORR[side].setFromUnitVectors(m, DOWN); }
  function setQ(j, q, k) { if (k >= 1) j.quaternion.copy(q); else j.quaternion.slerp(q, k); }
  function anim(c, name, t, { speed = 1, mirror = false, loop = true, inPlace = false, k = 1, ground = true, offset = 0 } = {}) {
    const A = ANIMS[name]; if (!A) throw new Error('unknown animation ' + name + ' (have: ' + Object.keys(ANIMS).join(', ') + ')');
    const n = A.frames; let f = Math.max(0, (t + offset) * 60 * speed);
    if (loop) f = f % (n - 1); else f = Math.min(f, n - 1);
    const i0 = Math.floor(f), i1 = Math.min(n - 1, i0 + 1), a = f - i0;
    sampleQ(A.t, i0, i1, a, mirror, _tq); setQ(c.J.Torso, _tq, k);
    sampleQ(A.hd, i0, i1, a, mirror, _q); setQ(HD(c), _q, k);
    const limbs = mirror ? [['ra', LA(c)], ['la', RA(c)], ['rl', LL(c)], ['ll', RL(c)]] : [['la', LA(c)], ['ra', RA(c)], ['ll', LL(c)], ['rl', RL(c)]];
    for (const [key, j] of limbs) { sampleV(A[key], i0, i1, a, mirror, _d).normalize();
      if (j === LA(c)) _d.applyQuaternion(CORR.L); else if (j === RA(c)) _d.applyQuaternion(CORR.R);
      _q.setFromUnitVectors(DOWN, _d); setQ(j, _q, k); }
    sampleV(A.h, i0, i1, a, mirror, _h); if (inPlace) { _h.x = 0; _h.z = 0; }
    // hips follow the recording: the torso pivots at its centre (y=3), so place the body so that the torso's bottom sits at the recorded hip point
    const tb = new THREE.Vector3(0, -1, 0).applyQuaternion(c.J.Torso.quaternion);
    const bx = _h.x - tb.x, by = 2 + _h.y - 3 - tb.y, bz = _h.z - tb.z;
    if (k >= 1) c.body.position.set(bx, by, bz); else c.body.position.lerp(new THREE.Vector3(bx, by, bz), k);
    if (ground) { c.root.updateMatrixWorld(true); let low = Infinity; for (const L of [LL(c), RL(c)]) { const p = new THREE.Vector3(0, -2, 0).applyMatrix4(L.matrixWorld); low = Math.min(low, p.y - c.root.position.y); }
      if (low < 0) c.body.position.y -= low; }
    return { x: _h.x, y: _h.y, z: _h.z };
  }
  // walkTo with recorded legs: travels from a to b over u = 0..1 (eased), faces where it goes, and the clip advances by the distance covered
  // (clip stride from the data), so the feet never slide. gait: 'Walking' | 'Running' | 'Running_1' | 'Injured_Walking' ... (any in-place cycle)
  function walkClip(c, a, b, u, { clip = 'Walking', ground = true, face = true } = {}) {
    const kk = ease(Math.min(1, Math.max(0, u))), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    c.root.position.set(a[0] + dx * kk, c.root.position.y, a[1] + dz * kk); if (face && L > .01) c.root.rotation.y = Math.atan2(dx, dz);
    const A = ANIMS[clip], stride = (A && A.stride) || 4; const cyc = (L * kk) / stride;
    return anim(c, clip, cyc * (A.frames - 1) / 60, { inPlace: true, ground });
  }

  // ======================= anti-clipping (runs on every visible character before each frame, see common.js draw) =======================
  // R6 arms are straight bricks. unclip() checks each arm against this character's own torso, head and legs AND against every other visible
  // character (torso, head, legs, arms); while an arm is inside something it is swung outward/back in small steps until it is clear.
  const _inv = new THREE.Matrix4(), _p = new THREE.Vector3(), _q2 = new THREE.Vector3();
  const BOXES = [{ c: [0, 0, 0], h: [1, 1, .5] }, { c: [0, 1.55, 0], h: [.62, .62, .62] }];   // torso, head (Torso joint frame)
  const LIMB = [{ c: [0, -1, 0], h: [.5, 1, .5] }];                                           // a leg in its own joint frame
  const ARMB = (s) => [{ c: [s * .5, -.5, 0], h: [.5, 1, .5] }];                                // an arm in its own joint frame
  const ARM_PTS = [.3, -.2, -.7, -1.2, -1.45];
  const inBoxes = (pw, M, boxes, r) => { _inv.copy(M).invert(); _q2.copy(pw).applyMatrix4(_inv);
    for (const B of boxes) if (Math.abs(_q2.x - B.c[0]) < B.h[0] + r && Math.abs(_q2.y - B.c[1]) < B.h[1] + r && Math.abs(_q2.z - B.c[2]) < B.h[2] + r) return true; return false; };
  function solids(c, self) {   // [matrixWorld, boxes] list that c's arms must stay out of
    const out = [];
    if (self) { const hk = c._headK || 1; out.push([c.J.Torso.matrixWorld, hk === 1 ? BOXES : [BOXES[0], { c: [0, 1 + .55 * hk, 0], h: [.62 * hk, .62 * hk, .62 * hk] }]]); out.push([LL(c).matrixWorld, LIMB]); out.push([RL(c).matrixWorld, LIMB]); return out; }
    for (const o of Object.values(E.C)) { if (o === c || !o.root.visible || !o.J.Torso) continue;
      if (o.root.position.distanceTo(c.root.position) > 9) continue;
      o.root.updateMatrixWorld(true);
      out.push([o.J.Torso.matrixWorld, BOXES], [LL(o).matrixWorld, LIMB], [RL(o).matrixWorld, LIMB], [LA(o).matrixWorld, ARMB(1)], [RA(o).matrixWorld, ARMB(-1)]); }
    return out; }
  function armHits(c, arm, s, list, r, pts = ARM_PTS) {
    for (const y of pts) { _p.set(s * .5, y, 0).applyMatrix4(arm.matrixWorld); for (const [M, bx] of list) if (inBoxes(_p, M, bx, r)) return true; }
    return false; }
  // swing an arm outward about the torso's forward axis (works whatever the arm's current orientation is, e.g. after aimArm)
  const _sq = new THREE.Quaternion(), _sz = new THREE.Vector3(0, 0, 1), _sx = new THREE.Vector3(1, 0, 0);
  const swingOut = (arm, s, a) => { _sq.setFromAxisAngle(_sz, s * a); arm.quaternion.premultiply(_sq); arm.updateMatrixWorld(true); };
  const swingFwd = (arm, a) => { _sq.setFromAxisAngle(_sx, -a); arm.quaternion.premultiply(_sq); arm.updateMatrixWorld(true); };
  const LOWER = [-.7, -1.2, -1.45];   // forearm + hand: these must never be inside the own body (the shoulder end may touch it)
  function armsTouch(c) { const L = LA(c), Rr = RA(c);
    for (const y of ARM_PTS) { _p.set(.5, y, 0).applyMatrix4(L.matrixWorld); for (const y2 of ARM_PTS) { _q2.set(-.5, y2, 0).applyMatrix4(Rr.matrixWorld); if (_p.distanceTo(_q2) < .95) return true; } } return false; }
  function unclip(c) {
    if (!c.root.visible || !c.J.Torso || c.noUnclip) return; c.root.updateMatrixWorld(true);
    const own = solids(c, true), others = solids(c, false);
    for (const [arm, s] of [[LA(c), 1], [RA(c), -1]]) {
      // hand/forearm inside the own torso or head: if the hand is in front of the body, bring it further forward, else swing it outward
      let n = 0; while (n++ < 30 && armHits(c, arm, s, [own[0]], .42, LOWER)) swingOut(arm, s, .05);
      n = 0; while (n++ < 24 && armHits(c, arm, s, own.slice(1), .4, LOWER)) swingOut(arm, s, .05);
      n = 0; while (n++ < 30 && others.length && armHits(c, arm, s, others, .15)) { swingOut(arm, s, .04); }
    }
    let n = 0; while (n++ < 16 && armsTouch(c)) { swingOut(LA(c), 1, .04); swingOut(RA(c), -1, .04); c.root.updateMatrixWorld(true); }
  }

  // ======================= shot helpers =======================
  // cut(t, D, f0, f1, f2): splits the line into equal parts, calls fi(localT, localD) for the active part -> a cut every D/n seconds
  const cut = (t, D, ...fs) => { const n = fs.length, i = Math.min(n - 1, Math.floor(t / D * n)); fs[i](t - i * D / n, D / n); };
  // cutAt(t, D, [0.4, 0.75], f0, f1, f2): same with chosen split points (fractions of D)
  const cutAt = (t, D, at, ...fs) => { const k = t / D; let i = at.findIndex(a => k < a); if (i < 0) i = fs.length - 1; const a0 = i ? at[i - 1] : 0, a1 = at[i] ?? 1; fs[i](t - a0 * D, (a1 - a0) * D); };
  const glide = (t, D, a, b, target, fov = 50) => { E.camera.fov = fov; E.camera.updateProjectionMatrix(); cam(v3(a, b, ease(t / D)), target); };
  // frame a character: medium shot (head + torso) from a direction; dist ~ 7 = medium close, 11 = medium, 16 = full body
  const shotOn = (t, D, c, { dist = 9, yaw = 0, h = 4.2, look = 3.6, push = .8, side = 0, fov = 50 } = {}) => {
    const p = c.root.position, a = c.root.rotation.y + yaw, dx = Math.sin(a), dz = Math.cos(a), sx = Math.cos(a) * side, sz = -Math.sin(a) * side;
    const P = d => [p.x + dx * d + sx, p.y + h, p.z + dz * d + sz]; glide(t, D, P(dist), P(dist - push), [p.x + sx * .3, p.y + look, p.z + sz * .3], fov); };


  // ======================= ref4 look (Çınar 2026-12-27): close wide-angle camera that never stops moving =======================
  // hero(t, D, c, {...}): camera 4-6 studs from the character's chest, slightly LOW, wide lens (fov ~70), always moving.
  //   move: 'in' (fast push in, default) | 'out' (pull back to reveal) | 'orbit' (swing round) | 'rise' (crane up) | 'still'
  //   dist: final distance (4 = face+chest fills the frame, 6 = head to knees, 9 = full body + place); amt: how far it travels
  //   yaw: angle around the character (0 = in front, .5 = three-quarter); side: shift left/right; roll: dutch tilt (radians, ±.12)
  const easeOut = u => { u = Math.min(1, Math.max(0, u)); return 1 - (1 - u) * (1 - u); };
  const hero = (t, D, c, { dist = 4.6, amt = 2.4, yaw = 0, h = 3.3, look = 3.9, fov = 70, move = 'in', side = 0, roll = 0 } = {}) => {
    const p = c.root.position, k = easeOut(t / D);
    let d = dist, ang = c.root.rotation.y + yaw, hh = h;
    if (move === 'in') d = dist + amt * (1 - k); else if (move === 'out') d = dist + amt * k;
    else if (move === 'orbit') ang += (k - .5) * .7; else if (move === 'rise') hh = h - 1.2 + 2.4 * k;
    const sx = Math.cos(ang) * side, sz = -Math.sin(ang) * side;
    E.camera.fov = fov; E.camera.updateProjectionMatrix();
    cam([p.x + Math.sin(ang) * d + sx, p.y + hh, p.z + Math.cos(ang) * d + sz], [p.x + sx * .25, p.y + look, p.z + sz * .25]);
    if (roll) E.camera.rotateZ(roll * (move === 'still' ? 1 : (1 - .4 * k)));
    clearLens(c);
  };
  // clearLens(c, keep): hide every other character the camera is inside of, or who stands between the lens and c
  function clearLens(c, keep = null) {
    const p = c.root.position;
    for (const o of Object.values(E.C)) { if (o === c || o === keep || !o.root.visible) continue; const q = o.root.position;
      const dx = E.camera.position.x - q.x, dz = E.camera.position.z - q.z; if (dx * dx + dz * dz < 3.2 * 3.2) { o.root.visible = false; continue; }
      // also anyone standing between the lens and the hero (would block the shot with a giant arm/torso)
      const cx = E.camera.position.x, cz = E.camera.position.z, tx = p.x - cx, tz = p.z - cz, L2 = tx * tx + tz * tz, u = ((q.x - cx) * tx + (q.z - cz) * tz) / L2;
      if (u > 0 && u < 1) { const ex = cx + tx * u - q.x, ez = cz + tz * u - q.z; if (ex * ex + ez * ez < 2.6 * 2.6) o.root.visible = false; } }
  }
  // wideMove(t, D, from, to, target, fov): any camera move with the same punchy ease-out (for places / several characters)
  const wideMove = (t, D, a, b, target, fov = 62) => { E.camera.fov = fov; E.camera.updateProjectionMatrix(); cam(v3(a, b, easeOut(t / D)), target); };
  // bigHead(c, 1.3): cartoon proportions like the popular videos (bigger head + face, grows up from the neck). Call once in setup.
  const bigHead = (c, k = 1.3) => { const h = HD(c); h.scale.setScalar(k); c._headK = k; };
  // chestText(c, '95%', '#38ff5a'): big glowing text printed on a character's chest (the premise shown ON the character). '' hides it.
  const chestText = (c, text, color = '#38ff5a') => {
    if (!c._chest) {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const tx = new E.THREE.CanvasTexture(cv); tx.colorSpace = E.THREE.SRGBColorSpace;
      const m = new E.THREE.Mesh(new E.THREE.PlaneGeometry(1.95, 1.22), new E.THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false }));
      m.position.set(0, .1, .515); c.J.Torso.add(m); c._chest = { cv, tx, m, key: '' };
    }
    const ch = c._chest, key = text + color; ch.m.visible = !!text; if (!text || ch.key === key) return; ch.key = key;
    const g = ch.cv.getContext('2d'); g.clearRect(0, 0, 512, 320); let fs = 230; g.font = `900 ${fs}px Montserrat, Arial Black, sans-serif`;
    while (g.measureText(text).width > 490 && fs > 60) { fs -= 10; g.font = `900 ${fs}px Montserrat, Arial Black, sans-serif`; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = fs * .12; g.strokeStyle = '#111'; g.strokeText(text, 256, 168);
    g.shadowColor = color; g.shadowBlur = 30; g.fillStyle = color; g.fillText(text, 256, 168); ch.tx.needsUpdate = true;
  };



  // ======================= pro camera language from the hit videos (Çınar 2026-12-28: "fast cuts, angles like the video that blew up") =======================
  // fast(t, D, ...shots): the line is cut into pieces of ~1 s (at least one per shot given); shots are used in order and repeat if the line is long.
  const fast = (t, D, ...fs) => { const n = Math.max(fs.length, Math.round(D / 1.0)), i = Math.min(n - 1, Math.floor(t / D * n)); fs[i % fs.length](t - i * D / n, D / n, i); };
  // angle(t, D, c, kind, o): ready-made angles. Every one moves (no static frame).
  //  low   : low wide-angle hero, camera at knee height looking up at the chest, pushes in (the hit videos' main angle)
  //  face  : huge face filling the frame, fast push in (for reactions)
  //  wide  : full body + the place behind, low, pulls back (shows where we are)
  //  high  : from above and in front, looking down on the character (small, lonely, or to show what's on a table)
  //  side  : profile, follows a walk or a reach (o.dir = 1 / -1 picks the side)
  //  ots   : over the shoulder of o.from (blurred in the foreground) onto c — for any two people facing each other
  //  pov   : from c's eyes onto o.at (a world point) — what the character sees
  //  dutch : tilted low angle for shock / something is wrong
  //  hand  : close on an object or hand at o.at (world point), slight orbit
  const _ca = new THREE.Vector3(), _cb = new THREE.Vector3();
  function angle(t, D, c, kind = 'low', o = {}) {
    const p = c.root.position, yaw = c.root.rotation.y + (o.yaw || 0), k = 1 - Math.pow(1 - Math.min(1, Math.max(0, t / D)), 2);
    const fx = Math.sin(yaw), fz = Math.cos(yaw), sx = Math.cos(yaw), sz = -Math.sin(yaw);   // forward, side (character's left)
    const at = (d, side, h, lh, fov) => { E.camera.fov = fov; E.camera.updateProjectionMatrix(); cam([p.x + fx * d + sx * side, p.y + h, p.z + fz * d + sz * side], [p.x + sx * side * .2, p.y + lh, p.z + sz * side * .2]); };
    if (kind === 'low') return hero(t, D, c, { dist: o.dist ?? 4.8, amt: 2.2, h: 1.9, look: 4.4, fov: 74, yaw: o.yaw || 0, move: o.move || 'in', side: o.side || 0 });
    if (kind === 'face') return hero(t, D, c, { dist: (o.dist ?? 3.5), amt: 1.6, h: 4.6, look: 4.5, fov: 55, yaw: o.yaw || 0, move: 'in' });
    if (kind === 'dutch') return hero(t, D, c, { dist: 4.2, amt: 1.8, h: 2.4, look: 4.4, fov: 72, yaw: o.yaw || .35, roll: o.roll || .16 });
    if (kind === 'wide') { window.DOF = .5; return hero(t, D, c, { dist: (o.dist ?? 11) , amt: -2.5, h: 1.6, look: 3.6, fov: 70, yaw: o.yaw || .25, move: 'in' }); }
    if (kind === 'high') { at(5.5 - 1.2 * k, 0, 10.5 - 1.5 * k, 2.6, 62); return clearLens(c); }
    if (kind === 'side') { const s = (o.dir || 1) * (6.5 - .8 * k); E.camera.fov = 60; E.camera.updateProjectionMatrix();
      cam([p.x + sx * s + fx * (1.2 + k), p.y + 3.6, p.z + sz * s + fz * (1.2 + k)], [p.x + fx * .8, p.y + 3, p.z + fz * .8]); return clearLens(c); }
    if (kind === 'ots') { const b = o.from.root.position; _ca.set(p.x - b.x, 0, p.z - b.z).normalize(); _cb.set(-_ca.z, 0, _ca.x);
      const ss = o.shoulder ?? 2.1; E.camera.fov = 58; E.camera.updateProjectionMatrix();
      cam([b.x - _ca.x * (3.0 - .5 * k) + _cb.x * ss, b.y + 5.0, b.z - _ca.z * (3.0 - .5 * k) + _cb.z * ss], [p.x, p.y + 4.1, p.z]); return clearLens(c, o.from); }
    if (kind === 'pov') { HD(c).updateMatrixWorld(true); const e = new THREE.Vector3(0, 1.6, .7); HD(c).localToWorld(e); E.camera.fov = 62; E.camera.updateProjectionMatrix(); c.root.visible = false;
      return cam([e.x, e.y, e.z], [o.at.x, o.at.y, o.at.z]); }
    if (kind === 'hand') { const P = o.at, a = yaw + .6 + k * .3, d = 3.2 - .6 * k; E.camera.fov = 55; E.camera.updateProjectionMatrix();
      cam([P.x + Math.sin(a) * d, P.y + 1.4, P.z + Math.cos(a) * d], [P.x, P.y, P.z]); return clearLens(c); }
    throw new Error('unknown angle ' + kind);
  }

  // ======================= backdrop: a town around every outdoor place (Çınar 2026-12-28: "there is no background") =======================
  // backdrop(group, {cx, cz, r0, r1, n, seed, tall}): ring of buildings (apartment blocks, shops, towers with lit window grids), trees and
  // hills between radius r0 and r1 around (cx, cz) in the group's space. With depth of field it reads as a real town behind the characters.
  const facadeTex = {};
  function facade(kind) { return facadeTex[kind] || (facadeTex[kind] = canvasTex(256, 512, (g, W, H) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); const cols = kind === 'tower' ? 6 : 4, rows = kind === 'tower' ? 16 : 8, mw = W / cols, mh = H / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const lit = hash(i * 7 + j * 13 + (kind === 'tower' ? 3 : 0)) > .78;
      g.fillStyle = '#6d7a86'; g.fillRect(i * mw + mw * .16, j * mh + mh * .18, mw * .68, mh * .6);
      g.fillStyle = lit ? '#ffe8b0' : (hash(i + j * 3.3) > .5 ? '#9fc4e0' : '#86aac8'); g.fillRect(i * mw + mw * .2, j * mh + mh * .22, mw * .6, mh * .52);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(i * mw + mw * .2, j * mh + mh * .22, mw * .6, mh * .08); }
    g.fillStyle = 'rgba(0,0,0,.08)'; for (let j = 0; j < rows; j++) g.fillRect(0, j * mh, W, 3); })); }
  const BCOL = [0xf2e6d0, 0xd9c2a8, 0xbcd0e0, 0xe8c4b8, 0xcfe0c8, 0xf4f0e8, 0xc8b8d8, 0xe0d0a0, 0x9fb4c8];
  function backdrop(g, { cx = 0, cz = 0, r0 = 70, r1 = 140, n = 46, seed = 1, tall = 1, arc = [0, PI * 2] } = {}) {
    const grp = new THREE.Group(); grp.position.set(cx, 0, cz); g.add(grp);
    for (let i = 0; i < n; i++) {
      const a = arc[0] + (arc[1] - arc[0]) * (i + hash(i * 3 + seed) * .6) / n, r = r0 + hash(i * 5 + seed * 7) * (r1 - r0);
      const kind = hash(i * 11 + seed) > .62 ? 'tower' : 'block', w = 12 + hash(i * 2 + seed) * 14, d = 10 + hash(i * 9 + seed) * 10;
      const h = (kind === 'tower' ? 34 + hash(i * 4 + seed) * 50 : 12 + hash(i * 6 + seed) * 16) * tall;
      const t = facade(kind).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w / 10)), Math.max(1, Math.round(h / (kind === 'tower' ? 26 : 13))));
      const m = new THREE.MeshStandardMaterial({ map: t, color: BCOL[(i + seed) % BCOL.length], roughness: .8 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [m, m, std(0x8a8a8a), m, m, m]); b.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r); b.rotation.y = -a + PI / 2;
      b.castShadow = false; b.receiveShadow = true; grp.add(b);
      if (kind === 'block') { const roof = box(w + .6, .8, d + .6, std(0x5a5f6a), 0, h / 2 + .4, 0, b, false); }
      if (hash(i * 13 + seed) > .4) tree(grp, [Math.cos(a + .04) * (r - 12), 0, Math.sin(a + .04) * (r - 12)], 1.4 + hash(i) * .8, i + seed * 50);
    }
    // soft green hills far away so the horizon is never empty
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + seed, r = r1 + 60; const hill = new THREE.Mesh(new THREE.SphereGeometry(60 + hash(i + 2) * 40, 20, 10), std(0x7fae6a, { roughness: 1 }));
      hill.scale.y = .35; hill.position.set(Math.cos(a) * r, -8, Math.sin(a) * r); grp.add(hill); }
    return grp;
  }

  // ======================= whole-body hand animation (Çınar 2026-12-28) =======================
  // "Don't use the recorded clips (they don't fit one-block R6 limbs); animate it yourself, alive, with the WHOLE body: to pick something up,
  // walk up, look at it, lean in and step, reach the hand out, grab, straighten up with it." Every action below moves torso, legs, head and
  // both arms together, with anticipation before and overshoot/settle after, and keeps the feet on the ground (plant).
  const _wv1 = new THREE.Vector3(), _wv2 = new THREE.Vector3(), _wq1 = new THREE.Quaternion(), _wq2 = new THREE.Quaternion();
  const cl = u => Math.min(1, Math.max(0, u)), sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
  const seg = (u, a, b) => sm((u - a) / (b - a));                                   // 0 -> 1 between u = a and u = b
  const backOut = u => { u = cl(u); const k = 1.6; return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2); };   // overshoots then settles
  const seedOf = c => c._seed ?? (c._seed = hash(c.name.length * 13 + c.name.charCodeAt(0)) * 50);
  const HAND = s => _wv1.set(s * .5, -1.45, 0);                                       // hand point in an arm's joint frame (s = 1 left, -1 right)
  const handWorld = (c, side = 'R', out = new THREE.Vector3()) => { c.root.updateMatrixWorld(true); const s = side === 'L' ? 1 : -1;
    return out.copy(HAND(s)).applyMatrix4((side === 'L' ? LA(c) : RA(c)).matrixWorld); };
  // aimArm(c, 'L'|'R', worldPoint, k): rotate the arm so the hand points at / reaches toward a point (k blends from the current pose)
  function aimArm(c, side, P, k = 1) {
    if (k <= 0) return; const J = side === 'L' ? LA(c) : RA(c), s = side === 'L' ? 1 : -1;
    c.root.updateMatrixWorld(true); const T = c.J.Torso;
    _wv2.copy(P); T.worldToLocal(_wv2);
    if (_wv2.x * s < 1.5) _wv2.x = s * 1.5;              // reach on its own side: the hand goes straight forward to the target, never across the chest
    if (_wv2.z < .4) _wv2.z = .4;                        // and always somewhat in front of the body
    _wv2.sub(J.position).normalize();
    _wq2.setFromUnitVectors(_wv1.set(0, -1, 0), _wv2);   // the arm's centre line runs straight down from the shoulder (x offset stays .5)
    _wq1.copy(J.quaternion); J.quaternion.copy(_wq1.slerp(_wq2, cl(k)));
  }
  // lookAt(c, worldPoint, k): head turns (and the torso a little) to look at a point
  function lookAt(c, P, k = 1) {
    if (k <= 0) return; c.root.updateMatrixWorld(true); _wv2.copy(P); c.J.Torso.worldToLocal(_wv2); _wv2.y -= 1.5;
    const yaw = Math.max(-1.1, Math.min(1.1, Math.atan2(_wv2.x, _wv2.z))), pit = Math.max(-.6, Math.min(.7, -Math.atan2(_wv2.y, Math.hypot(_wv2.x, _wv2.z))));
    HD(c).rotation.y += yaw * .8 * k; HD(c).rotation.x += pit * k; c.J.Torso.rotation.y += yaw * .2 * k;
  }
  // lean(c, fwd, side): bend the upper body (legs stay vertical, feet stay planted — call plantFeet() after all joints are set)
  function lean(c, fwd = 0, side = 0) { c.J.Torso.rotation.x += fwd; c.J.Torso.rotation.z += side; LL(c).rotation.x -= fwd; RL(c).rotation.x -= fwd; LL(c).rotation.z -= side; RL(c).rotation.z -= side; }
  // plantFeet(c): move the body so the lowest foot touches the ground and the feet stay under the character (no floating, no sinking)
  function plantFeet(c, keepXZ = true) {
    const ground = c.root.position.y;
    for (let it = 0; it < 2; it++) {
      c.root.updateMatrixWorld(true); let minY = 1e9, ax = 0, az = 0;
      for (const L of [LL(c), RL(c)]) for (const [x, z] of [[0, .45], [0, -.45]]) {
        _wv1.set(L === LL(c) ? .5 * 0 : 0, -2, z).applyMatrix4(L.matrixWorld); minY = Math.min(minY, _wv1.y);
        c.root.worldToLocal(_wv1); ax += _wv1.x / 4; az += _wv1.z / 4; }
      c.body.position.y -= (minY - ground) / c.root.scale.y;
      if (keepXZ) { c.body.position.x -= ax * .9; c.body.position.z -= az * .9; }
    }
  }
  // life(c, t, k): the idle "alive" layer: breathing, weight shift from foot to foot, small head looks, relaxed arms. Use it on everyone
  // who is not doing something else (instead of a frozen idle). k = energy (.5 calm .. 1.5 nervous).
  function life(c, t, k = 1) {
    const ph = t + seedOf(c), br = Math.sin(ph * 1.7), sh = Math.sin(ph * .55);
    c.J.Torso.rotation.x += br * .018 * k; c.J.Torso.rotation.z += sh * .035 * k; LL(c).rotation.z -= sh * .035 * k; RL(c).rotation.z -= sh * .035 * k;
    HD(c).rotation.y += (Math.sin(ph * .43) * .14 + Math.sin(ph * 1.13) * .04) * k; HD(c).rotation.x += Math.sin(ph * .71) * .05 * k;
    LA(c).rotation.z += (.07 + br * .015) * k; RA(c).rotation.z -= (.07 + br * .015) * k; LA(c).rotation.x += Math.sin(ph * .9) * .05 * k; RA(c).rotation.x += Math.sin(ph * .9 + 1) * .05 * k;
    c.body.position.y += br * .015;
  }
  // stride(c, ph, speed): lively walk cycle (arms swing opposite to legs, torso twists against the hips, head bobs, body rises twice per step)
  function stride(c, ph, sp = 1) {
    const s = Math.sin(ph), a = .55 + .45 * sp;
    LL(c).rotation.x = -s * a; RL(c).rotation.x = s * a; LA(c).rotation.x = s * a * .9; RA(c).rotation.x = -s * a * .9; LA(c).rotation.z = .06; RA(c).rotation.z = -.06;
    c.J.Torso.rotation.y = s * .1 * sp; HD(c).rotation.y = -s * .07 * sp; c.J.Torso.rotation.x = .04 + .1 * (sp - 1);
    c.body.position.y = Math.abs(Math.cos(ph)) * (.1 + .15 * (sp - 1)) - .05; HD(c).rotation.x = Math.cos(ph * 2) * .03;
  }
  // go(c, A, B, u, {run}): travel A -> B over u (eased start/stop), legs follow the distance (no sliding), leans into the start, settles at the end
  function go(c, A, B, u, { run = false, y = 0, face = true } = {}) {
    const k = ease(cl(u)), dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz);
    c.root.position.set(A[0] + dx * k, y, A[1] + dz * k); if (face && L > .01) c.root.rotation.y = Math.atan2(dx, dz);
    if (u >= 1 || L < .01) { const st = u >= 1 ? 0 : 1; return; }
    const sp = run ? 1.8 : 1, v = Math.sin(cl(u) * PI);                 // speed envelope 0 -> 1 -> 0
    stride(c, (L * k) / (run ? 7.4 : 5.2) * PI * 2, 1 + (sp - 1) * v);
    lean(c, (run ? .22 : .06) * v + .08 * Math.sin(cl(u) * PI * 2) * (run ? 1 : .5), 0);
  }
  // pickUp(c, item, u, {from, face, low}): the whole action over u = 0..1. item: an Object3D placed in the world (e.g. on a table).
  //   from = [x,z] where the walk starts (omit if already standing next to it). The hand really reaches the item: the character steps in,
  //   looks at it, leans (deeper if the item is low), reaches with the right hand while the left arm counterbalances, grabs, straightens up
  //   with a little overshoot and holds the item against the chest with both hands. Returns the phase name.
  function pickUp(c, item, u, { from = null, face = 'happy', side = 'R' } = {}) {
    item.updateMatrixWorld(true); const P = item.getWorldPosition(new THREE.Vector3());
    const yaw = c.root.rotation.y, stand = from ? null : [c.root.position.x, c.root.position.z];
    let v = u;
    if (from) { // the walk and the reach overlap: eyes find the item while walking, the hand starts going out during the last steps
      const dx = P.x - from[0], dz = P.z - from[1], L = Math.hypot(dx, dz), S = [P.x - dx / L * 2.2, P.z - dz / L * 2.2];
      const w = .46, o = .3; if (u < w) go(c, from, S, u / w); else { c.root.position.set(S[0], c.root.position.y, S[1]); c.root.rotation.y = Math.atan2(dx, dz); }
      if (u < o) { lookAt(c, P, seg(u, .1, o) * .7); return 'walk'; } v = (u - o) / (1 - o); }
    const low = cl((3.2 - (P.y - c.root.position.y)) / 3);              // 0 = item at chest height .. 1 = on the floor
    const look = seg(v, 0, .18), reach = seg(v, .15, .45) * (1 - seg(v, .5, .78)), grab = v >= .47, up = backOut((v - .5) / .35) * (v > .5 ? 1 : 0);
    const ant = Math.sin(cl(v / .16) * PI) * .07;                          // tiny lean back before reaching (anticipation)
    const R = side === 'R' ? RA(c) : LA(c), O = side === 'R' ? LA(c) : RA(c), sg = side === 'R' ? -1 : 1;
    // legs: step in with the reaching-side leg, back leg pushes
    const step = reach * (.35 + .35 * low); (side === 'R' ? RL(c) : LL(c)).rotation.x -= step; (side === 'R' ? LL(c) : RL(c)).rotation.x += step * .6;
    lean(c, -ant + reach * (.35 + .55 * low), sg * -.05 * reach);
    c.J.Torso.rotation.y += sg * .18 * reach;
    O.rotation.x += .3 * reach; O.rotation.z -= sg * .1 * reach;    // counterbalance arm swings a little back
    plantFeet(c);
    aimArm(c, side, P, reach);
    lookAt(c, P, look * (1 - up * .7));
    // lifting: the reaching arm comes up to "carry" height with a little overshoot, body straightens up
    if (up > 0) { const hk = cl(up); R.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.35, 0, 0)), hk); lean(c, -.06 * Math.sin(cl((v - .5) / .35) * PI), 0); plantFeet(c); }
    if (grab) { c._held = item; c.root.updateMatrixWorld(true); palm(c, item, side); }
    if (v > .46 && face) react(c, v * 3, .47 * 3, face);
    else if (v > .1 && v <= .46) c.face('neutral');
    if (v > .8) life(c, v * 6, .6);
    return grab ? (up >= 1 ? 'holding' : 'lift') : v > .15 ? 'reach' : 'look';
  }
  // carry(c, item, side): hold a small item on the palm: that arm forward and a bit down, the other arm relaxed (call after go()/life())
  function palm(c, item, side = 'R') { const p = handWorld(c, side); p.y += .32; const f = new THREE.Vector3(0, 0, .15).applyQuaternion(c.root.quaternion); p.add(f);
    if (item.parent && item.parent !== scene) item.parent.worldToLocal(p); item.position.copy(p); }
  function carry(c, item, side = 'R', k = 1) { const A = side === 'R' ? RA(c) : LA(c); A.rotation.set(-1.35 * k, 0, 0); c.root.updateMatrixWorld(true); palm(c, item, side); }
  // handOver(a, b, item, u): a holds the item out with both arms and a step toward b, b reaches for it, takes it at u = .5, pulls it to the chest.
  function handOver(a, b, item, u, { faceA = 'happy', faceB = 'shock' } = {}) {
    const ext = seg(u, 0, .4) * (1 - seg(u, .6, .9)), take = seg(u, .25, .5), got = u >= .5, hold = backOut((u - .5) / .4) * (u > .5 ? 1 : 0);
    const mid = a.root.position.clone().lerp(b.root.position, .5); mid.y = a.root.position.y + 2.6;
    // giver: steps in, leans, holds it out with the right hand; after the hand-off the arm drops back and the body relaxes
    lean(a, .2 * ext, 0); RL(a).rotation.x -= .3 * ext; LL(a).rotation.x += .15 * ext; LA(a).rotation.x += .3 * ext; plantFeet(a);
    if (!got) { carry(a, item, 'R', 1 - ext); aimArm(a, 'R', mid, ext); } else { aimArm(a, 'R', mid, ext); life(a, u * 6); }
    lookAt(a, b.root.position.clone().setY(mid.y + 2), 1);
    // receiver: reaches out as it comes, takes it, pulls it in with a little surprised lean back
    lean(b, .15 * take * (1 - cl(hold)) - .1 * Math.sin(cl((u - .5) / .4) * PI), 0); plantFeet(b);
    if (!got) { aimArm(b, 'R', mid, take); lookAt(b, mid, 1); }
    else { RA(b).quaternion.copy(new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.35, 0, 0))); aimArm(b, 'R', mid, 1 - cl(hold)); lookAt(b, mid, 1 - cl(hold) * .8); }
    b.root.updateMatrixWorld(true); a.root.updateMatrixWorld(true);
    if (!got) { carry(a, item, 'R', 0); aimArm(a, 'R', mid, Math.max(.6, ext)); a.root.updateMatrixWorld(true); palm(a, item, 'R'); } else palm(b, item, 'R');
    a.face(faceA); if (got) react(b, u * 3, 1.5, faceB);
  }
  // gesture(c, t, energy): talking body: beat gestures with alternating hands, torso turns into the beat, head nods, weight shifts
  function gesture(c, t, e = 1) {
    const ph = t + seedOf(c), b1 = Math.max(0, Math.sin(ph * 3.1)), b2 = Math.max(0, Math.sin(ph * 2.3 + 2));
    RA(c).rotation.x += (-.45 - .55 * b1) * e; RA(c).rotation.z += (-.1 - .3 * b1) * e; LA(c).rotation.x += (-.25 - .45 * b2) * e; LA(c).rotation.z += (.1 + .25 * b2) * e;
    c.J.Torso.rotation.y += (b1 - b2) * .12 * e; HD(c).rotation.x += (Math.sin(ph * 6.2) * .05 + b1 * .06) * e; lean(c, .05 * e + .03 * b1 * e, 0);
    life(c, t, .6); plantFeet(c);
  }
  // pointAt(c, worldPoint, t, k): point with the whole body: turn toward it, lean, arm straight at it, other hand on the hip, head looks
  function pointAt(c, P, t, k = 1) {
    const e = backOut(t / .35) * k; c.root.updateMatrixWorld(true); lookAt(c, P, e); lean(c, .1 * e, 0);
    LA(c).rotation.set(.2 * e, 0, .6 * e); aimArm(c, 'R', P, e); RA(c).rotation.x += Math.sin(t * 5) * .03; plantFeet(c);
  }
  // flinch(c, t, at, from): scared jump back from a point: anticipation crouch, hop back, arms up in front, then shaking
  function flinch(c, t, at, P) {
    if (t < at) return; const u = t - at, j = Math.sin(cl(u / .3) * PI), k = backOut(u / .35);
    lean(c, -.3 * k, 0); LA(c).rotation.set(-1.9 * k, 0, -.35 * k); RA(c).rotation.set(-1.9 * k, 0, .35 * k);
    LL(c).rotation.x += .25 * k; RL(c).rotation.x -= .2 * k; plantFeet(c); c.body.position.y += j * .6;
    if (P) lookAt(c, P, 1); const sh = Math.sin(u * 38) * .03 * cl(u / .3); c.J.Torso.rotation.z += sh; react(c, t, at, 'shock');
  }
  // the street gets a town behind its houses on both sides (never across the road)
  backdrop(street, { r0: 70, r1: 150, n: 30, seed: 7, arc: [.45, PI - .45] }); backdrop(street, { r0: 70, r1: 150, n: 30, seed: 9, arc: [PI + .45, PI * 2 - .45] });
  return { sets, hideSets, interior, kitchen, classroom, park, shop, livingRoom, furnishBedroom, decorateStreet, car, duck, sign, tree, bush, fence, plant, txt, ball, cyl,
    pose, POSES, cut, cutAt, glide, shotOn, hero, wideMove, chestText, bigHead, fast, angle, clearLens, backdrop, aimArm, lookAt, lean, plantFeet, life, stride, go, pickUp, carry, palm, handOver, gesture, pointAt, flinch, handWorld, walkTo, hop, speak, react, emote, unclip, anim, walkClip, ANIMS };
}
