// Story: in this town whatever you say at midnight on New Year's Eve comes true. Grandpa Walt shouts "I could die happy right now!" every midnight.
// Remy's plan: make Grandpa grumpy (Leo's terrible recorder, Pretzel eats the lucky hat, salty cocoa). At twelve Grandpa laughs anyway and starts
// "I could die..." -> Remy shouts first: "Let's do tonight again!" -> the night resets to 11:00. Twist: that was 312 New Year's Eves ago (tally marks on the shed).
// Duck: hidden on the snowman's head (pretzel), revealed in Grandpa's hand in the last shot.
// Set: story-only snowy backyard party at x=3000 (house on the left, string lights, picnic table, armchair, fire pit, snowman, shed with tallies,
// fence with HAPPY NEW YEAR banner, the town + clock tower over the fence). Line 2 uses the engine street at night.
export const cast = { kid: 'jax', walt: 'fogg', leo: 'kai', lee: 'pizza_guy', mom: 'mom' };
const X0 = 3000;
let Y, g, hands = {}, fw = [], snow, flames = [], dog, hatLucky, hatKid, hatLeo, recorder, shaker, saltGrains = [], mugs = [], steam = [], paper, suitcase, mbox,
  umbrella, animals = [], dogs11 = [], chalk, tallyBig, duck, notes, cocoaSpit;

