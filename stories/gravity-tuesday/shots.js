// Story: in this town gravity turns off every Tuesday at noon for one minute; anything past the clouds never comes back.
// Ben ties Grandma Rosie (who "forgets to hold on") to the porch with a pink jump rope every week. This Tuesday she is hanging laundry at 11:58,
// floats up at noon; Ben ties the garden hose round his waist (best friend Lily holds the other end, eating a sandwich) and floats after her.
// At the clouds she laughs: "I never forget to hold on. I let go." Grandpa ("moved to Florida") sits on the cloud on all their lost frisbees.
// Gravity returns, they land in Mr. Ortiz's pool. Duck: hidden among the floating laundry (noon), revealed on Grandma's head in the pool (last).
// Sets: engine street at noon (Ben's lamp post x=26), lib.kitchen (3000), backyard + neighbour pool (1000), cloud island (2000).
export const cast = { ben: 'ben', gran: 'grandma', pa: 'fogg', mom: 'mom', ortiz: 'mayor', lily: 'lily' };
let K, BY, SK, dog, clock, clockTex = {}, laundry = [], floaters = {}, rope, hose, glasses, keys, sandwich, birds = [], duck, ocar, splash = [], frisb = [], ropeRing, hoseRing, basket, tea;

export async function setup(E) {
  const { THREE, scene, std, basic, box, canvasTex, lib, C, HD, RA, hash } = E; const PI = Math.PI;
  // ambient occlusion (hi quality) must not see sprites (emotes), or they render as black squares
  const ao = E.composer.passes.find(p => p.overrideVisibility);
  if (ao) { const o = ao.overrideVisibility.bind(ao); ao.overrideVisibility = function () { o(); this.scene.traverse(obj => { if (obj.isSprite) obj.visible = false; }); }; }
  K = lib.kitchen(3000, 0); lib.decorateStreet();
  const ball = lib.ball, cyl = lib.cyl;
  const grp = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  // ---------------- BACKYARD (Grandma's house back + clothesline + faucet; Mr. Ortiz's pool over the fence) ----------------
  BY = { g: grp(1000, 0, 0), x: 1000, z: 0, w: (a, b, c) => [1000 + a, b, c] }; const g = BY.g; g.visible = false;
  { const gt = E.tex('/assets/tex/grass_col.jpg', 50); const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: gt, color: 0x9ee07a, roughness: .95 }));
    gr.rotation.x = -PI / 2; gr.receiveShadow = true; g.add(gr); }
  // house back wall (sunny yellow), windows, back door, roof edge
  box(40, 13, 3, std(0xffd86a), -4, 6.5, -16.5, g); box(41, .8, 4, std(0xffffff), -4, 13.2, -16.3, g);
  const roof = box(42, 1.2, 8, std(0xd84a3a), -4, 14.6, -15, g); roof.rotation.x = .35;
  for (const wx of [-16, 4, 12]) { box(4.4, 3.6, .3, std(0xffffff), wx, 7.6, -14.9, g, false); box(3.8, 3.0, .2, basic(0x9fd4f4), wx, 7.6, -14.75, g, false); box(.25, 3.0, .1, std(0xffffff), wx, 7.6, -14.6, g, false);
    box(1.0, 3.6, .2, std(0x3a9ad8), wx - 2.7, 7.6, -14.8, g, false); box(1.0, 3.6, .2, std(0x3a9ad8), wx + 2.7, 7.6, -14.8, g, false); }
  box(3.2, 6.4, .3, std(0x3a7ad8), -6, 4.0, -14.9, g, false); ball(g, [-4.9, 3.9, -14.6], .2, std(0xffd23a, { metalness: .5 }));
  // porch deck + posts + railing + steps
  box(16, .8, 6.5, std(0xc8844a), -6, .4, -11.9, g); for (let i = 0; i < 9; i++) box(.08, .02, 6.5, std(0x9a5a2a), -13.5 + i * 1.8, .82, -11.9, g, false);
  for (const px of [-13.6, 1.6]) box(.6, 7, .6, std(0xffffff), px, 3.5, -9.0, g);
  box(16, .4, .4, std(0xffffff), -6, 7, -9.0, g); box(4, .4, 2.2, std(0xc8844a), -6, .2, -7.6, g);
  BY.post = BY.w(1.6, 2.6, -9.0);
  // rocking chair on the porch
  { const ch = grp(-3, .8, -12.2, g); const m = std(0x2ab0a0); box(2.6, .3, 2.4, m, 0, 1.9, 0, ch); box(2.6, 3, .3, m, 0, 3.4, -1.1, ch); for (const sx of [-1.1, 1.1]) for (const sz of [-1, 1]) box(.25, 1.9, .25, m, sx, .95, sz, ch);
    BY.chair = BY.w(-3, .8, -12.0); }
  // faucet + coiled hose on the wall
  box(.5, .5, 1.0, std(0xb8b8c0, { metalness: .7, roughness: .3 }), 9, 2.2, -14.5, g); cyl(g, [9, 2.8, -14.1], .3, .3, .2, std(0xd83a3a)); BY.faucet = BY.w(9, 2.2, -13.9);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.1, .18, 8, 24), std(0x3ac85a)); r.rotation.x = PI / 2; r.position.set(9.5, .2 + i * .36, -12.8); r.castShadow = true; g.add(r); }
  // clothesline
  for (const px of [-7, 9]) { box(.4, 8, .4, std(0xeeeeee), px, 4, 2, g); box(3, .3, .3, std(0xeeeeee), px, 7.8, 2, g); }
  const line = cyl(g, [1, 7.5, 2], .05, .05, 16, std(0xffffff), 6); line.rotation.z = PI / 2;
  const L = (w, h, col, x, tex) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .12), tex ? new THREE.MeshStandardMaterial({ map: tex }) : std(col)); m.castShadow = true; scene.add(m);
    laundry.push({ m, base: BY.w(x, 7.5 - h / 2, 2), w, h }); m.visible = false; return m; };
  const stripes = canvasTex(128, 128, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#ff6aa0'; c.fillRect(0, i * H / 8, W, H / 8); } });
  const dots = canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#5ac8ff'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(12 + i * 26, 12 + j * 26, 7, 0, 7); c.fill(); } });
  L(3.4, 4.2, 0, -4.6, stripes); L(.7, 1.4, 0xffd23a, -2.2); L(.7, 1.4, 0x7a3ad8, -1.3); L(2.6, 2.6, 0xff5a3a, .6); L(.7, 1.4, 0x3ad86a, 2.6); L(3.2, 3.6, 0, 5.2, dots); L(.7, 1.4, 0xff8a1a, 7.6);
  // laundry basket
  basket = grp(0, 0, 0); { const m = std(0xd8a45a); cyl(basket, [0, .7, 0], 1.1, 1.3, 1.4, m); ball(basket, [0, 1.45, 0], 1.0, std(0xffffff), [1, .3, 1]); } basket.visible = false;
  // fence round the yard, neighbour fence at x = 18 (gate), Mr. Ortiz's pool beyond it
  lib.fence(g, -30, 18, 20, 0xffffff); { const fz = grp(18, 0, 0, g); fz.rotation.y = PI / 2; lib.fence(fz, -20, -2, 0, 0xffffff); lib.fence(fz, 6, 18, 0, 0xffffff); }
  lib.bush(g, [-12, 0, 16], 1.3, 1); lib.bush(g, [-20, 0, -6], 1.2, 1); lib.bush(g, [-26, 0, -10], 1.1, 1); lib.tree(g, [-24, 0, 6], 1.3, 3); lib.tree(g, [44, 0, -16], 1.4, 9); lib.tree(g, [12, 0, 30], 1.2, 5);
  { const wall = box(30, 12, 3, std(0xa8d8f0), 36, 6, -18, g); const rf = box(31, 1.2, 8, std(0x3a5ad8), 36, 13, -16.5, g); rf.rotation.x = .35; box(4, 3.4, .2, basic(0x9fd4f4), 30, 7, -16.4, g, false); box(4, 3.4, .2, basic(0x9fd4f4), 42, 7, -16.4, g, false); }
  // pool: white rim + bright water (bodies below y=0 are hidden by the grass, so swimmers look submerged)
  { const PX = 30, PZ = 2, PW = 16, PD = 11; BY.pool = BY.w(PX, 0, PZ);
    const tile = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#2ab8f0'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 5;
      for (let i = 0; i < 6; i++) { c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, 20 + i * 44 + Math.sin(x / 18 + i) * 7); c.stroke(); } });
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(2, 1.4); BY.water = tile;
    const wtr = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), new THREE.MeshStandardMaterial({ map: tile, roughness: .1, metalness: .1 })); wtr.rotation.x = -PI / 2; wtr.position.set(PX, .08, PZ); g.add(wtr);
    const rim = std(0xffffff); box(PW + 2, .5, 1, rim, PX, .25, PZ - PD / 2 - .5, g); box(PW + 2, .5, 1, rim, PX, .25, PZ + PD / 2 + .5, g); box(1, .5, PD, rim, PX - PW / 2 - .5, .25, PZ, g); box(1, .5, PD, rim, PX + PW / 2 + .5, .25, PZ, g);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .35, 10, 24), std(0xff5a3a)); ring.rotation.x = PI / 2; ring.position.set(PX + 5, .3, PZ + 3); g.add(ring);
    const um = grp(PX - 10, 0, PZ - 8, g); cyl(um, [0, 4, 0], .12, .12, 8, std(0xffffff)); const top = new THREE.Mesh(new THREE.ConeGeometry(4, 1.6, 8), std(0xffd23a)); top.position.y = 8.2; top.castShadow = true; um.add(top); }
  // ---------------- CLOUD ISLAND (2000) ----------------
  SK = { g: grp(2000, 0, 0), x: 2000, w: (a, b, c) => [2000 + a, b, c] }; SK.g.visible = false;
  { const wm = std(0xffffff, { roughness: 1 }), sh = std(0xeef4ff, { roughness: 1 });
    for (let i = 0; i < 26; i++) { const a = hash(i) * PI * 2, r = Math.sqrt(hash(i + 9)) * 12; ball(SK.g, [Math.cos(a) * r, -1.8 + hash(i + 4) * 1.2, Math.sin(a) * r - 2], 3.2 + hash(i + 2) * 2.4, i % 3 ? wm : sh, [1, .6, 1], 18); }
    for (let i = 0; i < 46; i++) { const a = hash(i * 3.3) * PI * 2, r = 40 + hash(i * 7.1) * 230; ball(SK.g, [Math.cos(a) * r, -34 - hash(i) * 10, Math.sin(a) * r], 12 + hash(i * 2.2) * 16, i % 4 ? wm : sh, [1, .5, 1], 16); }
    // the mountain of lost frisbees
    const cols = [0xff3a5a, 0xffd23a, 0x3ab8ff, 0x5ad85a, 0xff8a1a, 0xb45aff, 0xff5ab8, 0xffffff];
    let n = 0; for (let lv = 0; lv < 9; lv++) { const rr = 4.2 - lv * .45, cnt = Math.max(1, Math.round(rr * 4.5));
      for (let i = 0; i < cnt; i++) { const a = i / cnt * PI * 2 + lv, f = cyl(SK.g, [Math.cos(a) * rr * .8, 1.0 + lv * .55, -4 + Math.sin(a) * rr * .8], .95, .95, .18, std(cols[n++ % 8], { roughness: .4 }), 18);
        f.rotation.set((hash(n) - .5) * .9, 0, (hash(n + 1) - .5) * .9); } }
    SK.seat = SK.w(0, 5.6, -4);
    const sg = lib.sign('WELCOME TO\nFLORIDA', { w: 512, h: 300, bg: '#ff9a3a', fg: '#ffffff', font: 'bold 96px sans-serif', border: '#ffffff', pw: 4.2, ph: 2.46 });
    SK.g.add(sg); sg.position.set(6.5, 4.6, -1.5); sg.rotation.y = -.35; cyl(SK.g, [6.5, 1.8, -1.6], .15, .15, 4, std(0x8a5a32)); }
  // ---------------- digital clock (TUESDAY + time) ----------------
  for (const s of ['11:59', '11:58', '12:00']) clockTex[s] = canvasTex(512, 360, (c, W, H) => { c.fillStyle = '#1a1a2a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffd23a'; c.lineWidth = 16; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#ffd23a'; c.font = 'bold 66px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TUESDAY', W / 2, 78);
    c.shadowColor = '#ff3a3a'; c.shadowBlur = 24; c.fillStyle = s === '12:00' ? '#ff4a4a' : '#5aff7a'; c.font = 'bold 170px monospace'; c.fillText(s, W / 2, 222); });
  clock = grp(); { const face = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.4), new THREE.MeshBasicMaterial({ map: clockTex['11:59'], toneMapped: false })); face.position.z = .26; clock.add(face); clock.userData.face = face;
    box(5.2, 3.8, .5, std(0xd83a3a), 0, 0, 0, clock); const pole = box(.4, 8, .4, std(0x2a2a30), 0, -5.8, -.1, clock); clock.userData.pole = pole; } clock.visible = false;
  E.setClock = s => { clock.userData.face.material.map = clockTex[s]; };
  // ---------------- Noodle the dachshund ----------------
  dog = grp(); dog.visible = false;
  { const fur = std(0xa8582a, { roughness: .8 }), blk = basic(0x111111), pink = std(0xff7a9a), b = grp(0, 0, 0, dog); dog.userData.body = b;
    ball(b, [0, 1.25, 0], .62, fur, [1, .9, 2.6]); const head = grp(0, 1.7, 1.75, b); dog.userData.head = head;
    ball(head, [0, 0, 0], .55, fur); ball(head, [0, -.12, .55], .3, fur, [1, .8, 1.4]); ball(head, [0, -.02, .98], .12, blk);
    for (const s of [-1, 1]) { ball(head, [s * .24, .14, .42], .1, blk); ball(head, [s * .2, .18, .5], .035, basic(0xffffff)); const ear = ball(head, [s * .5, -.15, -.05], .3, std(0x6a3418), [.45, 1.2, .8]); ear.rotation.z = s * .2; }
    dog.userData.tongue = ball(head, [0, -.38, .7], .12, pink, [1, .4, 1.4]);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(.5, .1, 8, 18), std(0xff3a5a)); collar.position.set(0, 1.45, 1.35); collar.rotation.x = .3; b.add(collar);
    dog.userData.legs = []; for (const [x, z] of [[-.35, 1.1], [.35, 1.1], [-.35, -1.1], [.35, -1.1]]) { const l = grp(x, .9, z, b); cyl(l, [0, -.4, 0], .15, .17, .8, fur, 10); dog.userData.legs.push(l); }
    const tail = grp(0, 1.4, -1.6, b); cyl(tail, [0, .35, 0], .06, .13, .8, fur, 8); tail.rotation.x = -.7; dog.userData.tail = tail; }
  // ---------------- floating junk (street) ----------------
  const F = (k, mk) => { const o = mk(); o.visible = false; scene.add(o); floaters[k] = o; return o; };
  F('bowl', () => { const q = new THREE.Group(); cyl(q, [0, .4, 0], .6, 1.0, .8, std(0x3a8ad8)); ball(q, [0, .85, 0], .9, std(0xffffff), [1, .15, 1]); for (let i = 0; i < 8; i++) ball(q, [(hash(i) - .5) * 2.6, 1.4 + hash(i + 3) * 1.6, (hash(i + 5) - .5) * 2.6], .16, std(0xffb43a), [1, .6, 1], 8); return q; });
  F('bike', () => { const q = new THREE.Group(); const m = std(0xff3a8a, { metalness: .3, roughness: .4 }), tm = std(0x222222);
    for (const s of [-1.5, 1.5]) { const w = new THREE.Mesh(new THREE.TorusGeometry(1, .12, 8, 24), tm); w.position.set(s, 0, 0); q.add(w); }
    const a = cyl(q, [0, .6, 0], .1, .1, 2.6, m, 8); a.rotation.z = PI / 2; const b2 = cyl(q, [-.8, .3, 0], .1, .1, 1.4, m, 8); b2.rotation.z = .9; const c2 = cyl(q, [.9, .5, 0], .1, .1, 1.3, m, 8); c2.rotation.z = -.5;
    box(.9, .2, .4, std(0x222222), -.9, 1.0, 0, q); const hb = cyl(q, [1.2, 1.2, 0], .08, .08, 1.4, tm, 8); hb.rotation.x = PI / 2; return q; });
  F('cat', () => { const q = new THREE.Group(); const m = std(0x8a8a9a); ball(q, [0, 0, 0], .7, m, [1, .8, 1.5]); ball(q, [0, .5, 1], .5, m);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.18, .4, 4), m); e.position.set(s * .25, .95, 1); q.add(e); ball(q, [s * .18, .6, 1.42], .08, basic(0x3aff6a)); }
    const tl = cyl(q, [0, .4, -1.3], .08, .1, 1.3, m, 8); tl.rotation.x = -.8; return q; });
  F('ball', () => { const q = new THREE.Group(); ball(q, [0, 0, 0], .8, std(0xff3a3a, { roughness: .4 })); const s = new THREE.Mesh(new THREE.TorusGeometry(.8, .1, 6, 24), std(0xffffff)); q.add(s); return q; });
  F('lid', () => { const q = new THREE.Group(); cyl(q, [0, 0, 0], 1.3, 1.3, .2, std(0x7a8a9a, { metalness: .6, roughness: .4 })); cyl(q, [0, .25, 0], .2, .2, .3, std(0x7a8a9a)); return q; });
  F('book', () => { const q = new THREE.Group(); box(1.4, .3, 1.9, std(0x5ad85a), 0, 0, 0, q); box(1.3, .25, 1.8, std(0xffffff), .06, 0, 0, q, false); return q; });
  for (let i = 0; i < 7; i++) { const f = cyl(scene, [0, 0, 0], .95, .95, .18, std([0xff3a5a, 0xffd23a, 0x3ab8ff, 0x5ad85a, 0xff8a1a, 0xb45aff, 0xff5ab8][i], { roughness: .4 }), 18); f.visible = false; frisb.push(f); }
  // ---------------- props on people ----------------
  const tube = (col) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), std(col, { roughness: .5 })); m.castShadow = true; m.visible = false; scene.add(m); return m; };
  rope = tube(0xff5ab0); hose = tube(0x2ec850);
  E.setTube = (m, pts, r = .16) => { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 48, r, 8, false); m.visible = true; };
  const ring = (col, r) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1.0, r, 8, 28), std(col)); m.scale.set(1.12, .62, 1); m.rotation.x = PI / 2; m.visible = false; return m; };
  ropeRing = ring(0xff5ab0, .14); C.gran.J.Torso.add(ropeRing); ropeRing.position.y = -.55;
  hoseRing = ring(0x2ec850, .17); C.ben.J.Torso.add(hoseRing); hoseRing.position.y = -.6;
  glasses = grp(0, 0, 0, HD(C.gran)); { const m = std(0xd83a8a, { metalness: .3 }); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.24, .06, 8, 20), m); r.position.set(s * .3, 0, 0); glasses.add(r); }
    box(.25, .06, .06, m, 0, 0, 0, glasses, false); glasses.position.set(0, 1.25, .25); glasses.rotation.x = -1.1; } glasses.visible = false;
  keys = grp(); { const m = std(0xffd23a, { metalness: .7, roughness: .25 }); const r = new THREE.Mesh(new THREE.TorusGeometry(.4, .07, 8, 20), m); keys.add(r);
    for (const [a, s] of [[-.4, 1], [.5, .9]]) { const k = grp(Math.sin(a) * .9, -Math.cos(a) * .9, 0, keys); k.rotation.z = a; box(.18, 1.1, .08, m, 0, 0, 0, k); box(.35, .18, .08, m, .12, -.4, 0, k); ball(k, [0, .65, 0], .25, m, [1, 1, .3]); }
    const tag = box(.9, .6, .05, std(0xff5ab0), .9, -.6, 0, keys, false); } keys.visible = false;
  sandwich = grp(); { box(1.3, .25, 1.3, std(0xf4d8a0), 0, 0, 0, sandwich); box(1.4, .12, 1.4, std(0x5ad85a), 0, .17, 0, sandwich, false); box(1.35, .12, 1.35, std(0xff5a3a), 0, .27, 0, sandwich, false); box(1.3, .25, 1.3, std(0xf4d8a0), 0, .45, 0, sandwich); } sandwich.visible = false;
  tea = grp(); { cyl(tea, [0, .35, 0], .35, .4, .7, std(0xffffff)); const h = new THREE.Mesh(new THREE.TorusGeometry(.2, .06, 6, 12), std(0xffffff)); h.position.set(.45, .38, 0); tea.add(h); ball(tea, [0, 1.2, 0], .3, std(0xa05a2a), [1, .6, 1]); } tea.visible = false;
  for (let i = 0; i < 6; i++) { const b = grp(); const m = std(i % 2 ? 0x3ab8ff : 0xffffff); ball(b, [0, 0, 0], .35, m, [1, .8, 1.6], 10); ball(b, [0, .2, .45], .22, m, [1, 1, 1], 10);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(.08, .25, 6), std(0xffa21a)); bk.rotation.x = PI / 2; bk.position.set(0, .2, .72); b.add(bk);
    b.userData.w = [-1, 1].map(s => { const wg = grp(s * .25, .1, 0, b); box(1.1, .06, .55, m, s * .55, 0, 0, wg); return wg; }); b.visible = false; birds.push(b); }
  duck = lib.duck(.9); ocar = lib.car(0x2ab8a0);
  for (let i = 0; i < 18; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.4, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .85, roughness: .2 })); s.visible = false; scene.add(s); splash.push(s); }
}

