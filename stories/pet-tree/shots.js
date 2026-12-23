// Story: in this world the Pet Tree drops a pet for every kid on their 10th birthday. Ivy's purple egg hatches into a cute
// little thing that eats everything and grows bigger than her house... twist: the tree gives kids to pets — it walks her on a leash.
// Sets: a new sunny meadow at x≈1000 (giant Pet Tree with glowing pods + Ivy's cottage) and the engine bedroom at night.
export const cast = { ivy: 'ivy', mom: 'mom', pip: 'pip', theo: 'theo' };
let meadow, mon, eyeM, props = [], egg, shells, bowl, bunny, dragon, collarI, collarM, leash, eyeLight;
const TX = 1000, TZ = -42;          // Pet Tree trunk
const HX = 1060, HZ = 0;            // cottage centre (front wall at z = +6)

export async function setup(E) {
  const { THREE, scene, std, box, tex, hash, C } = E;
  const V = a => new THREE.Vector3(...a);
  const limb = (g, a, b, r1, r2, mat) => { const A = V(a), B = V(b), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, d.length(), 10), mat);
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m);
    const j = new THREE.Mesh(new THREE.SphereGeometry(r2 * 1.05, 10, 8), mat); j.position.copy(B); g.add(j); return m; };
  const ball = (g, p, r, mat, s = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), mat); m.position.set(...p); m.scale.set(...s); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const coneAt = (g, base, tip, r, mat, seg = 7) => { const A = V(base), B = V(tip), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.ConeGeometry(r, d.length(), seg), mat);
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); return m; };

  // ---------------- meadow set ----------------
  meadow = new THREE.Group(); scene.add(meadow);
  const g0 = new THREE.Mesh(new THREE.CircleGeometry(420, 64), new THREE.MeshStandardMaterial({ map: tex('/assets/tex/grass_col.jpg', 90), color: 0xa8dc84, roughness: .95 }));
  g0.rotation.x = -Math.PI / 2; g0.position.set(TX, 0, 0); g0.receiveShadow = true; meadow.add(g0);
  // dirt path cottage -> tree
  const dirt = std(0xc9a26b, { roughness: 1 });
  for (let i = 0; i < 14; i++) { const k = i / 13, x = TX + 3 + k * 52, z = TZ + 16 + k * 28 + Math.sin(k * 5) * 3; const p = new THREE.Mesh(new THREE.CircleGeometry(3.2, 20), dirt);
    p.rotation.x = -Math.PI / 2; p.position.set(x, .03 + i * .001, z); p.receiveShadow = true; meadow.add(p); }
  // flowers
  const fcols = [0xff5fa0, 0xffd23f, 0xffffff, 0x8f7bff, 0xff8a3d];
  for (let i = 0; i < 260; i++) { const a = hash(i) * 6.283, r = 6 + hash(i + 300) * 90, x = TX + 20 + Math.cos(a) * r, z = -10 + Math.sin(a) * r;
    if (Math.abs(x - HX) < 11 && Math.abs(z - HZ) < 9) continue;
    const f = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), std(fcols[i % 5], { roughness: .6 })); f.position.set(x, .3, z); meadow.add(f); }
  // distant hills + round trees
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3, r = 230 + hash(i) * 60; const h = new THREE.Mesh(new THREE.SphereGeometry(70 + hash(i + 2) * 40, 24, 12), std(i % 2 ? 0x7cc46a : 0x92d27a, { roughness: 1 }));
    h.scale.y = .35; h.position.set(TX + Math.cos(a) * r, -8, Math.sin(a) * r); meadow.add(h); }
  for (let i = 0; i < 16; i++) { const a = hash(i + 50) * 6.283, r = 70 + hash(i + 60) * 60, x = TX + 20 + Math.cos(a) * r, z = -10 + Math.sin(a) * r;
    const tg = new THREE.Group(); tg.position.set(x, 0, z); meadow.add(tg); box(1.2, 6, 1.2, std(0x6b4a2b), 0, 3, 0, tg); ball(tg, [0, 8.5, 0], 4, std(0x4d9a42, { roughness: .9 })); }

  // the Pet Tree: twisted trunk, huge pastel canopy, glowing pods hanging on vines
  const bark = std(0x6e4b35, { roughness: .95 }), leafA = std(0x67c46a, { roughness: .85 }), leafB = std(0xff9fd0, { roughness: .8 });
  const tree = new THREE.Group(); tree.position.set(TX, 0, TZ); meadow.add(tree);
  limb(tree, [0, 0, 0], [0, 10, 0], 4.2, 3.1, bark); limb(tree, [0, 10, 0], [1, 19, -1], 3.1, 2.4, bark);
  for (let i = 0; i < 5; i++) limb(tree, [0, 1.2, 0], [Math.cos(i * 1.3) * 6.5, -.3, Math.sin(i * 1.3) * 6.5], 1.4, .6, bark);   // roots
  const branches = [[14, 21, 12], [-13, 22, 10], [4, 23, 18], [12, 24, -8], [-12, 23, -10], [-4, 22, 17]];
  for (const b of branches) limb(tree, [0, 17, 0], b, 1.6, .8, bark);
  for (let i = 0; i < 26; i++) { const a = hash(i + 7) * 6.283, r = hash(i + 9) * 15, p = [Math.cos(a) * r, 26 + hash(i + 11) * 9 - r * .25, Math.sin(a) * r * 1.05 + 2];
    ball(tree, p, 6 + hash(i + 13) * 3, i % 4 === 0 ? leafB : leafA, [1, .78, 1]); }
  const podCols = [0xb060ff, 0xff5fb0, 0x40e0d0, 0xffc43a, 0x7f8bff];
  const vine = std(0x2f6b2c);
  for (let i = 0; i < 30; i++) { const a = i * 2.39996, r = 7 + (i % 6) * 2.1, x = Math.cos(a) * r, z = Math.sin(a) * r + 6, y = 12.5 + hash(i + 20) * 5;
    if (Math.hypot(x, z) < 5.5) continue;
    const c = podCols[i % 5]; limb(tree, [x, 21.5, z], [x, y + 1.2, z], .08, .08, vine);
    const pod = ball(tree, [x, y, z], .95, std(c, { emissive: c, emissiveIntensity: .75, roughness: .35 }), [1, 1.35, 1]);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0x1a0a20 })); e.position.set(x + s * .3, y + .25, z + .9); tree.add(e); } }

  // cottage (Ivy's house)
  const cot = new THREE.Group(); cot.position.set(HX, 0, HZ); meadow.add(cot);
  box(16, 9, 12, std(0xf6e7c8), 0, 4.5, 0, cot); box(16.4, .6, 12.4, std(0xffffff), 0, .3, 0, cot);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(16, 12) / 2 + .8, 5.5, 4), std(0x3d6fb6, { roughness: .8 })); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 12 / 16); roof.position.y = 11.75; roof.castShadow = true; cot.add(roof);
  box(2.6, 4.6, .3, std(0xd0453a), -2.6 + 1.3, 2.9, 6.05, cot); box(.3, .3, .3, std(0xd8b04a, { metalness: .6 }), -.3, 2.9, 6.3, cot);
  for (const [wx, wy] of [[3.5, 3.8], [-5.6, 3.8], [3.5, 7], [-3.5, 7]]) { const wm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2), std(0x9cc8e8, { roughness: .2 })); wm.position.set(wx, wy, 6.06); cot.add(wm);
    box(3.1, .3, .3, std(0xffffff), wx, wy - 1.2, 6.15, cot); box(.18, 2.2, .1, std(0xffffff), wx, wy, 6.1, cot); for (const s of [-1, 1]) box(.5, 2.4, .12, std(0x3d6fb6), wx + s * 1.6, wy, 6.1, cot); }
  box(4.4, .4, 4, std(0xb8b0a0), -1.3, .2, 8, cot);
  // picket fence in front of the yard
  const white = std(0xffffff);
  for (let x = -18; x <= 18; x += 1.2) { if (Math.abs(x + 1.3) < 2.2) continue; box(.35, 2.2, .2, white, x, 1.1, 18, cot); }
  for (const xs of [[-18, -3.5], [.9, 18]]) for (const y of [.6, 1.6]) box(xs[1] - xs[0], .2, .12, white, (xs[0] + xs[1]) / 2, y, 17.9, cot);

  // ---------------- props ----------------
  const purple = 0xb060ff;
  egg = new THREE.Mesh(new THREE.SphereGeometry(.55, 28, 18), std(purple, { emissive: purple, emissiveIntensity: .7, roughness: .3 })); egg.scale.set(1, 1.3, 1); egg.castShadow = true; scene.add(egg); props.push(egg);
  shells = new THREE.Group(); scene.add(shells); props.push(shells);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.SphereGeometry(.85, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(purple, { emissive: purple, emissiveIntensity: .5, side: THREE.DoubleSide }));
    h.rotation.set(Math.PI - .5, 0, s * .9); h.position.set(s * 2.5, .55, 0); h.scale.set(1, 1.2, 1); shells.add(h); }
  bowl = new THREE.Group(); scene.add(bowl); props.push(bowl);
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(.8, .55, .45, 20), std(0xff6f61)); b.position.y = .23; b.castShadow = true; bowl.add(b); const fd = new THREE.Mesh(new THREE.CylinderGeometry(.68, .68, .1, 20), std(0x9a6a3a)); fd.position.y = .43; bowl.add(fd); bowl.food = fd; }
  // glowing bunny
  bunny = new THREE.Group(); scene.add(bunny); props.push(bunny);
  { const fur = std(0xf4f8ff, { emissive: 0x6fd8ff, emissiveIntensity: .55 }), pink = std(0xff8fc8, { emissive: 0xff5fa0, emissiveIntensity: .6 });
    ball(bunny, [0, .65, 0], .65, fur, [1, .85, 1.25]); ball(bunny, [0, 1.25, .65], .45, fur); ball(bunny, [0, .75, -.8], .22, fur);
    for (const s of [-1, 1]) { const e = box(.18, .9, .12, fur, s * .2, 1.95, .55, bunny); e.rotation.z = s * -.15; box(.09, .65, .05, pink, s * .2, 1.95, .62, bunny).rotation.z = s * -.15;
      ball(bunny, [s * .19, 1.33, 1.02], .07, std(0x111111)); } ball(bunny, [0, 1.17, 1.1], .07, pink); }
  // tiny dragon
  dragon = new THREE.Group(); scene.add(dragon); props.push(dragon);
  { const sc = std(0x3fbf5f, { roughness: .5 }), bel = std(0xf6e08a), hornM = std(0xfff4dc), wingM = std(0x2a8f7a, { side: THREE.DoubleSide });
    ball(dragon, [0, 0, 0], .6, sc, [.85, .8, 1.3]); ball(dragon, [0, -.15, .2], .45, bel, [.8, .6, 1.1]); limb(dragon, [0, .2, .6], [0, .75, 1.0], .3, .25, sc); ball(dragon, [0, .9, 1.25], .38, sc, [.9, .85, 1.2]);
    for (const s of [-1, 1]) { coneAt(dragon, [s * .18, 1.15, 1.1], [s * .3, 1.6, .85], .09, hornM); ball(dragon, [s * .2, 1.0, 1.55], .08, new THREE.MeshBasicMaterial({ color: 0xffd000 })); }
    coneAt(dragon, [0, 0, -.6], [0, .2, -1.9], .25, sc);
    dragon.wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .35, .35, 0); dragon.add(w); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.5, .5); sh.lineTo(1.3, -.2); sh.lineTo(.9, -.05); sh.lineTo(.6, -.4); sh.lineTo(0, -.3);
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), wingM); m.rotation.x = -Math.PI / 2; if (s < 0) m.scale.x = -1; w.add(m); return w; }); }
  // collars + leash
  const collarMat = std(0xe0303a, { roughness: .45 }), tagM = std(0xffd23f, { metalness: .7, roughness: .3 });
  collarI = new THREE.Group(); C.ivy.J.Torso.add(collarI); collarI.position.set(0, 1.08, 0);
  { const t = new THREE.Mesh(new THREE.TorusGeometry(.78, .14, 8, 28), collarMat); t.rotation.x = Math.PI / 2; collarI.add(t); const tg = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .06, 14), tagM); tg.rotation.x = Math.PI / 2; tg.position.set(0, -.25, .85); collarI.add(tg); }
  collarI.visible = false;
  collarM = new THREE.Group(); scene.add(collarM); props.push(collarM);
  { const t = new THREE.Mesh(new THREE.TorusGeometry(.78, .14, 8, 28), collarMat); collarM.add(t); const tg = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .06, 14), tagM); tg.rotation.x = Math.PI / 2; tg.position.set(0, -.95, .05); collarM.add(tg); }
  leash = new THREE.Mesh(new THREE.BufferGeometry(), std(0xb0262e, { roughness: .5 })); leash.castShadow = true; scene.add(leash); props.push(leash);
  eyeLight = new THREE.PointLight(0x7dffc0, 0, 18, 1.6); scene.add(eyeLight);

  // ---------------- the Pet (it grows: scale .08 baby -> 1.0 = 16 units tall) ----------------
  mon = new THREE.Group(); scene.add(mon); props.push(mon);
  const skin = std(0x9a6ad0, { roughness: .55 }), spotM = std(0x5e3a96, { roughness: .6 }), belly = std(0xdcc2f4, { roughness: .6 });
  const clawM = std(0x1d1626, { roughness: .25, metalness: .3 }), toothM = std(0xfffaf0, { roughness: .25 }), gum = std(0x6a0c2a, { roughness: .5 }), mouthIn = std(0x1a0310, { roughness: .9 });
  const glow = std(0x400a2a, { emissive: 0xff4fa8, emissiveIntensity: 2.2 });
  eyeM = new THREE.MeshBasicMaterial({ toneMapped: false }); eyeM.color.setRGB(1.4, 4, 2.4);
  // six spider legs, pivot at the hip
  mon.legs = [];
  for (const s of [-1, 1]) for (const z0 of [1.8, 0, -1.8]) { const p = new THREE.Group(); p.position.set(s * 2.3, 7.6, z0); mon.add(p);
    const k = [s * 3.4, 2.6, z0 * .7], f = [s * 4.8, -7.4, z0 * 1.2];
    limb(p, [0, 0, 0], k, .55, .42, skin); limb(p, k, [f[0], f[1] + .5, f[2]], .42, .24, skin);
    for (let i = -1; i <= 1; i++) coneAt(p, [f[0], f[1] + .55, f[2] + i * .25], [f[0] + s * .7, f[1] - .1, f[2] + i * .55], .16, clawM);
    p.side = s; p.ph = (z0 === 0 ? 0 : Math.PI) + (s > 0 ? Math.PI : 0); mon.legs.push(p); }
  const bodyG = new THREE.Group(); bodyG.position.set(0, 8, 0); mon.add(bodyG); mon.bodyG = bodyG;
  ball(bodyG, [0, 0, 0], 3.3, skin, [1.05, .85, 1.25]); ball(bodyG, [0, -.9, .7], 2.6, belly, [1, .6, 1.2]);
  for (let i = 0; i < 12; i++) { const a = hash(i + 40) * 6.283, b = .2 + hash(i + 41) * 1.1; const p = [Math.cos(a) * Math.cos(b) * 3.35, Math.sin(b) * 2.75, Math.sin(a) * Math.cos(b) * 4.05];
    const m = ball(bodyG, p, .45 + hash(i) * .3, spotM, [1, .35, 1]); m.lookAt(m.position.clone().multiplyScalar(2).add(bodyG.position)); }
  for (let i = 0; i < 8; i++) { const a = -.4 + i / 7 * 2.4; coneAt(bodyG, [0, Math.sin(a + .5) * 2.6, -Math.cos(a + .5) * 3.2 + 1], [0, Math.sin(a + .5) * 4.2, -Math.cos(a + .5) * 4.8 + 1], .32, glow, 6); }
  // tail
  for (let i = 0; i < 7; i++) { const k = i / 6; ball(bodyG, [0, .5 + k * 3.5 + Math.sin(k * 3) * .5, -4 - k * 2.6], .75 - k * .4, skin); }
  ball(bodyG, [0, 4.3, -6.7], .55, glow);
  // head with a huge mouth
  const head = new THREE.Group(); head.position.set(0, .7, 3.6); bodyG.add(head); mon.head = head;
  ball(head, [0, .4, .3], 2.2, skin, [1.15, .82, 1]);
  ball(head, [0, -.35, 1.3], 1.75, mouthIn, [1.1, .45, .85]);
  ball(head, [0, -.05, 1.25], 1.85, gum, [1.12, .22, .9]);
  const toothRow = (par, n, rad, y, cz, Lb, up, spread) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * spread, L = Lb * (.7 + .6 * hash(i * 3 + rad * 10));
    const m = new THREE.Mesh(new THREE.ConeGeometry(.15, L, 6), toothM); m.position.set(Math.sin(a) * rad * 1.1, y + (up ? L / 2 : -L / 2), cz + Math.cos(a) * rad * .8); if (!up) m.rotation.x = Math.PI; m.castShadow = true; par.add(m); } };
  toothRow(head, 17, 1.75, -.15, 1.2, .75, false, 2.8); toothRow(head, 13, 1.4, -.1, 1.15, .5, false, 2.4);
  const jaw = new THREE.Group(); jaw.position.set(0, -.2, -.6); head.add(jaw); mon.jaw = jaw;
  ball(jaw, [0, -.55, 1.7], 1.85, skin, [1.12, .4, 1.0]); ball(jaw, [0, -.75, 1.8], 1.6, belly, [1.05, .3, .95]);
  toothRow(jaw, 17, 1.7, -.3, 1.85, .7, true, 2.7);
  // three eyes on stalks + two antennae
  for (const [x, z, r, L] of [[-1.15, .9, .5, 2.2], [1.15, .9, .5, 2.2], [0, .3, .62, 2.9]]) { const b = [x * .7, 1.7, z * .6], e = [x * 1.2, 1.7 + L, z + .6];
    limb(head, b, e, .32, .22, skin); ball(head, e, r * 1.25, std(0x1a0d22), [1, 1, .8]); ball(head, [e[0], e[1], e[2] + .22], r, eyeM, [1, 1, .8]);
    ball(head, [e[0], e[1], e[2] + .22 + r * .75], r * .38, new THREE.MeshBasicMaterial({ color: 0x050208 }), [1, 1.6, .4]); }
  for (const s of [-1, 1]) { limb(head, [s * 1.6, 1.2, -.6], [s * 3.4, 3.8, -1.6], .18, .1, skin); ball(head, [s * 3.4, 3.8, -1.6], .32, glow); }
}