export async function setup(E) {
  const { THREE, scene, std, basic, box, canvasTex, lib, C, hash } = E; const PI = Math.PI; const ball = lib.ball, cyl = lib.cyl;
  const ao = E.composer.passes.find(p => p.overrideVisibility);
  if (ao) { const o = ao.overrideVisibility.bind(ao); ao.overrideVisibility = function () { o(); this.scene.traverse(obj => { if (obj.isSprite || obj.isPoints) obj.visible = false; }); }; }
  Y = (x, y, z) => [X0 + x, y, z];
  const grp = (x = 0, y = 0, z = 0, parent = scene) => { const q = new THREE.Group(); q.position.set(x, y, z); parent.add(q); return q; };
  const plane = (w, h, mat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); return m; };
  const tmat = (tx, o = {}) => new THREE.MeshStandardMaterial({ map: tx, roughness: .6, side: THREE.DoubleSide, ...o });
  { const hm = std(0xf4f4f4, { roughness: .9 }); const H = E.HD(C.walt);   // Grandpa: white moustache + side tufts
    for (const sx of [-1, 1]) { lib.ball(H, [sx * .2, .3, .6], .2, hm, [1.25, .55, .6], 10); lib.ball(H, [sx * .62, .62, -.05], .2, hm, [.5, 1.1, 1.3], 10); } }
  // ======================= the yard set =======================
  g = new THREE.Group(); g.position.set(X0, 0, 0); g.visible = false; scene.add(g);
  const snowTex = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#eef3ff'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2500; i++) { c.fillStyle = hash(i) > .5 ? 'rgba(200,215,245,.5)' : 'rgba(255,255,255,.9)'; c.fillRect(hash(i * 3.3) * W, hash(i * 7.7) * H, 3, 3); } });
  snowTex.wrapS = snowTex.wrapT = THREE.RepeatWrapping; snowTex.repeat.set(30, 30);
  { const m = plane(420, 420, new THREE.MeshStandardMaterial({ map: snowTex, color: 0xb4bedc, roughness: .9 })); m.rotation.x = -PI / 2; m.position.set(0, 0, -60); m.receiveShadow = true; g.add(m); }
  // house on the left (wall faces +x at x=-18): teal, warm windows, red back door, porch light, snowy roof
  box(20, 14, 40, std(0x2fb0a6, { roughness: .8 }), -28, 7, -6, g); box(22, 1.6, 42, std(0xb83a3a), -28, 14.8, -6, g); box(22.4, .8, 42.4, std(0xffffff), -28, 16, -6, g, false);
  for (const z of [-15, 7]) { const w = plane(4.4, 4.2, basic(0xffd27a)); w.rotation.y = PI / 2; w.position.set(-17.93, 7, z); g.add(w);
    box(.4, .5, 5.2, std(0xffffff), -17.8, 4.75, z, g, false); box(.4, 4.6, .35, std(0xffffff), -17.8, 7, z, g, false); box(.4, .35, 5, std(0xffffff), -17.8, 7, z, g, false); }
  box(.4, 7.6, 3.8, std(0xd83a3a), -17.9, 3.8, -4, g); ball(g, [-17.6, 3.8, -5.3], .22, std(0xffd23a, { metalness: .5 }));
  ball(g, [-17.4, 8.6, -4], .4, basic(0xfff0c0)); box(3, .5, 5, std(0x8a6a4a), -16.5, .25, -4, g);
  // fence + banner
  lib.fence(g, -18, 32, -22, 0xffffff, 3);
  { const s = plane(15, 2.6, tmat(canvasTex(1024, 180, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); const cols = ['#ff3a5a', '#ff9a1a', '#ffd21a', '#3ac85a', '#2a8aff', '#9a4aff'];
      c.font = 'bold 120px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; const s2 = 'HAPPY NEW YEAR!'; let x = 40; for (let i = 0; i < s2.length; i++) { c.fillStyle = cols[i % 6]; c.fillText(s2[i], x, H / 2 + 6); x += c.measureText(s2[i]).width; }
      for (let i = 0; i < 30; i++) { c.fillStyle = cols[i % 6]; c.beginPath(); c.moveTo(i * 36, 0); c.lineTo(i * 36 + 18, 26); c.lineTo(i * 36 + 36, 0); c.fill(); } })));
    s.position.set(6, 5.4, -21.6); g.add(s); }
  // the town over the fence + the clock tower
  const houseCols = [0xff7a6a, 0xffc84a, 0x7ad0ff, 0xb48aff, 0x7ae08a, 0xff9ad0];
  for (let i = 0; i < 12; i++) { const hx = -70 + i * 13, hz = -44 - (i % 3) * 7, hh = 8 + (i % 4) * 2.5; if (Math.abs(hx + 1) < 7) continue;
    box(10, hh, 9, std(houseCols[i % 6], { roughness: .8 }), hx, hh / 2, hz, g); const r = new THREE.Mesh(new THREE.ConeGeometry(7.6, 4.6, 4), std(0xffffff)); r.position.set(hx, hh + 2.3, hz); r.rotation.y = PI / 4; g.add(r);
    for (const wx of [-2.4, 2.4]) { const w = plane(1.8, 2, basic(0xffd27a)); w.position.set(hx + wx, hh * .55, hz + 4.52); g.add(w); } }
  { const tx = -1, tz = -58; box(10, 30, 10, std(0xd0603a, { roughness: .8 }), tx, 15, tz, g); box(11.5, 10, 11.5, std(0xf2e2b8), tx, 35, tz, g);
    for (let i = 0; i < 3; i++) { const w = plane(1.6, 3, basic(0xffd27a)); w.position.set(tx, 8 + i * 7, tz + 5.02); g.add(w); }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(8.8, 12, 4), std(0x3a6ad8)); roof.position.set(tx, 46, tz); roof.rotation.y = PI / 4; g.add(roof); ball(g, [tx, 52.6, tz], .8, std(0xffd23a, { metalness: .6, roughness: .3 }));
    const face = new THREE.Group(); face.position.set(tx, 35, tz + 5.8); g.add(face); hands.face = face;
    const ft = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#fffbea'; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.fillStyle = '#1a1a2a'; c.font = 'bold 62px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let h = 1; h <= 12; h++) { const a = h / 12 * PI * 2; c.fillText(String(h), 256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196); }
      for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2, r0 = i % 5 ? 236 : 226; c.lineWidth = i % 5 ? 3 : 7; c.strokeStyle = '#1a1a2a'; c.beginPath(); c.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); c.lineTo(256 + Math.sin(a) * 246, 256 - Math.cos(a) * 246); c.stroke(); } });
    face.add(new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), new THREE.MeshBasicMaterial({ map: ft, color: 0xd8d4c4 })));
    { const r = new THREE.Mesh(new THREE.TorusGeometry(4.75, .32, 8, 48), std(0xd8a83a, { metalness: .6, roughness: .3 })); face.add(r); }
    const hand = (len, w, col) => { const p = new THREE.Group(); p.position.z = .12; face.add(p); const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, .08), basic(col)); m.position.y = len / 2 - .4; p.add(m); return p; };
    hands.h = hand(2.6, .42, 0x111122); hands.m = hand(3.8, .26, 0x111122); ball(face, [0, 0, .2], .35, basic(0xd02a2a)); }
  // pine trees with snow
  const pine = (x, z, s = 1) => { const q = grp(x, 0, z, g); q.scale.setScalar(s); cyl(q, [0, 1.5, 0], .6, .5, 3, std(0x7a4f2c));
    [[4.2, 5, 4.5], [3.4, 4.6, 7.4], [2.4, 4, 10]].forEach(([r, h, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), std(0x2f8a4a)); c.position.y = y; c.castShadow = true; q.add(c);
      const sc = new THREE.Mesh(new THREE.ConeGeometry(r * .62, h * .5, 10), std(0xffffff)); sc.position.y = y + h * .26; q.add(sc); }); };
  pine(-14, -18, 1.1); pine(28, -19, 1.2); pine(33, -2, 1); pine(-40, -34, 1.4); pine(40, -36, 1.3);
  // string lights (3 strands from the house wall to poles at x=26)
  const bulbCols = [0xff3a4a, 0xffd21a, 0x3ae86a, 0x3a9aff, 0xff6ad8, 0xff9a2a];
  for (const [si, z] of [[0, -13], [1, -3], [2, 7]]) { box(.4, 12, .4, std(0x5a4030), 26, 6, z, g); const pts = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40, x = -18 + u * 44, y = 11.5 - Math.sin(u * PI) * 2.6; pts.push(new THREE.Vector3(x, y, z));
      if (i % 1 === 0 && i > 0 && i < 40) ball(g, [x, y - .3, z], .2, basic(bulbCols[(i + si * 2) % 6]), [1, 1.3, 1], 8); }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x222222 }))); }
  // picnic table at (7, -3): cloth, mugs, salt shaker, popcorn, party hats
  { const t = grp(7, 0, -3, g); const w = std(0xb07a48); box(10, .35, 3.8, w, 0, 3.2, 0, t); box(10.2, .06, 4, std(0xff4a6a), 0, 3.4, 0, t, false);
    for (const sx of [-4.2, 4.2]) for (const sz of [-1.4, 1.4]) box(.35, 3.2, .35, w, sx, 1.6, sz, t, false);
    for (const sz of [-2.9, 2.9]) { box(10, .3, 1.4, w, 0, 2.0, sz, t); for (const sx of [-4.2, 4.2]) box(.3, 2, .3, w, sx, 1, sz, t, false); }
    const bw = cyl(t, [3.2, 3.75, -.6], 1.0, .7, .7, std(0x3a8aff)); for (let i = 0; i < 14; i++) ball(t, [3.2 + (hash(i) - .5) * 1.3, 4.1 + hash(i + 3) * .25, -.6 + (hash(i * 2) - .5) * 1.3], .22, std(0xfff6d8), [1, 1, 1], 6);
    for (let i = 0; i < 3; i++) { const h = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.2, 14), std([0xff3a8a, 0x3ac8ff, 0xffd21a][i])); h.position.set(-3.6 + i * .9, 3.5, .9); h.rotation.z = PI / 2 * (i % 2 ? 1 : -1) * .9; t.add(h); } }
  // mugs (3), steam
  const mugMake = col => { const m = grp(); cyl(m, [0, .45, 0], .42, .4, .9, std(col, { roughness: .4 })); cyl(m, [0, .86, 0], .36, .36, .04, std(0x6a3a1a, { roughness: .3 }));
    const hd = new THREE.Mesh(new THREE.TorusGeometry(.24, .07, 6, 14), std(col)); hd.position.set(.46, .45, 0); m.add(hd); m.visible = false; return m; };
  mugs = [mugMake(0xd83a3a), mugMake(0x3a8aff), mugMake(0xffd21a)];
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false })); s.visible = false; scene.add(s); steam.push(s); }
  // salt shaker with a readable SALT label
  shaker = grp(); { const lab = canvasTex(1024, 128, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a5ad8'; c.font = 'bold 70px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let k = 0; k < 4; k++) c.fillText('SALT', W * (k + .5) / 4, H / 2); });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.34, .38, 1.0, 20), new THREE.MeshStandardMaterial({ map: lab, roughness: .3 })); b.position.y = .5; b.rotation.y = -PI / 2; shaker.add(b);
    const cap = cyl(shaker, [0, 1.1, 0], .35, .3, .25, std(0xc8c8d0, { metalness: .7, roughness: .3 })); ball(shaker, [0, 1.22, 0], .3, std(0xc8c8d0, { metalness: .7, roughness: .3 }), [1, .4, 1]); } shaker.visible = false;
  for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, .06), basic(0xffffff)); s.visible = false; scene.add(s); saltGrains.push(s); }
  // Grandpa's purple armchair at (-3, 0), facing +z (seat top 2.3)
  { const a = grp(-3, 0, 0, g); const m = std(0x8a4ad8, { roughness: .8 }); box(4.2, 2.3, 3.6, m, 0, 1.15, 0, a); box(4.2, 3.6, 1, m, 0, 3.3, -1.5, a); for (const s of [-1, 1]) box(.8, 1.2, 3.6, m, s * 2.1, 2.9, 0, a);
    box(3.2, .4, 2.6, std(0xa86ae8), 0, 2.45, .3, a, false);
    const pl = canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#d83a3a'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(20,20,60,.5)'; for (let i = 0; i < 4; i++) { c.fillRect(i * 32 + 10, 0, 10, H); c.fillRect(0, i * 32 + 10, W, 10); } c.fillStyle = 'rgba(255,220,80,.6)'; for (let i = 0; i < 4; i++) { c.fillRect(i * 32 + 24, 0, 3, H); c.fillRect(0, i * 32 + 24, W, 3); } });
    const bl = new THREE.Mesh(new THREE.BoxGeometry(4.3, 2.4, .25), new THREE.MeshStandardMaterial({ map: pl, roughness: .9 })); bl.position.set(0, 4.3, -1.0); bl.rotation.x = -.1; a.add(bl); }
  // fire pit at (-11, 7)
  { const f = grp(-11, 0, 7, g); const st = std(0x8a8a94); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; ball(f, [Math.cos(a) * 2, .4, Math.sin(a) * 2], .55, st, [1, .7, 1], 10); }
    for (let i = 0; i < 3; i++) { const l = cyl(f, [0, .5, 0], .25, .25, 3, std(0x6a3a1a), 8); l.rotation.set(PI / 2, i * 1.05, 0); }
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.5 - i * .05, 2.2, 8), basic(i % 2 ? 0xffd23a : 0xff6a1a)); c.position.set((hash(i) - .5) * .9, 1.6, (hash(i + 4) - .5) * .9); f.add(c); flames.push(c); } }
  // snowman at (15, -9) (duck hides on its head in the pretzel shot)
  { const s = grp(15, 0, -9, g); const w = std(0xffffff, { roughness: .6 }); ball(s, [0, 1.8, 0], 2, w); ball(s, [0, 4.6, 0], 1.45, w); ball(s, [0, 6.8, 0], 1.05, w);
    for (const x of [-.38, .38]) ball(s, [x, 7.1, .9], .14, basic(0x111111)); const n = new THREE.Mesh(new THREE.ConeGeometry(.18, 1.1, 8), std(0xff7a1a)); n.rotation.x = PI / 2; n.position.set(0, 6.8, 1.5); s.add(n);
    for (let i = 0; i < 3; i++) ball(s, [0, 3.9 + i * .55, 1.38 - i * .04], .13, basic(0x111111)); const sc = new THREE.Mesh(new THREE.TorusGeometry(1.0, .25, 8, 20), std(0x3a8aff)); sc.rotation.x = PI / 2; sc.position.y = 5.9; s.add(sc);
    for (const sx of [-1, 1]) { const a = cyl(s, [sx * 2.2, 5.0, 0], .08, .1, 2.6, std(0x6a4a2a), 6); a.rotation.z = sx * 1.0; } }
  // shed at (19, -15) with 312 tally marks on its front (rewatch clue, there from the first frame)
  { const s = grp(19, 0, -15, g); box(8, 7, 6, std(0xb07a48), 0, 3.5, 0, s); const r = box(9, .5, 7.4, std(0x8a3a2a), 0, 7.4, 0, s); box(9.2, .4, 7.6, std(0xffffff), 0, 7.8, 0, s, false);
    const tt = canvasTex(1024, 900, (c, W, H) => { c.fillStyle = '#a8703e'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(60,30,10,.35)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, i * 100); c.lineTo(W, i * 100); c.stroke(); }
      c.strokeStyle = '#ffffff'; c.lineCap = 'round'; c.lineWidth = 6; let n = 0;
      for (let row = 0; row < 11 && n < 310; row++) for (let col = 0; col < 7 && n < 310; col++) { if (row >= 3 && row <= 6 && col >= 2 && col <= 4) continue;
        const x0 = 30 + col * 142 + (hash(row * 9 + col) - .5) * 10, y0 = 24 + row * 80;
        for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x0 + k * 22, y0 + (hash(n + k) - .5) * 6); c.lineTo(x0 + k * 22 + (hash(k + n) - .5) * 6, y0 + 58); c.stroke(); }
        c.beginPath(); c.moveTo(x0 - 10, y0 + 46); c.lineTo(x0 + 80, y0 + 10); c.stroke(); n += 5; }
      c.lineWidth = 9; c.beginPath(); c.arc(W / 2, H / 2 + 6, 150, 0, 7); c.stroke(); c.fillStyle = '#ffffff'; c.font = 'bold 170px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('312', W / 2, H / 2 + 12);
      c.lineWidth = 6; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(W - 140 + k * 22, H - 80); c.lineTo(W - 140 + k * 22, H - 22); c.stroke(); } });
    tallyBig = plane(7.6, 6.7, new THREE.MeshStandardMaterial({ map: tt, roughness: .8 })); tallyBig.position.set(0, 3.45, 3.02); s.add(tallyBig); }
  // falling snow
  { const N = 900, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { p[i * 3] = (hash(i) - .5) * 70; p[i * 3 + 1] = hash(i + 1.7) * 30; p[i * 3 + 2] = -46 + hash(i + 3.1) * 50; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.userData.base = p.slice();
    snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: .1, transparent: true, opacity: .85, depthWrite: false })); snow.visible = false; scene.add(snow); }
  // fireworks (bursts of coloured points)
  const fwCols = [[1, .3, .4], [1, .85, .2], [.3, 1, .5], [.35, .7, 1], [1, .45, 1], [1, .6, .2]];
  for (let b = 0; b < 6; b++) { const N = 160, p = new Float32Array(N * 3), col = new Float32Array(N * 3), c0 = fwCols[b], c1 = fwCols[(b + 2) % 6];
    for (let i = 0; i < N; i++) { const u = hash(i + b * 50) * 2 - 1, a = hash(i * 1.37 + b) * PI * 2, s = Math.sqrt(1 - u * u), r = .75 + hash(i * 7.1) * .25;
      p[i * 3] = Math.cos(a) * s * r; p[i * 3 + 1] = u * r; p[i * 3 + 2] = Math.sin(a) * s * r; const cc = i % 3 ? c0 : c1; col.set(cc, i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.Points(geo, new THREE.PointsMaterial({ size: .9, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.visible = false; scene.add(m); fw.push(m); }
  // ======================= props =======================
  hatLucky = grp(); { const gm = std(0x1f9a4a, { roughness: .5 }); cyl(hatLucky, [0, .05, 0], 1.0, 1.0, .1, gm, 24); cyl(hatLucky, [0, .5, 0], .66, .6, .9, gm, 20); cyl(hatLucky, [0, .22, 0], .67, .67, .24, std(0xffd23a, { metalness: .5, roughness: .3 }), 20);
    for (let i = 0; i < 4; i++) ball(hatLucky, [.68 + Math.cos(i * PI / 2) * .1, .22 + Math.sin(i * PI / 2) * .1, .1], .09, std(0x5aff6a), [1, 1, .4], 8); } hatLucky.visible = false;
  const partyHat = (a, b) => { const h = grp(); const t = canvasTex(128, 128, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(0, i * 16, W, 16); } });
    const m = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.5, 18), new THREE.MeshStandardMaterial({ map: t, roughness: .5 })); m.position.y = .75; h.add(m); ball(h, [0, 1.55, 0], .2, std(0xffffff), [1, 1, 1], 10); h.visible = false; return h; };
  hatKid = partyHat('#ff3a8a', '#ffd21a'); hatLeo = partyHat('#3ac8ff', '#ffffff');
  recorder = grp(); { const m = cyl(recorder, [0, 0, 0], .1, .13, 1.7, std(0xf4ead0, { roughness: .4 }), 12); m.rotation.x = PI / 2; const t = cyl(recorder, [0, 0, -.95], .13, .1, .3, std(0x8a5a32), 12); t.rotation.x = PI / 2;
    for (let i = 0; i < 4; i++) ball(recorder, [0, .11, -.3 + i * .25], .045, basic(0x222222), [1, .4, 1], 6); } recorder.visible = false;
  notes = [0, 1, 2, 3].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (c, W, H) => { c.font = 'bold 100px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = '#111'; const s2 = i % 2 ? '♪' : '♫'; c.strokeText(s2, 64, 68); c.fillStyle = ['#ff4a6a', '#ffd21a', '#4ad0ff', '#7aff6a'][i]; c.fillText(s2, 64, 68); }) })); s.visible = false; scene.add(s); return s; });
  paper = plane(3.0, 2.2, tmat(canvasTex(420, 300, (c, W, H) => { c.fillStyle = '#fffbe8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#9ad0ff'; c.lineWidth = 2; for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(0, i * 34); c.lineTo(W, i * 34); c.stroke(); }
    c.textAlign = 'center'; c.fillStyle = '#e02a2a'; c.font = 'bold 40px sans-serif'; c.fillText('OPERATION', W / 2, 46); c.fillText('GRUMPY GRANDPA', W / 2, 90);
    c.fillStyle = '#222'; c.font = 'bold 30px sans-serif'; c.textAlign = 'left'; c.fillText('1. LEO = RECORDER', 22, 152); c.fillText('2. PRETZEL = HAT', 22, 198); c.fillText('3. COCOA = SALT', 22, 244);
    c.strokeStyle = '#1ea04a'; c.lineWidth = 6; for (const y of [142, 188, 234]) { c.beginPath(); c.moveTo(352, y); c.lineTo(364, y + 12); c.lineTo(390, y - 14); c.stroke(); } }))); paper.material.color.set(0xb0b0b0); paper.visible = false; scene.add(paper);
  suitcase = grp(); { box(1.6, 2.2, .7, std(0x8a4a2a), 0, 0, 0, suitcase); box(.7, .2, .2, std(0x222222), 0, 1.25, 0, suitcase, false); box(1.62, .15, .72, std(0xd8a83a), 0, .5, 0, suitcase, false); } suitcase.visible = false;
  mbox = grp(); { const t = lib.txt("WALT'S\nSTUFF", { w: 256, h: 256, bg: '#d8a868', fg: '#222', font: 'bold 64px sans-serif' }); const m = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), [std(0xd8a868), std(0xd8a868), std(0xd8a868), std(0xd8a868), tmat(t), std(0xd8a868)]); m.castShadow = true; mbox.add(m); } mbox.visible = false;
  // umbrella (rainbow), falling cats and dogs, Mr. Lee's eleven dogs
  umbrella = grp(); { const t = canvasTex(256, 64, (c, W, H) => { const cols = ['#ff3a4a', '#ff9a1a', '#ffd21a', '#3ac85a', '#2a8aff', '#9a4aff', '#ff3a4a', '#ffd21a']; for (let i = 0; i < 8; i++) { c.fillStyle = cols[i]; c.fillRect(i * 32, 0, 32, H); } });
    const can = new THREE.Mesh(new THREE.ConeGeometry(3.0, 1.4, 8, 1, true), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .5 })); can.position.y = 4.2; umbrella.add(can); cyl(umbrella, [0, 2.2, 0], .07, .07, 4.4, std(0x333333), 6); } umbrella.visible = false;
  const pet = (kind, col, s = 1) => { const q = grp(); const b = grp(0, 0, 0, q); b.scale.setScalar(s); const fm = std(col, { roughness: .8 }), blk = basic(0x111111);
    ball(b, [0, .9, 0], .55, fm, [1, .9, 1.5]); ball(b, [0, 1.45, .75], .45, fm); for (const sx of [-1, 1]) { ball(b, [sx * .17, 1.55, 1.12], .07, blk);
      if (kind === 'cat') { const e = new THREE.Mesh(new THREE.ConeGeometry(.16, .4, 6), fm); e.position.set(sx * .25, 1.9, .7); b.add(e); } else { const e = ball(b, [sx * .42, 1.35, .7], .2, std(new THREE.Color(col).multiplyScalar(.7).getHex()), [.5, 1.2, .8]); } }
    ball(b, [0, 1.38, 1.18], .09, kind === 'cat' ? std(0xff7a9a) : blk); for (const [x, z] of [[-.3, .5], [.3, .5], [-.3, -.5], [.3, -.5]]) cyl(b, [x, .3, z], .1, .12, .6, fm, 8);
    const tl = cyl(b, [0, 1.2, -.85], .05, .09, kind === 'cat' ? 1.1 : .6, fm, 6); tl.rotation.x = kind === 'cat' ? -.4 : -.9; q.userData.tail = tl; q.visible = false; return q; };
  const petCols = [0xff9a3a, 0x8a5a3a, 0xffffff, 0x333333, 0xd8b078, 0xa8a8b0, 0xffc87a];
  for (let i = 0; i < 16; i++) animals.push(pet(i % 2 ? 'cat' : 'dog', petCols[i % 7], .8 + hash(i) * .3));
  for (let i = 0; i < 11; i++) dogs11.push(pet('dog', petCols[(i * 3) % 7], .75 + hash(i + 9) * .35));
  // Pretzel the corgi
  dog = grp(); dog.visible = false;
  { const fur = std(0xf08a2a, { roughness: .8 }), wh = std(0xffffff, { roughness: .8 }), blk = basic(0x111111), b = grp(0, 0, 0, dog); dog.userData.body = b;
    ball(b, [0, 1.25, 0], .75, fur, [1, .85, 1.9]); ball(b, [0, 1.05, .7], .55, wh, [1, .8, 1]); const head = grp(0, 1.95, 1.4, b); dog.userData.head = head;
    ball(head, [0, 0, 0], .6, fur); ball(head, [0, -.18, .45], .36, wh, [1, .7, 1.1]); ball(head, [0, -.08, .85], .13, blk);
    const jaw = grp(0, -.32, .45, head); ball(jaw, [0, -.05, .15], .28, wh, [1, .4, 1.1]); dog.userData.jaw = jaw;
    for (const s of [-1, 1]) { ball(head, [s * .25, .15, .5], .1, blk); ball(head, [s * .22, .19, .58], .035, basic(0xffffff)); const e = new THREE.Mesh(new THREE.ConeGeometry(.28, .75, 8), fur); e.position.set(s * .36, .65, -.05); e.rotation.z = -s * .3; head.add(e); }
    dog.userData.legs = []; for (const [x, z] of [[-.4, .9], [.4, .9], [-.4, -.9], [.4, -.9]]) { const l = grp(x, .75, z, b); cyl(l, [0, -.38, 0], .17, .19, .75, fur, 10); dog.userData.legs.push(l); }
    const tail = grp(0, 1.5, -1.4, b); ball(tail, [0, .15, 0], .22, fur, [1, 1.4, 1]); dog.userData.tail = tail; }
  chalk = grp(); box(.16, .5, .16, basic(0xffffff), 0, 0, 0, chalk, false); chalk.visible = false;
  duck = lib.duck(.6);
}

