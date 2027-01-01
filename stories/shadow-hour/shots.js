// shadow-hour: in this world, once a year at sunset, every shadow stands up and walks away for one hour. Back before dark, or you fade by morning.
// This year "my" shadow didn't come back: I'm fading, Noodle barks at me, Mom cries "Leo, please come back" and won't look at me. Plan: Dad's giant
// flashlight. On the night beach every rock and boat has a shadow; the light goes right through my hand. At home, in my bed... is me.
// Twist: I was never Leo, I'm his shadow, the one who never went back. I lie down beside his bed and go back. Loop: every sunset I stand up again.
// Clue in every shot: "me" never casts a shadow (everyone else has a long black one).
// Sets: a sunset beach built here (x = 1200), lib.kitchen (3000), the engine bedroom (z = 400), the engine street (house 8 = ours).
// Duck: hidden in the beached rowboat (search, flashlight on the boat); revealed in Leo's hand in the last shot.
export const cast = { me: 'remy', leo: 'remy', mom: 'mom', n1: 'ben', n2: 'rosa', n3: 'teacher', n4: 'mayor',
  s1: 'ben', s2: 'rosa', s3: 'teacher', s4: 'mayor', s5: 'lily', s6: 'dad', s7: 'pip', s8: 'nora' };
const BX = 1200;
const SHADOWS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
let beach, sunDisc, sunHalo, sunPath, lhBeam, lhLamp, boat, fl, beamCone, spot, bats, sandwich, dog, lump, nightLamp, duck, plates, foam, rocks = [], K, SHM;

