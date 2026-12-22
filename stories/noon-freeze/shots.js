// Story: at noon everybody in town freezes because the Noon Thing grabs anyone who moves. Kai blacks out every noon...
// his hidden phone shows that HE is the Noon Thing. Set: the engine street at bright midday (short noon shadows).
export const cast = { kai: 'kai', mom: 'mom', piz: 'pizza_guy', zoe: 'zoe' };
let mon, eyeM, props = [], clock, clockFaces, phoneW, phoneH, birds, leaves;

export async function setup(E) {
  const { THREE, scene, std, basic, box, canvasTex, hash, C } = E;
  const V = a => new THREE.Vector3(...a);
  const limb = (g, a, b, r1, r2, mat) => { const A = V(a), B = V(b), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, d.length(), 10), mat);
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m);
    const j = new THREE.Mesh(new THREE.SphereGeometry(r2 * 1.05, 10, 8), mat); j.position.copy(B); g.add(j); return m; };
  const ball = (g, p, r, mat, s = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), mat); m.position.set(...p); m.scale.set(...s); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const coneAt = (g, base, tip, r, mat, seg = 7) => { const A = V(base), B = V(tip), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.ConeGeometry(r, d.length(), seg), mat);
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); return m; };

  // ---------------- props ----------------
  const clockTex = (hh, mm) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
    g.lineWidth = 10; g.strokeStyle = '#1c1c22'; g.stroke(); g.fillStyle = '#1c1c22';
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.save(); g.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.rotate(a); g.fillRect(-4, -12, 8, 24); g.restore(); }
    const hand = (a, L, wd, col) => { g.save(); g.translate(128, 128); g.rotate(a); g.fillStyle = col; g.fillRect(-wd / 2, -L, wd, L + 12); g.restore(); };
    hand((hh % 12 + mm / 60) / 12 * 6.283, 62, 14, '#1c1c22'); hand(mm / 60 * 6.283, 96, 9, '#1c1c22'); g.beginPath(); g.arc(128, 128, 12, 0, 7); g.fillStyle = '#d02020'; g.fill(); });
  clockFaces = [clockTex(12, 0), clockTex(11, 59)];
  clock = new THREE.Group(); clock.position.set(4, 0, -11); scene.add(clock); props.push(clock);
  box(.5, 11, .5, std(0x2a2a30, { metalness: .4 }), 0, 5.5, 0, clock);
  const cb = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, .6, 32), std(0x2a2a30, { metalness: .4 })); cb.rotation.x = Math.PI / 2; cb.position.set(0, 12, 0); clock.add(cb);
  clock.face = new THREE.Mesh(new THREE.CircleGeometry(1.8, 40), new THREE.MeshBasicMaterial({ map: clockFaces[0] })); clock.face.position.set(0, 12, .32); clock.add(clock.face);

  const phone = () => { const g = new THREE.Group(); box(.9, 1.7, .12, std(0x15151a, { roughness: .3, metalness: .4 }), 0, 0, 0, g);
    const scr = canvasTex(128, 240, (q, w, h) => { const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fc8ff'); gr.addColorStop(1, '#bfe6a0'); q.fillStyle = gr; q.fillRect(0, 0, w, h);
      q.fillStyle = '#ff2030'; q.beginPath(); q.arc(64, 200, 22, 0, 7); q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 5; q.beginPath(); q.arc(64, 200, 30, 0, 7); q.stroke();
      q.fillStyle = '#ff2030'; q.beginPath(); q.arc(22, 22, 8, 0, 7); q.fill(); q.fillStyle = '#fff'; q.font = 'bold 22px sans-serif'; q.fillText('REC', 36, 30); });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.5), new THREE.MeshBasicMaterial({ map: scr, toneMapped: false })); s.position.z = .07; g.add(s); return g; };
  phoneW = phone(); phoneW.position.set(17.5, 1.25, -10.55); phoneW.rotation.set(-.15, -.5, 0); scene.add(phoneW); props.push(phoneW);
  phoneH = phone(); phoneH.scale.setScalar(.45); C.kai.J['Right Arm'].add(phoneH); phoneH.position.set(.5, -2.05, .2); phoneH.rotation.set(Math.PI / 2 - .3, Math.PI, 0); phoneH.visible = false;

  // pizza box (child of pizza guy) and jump rope (child of zoe)
  const pb = new THREE.Group(); box(2.2, .35, 2.2, std(0xf4f0e6), 0, 0, 0, pb); box(1.2, .05, 1.2, std(0xd83030), 0, .2, 0, pb); C.piz.root.add(pb); pb.position.set(0, 2.85, 1.9);
  const rope = new THREE.Mesh(new THREE.TorusGeometry(2.7, .07, 6, 40, Math.PI), std(0xff3fa0)); rope.scale.x = .58; rope.rotation.z = Math.PI; rope.position.set(0, 2.5, .6); C.zoe.root.add(rope);
  for (const s of [-1, 1]) box(.25, .6, .25, std(0xffd23f), s * 1.55, 2.5, .6, C.zoe.root);

  // frozen birds in the sky
  birds = new THREE.Group(); scene.add(birds); props.push(birds);
  for (let i = 0; i < 9; i++) { const b = new THREE.Group(); b.position.set(2 + hash(i) * 26, 11 + hash(i + 4) * 7, -6 + hash(i + 8) * 10); b.rotation.y = hash(i + 2) * 6; birds.add(b);
    b.scale.setScalar(1.5); box(1.1, .45, .45, std(0xf2f2f2), 0, 0, 0, b); box(.4, .4, .4, std(0xf2f2f2), .6, .15, 0, b); box(.3, .1, .14, std(0xf2a020), .85, .12, 0, b);
    for (const s of [-1, 1]) { const w = box(.7, .08, 1.6, std(0xd8dde6), -.05, .15, s * .85, b); w.rotation.x = s * (.2 + hash(i + 11) * .3); } }

  // foreground leaves for the hidden-phone POV
  leaves = new THREE.Group(); scene.add(leaves); props.push(leaves);
  for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), std(0x3f8f35, { roughness: .9 })); l.scale.set(1, .35, .6); l.rotation.set(hash(i) * 3, hash(i + 1) * 3, hash(i + 2) * 3);
    const a = i / 14 * 6.283; l.position.set(Math.cos(a) * (.2 + hash(i + 3) * .08), Math.sin(a) * (.33 + hash(i + 5) * .08), 0); leaves.add(l); }

  // ---------------- the Noon Thing ----------------
  mon = new THREE.Group(); scene.add(mon); props.push(mon);
  const skin = std(0xeadfc6, { roughness: .55 }), skinD = std(0xb9a98a, { roughness: .7 }), clawM = std(0x1d1a18, { roughness: .25, metalness: .3 });
  const toothM = std(0xfffaf0, { roughness: .25 }), gum = std(0x5a0c16, { roughness: .5 }), mouthIn = std(0x1a0306, { roughness: .9 });
  const glow = std(0x3a2000, { emissive: 0xffa31a, emissiveIntensity: 2.4 });
  eyeM = new THREE.MeshBasicMaterial({ toneMapped: false }); eyeM.color.setRGB(4, 2.6, .4);
  const rag = std(0xd9a21c, { roughness: .9, side: THREE.DoubleSide });   // scrap of Kai's yellow hoodie — the clue
  // legs (pivot at hip)
  mon.legs = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 1.3, 8, 0); mon.add(p);
    const k = [s * .4, -3.4, 1.8], a = [s * .2, -6.6, -.9], f = [s * .2, -7.7, .2];
    limb(p, [0, 0, 0], k, .75, .55, skin); limb(p, k, a, .55, .35, skin); limb(p, a, f, .35, .3, skinD);
    for (let i = -1; i <= 1; i++) coneAt(p, [f[0] + i * .35, f[1] - .2, f[2] + .2], [f[0] + i * .6, f[1] - .45, f[2] + 1.6], .16, clawM);
    return p; });
  // torso (pivot at hips, rotate x = hunch)
  const torso = new THREE.Group(); torso.position.set(0, 8, 0); mon.add(torso); mon.torso = torso;
  ball(torso, [0, .4, 0], 1.7, skin, [1.15, .8, 1]);
  limb(torso, [0, .4, -.3], [0, 4, -.6], .9, 1.1, skinD);
  ball(torso, [0, 4.4, .1], 2.5, skin, [1.15, 1.25, .85]);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(2.0 - i * .12, .12, 6, 20, Math.PI * .9), skinD); r.rotation.set(Math.PI / 2 + .1, 0, Math.PI * .05 + Math.PI); r.position.set(0, 2.9 + i * .7, .5); torso.add(r); }
  for (let i = 0; i < 9; i++) coneAt(torso, [0, 1 + i * .75, -1.2 - Math.sin(i / 8 * 3.1) * .9], [0, 1.6 + i * .8, -2.4 - Math.sin(i / 8 * 3.1) * 1.3], .28 - i * .012, glow, 6);
  const rg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.2, 6, 4), rag); rg.position.set(.3, 3.6, 2.25); rg.rotation.set(-.15, .15, -.2); torso.add(rg);
  { const pa = rg.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); if (y < -.8) pa.setY(i, y + (hash(i) - .5) * .9); pa.setZ(i, Math.sin(pa.getX(i) * 2) * .15); } pa.needsUpdate = true; rg.geometry.computeVertexNormals(); }
  box(.9, 3, .2, rag, -1.4, 4.9, 1.9, torso).rotation.z = .5;
  // arms (pivot at shoulder)
  mon.arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 2.7, 6, .3); torso.add(p);
    const el = [s * 1.6, -3.6, 1.0], wr = [s * 1.2, -7.6, 2.4];
    limb(p, [0, 0, 0], el, .6, .42, skin); limb(p, el, wr, .42, .3, skin); ball(p, [0, 0, 0], .85, skin);
    for (let i = 0; i < 4; i++) { const sp = (i - 1.5) * .3, b = [wr[0] + sp, wr[1], wr[2]], m = [b[0] + sp * 1.2, b[1] - 1.1, b[2] + .7], e = [m[0] + sp * .5, m[1] - 1.9, m[2] + 1.1];
      limb(p, b, m, .14, .11, skinD); coneAt(p, m, e, .15, clawM); }
    return p; });
  limb(torso, [0, 6.2, .4], [0, 7.4, 1.4], .8, .6, skin);
  // head
  const head = new THREE.Group(); head.position.set(0, 7.6, 1.7); torso.add(head); mon.head = head;
  ball(head, [0, .7, .1], 1.55, skin, [1.05, .95, 1.3]);
  box(2.6, .35, .7, std(0x5a4a38, { roughness: .8 }), 0, 1.45, 1.45, head).rotation.x = -.3;
  for (const [x, y, z, r] of [[-.6, 1.05, 1.75, .3], [.6, 1.05, 1.75, .3], [-1.0, 1.5, 1.35, .19], [1.0, 1.5, 1.35, .19]]) { ball(head, [x, y, z], r * 1.35, std(0x150806), [1, 1, .6]); ball(head, [x, y, z + .1], r, eyeM, [1, 1, .7]); }
  ball(head, [0, .05, 1.0], 1.25, mouthIn, [1.05, .5, 1.1]);
  ball(head, [0, .25, .9], 1.32, gum, [1.08, .22, 1.18]);
  const toothRow = (par, n, rad, y, cz, Lb, up, spread) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * spread, L = Lb * (.7 + .6 * hash(i * 3 + rad * 10));
    const m = new THREE.Mesh(new THREE.ConeGeometry(.13, L, 6), toothM); m.position.set(Math.sin(a) * rad, y + (up ? L / 2 : -L / 2), cz + Math.cos(a) * rad * .95); if (!up) m.rotation.x = Math.PI; m.castShadow = true; par.add(m); } };
  toothRow(head, 15, 1.25, .2, 1.0, .75, false, 2.6); toothRow(head, 11, 1.0, .25, .95, .5, false, 2.2);
  const jaw = new THREE.Group(); jaw.position.set(0, .1, -.5); head.add(jaw); mon.jaw = jaw;
  ball(jaw, [0, -.35, 1.45], 1.3, skin, [1.05, .42, 1.15]);
  toothRow(jaw, 15, 1.2, -.15, 1.45, .7, true, 2.5);
  // sun crown: glowing spikes radiating behind the head (it only hunts at noon)
  const crown = new THREE.Group(); crown.position.set(0, .9, -1.1); head.add(crown); mon.crown = crown;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9, .14, 8, 40), glow); crown.add(ring);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, L = i % 2 ? 3.2 : 4.4; coneAt(crown, [Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0], [Math.cos(a) * L, Math.sin(a) * L, -.3], i % 2 ? .22 : .3, glow, 5); }
}

