// giant-house: in this town, once a year, a giant walks out of the hills and takes one house (glowing handprint on the door the night before).
// This year: Grandma June's house. Twist: the giant was never taking houses, it pulls them off the things growing underneath (Grandma's warm
// floor was its breath). Loop: this morning MY floor is warm.
// Sets: engine street (house 8 = Grandma's), lib.kitchen (Grandma's kitchen), a hill with every house the giant ever took (x = 1200), the bedroom.
// Duck: hidden on Grandma's kitchen counter by the dying roses (clues), revealed on the glowing crack in my bedroom floor (last).
export const cast = { kid: 'theo', gma: 'grandma', giant: 'gary', n1: 'ben', n2: 'teacher', n3: 'mayor' };
const GS = 12;                       // giant scale (60 studs tall; a house is ~15)
const GX = 14, GZ = -27;             // Grandma's house (street house 8)
const HX = 1200;                     // the hill set
let K, hill, gHouse, pit, mon, ringPool = [], redPrints = [], gPrint, oldPrint, cans, brush, vase, duck, cat, crackK, crackB, crackT, glows, puffs, paintCan;
let faceTex, faceEm, faceCv, emCv, rockCv;

export async function setup(E) {
  const { THREE, scene, std, basic, box, lib, C, canvasTex, hash } = E; const PI = Math.PI;
  for (const r of ['kid', 'gma', 'n1', 'n2', 'n3']) lib.bigHead(C[r], 1.3);
  lib.decorateStreet(); lib.furnishBedroom().traverse(o => { if (o.isMesh && o.geometry.type === 'SphereGeometry' && o.material.color && o.material.color.getHex() === 0x9a6aff) o.visible = false; });
  K = lib.kitchen(3000, 0);

  // ---------- the giant: a mossy stone R6 avatar, glowing amber eyes, little trees on its shoulders ----------
  const g = C.giant;
  rockCv = document.createElement('canvas'); rockCv.width = rockCv.height = 256; { const c = rockCv.getContext('2d');
    c.fillStyle = '#8a8f80'; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 260; i++) { const x = hash(i) * 256, y = hash(i + 99) * 256, r = 4 + hash(i + 7) * 20, k = hash(i + 3);
      c.fillStyle = k > .82 ? 'rgba(80,140,60,.55)' : k > .45 ? 'rgba(60,62,58,.35)' : 'rgba(190,195,180,.35)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(40,40,40,.55)'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { c.beginPath(); let x = hash(i * 5) * 256, y = hash(i * 9) * 256; c.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (hash(i * 13 + k) - .5) * 60; y += hash(i * 17 + k) * 30; c.lineTo(x, y); } c.stroke(); } }
  const rockTex = new THREE.CanvasTexture(rockCv); rockTex.colorSpace = THREE.SRGBColorSpace; rockTex.wrapS = rockTex.wrapT = THREE.RepeatWrapping;
  const rockM = new THREE.MeshStandardMaterial({ map: rockTex, roughness: .95 });
  faceCv = document.createElement('canvas'); faceCv.width = faceCv.height = 256; emCv = document.createElement('canvas'); emCv.width = emCv.height = 256;
  faceTex = new THREE.CanvasTexture(faceCv); faceTex.colorSpace = THREE.SRGBColorSpace; faceEm = new THREE.CanvasTexture(emCv); faceEm.colorSpace = THREE.SRGBColorSpace;
  const headM = new THREE.MeshStandardMaterial({ map: faceTex, emissive: 0xffffff, emissiveMap: faceEm, emissiveIntensity: 2.2, roughness: .9 });
  for (const [n, j] of Object.entries(g.J)) for (const m of j.children) if (m.isMesh) { m.material = n === 'Head' ? headM : rockM; m.children.forEach(a => { if (a.isMesh) a.visible = false; }); }
  const moss = std(0x4f8f3a, { roughness: 1 }), stone = std(0x6f7468, { roughness: 1 }), amber = new THREE.MeshBasicMaterial({ color: 0xffa23a, toneMapped: false });
  const T = g.J.Torso;
  for (const s of [-1, 1]) { box(1.05, .25, 1.05, moss, s * 1.5, 1.05, 0, T); box(.7, .3, .8, moss, s * .4, 1.1, .1, T); lib.tree(T, [s * 1.55, 1.1, -.1], .07, s > 0 ? 3 : 8); }
  for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.18 + hash(i) * .2), stone); r.position.set((hash(i + 4) - .5) * 1.8, (hash(i + 9) - .5) * 1.6, -.5 - hash(i) * .1); r.castShadow = true; T.add(r); }
  // glowing amber cracks on the chest (the same colour as its handprint)
  for (const [x, y, w, h, rz] of [[-.35, .35, .08, .7, .3], [-.15, -.1, .08, .6, -.4], [.3, .2, .08, .8, -.2], [.45, -.35, .07, .45, .5], [0, .55, .5, .06, 0]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), amber); m.position.set(x, y, .51); m.rotation.z = rz; T.add(m); }
  const H = g.J.Head; for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.12 + hash(i + 30) * .1), moss); r.position.set((hash(i + 40) - .5) * 1.1, 1.0 + hash(i + 50) * .1, (hash(i + 60) - .5) * .8); H.add(r); }
  g.face = mood => { if (g._mood === mood) return; g._mood = mood; drawGiantFace(mood); };
  g._mood = null; g.face('calm');

  // ---------- handprints: the giant's glowing one on Grandma's house, last year's on house 4, my red paint on every other door ----------
  const handTex = canvasTex(256, 288, (c, W, Hh) => { c.fillStyle = '#fff';
    const pal = (x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
    pal(128, 190, 78, 82); const fing = [[54, 95, -.35, 34], [92, 62, -.12, 30], [134, 52, .04, 30], [174, 66, .2, 28], [214, 140, .9, 26]];
    for (const [x, y, r, w] of fing) { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.roundRect(-w / 2, -55, w, 120, w / 2); c.fill(); c.restore(); }
    for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(128 + (hash(i) - .5) * 230, 180 + (hash(i + 5) - .5) * 220, 3 + hash(i + 2) * 7, 0, 7); c.fill(); } });
  const glowPrint = (parent, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: handTex, color: 0xffa23a, transparent: true, toneMapped: false, depthWrite: false }));
    m.position.set(...p); parent.add(m); return m; };
  gPrint = glowPrint(E.houses[8], 5.2, 5.8, [-1.3, 3.6, 6.12]);
  oldPrint = glowPrint(E.houses[4], 5.2, 5.8, [-1.3, 3.6, 6.12]); oldPrint.visible = false;
  const redM = new THREE.MeshStandardMaterial({ map: handTex, color: 0xe0141e, transparent: true, roughness: .35, depthWrite: false });
  for (let i = 0; i < 16; i++) { if (i === 8) continue; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.6), redM); m.position.set(1.3, 2.6, .17); E.doors[i].add(m); m.visible = false; redPrints[i] = m; }
  // ---------- the hill: every house the giant ever took, all standing in a meadow ----------
  hill = new THREE.Group(); hill.position.set(HX, 0, 0); hill.visible = false; scene.add(hill);
  const grassTex = canvasTex(256, 256, (c, W, Hh) => { c.fillStyle = '#5fae48'; c.fillRect(0, 0, W, Hh); for (let i = 0; i < 900; i++) { c.fillStyle = hash(i) > .5 ? 'rgba(130,200,90,.5)' : 'rgba(40,110,40,.45)';
    c.fillRect(hash(i + 1) * W, hash(i + 2) * Hh, 2, 5 + hash(i + 3) * 6); } }); grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(80, 80);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 })); gr.rotation.x = -PI / 2; gr.receiveShadow = true; hill.add(gr);
  const spots = [[-30, -30, .55, 1], [32, -28, -.55, 3], [-44, -64, .35, 5], [44, -62, -.4, 7], [-74, -40, .8, 0], [72, -44, -.8, 2], [-24, -98, .15, 4], [26, -100, -.15, 6], [-58, -10, .9, 9], [60, -8, -.9, 11]];
  for (const [x, z, yaw, i] of spots) { const h = E.houses[i].clone(); h.position.set(x, 0, z); h.rotation.set(0, yaw, 0); h.traverse(o => { if (o.material === redM) o.visible = false; }); hill.add(h); }
  gHouse = E.houses[8].clone(); gHouse.position.set(0, 0, -36); hill.add(gHouse);
  gHouse.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.material.map === handTex) o.material = o.material.clone(); });
  for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, r = 110 + hash(i) * 40; lib.tree(hill, [Math.cos(a) * r, 0, Math.sin(a) * r - 30], 1.6 + hash(i + 3), i); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + .3, r = 230; const m = new THREE.Mesh(new THREE.SphereGeometry(70 + hash(i) * 40, 20, 10), std(0x7fae6a, { roughness: 1 })); m.scale.y = .4; m.position.set(Math.cos(a) * r, -10, Math.sin(a) * r); hill.add(m); }
  for (let i = 0; i < 16; i++) lib.bush(hill, [(hash(i) - .5) * 150, 0, -10 - hash(i + 8) * 90], 1.2, 1);

  // ---------- the pit under Grandma's house + the hundred-eyed thing ----------
  pit = new THREE.Group(); pit.position.set(GX, 0, GZ); pit.visible = false; scene.add(pit);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(9.5, 40), basic(0x050208)); hole.rotation.x = -PI / 2; hole.position.y = .09; pit.add(hole);
  const rim = new THREE.Mesh(new THREE.RingGeometry(6.5, 9.6, 40), new THREE.MeshBasicMaterial({ color: 0xff2a6a, transparent: true, opacity: .55, toneMapped: false, depthWrite: false })); rim.rotation.x = -PI / 2; rim.position.y = .1; pit.add(rim);
  const dirt = new THREE.Mesh(new THREE.TorusGeometry(10.2, 1.4, 8, 36), std(0x6a4a30, { roughness: 1 })); dirt.rotation.x = PI / 2; dirt.position.y = .2; dirt.scale.z = .6; dirt.castShadow = true; pit.add(dirt);
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, r = 10.5 + hash(i) * 3; const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(.8 + hash(i + 1) * 1.2), std(i % 3 ? 0x7a5a3a : 0x5aa040, { roughness: 1 }));
    ch.position.set(Math.cos(a) * r, .5, Math.sin(a) * r); ch.rotation.set(hash(i), hash(i + 2), 0); ch.castShadow = true; pit.add(ch); }
  mon = new THREE.Group(); pit.add(mon); mon.userData = { eyes: [], arms: [] };
  { const skin = new THREE.MeshStandardMaterial({ color: 0x2a1236, roughness: .55, metalness: .1, emissive: 0x3a0830, emissiveIntensity: .4 });
    const vein = new THREE.MeshBasicMaterial({ color: 0xff3a7a, toneMapped: false });
    const body = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 22), skin); body.scale.set(1.25, 1, 1.05); body.castShadow = true; mon.add(body);
    for (let i = 0; i < 11; i++) { const a = hash(i + 70) * PI * 2, b = hash(i + 80) * 1.1; const l = new THREE.Mesh(new THREE.SphereGeometry(2 + hash(i) * 2.2, 18, 12), skin);
      l.position.set(Math.cos(a) * 7.2 * Math.cos(b), 2 + Math.sin(b) * 5, Math.sin(a) * 6.5 * Math.cos(b) - 1); l.castShadow = true; mon.add(l); }
    for (let i = 0; i < 16; i++) { const v = new THREE.Mesh(new THREE.BoxGeometry(.18, 2.6 + hash(i) * 2, .18), vein); const a = -1.3 + hash(i + 5) * 2.6, b = -.2 + hash(i + 9) * 1.1;
      v.position.set(Math.sin(a) * 8.3 * Math.cos(b), Math.sin(b) * 7.2, Math.cos(a) * 7.0 * Math.cos(b)); v.lookAt(0, 0, 0); v.rotateX(PI / 2); v.rotateZ(hash(i) - .5); mon.add(v); }
    // mouth: dark red throat + two rows of sharp teeth
    const mouth = new THREE.Group(); mouth.position.set(0, -1.6, 7.0); mon.add(mouth); mon.userData.mouth = mouth;
    const throat = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x8a0a2a, toneMapped: false })); throat.scale.set(5.2, 2.2, 1); mouth.add(throat);
    const tooth = new THREE.MeshStandardMaterial({ color: 0xfff6e0, roughness: .3 });
    for (const row of [1, -1]) for (let i = 0; i < 13; i++) { const x = -4.6 + i * .77, y = row * (2.0 - Math.pow(x / 5, 2) * 1.2); const c = new THREE.Mesh(new THREE.ConeGeometry(.32, 1.3 + hash(i + row * 5) * .5, 6), tooth);
      c.position.set(x, y, .25); c.rotation.z = row > 0 ? PI : 0; mouth.add(c); }
    // a hundred eyes (well, twenty-four): glowing yellow-green irises with black slits, they all look at the camera
    for (let i = 0; i < 24; i++) { const a = -1.25 + hash(i + 200) * 2.5, b = .05 + hash(i + 300) * 1.05; const r = .55 + hash(i + 400) * .8;
      const e = new THREE.Group(); e.position.set(Math.sin(a) * 8.6 * Math.cos(b), 1.2 + Math.sin(b) * 7.4, Math.cos(a) * 7.3 * Math.cos(b)); e.scale.setScalar(r); mon.add(e);
      const sc = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: 0xfffbe6, emissive: 0x3a3a20, roughness: .2 })); e.add(sc);
      const ir = new THREE.Mesh(new THREE.CircleGeometry(.62, 20), new THREE.MeshBasicMaterial({ color: 0xc8ff2a, toneMapped: false })); ir.position.z = .97; e.add(ir);
      const pu = new THREE.Mesh(new THREE.PlaneGeometry(.18, .9), basic(0x000000)); pu.position.z = .99; e.add(pu); e.userData.ir = ir; mon.userData.eyes.push(e); }
    // six clawed arms gripping the edge of the hole
    for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + .5; const root = new THREE.Group(); root.position.set(Math.cos(a) * 6.5, -1, Math.sin(a) * 5.8); root.rotation.y = -a + PI / 2; mon.add(root);
      let par = root; const segs = []; for (let k = 0; k < 5; k++) { const s = new THREE.Group(); s.position.set(0, k ? 2.2 : 0, 0); par.add(s);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(.55 - k * .07, .65 - k * .07, 2.4, 10), skin); m.position.y = 1.1; m.castShadow = true; s.add(m); segs.push(s); par = s; }
      for (let k = 0; k < 3; k++) { const cl = new THREE.Mesh(new THREE.ConeGeometry(.22, 1.6, 6), tooth); cl.position.set((k - 1) * .4, 2.6, .2); cl.rotation.x = .5; par.add(cl); }
      mon.userData.arms.push({ root, segs, a }); } }
  mon.visible = false;

  // ---------- warm-floor cracks: kitchen floor, my bedroom floor, the town (the glow of the things underneath) ----------
  const crackGroup = (parent, p, n, len, seed) => { const g2 = new THREE.Group(); g2.position.set(...p); parent.add(g2);
    const m = new THREE.MeshBasicMaterial({ color: 0xff3a6a, toneMapped: false, transparent: true, depthWrite: false }); g2.userData.m = m;
    for (let k = 0; k < n; k++) { let x = 0, z = 0, a = hash(seed + k) * PI * 2; for (let s = 0; s < 6; s++) { const L = len * (.4 + hash(seed + k * 7 + s) * .6); a += (hash(seed + k * 3 + s) - .5) * 1.4;
      const seg = new THREE.Mesh(new THREE.PlaneGeometry(.26, L), m); seg.rotation.x = -PI / 2; seg.rotation.z = -a; seg.position.set(x + Math.sin(a) * L / 2, 0, z + Math.cos(a) * L / 2); g2.add(seg); x += Math.sin(a) * L; z += Math.cos(a) * L; } }
    const glow = new THREE.Mesh(new THREE.CircleGeometry(len * 3, 32), new THREE.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: .25, toneMapped: false, depthWrite: false })); glow.rotation.x = -PI / 2; glow.position.y = -.005; g2.add(glow); g2.userData.glow = glow;
    return g2; };
  crackK = crackGroup(K.g, [6, .03, -3], 7, 1.4, 11);
  crackB = crackGroup(E.room, [-6, .03, 4.5], 7, 1.2, 23);
  glows = new THREE.Group(); E.street.add(glows); glows.visible = false;
  for (const [i, s] of [[2, 1], [5, 1.2], [11, .9], [13, 1.1], [7, .8]]) { const side = i % 2 ? 1 : -1; const c = crackGroup(glows, [E.houseX(i) + 4, .06, side * 17], 8, 2.6 * s, i * 9); }
  // breath puffs (the warm floor breathing)
  puffs = []; for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd8e8, transparent: true, opacity: .4, depthWrite: false })); p.visible = false; scene.add(p); puffs.push(p); }

  // ---------- props: dying roses, the duck, Pudding the cat, paint cans + brush, dust rings ----------
  vase = new THREE.Group(); K.g.add(vase); vase.position.set(-7.5, 3.95, -9.5);
  { const v = new THREE.Mesh(new THREE.CylinderGeometry(.45, .35, 1.4, 16), std(0x5ab8e8, { roughness: .2 })); v.position.y = .7; v.castShadow = true; vase.add(v);
    for (let i = 0; i < 3; i++) { const st = new THREE.Group(); st.position.set((i - 1) * .2, 1.3, 0); st.rotation.z = (i - 1) * .5; vase.add(st);
      const s = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2, 6), std(0x6a7a3a)); s.position.y = 1; st.add(s);
      const top = new THREE.Group(); top.position.y = 2; top.rotation.z = (i - 1 || 1) * 1.6; st.add(top);       // drooping heads
      const r = new THREE.Mesh(new THREE.SphereGeometry(.38, 12, 10), std(0x6a2a2a, { roughness: .9 })); r.position.y = .25; r.scale.y = .8; top.add(r); }
    for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(.2, 8), std(0x5a2020)); p.rotation.x = -PI / 2; p.position.set(1 + i * .35, .02, .3 - (i % 2) * .4); vase.add(p); } }
  duck = lib.duck(.42);
  cat = new THREE.Group(); scene.add(cat); cat.visible = false;
  { const o = std(0xff9a3a, { roughness: .8 }), w = std(0xfff2e0), dk = std(0xc8641a);
    const body = new THREE.Mesh(new THREE.BoxGeometry(.8, .75, 1.5), o); body.position.set(0, .55, 0); body.castShadow = true; cat.add(body);
    for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(.82, .12, .2), dk); st.position.set(0, .8, -.4 + i * .4); cat.add(st); }
    const head = new THREE.Group(); head.position.set(0, 1.15, .75); cat.add(head); cat.userData.head = head;
    const hm = new THREE.Mesh(new THREE.BoxGeometry(.95, .8, .75), o); hm.castShadow = true; head.add(hm); const mz = new THREE.Mesh(new THREE.BoxGeometry(.5, .3, .2), w); mz.position.set(0, -.18, .4); head.add(mz);
    for (const sx of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(.2, .4, 4), o); ear.position.set(sx * .3, .55, 0); ear.rotation.y = PI / 4; head.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), basic(0x6aff3a)); eye.position.set(sx * .22, .08, .38); eye.scale.z = .5; head.add(eye);
      const pu = new THREE.Mesh(new THREE.BoxGeometry(.04, .16, .04), basic(0x000000)); pu.position.set(sx * .22, .08, .43); head.add(pu);
      const fang = new THREE.Mesh(new THREE.ConeGeometry(.04, .14, 4), basic(0xffffff)); fang.rotation.x = PI; fang.position.set(sx * .08, -.38, .48); head.add(fang); }
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(.24, .14, .05), basic(0x5a0a1a)); mouth.position.set(0, -.32, .5); head.add(mouth);
    for (const [x, z] of [[-.25, .55], [.25, .55], [-.25, -.55], [.25, -.55]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.2, .5, .2), w); l.position.set(x, .1, z); cat.add(l); }
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 1.3, 8), o); tail.position.set(0, 1.5, -.85); tail.rotation.x = .3; cat.add(tail); cat.userData.tail = tail;
    const tag = lib.sign('PUDDING', { pw: .9, ph: .3, w: 256, h: 84, bg: '#ff4a8a', fg: '#fff', font: '900 54px sans-serif' }); tag.position.set(0, .72, .76); scene.remove(tag); head.add(tag); tag.position.set(0, -.55, .3); }
  cat.scale.setScalar(1.5);
  const canTex = lib.txt('RED\nPAINT', { w: 256, h: 256, bg: '#e0141e', fg: '#fff', font: '900 70px sans-serif' });
  const canM = [std(0xb8b8c0, { metalness: .6, roughness: .3 }), new THREE.MeshStandardMaterial({ map: canTex, roughness: .5 }), std(0xb8b8c0, { metalness: .6, roughness: .3 })];
  const mkCan = () => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 1.2, 18), [canM[1], canM[0], canM[2]]); c.castShadow = true; return c; };
  cans = new THREE.Group(); scene.add(cans); cans.visible = false;
  for (let i = 0; i < 16; i++) { const c = mkCan(); const lay = i > 11; c.position.set((i % 6) * 1.15 - 2.9 + (i > 5 && i < 12 ? .55 : 0), .6 + (i > 5 && i < 12 ? 1.2 : 0) + (lay ? -.05 : 0), lay ? 1.6 + (i - 12) * .2 : 0);
    if (lay) { c.rotation.z = PI / 2; c.position.x = -2 + (i - 12) * 1.4; c.position.y = .55; } c.rotation.y = i * .7; if (i > 5 && i < 12 && c.position.x > 2.5) c.visible = false; cans.add(c); }
  const spill = new THREE.Mesh(new THREE.CircleGeometry(1.6, 20), std(0xd01018, { roughness: .2 })); spill.rotation.x = -PI / 2; spill.position.set(1.5, .03, 2.2); spill.scale.y = .6; cans.add(spill);
  paintCan = mkCan(); paintCan.visible = false;
  brush = new THREE.Group(); scene.add(brush); brush.visible = false;
  { const h = new THREE.Mesh(new THREE.BoxGeometry(.18, 1.1, .12), std(0xb07a48)); h.position.y = .2; brush.add(h); const b = new THREE.Mesh(new THREE.BoxGeometry(.4, .45, .2), std(0xd01018)); b.position.y = .9; brush.add(b); }
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .35, 8, 28), new THREE.MeshStandardMaterial({ color: 0xd8c0a0, transparent: true, roughness: 1, depthWrite: false })); r.rotation.x = PI / 2; r.visible = false; scene.add(r); ringPool.push(r); }
}