export async function setup(E) {
  const { THREE, scene, std, basic, box, lib, C, canvasTex, hash, HD } = E; const PI = Math.PI;
  for (const r of Object.keys(cast)) lib.bigHead(C[r], 1.3);
  lib.furnishBedroom(); K = lib.kitchen(3000, 0);
  E.room.userData.bedL.visible = false;

  // ---------- per-part materials, opacity + shadow form ----------
  const parts = c => { const out = []; for (const [n, j] of Object.entries(c.J)) for (const m of j.children) if (m.isMesh) { out.push([n, m]); m.traverse(a => { if (a.isMesh && a !== m) out.push([n, a]); }); } return out; };
  for (const c of Object.values(C)) c._parts = parts(c);
  for (const r of ['me', 'leo']) for (const [, m] of C[r]._parts) { m.material = m.material.clone(); m.userData.o = m.material; }
  for (const r of ['me', 'n1', 'n2', 'n3', 'n4']) for (const [, m] of C[r]._parts) m.castShadow = false;     // "me" never has a shadow; beach people have shadow figures
  SHM = new THREE.MeshBasicMaterial({ color: 0x07040d });
  const eyeM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  for (const c of Object.values(C)) {
    const hm = HD(c).children.find(m => m.isMesh); hm.geometry.computeBoundingBox(); const bb = hm.geometry.boundingBox;
    const cx = (bb.min.x + bb.max.x) / 2 + hm.position.x, cy = (bb.min.y + bb.max.y) / 2 + hm.position.y, fz = bb.max.z + hm.position.z, w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y;
    const eyes = new THREE.Group(); eyes.position.set(cx, cy + h * .06, fz + .04); HD(c).add(eyes); eyes.visible = false;
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(w * .13, 20), eyeM); e.scale.set(.75, 1.15, 1); e.position.x = s * w * .21; eyes.add(e); }
    c._eyes = eyes; c.root.rotation.order = 'YXZ';
  }
  for (const r of SHADOWS) shadowify(C[r], true);

  // ---------- the beach ----------
  beach = new THREE.Group(); beach.position.set(BX, 0, 0); beach.visible = false; scene.add(beach);
  const sandT = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#f0cf96'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { const k = hash(i); c.fillStyle = k > .6 ? 'rgba(255,240,205,.55)' : k > .3 ? 'rgba(200,160,100,.35)' : 'rgba(170,130,80,.3)'; c.fillRect(hash(i + 1) * W, hash(i + 2) * H, 2 + k * 3, 2); }
    c.strokeStyle = 'rgba(190,150,95,.35)'; c.lineWidth = 3; for (let j = 0; j < 18; j++) { c.beginPath(); for (let x = 0; x <= W; x += 16) c.lineTo(x, j * 29 + Math.sin(x * .03 + j) * 6); c.stroke(); } });
  sandT.wrapS = sandT.wrapT = THREE.RepeatWrapping; sandT.repeat.set(60, 60);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: sandT, roughness: .95 })); sand.rotation.x = -PI / 2; sand.position.z = 150; sand.receiveShadow = true; beach.add(sand);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(900, 9), new THREE.MeshStandardMaterial({ color: 0xb08a5a, roughness: .35, transparent: true, opacity: .55, depthWrite: false })); wet.rotation.x = -PI / 2; wet.position.set(0, .03, -27); beach.add(wet);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1500, 800), new THREE.MeshStandardMaterial({ color: 0x2a8ed0, roughness: .18, metalness: .25 })); sea.rotation.x = -PI / 2; sea.position.set(0, .12, -430); sea.receiveShadow = true; beach.add(sea);
  foam = new THREE.Mesh(new THREE.PlaneGeometry(900, 1.4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75, depthWrite: false })); foam.rotation.x = -PI / 2; foam.position.set(0, .16, -30.5); beach.add(foam);
  sunPath = new THREE.Mesh(new THREE.PlaneGeometry(34, 500), new THREE.MeshBasicMaterial({ color: 0xffa24a, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
  sunPath.rotation.x = -PI / 2; sunPath.position.set(0, .2, -290); beach.add(sunPath);
  sunDisc = new THREE.Mesh(new THREE.CircleGeometry(34, 48), new THREE.MeshBasicMaterial({ color: 0xffc46a, toneMapped: false, fog: false })); sunDisc.position.set(0, 24, -560); beach.add(sunDisc);
  sunHalo = new THREE.Mesh(new THREE.CircleGeometry(80, 48), new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: .3, toneMapped: false, fog: false, depthWrite: false })); sunHalo.position.set(0, 24, -565); beach.add(sunHalo);
  // lighthouse on a pile of rocks (left), pier (right)
  const rockM = std(0x8a8478, { roughness: 1 });
  for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(2 + hash(i) * 3), rockM); r.position.set(-46 + (hash(i + 3) - .5) * 16, .6, -34 + (hash(i + 5) - .5) * 12); r.rotation.set(hash(i), hash(i + 1), 0); r.castShadow = r.receiveShadow = true; beach.add(r); }
  const stripeT = canvasTex(64, 256, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e8262e'; c.fillRect(0, i * 32, W, 32); } });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 24, 24), new THREE.MeshStandardMaterial({ map: stripeT, roughness: .6 })); tower.position.set(-46, 14, -36); tower.castShadow = true; beach.add(tower);
  box(7, .8, 7, std(0x2a2a30), -46, 26.4, -36, beach); lhLamp = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 3, 16), new THREE.MeshBasicMaterial({ color: 0xffe9a0, toneMapped: false })); lhLamp.position.set(-46, 28.3, -36); beach.add(lhLamp);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(3, 3, 16), std(0xe8262e)); cap.position.set(-46, 31.3, -36); beach.add(cap);
  { const g = new THREE.ConeGeometry(9, 90, 24, 1, true); g.rotateZ(PI / 2); g.translate(45, 0, 0);
    lhBeam = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: .08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }));
    lhBeam.position.set(-46, 28.3, -36); beach.add(lhBeam); }
  const plank = E.surf('planks', 2, 10, 0xd8b890);
  box(6, .5, 60, plank, 34, 2.4, -52, beach); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) box(.6, 4, .6, std(0x6a4a2a), 34 + s * 2.7, .6, -26 - i * 7.5, beach);
  // beach huts + umbrellas + towels (the colourful land side)
  const hutC = [0xff7ab0, 0xffd23a, 0x5ad8e0, 0xb08aff, 0x7ae08a, 0xff9a4a];
  for (let i = 0; i < 6; i++) { const x = -40 + i * 15, hg = new THREE.Group(); hg.position.set(x, 0, 28); hg.rotation.y = PI; beach.add(hg);
    box(8, 7, 6, E.surf('siding', 1.5, 1.2, hutC[i]), 0, 3.5, 0, hg); box(3, 5, .3, std(0xffffff), 0, 2.5, 3.1, hg);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(6.2, 3.4, 4), E.surf('shingles', 3, 2, 0xffffff)); rf.rotation.y = PI / 4; rf.scale.set(1, 1, .75); rf.position.y = 8.7; rf.castShadow = true; hg.add(rf); }
  const umbT = canvasTex(256, 64, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : ['#ff3a5a', '#2a9aff', '#ffb31a'][i % 3]; c.fillRect(i * 32, 0, 32, H); } });
  for (const [x, z] of [[-22, 14], [20, 10], [46, 16]]) { const ug = new THREE.Group(); ug.position.set(x, 0, z); beach.add(ug);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 7, 8), std(0xffffff)); pole.position.y = 3.5; ug.add(pole);
    const top = new THREE.Mesh(new THREE.ConeGeometry(4.5, 1.8, 16, 1, true), new THREE.MeshStandardMaterial({ map: umbT, side: THREE.DoubleSide })); top.position.y = 7; top.castShadow = true; ug.add(top);
    const tw = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 5), std([0xff5a8a, 0x3ac8ff, 0xffd23a][Math.abs(x) % 3])); tw.rotation.x = -PI / 2; tw.position.set(2.5, .05, 1); ug.add(tw); }
  lib.backdrop(beach, { cz: 40, r0: 70, r1: 130, n: 24, seed: 5, arc: [.45, PI - .45] });
  for (let i = 0; i < 10; i++) lib.bush(beach, [-50 + i * 11 + hash(i) * 4, 0, 40 + hash(i + 2) * 6], 1.1, 1);
  // the sign: the rule printed on the beach
  const sg = new THREE.Group(); sg.position.set(-14, 0, -4); sg.rotation.y = .35; beach.add(sg); beach.userData.sign = sg;
  for (const s of [-1, 1]) box(.35, 7.5, .35, std(0x7a5232), s * 2.6, 3.75, 0, sg);
  const b1 = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.6), new THREE.MeshStandardMaterial({ map: lib.txt('SHADOW HOUR\n7 - 8 PM', { w: 640, h: 260, bg: '#1d2b5a', fg: '#ffe35a', font: '900 86px sans-serif' }) })); b1.position.set(0, 6, .2); sg.add(b1);
  const b2 = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.2), new THREE.MeshStandardMaterial({ map: lib.txt('NO SHADOW BY DARK\n= GONE BY MORNING', { w: 640, h: 220, bg: '#d8141e', fg: '#ffffff', font: '900 54px sans-serif' }) })); b2.position.set(0, 3.4, .2); sg.add(b2);
  box(6.8, 5.4, .2, std(0x7a5232), 0, 4.75, 0, sg);
  // rowboat on the sand (the duck hides in it)
  boat = new THREE.Group(); boat.position.set(14, 0, -16); boat.rotation.set(0, .5, .1); beach.add(boat);
  { const red = std(0xd8322e, { roughness: .5 }), wht = std(0xf4f0e6, { roughness: .6 });
    box(2.6, .3, 6.5, wht, 0, .35, 0, boat); for (const s of [-1, 1]) { const sd = box(.25, 1.4, 6.8, red, s * 1.45, .95, 0, boat); sd.rotation.z = s * .22; }
    box(3.2, 1.4, .25, red, 0, .95, -3.3, boat); const bow = box(2.2, 1.4, 1.6, red, 0, .95, 3.9, boat); bow.rotation.y = PI / 4; bow.scale.set(.75, 1, .75); box(2.6, .25, .8, std(0xb07a48), 0, 1.3, .6, boat);
    const oar = box(.2, .12, 5, std(0xc89a5a), 1.9, .3, 1, boat); oar.rotation.y = .3; }
  // rocks to throw flashlight shadows (search)
  for (const [x, z, s] of [[23, -7, 1.6], [28, -14, 2.2], [19, -19, 1.3], [33, -5, 1.1], [37, -15, 1.8]]) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(s), rockM); r.position.set(x, s * .55, z); r.rotation.set(x, z, 0); r.castShadow = r.receiveShadow = true; beach.add(r); rocks.push(r); }

  // ---------- the flashlight (Dad's giant one) + its beam ----------
  fl = new THREE.Group(); scene.add(fl); fl.visible = false; fl.rotation.order = 'YXZ';
  { const y = std(0xffc21a, { roughness: .4 }), k = std(0x1a1a1e, { roughness: .6 });
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, 2.2, 16), y); bd.rotation.x = PI / 2; bd.position.z = .1; fl.add(bd);
    for (const z of [-.5, -.1, .3]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.37, .37, .16, 16), k); r.rotation.x = PI / 2; r.position.z = z; fl.add(r); }
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(.7, .38, .8, 18), y); hd.rotation.x = PI / 2; hd.position.z = 1.55; fl.add(hd);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.62, 20), new THREE.MeshBasicMaterial({ color: 0xfff8dc, toneMapped: false })); lens.position.z = 1.96; fl.add(lens); fl.userData.lens = lens; }
  { const g = new THREE.ConeGeometry(3.2, 16, 28, 1, true); g.rotateX(-PI / 2); g.translate(0, 0, 8);
    beamCone = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    beamCone.position.z = 1.98; fl.add(beamCone); }
  spot = new THREE.SpotLight(0xfff0c8, 0, 70, .36, .45, 1.0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0008; scene.add(spot, spot.target);
  // eleven batteries + a sandwich (the plan), dinner plates
  bats = new THREE.Group(); scene.add(bats); bats.visible = false;
  { const cu = std(0xc88a2a, { metalness: .5, roughness: .3 }), bk = std(0x202024);
    for (let i = 0; i < 11; i++) { const b = new THREE.Group(); const a = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .7, 12), bk); b.add(a); const c2 = new THREE.Mesh(new THREE.CylinderGeometry(.165, .165, .28, 12), cu); c2.position.y = .3; b.add(c2);
      b.rotation.set(PI / 2, 0, (hash(i) - .5) * .6); b.position.set((i % 6) * .42 - 1.05, .17, Math.floor(i / 6) * .6); bats.add(b); } }
  sandwich = new THREE.Group(); scene.add(sandwich); sandwich.visible = false;
  { const br = std(0xe8c27a), le = std(0x5ad04a), ch = std(0xffc21a), tm = std(0xe8322e);
    box(1.4, .18, 1.4, br, 0, .09, 0, sandwich); box(1.5, .06, 1.5, le, 0, .21, 0, sandwich); box(1.35, .08, 1.35, ch, 0, .28, 0, sandwich); box(1.3, .08, 1.3, tm, 0, .35, 0, sandwich); box(1.4, .18, 1.4, br, 0, .48, 0, sandwich); sandwich.rotation.y = PI / 4; }
  plates = new THREE.Group(); K.g.add(plates);
  for (const [x, z] of [[-3, 1.6], [1, 1.6], [-3, 4.4]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.9, .7, .1, 20), std(0xffffff, { roughness: .3 })); p.position.set(x, 3.55, z); plates.add(p);
    const f = new THREE.Mesh(new THREE.SphereGeometry(.45, 12, 8), std(0xd88a3a)); f.scale.y = .5; f.position.set(x, 3.7, z); plates.add(f); }

  // ---------- Noodle the dog ----------
  dog = new THREE.Group(); scene.add(dog); dog.visible = false;
  { const o = std(0xe0a040, { roughness: .8 }), w = std(0xfff2dc), dk = std(0x8a5a2a), red = std(0xe8262e);
    const body = box(1.1, 1.0, 2.0, o, 0, 1.3, 0, dog); box(1.12, .4, 1.2, w, 0, .95, .2, dog, false);
    for (const [x, z] of [[-.35, .7], [.35, .7], [-.35, -.7], [.35, -.7]]) box(.32, .9, .32, o, x, .45, z, dog);
    const tail = new THREE.Group(); tail.position.set(0, 1.7, -1); dog.add(tail); box(.18, .18, .9, o, 0, .25, -.35, tail).rotation.x = .7; dog.userData.tail = tail;
    const head = new THREE.Group(); head.position.set(0, 2.0, 1.05); dog.add(head); dog.userData.head = head;
    box(1.0, .95, .95, o, 0, .2, 0, head); box(.62, .36, .6, w, 0, -.02, .72, head); box(.24, .18, .14, std(0x1a1a1a), 0, .14, 1.03, head);
    const jaw = new THREE.Group(); jaw.position.set(0, -.2, .45); head.add(jaw); box(.56, .16, .55, w, 0, -.08, .26, jaw); dog.userData.jaw = jaw;
    const mouthIn = box(.5, .1, .45, basic(0x8a1a2a), 0, -.15, .72, head, false); dog.userData.mouthIn = mouthIn;
    for (const s of [-1, 1]) { const ear = box(.3, .7, .5, dk, s * .58, .1, -.05, head); ear.rotation.z = s * .25;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), basic(0x111111)); eye.position.set(s * .24, .38, .48); head.add(eye);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 6), basic(0xffffff)); gl.position.set(s * .22, .42, .57); head.add(gl);
      const brow = box(.28, .07, .05, dk, s * .24, .56, .48, head, false); brow.rotation.z = -s * .45; }
    box(1.05, .18, .2, red, 0, -.2, .35, head, false);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .34), new THREE.MeshBasicMaterial({ map: lib.txt('NOODLE', { w: 256, h: 88, bg: '#e8262e', fg: '#fff', font: '900 58px sans-serif' }) })); tag.position.set(0, -.46, .52); head.add(tag); }
  dog.scale.setScalar(1.45);

  // ---------- bedroom extras: the lump under the blanket, a stool for Mom, a bedside lamp ----------
  lump = new THREE.Mesh(new THREE.CapsuleGeometry(1.05, 4.6, 6, 14), std(0x5b4bc4, { roughness: .8 })); lump.rotation.x = PI / 2; lump.scale.set(1.15, 1, .7); lump.position.set(4, 3.05, 393.2); lump.castShadow = true; scene.add(lump); lump.visible = false;
  { const g = new THREE.Group(); E.room.add(g); g.position.set(-.6, 0, -8); box(1.8, 2.0, 1.8, std(0x5ab8ff), 0, 1.0, 0, g); g.userData.k = 'stool'; E.room.userData.stool = g; }
  { const g = new THREE.Group(); E.room.add(g); g.position.set(8.2, 0, -10.3); box(2.2, 2.6, 2.2, std(0xb07a48), 0, 1.3, 0, g); const pole = box(.15, 1.4, .15, std(0x333333), 0, 3.3, 0, g, false);
    nightLamp = new THREE.Mesh(new THREE.CylinderGeometry(.55, .85, 1.1, 14), new THREE.MeshBasicMaterial({ color: 0xffe2a8, toneMapped: false })); nightLamp.position.set(0, 4.4, 0); g.add(nightLamp); }
  duck = lib.duck(.5);
}

