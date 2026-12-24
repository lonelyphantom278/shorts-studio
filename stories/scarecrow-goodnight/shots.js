// Story: in this town you must tell your scarecrow goodnight before sunset, or it climbs down and says goodnight to you.
// Tess forgets; Mister Patch (tall sack-headed scarecrow, needle teeth, glowing button eyes, twig claws) comes into her room...
// twist: he stands guard at her window all night; in the morning giant claw prints come out of the corn and stop at her window.
// Sets: a new farm at x≈1000 (cornfield + scarecrow pole, farmhouse with porch, barn, creek) and the engine bedroom at night.
export const cast = { tess: 'tess', dad: 'dad' };
let farm, mon, eyeM, eyeLight, porchLight, pole, ropes, props = [], pathCorn, fallen, prints, straw, frog, talon, doorL, blanketT, voidM;
const FX = 1000, PX = 1000, PZ = -28;          // scarecrow pole
const HX = 1024, HZ = 14;                       // farmhouse centre (front wall z = 8, faces the corn)
const WX = HX + 5.5;                            // Tess's window x (front wall)
const CZ = 60;                                  // creek centre line (south)

export async function setup(E) {
  const { THREE, scene, std, basic, box, tex, hash, canvasTex } = E;
  const V = a => new THREE.Vector3(...a);
  const limb = (g, a, b, r1, r2, mat, joint = true) => { const A = V(a), B = V(b), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, d.length(), 10), mat);
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m);
    if (joint) { const j = new THREE.Mesh(new THREE.SphereGeometry(r2 * 1.05, 10, 8), mat); j.position.copy(B); j.castShadow = true; g.add(j); } return m; };
  const ball = (g, p, r, mat, s = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), mat); m.position.set(...p); m.scale.set(...s); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const coneAt = (g, base, tip, r, mat, seg = 7) => { const A = V(base), B = V(tip), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.ConeGeometry(r, d.length(), seg), mat);
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); return m; };

  farm = new THREE.Group(); scene.add(farm);
  // ground
  const g0 = new THREE.Mesh(new THREE.CircleGeometry(520, 64), new THREE.MeshStandardMaterial({ map: tex('/assets/tex/grass_col.jpg', 100), color: 0xb4d27c, roughness: .95 }));
  g0.rotation.x = -Math.PI / 2; g0.position.set(FX, 0, 0); g0.receiveShadow = true; farm.add(g0);
  const dirtM = std(0xb48a5a, { roughness: 1 });
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(260, 6), dirtM); lane.rotation.x = -Math.PI / 2; lane.position.set(FX, .03, -8.5); lane.receiveShadow = true; farm.add(lane);
  const walkM = new THREE.Mesh(new THREE.PlaneGeometry(3, 11), dirtM); walkM.rotation.x = -Math.PI / 2; walkM.position.set(HX - 5, .035, -1); walkM.receiveShadow = true; farm.add(walkM);
  const fieldSoil = new THREE.Mesh(new THREE.PlaneGeometry(150, 95), std(0x7a5a38, { roughness: 1 })); fieldSoil.rotation.x = -Math.PI / 2; fieldSoil.position.set(FX, .02, -63); fieldSoil.receiveShadow = true; farm.add(fieldSoil);
  // distant hills + trees
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + .2, r = 260 + hash(i) * 70; const h = new THREE.Mesh(new THREE.SphereGeometry(80 + hash(i + 2) * 40, 24, 12), std(i % 2 ? 0x8cbf62 : 0xa3c96e, { roughness: 1 }));
    h.scale.y = .3; h.position.set(FX + Math.cos(a) * r, -8, Math.sin(a) * r); farm.add(h); }
  for (let i = 0; i < 22; i++) { const a = hash(i + 50) * 6.283, r = 110 + hash(i + 60) * 80, x = FX + Math.cos(a) * r, z = Math.sin(a) * r;
    const tg = new THREE.Group(); tg.position.set(x, 0, z); farm.add(tg); box(1.4, 7, 1.4, std(0x6b4a2b), 0, 3.5, 0, tg); ball(tg, [0, 10, 0], 5, std(0x4f8f3a, { roughness: .9 })); }

  // ---- cornfield (instanced) ----
  const stalks = [], pathStalks = [];
  for (let z = -17; z > -104; z -= 1.75) for (let x = FX - 75; x < FX + 75; x += 1.4) {
    const jx = x + (hash(x * 3.1 + z) - .5) * .5, jz = z + (hash(z * 2.7 - x) - .5) * .4;
    if (Math.hypot(jx - PX, jz - PZ) < 6.5) continue;
    const h = 6 + hash(jx * .7 + jz * 1.3) * 1.6, s = { x: jx, z: jz, h, r: hash(jx + jz * 9) * 6.283 };
    (Math.abs(jx - WX) < 2.6 && jz > -75 ? pathStalks : stalks).push(s); }
  const stalkG = new THREE.CylinderGeometry(.08, .13, 1, 5); stalkG.translate(0, .5, 0);
  const leafG = new THREE.BoxGeometry(2.2, .04, .38); leafG.translate(1.1, 0, 0);
  const tasselG = new THREE.ConeGeometry(.12, .8, 4); const cobG = new THREE.CylinderGeometry(.2, .16, 1.0, 6);
  const stalkM = std(0x7aa03e, { roughness: .8 }), leafM = std(0x86b34a, { roughness: .75 }), tasM = std(0xe8cf7a, { roughness: .8 }), cobM = std(0xd8c25a, { roughness: .7 });
  const buildCorn = list => { const grp = new THREE.Group(); const n = list.length;
    const iS = new THREE.InstancedMesh(stalkG, stalkM, n), iL = new THREE.InstancedMesh(leafG, leafM, n * 4), iT = new THREE.InstancedMesh(tasselG, tasM, n), iC = new THREE.InstancedMesh(cobG, cobM, n);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    list.forEach((s, i) => { m.compose(V([s.x, 0, s.z]), q.identity(), V([1, s.h, 1])); iS.setMatrixAt(i, m);
      for (let k = 0; k < 4; k++) { e.set(0, s.r + k * 1.7, -.35 - hash(i + k) * .5); q.setFromEuler(e); m.compose(V([s.x, s.h * (.3 + k * .15), s.z]), q, V([.8 + hash(i * 3 + k) * .4, 1, 1])); iL.setMatrixAt(i * 4 + k, m);
        col.setHSL(.24 + hash(i + k * 7) * .05, .45, .38 + hash(i * 5 + k) * .12); iL.setColorAt(i * 4 + k, col); }
      m.compose(V([s.x, s.h + .45, s.z]), q.identity(), V([1, 1, 1])); iT.setMatrixAt(i, m);
      e.set(.35, s.r, 0); q.setFromEuler(e); m.compose(V([s.x + Math.sin(s.r) * .2, s.h * .55, s.z + Math.cos(s.r) * .2]), q, V([1, 1, 1])); iC.setMatrixAt(i, m); });
    [iS, iL, iT, iC].forEach(o => { o.receiveShadow = true; o.castShadow = false; grp.add(o); }); return grp; };
  farm.add(buildCorn(stalks)); pathCorn = buildCorn(pathStalks); farm.add(pathCorn);
  // far corn mass beyond the field
  const far = new THREE.Mesh(new THREE.BoxGeometry(150, 6.5, 60), std(0x7fa845, { roughness: .9 })); far.position.set(FX, 3.25, -135); farm.add(far);
  // trampled corn (morning): stalks lying flat along the path
  fallen = new THREE.Group(); farm.add(fallen); props.push(fallen);
  pathStalks.forEach((s, i) => { if (i % 2) return; const st = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, s.h * .9, 5), std(0x8a9a40)); st.rotation.set(Math.PI / 2 - .1, 0, (hash(i) - .5) * 1.6);
    st.position.set(s.x, .25, s.z); fallen.add(st); const lf = new THREE.Mesh(leafG, std(0x8aa445)); lf.position.set(s.x, .3, s.z); lf.rotation.y = hash(i + 3) * 6; fallen.add(lf); });
  // fence between lane and corn
  const wood = std(0x8a6a48, { roughness: .9 });
  for (let x = FX - 70; x <= FX + 70; x += 4) { if (Math.abs(x - PX) < 3 || Math.abs(x - WX) < 3) continue; box(.35, 2.6, .35, wood, x, 1.3, -13.2, farm); }
  for (const y of [1, 2.1]) { box(66, .22, .15, wood, FX - 37, y, -13.2, farm); box(19, .22, .15, wood, FX + 13.5, y, -13.2, farm); box(36, .22, .15, wood, FX + 51, y, -13.2, farm); }

  // ---- scarecrow pole ----
  pole = new THREE.Group(); pole.position.set(PX, 0, PZ); farm.add(pole);
  const poleM = std(0x6a4c30, { roughness: .95 });
  box(.7, 14, .7, poleM, 0, 7, -1.5, pole); box(13, .55, .55, poleM, 0, 12.85, -.75, pole); box(.9, .9, 1.6, poleM, 0, 12.85, -1.1, pole);
  ropes = new THREE.Group(); pole.add(ropes);
  const ropeM = std(0xcbb27a, { roughness: .9 });
  for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.42, .09, 6, 14), ropeM); t.rotation.y = Math.PI / 2; t.position.set(s * 5.3, 12.85, -.75); ropes.add(t);
    limb(ropes, [s * 5.3, 12.5, -.6], [s * 5.4, 11.2, -.4], .06, .05, ropeM, false); }
  // straw scattered around the pole
  const strawM = std(0xf0d070, { roughness: .8 });
  for (let i = 0; i < 40; i++) { const a = hash(i + 90) * 6.28, r = 1 + hash(i + 91) * 4; const s = box(.08, .03, .9, strawM, Math.cos(a) * r, .05, Math.sin(a) * r, pole, false); s.rotation.y = hash(i) * 6; }

  // ---- farmhouse ----
  const hse = new THREE.Group(); hse.position.set(HX, 0, HZ); farm.add(hse);
  const sidingM = std(0xf2ead8, { roughness: .85 }), trimM = std(0xffffff), roofM = std(0x8c3b2e, { roughness: .8 });
  box(20, 9, 12, sidingM, 0, 4.5, 0, hse); box(20.4, .7, 12.4, std(0x9a948a), 0, .35, 0, hse);
  const roofS = new THREE.Shape(); roofS.moveTo(-7.2, 0); roofS.lineTo(0, 5); roofS.lineTo(7.2, 0);
  const rg = new THREE.ExtrudeGeometry(roofS, { depth: 21.4, bevelEnabled: false }); rg.translate(0, 0, -10.7); const roof = new THREE.Mesh(rg, roofM); roof.rotation.y = Math.PI / 2; roof.position.y = 9; roof.castShadow = true; hse.add(roof);
  box(1.4, 4, 1.4, std(0x9a4a3a), 6, 13, 2, hse);
  // front wall faces -z (local z = -6): door + windows
  voidM = basic(0x120c08);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 5), voidM); door.position.set(-5, 3.3, -6.03); door.rotation.y = Math.PI; hse.add(door);
  doorL = new THREE.Group(); doorL.position.set(-6.4, 0, -6.1); hse.add(doorL); box(2.8, 5, .2, std(0x2f5f8a), 1.4, 3.3, 0, doorL); box(.25, .25, .25, std(0xd8b04a, { metalness: .6 }), 2.5, 3.3, -.2, doorL);
  for (const wx of [5.5, -1, 1 - 2 + 10 - 4.5]) { }
  for (const wx of [WX - HX, 0]) { const wm = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3), std(0x8fb6d0, { roughness: .2, emissive: 0x000000 })); wm.position.set(wx, 4.6, -6.04); wm.rotation.y = Math.PI; hse.add(wm);
    if (wx === WX - HX) hse.userData.win = wm;
    box(3.4, .3, .35, trimM, wx, 2.95, -6.15, hse); box(3.4, .25, .2, trimM, wx, 6.2, -6.1, hse); box(.18, 3, .12, trimM, wx, 4.6, -6.08, hse);
    for (const s of [-1, 1]) box(.6, 3.2, .15, std(0x2f5f8a), wx + s * 1.85, 4.6, -6.12, hse); }
  // porch
  box(12, .8, 4.2, std(0xa88a66), -4.5, .4, -8.1, hse); box(12.6, .25, 4.8, roofM, -4.5, 6.8, -8.2, hse);
  for (const px of [-10.2, -6.7, -3.3, 1.2]) box(.35, 6, .35, trimM, px, 3.8, -10, hse);
  box(3, .4, 1.1, std(0xa88a66), -5, .2, -10.7, hse);
  for (const px of [-10.2, -8.45]) { } box(3.5, .2, .15, trimM, -8.45, 1.9, -10, hse); box(4.5, .2, .15, trimM, -1.05, 1.9, -10, hse);
  const lampBox = box(.5, .7, .5, basic(0xffe2a0), -7.2, 5.4, -6.4, hse, false); hse.userData.lamp = lampBox;
  // straw on the steps / porch (night)
  straw = new THREE.Group(); scene.add(straw); props.push(straw);
  for (let i = 0; i < 55; i++) { const x = HX - 5 + (hash(i + 7) - .5) * 3, z = HZ - 11.2 + hash(i + 8) * 5.5, y = z < HZ - 10.15 ? .43 : .83;
    const s = box(.09, .04, .8 + hash(i) * .6, strawM, x, y, z, straw, false); s.rotation.y = hash(i + 2) * 6; }
  for (let i = 0; i < 18; i++) { const s = box(.09, .04, 1, strawM, HX - 5 + (hash(i + 30) - .5) * 4, .05, HZ - 13 - hash(i + 31) * 9, straw, false); s.rotation.y = hash(i + 4) * 6; }
  porchLight = new THREE.PointLight(0xffc880, 0, 26, 1.5); porchLight.position.set(HX - 7.2, 5.2, HZ - 7.4); scene.add(porchLight);

  // barn + silo
  const barn = new THREE.Group(); barn.position.set(FX - 36, 0, 18); farm.add(barn);
  box(16, 9, 14, std(0xb3342b, { roughness: .85 }), 0, 4.5, 0, barn);
  const bS = new THREE.Shape(); bS.moveTo(-8.4, 0); bS.lineTo(-6, 3.2); bS.lineTo(0, 5.4); bS.lineTo(6, 3.2); bS.lineTo(8.4, 0);
  const bg = new THREE.ExtrudeGeometry(bS, { depth: 15, bevelEnabled: false }); bg.translate(0, 0, -7.5); const br = new THREE.Mesh(bg, std(0x5a4a44)); br.position.y = 9; br.castShadow = true; barn.add(br);
  box(6, 7, .2, std(0x8a2a22), 0, 3.5, -7.05, barn); for (const s of [-1, 1]) { const x = box(8.8, .4, .15, trimM, 0, 3.5, -7.2, barn); x.rotation.z = s * .86; } box(6.4, .4, .2, trimM, 0, 7, -7.15, barn);
  const silo = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 16, 20), std(0xb8bcc0, { metalness: .3, roughness: .5 })); silo.position.set(FX - 49, 8, 22); silo.castShadow = true; farm.add(silo);
  const sd = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 10, 0, 6.283, 0, Math.PI / 2), std(0x9aa0a8, { metalness: .3 })); sd.position.set(FX - 49, 16, 22); farm.add(sd);

  // creek (south)
  const water = new THREE.Mesh(new THREE.PlaneGeometry(260, 8), std(0x3f8fc0, { roughness: .15, metalness: .2, emissive: 0x0a2a40 })); water.rotation.x = -Math.PI / 2; water.position.set(FX, .06, CZ); farm.add(water);
  for (const s of [-1, 1]) { const bank = new THREE.Mesh(new THREE.PlaneGeometry(260, 2.2), std(0x8a7050, { roughness: 1 })); bank.rotation.x = -Math.PI / 2; bank.position.set(FX, .045, CZ + s * 4.8); farm.add(bank); }
  for (let i = 0; i < 40; i++) { const x = FX - 40 + hash(i + 200) * 100, z = CZ + (hash(i + 201) > .5 ? 1 : -1) * (3.5 + hash(i + 202) * 1.5);
    ball(farm, [x, .2, z], .5 + hash(i + 203) * .5, std(0x8c8a84, { roughness: .9 }), [1.3, .55, 1]); }
  for (let i = 0; i < 60; i++) { const x = FX - 40 + hash(i + 300) * 100, z = CZ + (hash(i + 301) > .5 ? 1 : -1) * (4.6 + hash(i + 302) * 2);
    limb(farm, [x, 0, z], [x + (hash(i) - .5) * .4, 1.8 + hash(i + 4) * 1.4, z], .07, .04, std(0x5f8a3a), false); }
  frog = new THREE.Group(); scene.add(frog); props.push(frog);
  { const fg = std(0x4cbf3a, { roughness: .5 }); ball(frog, [0, .35, 0], .45, fg, [1, .65, 1.2]); for (const s of [-1, 1]) { ball(frog, [s * .22, .62, .3], .15, fg); ball(frog, [s * .22, .66, .4], .08, basic(0x111111)); ball(frog, [s * .38, .2, -.2], .2, fg, [1, .6, 1.5]); } }

  // claw prints (morning): three long toes + pad, from the corn to Tess's window
  prints = new THREE.Group(); scene.add(prints); props.push(prints);
  const prM = std(0x3a2818, { roughness: 1 });
  for (let i = 0; i < 9; i++) { const z = -14 + i * 2.55, x = WX + (i % 2 ? .9 : -.9), p = new THREE.Group(); p.position.set(x, .06, z); prints.add(p);
    const pad = new THREE.Mesh(new THREE.CircleGeometry(.75, 16), prM); pad.rotation.x = -Math.PI / 2; pad.scale.set(1, 1.2, 1); p.add(pad);
    for (const a of [-.45, 0, .45]) { const toe = new THREE.Mesh(new THREE.PlaneGeometry(.38, 1.7), prM); toe.rotation.set(-Math.PI / 2, 0, -a); toe.position.set(Math.sin(a) * 1.4, .005, Math.cos(a) * 1.4 + .1); p.add(toe);
      const cl = new THREE.Mesh(new THREE.CircleGeometry(.16, 3), prM); cl.rotation.set(-Math.PI / 2, 0, -a + Math.PI / 2); cl.position.set(Math.sin(a) * 2.35, .006, Math.cos(a) * 2.35 + .1); cl.scale.set(1, 2.4, 1); p.add(cl); } }
  // Tess's blanket (bedroom bed at x=4, z≈393)
  blanketT = box(5.0, 1.5, 7.2, std(0xf0b040), 4, 3.55, 395.7, scene); props.push(blanketT);

  // ---------------- Mister Patch ----------------
  const burlapT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9a874'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 4) { g.fillStyle = `rgba(90,60,30,${.12 + (i % 8 ? .05 : .12)})`; g.fillRect(i, 0, 1.5, h); g.fillRect(0, i, w, 1.5); }
    g.strokeStyle = 'rgba(70,40,20,.8)'; g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(w * .5, 0); g.lineTo(w * .5, h); g.stroke(); });
  const plaidT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#9c2b25'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(30,20,20,.55)';
    for (let i = 0; i < w; i += 32) { g.fillRect(i, 0, 10, h); g.fillRect(0, i, w, 10); } g.fillStyle = 'rgba(240,200,120,.5)'; for (let i = 16; i < w; i += 32) { g.fillRect(i, 0, 2, h); g.fillRect(0, i, w, 2); } });
  plaidT.wrapS = plaidT.wrapT = THREE.RepeatWrapping; plaidT.repeat.set(2, 2);
  const burlap = new THREE.MeshStandardMaterial({ map: burlapT, roughness: .95 }), plaid = new THREE.MeshStandardMaterial({ map: plaidT, roughness: .85 });
  const denim = std(0x3e5a85, { roughness: .9 }), bootM = std(0x3a2618, { roughness: .7 }), twig = std(0x2e2014, { roughness: .6 }), hatM = std(0x4a3524, { roughness: .9 }), thread = std(0x1a0e08);
  const toothM = std(0xe8e4dc, { roughness: .2, metalness: .6 }), mouthIn = std(0x1a0508, { roughness: .9 });
  eyeM = new THREE.MeshBasicMaterial({ toneMapped: false });
  const tuft = (g, at, dir, n = 7, L = .9) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; const d = [dir[0] + Math.cos(a) * .5, dir[1] + (hash(i + at[1]) - .5) * .4, dir[2] + Math.sin(a) * .5];
    coneAt(g, at, [at[0] + d[0] * L, at[1] + d[1] * L, at[2] + d[2] * L], .07, strawM, 4); } };
  mon = new THREE.Group(); scene.add(mon); props.push(mon);
  mon.legs = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * .75, 5.6, 0); mon.add(p);
    limb(p, [0, 0, 0], [0, -2.7, .12], .5, .42, denim); limb(p, [0, -2.7, .12], [0, -5.0, 0], .42, .36, denim);
    box(.9, .6, 1.5, bootM, 0, -5.3, .25, p); box(.55, .55, .1, std(s > 0 ? 0xc89a3a : 0x6a8a4a), 0, -2.5, .52, p); tuft(p, [0, -4.9, 0], [0, -.2, 0], 6, .7); return p; });
  const up = new THREE.Group(); up.position.set(0, 5.6, 0); mon.add(up); mon.up = up;
  const tor = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.2, 4.2, 16), plaid); tor.position.y = 2.1; tor.scale.z = .72; tor.castShadow = true; up.add(tor);
  { const t = new THREE.Mesh(new THREE.TorusGeometry(1.24, .13, 6, 24), std(0xcbb27a)); t.rotation.x = Math.PI / 2; t.scale.set(1, .74, 1); t.position.y = .2; up.add(t); }
  box(.8, .8, .1, std(0xd2a23a), .6, 2.8, 1.03, up); box(.7, .6, .1, std(0x4a7a8a), -.6, 1.4, .95, up);
  for (let i = 0; i < 4; i++) ball(up, [0, 3.6 - i * .95, 1.02 - i * .03], .1, std(0xe8e0c8));
  tuft(up, [0, 4.15, 0], [0, .5, 0], 10, 1.0); tuft(up, [0, .2, 0], [0, -.3, 0], 8, .8);
  mon.arms = [-1, 1].map(s => { const sh = new THREE.Group(); sh.position.set(s * 1.7, 3.6, 0); up.add(sh); ball(sh, [0, 0, 0], .55, plaid);
    limb(sh, [0, 0, 0], [0, -2.7, 0], .42, .36, plaid); const el = new THREE.Group(); el.position.set(0, -2.7, 0); sh.add(el);
    limb(el, [0, 0, 0], [0, -2.5, 0], .36, .3, plaid); const wr = new THREE.Group(); wr.position.set(0, -2.5, 0); el.add(wr);
    tuft(wr, [0, 0, 0], [0, -.3, 0], 7, .75); ball(wr, [0, -.35, 0], .34, burlap, [1, 1.1, .8]);
    for (let f = 0; f < 4; f++) { const fx = (f - 1.5) * .17; limb(wr, [fx, -.5, .05], [fx * 1.8, -1.3, .25], .08, .06, twig); coneAt(wr, [fx * 1.8, -1.3, .25], [fx * 2.3, -2.1, .55], .06, twig, 5); }
    limb(wr, [-s * .25, -.35, .15], [-s * .55, -.9, .55], .07, .05, twig); coneAt(wr, [-s * .55, -.9, .55], [-s * .6, -1.4, .95], .05, twig, 5);
    sh.el = el; sh.wr = wr; sh.side = s; return sh; });
  const head = new THREE.Group(); head.position.set(0, 5.3, 0); up.add(head); mon.head = head;
  limb(head, [0, -1.75, 0], [0, -1.15, 0], .55, .75, burlap, false); { const t = new THREE.Mesh(new THREE.TorusGeometry(.66, .1, 6, 18), std(0xcbb27a)); t.rotation.x = Math.PI / 2; t.position.y = -1.3; head.add(t); }
  ball(head, [0, 0, 0], 1.45, burlap, [1, 1.08, .95]);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .16, 18), std(0x15100c, { roughness: .4 })); b.rotation.x = Math.PI / 2; b.position.set(s * .55, .3, 1.2); head.add(b);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(.25, 18), eyeM); gl.position.set(s * .55, .3, 1.29); head.add(gl);
    for (const a of [.6, -.6]) { const st = box(.08, .55, .05, thread, s * .55, .3, 1.33, head, false); st.rotation.z = a; }
    const br = box(.85, .13, .12, thread, s * .58, .9, 1.17, head, false); br.rotation.z = s * .38; }
  coneAt(head, [0, .05, 1.25], [0, -.1, 1.65], .17, std(0xa07a4a), 3);
  ball(head, [0, -.52, .92], .95, mouthIn, [1.0, .3, .5]);
  const needles = (par, n, R, y, cz, L, upw) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2.0, l = L * (.75 + .5 * hash(i * 5 + n));
    const m = new THREE.Mesh(new THREE.ConeGeometry(.045, l, 5), toothM); m.position.set(Math.sin(a) * R, y + (upw ? l / 2 : -l / 2), cz + Math.cos(a) * R * .38); if (!upw) m.rotation.x = Math.PI; par.add(m); } };
  needles(head, 15, .95, -.36, 1.0, .42, false);
  for (let i = 0; i < 11; i++) { const a = (i / 10 - .5) * 2.0; const st = box(.05, .42, .05, thread, Math.sin(a) * 1.0, -.42, 1.02 + Math.cos(a) * .36, head, false); st.rotation.y = a; }
  const jaw = new THREE.Group(); jaw.position.set(0, -.4, .1); head.add(jaw); mon.jaw = jaw;
  ball(jaw, [0, -.5, .25], 1.12, burlap, [1.05, .48, .98]);
  needles(jaw, 13, .86, -.38, .82, .36, true);
  const hat = new THREE.Group(); hat.position.set(0, 1.25, -.05); hat.rotation.set(-.1, 0, .12); head.add(hat);
  { const brim = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.5, .12, 28), hatM); brim.castShadow = true; hat.add(brim); const cr = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.4, 18), hatM); cr.position.y = 1.2; cr.castShadow = true; hat.add(cr);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.5, 12), hatM); tip.position.set(.45, 2.55, -.15); tip.rotation.z = -.7; hat.add(tip);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.28, .32, 20), std(0x7a2a1e)); band.position.y = .3; hat.add(band); box(.6, .5, .08, std(0x6a8a4a), -.5, .9, .95, hat).rotation.x = -.45; }
  tuft(head, [0, 1.2, -1.2], [0, -.4, -.6], 6, .8); tuft(head, [-1.3, 1.0, 0], [-.6, -.2, 0], 5, .7); tuft(head, [1.3, 1.0, 0], [.6, -.2, 0], 5, .7);
  // the claw he tore off (twist)
  talon = new THREE.Group(); props.push(talon);
  { const tm = std(0x141016, { roughness: .25, metalness: .3 }); let p = [0, 0, 0], r = .42;
    for (let i = 0; i < 6; i++) { const a = i * .3, q = [0, -Math.cos(a) * .85 + p[1], Math.sin(a) * .85 + p[2]]; limb(talon, p, q, r, r * .78, tm); p = q; r *= .78; } coneAt(talon, p, [0, p[1] + .1, p[2] + .9], r, tm, 8);
    const stump = ball(talon, [0, .1, 0], .55, std(0x3a1a2a, { roughness: .9 }), [1, .7, 1]); }
  eyeLight = new THREE.PointLight(0xff9a40, 0, 16, 1.6); scene.add(eyeLight);
}