// the giant's face: stone, two glowing amber eyes whose shape is the mood, heavy stone brows, a crack for a mouth
function drawGiantFace(mood) { const PI = Math.PI;
  const c = faceCv.getContext('2d'), e = emCv.getContext('2d');
  c.drawImage(rockCv, 0, 0); e.fillStyle = '#000'; e.fillRect(0, 0, 256, 256);
  const eyes = { calm: [24, 15, 0], focus: [26, 9, .25], angry: [26, 10, .45], kind: [24, 12, -.3], shock: [25, 25, -.1] }[mood] || [24, 15, 0];
  const [rx, ry, brow] = eyes;
  for (const s of [-1, 1]) { const x = 128 + s * 50, y = 112;
    for (const g of [c, e]) { g.save(); g.translate(x, y); g.fillStyle = g === c ? '#ffd27a' : '#ffb040'; g.beginPath();
      if (mood === 'kind') { g.lineWidth = 12; g.strokeStyle = g.fillStyle; g.arc(0, 8, rx, PI * 1.12, PI * 1.88); g.stroke(); }
      else { g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill(); if (g === c) { g.fillStyle = '#fff6d0'; g.beginPath(); g.ellipse(-rx * .25, -ry * .25, rx * .35, ry * .35, 0, 0, 7); g.fill(); } }
      g.restore(); }
    c.save(); c.translate(x, y - 30); c.rotate(s * brow); c.fillStyle = '#4a4e44'; c.fillRect(-36, -12, 72, 18); c.restore(); }
  c.strokeStyle = '#2a2a26'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath();
  if (mood === 'kind') { c.moveTo(88, 182); c.quadraticCurveTo(128, 205, 168, 182); }
  else if (mood === 'shock') { c.ellipse(128, 190, 18, 22, 0, 0, 7); }
  else if (mood === 'angry') { c.moveTo(86, 194); c.lineTo(110, 184); c.lineTo(146, 186); c.lineTo(170, 196); }
  else { c.moveTo(90, 188); c.lineTo(118, 192); c.lineTo(140, 186); c.lineTo(166, 190); }
  c.stroke(); faceTex.needsUpdate = true; faceEm.needsUpdate = true;
}