export function shots(E) {
  const { THREE, lib, DAY, show, place, idle, sit, C, cam, setSun, hemi, skyMat, scene, renderer, bloom, street, LA, RA, LL, RL, HD, ease, lerp, clamp01, hash, sky } = E;
  const { ben, gran, pa, mom, ortiz, lily } = C; const PI = Math.PI;
  const { cut, cutAt, glide, shotOn, pose, react, speak, hop } = lib; const emote = (c, k, t) => { if (t > 0) lib.emote(c, k, t); };
  // ---- lighting ----
  const NOON = (at = [20, 0, -10]) => { DAY(); skyMat.uniforms.top.value.set(0x2a8af0); skyMat.uniforms.bot.value.set(0xbfe6ff); setSun(0xfff6e4, 2.8, at, [20, 70, 30], 45);
    hemi.intensity = 1.25; scene.fog = new THREE.Fog(0xcfe8ff, 160, 600); bloom.strength = .25; };
  const YARD = (at = [0, 0, 0]) => { NOON(BY.w(at[0], 0, at[2])); street.visible = false; BY.g.visible = true; sky.position.set(BY.x, 0, 0); };
  const SKY = () => { DAY(); skyMat.uniforms.top.value.set(0x2a7ae8); skyMat.uniforms.bot.value.set(0xe8f6ff); street.visible = false; SK.g.visible = true; sky.position.set(SK.x, 0, 0);
    setSun(0xfff6e4, 2.6, SK.w(0, 0, -2), [25, 60, 35], 30); hemi.intensity = 1.35; scene.fog = new THREE.Fog(0xe8f6ff, 120, 420); bloom.strength = .3; };
  const KIT = () => { DAY(); K.show(); K.light(); };
  // ---- floating bodies: torso centre at p, yaw/pitch/roll ----
  const _q = new THREE.Quaternion(), _v = new THREE.Vector3();
  const fl = (c, p, yaw = 0, roll = 0, pitch = 0) => { c.root.rotation.order = 'YXZ'; c.root.rotation.set(pitch, yaw, roll); _q.setFromEuler(c.root.rotation);
    _v.set(0, 3, 0).applyQuaternion(_q); c.root.position.set(p[0] - _v.x, p[1] - _v.y, p[2] - _v.z); };
  const drift = (c, t, k = 1) => { LA(c).rotation.set(-.4 + Math.sin(t * 1.7) * .25 * k, 0, .9 + Math.sin(t * 1.3) * .2 * k); RA(c).rotation.set(-.3 + Math.sin(t * 1.5 + 1) * .25 * k, 0, -.9 - Math.sin(t * 1.1) * .2 * k);
    LL(c).rotation.set(-.3 + Math.sin(t * 1.2) * .3 * k, 0, .15); RL(c).rotation.set(.2 + Math.sin(t * 1.4 + 2) * .3 * k, 0, -.15); };
  // hand of an arm (LA s=1, RA s=-1) in world space; grab moves the whole character so that hand touches a world point
  const hand = (c, arm, s) => { c.root.updateMatrixWorld(true); return new THREE.Vector3(s * .5, -1.45, 0).applyMatrix4(arm.matrixWorld); };
  const grab = (c, arm, s, P) => { const h = hand(c, arm, s); c.root.position.x += P[0] - h.x; c.root.position.y += P[1] - h.y; c.root.position.z += P[2] - h.z; };
  const torso = c => { c.root.updateMatrixWorld(true); return new THREE.Vector3(0, -.6, 0).applyMatrix4(c.J.Torso.matrixWorld); };
  const DOG = (x, y, z, yaw, t = 0, { pitch = 0, roll = 0, paddle = 0 } = {}) => { dog.visible = true; dog.position.set(x, y, z); dog.rotation.set(pitch, yaw, roll, 'YXZ'); const u = dog.userData;
    u.tail.rotation.z = Math.sin(t * 14) * .6; u.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 8 + i * 1.7) * .6 * (paddle || .3)); u.head.rotation.z = Math.sin(t * 1.5) * .12; };
  const FLOAT = (k, p, t, rs = [1, 1, 1]) => { const o = floaters[k]; o.visible = true; o.position.set(p[0], p[1] + Math.sin(t * 1.3 + p[0]) * .25, p[2]); o.rotation.set(t * .4 * rs[0], t * .3 * rs[1] + p[2], t * .5 * rs[2]); };
  const FRIS = (i, p, t) => { const f = frisb[i]; f.visible = true; f.position.set(...p); f.rotation.set(.5 + Math.sin(t + i) * .3, t * 4, .3); };
  const CLOCK = (s, p, yaw = 0, pole = true) => { clock.visible = true; E.setClock(s); clock.position.set(...p); clock.rotation.set(0, yaw, 0); clock.userData.pole.visible = pole; };
  const BIRD = (i, p, yaw, t) => { const b = birds[i]; b.visible = true; b.position.set(...p); b.rotation.set(0, yaw, 0); b.userData.w.forEach((w, j) => w.rotation.z = (j ? -1 : 1) * Math.sin(t * 14 + i) * .7); };
  const LAUND = (u, rise = 0) => laundry.forEach((l, i) => { l.m.visible = true; const k = ease(clamp01(rise - i * .04)); l.m.position.set(l.base[0] + Math.sin(i * 2.1) * 2.5 * k, l.base[1] + k * (8 + i * 1.3) + Math.sin(u * 2 + i) * .2 * k, l.base[2] + Math.cos(i * 1.7) * 2 * k);
    l.m.rotation.set(Math.sin(u + i) * .5 * k, (i - 3) * .4 * k, Math.sin(u * 1.3 + i * 2) * .6 * k + Math.sin(u * 2 + i) * .05); });
  const LAMP = [26, -13.5];
  const LILY = u => { fl(lily, [0, 0, 0], .1, PI - .55 + Math.sin(u * 2) * .06, 0); drift(lily, u, .5); pose(lily, 'armsUp'); grab(lily, LA(lily), 1, [BY.faucet[0] - .2, BY.faucet[1] + .1, BY.faucet[2] + .4]); };   // lamp post near Ben's house (pole 0.4 thick, 9 high)

  const S = {
    // 1 ---- frame 0: Ben floating upside down, clinging to the lamp post at noon, everything floating around him; the TUESDAY 12:00 clock
    hook(t, D) { NOON([24, 0, -12]); show(ben); cutAt(t, D, [.55],
      (u, d) => { fl(ben, [0, 0, 0], .25, PI + .15); drift(ben, u, .6); LA(ben).rotation.set(0, 0, 1.75); RA(ben).rotation.set(-.6 + Math.sin(u * 2) * .2, 0, -1.2);
        grab(ben, LA(ben), 1, [LAMP[0] - .25, 7.2, LAMP[1] + .15]); ben.face('shock'); react(ben, u, .9, 'grin'); emote(ben, '!', u);
        DOG(LAMP[0] - 4.5, 4.2, LAMP[1] + 1.5, 1.2, u, { roll: PI * .7 + u * .3, paddle: 1 });
        FLOAT('bowl', [LAMP[0] + 5.5, 11.5, LAMP[1] + 1], u); FLOAT('cat', [LAMP[0] - 4.5, 10.5, LAMP[1] - 1.5], u); FLOAT('ball', [LAMP[0] + 3.5, 4.6, LAMP[1] + 2.5], u);
        FRIS(0, [LAMP[0] - 1.5, 12.5 + u * .8, LAMP[1] - 1], u); FLOAT('book', [LAMP[0] + 1.2, 12.2, LAMP[1] - 2], u);
        CLOCK('12:00', [LAMP[0] + 6.5, 7.2, LAMP[1] - 3], -.25);
        const tc = torso(ben); glide(u, d, [tc.x + .8, tc.y + .2, tc.z + 16], [tc.x + .7, tc.y + .4, tc.z + 13.5], [tc.x + .6, tc.y - .3, tc.z], 55); },
      (u, d) => { // pull out: the whole street floating
        fl(ben, [0, 0, 0], .25, PI + .15); drift(ben, u, .6); LA(ben).rotation.set(0, 0, 1.75); grab(ben, LA(ben), 1, [LAMP[0] - .25, 7.2, LAMP[1] + .15]); ben.face('grin');
        show(ortiz, mom); fl(ortiz, [LAMP[0] - 16, 6 + Math.sin(u) * .3, -6], .5, .6, .2); drift(ortiz, u); ortiz.face('shock');
        fl(mom, [LAMP[0] + 12, 9.5, -16], -.4, -.5, 0); drift(mom, u); mom.face('worried');
        FLOAT('bike', [LAMP[0] - 7, 6.5, LAMP[1] + 4], u); FLOAT('lid', [LAMP[0] + 6, 4.5, LAMP[1] + 5], u); FLOAT('bowl', [LAMP[0] + 2.8, 9.6, LAMP[1] + 1], u);
        DOG(LAMP[0] - 4.5, 4.4, LAMP[1] + 1.5, 1.2, u, { roll: PI * .7, paddle: 1 });
        for (let i = 0; i < 5; i++) FRIS(i, [LAMP[0] - 12 + i * 6, 15 + i * 2.5 + u * 2, LAMP[1] - 4 + (i % 2) * 6], u);
        CLOCK('12:00', [LAMP[0] + 6.5, 7.2, LAMP[1] - 3], -.25);
        glide(u, d, [LAMP[0] + 1, 8, LAMP[1] + 22], [LAMP[0] + 1, 10, LAMP[1] + 34], [LAMP[0] - 1, 8, LAMP[1] - 2], 55); }); },
    // 2 ---- 11:59 everybody grabs: clock, Mom + fridge, Mr. Ortiz + car
    grab(t, D) { cutAt(t, D, [.3, .63],
      (u, d) => { NOON([LAMP[0], 0, LAMP[1]]); show(ben); place(ben, LAMP[0] + 2.5, LAMP[1] + 2.5, -.4); pose(ben, 'point', u); RA(ben).rotation.x = -2.2; ben.face('worried'); emote(ben, 'sweat', u);
        CLOCK('11:59', [LAMP[0] + 6.5, 7.2, LAMP[1] - 3], -.25);
        glide(u, d, [LAMP[0] + 3.5, 6.5, LAMP[1] + 15], [LAMP[0] + 3.7, 6.5, LAMP[1] + 13.5], [LAMP[0] + 4.6, 5.6, LAMP[1]], 50); },
      (u, d) => { KIT(); show(mom); const [fx, , fz] = K.spots.fridge; // mom floating, holding the fridge handle
        fl(mom, [0, 0, 0], .15, -1.3 + Math.sin(u * 2) * .08, 0); drift(mom, u, .5); pose(mom, 'armsUp'); grab(mom, LA(mom), 1, [fx - 2.1, 5.6, fz - .6]);
        mom.face('worried'); react(mom, u, .5, 'shock'); emote(mom, 'sweat', u);
        glide(u, d, [fx - 4, 6.2, fz + 17], [fx - 3.8, 6.2, fz + 15.5], [fx - 3.2, 5.2, fz], 50); },
      (u, d) => { NOON([14, 0, 8]); show(ortiz); ocar.visible = true; ocar.position.set(8, 0, 5.4); ocar.rotation.y = 0;
        fl(ortiz, [0, 0, 0], .1, -1.25 - Math.sin(u * 3) * .12, 0); drift(ortiz, u, .5); pose(ortiz, 'armsUp');
        grab(ortiz, LA(ortiz), 1, [2.4, 3.2, 7.4]); ortiz.face('shock'); react(ortiz, u, .4, 'angry'); emote(ortiz, 'anger', u - .4);
        glide(u, d, [2, 5.5, 24], [2.2, 5.6, 22], [2.2, 4.2, 6], 50); }); },
    // 3 ---- Noodle just grabs me
    noodle(t, D) { NOON([14, 0, -14]); show(ben); const x = 14, z = -12; fl(ben, [x, 5.2 + Math.sin(t * 1.5) * .2, z], .2, .25, -.2); drift(ben, t, .7); ben.face('happy'); react(ben, t, D * .4, 'grin');
      ben.root.updateMatrixWorld(true); const f = new THREE.Vector3(0, -2.0, .15).applyMatrix4(RL(ben).matrixWorld);
      DOG(f.x + 2.6, f.y - 1.6, f.z + .2, -PI / 2, t, { paddle: 1 }); emote(ben, 'heart', t - D * .4);
      glide(t, D, [x + 2.5, 5, z + 15], [x + 2.2, 4.8, z + 13], [x + 1.6, 4.2, z], 50); },
    // 4 ---- past the clouds never comes back: frisbees drifting up into the clouds
    sky(t, D) { cutAt(t, D, [.5],
      (u, d) => { NOON([14, 0, -14]); show(ben); place(ben, 14, -11, PI - .2); pose(ben, 'pointUp', u); ben.face('worried'); emote(ben, '?', u - .3);
        for (let i = 0; i < 4; i++) FRIS(i, [9 + i * 3, 11 + i * 3 + u * 3, -3 + (i % 2) * 4], u);
        glide(u, d, [16, 2.5, -24], [15.8, 2.4, -23.4], [13.5, 7.5, -8], 62); },
      (u, d) => { SKY(); for (let i = 0; i < 5; i++) FRIS(i, SK.w(-14 + i * 6, -26 + u * 6 + i * 2, 20 + (i % 2) * 4), u);
        glide(u, d, SK.w(0, -26, 52), SK.w(0, -22, 50), SK.w(0, -12, 0), 55); }); },
    // 5 ---- Grandma Rosie forgets everything: glasses (on her head), keys, and on Tuesdays to hold on
    gran(t, D) { cutAt(t, D, [.5],
      (u, d) => { YARD([-6, 0, -11]); show(gran); glasses.visible = true; place(gran, ...BY.w(-8, 0, -11.5).filter((_, i) => i !== 1), .3, .8); pose(gran, 'think', u); gran.face('sus'); emote(gran, '?', u - .2);
        shotOn(u, d, gran, { dist: 9, yaw: .2, h: 5.2, look: 5.0 }); },
      (u, d) => { // last Tuesday: Grandma drifting up with her tea, Ben grabbing her ankle
        YARD([0, 0, 0]); show(gran, ben); const k = ease(u / d);
        fl(gran, BY.w(-2, 12 + k * 1.5, -2), .3, .15, .1); drift(gran, u); gran.face('happy'); tea.visible = true; tea.position.set(...BY.w(-.2, 13.6 + k * 1.5, -1.2)); tea.rotation.z = u * .5;
        gran.root.updateMatrixWorld(true); const ank = new THREE.Vector3(0, -1.85, 0).applyMatrix4(LL(gran).matrixWorld);
        fl(ben, BY.w(-2, 6, -2), -.1, 0, 0); pose(ben, 'armsUp'); grab(ben, LA(ben), 1, [ank.x, ank.y - .2, ank.z]); LL(ben).rotation.x = Math.sin(u * 7) * .5; RL(ben).rotation.x = -Math.sin(u * 7) * .5;
        ben.face('shock'); emote(ben, 'sweat', u);
        glide(u, d, BY.w(4, 7, 16), BY.w(4, 9, 15), BY.w(-2, 9.5, -2), 55); }); },
    // 6 ---- pink jump rope "seatbelt": Ben ties her to the porch post; Grandma's sneaky hand on the knot (rewatch clue)
    rope(t, D) { YARD([-3, 0, -11]); show(gran, ben); const [cx, cy, cz] = BY.chair; place(gran, cx, cz, 0, cy); sit(gran); ropeRing.visible = true;
      const tp = () => { const w = torso(gran); E.setTube(rope, [[w.x + 1.1, w.y, w.z + .1], [w.x + 2.6, w.y - .9, w.z + .9], [BY.post[0] - 1.2, BY.post[1] - .2, BY.post[2] - .3], [BY.post[0] - .3, BY.post[1], BY.post[2]]], .13); };
      cutAt(t, D, [.38, .7],
        (u, d) => { place(ben, cx + 3.0, cz + 1.4, -PI / 2 - .3, cy); pose(ben, 'give', u); LA(ben).rotation.x = -1.4 + Math.sin(u * 12) * .25; RA(ben).rotation.x = -1.4 - Math.sin(u * 12) * .25; ben.face('angry');
          gran.face('happy'); pose(gran, 'wave', u); tp(); glide(u, d, [cx + .5, 5.5, cz + 15], [cx + .6, 5.4, cz + 13.5], [cx + 1.6, 3.6, cz], 50); },
        (u, d) => { place(ben, cx + 3.6, cz + 3.4, .4, cy); pose(ben, 'cheer', u); ben.face('grin'); react(ben, u, .1, 'grin'); emote(ben, 'sparkle', u);
          gran.face('neutral'); tp(); glide(u, d, [cx + 7, 5, cz + 15], [cx + 6.6, 5, cz + 14], [cx + 2.2, 3.6, cz + 1.5], 50); },
        (u, d) => { place(ben, cx + 4.5, cz + 5, -.7, cy); idle(ben, u); ben.face('happy');
          RA(gran).rotation.set(.7, 0, -.3); gran.face('smug'); react(gran, u, .5, 'smug'); emote(gran, 'sparkle', u - .5); tp();
          glide(u, d, [cx - 2.5, 4.6, cz + 7.5], [cx - 2.2, 4.6, cz + 6.8], [cx + .4, 3.4, cz], 50); }); },
    // 7 ---- 11:58, Grandma outside hanging laundry, checking the clock (smug)
    laundry(t, D) { YARD([0, 0, 2]); cutAt(t, D, [.35, .72],
      (u, d) => { CLOCK('11:58', BY.w(-12, 10, -14.6), 0, false); glide(u, d, BY.w(-12, 10, -6), BY.w(-12, 10, -6.8), BY.w(-12, 10, -14.6), 50); },
      (u, d) => { show(gran); LAUND(u, 0); place(gran, ...BY.w(-1.4, 0, 4.2).filter((_, i) => i !== 1), PI - .25); pose(gran, 'armsUp'); gran.face('happy');
        basket.visible = true; basket.position.set(...BY.w(1.2, 0, 5.2));
        glide(u, d, BY.w(2, 5.5, -9), BY.w(1.6, 5.5, -7.8), BY.w(-.6, 5.2, 3), 50); },
      (u, d) => { show(gran); LAUND(u, 0); place(gran, ...BY.w(-1.4, 0, 4.2).filter((_, i) => i !== 1), -.4); pose(gran, 'think', u); gran.face('smug'); react(gran, u, .3, 'smug');
        basket.visible = true; basket.position.set(...BY.w(1.2, 0, 5.2));
        glide(u, d, BY.w(-4, 5.4, 13), BY.w(-3.8, 5.4, 11.8), BY.w(-1.4, 4.8, 4.2), 50); }); },
    // 8 ---- 12:00: the laundry floats up (duck hidden among it), then Grandma
    noon(t, D) { YARD([0, 0, 2]); cutAt(t, D, [.22, .6],
      (u, d) => { CLOCK('12:00', BY.w(-12, 10, -14.6), 0, false); glide(u, d, BY.w(-12, 10, -7.5), BY.w(-12, 10, -6.8), BY.w(-12, 10, -14.6), 50); },
      (u, d) => { LAUND(u, u / d * 1.1); const k = ease(u / d); duck.visible = true; duck.position.set(...BY.w(2.2 + k * .8, 6.4 + k * 9.5, 2.6)); duck.rotation.set(.3 + u * .5, u * .8, .4);
        glide(u, d, BY.w(1, 6, -12), BY.w(1, 10, -11), BY.w(1, 9 + k * 5, 2), 58); },
      (u, d) => { LAUND(u, 1.1 + u); show(gran); const k = ease(u / d); fl(gran, BY.w(-1.4, 3.4 + k * 5, 4.2), PI - .2, Math.sin(u) * .2, -.15 * k); drift(gran, u); pose(gran, 'cheer', u, k);
        gran.face('happy'); react(gran, u, .2, 'grin');
        glide(u, d, BY.w(-1, 4.5, -5), BY.w(-1, 5.5, -6), BY.w(-1.4, 6 + k * 4.5, 4.2), 55); }); },
    // 9 ---- garden hose round my waist, jump
    hose(t, D) { YARD([4, 0, -6]); show(ben); hoseRing.visible = true; const hp = (extra = []) => { const w = torso(ben); E.setTube(hose, [[...BY.faucet], [BY.faucet[0] - .5, .4, BY.faucet[2] + 2], ...extra, [w.x - 1.15, w.y, w.z]], .17); };
      cutAt(t, D, [.45],
        (u, d) => { place(ben, ...BY.w(6, 0, -8).filter((_, i) => i !== 1), -.3); pose(ben, 'hold'); LA(ben).rotation.x = -1.0 + Math.sin(u * 10) * .3; ben.face('angry'); react(ben, u, .6, 'angry'); emote(ben, 'anger', u - .6);
          hp([[BY.faucet[0] - 2, .4, -9]]); glide(u, d, BY.w(7.5, 5, 2), BY.w(7.3, 5, .8), BY.w(6, 3.4, -8), 50); },
        (u, d) => { const k = ease(u / d); place(ben, ...BY.w(6 - k * 4, 0, -8 + k * 6).filter((_, i) => i !== 1), -.6, k * 7); if (u < .3) hop(ben, u / .6); else pose(ben, 'armsUp'); ben.face('angry');
          hp([[BY.faucet[0] - 1, .4, -9], [BY.faucet[0] - 4, 1, -6]]); glide(u, d, BY.w(10, 4, 10), BY.w(10, 5, 10), BY.w(3, 3 + k * 6, -5), 55); }); },
    // 10 ---- Lily holds the other end (one hand on the faucet), eating a sandwich
    lily(t, D) { YARD([8, 0, -10]); show(lily, ben); hoseRing.visible = true; cutAt(t, D, [.5],
      (u, d) => { LILY(u); lily.face('worried'); react(lily, u, .7, 'shock'); emote(lily, 'sweat', u);
        const hl = hand(lily, LA(lily), 1); fl(ben, BY.w(3, 14 + u * .6, -6), .3, .3); pose(ben, 'armsUp'); ben.face('worried'); const w = torso(ben);
        E.setTube(hose, [[...BY.faucet], [hl.x, hl.y, hl.z + .3], [hl.x - 2, hl.y + 4, hl.z + 2], [w.x + .5, w.y - 1, w.z]], .17);
        const c = torso(lily); glide(u, d, [c.x + 1, c.y + 2.5, c.z + 12], [c.x + 1, c.y + 2.6, c.z + 11], [c.x, c.y + 1.5, c.z], 55); },
      (u, d) => { LILY(u); lily.face('happy'); speak(lily, u, 'happy');
        const hd = new THREE.Vector3(); HD(lily).getWorldPosition(hd); sandwich.visible = true; sandwich.position.set(hd.x + 1.1, hd.y - .4, hd.z + .9); sandwich.rotation.set(u * .6, u, .3);
        const hl = hand(lily, LA(lily), 1); E.setTube(hose, [[...BY.faucet], [hl.x, hl.y, hl.z + .3], [hl.x - 2, hl.y + 4, hl.z + 2], [hl.x - 4, hl.y + 10, hl.z + 4]], .17);
        glide(u, d, [hd.x + 1.6, hd.y + 3.2, hd.z + 7], [hd.x + 1.5, hd.y + 3.1, hd.z + 6.2], [hd.x + .5, hd.y + .2, hd.z], 50); }); },
    // 11 ---- up past the roofs and the birds (camera pulls out over the town)
    up(t, D) { NOON([14, 0, -27]); show(ben, gran); hoseRing.visible = true; const k = ease(t / D); const by = 18 + k * 16;
      fl(gran, [12, by + 6, -20], .4, .2, .1); drift(gran, t); gran.face('happy'); fl(ben, [15, by, -18], .2, -.2, 0); pose(ben, 'armsUp'); ben.face('shock');
      const w = torso(ben); E.setTube(hose, [[w.x, w.y, w.z], [w.x - 1, w.y - 8, w.z - 2], [w.x - 1, w.y - 20, w.z - 4], [w.x - 2, 2, w.z - 8]], .17);
      for (let i = 0; i < 5; i++) BIRD(i, [8 + i * 2.6, by + 1 + (i % 2) * 2, -14 + (i % 3)], 1.4, t);
      cutAt(t, D, [.5],
        (u, d) => { glide(u, d, [24, by - 2, -2], [25, by + 1, 4], [13, by + 1, -20], 55); },
        (u, d) => { glide(u, d, [14, by + 14, 8], [14, by + 30, 18], [13, by + 2, -20], 55); }); },
    // 12 ---- I grabbed her shoe. She was laughing, not the scared kind
    shoe(t, D) { SKY(); show(ben, gran); hoseRing.visible = true; const G = SK.w(-16, 3, 6);
      fl(gran, G, .3, .1, 0); drift(gran, t); pose(gran, 'cheer', t); gran.root.updateMatrixWorld(true); const ank = new THREE.Vector3(0, -1.9, .2).applyMatrix4(RL(gran).matrixWorld);
      fl(ben, [G[0], G[1] - 6, G[2]], .1, 0, 0); pose(ben, 'armsUp'); grab(ben, RA(ben), -1, [ank.x, ank.y - .25, ank.z]);
      const w = torso(ben); E.setTube(hose, [[w.x, w.y, w.z], [w.x, w.y - 8, w.z - 1], [w.x - 1, w.y - 30, w.z - 2]], .17);
      cutAt(t, D, [.42],
        (u, d) => { ben.face('worried'); react(ben, u, .5, 'shock'); gran.face('grin'); glide(u, d, [G[0] + 2, G[1] - 6, G[2] + 9], [G[0] + 2, G[1] - 5, G[2] + 8], [G[0], G[1] - 3.5, G[2]], 50); },
        (u, d) => { ben.face('shock'); gran.face('grin'); react(gran, u, .15, 'happy'); emote(gran, 'note', u); HD(gran).rotation.x = -.3 + Math.sin(u * 14) * .08;
          glide(u, d, [G[0] + 1.5, G[1] + 1.5, G[2] + 8], [G[0] + 1.3, G[1] + 1.5, G[2] + 6.6], [G[0], G[1] + 1.6, G[2]], 50); }); },
    // 13 ---- the wink + "I never forget to hold on. I let go." (push in)
    twist(t, D) { SKY(); show(ben, gran); hoseRing.visible = true; const G = SK.w(-16, 3, 6);
      fl(gran, G, .5, .05, 0); drift(gran, t, .4); fl(ben, [G[0] + 2.6, G[1] - .6, G[2] + .6], -.6, 0, 0); drift(ben, t, .4); ben.face('shock');
      cutAt(t, D, [.22, .62],
        (u, d) => { gran.face('smug'); react(gran, u, .1, 'smug'); HD(gran).rotation.z = .25; emote(gran, 'sparkle', u); glide(u, d, [G[0] + 1.5, G[1] + 1.6, G[2] + 7], [G[0] + 1.4, G[1] + 1.6, G[2] + 5.6], [G[0], G[1] + 1.7, G[2]], 50); },
        (u, d) => { speak(gran, u, 'happy'); pose(gran, 'talk', u); glide(u, d, [G[0] + 4, G[1] + 1.5, G[2] + 10], [G[0] + 3.8, G[1] + 1.5, G[2] + 9], [G[0] + 1.3, G[1] + 1, G[2] + .3], 50); },
        (u, d) => { speak(gran, u, 'smug'); pose(gran, 'armsUp', u, ease(u / .5)); ben.face('shock'); react(ben, u, .3, 'shock'); emote(ben, '!', u - .3);
          glide(u, d, [G[0] + 1.5, G[1] + 1.4, G[2] + 9], [G[0] + 1.4, G[1] + 1.5, G[2] + 6.5], [G[0], G[1] + 1.6, G[2]], 50); }); },
    // 14 ---- Grandpa on the mountain of our frisbees; "moved to Florida" (sign)
    grandpa(t, D) { SKY(); show(pa, ben, gran); const [sx, sy, sz] = SK.seat; place(pa, sx, sz, .15, sy - 1); sit(pa);
      fl(gran, SK.w(-7, 5, 6), .6, .1); drift(gran, t, .4); gran.face('happy'); fl(ben, SK.w(-4.5, 4.2, 8.5), .4, -.1); drift(ben, t, .4); hoseRing.visible = true;
      cutAt(t, D, [.3, .64],
        (u, d) => { pose(pa, 'wave', u); pa.face('happy'); ben.face('shock'); glide(u, d, SK.w(-2, 6, 30), SK.w(-2, 7, 26), SK.w(-1, 5, -2), 55); },
        (u, d) => { pose(pa, 'wave', u); pa.face('grin'); react(pa, u, .1, 'grin'); emote(pa, 'heart', u - .3); shotOn(u, d, pa, { dist: 9, yaw: -.15, h: 3.8, look: 3.3 }); },
        (u, d) => { idle(pa, u); pa.face('smug'); ben.face('shock'); react(ben, u, .2, 'shock'); emote(ben, '?', u - .2); pose(ben, 'headHands');
          glide(u, d, SK.w(-2.5, 6, 24), SK.w(-2.3, 6, 22), SK.w(-1.5, 4.8, 3), 55); }); },
    // 15 ---- "Tell your mother I'm fine." Then gravity came back.
    fine(t, D) { SKY(); show(pa, ben, gran); const [sx, sy, sz] = SK.seat; place(pa, sx, sz, .15, sy - 1); sit(pa); hoseRing.visible = true;
      cutAt(t, D, [.55],
        (u, d) => { pose(pa, 'talk', u); speak(pa, u, 'happy'); fl(gran, SK.w(-7, 5, 6), .6, .1); drift(gran, u, .4); gran.face('happy'); fl(ben, SK.w(-4.5, 4.2, 8.5), .4, -.1); drift(ben, u, .4); ben.face('sad');
          shotOn(u, d, pa, { dist: 10, yaw: -.3, h: 3.8, look: 3.3 }); },
        (u, d) => { const k = u * u * 9; pose(pa, 'wave', u); pa.face('happy'); fl(gran, SK.w(-7, 5 - k, 6), .6, .1); pose(gran, 'cheer', u); gran.face('grin');
          fl(ben, SK.w(-4.5, 4.2 - k, 8.5), .4, -.1); pose(ben, 'armsUp'); ben.face('shock'); react(ben, u, .05, 'shock'); emote(ben, '!', u);
          cam(SK.w(-4, 6.5, 22), SK.w(-4, 3.5, 4)); }); },
    // 16 ---- splash into Mr. Ortiz's pool; duck on Grandma's head; loop
    last(t, D) { YARD([28, 0, 2]); const [px, , pz] = BY.pool; BY.water.offset.x = t * .05; show(ben, gran, ortiz, lily);
      place(ben, px - 1.5, pz + 1.2, -.3, -2.6); place(gran, px + 1.8, pz + .2, .25, -2.6); hoseRing.visible = true;
      place(ortiz, px + 2.2, pz - 7.6, .1); place(lily, px - 1.6, pz - 7.2, .3);
      duck.visible = true; duck.scale.setScalar(.7); const putDuck = () => { gran.root.updateMatrixWorld(true); const q = new THREE.Vector3(0, 1.2, .05).applyMatrix4(HD(gran).matrixWorld); duck.position.copy(q); duck.rotation.set(0, gran.root.rotation.y + HD(gran).rotation.y, 0); };
      cutAt(t, D, [.3, .62],
        (u, d) => { const k = clamp01(u / .45); pose(ben, 'armsUp'); pose(gran, 'cheer', u); ben.face('shock'); gran.face('grin'); duck.visible = u > .35;
          if (u < .35) { ben.root.position.y = 14 - u / .35 * 16.6; gran.root.position.y = 15 - u / .35 * 17.6; }
          splash.forEach((s, i) => { const a = i / 18 * PI * 2, r = 1.5 + k * 4 * (.6 + hash(i) * .6); s.visible = u > .35 && k < 1; s.position.set(px + Math.cos(a) * r, .2 + Math.sin(k * PI) * (3 + hash(i + 3) * 4), pz + Math.sin(a) * r * .7); s.scale.setScalar(1 - k * .6); });
          pose(ortiz, 'headHands'); ortiz.face('shock'); pose(lily, 'cheer', u); lily.face('grin');
          putDuck(); glide(u, d, [px - 2, 7, pz + 20], [px - 2, 6.5, pz + 18], [px, 2.5, pz - 2], 55); },
        (u, d) => { pose(ortiz, 'facepalm'); ortiz.face('angry'); emote(ortiz, 'anger', u); pose(lily, 'hold'); lily.face('happy'); speak(lily, u, 'happy');
          sandwich.visible = true; RA(lily).add(sandwich); sandwich.position.set(-.5, -1.7, .5); sandwich.rotation.set(PI / 2, 0, 0); sandwich.scale.setScalar(.8);
          ben.face('grin'); gran.face('happy'); putDuck(); glide(u, d, [px + .4, 5.4, pz + 6], [px + .4, 5.3, pz + 5], [px + .3, 4.2, pz - 7.4], 50); },
        (u, d) => { ben.face('grin'); react(ben, u, .3, 'grin'); pose(ben, 'cheer', u); gran.face('smug'); HD(gran).rotation.z = .12; emote(ben, 'sparkle', u - .3); putDuck();
          glide(u, d, [px + .15, 3.2, pz + 13.5], [px + .15, 3.1, pz + 12], [px + .15, 2.2, pz + .6], 50); }); },
  };
  // every shot starts clean
  const clean = () => { dog.visible = false; clock.visible = false; laundry.forEach(l => l.m.visible = false); Object.values(floaters).forEach(o => o.visible = false); frisb.forEach(f => f.visible = false);
    rope.visible = hose.visible = ropeRing.visible = hoseRing.visible = glasses.visible = keys.visible = sandwich.visible = tea.visible = basket.visible = false; birds.forEach(b => b.visible = false);
    splash.forEach(s => s.visible = false); ocar.visible = false; BY.g.visible = false; SK.g.visible = false;
    scene.add(duck); duck.visible = false; duck.scale.setScalar(.9); scene.add(keys); scene.add(sandwich); sandwich.scale.setScalar(1);
    for (const r in C) { C[r].root.rotation.order = 'XYZ'; } };
  return Object.fromEntries(Object.entries(S).map(([k, f]) => [k, (t, D) => { clean(); f(t, D); }]));
}