export function shots(E) {
  const { THREE, sky, DAY, setSun, scene, renderer, bloom, street, room, hall, fdoor, outside, interiorLight, pts, hemi, sun, skyMat, stars, moon,
    show, place, walk, run, idle, sit, bedPose, HD, RA, LA, LL, RL, cam, v3, ease, lerp, C } = E;
  const { tess, dad } = C;
  const PI = Math.PI;
  function base() { sky.position.set(FX, 0, 0); street.visible = room.visible = hall.visible = fdoor.visible = outside.visible = false; farm.visible = true;
    props.forEach(p => p.visible = false); stars.visible = moon.visible = false; eyeLight.intensity = 0; porchLight.intensity = 0; pathCorn.visible = true; doorL.rotation.y = 0;
    ropes.visible = false; EYE(.35); }
  function GOLD(at = [FX, 0, -12], span = 45) { DAY(); base(); setSun(0xffd29a, 2.7, at, [-55, 42, 30], span);
    skyMat.uniforms.top.value.set(0x5f9ee6); skyMat.uniforms.bot.value.set(0xffdcb0); hemi.color.set(0xfff0dc); hemi.intensity = 1.15; scene.fog = new THREE.Fog(0xffe2c0, 160, 520); bloom.strength = .35; }
  function MORNING(at = [HX, 0, -4], span = 45) { DAY(); base(); setSun(0xfff6e8, 2.8, at, [35, 70, 40], span); bloom.strength = .3; }
  function DUSK(at = [FX, 0, -12], span = 45, deep = 0) { DAY(); base(); skyMat.uniforms.top.value.set(deep ? 0x1c2058 : 0x2e3a80); skyMat.uniforms.bot.value.set(deep ? 0xd86a5a : 0xff8a50);
    hemi.color.set(deep ? 0x9c96d8 : 0xc0a8d8); hemi.groundColor.set(0x40304a); hemi.intensity = deep ? 1.0 : 1.05; setSun(0xff8a50, deep ? .5 : 1.1, at, [-90, 14, 10], span);
    scene.fog = new THREE.Fog(deep ? 0x5a4a78 : 0xb07a80, 70, 360); renderer.toneMappingExposure = 1.15; bloom.strength = .6; }
  function EYE(k) { eyeM.color.setRGB(2.2 * k + .5, 1.0 * k + .2, .15 * k); }
  const cut = (t, D, ...fs) => { const n = fs.length, i = Math.min(n - 1, Math.floor(t / D * n)); fs[i]((t / D * n) - i); };
  // Mister Patch pose
  function P(x, z, yaw, { y = 0, s = 1, out = 0, hunch = 0, look = 0, turn = 0, tilt = 0, jaw = 0, step = null, reach = 0, dangle = 0, eye = .35 } = {}) {
    mon.visible = true; mon.position.set(x, y, z); mon.rotation.set(0, yaw, 0); mon.scale.setScalar(s); EYE(eye);
    mon.up.rotation.set(hunch, 0, 0); mon.head.rotation.set(look, turn, tilt); mon.jaw.rotation.x = jaw;
    mon.arms.forEach(a => { const sd = a.side; a.rotation.set(-reach * 1.3 - .15 * (1 - out), 0, sd * lerp(.14, PI / 2 - .08, out)); a.el.rotation.set(-.35 * (1 - out) - reach * .2, 0, sd * .1 * out);
      a.wr.rotation.set(0, 0, -sd * (PI / 2 - .35) * out); });
    mon.legs.forEach((l, i) => { l.rotation.set(dangle * (i ? .15 : -.1), 0, 0); if (step !== null) l.rotation.x = Math.sin(step + i * PI) * .38; });
    if (step !== null) mon.arms.forEach((a, i) => a.rotation.x += Math.sin(step + i * PI) * .25);
    mon.updateMatrixWorld(true);
  }
  const onPole = (o = {}) => P(PX, PZ, 0, { y: 3.6, out: 1, look: .22, tilt: .22, dangle: 1, ...o });
  const HL = (x, y, z) => { mon.updateMatrixWorld(true); const v = new THREE.Vector3(x, y, z); mon.head.localToWorld(v); return [v.x, v.y, v.z]; };
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  function ROOM(lamp = 70) { sky.position.set(0, 0, 0); street.visible = farm.visible = hall.visible = fdoor.visible = outside.visible = false; room.visible = true;
    props.forEach(p => p.visible = false); interiorLight(false); scene.fog = null; skyMat.uniforms.top.value.set(0x05060a); skyMat.uniforms.bot.value.set(0x05060a);
    stars.visible = moon.visible = false; sun.intensity = 0; bloom.strength = .7; renderer.toneMappingExposure = 1.15; hemi.intensity = .95; eyeLight.intensity = 0; porchLight.intensity = 0;
    pts[0].color.set(0xffc98a); pts[0].intensity = lamp; pts[0].distance = 32; pts[0].position.set(-11, 4, 391);
    pts[1].color.set(0x9ab0ff); pts[1].intensity = 30; pts[1].distance = 40; pts[1].position.set(8, 12, 400);
    show(tess); bedPose(tess, .3); blanketT.visible = true; }
  function eyesGlow(I = 30) { const e = HL(0, .3, 2.2); eyeLight.position.set(...e); eyeLight.intensity = I; }

  return {
    hook(t, D) { GOLD(); onPole({ eye: .45 }); show(tess); const k = t / D; const tx = lerp(FX - 7.5, FX - 5.5, k);
      place(tess, tx, -8.3, PI / 2); walk(tess, t * 6, .55); tess.face('neutral'); HD(tess).rotation.set(-.25, .75, 0);
      cam(v3([FX - 6.6, 3.4, 5], [FX - 6.2, 3.6, 3], ease(k)), [FX - 3.2, 6.5, -20]); },
    rule(t, D) { DUSK(); const k = ease(Math.min(1, t / (D * .85)));
      P(PX, lerp(PZ, PZ + 1.2, k), 0, { y: lerp(3.6, 0, k), out: lerp(1, 0, k), look: lerp(.22, .35, k), tilt: lerp(.22, 0, k), hunch: lerp(0, .25, k), dangle: 1 - k, eye: 1.1, jaw: .12 * k });
      eyesGlow(8); cam(v3([PX + 6, 6, -7], [PX + 5, 6.5, -9.5], ease(t / D)), [PX, lerp(10.5, 9, k), PZ]); },
    farm(t, D) { GOLD([FX + 5, 0, -5], 50); onPole(); show(tess, dad); place(dad, FX + 4.5, -8, .5); idle(dad, t); dad.face('happy');
      place(tess, FX + 6.7, -7.4, .2); idle(tess, t); tess.face('happy');
      cam(v3([FX + 8.5, 6, 7], [FX + 8, 6, 5], ease(t / D)), [FX + 3.5, 6, -18]); },
    dad(t, D) { GOLD(); onPole({ eye: .45 }); show(tess, dad); const talk = t / D > .62; place(dad, PX + .5, -11.2, PI + .1); idle(dad, t); dad.face(talk ? 'talk' : 'happy');
      RA(dad).rotation.x = talk ? -2.6 : -.2; RA(dad).rotation.z = talk ? .25 * Math.sin(t * 7) : 0; place(tess, PX + 3, -10.6, PI - .25); idle(tess, t); tess.face('happy');
      cam(v3([PX + 4.5, 4.8, 5], [PX + 4.2, 4.9, 3], ease(t / D)), [PX + 1.5, 7, -20]); },
    city(t, D) { GOLD([FX + 8, 0, -6]); onPole(); show(tess, dad); const k = t / D, talk = k > .6;
      place(dad, FX + 11, -8.3, talk ? yawTo(FX + 11, -8.3, FX + 7, -6) : PI / 2); if (talk) { idle(dad, t); dad.face('talk'); RA(dad).rotation.x = -1.6; HD(dad).rotation.x = .1; } else { walk(dad, t * 5, .5); dad.face('happy'); }
      dad.root.position.x = talk ? FX + 10 : lerp(FX + 8.5, FX + 10, k / .6); if (talk) dad.root.rotation.y = yawTo(FX + 10, -8.3, FX + 6.3, -5.8);
      place(tess, FX + 6.3, -5.8, yawTo(FX + 6.3, -5.8, FX + 10, -8.3)); idle(tess, t); tess.face('neutral'); RA(tess).rotation.x = -2.5; RA(tess).rotation.z = .3 * Math.sin(t * 6);
      cam(v3([FX + 7.5, 4.2, 7], [FX + 7.6, 4.3, 5.5], ease(k)), [FX + 7.3, 5.2, -14]); },
    creek(t, D) { GOLD([FX + 10, 0, CZ], 30); setSun(0xffb070, 2.4, [FX + 10, 0, CZ], [-70, 22, 10], 30); skyMat.uniforms.bot.value.set(0xffb878);
      show(tess); place(tess, FX + 10, CZ - 5.6, 0); sit(tess); tess.face('happy'); HD(tess).rotation.x = .3; LA(tess).rotation.x = RA(tess).rotation.x = -1.1 - .15 * Math.sin(t * 2);
      frog.visible = true; const hop = (t * .8) % 1; frog.position.set(FX + 10.4 + t * .25, Math.sin(Math.min(1, hop * 2.5) * PI) * .7 + .1, CZ - 3.2); frog.rotation.y = PI + .6;
      cam(v3([FX + 13, 4.4, CZ + 5.5], [FX + 12.5, 4.2, CZ + 4.2], ease(t / D)), [FX + 10.2, 2.2, CZ - 5]); },
    sunset(t, D) { cut(t, D,
      q => { DUSK([FX + 10, 0, CZ], 30, 0); show(tess); place(tess, FX + 10, CZ - 5.6, -PI / 2 + .3); idle(tess, t); tess.face('shock'); HD(tess).rotation.x = -.2; LA(tess).rotation.x = -.3;
        cam(v3([FX + 2.5, 3.4, CZ - 2.5], [FX + 3.5, 3.6, CZ - 3.2], q), [FX + 10, 4.2, CZ - 5.6]); },
      q => { DUSK([FX - 10, 0, -8], 35, 0); onPole({ eye: .9 }); show(tess); const x = lerp(FX + 22, FX + 15, q); place(tess, x, -7.5, -PI / 2); run(tess, t * 9); tess.face('worried');
        cam(v3([FX + 4, 3.5, -4.5], [FX + 4.5, 3.4, -5], q), [x - 1, 3.5, -7.5]); }); },
    empty(t, D) { DUSK([FX, 0, -14], 40, 1); ropes.visible = true; show(tess); place(tess, PX + 2.2, -9, PI - .1); idle(tess, t); tess.face('shock'); HD(tess).rotation.x = -.3;
      cam(v3([PX + 5.5, 4.2, 3], [PX + 4.8, 4.6, .5], ease(t / D)), [PX + .5, 8.5, -24]); },
    porch(t, D) { DUSK([HX - 5, 0, 4], 30, 1); straw.visible = true; porchLight.intensity = 22; doorL.rotation.y = -1.3;
      show(tess); place(tess, HX - 8.8, -4, .45); idle(tess, t); tess.face('worried'); HD(tess).rotation.x = .25;
      cam(v3([HX - 3.5, 4.8, -14], [HX - 3.8, 4.6, -12], ease(t / D)), [HX - 6, 2.8, 4]); },
    bed(t, D) { ROOM(110); tess.face('worried'); HD(tess).rotation.y = .4 * Math.sin(t * 1.3);
      cam(v3([5.8, 6.6, 398.5], [5.4, 6.2, 397.3], ease(t / D)), [4, 4.5, 392]); },
    creak(t, D) { ROOM(110); tess.face('shock'); const k = ease(t / D);
      P(-1.6, 391.5, PI / 2, { s: .78, hunch: lerp(.15, .62, k), look: lerp(0, .45, k), eye: 1.2, jaw: .05, reach: .12 * k }); eyesGlow(8);
      cam(v3([11, 8, 403], [10.2, 8, 401.5], ease(t / D)), [2, 5.5, 392]); },
    mouth(t, D) { ROOM(110); tess.face('shock'); const k = ease(Math.min(1, t / (D * .4)));
      P(-1.6, 391.5, PI / 2, { s: .78, hunch: .62, look: .45, tilt: .12 * Math.sin(t * 2), eye: .6, jaw: lerp(.05, .55, k), reach: .12 }); pts[2].color.set(0xffd0a0); pts[2].intensity = 5; bloom.strength = .4; pts[2].distance = 12; pts[2].position.set(...HL(0, -.8, 3.5));
      const f = HL(0, -.45, 0); cam(v3(HL(.3, -.2, 5.6), HL(.2, -.2, 4.6), ease(t / D)), f); },
    window(t, D) { ROOM(70); tess.face('worried'); HD(tess).rotation.y = -.3;
      P(-5, 390.8, PI + .08 * Math.sin(t * .8), { s: .76, hunch: .08, look: 0, eye: 1.2 }); eyesGlow(6);
      cam(v3([11, 6, 405], [10, 6.2, 403.5], ease(t / D)), [-1.5, 6.5, 390]); },
    prints(t, D) { MORNING([WX, 0, -6], 40); onPole({ eye: .2 }); prints.visible = true; fallen.visible = true; pathCorn.visible = false;
      show(tess); place(tess, WX - 3.5, -2, PI - .5); idle(tess, t); tess.face('shock'); HD(tess).rotation.x = .3;
      cam(v3([WX - 5, 10.5, -18], [WX - 4.5, 10, -16.5], ease(t / D)), [WX - .5, 2.5, 5]); },
    twist(t, D) { MORNING([PX, 0, PZ], 30); onPole({ eye: .3 }); prints.visible = true;
      cam(v3([PX - 5.5, 7, -13.5], [PX - 4.5, 9.2, -17.5], ease(t / D)), [PX + 1.2, 12, PZ]); },
    last(t, D) { GOLD(); onPole({ eye: .45 }); show(tess); place(tess, FX - 4.5, -11.3, PI + .15); idle(tess, t); tess.face('happy');
      RA(tess).rotation.x = -2.6; RA(tess).rotation.z = .3 * Math.sin(t * 6);
      cam(v3([FX - 3, 3.8, -2], [FX - 4.6, 3.4, 7], ease(t / D)), [FX - 2.8, 6.5, -20]); },
  };
}