export function shots(E) {
  const { THREE, lib, DAY, NIGHT, show, place, idle, sit, C, cam, LA, RA, LL, RL, HD, ease, lerp, clamp01, hash, scene, camera, pts, hemi, setSun, skyMat, stars, moon, renderer, bloom, street } = E;
  const { kid, walt, leo, lee, mom } = C; const PI = Math.PI;
  const { cutAt, glide, shotOn, pose, react, speak, hop, walkTo, anim, walkClip } = lib; const emote = (c, k, t) => { if (t > 0) lib.emote(c, k, t); };
  const W = (x, y, z) => [X0 + x, y, z];
  const pl = (c, x, z, yaw = 0, y = 0) => place(c, X0 + x, z, yaw, y);
  const wp = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld); };
  const attach = (o, parent, p, r = [0, 0, 0]) => { parent.add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; };
  const cl = (t, D, a, b, look, fov = 50) => glide(t, D, W(...a), W(...b), W(...look), fov);
  const CLOCK = (h, m) => { hands.m.rotation.z = -m / 60 * PI * 2; hands.h.rotation.z = -((h % 12) + m / 60) / 12 * PI * 2; };
  const CF = () => wp(hands.face);                     // clock face centre (world)
  const YARD = (t, h = 11, m = 30) => {
    NIGHT(); g.visible = true; street.visible = false; E.room.visible = false; E.sky.position.set(X0, 0, 0); stars.position.set(X0, 0, 0); moon.position.set(X0 + 170, 230, -560);
    skyMat.uniforms.top.value.set(0x0c1a5a); skyMat.uniforms.bot.value.set(0x6a4ab8); scene.fog = new THREE.Fog(0x3a3a88, 110, 300);
    hemi.color.set(0xa8b8ff); hemi.groundColor.set(0x7080b8); hemi.intensity = 1.2; setSun(0xd0dcff, 1.5, W(0, 0, -2), [-28, 50, 34], 34);
    renderer.toneMappingExposure = 1.06; bloom.strength = .6;
    const fl = .85 + Math.sin(t * 17) * .08 + Math.sin(t * 29) * .06;
    pts[0].color.set(0xff8a3a); pts[0].intensity = 160 * fl; pts[0].distance = 32; pts[0].position.set(...W(-11, 3.5, 7));
    pts[1].color.set(0xffe2b0); pts[1].intensity = 110; pts[1].distance = 42; pts[1].position.set(...W(3, 11, -2));
    pts[2].color.set(0xffd8a0); pts[2].intensity = 70; pts[2].distance = 25; pts[2].position.set(...W(-16, 8, -4));
    pts[3].color.set(0xd8e0ff); pts[3].intensity = 45; pts[3].distance = 45; pts[3].position.set(...W(3, 8, 16));
    pts[4].color.set(0xfff2d0); pts[4].intensity = 260; pts[4].distance = 34; pts[4].position.set(...W(-1, 37, -42));
    flames.forEach((f, i) => { f.scale.set(1, .75 + Math.sin(t * 13 + i * 2) * .25, 1); f.rotation.z = Math.sin(t * 7 + i) * .15; });
    snow.visible = true; snow.position.set(X0, 0, 0); const P = snow.geometry.attributes.position, B = snow.geometry.userData.base;
    for (let i = 0; i < P.count; i++) { P.array[i * 3 + 1] = ((B[i * 3 + 1] - t * 1.6) % 30 + 30) % 30; P.array[i * 3] = B[i * 3] + Math.sin(t * .8 + i) * .4; } P.needsUpdate = true;
    CLOCK(h, m);
  };
  // fireworks: bursts at world positions, each [x, y, z, start, colour index]
  const FW = (t, list) => list.forEach(([x, y, z, t0, i], k) => { const a = t - t0; const m = fw[i % fw.length]; if (a < 0 || a > 1.6) return; m.visible = true;
    const r = 7 * (1 - Math.pow(1 - Math.min(1, a / .7), 3)); m.position.set(x, y - a * a * 1.2, z); m.scale.setScalar(Math.max(.01, r)); m.material.opacity = a < 1 ? 1 : 1 - (a - 1) / .6; m.material.size = .9 + (1 - a / 1.6) * .5; });
  const BURSTS = (t, per = .55) => { const L = []; for (let i = 0; i < 6; i++) { const t0 = (i * per) % 3.2 - .2 + Math.floor(t / 3.2) * 3.2; L.push([X0 - 30 + hash(i * 3) * 60, 40 + hash(i + 2) * 22, -75 - hash(i) * 20, t0, i]); } return L; };
  // Grandpa in his armchair (Sitting clips put the hips 1.08 above the root; seat top 2.3)
  const CHAIR = (c, t, clip = 'Sitting_Idle', o = {}) => { pl(c, -3, -.3, 0, 2.3 - 1.08); anim(c, clip, t, { ground: false, ...o }); };
  const LUCKY = c => attach(hatLucky, HD(c), [0, 1.05, 0], [-.08, 0, 0]);
  const PHAT = (h, c, y = 1.25) => attach(h, HD(c), [.15, y, -.05], [0, 0, -.18]);
  const KIDHAT = () => PHAT(hatKid, kid, 1.38), LEOHAT = () => PHAT(hatLeo, leo, 1.3);
  const STEAM = (p, t) => steam.forEach((s, i) => { const f = ((t * .5) + i / steam.length) % 1; s.visible = true; s.position.set(p.x + Math.sin(i * 2.1 + t * 2) * .2 * f, p.y + .2 + f * 1.6, p.z); s.scale.setScalar(.5 + f); s.material.opacity = .45 * (1 - f); });
  const MUG = (i, p) => { const m = mugs[i]; m.visible = true; scene.add(m); m.position.set(...p); m.rotation.set(0, 0, 0); return m; };
  const RECORD = (c, t, good = false) => { attach(recorder, HD(c), [0, .1, 1.35], [.55, 0, 0]); const w = Math.sin(t * (good ? 6 : 14));
    LA(c).rotation.set(-1.75 + w * .04, 0, -.5); RA(c).rotation.set(-1.6 - w * .04, 0, .5); HD(c).rotation.x = .12 + (good ? Math.sin(t * 3) * .05 : Math.sin(t * 9) * .08);
    const hp = wp(HD(c), 0, .8, 0); notes.forEach((n, i) => { const f = ((t * (good ? .6 : 1.1)) + i / 4) % 1; n.visible = true; n.position.set(hp.x + Math.sin(i * 2 + t * 3) * .8 + (good ? .4 : 0), hp.y + .4 + f * 2.4, hp.z + .4);
      n.scale.setScalar((.5 + f * .5) * (good ? 1 : .9)); n.material.rotation = good ? Math.sin(t * 2 + i) * .2 : Math.sin(t * 20 + i) * .6; }); };
  const DOG = (p, yaw, t, { run = 0, sitP = 0, hat = false, wag = 1 } = {}) => { dog.visible = true; dog.position.set(...p); dog.rotation.set(0, yaw, 0); const u = dog.userData;
    u.body.position.y = run ? Math.abs(Math.sin(t * 14)) * .3 : 0; u.body.rotation.x = -sitP * .35;
    u.legs.forEach((l, i) => l.rotation.x = run ? Math.sin(t * 14 + (i % 2 ? PI : 0) + (i > 1 ? PI / 2 : 0)) * .9 : (i > 1 ? sitP * 1.1 : 0));
    u.tail.rotation.z = Math.sin(t * 18) * .6 * wag; u.head.rotation.x = sitP * .3 - (hat ? .15 : 0); u.jaw.rotation.x = hat ? .35 : Math.abs(Math.sin(t * 6)) * .15;
    if (hat) attach(hatLucky, u.jaw, [0, -.1, .55], [.5, .3, .3]); };
  const PET = (a, p, yaw, t, k = 0) => { a.visible = true; a.position.set(...p); a.rotation.set(0, yaw, 0); a.userData.tail.rotation.z = Math.sin(t * 15 + k) * .6; a.children[0].position.y = Math.abs(Math.sin(t * 5 + k)) * .08; };
  // frame 0 / last: Remy (front-right of the chair) reaches both hands over Grandpa's mouth; k = 0..1 blends the reach
  const COVER = (u, k) => { kid.noUnclip = true; pl(kid, -1.5, 2.0, -2.42); idle(kid, u); KIDHAT();
    LA(kid).rotation.set(-2.0 * k, 0, -.22 * k); RA(kid).rotation.set(-2.0 * k, 0, .22 * k); kid.J.Torso.rotation.x = .1 * k; };

  const S = {
    // 1 ---- frame 0: snowy yard at night, clock tower at 11:59 over the fence; Remy clamps both hands over Grandpa's mouth in his armchair
    hook(t, D) { cutAt(t, D, [.42, .64],
      (u, d) => { YARD(u, 11, 59); show(walt, kid); CHAIR(walt, u, 'Sitting_Talking'); LUCKY(walt); walt.face('talk'); HD(walt).rotation.x = -.05;
        COVER(u, 1); kid.face('worried'); emote(kid, 'sweat', u - .3); walt.face(Math.sin(u * 19) > 0 ? 'talk' : 'shock');
        cl(u, d, [-5.2, 3.4, 10.5], [-4.8, 3.6, 9.2], [-2.2, 9.5, -10], 60); },
      (u, d) => { YARD(u + 1, 11, 59); const c = CF(); glide(u, d, [c.x + 1.5, c.y - 3, c.z + 17], [c.x + 1, c.y - 2, c.z + 13], [c.x, c.y, c.z], 50); },
      (u, d) => { YARD(u + 2, 11, 59); show(walt, kid); CHAIR(walt, u, 'Sitting_Talking', { offset: 3 }); LUCKY(walt); speak(walt, u, 'grin');
        pl(kid, .1, 1.8, -.5); anim(kid, 'Breathing_Idle', u); pose(kid, 'facepalm'); kid.face('sus'); KIDHAT(); react(kid, u, .25, 'sus');
        cl(u, d, [-.5, 5.6, 10.5], [-.6, 5.4, 9.3], [-1.6, 4.4, -.4], 50); }); },
    // 2 ---- last year: Mr. Lee said it was raining cats and dogs (street, night) -> now he has eleven dogs
    cats(t, D) { cutAt(t, D, [.55],
      (u, d) => { NIGHT(); E.lampsOn(-40, 3, 150); hemi.intensity = 1.0; hemi.color.set(0x9aa8ff); renderer.toneMappingExposure = 1.15; show(lee); pl(lee, -X0 - 40, -9, .25);
        anim(lee, 'Surprised', u); lee.face('shock'); umbrella.visible = true; scene.add(umbrella); umbrella.position.set(-39.2, 3.0, -8.6); umbrella.rotation.set(0, 0, .12); RA(lee).rotation.set(-2.8, 0, .25); emote(lee, '!', u - .3);
        animals.forEach((a, i) => { const ph = (u * .55 + hash(i * 3)) % 1; PET(a, [-40 + (hash(i) - .5) * 16, 22 - ph * 22, -9 + (hash(i + 5) - .5) * 9 + 2], i, u, i); a.rotation.set(ph * 6 + i, i, ph * 3); if (ph > .97) a.visible = false; });
        glide(u, d, [-38.5, 3.2, 7], [-38.8, 3.4, 5.5], [-40, 8.5, -9], 58); },
      (u, d) => { NIGHT(); E.lampsOn(-40, 3, 150); hemi.intensity = 1.0; hemi.color.set(0x9aa8ff); renderer.toneMappingExposure = 1.15; show(lee); pl(lee, -X0 - 40, -11, 0);
        anim(lee, 'Shrugging', u); lee.face('worried'); emote(lee, 'sweat', u);
        dogs11.forEach((a, i) => { const ring = i < 5 ? 0 : 1, n = ring ? 6 : 5, ang = (i - (ring ? 5 : 0)) / n * PI * 1.6 - PI * .8 + (ring ? .25 : 0), r = ring ? 4.3 : 2.6;
          PET(a, [-40 + Math.sin(ang) * r, 0, -11 + Math.cos(ang) * r * .8 + 1], Math.atan2(-Math.sin(ang), -Math.cos(ang)) + PI, u, i); });
        glide(u, d, [-40, 7, 6], [-40, 6.2, 3.5], [-40, 3, -10.5], 50); }); },
    // 3 ---- Grandpa Walt moved in this year (sunny day, suitcase + WALT'S STUFF box) -> my favourite person in the world (yard, hearts)
    walt(t, D) { cutAt(t, D, [.5],
      (u, d) => { DAY(); show(walt, kid); const k = clamp01(u / d); walkClip(walt, [-56, -7], [-51, -11], k * 1.05); LUCKY(walt); walt.face('happy');
        attach(suitcase, RA(walt), [-.5, -1.9, 0]); RA(walt).rotation.set(0, 0, .12);
        mbox.visible = true; scene.add(mbox); mbox.position.set(-46.5, 1.1, -14); mbox.rotation.set(0, -.3, 0);
        pl(kid, -X0 - 47.5, -11.3, -1.57); anim(kid, 'Waving', u); kid.face('grin'); react(kid, u, .2, 'grin'); emote(kid, 'sparkle', u - .3);
        glide(u, d, [-50, 5.2, 4], [-50, 5.0, 2.2], [-50.5, 3.6, -11], 50); },
      (u, d) => { YARD(u, 11, 20); show(walt, kid); CHAIR(walt, u, 'Sitting_Idle'); LUCKY(walt); walt.face('happy'); react(walt, u, .3, 'grin'); HD(walt).rotation.y = -.5;
        pl(kid, .1, 1.6, -.6); anim(kid, 'Happy_Idle', u); KIDHAT(); kid.face('happy'); HD(kid).rotation.y = .35; emote(kid, 'heart', u - .3); emote(walt, 'heart', u - .55);
        cl(u, d, [-.6, 5.6, 11.5], [-.7, 5.4, 10.0], [-1.4, 4.2, -.2], 50); }); },
    // 4 ---- every New Year at midnight he shouts the same thing: "I could die happy right now!"
    catch(t, D) { cutAt(t, D, [.3, .6],
      (u, d) => { YARD(u, 11, 40); show(kid); pl(kid, 1, 3, -.4); anim(kid, 'Thinking', u); KIDHAT(); kid.face('worried'); emote(kid, 'sweat', u - .3);
        shotOn(u, d, kid, { dist: 7.5, yaw: .25, h: 4.2, look: 3.6 }); },
      (u, d) => { YARD(u, 12, 0); FW(u + 3, BURSTS(u + 3, .35)); const c = CF(); glide(u, d, [c.x - 2, c.y - 6, c.z + 30], [c.x - 1.5, c.y - 5, c.z + 26], [c.x, c.y + 3, c.z], 55); },
      (u, d) => { YARD(u, 12, 0); FW(u, [[X0 - 12, 44, -80, -.3, 0], [X0 + 8, 50, -85, .3, 3], [X0 - 4, 38, -75, .8, 4]]); show(walt);
        pl(walt, -3, 1.2, .1); anim(walt, 'Cheering', u); LUCKY(walt); speak(walt, u, 'grin'); emote(walt, 'sparkle', u - .2);
        cl(u, d, [-2.0, 2.6, 9.5], [-2.2, 2.8, 7.8], [-3, 5.6, 0], 52); }); },
    // 5 ---- "So I had a plan. Grandpa could not be happy at midnight." (OPERATION GRUMPY GRANDPA)
    plan(t, D) { cutAt(t, D, [.48],
      (u, d) => { YARD(u, 11, 41); paper.visible = true; paper.position.set(...W(7.6, 3.45, -2.4)); paper.rotation.set(-PI / 2, 0, .08);
        const p = paper.position; glide(u, d, [p.x + .2, p.y + 4.6, p.z + 3.4], [p.x + .1, p.y + 3.8, p.z + 2.6], [p.x, p.y, p.z - .2], 50); },
      (u, d) => { YARD(u + 1, 11, 41); show(kid); pl(kid, 5.5, .2, 0); anim(kid, 'Thinking', u, { offset: 2 }); KIDHAT(); kid.face('smug'); react(kid, u, .2, 'grin'); emote(kid, 'sparkle', u - .25);
        paper.visible = true; paper.position.set(...W(6, 3.45, -2.6)); paper.rotation.set(-PI / 2, 0, .08);
        shotOn(u, d, kid, { dist: 7.5, yaw: -.35, h: 4.4, look: 3.4 }); }); },
    // 6 ---- Leo plays the recorder. Badly. For three hours.
    leo(t, D) { cutAt(t, D, [.5],
      (u, d) => { YARD(u, 11, 45); show(leo); pl(leo, 4, 3.5, -.35); anim(leo, 'Breathing_Idle', u); RECORD(leo, u); LEOHAT(); leo.face('grin'); HD(leo).rotation.z = Math.sin(u * 6) * .08;
        shotOn(u, d, leo, { dist: 7.5, yaw: .2, h: 4.3, look: 3.7 }); },
      (u, d) => { YARD(u + 1, 11, 47); show(walt, leo); CHAIR(walt, u, 'Sitting_Idle'); LUCKY(walt); pose(walt, 'headHands'); walt.face('worried'); react(walt, u, .15, 'angry'); emote(walt, 'anger', u - .2);
        pl(leo, 2.6, 3.2, -.7); anim(leo, 'Breathing_Idle', u); RECORD(leo, u + 2); LEOHAT(); leo.face('grin');
        cl(u, d, [.2, 5.4, 12.5], [0, 5.2, 11.0], [-.6, 4.2, .6], 50); }); },
    // 7 ---- Pretzel eats Grandpa's lucky hat (runs past the snowman: the duck hides on its head)
    pretzel(t, D) { cutAt(t, D, [.55],
      (u, d) => { YARD(u, 11, 50); duck.visible = true; duck.position.set(...W(15.3, 7.75, -9.1)); duck.rotation.set(0, -.5, 0); duck.scale.setScalar(.6);
        const k = clamp01(u / d); const x = lerp(3, 14, k); dog.scale.setScalar(1.3); DOG(W(x, 0, 3.2), PI / 2, u, { run: 1, hat: true });
        cl(u, d, [5, 4.2, 14], [10, 4.6, 14], [x + 1.5, 4.0, -4], 52); },
      (u, d) => { YARD(u + 1, 11, 50); show(walt); CHAIR(walt, u, 'Sitting_Idle'); pose(walt, 'point', u); RA(walt).rotation.x = -1.4; RA(walt).rotation.y = -.6; walt.face('shock'); react(walt, u, .1, 'angry'); emote(walt, '!', u - .1);
        HD(walt).rotation.y = -.5; shotOn(u, d, walt, { dist: 8, yaw: -.4, h: 5.2, look: 4.4 }); }); },
    // 8 ---- salt instead of sugar in the cocoa
    cocoa(t, D) { cutAt(t, D, [.5],
      (u, d) => { YARD(u, 11, 52); const m = MUG(0, W(5, 3.4, -2.2)); STEAM(new THREE.Vector3(...W(5, 4.2, -2.2)), u);
        shaker.visible = true; scene.add(shaker); const sh = Math.sin(u * 22) * .15; shaker.position.set(...W(5.25, 5.3 + sh * .5, -2.2)); shaker.rotation.set(0, -.5, 1.7 + sh);
        saltGrains.forEach((s, i) => { const f = ((u * 2.2) + i / saltGrains.length) % 1; s.visible = true; s.position.set(...W(5.05 + (hash(i) - .5) * .2, 4.75 - f * 1.0, -2.2 + (hash(i + 2) - .5) * .2)); });
        glide(u, d, W(6.6, 5.2, 2.4), W(6.3, 5.0, 1.6), W(5.1, 4.4, -2.2), 50); },
      (u, d) => { YARD(u + 1, 11, 53); show(walt); CHAIR(walt, u, 'Sitting_Idle'); RA(walt).rotation.set(-2.0, 0, .35); const m = MUG(0, [0, 0, 0]); attach(m, RA(walt), [-.45, -1.75, .45], [PI / 2 - .3, 0, 0]);
        walt.face('neutral'); react(walt, u, .35, 'angry'); emote(walt, 'anger', u - .4); HD(walt).rotation.x = u > .35 ? -.15 : .1;
        shotOn(u, d, walt, { dist: 7.2, yaw: .2, h: 5.0, look: 4.3 }); }); },
    // 9 ---- "It worked. It always works." (Remy's smug look at us) -> 11:59 -> grumpiest man in town (pull out over the yard)
    grumpy(t, D) { cutAt(t, D, [.3, .5],
      (u, d) => { YARD(u, 11, 58); show(kid); pl(kid, 1.5, 3, .1); anim(kid, 'Happy_Idle', u); KIDHAT(); kid.face('smug'); HD(kid).rotation.y = .05; emote(kid, 'sparkle', u - .4);
        shotOn(u, d, kid, { dist: 6.5, yaw: 0, h: 4.4, look: 4.1, push: 1.2 }); },
      (u, d) => { YARD(u, 11, 59); const c = CF(); glide(u, d, [c.x + .5, c.y - 1, c.z + 13], [c.x + .4, c.y - .8, c.z + 11], [c.x, c.y, c.z], 50); },
      (u, d) => { YARD(u, 11, 59); show(walt, kid, leo, mom); CHAIR(walt, u, 'Sitting_Idle'); pose(walt, 'crossed'); walt.face('angry'); emote(walt, 'anger', u);
        pl(leo, 3.2, 3.6, -.8); anim(leo, 'Breathing_Idle', u); RECORD(leo, u); LEOHAT(); leo.face('grin');
        pl(kid, -6.2, 3, .5); anim(kid, 'Happy_Idle', u, { offset: 1 }); KIDHAT(); kid.face('smug');
        pl(mom, 7, -.2, -.5); anim(mom, 'Clapping', u); mom.face('happy');
        DOG(W(-.5, 0, 4.4), -.4, u, { sitP: 1, hat: true });
        cl(u, d, [-.6, 6.0, 12.5], [-.6, 9.0, 21], [-.6, 4.6, -1], 50); }); },
    // 10 ---- twelve o'clock, fireworks; Grandpa looks at the mess and laughs: "Honestly? I could die..."
    midnight(t, D) { cutAt(t, D, [.3, .66],
      (u, d) => { YARD(u, 12, 0); FW(u, BURSTS(u, .4)); show(walt, kid); CHAIR(walt, u, 'Sitting_Idle'); pose(walt, 'crossed'); walt.face('angry'); pl(kid, .3, 2, -.6); anim(kid, 'Breathing_Idle', u); KIDHAT(); kid.face('worried');
        cl(u, d, [1.5, 3.4, 16], [1.4, 3.6, 14], [-1, 14, -20], 55); },
      (u, d) => { YARD(u + 1, 12, 0); FW(u + 1, BURSTS(u + 1, .4)); show(walt, leo); const k = u / d;
        CHAIR(walt, u, k < .45 ? 'Sitting_Idle' : 'Cheering_While_Sitting'); walt.face('angry'); HD(walt).rotation.y = lerp(.6, -.4, clamp01(k / .45)); react(walt, u, d * .5, 'grin'); emote(walt, 'note', u - d * .55);
        pl(leo, 2.4, 3.6, -.9); anim(leo, 'Breathing_Idle', u); RECORD(leo, u); LEOHAT(); leo.face('grin'); DOG(W(-.5, 0, 4.4), -.4, u, { sitP: 1, hat: true });
        cl(u, d, [.4, 5.4, 12], [.2, 5.2, 10.6], [-1.2, 4.2, 0], 50); },
      (u, d) => { YARD(u + 2, 12, 0); FW(u + 2, BURSTS(u + 2, .4)); show(walt); pl(walt, -3, 1.4, .05); anim(walt, 'Laughing', u, { offset: .5 }); speak(walt, u, 'grin');
        cl(u, d, [-2.4, 4.6, 9.5], [-2.6, 4.9, 7.4], [-3, 5.0, 1], 50); }); },
    // 11 ---- Remy shouts first: "Let's do tonight again!" (push in hard)
    shout(t, D) { cutAt(t, D, [.42],
      (u, d) => { YARD(u, 12, 0); FW(u + 3, BURSTS(u + 3, .4)); show(kid, walt); pl(walt, -3, 1.4, .3); anim(walt, 'Laughing', u + 2); walt.face('talk');
        pl(kid, .4, 3.2, -.25); anim(kid, 'Breathing_Idle', u); KIDHAT(); kid.face('shock'); react(kid, u, .15, 'angry'); emote(kid, '!', u - .15);
        cl(u, d, [-.2, 4.4, 13.5], [-.2, 4.6, 10.5], [-1.2, 4.0, 1.5], 50); },
      (u, d) => { YARD(u + 1, 12, 0); FW(u + 4, BURSTS(u + 4, .4)); show(kid); pl(kid, .4, 3.2, .15); hop(kid, clamp01(u / (d * .9)), 1.4); kid.noUnclip = true; LA(kid).rotation.set(-2.5, 0, -.55); RA(kid).rotation.set(-2.5, 0, .55); KIDHAT(); kid.face('shock'); emote(kid, '!', u);
        shotOn(u, d, kid, { dist: 7.5, yaw: 0, h: 3.0, look: 4.0, push: 2.2 }); }); },
    // 12 ---- everything goes back to eleven o'clock: hands spin back; recorder, hat, cocoa all back
    rewind(t, D) { cutAt(t, D, [.38, .7],
      (u, d) => { const k = ease(u / d); YARD(u, 11, 60 - 60 * k); const c = CF(); glide(u, d, [c.x - 1, c.y - 2, c.z + 15], [c.x - .6, c.y - 1.2, c.z + 12], [c.x, c.y, c.z], 50); },
      (u, d) => { YARD(u, 11, 0); show(walt, leo); CHAIR(walt, u, 'Sitting_Talking'); LUCKY(walt); speak(walt, u, 'happy');
        pl(leo, 2.6, 3.4, -.7); anim(leo, 'Breathing_Idle', u); const k = ease(u / (d * .6)); RECORD(leo, u); LA(leo).rotation.x *= k; RA(leo).rotation.x *= k; LEOHAT(); leo.face('grin');
        if (u < d * .5) notes.forEach(n => n.visible = false); emote(leo, 'note', u - d * .5);
        cl(u, d, [.2, 5.4, 12.5], [0, 5.2, 11.2], [-.6, 4.2, .6], 50); },
      (u, d) => { YARD(u, 11, 1); const m = MUG(0, W(5, 3.4, -2.2)); STEAM(new THREE.Vector3(...W(5, 4.2, -2.2)), u); shaker.visible = true; scene.add(shaker); shaker.position.set(...W(6.1, 3.42, -2.0)); shaker.rotation.set(0, 0, 0);
        DOG(W(9, 0, 1.5), -.6, u, { sitP: 1 });
        glide(u, d, W(6.8, 5.6, 4.6), W(6.6, 5.2, 3.4), W(6.2, 3.6, -1.6), 50); }); },
    // 13 ---- "That was three hundred and twelve New Year's Eves ago." (chalk line on the shed, pull out to show all the tally marks)
    tally(t, D) { cutAt(t, D, [.42],
      (u, d) => { YARD(u, 11, 2); show(kid); pl(kid, 21.4, -10.4, PI + .15); anim(kid, 'Breathing_Idle', u); KIDHAT(); const k = ease(u / d); RA(kid).rotation.set(-2.5 + k * .7, 0, .05); attach(chalk, RA(kid), [-.5, -1.75, .1]); kid.face('smug');
        glide(u, d, W(24.5, 4.6, -4.5), W(24.0, 4.5, -5.6), W(21.6, 4.2, -12), 50); },
      (u, d) => { YARD(u + 1, 11, 2); show(kid); pl(kid, 22.6, -9.2, -2.7); anim(kid, 'Happy_Idle', u); KIDHAT(); kid.face('smug'); HD(kid).rotation.y = -.3; attach(chalk, RA(kid), [-.5, -1.75, .1]);
        glide(u, d, W(19.5, 4.6, 1.0), W(19.5, 5.2, 7.5), W(19.5, 3.6, -12), 50); }); },
    // 14 ---- Leo great at the recorder; Grandpa never gets older; I shout first. Last image = frame 0 again; the duck in Grandpa's hand
    last(t, D) { cutAt(t, D, [.3, .6],
      (u, d) => { YARD(u, 11, 30); show(leo, mom); pl(leo, 4, 3.5, -.3); anim(leo, 'Breathing_Idle', u); RECORD(leo, u, true); LEOHAT(); leo.face('happy'); emote(leo, 'sparkle', u - .3);
        pl(mom, 7.5, 1.5, -.9); anim(mom, 'Clapping', u); mom.face('grin');
        cl(u, d, [5.2, 5.4, 11.5], [5.0, 5.2, 10.2], [5.2, 4.4, 2.4], 50); },
      (u, d) => { YARD(u, 11, 45); show(walt, kid); CHAIR(walt, u, 'Cheering_While_Sitting'); LUCKY(walt); walt.face('grin'); pl(kid, .1, 1.6, -.6); anim(kid, 'Laughing', u); KIDHAT(); kid.face('grin');
        emote(walt, 'heart', u - .2); emote(kid, 'heart', u - .5);
        cl(u, d, [-.6, 5.6, 11.5], [-.7, 5.4, 10.0], [-1.4, 4.2, -.2], 50); },
      (u, d) => { YARD(u, 11, 59); show(walt, kid); CHAIR(walt, u, 'Sitting_Idle'); LUCKY(walt); walt.face('grin'); lib.pose(walt, 'give'); LA(walt).rotation.set(0, 0, 0); HD(walt).rotation.y = .25;
        duck.visible = true; duck.scale.setScalar(.75); attach(duck, RA(walt), [-.5, -1.25, .55], [PI / 2, 0, 0]); RA(walt).rotation.set(-1.5, -.25, .1);
        const k = ease(clamp01((u - d * .5) / (d * .45))); COVER(u, k); kid.face(k > .3 ? 'smug' : 'grin'); HD(kid).rotation.y = lerp(-1.2, 0, k);
        cl(u, d, [-5.6, 3.4, 11.5], [-5.2, 3.6, 10.2], [-2.2, 9.5, -10], 60); }); },
  };
  const clean = () => { dog.visible = false; dog.scale.setScalar(1); duck.visible = false; scene.add(duck); duck.scale.setScalar(.6); snow.visible = false; g.visible = false;
    stars.position.set(0, 0, 0); moon.position.set(-250, 260, -560);
    for (const o of [hatLucky, hatKid, hatLeo, recorder, shaker, suitcase, mbox, umbrella, chalk, ...mugs]) { scene.add(o); o.visible = false; }
    [...fw, ...steam, ...saltGrains, ...notes, ...animals, ...dogs11].forEach(o => o.visible = false); Object.values(C).forEach(c => c.noUnclip = false); paper.visible = false; };
  return Object.fromEntries(Object.entries(S).map(([k, f]) => [k, (t, D) => { clean(); f(t, D); }]));
}