export function shots(E) {
  const { THREE, sky, DAY, setSun, scene, renderer, bloom, street, room, hall, fdoor, outside, interiorLight, pts, hemi, sun, skyMat, stars, moon,
    show, place, walk, idle, bedPose, HD, RA, LA, LL, RL, cam, v3, ease, lerp, C } = E;
  const { ivy, mom, pip, theo } = C;
  function MEADOW(at = [TX, 0, -20], span = 45, warm = 0) {
    DAY(); sky.position.set(TX, 0, 0); street.visible = room.visible = hall.visible = fdoor.visible = outside.visible = false; meadow.visible = true;
    props.forEach(p => p.visible = false); collarI.visible = false; eyeLight.intensity = 0;
    setSun(warm ? 0xffc890 : 0xfff2dc, warm ? 2.4 : 2.7, at, warm ? [-55, 38, 30] : [35, 70, 40], span); renderer.toneMappingExposure = 1.0; bloom.strength = .45;
    if (warm) { skyMat.uniforms.top.value.set(0x6f9ee0); skyMat.uniforms.bot.value.set(0xffd2a0); hemi.color.set(0xffe2c8); }
  }
  const cut = (t, D, ...fs) => { const n = fs.length, i = Math.min(n - 1, Math.floor(t / D * n)); fs[i]((t / D * n) - i); };
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // the Pet: x, z, yaw, scale and pose
  function M(x, z, yaw, { s = 1, pitch = 0, look = 0, jaw = .25, hy = 0, hz = 0, step = null, y = 0, bob = 0 } = {}) {
    mon.visible = true; mon.scale.setScalar(s); mon.position.set(x, y, z); mon.rotation.set(0, yaw, 0);
    mon.bodyG.rotation.set(pitch, 0, 0); mon.bodyG.position.y = 8 + bob; mon.head.rotation.set(look, hy, hz); mon.jaw.rotation.x = jaw;
    mon.legs.forEach(l => { l.rotation.set(0, 0, 0); if (step !== null) { l.rotation.x = Math.sin(step + l.ph) * .28; l.rotation.z = Math.max(0, Math.sin(step + l.ph + 1.57)) * .12 * l.side; } });
    if (step !== null) mon.bodyG.position.y = 8 + bob + Math.abs(Math.sin(step)) * .25;
    mon.updateMatrixWorld(true);
  }
  const HL = (x, y, z) => { mon.updateMatrixWorld(true); const v = new THREE.Vector3(x, y, z); mon.head.localToWorld(v); return [v.x, v.y, v.z]; };   // point in head space (z = out of the face)
  const MOUTH = () => HL(0, -.4, 2.7);
  const tw = (x, y, z, c) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(x, y, z); c.root.localToWorld(v); return [v.x, v.y, v.z]; };
  function LEASH(sag = 1.5) {   // red leash from Ivy's collar to the Pet's teeth
    ivy.root.updateMatrixWorld(true); const a = new THREE.Vector3(); collarI.localToWorld(a.set(0, 0, .85)); const b = new THREE.Vector3(...MOUTH());
    const mid = a.clone().add(b).multiplyScalar(.5); mid.y -= sag;
    leash.geometry.dispose(); leash.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 30, .09, 6); leash.visible = true;
  }
  // Ivy walking on the leash toward the tree, Pet behind her
  function walkTo(t, q, k0 = 0) {
    MEADOW(); const k = k0 + q * .12; const ix = lerp(TX + 6, TX + 2, k), iz = lerp(-4, -20, k);
    show(ivy); collarI.visible = true; const yI = yawTo(TX + 6, -4, TX + 2, -20); place(ivy, ix, iz, yI); walk(ivy, t * 5, .6); ivy.face('sad'); HD(ivy).rotation.y = -.35;
    const mx = ix + Math.sin(yI + Math.PI) * 9.5, mz = iz + Math.cos(yI + Math.PI) * 9.5; M(mx, mz, yI, { pitch: .18, look: .25, jaw: .32, step: t * 3.5 });
    LEASH(1.8); return [ix, iz, mx, mz, yI];
  }
  const eggHands = () => tw(0, 3.75, 2.0, ivy);
  const armsOut = c => { LA(c).rotation.x = RA(c).rotation.x = -1.25; };

  return {
    hook(t, D) { const [ix, iz] = walkTo(t, t / D, .45); cam(v3([TX + 2, 2.6, -31], [TX + 2.5, 2.9, -29.5], ease(t / D)), [ix + 1, 7.5, iz + 6]); },
    pets(t, D) { MEADOW(); show(pip, theo); const PX = TX - 3, PZ = -24, QX = TX + 3, QZ = -25;
      place(pip, PX, PZ, .35); pip.face('happy'); HD(pip).rotation.x = .35; idle(pip, t);
      bunny.visible = true; bunny.position.set(PX + 1.6, Math.abs(Math.sin(t * 5)) * .6, PZ + 2.6); bunny.rotation.y = -.6;
      place(theo, QX, QZ, -.3); theo.face('grin'); idle(theo, t); RA(theo).rotation.x = -.5;
      dragon.visible = true; dragon.position.set(QX - 1.6, 5.6 + Math.sin(t * 3) * .3, QZ + 2.6); dragon.rotation.y = -.9; dragon.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.sin(t * 14) * .6);
      cam(v3([TX + 1, 4.6, -8], [TX + .8, 4.4, -10.5], ease(t / D)), [TX + .5, 4.4, -24]); },
    walkup(t, D) { MEADOW([TX + 20, 0, -18]); show(ivy, mom); const k = t / D; const ix = lerp(TX + 26, TX + 21, k), iz = lerp(-4, -11.5, k), y = yawTo(TX + 26, -4, TX + 18, -16);
      place(ivy, ix, iz, y); walk(ivy, t * 6, .6); ivy.face('happy'); place(mom, ix + 2.8, iz + 1.4, y); walk(mom, t * 6 + 1, .5); mom.face('happy');
      cam(v3([TX + 13, 4.4, -19], [TX + 13.5, 4.4, -20], ease(k)), [ix + 1, 4.8, iz]); },
    egg(t, D) { MEADOW(); show(ivy); const IX = TX + 3.5, IZ = -20; place(ivy, IX, IZ, .15); armsOut(ivy); ivy.face(t / D < .5 ? 'shock' : 'happy'); HD(ivy).rotation.x = lerp(-.35, .25, ease(t / D * 1.6));
      const h = eggHands(), k = Math.min(1, t / (D * .55)); egg.visible = true; egg.position.set(h[0], lerp(17, h[1], k * k), h[2]); egg.rotation.z = (1 - k) * t * 3;
      cam(v3([IX + 3, 5.2, IZ + 13], [IX + 2.4, 5.6, IZ + 10.5], ease(t / D)), [IX + .3, lerp(8, 4.2, ease(t / D)), IZ]); },
    hatch(t, D) { MEADOW(); show(ivy); const IX = TX + 3.5, IZ = -20; place(ivy, IX, IZ, .15); ivy.face('happy'); HD(ivy).rotation.x = .45; LA(ivy).rotation.x = RA(ivy).rotation.x = -.5;
      const sx = IX + .8, sz = IZ + 3.4; shells.visible = true; shells.position.set(sx, 0, sz); shells.rotation.y = .3; shells.scale.setScalar(.5);
      const k = ease(Math.min(1, t / (D * .4))); M(sx, sz, Math.PI - .3, { s: .085, look: -.3, jaw: .05 + .12 * Math.abs(Math.sin(t * 3)), y: lerp(-.4, 0, k), hz: Math.sin(t * 2.5) * .2 });
      cam(v3([sx + 1.2, 3.2, sz + 6.5], [sx + 1, 3, sz + 5.5], ease(t / D)), [sx - .5, 2.1, sz - 1.6]); },
    mom(t, D) { MEADOW(); show(ivy, mom); const IX = TX + 3.5, IZ = -20; place(ivy, IX, IZ, .9); armsOut(ivy); ivy.face('happy'); HD(ivy).rotation.x = .3;
      const h = eggHands(); M(h[0], h[2], .9 + Math.PI / 2, { s: .085, y: h[1] - .4, look: -.2, jaw: .1 });
      place(mom, IX + 4.2, IZ + 1.2, yawTo(IX + 4.2, IZ + 1.2, IX, IZ) + .8); mom.face(t / D < .28 ? 'happy' : 'talk'); idle(mom, t); HD(mom).rotation.x = .15;
      cut(t, D, q => cam(v3([IX + 2.5, 4.4, IZ + 12], [IX + 2.3, 4.5, IZ + 10.5], q), [IX + 2.2, 4, IZ]),
        q => cam(v3([IX - .6, 5.2, IZ + 7.5], [IX - .3, 5.2, IZ + 6.8], q), [IX + 3.6, 4.5, IZ + 1.4])); },
    cute(t, D) { MEADOW(); show(ivy); const IX = TX + 3.5, IZ = -20; place(ivy, IX, IZ, .15); ivy.face('happy'); HD(ivy).rotation.x = .45;
      const sx = IX + .8, sz = IZ + 3.4; shells.visible = true; shells.position.set(sx, 0, sz); shells.rotation.y = .3; shells.scale.setScalar(.5);
      M(sx, sz, Math.PI - .3, { s: .085, look: -.25, jaw: .18 + .05 * Math.sin(t * 4), hz: Math.sin(t * 2) * .15 });
      cam(v3([sx - .9, 1.1, sz - 2.3], [sx - .7, 1.0, sz - 1.9], ease(t / D)), [sx, .75, sz]); },
    runaway(t, D) { MEADOW([HX, 0, 10], 35, 1); const k = t / D; M(HX + 1.5, 11, -Math.PI / 2 + .3, { s: .66, pitch: .1, look: .2, jaw: .4 + .1 * Math.sin(t * 3) });
      bunny.visible = true; bunny.position.set(lerp(HX - 5, HX - 15, k), Math.abs(Math.sin(t * 7)) * .9, lerp(13, 21, k)); bunny.rotation.y = -1.1;
      dragon.visible = true; dragon.position.set(lerp(HX - 4, HX - 14, k), lerp(5, 11, k), lerp(12, 17, k)); dragon.rotation.y = -1.2; dragon.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.sin(t * 18) * .7);
      cam(v3([HX - 8, 5, 38], [HX - 8, 5.2, 35], ease(k)), [HX - 5, 6, 12]); },
    feed(t, D) { MEADOW([HX, 0, 10], 30); show(ivy); const IX = HX - 6, IZ = 12, PX = HX - .4; place(ivy, IX, IZ, Math.PI / 2); ivy.face(t / D < .55 ? 'happy' : 'shock'); RA(ivy).rotation.x = -.4;
      const k = t / D; bowl.visible = k < .62; bowl.position.set(IX + 2.6, 0, IZ); bowl.food.visible = k < .3;
      M(PX, IZ, -Math.PI / 2, { s: .2, pitch: .25, look: .55, jaw: .15 + .5 * Math.abs(Math.sin(t * 7)) });
      cam(v3([IX + 2.4, 8, IZ + 18], [IX + 2.4, 7.6, IZ + 16.5], ease(k)), [IX + 2.4, 2.2, IZ]); },
    grow(t, D) { cut(t, D,
      q => { MEADOW([HX, 0, 10], 30); show(ivy); const IX = HX - 6, IZ = 12; place(ivy, IX, IZ, Math.PI / 2); ivy.face('worried'); HD(ivy).rotation.x = -.1;
        M(HX + .6, IZ, -Math.PI / 2, { s: .31, look: .1, jaw: .3 }); cam(v3([IX + 3.3, 7.5, IZ + 16], [IX + 3.3, 7.2, IZ + 14.5], q), [IX + 3.3, 2.8, IZ]); },
      q => { MEADOW([HX, 0, 10], 35, 1); show(ivy, mom); const IX = HX - 9, IZ = 12; place(mom, IX, IZ, Math.PI / 2); mom.face('shock'); HD(mom).rotation.x = -.35; LA(mom).rotation.x = -.4;
        place(ivy, IX - 2.2, IZ + 2.4, Math.PI / 2 + .3); ivy.face('worried'); HD(ivy).rotation.x = -.35;
        M(HX + 1.5, IZ - 1, -Math.PI / 2, { s: .66, pitch: .1, look: .35, jaw: .35 + .1 * Math.sin(t * 2) }); cam(v3([IX + 5, 6, IZ + 30], [IX + 5, 6, IZ + 28], q), [IX + 5, 4.5, IZ]); }); },
    night(t, D) { sky.position.set(0, 0, 0); street.visible = meadow.visible = false; props.forEach(p => p.visible = false); collarI.visible = false; interiorLight(false);
      scene.fog = null; skyMat.uniforms.top.value.set(0x05060a); skyMat.uniforms.bot.value.set(0x05060a); stars.visible = moon.visible = false; sun.intensity = 0; bloom.strength = .7; renderer.toneMappingExposure = 1.1;
      hemi.intensity = .85; pts[0].color.set(0xffc98a); pts[0].intensity = 70; pts[0].distance = 30; pts[0].position.set(-11, 4, 391);
      show(ivy); bedPose(ivy, 0); ivy.face('worried'); HD(ivy).rotation.y = -.5;
      M(-3.2, 394.5, Math.PI / 2, { s: .55, pitch: .25, look: .35, jaw: .2 + .06 * Math.sin(t * 1.5), bob: Math.sin(t * 1.4) * .15 });
      const e = HL(0, 3.5, 1.5); eyeLight.position.set(e[0] + 1, e[1], e[2]); eyeLight.intensity = 40;
      return cam(v3([11, 12.5, 400], [10.4, 12, 399], ease(t / D)), [1.5, 3, 391.5]); },
    eyes(t, D) { this.night(t, D); ivy.face('shock'); eyeLight.intensity = 10; renderer.toneMappingExposure = .9; bloom.strength = .5; cam(v3([2.6, 4.4, 391.5], [2.3, 4.5, 392.2], ease(t / D)), HL(0, 2.8, 1)); },
    morning(t, D) { MEADOW([HX + 8, 0, 6], 40); show(ivy); const IX = HX + 4, IZ = 15; place(ivy, IX, IZ, Math.PI * .8); ivy.face('shock'); HD(ivy).rotation.x = -.5;
      M(HX + 16.5, 4, -.35, { pitch: -.05, look: -.05, jaw: .3 + .05 * Math.sin(t * 2), bob: Math.sin(t * 1.3) * .2 });
      cam(v3([HX + 1, 2.2, 42], [HX + 2, 2.6, 39], ease(t / D)), [HX + 9, 9, 6]); },
    collar(t, D) { MEADOW([HX + 8, 0, 8], 40); show(ivy); const IX = HX + 10.5, IZ = 13.5; place(ivy, IX, IZ, Math.PI * .85); ivy.face(t / D < .5 ? 'worried' : 'shock'); HD(ivy).rotation.x = -.3; LA(ivy).rotation.x = -.35;
      const k = ease(t / D * 1.2); M(HX + 15, 6, -.6, { pitch: lerp(.1, .42, k), look: lerp(.1, .55, k), jaw: .32 });
      const m = MOUTH(); collarM.visible = true; collarM.position.set(m[0], m[1] - .9, m[2]); collarM.rotation.set(0, -.6, Math.sin(t * 3) * .12);
      const dx = m[0] - IX, dz = m[2] - IZ, L = Math.hypot(dx, dz), fx = dx / L, fz = dz / L; ivy.root.rotation.y = Math.atan2(dx, dz); const k2 = ease(t / D);
      cam([IX - fx * lerp(6.5, 5.8, k2) - fz * 2.2, 6.3, IZ - fz * lerp(6.5, 5.8, k2) + fx * 2.2], [m[0], m[1] - 1.2, m[2]]); },
    momporch(t, D) { MEADOW([HX, 0, 8], 35); show(mom); place(mom, HX - 1.3, 8.8, .25, .4); mom.face(t / D < .45 ? 'happy' : 'smug'); RA(mom).rotation.x = -2.7; RA(mom).rotation.z = .25 * Math.sin(t * 6);
      M(HX + 15, 6, -.6, { pitch: .3, look: .4, jaw: .32 }); const m = MOUTH(); collarM.visible = true; collarM.position.set(m[0], m[1] - .9, m[2]); collarM.rotation.set(0, -.6, Math.sin(t * 3) * .12);
      cam(v3([HX + 2.5, 4.8, 22], [HX + 2, 4.8, 20], ease(t / D)), [HX + .5, 4.8, 8]); },
    twist(t, D) { cut(t, D,
      q => { const [ix, iz, , , yI] = walkTo(t, q, .2); cam(v3([TX + 27, 5, -12], [TX + 26, 5, -13], q), [ix + 1, 6.5, iz + 4]); },
      q => { const [ix, iz, , , yI] = walkTo(t, q * .3, .5); ivy.face('cry'); HD(ivy).rotation.y = 0; const f = tw(0, 4.3, 0, ivy);
        cam(v3(tw(1.2, 4.7, 6.2, ivy), tw(1, 4.6, 5.2, ivy), ease(q)), f); }); },
    last(t, D) { const [ix, iz] = walkTo(t, t / D, .33); cam(v3([TX + 4.5, 3.2, -36], [TX + 3.5, 3, -33], ease(t / D)), [ix, 7, iz + 5]); },
  };
}