// the shadow form: black body + two white glowing eyes (true for the shadow people; for "me" only from the twist on)
function shadowify(c, on) { for (const [, m] of c._parts) { if (!m.userData.o) m.userData.o = m.material; m.material = on ? SHM : m.userData.o; } c._eyes.visible = on; c._shadow = on; }

export function shots(E) {
  const { show, place, C, lib, clamp01, ease, THREE, HD, LA, RA, LL, RL } = E; const PI = Math.PI;
  const { me, leo, mom, n1, n2, n3, n4 } = C;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const lerp = (a, b, u) => a + (b - a) * u;
  const camAt = (p, tg, fov = 60, shake = 0, tt = 0) => { E.camera.fov = fov; E.camera.updateProjectionMatrix(); E.cam(p, tg, shake, tt); };
  const mv = (t, D, a, b, tg, fov = 60, shake = 0) => { const u = 1 - Math.pow(1 - clamp01(t / D), 2); camAt([lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], tg, fov, shake, t); };
  const seq = (t, D, ...fs) => { const n = fs.length, i = Math.min(n - 1, Math.floor(t / D * n)); fs[i](t - i * D / n, D / n, i); };
  const head = c => HD(c).getWorldPosition(V(0, 0, 0));
  const B = (x, y, z) => [BX + x, y, z];
  // face camera: in front of where the head looks (yaw offset), pushes in
  const fc = (t, D, c, { d = 3.6, yaw = 0, dy = .3, fov = 52, push = 1.4, roll = 0 } = {}) => { c.root.updateMatrixWorld(true); const h = HD(c).localToWorld(V(0, .75, 0)), dir = HD(c).getWorldDirection(V(0, 0, 0));
    const a = Math.atan2(dir.x, dir.z) + yaw, k = 1 - Math.pow(1 - clamp01(t / D), 2), dd = d + push * (1 - k); window.DOF = .35;
    camAt([h.x + Math.sin(a) * dd, h.y + dy, h.z + Math.cos(a) * dd], [h.x, h.y - .1, h.z], fov, 0, t); if (roll) E.camera.rotateZ(roll); };
  const BODY = ['Torso', 'Left Arm', 'Right Arm', 'Left Leg', 'Right Leg'];
  const alpha = (c, a, only = null) => { for (const [n, m] of c._parts) { if (only && !only.includes(n)) continue; const mt = m.material; if (mt === SHM) continue; mt.transparent = a < .999; mt.opacity = a; mt.depthWrite = a >= .999; } };
  const S = SHADOWS.map(r => C[r]);
  const OWN = [[n1, 2.5, -13.5], [n2, 9.5, -12], [n3, -5.5, -14.5], [n4, 15, -16.5]];   // owners (beach-local x, z) — their shadows are s1..s4

  function hide() {
    beach.visible = false; fl.visible = false; spot.intensity = 0; bats.visible = sandwich.visible = dog.visible = lump.visible = duck.visible = false;
    plates.visible = false; shadowify(me, false); alpha(me, 1); alpha(leo, 1); E.moon.position.set(-250, 260, -560); E.room.userData.door.rotation.y = 0;
    E.room.userData.winGlow.material.color.set(0x0b1636); nightLamp.material.color.set(0xffe2a8); for (const c of [me, leo]) c.root.rotation.x = 0;
    for (const s of S) { s.root.rotation.x = 0; s.root.scale.set(1, 1, 1); }
    me.root.scale.set(1, 1, 1); for (const [, m] of leo._parts) m.castShadow = true;
  }
  function BEACH(mode = 'sunset') {
    hide(); if (mode === 'night') E.NIGHT(); else E.SUNSET();
    window.FILL = mode === 'night' ? .5 : 1.0; beach.visible = true; E.street.visible = false; E.room.visible = false; E.sky.position.set(BX, 0, 0); E.clouds.position.set(BX, 150, 0);
    sunDisc.visible = sunHalo.visible = sunPath.visible = mode !== 'night'; lhBeam.visible = mode !== 'sunset';
    if (mode === 'sunset') { E.setSun(0xffa866, 3.3, [BX, 0, -10], [-16, 19, -70], 60); sunDisc.position.y = 24; sunHalo.position.y = 24; }
    if (mode === 'dusk') { E.skyMat.uniforms.top.value.set(0x24245e); E.skyMat.uniforms.bot.value.set(0xd8685a); E.hemi.intensity = .5; E.clouds.material.color.set(0xc87a8a);
      E.setSun(0xff7a50, 2.2, [BX, 0, -10], [-14, 9, -70], 60); sunDisc.position.y = 6; sunHalo.position.y = 6; sunDisc.material.color.set(0xff8a4a); E.scene.fog = new THREE.Fog(0xa85a6a, 80, 420); }
    else sunDisc.material.color.set(0xffc46a);
    if (mode === 'night') { E.moon.position.set(BX - 180, 230, -560); E.setSun(0x9cb2ff, .9, [BX, 0, -10], [-40, 70, -30], 60); E.hemi.intensity = .7; E.hemi.color.set(0x7a90e0); }
    foam.position.z = -30.5 + Math.sin(E.now(0) * 0) * 0;
  }
  const waves = t => { foam.position.z = -30.5 + Math.sin(t * 1.1) * .9; foam.material.opacity = .55 + .25 * Math.sin(t * 1.1 + 1); };
  // a shadow figure: u = 0 lying flat behind its owner (away from the sun), 1 = standing up. Walk: w = [from, to, u]
  function shade(s, x, z, u, { yaw = PI, w = null, T = 0 } = {}) {
    show(s); const k = ease(clamp01(u));
    if (w && w[2] > 0) { lib.go(s, [BX + w[0][0], w[0][1]], [BX + w[1][0], w[1][1]], w[2]); const sea = Math.max(0, -(s.root.position.z + 30)); s.root.position.y = -Math.min(3.2, sea * .1); }
    else { place(s, BX + x + 2.4, z + 1.2, yaw, .05); if (k > .95) lib.life(s, T, .7); else { LA(s).rotation.x = -.5 * Math.sin(k * PI); RA(s).rotation.x = -.5 * Math.sin(k * PI); HD(s).rotation.x = -.4 * (1 - k); } }
    s.root.rotation.x = -PI / 2 * (1 - k); s.root.scale.set(1, lerp(1.9, 1, k), lerp(.025, 1, k)); s._eyes.visible = k > .55;
  }
  function owners(T, face = 'neutral') { OWN.forEach(([c, x, z], i) => { show(c); place(c, BX + x, z, PI + (i - 1.5) * .12, 0); lib.life(c, T + i * 2, 1); c.face(face); }); }
  function kidBeach(T, face = 'worried', yaw = .4) { show(me); place(me, BX - .5, -10.5, yaw, 0); lib.life(me, T, 1); me.face(face); }
  // the hook action: shadows stand up (staggered) then walk into the sunset sea. T = story time
  function rising(T) {
    owners(T, T > 1.4 ? 'shock' : 'happy');
    OWN.forEach(([c, x, z], i) => { const u = clamp01((T - .2 - i * .28) / 1.5), wu = clamp01((T - 2.1 - i * .3) / 7);
      shade(S[i], x, z, u, { w: wu > 0 ? [[x + 2.4, z + 1.2], [x * 1.2 + 2, -52], wu] : null, T }); });
    // the far ones are already walking into the sea
    [[-28, -20], [-18, -24], [26, -22], [40, -21]].forEach(([x, z], i) => { const u = clamp01((T + 3 + i) / 9); shade(S[4 + i], x, z, 1, { w: [[x, z], [x * 1.1, -70], u], T }); });
  }
  function holdFlash(c, pitch = .25, side = 'R') { fl.visible = true; lib.carry(c, fl, side); c.root.updateMatrixWorld(true); fl.rotation.set(pitch, c.root.rotation.y, 0); fl.updateMatrixWorld(true); }
  function beamOn(I = 220) { fl.updateMatrixWorld(true); const p = fl.localToWorld(V(0, 0, 2.0)), q = fl.localToWorld(V(0, 0, 22)); spot.position.copy(p); spot.target.position.copy(q); spot.target.updateMatrixWorld(); spot.intensity = I; beamCone.visible = true; }
  function KITCHEN() { hide(); E.DAY(); K.show(); K.light({ I: .9 }); plates.visible = true; }
  function ROOM(I = .55, night = true) { hide(); E.GOLDEN(); E.street.visible = false; E.room.visible = true; lib.interior({ w: (x, y, z) => [x, y, z + 400] }, { at: [3, 0, -4], I });
    if (night) { E.hemi.color.set(0x8a9ae8); E.pts[2].color.set(0xffc880); E.pts[2].intensity = 70; E.pts[2].distance = 30; E.pts[2].position.set(8.2, 5.5, 389.7); } }
  function momAtBed(T, face = 'cry') { show(mom); place(mom, -.6, 392, PI / 2, .9); E.sit(mom); lib.life(mom, T, .6); mom.face(face); }
  function leoInBed(a = .55, face = 'sad') { show(leo); E.bedPose(leo, 0); alpha(leo, a, BODY); leo.face(face); }
  function dogBark(t, x, z, yaw) { dog.visible = true; dog.position.set(x, 0, z); dog.rotation.y = yaw; const b = Math.max(0, Math.sin(t * 13)); dog.userData.jaw.rotation.x = .55 * b; dog.userData.head.rotation.x = -.15 * b;
    dog.userData.head.position.z = 1.05 + .12 * b; dog.userData.tail.rotation.y = Math.sin(t * 20) * .15; }

  return {
    // 0. cold open: the shadows half-way up off the sand, the far ones walking into the sunset sea
    riseCold(t, D) { BEACH('sunset'); waves(t); rising(t + 1.4); kidBeach(t, 'shock', PI + .5); lib.pose(me, 'scared', t, 1);
      window.DOF = .15; mv(t, D, B(.5, 4.8, -25), B(.5, 4.6, -22.5), B(.5, 4, -11), 66); },
    // 1. In this world, once a year at sunset, every shadow stands up... and walks away.
    hook(t, D) { BEACH('sunset'); const T = E.now(t); waves(T); rising(T); kidBeach(T, T > 1.0 ? 'shock' : 'happy', PI + (T > 1.0 ? .6 : .1)); if (T > 1.0) lib.emote(me, '!', T - 1.0);
      lib.fast(t, D,
        (t, D) => { window.DOF = .15; mv(t, D, B(.5, 4.8, -25), B(.5, 4.6, -21.5), B(.5, 4, -11), 66); },
        (t, D) => { window.DOF = .3; const p = S[0].root.position; mv(t, D, [p.x + 7, 3.2, p.z - 6], [p.x + 5, 3.6, p.z - 4.5], [p.x - 1.5, 3.8, p.z], 60); },
        (t, D) => { lib.angle(t, D, me, 'face', { yaw: .2 }); },
        (t, D) => { window.DOF = .05; mv(t, D, B(-6, 7, 12), B(-4, 9, 16), B(4, 1, -40), 64); }); },
    // 2. For one hour. They always come back before dark. If yours doesn't, you fade away by morning.
    rule(t, D) { hide();
      seq(t, D,
        (t, D) => { BEACH('sunset'); const T = E.now(t); waves(T); rising(T); kidBeach(T, 'worried', 2.5); window.DOF = .3; const sg = beach.userData.sign.position;
          mv(t, D, B(sg.x + 5.5, 5.4, sg.z + 13), B(sg.x + 4, 5.4, sg.z + 10.5), B(sg.x, 5.2, sg.z), 52); },
        (t, D) => { BEACH('dusk'); waves(t); owners(t, 'happy'); kidBeach(t, 'happy', PI - .3);
          OWN.forEach(([c, x, z], i) => { const u = clamp01(t / D * 1.1 - i * .05); shade(S[i], x, z, 1, { w: [[x * 1.2 + 2, -40], [x + 2.4, z + 1.2], u], T: t }); });
          window.DOF = .1; mv(t, D, B(6, 3, 6), B(5, 3.4, 2), B(4, 3, -28), 66); },
        (t, D) => { BEACH('dusk'); waves(t); kidBeach(t, 'worried', .3); window.DOF = .2; const sg = beach.userData.sign.position;
          mv(t, D, B(sg.x + 4.6, 3.8, sg.z + 11), B(sg.x + 3.6, 3.7, sg.z + 9), B(sg.x - .2, 3.4, sg.z), 48); },
        (t, D) => { BEACH('dusk'); waves(t); kidBeach(t, 'scared', PI + .3); lib.react(me, t, .1, 'scared'); lib.emote(me, 'sweat', t); lib.angle(t, D, me, 'face', { yaw: .2 }); }); },
    // 3. This year, every shadow on the beach came back. Mine didn't.
    gone(t, D) { hide();
      seq(t, D,
        (t, D) => { BEACH('dusk'); waves(t); owners(t, 'happy'); kidBeach(t, 'happy', PI + .1);
          OWN.forEach(([c, x, z], i) => shade(S[i], x, z, 1 - clamp01(t / D * 1.3 - i * .1), { T: t }));
          window.DOF = .15; mv(t, D, B(14, 4, -24), B(12, 5, -22), B(4, 1.5, -10), 64); },
        (t, D) => { BEACH('dusk'); waves(t); owners(t, 'happy'); kidBeach(t, 'sus', PI + .1); HD(me).rotation.x = .5;
          OWN.forEach(([c, x, z], i) => shade(S[i], x, z, 0, { T: t }));
          window.DOF = 0; mv(t, D, B(-1, 24, -3), B(-1, 21, -5), B(-1, 0, -9.5), 58); },
        (t, D) => { BEACH('dusk'); waves(t); kidBeach(t, 'shock', PI + .1); OWN.forEach(([c, x, z], i) => shade(S[i], x, z, 0, { T: t })); owners(t, 'happy');
          lib.react(me, t, .05, 'shock'); lib.emote(me, '!', t - .05); lib.pose(me, 'headHands', t, 1); lib.angle(t, D, me, 'dutch', { yaw: .3 }); }); },
    // 4. By dinner my hands were going see-through. And our dog Noodle barked at me, like I was a stranger.
    fade(t, D) { KITCHEN(); const kp = K.w(3.5, 0, 7); show(me); place(me, kp[0], kp[2], PI / 2 + .3, 0); lib.life(me, t, 1);
      const a = .45 + .12 * Math.sin(t * 5); alpha(me, a, ['Left Arm', 'Right Arm']);
      const dp = K.w(8.6, 0, 7.4);
      seq(t, D,
        (t, D) => { LA(me).rotation.set(-1.45, 0, -.3); RA(me).rotation.set(-1.45, 0, .3); me.face('shock'); window.DOF = .3; mv(t, D, [kp[0] + 1.4, 4.6, kp[2] + 6.5], [kp[0] + 1.8, 4.3, kp[2] + 5], [kp[0] + 2.2, 3.9, kp[2]], 55); },
        (t, D) => { LA(me).rotation.set(-1.25, 0, -.35); RA(me).rotation.set(-1.25, 0, .35); lib.react(me, t, .1, 'scared'); lib.emote(me, 'sweat', t); fc(t, D, me, { yaw: -.3, dy: -.4 }); },
        (t, D) => { dogBark(t, dp[0], dp[2], -PI / 2 - .25); lib.pose(me, 'scared', t, 1); me.face('shock'); lib.lookAt(me, V(dp[0], 2, dp[2]), 1); window.DOF = .3;
          mv(t, D, [dp[0] - 2.5, 3.6, dp[2] + 13], [dp[0] - 2.5, 3.4, dp[2] + 10.5], [dp[0] - 2.5, 3, dp[2]], 60); },
        (t, D) => { dogBark(t + .3, dp[0], dp[2], -PI / 2 - .25); lib.pose(me, 'scared', t, 1); me.face('sad'); window.DOF = .3; const hp = dog.userData.head.getWorldPosition(V(0, 0, 0));
          mv(t, D, [hp.x - 4.2, hp.y + .2, hp.z + 2.6], [hp.x - 3.2, hp.y + .1, hp.z + 1.9], [hp.x, hp.y, hp.z], 55); }); },
    // 5. Mom was crying in my room: "Leo, please come back." She wouldn't even look at me.
    mom(t, D) { ROOM(.6); lump.visible = true; momAtBed(t, 'cry'); lib.pose(mom, 'cry', t, 1); lib.lookAt(mom, V(4, 3, 393), 1);
      show(me); place(me, 12.8, 404, -PI / 2 - .4, 0); lib.life(me, t, 1); me.face('worried'); alpha(me, .8, BODY);
      lib.fast(t, D,
        (t, D) => { fc(t, D, mom, { yaw: -.25 }); },
        (t, D) => { lib.speak(mom, t, 'cry'); window.DOF = .3; mv(t, D, [5, 4.8, 400], [4, 4.8, 398.5], [1, 3.8, 392], 60); },
        (t, D) => { fc(t, D, me, { yaw: .2 }); me.face('sad'); },
        (t, D) => { lib.pose(me, 'shrug', t, .6); window.DOF = .4; camAt([10.2, 6, 408.5], [1, 3.8, 392], 56, 0, t); }); },
    // 6. So I made a plan. Shadows always run from light. So I took Dad's giant flashlight, eleven batteries and a sandwich.
    plan(t, D) { KITCHEN(); const kp = K.w(5.6, 0, 4.2); show(me); place(me, kp[0], kp[2], -.5, 0); lib.life(me, t, 1); alpha(me, .8, BODY);
      const tb = K.w(1.5, 3.42, 3.6); bats.visible = true; bats.position.set(tb[0] - 2.2, tb[1], tb[2] - .4);
      lib.fast(t, D,
        (t, D) => { me.face('smug'); lib.pose(me, 'pointUp', t, 1); lib.emote(me, 'sparkle', t); lib.angle(t, D, me, 'low', { yaw: .2 }); fl.visible = true; fl.position.set(tb[0] + .6, tb[1] + .4, tb[2] - .6); fl.rotation.set(0, -.9, 0); },
        (t, D) => { me.face('grin'); holdFlash(me, -.55); beamOn(120); window.DOF = .3; mv(t, D, [kp[0] + 1.5, 3.4, kp[2] + 6.5], [kp[0] + 1.2, 3.6, kp[2] + 5], [kp[0] - .3, 4.2, kp[2]], 64); },
        (t, D) => { me.face('focus'); holdFlash(me, -.2); window.DOF = .2; const p = bats.position; mv(t, D, [p.x + 1, p.y + 5.5, p.z + 3.2], [p.x + 1, p.y + 4.2, p.z + 2.2], [p.x + 1, p.y, p.z], 50); },
        (t, D) => { holdFlash(me, -.1); sandwich.visible = true; LA(me).rotation.set(-1.35, 0, 0); me.root.updateMatrixWorld(true); lib.palm(me, sandwich, 'L'); me.face('grin'); lib.emote(me, 'note', t);
          window.DOF = .3; mv(t, D, [kp[0] - 1, 4.4, kp[2] + 6], [kp[0] - 1.2, 4.3, kp[2] + 4.6], [kp[0] - .5, 4, kp[2]], 58); }); },
    // 7. I searched the whole beach in the dark. Every rock had a shadow. Every boat had a shadow. (duck hidden in the boat)
    search(t, D) { hide();
      const walkK = (t, D, A, Bb, pitch = .35) => { BEACH('night'); waves(t); show(me); lib.go(me, [BX + A[0], A[1]], [BX + Bb[0], Bb[1]], clamp01(t / D)); holdFlash(me, pitch); beamOn(260); me.face('focus'); alpha(me, .8, BODY);
        lhBeam.rotation.y = t * .9; };
      seq(t, D,
        (t, D) => { walkK(t, D, [10, 2], [14, -2]); window.DOF = .05; mv(t, D, B(-2, 9, 14), B(1, 8, 10), B(16, 1, -10), 60); },
        (t, D) => { BEACH('night'); waves(t); lhBeam.rotation.y = t * .9; const r = rocks[0].position; show(me); place(me, BX + 17.5, -3.5, Math.atan2(r.x - 17.5, r.z + 3.5), 0); lib.life(me, t, .6); me.face('focus'); alpha(me, .8, BODY);
          holdFlash(me, .42); beamOn(320); const y = me.root.rotation.y;
          window.DOF = .15; mv(t, D, [BX + 17.5 - Math.sin(y) * 4 + Math.cos(y) * 6, 5, -3.5 - Math.cos(y) * 4 - Math.sin(y) * 6], [BX + 17.5 - Math.sin(y) * 3 + Math.cos(y) * 5, 4.6, -3.5 - Math.cos(y) * 3 - Math.sin(y) * 5], B(r.x + 1, .8, r.z - 1), 58); },
        (t, D) => { walkK(t, D, [8, -8.5], [9, -10], .5); duck.visible = true; boat.updateMatrixWorld(true); const dpp = boat.localToWorld(V(.3, .5, -1.6)); duck.position.copy(dpp); duck.rotation.y = 2.4;
          spot.position.set(BX + 9, 3.6, -9.6); spot.target.position.set(BX + 14, 0, -16); spot.target.updateMatrixWorld();
          window.DOF = .15; mv(t, D, [dpp.x + 4.5, dpp.y + 4, dpp.z + 3.5], [dpp.x + 3.2, dpp.y + 3, dpp.z + 2.4], [dpp.x - .5, dpp.y, dpp.z - .5], 52); },
        (t, D) => { walkK(t, D, [9, -10], [9.5, -10.5], .5); window.FILL = 1.1; fc(t, D, me, { yaw: .5, d: 4, dy: -.6, fov: 58 }); }); },
    // 8. Then I shined the light on my own hand... and it went right through.
    hand(t, D) { BEACH('night'); waves(t); show(me); place(me, BX + 4, -12, PI - .4, 0); alpha(me, .8, BODY); alpha(me, .38, ['Left Arm']); window.FILL = 1.0;
      RA(me).rotation.set(-1.2, 0, 0); LA(me).rotation.set(-1.75, 0, -.35); HD(me).rotation.x = .15; me.root.updateMatrixWorld(true);
      fl.visible = true; lib.palm(me, fl, 'R'); const hl = lib.handWorld(me, 'L'); fl.lookAt(hl); fl.updateMatrixWorld(true); beamOn(300); lhBeam.rotation.y = t * .9;
      const y = me.root.rotation.y, sx = Math.cos(y), sz = -Math.sin(y), fx = Math.sin(y), fz = Math.cos(y);
      seq(t, D,
        (t, D) => { me.face('sus'); window.DOF = .3; const L = fl.localToWorld(V(0, 0, 2)), dv = hl.clone().sub(L).normalize(); mv(t, D, [hl.x + dv.x * 3.4, hl.y + .6, hl.z + dv.z * 3.4], [hl.x + dv.x * 2.4, hl.y + .4, hl.z + dv.z * 2.4], [hl.x, hl.y, hl.z], 50); }, (t, D) => { mv(t, D, [hl.x + sx * 6.5 - fx * .5, hl.y + 1.2, hl.z + sz * 6.5 - fz * .5], [hl.x + sx * 5 - fx * .3, hl.y + 1, hl.z + sz * 5 - fz * .3], [hl.x - fx * .3, hl.y - .5, hl.z - fz * .3], 55); },
        (t, D) => { lib.react(me, t, .05, 'shock'); lib.emote(me, '!', t - .05); fc(t, D, me, { yaw: .35, roll: .14 }); }); },
    // 9. I ran home, into my room. And in my bed... was me.
    run(t, D) { hide();
      seq(t, D,
        (t, D) => { E.NIGHT(); E.street.visible = true; E.lampsOn(14); show(me); lib.go(me, [-2, -4], [12.7, -17], clamp01(t / D * 1.05), { run: true }); alpha(me, .75, BODY); me.face('scared'); holdFlash(me, .4); beamOn(200);
          window.DOF = .1; const p = me.root.position; camAt([p.x + 3, 3.5, p.z + 10], [p.x + 1, 3, p.z - 3], 66, .05, t); },
        (t, D) => { ROOM(.5); leoInBed(.55, 'sad'); momAtBed(t, 'cry'); E.room.userData.door.rotation.y = -1.6; window.DOF = .3; mv(t, D, [13.6, 5.4, 403.4], [12.2, 5, 402.6], [4, 3, 392], 58); },
        (t, D) => { ROOM(.5); leoInBed(.55, 'sad'); const h = head(leo); window.DOF = .3; mv(t, D, [h.x + 3, h.y + 5.2, h.z + 3.8], [h.x + 2, h.y + 4, h.z + 2.8], [h.x, h.y, h.z + .6], 52); }); },
    // 10. I was never Leo. I'm his shadow. I'm the one who never went back.
    twist(t, D) { hide();
      const inDoor = (t) => { ROOM(.5); leoInBed(.55, 'sad'); momAtBed(t, 'shock'); lib.lookAt(mom, V(12.8, 5, 404), 1); show(me); place(me, 12.8, 404, -PI / 2 - .35, 0); shadowify(me, true); lib.life(me, t, .6);
        holdFlash(me, .15); beamOn(150); };
      seq(t, D,
        (t, D) => { inDoor(t); window.DOF = .2; mv(t, D, [-1, 5.6, 396.5], [1, 5.4, 398], [12.8, 4.2, 404], 58); },
        (t, D) => { inDoor(t); const h = head(me); window.DOF = .3; mv(t, D, [h.x - 4.2, h.y - .2, h.z - 1.8], [h.x - 3, h.y - .1, h.z - 1.2], [h.x, h.y, h.z], 52); },
        (t, D) => { BEACH('dusk'); waves(t); owners(t, 'happy'); OWN.forEach(([c, x, z], i) => shade(S[i], x, z, 0, { T: t }));
          show(leo); place(leo, BX - 2, -11.5, PI - .2, 0); lib.life(leo, t, 1); leo.face('happy'); for (const [, m] of leo._parts) m.castShadow = false;
          show(me); place(me, BX + .6, -7, PI - .2, 0); shadowify(me, true); lib.life(me, t, .5);
          window.DOF = .1; mv(t, D, B(-1, 4.5, -25), B(-1, 4.6, -21.5), B(-.8, 3.6, -8.5), 60); }); },
    // 11. Mom finally looked at me: "Please. Give him back."
    please(t, D) { ROOM(.5); leoInBed(.5, 'sad'); momAtBed(t, 'cry'); show(me); place(me, 11.5, 402.5, -PI / 2 - .4, 0); shadowify(me, true); lib.life(me, t, .5);
      lib.lookAt(mom, head(me), 1);
      lib.fast(t, D,
        (t, D) => { const h = head(mom); window.DOF = .3; mv(t, D, [h.x + 4, h.y + .4, h.z + 3], [h.x + 2.8, h.y + .2, h.z + 2.2], [h.x, h.y - .2, h.z], 54); },
        (t, D) => { lib.speak(mom, t, 'cry'); const h = head(mom); window.DOF = .3; mv(t, D, [h.x + 3.2, h.y, h.z + 2.2], [h.x + 2.4, h.y + .1, h.z + 1.6], [h.x, h.y - .2, h.z], 50); },
        (t, D) => { lib.speak(mom, t, 'cry'); window.DOF = .3; const h = head(me); mv(t, D, [h.x - 7.5, h.y - .5, h.z - 5], [h.x - 6.2, h.y - .3, h.z - 4], [h.x, h.y - 1.2, h.z], 58); }); },
    // 12. So I lay down beside his bed. The light went out... and I went back.
    back(t, D) { hide();
      seq(t, D,
        (t, D) => { ROOM(.5); leoInBed(.55, 'sad'); show(me); shadowify(me, true); const u = clamp01(t / D);
          place(me, 8.2, 394.5, -PI / 2, .05); me.root.rotation.x = -PI / 2 * ease(clamp01((u - .15) / .8)); me.root.scale.set(1, lerp(1, 1.4, u), lerp(1, .03, ease(clamp01((u - .3) / .6))));
          window.DOF = .2; mv(t, D, [13.6, 7, 401.5], [13.2, 6.5, 402.5], [6.5, 2, 394.5], 62); },
        (t, D) => { ROOM(lerp(.5, .2, clamp01(t / D * 3))); if (t > D * .3) { E.pts[2].intensity = 0; nightLamp.material.color.set(0x3a3438); } leoInBed(.55, 'sad');
          window.DOF = .3; mv(t, D, [5.5, 5.6, 392.5], [6.2, 5, 391.5], [8.2, 4.2, 389.7], 52); },
        (t, D) => { ROOM(.25); E.pts[2].intensity = 0; nightLamp.material.color.set(0x3a3438); const u = clamp01(t / D); leoInBed(lerp(.55, 1, ease(u)), u > .6 ? 'neutral' : 'sad');
          show(me); shadowify(me, true); me._eyes.visible = false; place(me, lerp(8.2, 5.5, ease(u)), 394.5, -PI / 2, .05); me.root.rotation.x = -PI / 2; me.root.scale.set(1, 1.4, .03);
          window.DOF = 0; mv(t, D, [6, 12.8, 399], [5.5, 12, 397.5], [4.5, 1, 393], 62); }); },
    // 13 (loop). Leo woke up fine. He doesn't remember me. But every year at sunset, I stand up again... because in this world...
    last(t, D) { ROOM(1, false); E.room.userData.winGlow.material.color.set(0xffc27a); nightLamp.material.color.set(0x5a5048);
      show(leo); E.bedPose(leo, 1); alpha(leo, 1); leo.face('grin'); lib.life(leo, t, .6); RA(leo).rotation.set(-1.3, 0, 0); leo.root.updateMatrixWorld(true); duck.visible = true; lib.palm(leo, duck, 'R'); duck.rotation.y = 0;
      show(mom); place(mom, .2, 393.2, PI / 2, 0); mom.face('laugh'); lib.life(mom, t, 1); lib.aimArm(mom, 'L', V(3.6, 4.2, 393.8), .9); lib.aimArm(mom, 'R', V(3.6, 4.2, 392.8), .9);
      show(me); shadowify(me, true); place(me, 11.4, 387.7, 0, 0); me.root.scale.set(1.1, 1.15, .03);
      seq(t, D,
        (t, D) => { me._eyes.visible = false; window.DOF = .3; mv(t, D, [6.5, 5, 401], [5.5, 4.8, 399], [4, 3.8, 392], 58); },
        (t, D) => { me._eyes.visible = false; lib.emote(leo, 'heart', t); window.DOF = .3; const d = duck.getWorldPosition(V(0, 0, 0)); mv(t, D, [d.x + 2.2, d.y + 1.2, d.z + 2.8], [d.x + 1.5, d.y + .8, d.z + 1.9], [d.x, d.y + .4, d.z], 50); },
        (t, D) => { me._eyes.visible = false; window.DOF = .2; mv(t, D, [10, 5, 398], [10.5, 5.2, 396], [10.5, 4.6, 387.7], 56); },
        (t, D) => { const u = clamp01(t / D); me._eyes.visible = u > .2; HD(me).rotation.y = .35 * ease(clamp01((u - .35) / .3)); LA(me).rotation.z = 2.4 * ease(clamp01((u - .55) / .3));
          window.DOF = .3; mv(t, D, [11.6, 6.2, 394], [11.5, 6, 391.5], [11.4, 5.4, 387.7], 52); }); },
  };
}