export function shots(E) {
  const { THREE, DAY, setSun, scene, renderer, bloom, room, hall, fdoor, outside, show, place, walk, run, idle, HD, RA, LA, LL, RL, cam, v3, ease, lerp, C } = E;
  const { kai, mom, piz, zoe } = C;
  const KX = 10, KZ = -2;                 // where Kai stands every noon
  const MX = 12.7, MZ = -19.2;             // mom on the porch of house 8
  function NOON(at = [12, 0, -4], span = 40) {
    DAY(); room.visible = hall.visible = fdoor.visible = outside.visible = false;
    props.forEach(p => p.visible = false); mon.visible = false; phoneH.visible = false; clock.visible = true; clock.face.material.map = clockFaces[0]; LA(kai).scale.set(1, 1, 1); RA(kai).scale.set(1, 1, 1);
    setSun(0xfff6e2, 2.9, at, [6, 80, 12], span); renderer.toneMappingExposure = 1.0; bloom.strength = .35;
  }
  const cut = (t, D, ...fs) => { const n = fs.length, i = Math.min(n - 1, Math.floor(t / D * n)); fs[i]((t / D * n) - i); };
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // monster pose
  function M(x, z, yaw, { hunch = .35, jaw = .3, hx = 0, hy = 0, hz = 0, armL = 0, armR = 0, armZ = 0, step = null, y = 0, crownSpin = 0 } = {}) {
    mon.visible = true; mon.position.set(x, y, z); mon.rotation.set(0, yaw, 0); mon.torso.rotation.x = hunch; mon.head.rotation.set(hx - hunch * .7, hy, hz); mon.jaw.rotation.x = jaw;
    mon.arms[0].rotation.set(armL, 0, -armZ); mon.arms[1].rotation.set(armR, 0, armZ); mon.crown.rotation.z = crownSpin;
    mon.legs.forEach((l, i) => l.rotation.set(step === null ? 0 : Math.sin(step + i * Math.PI) * .35, 0, 0));
    if (step !== null) { mon.position.y = y + Math.abs(Math.cos(step)) * .3; mon.arms[0].rotation.x += Math.sin(step) * .25; mon.arms[1].rotation.x -= Math.sin(step) * .25; }
  }
  const HP = (dx = 0, dy = 0, dz = 0) => { mon.updateMatrixWorld(true); const v = new THREE.Vector3(); mon.head.localToWorld(v.set(0, .8, 1.6)); return [v.x + dx, v.y + dy, v.z + dz]; };
  const toward = (p, k) => [p[0] + Math.sin(mon.rotation.y) * k, p[1], p[2] + Math.cos(mon.rotation.y) * k];   // point in front of the monster's face
  // frozen townsfolk
  const FREEZE = () => { show(piz, zoe); place(piz, 3, 3.5, .5); piz.face('worried'); LA(piz).rotation.x = RA(piz).rotation.x = -1.4; LL(piz).rotation.x = .5; RL(piz).rotation.x = -.5;
    place(zoe, 22, 4, -.4, 1.1); zoe.face('shock'); LA(zoe).rotation.z = .5; RA(zoe).rotation.z = -.5; LL(zoe).rotation.x = -.3; RL(zoe).rotation.x = -.5; birds.visible = true; };
  const KY = yawTo(KX, KZ, 17.6, -10.2) - .25;   // Kai faces the hidden phone
  const kaiFrozen = (face = 'blank') => { show(kai); place(kai, KX, KZ, KY); kai.face(face); };
  const POVL = () => { leaves.visible = true; const c = new THREE.Vector3(17.6, 1.4, -10.2), d = new THREE.Vector3(KX, 3.6, KZ).sub(c).normalize(); leaves.position.copy(c).addScaledVector(d, .55); leaves.lookAt(c); };
  const HL = (x, y, z) => { mon.updateMatrixWorld(true); const v = new THREE.Vector3(x, y, z); mon.head.localToWorld(v); return [v.x, v.y, v.z]; };   // point in head space (z = out of the face)
  const hookFace = (t, q, j = 0) => { NOON(); FREEZE(); M(14, 1, -1.9, { hunch: .45, jaw: .45 + .25 * Math.abs(Math.sin(t * 4)), hx: .1, hz: Math.sin(t * 2) * .06, armL: .1, armR: .1, crownSpin: t * .3 });
    cam(v3(HL(1.2, .2, 9.5 + j), HL(.8, .3, 7.8 + j), ease(q)), HL(0, .4, 1)); };

  return {
    hook(t, D) { cut(t, D,
      q => hookFace(t, q),
      q => { NOON(); FREEZE(); const x = lerp(30, 24, q); M(x, 0, -Math.PI / 2, { hunch: .4, jaw: .3, step: t * 4, crownSpin: t * .3 }); cam(v3([x - 19, 2.2, 9], [x - 18, 2.4, 8.5], q), [x, 8.5, 0]); },
      q => { NOON(); FREEZE(); M(26, 7, -2.4, { hunch: .9, jaw: .5, hx: .5, armR: -1.1 - .2 * q, armL: -.3, crownSpin: t * .3 }); zoe.face('cry');
        cam(v3([15, 9, 15], [15.5, 9.2, 14], q), [23, 6, 4]); }); },
    rule(t, D) { cut(t, D,
      q => { NOON(); cam(v3([4.5, 11.4, -4], [4.3, 11.8, -6], ease(q)), [4, 12, -11]); },
      q => { NOON(); FREEZE(); const k = ease(Math.min(1, q * 1.6)); M(8, lerp(-6, -2, k), 0, { hunch: .35 + .5 * k, jaw: .2 + .7 * k, hx: .2, armL: -.4 - 1.1 * k, armR: -.4 - 1.2 * k, armZ: .2 * k, crownSpin: t });
        cam([8.5, 6.5, 14], HP(0, -2, 0)); }); },
    statues(t, D) { cut(t, D,
      q => { NOON(); FREEZE(); cam(v3([6.5, 4.2, 12], [6, 4, 10.5], q), [3, 3.2, 3.5]); },
      q => { NOON(); FREEZE(); cam(v3([25, 3.8, 12], [24.5, 3.8, 11], q), [22, 3.6, 4]); },
      q => { NOON(); FREEZE(); cam([12, 7, 22], v3([14, 10, 2], [15, 14, -1], ease(q))); }); },
    mom(t, D) { show(mom, kai); const KX2 = MX + 2.6, KZ2 = MZ + 4.5; cut(t, D,
      q => { NOON([12, 0, -18], 25); place(mom, MX, MZ, .35, .4); mom.face('worried'); RA(mom).rotation.x = -2.4; RA(mom).rotation.z = -.2; HD(mom).rotation.x = .3;
        place(kai, KX2, KZ2, yawTo(KX2, KZ2, MX, MZ)); kai.face('neutral'); idle(kai, t); cam(v3([MX + 7, 4.4, MZ + 12], [MX + 6, 4.5, MZ + 11], q), [MX + 1, 4, MZ + 2]); },
      q => { NOON([12, 0, -18], 25); place(mom, MX, MZ, .35, .4); mom.face('angry'); RA(mom).rotation.x = -2.7 + .15 * Math.sin(t * 10); HD(mom).rotation.x = .35;
        place(kai, KX2, KZ2, yawTo(KX2, KZ2, MX, MZ)); cam(v3([MX - .6, 4.6, MZ + 6.5], [MX - .5, 4.7, MZ + 5.6], q), [MX, 4.8, MZ]); },
      q => { NOON([12, 0, -18], 25); place(mom, MX, MZ, .35, .4); place(kai, KX2, KZ2, yawTo(KX2, KZ2, MX, MZ)); kai.face('worried'); HD(kai).rotation.x = -.15 * Math.abs(Math.sin(t * 6));
        cam(v3([MX + .4, 4.3, MZ + 1.6], [MX + .6, 4.2, MZ + 2.1], q), [KX2, 4.2, KZ2]); }); },
    blackout(t, D) { cut(t, D,
      q => { NOON(); FREEZE(); kaiFrozen('blank'); cam(v3([KX + 3, 4.2, KZ + 9], [KX + 1.2, 4.4, KZ + 4], ease(q)), [KX, 4.3, KZ]); renderer.toneMappingExposure = lerp(1, .03, ease((q - .35) / .65)); },
      q => { NOON(); show(kai, piz, zoe); place(kai, KX, KZ, .3); kai.face(Math.sin(t * 9) > .3 ? 'blank' : 'worried'); HD(kai).rotation.y = Math.sin(t * 3) * .4; renderer.toneMappingExposure = lerp(.2, 1, ease(q * 2));
        place(piz, lerp(3, 6, q), 3.5, .5); walk(piz, t * 8, .6); place(zoe, 22, 4, -.4, Math.abs(Math.sin(t * 7)) * 1.2); LA(zoe).rotation.z = .5; RA(zoe).rotation.z = -.5; zoe.face('happy');
        cam([KX + 4, 4, KZ + 11], [KX + 2, 3.5, KZ]); }); },
    phone(t, D) { show(kai); cut(t, D,
      q => { NOON([16, 0, -10], 25); phoneW.visible = true; place(kai, 17.4, -7.6, Math.PI - .15); kai.face('sus'); kai.body.position.y = -.9; LL(kai).rotation.x = RL(kai).rotation.x = -1.2; LL(kai).rotation.z = .2;
        RA(kai).rotation.x = -1.3 + .1 * Math.sin(t * 6); LA(kai).rotation.x = -.6; cam(v3([22.5, 3.6, -1], [22, 3.4, -2], q), [17.5, 2, -9.5]); },
      q => { NOON([16, 0, -10], 25); phoneW.visible = true; place(kai, 17.4, -7.6, Math.PI - .15); kai.body.position.y = -.9; LL(kai).rotation.x = RL(kai).rotation.x = -1.2; RA(kai).rotation.x = -1.3;
        const P = phoneW.position; cam(v3([P.x + 1.4, P.y + .5, P.z + 2.6], [P.x + 1.0, P.y + .4, P.z + 2.0], ease(q)), [P.x, P.y, P.z]); }); },
    watch(t, D) { const pov = () => { POVL(); return [17.6, 1.4, -10.2]; }; cut(t, D,
      q => { NOON(); FREEZE(); kaiFrozen('blank'); cam(pov(), v3([7, 7, 2], [9, 3.5, 0], ease(q * 1.5))); clock.face.material.map = clockFaces[0]; },
      q => { NOON(); FREEZE(); kaiFrozen('blank'); const c = pov(); cam(v3(c, [14, 3.5, -5.5], ease(q)), [KX, 3.8, KZ]); }); },
    twitch(t, D) { cut(t, D,
      q => { NOON(); FREEZE(); kaiFrozen('blank'); const j = Math.sin(t * 37) > .6 ? 1 : 0; HD(kai).rotation.z = j * .7; HD(kai).rotation.y = Math.sin(t * 23) * .4 * j; RA(kai).rotation.x = -j * .8; LA(kai).rotation.z = j * .4;
        POVL(); cam([17.6, 1.4, -10.2], [KX, 3.8, KZ]); },
      q => { NOON(); FREEZE(); kaiFrozen('blank'); const j = Math.sin(t * 29) > .2 ? 1 : 0; HD(kai).rotation.z = .9 * j + .3; HD(kai).rotation.x = -.3 * j; kai.face(j ? 'grin' : 'blank');
        cam([KX + Math.sin(KY) * 4.6 - 1, 4.6, KZ + Math.cos(KY) * 4.6], [KX, 4.5, KZ]); }); },
    grow(t, D) { cut(t, D,
      q => { NOON(); FREEZE(); kaiFrozen('grin'); const k = ease(q); kai.root.scale.set(1 - .25 * k, 1 + .7 * k, 1 - .25 * k); LA(kai).scale.y = RA(kai).scale.y = 1 + 1.8 * k; HD(kai).rotation.z = .4;
        LA(kai).rotation.z = .25; RA(kai).rotation.z = -.25; cam([KX + Math.sin(KY) * 12 - 2, 2.5, KZ + Math.cos(KY) * 12], [KX, 4 + 2 * k, KZ]); },
      q => { NOON(); FREEZE(); const k = ease(q); M(KX, KZ, KY, { hunch: 1.0 - .6 * k, jaw: .1 + .8 * k, hx: .3, armL: -.5, armR: -.5, armZ: .3, crownSpin: t, y: lerp(-5, 0, k) });
        cam([KX + Math.sin(KY) * 17 - 3, 6, KZ + Math.cos(KY) * 17], HP(0, -2, 0)); }); },
    porch(t, D) { show(mom); cut(t, D,
      q => { NOON([12, 0, -18], 25); place(mom, MX, MZ, .35 + .05 * Math.sin(t * 40), .4); mom.face('shock'); LA(mom).rotation.x = RA(mom).rotation.x = -.3; HD(mom).rotation.x = -.25;
        cam(v3([MX + 2.2, 4.4, MZ + 6.5], [MX + 1.9, 4.5, MZ + 5.6], q), [MX, 4.8, MZ]); },
      q => { NOON([12, 0, -12], 30); place(mom, MX, MZ, .35, .4); mom.face('cry'); LA(mom).rotation.x = RA(mom).rotation.x = -.3; M(KX, KZ, yawTo(KX, KZ, MX, MZ), { hunch: .55, jaw: .5, hx: .25, armL: -.7, armR: -.6, crownSpin: t });
        cam([KX + 8, 15, KZ + 5], [MX, 3, MZ]); }); },
    twist(t, D) { cut(t, D,
      q => { NOON(); FREEZE(); const k = ease(q); M(KX, KZ, .2, { hunch: .55, jaw: .3 + .6 * k, hx: .15, hz: .25 * k, armL: -.7, armR: -.6, crownSpin: t });
        cam(v3(HL(.5, .3, 12), HL(.3, .4, 6.5), k), HL(0, .4, 1)); },
      q => { NOON([12, 0, -18], 25); show(kai); place(kai, MX + 2, MZ + 3.5, .2); kai.face('shock'); LA(kai).rotation.x = RA(kai).rotation.x = -.9; LA(kai).rotation.z = -.3; RA(kai).rotation.z = .3; HD(kai).rotation.x = .25;
        cam(v3([MX + 3.4, 4.6, MZ + 10], [MX + 3.2, 4.6, MZ + 8], ease(q)), [MX + 2, 4.2, MZ + 3.5]); }); },
    last(t, D) { cut(t, D,
      q => { NOON(); clock.face.material.map = clockFaces[1]; cam(v3([4.4, 11.6, -6], [4.2, 11.9, -7], ease(q)), [4, 12, -11]); },
      q => { NOON([12, 0, -18], 25); show(kai); place(kai, MX + 2, MZ + 3.5, .2); kai.face('grin'); LA(kai).rotation.x = -1.4; LA(kai).scale.y = 1 + 1.2 * ease(q); HD(kai).rotation.x = .4;
        cam([MX + 3.8, 5.4, MZ + 9], [MX + 2.3, 3.8, MZ + 3.5]); },
      q => hookFace(t, q)); },
  };
}