export function shots(E) {
  const { show, place, C, lib, clamp01, ease, THREE, HD, LA, RA, LL, RL, walk } = E; const PI = Math.PI;
  const { kid, gma, giant, n1, n2, n3 } = C;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const lerp = (a, b, u) => a + (b - a) * u;
  const camAt = (p, tg, fov = 60, shake = 0, tt = 0) => { E.camera.fov = fov; E.camera.updateProjectionMatrix(); E.cam(p, tg, shake, tt); };
  const mv = (t, D, a, b, tg, fov = 60, shake = 0) => { const u = 1 - Math.pow(1 - clamp01(t / D), 2); camAt([lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], tg, fov, shake, t); };
  const seq = (t, D, ...fs) => { const n = fs.length, i = Math.min(n - 1, Math.floor(t / D * n)); fs[i](t - i * D / n, D / n, i); };
  const head = c => HD(c).getWorldPosition(V(0, 0, 0));
  const H8 = E.houses[8];
  function hide() {
    hill.visible = pit.visible = mon.visible = cans.visible = brush.visible = cat.visible = glows.visible = paintCan.visible = false; duck.visible = false;
    vase.visible = true; crackK.visible = crackB.visible = false; oldPrint.visible = false; gPrint.visible = true;
    redPrints.forEach(m => m && (m.visible = false)); ringPool.forEach(r => r.visible = false); puffs.forEach(p => p.visible = false);
    H8.position.set(GX, 0, GZ); H8.rotation.set(0, 0, 0); E.room.userData.winGlow.material.color.set(0x0b1636);
  }
  const glowPulse = (t, k = 1) => { gPrint.material.opacity = .85 + .15 * Math.sin(t * 5) * k; };
  const crackPulse = (g2, t, I = 1) => { const s = .55 + .45 * (.5 + .5 * Math.sin(t * 3.2)); g2.userData.m.color.setRGB(2.4 * s * I + .4, .75 * s * I, .25 * s * I); g2.userData.glow.material.opacity = .18 + .3 * s * I; g2.visible = true; };
  const STREET = (light = 'GOLDEN') => { hide(); E[light](); E.street.visible = true; };
  const giantOn = () => { show(giant); giant.root.scale.setScalar(GS); };
  // giant walk: travels from A to B (u 0..1), legs follow the distance, dust ring at each foot landing
  function gWalk(A, B, u, { amp = .42, yaw = null } = {}) {
    const k = ease(clamp01(u)), x = lerp(A[0], B[0], k), z = lerp(A[1], B[1], k), L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    place(giant, x, z, yaw ?? Math.atan2(B[0] - A[0], B[1] - A[1]), 0); giant.root.scale.setScalar(GS);
    const ph = k * L / (GS * 1.35) * PI; walk(giant, ph, amp); giant.body.position.y = -Math.abs(Math.sin(ph)) * .06; giant.J.Torso.rotation.y = Math.sin(ph) * .06;
    const step = Math.floor(ph / PI), f = (ph / PI) % 1; giant.root.updateMatrixWorld(true);
    const foot = (step % 2 ? LL(giant) : RL(giant)).localToWorld(V(0, -2, 0)); dust(step % 4, V(foot.x, .3, foot.z), f);
    return ph;
  }
  function dust(i, P, u) { const r = ringPool[i]; if (u < 0 || u > 1) return; r.visible = true; r.position.copy(P); r.scale.setScalar(4 + 10 * u); r.material.opacity = .7 * (1 - u); }
  // the giant bent over Grandma's house: k = how far down (1 = kneeling), house = the house transform target
  function gKneel(k, lean = .35) { place(giant, GX, -47, 0, 0); giant.root.scale.setScalar(GS); lib.pose(giant, 'kneel', 0, k); lib.lean(giant, lean * k, 0); }
  function aimHouse(hy, rz = 0, dx = 0, dz = 0) { H8.position.set(GX + dx, hy, GZ + dz); H8.rotation.set(0, 0, rz); H8.updateMatrixWorld(true);
    lib.aimArm(giant, 'L', H8.localToWorld(V(9.5, 10, -1)), 1); lib.aimArm(giant, 'R', H8.localToWorld(V(-9.5, 10, -1)), 1); }
  // Grandma standing in her own doorway, wherever the house is
  function gmaInDoor(face = 'shock') { show(gma); E.doors[8].rotation.y = -1.7; H8.updateMatrixWorld(true); const p = H8.localToWorld(V(-1.3, .6, 6.6));
    place(gma, p.x, p.z, 0, p.y); gma.root.rotation.z = H8.rotation.z; lib.pose(gma, 'headHands', 0, 1); gma.face(face); }
  function monster(t, rise, { open = .5 } = {}) { pit.visible = mon.visible = true; mon.position.y = lerp(-13, 3.5, rise);
    mon.userData.eyes.forEach((e, i) => { e.lookAt(E.camera.position); const bl = Math.sin(t * 2.3 + i * 1.7) > .96 ? .1 : 1; e.scale.y = e.scale.x * bl; });
    mon.userData.mouth.scale.y = .7 + open * .5 + Math.sin(t * 4) * .12;
    mon.userData.arms.forEach(({ segs }, i) => segs.forEach((s, k) => { s.rotation.x = (k ? .3 : .9) + Math.sin(t * 2.2 + i + k * .7) * .18; s.rotation.z = Math.sin(t * 1.7 + i * 2) * .1; }));
  }
  function townsfolk(t, mode = 'stand') { show(n1, n2, n3);
    [[n1, E.houseX(3) + 2, 11, PI], [n2, E.houseX(5) - 3, -11, 0], [n3, E.houseX(9) + 3, 11, PI]].forEach(([c, x, z, y], i) => { place(c, x, z, y, 0); lib.life(c, t + i, 1);
      if (mode === 'scared') { lib.pose(c, 'scared', t, 1); c.face('scared'); } else if (mode === 'shrug') { lib.pose(c, 'shrug', t, 1); c.face('sus'); } else c.face('worried'); }); }

  return {
    // 1. the rule: our golden street, the giant standing on the hills behind the roofs; me in front of Grandma's house
    hook(t, D) { STREET(); giantOn(); place(giant, GX + 6, -64, -.08, 0); giant.root.scale.setScalar(GS); lib.life(giant, t, .4); giant.face(t > D * .5 ? 'focus' : 'calm');
      show(kid); place(kid, GX - 6, -9.5, .3, 0); kid.face(t > D * .55 ? 'scared' : 'worried'); lib.life(kid, t, 1); glowPulse(t);
      lib.fast(t, D,
        (t, D) => { window.DOF = .15; mv(t, D, [GX - 13, 2.2, 7], [GX - 12, 2.8, 4], [GX + 2, 22, -50], 72); },
        (t, D) => { window.DOF = .2; const h = head(giant); mv(t, D, [h.x + 6, h.y - 12, h.z + 60], [h.x + 4, h.y - 9, h.z + 44], [h.x, h.y - 4, h.z], 45); },
        (t, D) => lib.angle(t, D, kid, 'low', { yaw: -.3 }),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: .25 })); },
    // 2. the night before, it leaves a glowing handprint (last year: house 4). Nobody knows why that house.
    mark(t, D) { STREET('NIGHT'); E.lampsOn(E.houseX(4)); oldPrint.visible = true; gPrint.visible = false; oldPrint.material.opacity = clamp01(t / 1.2);
      const dx = E.houseX(4) - 1.3; townsfolk(t, t > D * .55 ? 'shrug' : 'stand'); place(n2, dx - 3, -12, -.3, 0); place(n1, dx + 4, -11, -.6, 0); place(n3, dx + .5, -9, 0, 0);
      [n1, n2, n3].forEach(c => c.root.rotation.y = PI + (c === n2 ? .4 : c === n1 ? -.4 : 0));
      seq(t, D,
        (t, D) => { window.DOF = .3; mv(t, D, [dx + 3, 4.5, -10], [dx + 2, 4.2, -12.5], [dx, 4, -21], 58); },
        (t, D) => { window.DOF = .4; mv(t, D, [dx + 3, 6, -1], [dx + 2, 5, 1.5], [dx, 3.6, -16], 60); },
        (t, D) => lib.angle(t, D, n3, 'face', { yaw: .2 })); },
    // 3. this year the handprint was on Grandma's door (I run up the path)
    gma(t, D) { STREET(); glowPulse(t); show(kid); lib.go(kid, [GX - 1.3, -8], [GX - 1.3, -14.5], clamp01(t / (D * .55)), { run: true });
      if (t > D * .55) { place(kid, GX - 1.3, -14.5, PI, 0); lib.react(kid, t, D * .55, 'shock'); lib.emote(kid, '!', t - D * .55); lib.pose(kid, 'headHands', t, clamp01((t - D * .55) / .25)); } else kid.face('worried');
      seq(t, D,
        (t, D) => { window.DOF = .3; mv(t, D, [GX + 2, 3.4, -2], [GX + 1, 4, -6], [GX - 1.3, 4, -20], 60); },
        (t, D) => { window.DOF = .2; mv(t, D, [GX - 1.3 + 3, 4, -12], [GX - 1.3 + 1.5, 3.8, -15.5], [GX - 1.3, 3.5, -21], 58); },
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: -.4 })); },
    // 4. Grandma June crossed her arms: "Sixty years in this house. I'm not going anywhere!"
    refuse(t, D) { STREET(); glowPulse(t); show(kid, gma); place(gma, GX - 1.3, -19.6, 0, .4); place(kid, GX - 1.3, -14.2, PI, 0);
      lib.pose(gma, 'crossed', t, 1); lib.life(gma, t, .6); const talking = t > D * .38; if (talking) { lib.speak(gma, t, 'angry'); lib.gesture(gma, t, .4); lib.pose(gma, 'crossed', t, 1); } else gma.face('smug');
      kid.face(talking ? 'worried' : 'sad'); lib.life(kid, t, 1); if (talking) lib.pose(kid, 'shrug', t, .6);
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, gma, 'ots', { from: kid }),
        (t, D) => lib.angle(t, D, gma, 'low', { yaw: .25 }),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: .3 }),
        (t, D) => lib.angle(t, D, gma, 'face', { yaw: -.25 })); },
    // 5. clues: warm floor, dying roses (+ the duck), Pudding won't go inside
    clues(t, D) { hide();
      seq(t, D,
        (t, D) => { E.DAY(); K.show(); K.light(); crackPulse(crackK, t + 3); show(gma, kid); const [x, , z] = K.w(-1, 0, -4); place(gma, x, z, .3, 0); gma.face('neutral'); lib.life(gma, t);
          place(kid, ...K.w(4.5, 0, 1).filter((_, i) => i !== 1), -2.2, 0); kid.face('sus'); lib.life(kid, t, 1);
          window.DOF = .2; mv(t, D, K.w(10, 8, 14), K.w(8, 7, 11), K.w(0, 2, -2), 62); },
        (t, D) => { E.DAY(); K.show(); K.light(); crackPulse(crackK, t + 3.6, 1.2); show(gma); const [x, , z] = K.w(-.5, 0, -3.5); place(gma, x, z, .3, 0); gma.face('neutral');
          const p = K.w(6, 0, -3); window.DOF = .3; mv(t, D, [p[0] + 1, 5.5, p[2] + 6], [p[0] + .6, 4.2, p[2] + 4.5], [p[0], 0, p[2]], 55); },
        (t, D) => { E.DAY(); K.show(); K.light(); duck.visible = true; const d = K.w(-5.9, 3.95, -9.9); duck.position.set(...d); duck.rotation.y = .5;
          const v = K.w(-7.5, 5, -9.5); window.DOF = .3; mv(t, D, [v[0] + 3.5, v[1] + 1.5, v[2] + 8], [v[0] + 2.6, v[1] + 1, v[2] + 6.2], [v[0] + .9, v[1] - .2, v[2]], 48); },
        (t, D) => { STREET(); glowPulse(t); cat.visible = true; cat.position.set(GX - 1.3 + 1.4, .4, -16.5); cat.rotation.y = .5; cat.userData.head.rotation.y = -2.2 + Math.sin(t * 9) * .08;
          cat.userData.tail.rotation.x = .2 + Math.sin(t * 14) * .15; E.doors[8].rotation.y = -1.6; show(gma); place(gma, GX - 1.3, -19.4, 0, .4); lib.pose(gma, 'point', t, 1); gma.face('worried');
          window.DOF = .3; mv(t, D, [GX - 6, 3.2, -11.5], [GX - 5, 2.8, -12.5], [GX + .1, 1.6, -16.5], 55); },
        (t, D) => { E.DAY(); K.show(); K.light(); crackPulse(crackK, t + 5); show(kid); place(kid, ...K.w(3, 0, 2).filter((_, i) => i !== 1), -.4, 0); lib.life(kid, t, 1);
          lib.react(kid, t, .15, 'sus'); lib.pose(kid, 'think', t, 1); lib.angle(t, D, kid, 'face', { yaw: .3 }); }); },
    // 6. my plan: a red handprint on every door in town, forty cans of red paint (at night)
    plan(t, D) { STREET('NIGHT'); const dx = E.houseX(6) - 1.3; E.lampsOn(dx); redPrints.forEach((m, i) => m && (m.visible = i !== 6 || t > D * .25));
      show(kid); place(kid, dx, -19.0, PI, 0); kid.face('smug'); lib.life(kid, t, .8);
      seq(t, D,
        (t, D) => { show(kid); place(kid, dx - 2.5, -14, -2.6, 0); lib.carry(kid, paintCan, 'L'); paintCan.visible = true; kid.face('smug'); lib.pose(kid, 'pointUp', t, 1); lib.emote(kid, 'sparkle', t);
          lib.angle(t, D, kid, 'low', { yaw: .2 }); },
        (t, D) => { const ph = t * 7, P = V(dx + Math.sin(ph) * .7, 3.3 + Math.cos(ph) * .6, -20.5); lib.aimArm(kid, 'R', P, 1); kid.root.updateMatrixWorld(true);
          brush.visible = true; brush.position.copy(lib.handWorld(kid, 'R')); brush.lookAt(P); brush.rotateX(PI / 2); kid.face('focus');
          paintCan.visible = true; paintCan.position.set(dx + 1.2, .6, -19.2); window.DOF = .2; lib.angle(t, D, kid, 'side', { dir: -1 }); },
        (t, D) => { window.DOF = .1; mv(t, D, [E.houseX(7), 16, 6], [E.houseX(7), 30, 22], [E.houseX(6), 2, -14], 62); },
        (t, D) => { cans.visible = true; cans.position.set(dx + 4, .35, -9.5); cans.rotation.y = -.3; place(kid, dx + 1.0, -9.0, .4, .35); lib.pose(kid, 'sitFloor', 0, 1); kid.face('blank');
          lib.emote(kid, 'sweat', t); lib.life(kid, t, .5); window.DOF = .3; mv(t, D, [dx + 9, 3.4, -1], [dx + 8, 3, -3], [dx + 3, 1.6, -9.5], 55); }); },
    // 7. noon: the ground shook; the giant looks at every door, walks straight to Grandma's
    noon(t, D) { STREET('DAY'); redPrints.forEach(m => m && (m.visible = true)); glowPulse(t); giantOn();
      const A = [-90, 0], B = [GX - 2, 0]; const u = clamp01(t / (D * .88)); gWalk(A, B, u);
      const look = Math.sin(t * 1.6) * .7; HD(giant).rotation.y = u < .8 ? look : lerp(look, -.9, clamp01((u - .8) / .2)); HD(giant).rotation.x = .35; giant.face(u > .8 ? 'focus' : 'calm');
      show(kid); place(kid, GX + 10, 10.5, -2.4, 0); kid.face('scared'); lib.pose(kid, 'scared', t, 1); townsfolk(t, 'scared'); place(n1, GX + 13, 12, -2.6, 0);
      const sh = Math.max(0, Math.sin(t * 3.4)) * .25;
      seq(t, D,
        (t, D) => lib.angle(t, D, kid, 'dutch', { yaw: .4 }),
        (t, D) => { const p = giant.root.position; window.DOF = .1; camAt([p.x + 34, 2.5, p.z + 14], [p.x, 32, p.z], 74, sh, t); },
        (t, D) => { const h = head(giant); window.DOF = .2; camAt([h.x + 26, h.y - 12, h.z + 18], [h.x, h.y - 2, h.z], 48, sh * .5, t); },
        (t, D) => { const p = giant.root.position; window.DOF = .1; mv(t, D, [GX + 62, 4, -3], [GX + 54, 6, -3.5], [p.x, 28, p.z - 4], 66); }); },
    // 8. it grabbed the roof and ripped the whole house out of the ground, Grandma still in the doorway
    rip(t, D) { STREET('DAY'); redPrints.forEach(m => m && (m.visible = true)); giantOn(); const u = clamp01(t / D);
      const lift = ease(clamp01((u - .3) / .7)); gKneel(1 - .45 * lift, .4 - .15 * lift); giant.face(u > .3 ? 'angry' : 'focus'); HD(giant).rotation.x = .3;
      aimHouse(lift * 24 + Math.sin(t * 20) * .2 * (u > .3 && u < .5), Math.sin(t * 3) * .04 * lift, 0, -lift * 3);
      if (lift > 0) { pit.visible = true; mon.visible = false; } gmaInDoor('shock'); if (lift > .02) lib.emote(gma, '!', t - D * .3);
      show(kid); place(kid, GX - 8, -8, .4, 0); kid.face('shock'); lib.pose(kid, 'headHands', t, 1);
      const sh = u > .3 && u < .7 ? .35 : .08;
      seq(t, D,
        (t, D) => { window.DOF = .1; camAt([GX + 14, 6, -14], [GX - 2, 28, -38], 72, .1, t); },
        (t, D) => { window.DOF = .1; mv(t, D, [GX - 4, 3, 16], [GX - 6, 4, 22], [GX, 18, -30], 70, sh); },
        (t, D) => { const h = head(gma); window.DOF = .2; camAt([h.x + 3, h.y + .5, h.z + 6], [h.x, h.y - .6, h.z], 55, sh * .3, t); },
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: -.2 })); },
    // 9 (+ cold open). under it was a hole; something climbing out, something with a hundred eyes
    hole(t, D) { STREET('DAY'); redPrints.forEach(m => m && (m.visible = true)); giantOn(); gKneel(.5, .2); giant.face('angry'); HD(giant).rotation.x = .35;
      aimHouse(26, -.12, 13, -7); gmaInDoor('scared'); const rise = .55 + .45 * ease(clamp01(t / D)); monster(t, rise);
      show(kid); place(kid, GX - 9, -5, .45, 0); kid.face('scared'); lib.pose(kid, 'scared', t, 1);
      seq(t, D,
        (t, D) => { window.DOF = .1; mv(t, D, [GX - 11, 15, 5], [GX - 10, 15.5, 1.5], [GX + 3, 9, -30], 74); },
        (t, D) => { window.DOF = .3; mv(t, D, [GX + 3, 12, -9], [GX + 2, 11, -11], [GX, 6 + mon.position.y, -27], 55); },
        (t, D) => { window.DOF = .3; const m = mon.userData.mouth.getWorldPosition(V(0, 0, 0)); mv(t, D, [m.x - 4, 6.5, m.z + 14], [m.x - 2, 5.5, m.z + 11], [m.x, Math.max(m.y, 1), m.z], 50); },
        (t, D) => lib.angle(t, D, kid, 'dutch', { yaw: -.3, roll: -.18 })); },
    holeCold(t, D) { STREET('DAY'); redPrints.forEach(m => m && (m.visible = true)); giantOn(); gKneel(.5, .2); giant.face('angry'); HD(giant).rotation.x = .35;
      aimHouse(26, -.12, 13, -7); gmaInDoor('scared'); monster(t + 2, 1); show(kid); place(kid, GX - 9, -5, .45, 0); kid.face('scared'); lib.pose(kid, 'scared', t, 1);
      window.DOF = .1; mv(t, D, [GX - 11, 15, 5], [GX - 10.3, 15.3, 2.5], [GX + 3, 9, -30], 74); },
    // 10. the giant stomped it back down and carried Grandma up the hill, next to every house it ever took
    stomp(t, D) { hide();
      seq(t, D,
        (t, D) => { STREET('DAY'); redPrints.forEach(m => m && (m.visible = true)); giantOn(); place(giant, GX, -48, 0, 0); giant.root.scale.setScalar(GS); const u = clamp01(t / D);
          const up = u < .45 ? ease(u / .45) : 1 - ease(clamp01((u - .45) / .15)); RL(giant).rotation.x = -.95 * up - .75 * (1 - up) * (u > .45); LL(giant).rotation.x = .15; giant.face('angry');
          lib.pose(giant, 'hold', 0, 1); aimHouse(28, -.1, 14, -10); gmaInDoor('scared');
          monster(t, u < .55 ? .85 : .85 - ease((u - .55) / .45) * .9, { open: 1 }); const hit = u > .55; if (hit) dust(0, V(GX, .4, GZ), clamp01((u - .55) / .4));
          window.DOF = .1; camAt([GX - 16, 3, 6], [GX, 14, -32], 72, hit ? .5 * (1 - clamp01((u - .55) / .3)) : 0, t); },
        (t, D) => { STREET('DAY'); giantOn(); pit.visible = true; mon.visible = false; const ph = gWalk([GX, -48], [GX + 6, -110], .1 + .5 * t / D); lib.pose(giant, 'hold', 0, 1);
          H8.updateMatrixWorld(true); giant.root.updateMatrixWorld(true); const c = giant.J.Torso.localToWorld(V(0, -.2, 2.3)); H8.position.set(c.x, c.y - 9, c.z); H8.rotation.set(0, PI, 0); giant.face('calm');
          window.DOF = .1; mv(t, D, [GX - 10, 5, 4], [GX - 12, 8, 10], [GX + 2, 30, -70], 66); },
        (t, D) => { hide(); E.DAY(); E.street.visible = false; hill.visible = true; E.sky.position.set(HX, 0, 0); E.clouds.position.set(HX, 150, 0);
          giantOn(); place(giant, HX, -68, 0, 0); giant.root.scale.setScalar(GS); const u = clamp01(t / D); lib.pose(giant, 'kneel', 0, .8); lib.lean(giant, .3, 0); giant.face('kind');
          gHouse.position.set(0, (1 - ease(u)) * 10, -36); gHouse.updateMatrixWorld(true); lib.aimArm(giant, 'L', gHouse.localToWorld(V(9.5, 10, -1)), 1); lib.aimArm(giant, 'R', gHouse.localToWorld(V(-9.5, 10, -1)), 1);
          show(n1, n2, n3); [[n1, HX - 30, -16, .5], [n2, HX + 31, -14, -.5], [n3, HX - 20, -6, .2]].forEach(([c, x, z, y], i) => { place(c, x, z, y, 0); lib.pose(c, 'wave', t + i, 1); c.face('happy'); });
          window.DOF = .1; mv(t, D, [HX + 10, 6, 26], [HX + 14, 10, 34], [HX, 18, -40], 66); }); },
    // 11. twist: it was never taking our houses. it was saving us from what grows underneath
    twist(t, D) { hide();
      const HILL = () => { E.DAY(); E.street.visible = false; hill.visible = true; E.sky.position.set(HX, 0, 0); E.clouds.position.set(HX, 150, 0); gHouse.position.set(0, 0, -36);
        giantOn(); place(giant, HX, -70, 0, 0); giant.root.scale.setScalar(GS); lib.pose(giant, 'kneel', 0, .7); lib.life(giant, t, .3); giant.face('kind');
        show(gma, kid, n1, n2); place(gma, HX - 2, -24, .3, 0); place(kid, HX + 1.6, -23.5, -.5, 0); place(n1, HX - 30, -16, .5, 0); place(n2, HX + 31, -14, -.5, 0);
        lib.pose(gma, 'cheer', t, 1); gma.face('laugh'); lib.pose(kid, 'armsUp', t, .8); kid.face('shock'); lib.pose(n1, 'wave', t, 1); lib.pose(n2, 'wave', t + 1, 1); n1.face('happy'); n2.face('grin'); };
      seq(t, D,
        (t, D) => { HILL(); window.DOF = .2; mv(t, D, [HX + 2, 4, -12], [HX + 2, 6, -4], [HX, 4.5, -24], 62); },
        (t, D) => { HILL(); const h = head(giant); window.DOF = .2; mv(t, D, [h.x + 4, h.y - 6, h.z + 46], [h.x + 3, h.y - 4, h.z + 34], [h.x, h.y - 1, h.z], 42); },
        (t, D) => { STREET('DAY'); pit.visible = true; mon.visible = false; glows.visible = true; glows.children.forEach((g2, i) => crackPulse(g2, t + i, 1.4));
          window.DOF = 0; mv(t, D, [12, 32, 36], [12, 44, 48], [2, 0, -4], 60); },
        (t, D) => { HILL(); lib.angle(t, D, kid, 'face', { yaw: .2 }); }); },
    // 12. Grandma's warm floor? That was its breath.
    breath(t, D) { hide();
      seq(t, D,
        (t, D) => { E.DAY(); K.show(); K.light(); crackPulse(crackK, t * 1.5, 1.4); const p = K.w(6, 0, -3);
          puffs.forEach((q, i) => { const u = ((t * .7 + i / 6) % 1); q.visible = true; q.position.set(p[0] + Math.sin(i * 2) * 1.2, .3 + u * 3, p[2] + Math.cos(i * 2) * 1.2); q.scale.setScalar(.3 + u * .8); q.material.opacity = .35 * (1 - u); });
          window.DOF = .3; mv(t, D, [p[0] + 1, 5, p[2] + 6], [p[0] + .6, 3.8, p[2] + 4.5], [p[0], .3, p[2]], 55); },
        (t, D) => { STREET('DAY'); H8.position.y = -300; pit.visible = true; monster(t, 1, { open: .8 + Math.sin(t * 3) * .2 }); const m = mon.userData.mouth.getWorldPosition(V(0, 0, 0));
          puffs.forEach((q, i) => { const u = ((t * .8 + i / 6) % 1); q.visible = true; q.position.set(m.x + (i - 2.5) * 1.6, m.y + u * 4, m.z + 1 + u * 4); q.scale.setScalar(.5 + u * 1.2); q.material.opacity = .3 * (1 - u); });
          window.DOF = .2; mv(t, D, [m.x + 4, 7, m.z + 15], [m.x + 2, 6, m.z + 12], [m.x, Math.max(m.y, 1), m.z], 52); },
        (t, D) => { E.DAY(); E.street.visible = false; hill.visible = true; E.sky.position.set(HX, 0, 0); E.clouds.position.set(HX, 150, 0); show(gma); place(gma, HX - 2, -24, .3, 0);
          lib.react(gma, t, .1, 'shock'); lib.pose(gma, 'headHands', t, 1); lib.emote(gma, '!', t - .1); lib.angle(t, D, gma, 'face', { yaw: .2 }); }); },
    // 13 (loop). this morning... my floor is warm (the duck sits on the glowing crack)
    last(t, D) { hide(); E.GOLDEN(); E.street.visible = false; E.room.visible = true; E.room.userData.winGlow.material.color.set(0xcfeaff);
      lib.interior({ w: (x, y, z) => [x, y, z + 400] }, { at: [2, 0, 2] }); crackPulse(crackB, t * 1.3, 1.5);
      show(kid); place(kid, -7.6, 401.6, .3, 0); lib.life(kid, t, 1); duck.visible = true; duck.position.set(-5.4, .03, 404.6); duck.rotation.y = -.4;
      seq(t, D,
        (t, D) => { kid.face('sus'); window.DOF = .3; mv(t, D, [3.5, 3.6, 404.9], [2.4, 3, 404.7], [-6, .4, 404.2], 55); },
        (t, D) => { lib.react(kid, t, .05, 'shock'); lib.pose(kid, 'scared', t, 1); lib.emote(kid, '!', t - .05); lib.angle(t, D, kid, 'face', { yaw: .25, dist: 3.2 }); },
        (t, D) => { kid.face('scared'); window.DOF = .4; mv(t, D, [1.2, 2.2, 405.2], [-.4, 1.6, 405.0], [-5.4, .5, 404.6], 50); }); },
  };
}
