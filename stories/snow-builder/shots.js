// Story: every snowman wakes up at sunset and obeys whoever finishes it. Set: snowy cul-de-sac at x=1000 (street hidden).
export const cast = { dex: 'dex', sis: 'ivy', a: 'zoe', b: 'ben', c: 'pip', d: 'theo' };
const X0 = 1000;
let yard, mon, eyeM, glowM, sunDisc, ladder, helpers = [], snowM;

export async function setup(E) {
  const { THREE, scene, std, basic, box, hash, canvasTex } = E;
  const V = a => new THREE.Vector3(...a);
  const limb = (g, a, b, r1, r2, mat) => { const A = V(a), B = V(b), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, d.length(), 10), mat);
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); return m; };
  const ball = (g, p, r, mat, s = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), mat); m.position.set(...p); m.scale.set(...s); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const coneAt = (g, base, tip, r, mat) => { const A = V(base), B = V(tip), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.ConeGeometry(r, d.length(), 7), mat);
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); return m; };

  // ---------------- snowy yard ----------------
  yard = new THREE.Group(); yard.position.set(X0, 0, 0); scene.add(yard);
  const snowT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#eef3fb'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { const v = 225 + Math.floor(hash(i) * 30); g.fillStyle = `rgba(${v - 20},${v - 8},${v},0.35)`; g.beginPath(); g.arc(hash(i + 1) * w, hash(i + 2) * h, 2 + hash(i + 3) * 6, 0, 7); g.fill(); } });
  snowT.wrapS = snowT.wrapT = THREE.RepeatWrapping; snowT.repeat.set(40, 40);
  snowM = new THREE.MeshStandardMaterial({ map: snowT, color: 0xf2f6ff, roughness: .92 });
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), snowM); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; yard.add(gnd);
  // shoveled path (slightly raised, never same height as the ground)
  const pathM = std(0xb8c4d4, { roughness: .9 }); box(6, .1, 60, pathM, 14, .05, 0, yard, false);
  // snow drifts / hills far away
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, s = new THREE.Mesh(new THREE.SphereGeometry(60 + hash(i) * 40, 20, 12), std(0xe6eefa, { roughness: 1 })); s.position.set(Math.cos(a) * 320, -35, Math.sin(a) * 320); yard.add(s); }
  // cabins with snowy roofs
  const cols = [0xd94f4f, 0x4f86d9, 0xf2b84b, 0x5fb36b, 0xb070d0, 0xff8f5a];
  const cabin = (x, z, yaw, i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; yard.add(g);
    box(16, 9, 12, std(cols[i % cols.length], { roughness: .8 }), 0, 4.5, 0, g); box(16.6, .6, 12.6, std(0xffffff), 0, .3, 0, g);
    for (const s of [-1, 1]) { const r = box(17.4, .8, 8.2, std(0x6a3d2a), 0, 11.6, s * 3.3, g); r.rotation.x = s * .62; const sn = box(17.8, .7, 8.2, snowM, 0, 12.1, s * 3.15, g); sn.rotation.x = s * .62; }
    box(16, 4.6, .4, std(cols[i % cols.length]), 0, 10.6, 5.9, g, false);
    box(2.8, 5, .3, std(0x5a3520), -3, 2.5, 6.1, g); box(3.2, 2.4, .2, basic(0xffd98a), 3.5, 4.6, 6.05, g, false); box(3.8, .4, .5, snowM, 3.5, 3.3, 6.3, g);
    box(1.8, 5, 1.8, std(0x8a5a4a), 5, 13, -2, g); box(2.2, .6, 2.2, snowM, 5, 15.6, -2, g);
    return g; };
  [[-34, -40, 0], [0, -46, 0], [34, -40, 0], [-56, -8, Math.PI / 2], [56, -8, -Math.PI / 2], [-46, 34, Math.PI * .8], [46, 34, -Math.PI * .8]].forEach(([x, z, y], i) => cabin(x, z, y, i));
  // pine trees with snow
  const pine = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); yard.add(g); limb(g, [0, 0, 0], [0, 3, 0], .5, .4, std(0x5a3a22));
    for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(4 - k * .8, 4, 9), std(0x2f6f4a)); c.position.y = 4 + k * 2.4; c.castShadow = true; g.add(c);
      const sc = new THREE.Mesh(new THREE.ConeGeometry(2.6 - k * .55, 1.6, 9), snowM); sc.position.y = 5.3 + k * 2.4; g.add(sc); } };
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + hash(i) * .2, r = 70 + hash(i + 9) * 40; pine(Math.cos(a) * r, Math.sin(a) * r, 1.4 + hash(i + 4) * .8); }
  for (const [x, z] of [[-22, -20], [24, -22], [-28, 16], [30, 18]]) pine(x, z, 1.1);
  // picket fence behind the yard
  for (let x = -20; x <= 20; x += 2) box(.4, 3, .3, std(0xffffff), x, 1.5, -18, yard);
  box(42, .4, .3, std(0xffffff), 0, 2.4, -18, yard); box(42, .4, .3, std(0xffffff), 0, 1, -18, yard);
  // snowballs lying around
  for (let i = 0; i < 9; i++) ball(yard, [-14 + hash(i) * 28, .5, -12 + hash(i + 5) * 26], .5 + hash(i + 2) * .4, snowM);
  // sunset sun disc (only visible in sunset shots)
  sunDisc = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), basic(0xffd27a, { fog: false })); sunDisc.position.set(X0 - 420, 70, -520); scene.add(sunDisc);
  // ladder
  ladder = new THREE.Group(); scene.add(ladder);
  const wood = std(0xb07a3a); for (const s of [-1, 1]) box(.3, 12, .3, wood, s * 1.1, 6, 0, ladder); for (let y = 1; y < 12; y += 1.6) box(2.2, .25, .3, wood, 0, y, 0, ladder);

  // ---------------- cute helper snowmen ----------------
  const coal = std(0x1a1a1a, { roughness: .5 }), carrot = std(0xff7a1a), twig = std(0x5a3a22);
  const helper = (hat, scarf) => { const g = new THREE.Group(); scene.add(g);
    ball(g, [0, 1.3, 0], 1.4, snowM); ball(g, [0, 3.2, 0], 1.0, snowM); const h = new THREE.Group(); h.position.set(0, 4.6, 0); g.add(h); g.headG = h;
    ball(h, [0, 0, 0], .75, snowM); for (const s of [-1, 1]) ball(h, [s * .28, .15, .65], .1, coal);
    for (let i = 0; i < 5; i++) { const a = (i / 4 - .5) * 1.4; ball(h, [Math.sin(a) * .4, -.25 - Math.cos(a) * .1 + .1, .66], .06, coal); }
    coneAt(h, [0, 0, .6], [0, -.05, 1.3], .12, carrot);
    const hc = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .2, 16), std(hat)); hc.position.y = .62; h.add(hc); const hh = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .7, 16), std(hat)); hh.position.y = .95; h.add(hh);
    const sc = new THREE.Mesh(new THREE.TorusGeometry(.8, .22, 8, 20), std(scarf)); sc.rotation.x = Math.PI / 2; sc.position.y = 4.05; g.add(sc);
    g.arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * .85, 3.4, 0); g.add(p); limb(p, [0, 0, 0], [s * 1.6, .7, 0], .07, .05, twig); limb(p, [s * 1.1, .48, 0], [s * 1.5, 1.1, 0], .04, .03, twig); return p; });
    for (let i = 0; i < 3; i++) ball(g, [0, 2.5 + i * .5 - .3, .95 - Math.abs(i - 1) * .05], .1, coal);
    return g; };
  helpers = [[0x222222, 0xe04040], [0x2f6fd0, 0xffd23f], [0xff6fae, 0x5fd36b], [0x5a3a22, 0x3fa7ff]].map(([h, s]) => helper(h, s));
  const bag = new THREE.Group(); box(1.4, 1.6, .7, std(0xe0453a), 0, 0, 0, bag); box(1.0, .6, .1, std(0xffd23f), 0, -.2, .4, bag); helpers[0].add(bag); bag.position.set(0, 3.3, 1.5); helpers[0].bag = bag;
  const shovel = new THREE.Group(); limb(shovel, [0, 0, 0], [0, -3, 0], .07, .07, twig); box(1, .1, 1.1, std(0x3fa7ff, { metalness: .3 }), 0, -3.1, .4, shovel); helpers[1].arms[1].add(shovel); shovel.position.set(1.6, .7, 0); helpers[1].shovel = shovel; shovel.visible = false;

  // ---------------- the monster snowman ----------------
  mon = new THREE.Group(); scene.add(mon);
  const iceM = std(0xbff4ff, { roughness: .15, metalness: .1, emissive: 0x2a8fb0, emissiveIntensity: .45 });
  eyeM = basic(0x111111, { toneMapped: false }); glowM = std(0x111111, { emissive: 0x000000, emissiveIntensity: 1 });
  const body = new THREE.Group(); mon.add(body); mon.body = body;
  ball(body, [0, 3.0, 0], 3.4, snowM, [1, .92, 1]);
  const torso = new THREE.Group(); torso.position.set(0, 5.6, 0); body.add(torso); mon.torso = torso;  // hunch pivot
  ball(torso, [0, 2.3, .5], 2.7, snowM, [1, 1, .95]);
  for (let i = 0; i < 3; i++) ball(torso, [0, 3.4 - i * 1.15, 3.05 - Math.abs(i - 1) * .2], .32, glowM);   // coal buttons that glow when awake
  // ice spikes along the back
  for (let i = 0; i < 7; i++) { const a = -.3 + i * .32; const b = [Math.sin(i * 2.1) * .5, 2.3 + Math.cos(a) * 2.3, .5 - Math.sin(a + 1.4) * 2.5];
    coneAt(torso, b, [b[0] * 1.6, b[1] + 1.2 + (i % 2) * .6, b[2] - 1.4 - (i % 2) * .5], .35, iceM); }
  // tattered scarf
  const scarfM = std(0x8a1a2a, { roughness: .8 }); const sc = new THREE.Mesh(new THREE.TorusGeometry(1.9, .45, 10, 28), scarfM); sc.rotation.x = Math.PI / 2 - .25; sc.position.set(0, 4.7, .9); torso.add(sc);
  box(.9, 2.6, .25, scarfM, 1.1, 3.3, 2.7, torso).rotation.z = .25; box(.8, 1.8, .25, scarfM, 1.7, 2.4, 2.5, torso).rotation.z = .5;
  // head
  const head = new THREE.Group(); head.position.set(0, 5.0, 1.5); torso.add(head); mon.head = head;
  ball(head, [0, 1.5, .2], 2.1, snowM, [1.12, .95, 1]);
  ball(head, [0, .55, 1.05], 1.65, std(0x0a1830, { roughness: .6 }), [1.12, .5, .95]);   // dark mouth inside
  const tooth = (par, a, rad, y, L, up, cz) => { L *= 1.5; const m = new THREE.Mesh(new THREE.ConeGeometry(.17, L, 6), iceM); m.position.set(Math.sin(a) * rad * 1.12, y, cz + Math.cos(a) * rad * .95); if (!up) m.rotation.x = Math.PI; m.castShadow = true; par.add(m); };
  for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 2.5, L = .55 + .35 * hash(i * 3) + (i === 3 || i === 9 ? .45 : 0); tooth(head, a, 1.55, .85 - L / 2, L, false, 1.0); }
  for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.1, L = .35 + .2 * hash(i * 7); tooth(head, a, 1.2, .9 - L / 2, L, false, .85); }
  const jaw = new THREE.Group(); jaw.position.set(0, .55, -.6); head.add(jaw); mon.jaw = jaw;
  ball(jaw, [0, -.1, 1.55], 1.75, snowM, [1.1, .5, 1.0]);
  for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 2.4, L = .5 + .3 * hash(i * 5 + 1); tooth(jaw, a, 1.5, .05 + L / 2, L, true, 1.6); }
  // glowing eyes + angry ice brows
  for (const s of [-1, 1]) { ball(head, [s * .85, 2.05, 2.05], .42, eyeM, [1, .8, .6]); const br = box(1.3, .28, .35, iceM, s * .85, 2.6, 2.0, head); br.rotation.z = s * .45; }
  coneAt(head, [0, 1.6, 2.1], [.25, 1.2, 4.2], .3, carrot);   // long bent carrot nose
  // cracked old top hat, tilted
  const hatM = std(0x1c1c22, { roughness: .6 }); const hb = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, .25, 24), hatM); hb.position.set(.4, 3.35, 0); hb.rotation.z = -.2; head.add(hb);
  const ht = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 2.2, 24), hatM); ht.position.set(.62, 4.45, 0); ht.rotation.z = -.2; head.add(ht);
  box(2.35, .35, 2.35, std(0x8a1a2a), .45, 3.65, 0, head).rotation.z = -.2;
  for (let i = 0; i < 5; i++) coneAt(head, [-1.6 + i * .2, 2.6 + i * .15, -1.2 + i * .1], [-2.4 + i * .1, 3.6 + i * .3, -2 + i * .1], .22, iceM);
  // long branch arms with icicle claws
  mon.arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 2.3, 3.3, .6); torso.add(p);
    const el = [s * 3.4, 1.4, 1.0], wr = [s * 2.6, -4.6, 3.2];
    limb(p, [0, 0, 0], el, .38, .3, twig); limb(p, el, wr, .3, .22, twig); limb(p, el, [el[0] + s * 1.5, el[1] + 1.6, el[2] - .3], .14, .05, twig);
    for (let i = -1.5; i <= 1.5; i++) { const b = [wr[0] + i * .35, wr[1], wr[2]], m = [b[0] + i * .4, b[1] - .3, b[2] + 1.0], e = [m[0] + i * .15, m[1] - 1.6, m[2] + .8];
      limb(p, b, m, .13, .1, twig); coneAt(p, m, e, .17, iceM); }
    return p; });
}

export function shots(E) {
  const { THREE, DAY, skyMat, hemi, setSun, scene, renderer, bloom, street, room, hall, fdoor, outside, curtains, blanket, show, place: place0, walk, run, idle, HD, RA, LA, LL, RL, cam: cam0, v3, ease, lerp, C } = E;
  const { dex, sis } = C;
  const place = (c, x, z, ...a) => { c.root.visible = true; place0(c, x + X0, z, ...a); };
  const P = (x, y, z) => [x + X0, y, z];
  const L = (x, y, z) => [x, y, z];
  const cam = (p, t) => cam0(P(...p), P(...t));
  const H = Math.PI / 2;
  const MZ = -4;                      // monster spot in the yard
  function SNOW(sunset = false, at = [0, 0, 0], span = 40) {
    DAY(); [street, room, hall, fdoor, outside].forEach(o => o.visible = false); E.sky.position.set(X0, 0, 0);
    yard.visible = true; mon.visible = false; ladder.visible = false; helpers.forEach(h => h.visible = false);
    if (!sunset) { skyMat.uniforms.top.value.set(0x4aa0f0); skyMat.uniforms.bot.value.set(0xe4f2ff); scene.fog = new THREE.Fog(0xe4f0ff, 150, 600);
      hemi.color.set(0xeef4ff); hemi.groundColor.set(0x9aaac0); hemi.intensity = 1.25; setSun(0xfff2dc, 2.2, P(...at), [40, 55, 50], span); renderer.toneMappingExposure = .95; bloom.strength = .3; sunDisc.visible = false; }
    else { skyMat.uniforms.top.value.set(0x6a7fd8); skyMat.uniforms.bot.value.set(0xffb27a); scene.fog = new THREE.Fog(0xffc6a0, 150, 600);
      hemi.color.set(0xffe2cc); hemi.groundColor.set(0x8a90b8); hemi.intensity = 1.25; setSun(0xffb36a, 2.8, P(...at), [-45, 22, 50], span); renderer.toneMappingExposure = 1.0; bloom.strength = .55; sunDisc.visible = true; }
    resetMon();
  }
  function resetMon(awake = false) { mon.scale.setScalar(1); mon.rotation.set(0, 0, 0); mon.body.position.set(0, 0, 0); mon.torso.rotation.set(0, 0, 0); mon.head.rotation.set(0, 0, 0); mon.head.position.set(0, 5.0, 1.5); mon.head.visible = true;
    mon.jaw.rotation.set(0, 0, 0); mon.arms.forEach(a => a.rotation.set(0, 0, 0)); wake(awake ? 1 : 0); }
  function wake(k) { const c = new THREE.Color(0x111111).lerp(new THREE.Color().setRGB(.6, 3.2, 3.6), k); eyeM.color.copy(c); glowM.emissive.copy(new THREE.Color(0x000000).lerp(new THREE.Color(0x4ae0ff), k)); }
  // monster pose: x,z in yard coords
  function M(x, z, yaw, { awake = 1, jaw = .35, hunch = .25, hx = 0, hy = 0, hz = 0, armL = 0, armR = 0, sway = 0, t = 0, headY = null } = {}) {
    mon.visible = true; mon.position.set(x + X0, 0, z); mon.rotation.y = yaw; wake(awake);
    mon.torso.rotation.x = hunch; mon.head.rotation.set(hx, hy, hz); mon.jaw.rotation.x = jaw;
    mon.arms[0].rotation.x = armL + Math.sin(t * 2) * sway; mon.arms[1].rotation.x = armR + Math.sin(t * 2 + 1) * sway;
    if (headY !== null) mon.head.position.y = headY;
  }
  const HP = (dx = 0, dy = 0, dz = 0) => { mon.updateMatrixWorld(true); const v = new THREE.Vector3(); mon.head.localToWorld(v.set(0, 1.7, 2.2)); return [v.x - X0 + dx, v.y + dy, v.z + dz]; };
  const cut = (t, D, ...fs) => { const n = fs.length, i = Math.min(n - 1, Math.floor(t / D * n)); fs[i]((t / D * n) - i); };
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const HX = (h, x, z, yaw, bob = 0) => { h.visible = true; h.position.set(x + X0, Math.abs(Math.sin(bob)) * .5, z); h.rotation.set(0, yaw, 0); h.arms[0].rotation.z = 0; h.arms[1].rotation.z = 0; h.headG.rotation.set(0, 0, 0); if (h.shovel) h.shovel.visible = false; };
  const DX = 3, DZ = 6, SX = -4, SZ = 5;      // where Dex and his sister stand
  const hookFace = (t, q, j = 0) => { SNOW(true, [0, 10, MZ], 30); M(0, MZ, 0, { awake: 1, jaw: .45 + .25 * Math.abs(Math.sin(t * 4)), hunch: .35, hx: .15, hz: Math.sin(t * 2) * .08, armL: -.5, armR: -.4 });
    cam(v3(HP(1.6, .2, 8.5 + j), HP(.8, .1, 6.6 + j), ease(q)), HP(0, -.9, 0)); };

  return {
    hook(t, D) { cut(t, D,
      q => hookFace(t, q),
      q => { SNOW(true, [0, 0, MZ], 30); show(dex); place(dex, DX + 3, DZ, Math.PI + .3); dex.face('shock'); HD(dex).rotation.x = -.5;
        M(0, MZ, 0, { awake: 1, jaw: .6, hunch: .3 + .15 * ease(q), hx: .3, armL: -.9 - .3 * q, armR: -.7 - .4 * q }); cam(v3([-3, 1.4, 17], [-2.4, 1.5, 15], q), L(1, 8.5, MZ)); },
      q => { SNOW(true, [0, 0, MZ], 30); M(0, MZ, 0, { awake: 1, jaw: .7, hunch: .4, hx: .2, armL: -1.1, armR: -1.2 + .2 * Math.sin(t * 6) }); mon.updateMatrixWorld(true);
        const w = new THREE.Vector3(); mon.arms[1].localToWorld(w.set(2.6, -4.8, 4.4)); cam([w.x - X0 + 3.5, w.y + 1.4, w.z + 4.5], [w.x - X0, w.y - .3, w.z]); }); },
    rule(t, D) { const { a, b } = C; cut(t, D,
      q => { SNOW(false, [0, 0, 10]); show(a); const h = helpers[0]; const z = lerp(6, 10, q); HX(h, -2, z, 0, t * 5); h.arms.forEach(r => r.rotation.z = 0); place(a, 1.6, z + .8, 0); walk(a, t * 7, .5); a.face('happy');
        cam(v3([5, 3.6, z + 10], [4.2, 3.4, z + 9], q), [0, 3, z]); },
      q => { SNOW(false, [0, 0, 10]); show(b); const h = helpers[1]; HX(h, 4, 12, -H + .3, 0); h.shovel.visible = true; h.arms[1].rotation.x = -.4 + Math.sin(t * 8) * .5; h.position.y = Math.abs(Math.sin(t * 8)) * .2;
        place(b, -.5, 12.5, .7); b.face('grin'); idle(b, t); RA(b).rotation.x = -2.6; cam(v3([3, 4.4, 26], [2.8, 4.5, 24.5], q), [1.6, 3.4, 12.5]); }); },
    cute(t, D) { const { a, b, c, d } = C; cut(t, D,
      q => { SNOW(false, [0, 0, 12]); show(a, b, c, d); [[a, -6], [b, -1], [c, 4], [d, 9]].forEach(([k, x], i) => { place(k, x - 1.6, 14, 0); idle(k, t + i); k.face(i % 2 ? 'grin' : 'happy'); HX(helpers[i], x + .6, 14, 0, t * 6 + i); helpers[i].arms[i % 2].rotation.z = (i % 2 ? 1 : -1) * (.6 + .5 * Math.sin(t * 9 + i)); });
        cam(v3([1, 4.2, 31], [1, 4.4, 28], q), [1.5, 3.2, 14]); },
      q => { SNOW(false, [0, 0, 12]); show(c); place(c, -1.2, 12, H); c.face('happy'); LA(c).rotation.x = RA(c).rotation.x = -1.4; LA(c).rotation.z = .5; RA(c).rotation.z = -.5;
        HX(helpers[2], .9, 12, -H, 0); helpers[2].arms.forEach((r, i) => r.rotation.y = (i ? -1 : 1) * .9); helpers[2].headG.rotation.z = .2 * Math.sin(t * 4); cam(v3([1, 4.4, 23], [1, 4.5, 21.5], q), [0, 3.6, 12]); }); },
    mine(t, D) { show(dex); cut(t, D,
      q => { SNOW(false, [0, 0, MZ], 30); M(0, MZ, 0, { awake: 0, jaw: .05, hunch: .2, armL: -.4, armR: -.4 }); mon.head.visible = false; place(dex, 5, 3, -.5); dex.face('grin'); RA(dex).rotation.x = -2.2 + .3 * Math.sin(t * 9); RA(dex).rotation.z = .9; idle(dex, t);
        cam(v3([12, 4, 14], [11.2, 4.1, 12.8], q), L(2.5, 5, MZ + 2)); },
      q => { SNOW(false, [0, 0, 3], 20); M(4, 6, -.4, { awake: 0, jaw: .4, hunch: 0, hx: -.15 }); mon.body.visible = true; mon.torso.rotation.x = 0;
        // show only the head lying on the snow: put the whole monster under the ground but the head
        mon.body.position.y = -10.4; cam(v3(HP(-1.5, .6, 5), HP(-1.2, .5, 4.2), q), HP(0, -.8, 0)); },
      q => { SNOW(false, [0, 0, MZ], 30); M(0, MZ, 0, { awake: 0, jaw: .05, hunch: .2, armL: -.4, armR: -.4 }); mon.head.visible = false; mon.updateMatrixWorld(true);
        const w = new THREE.Vector3(); mon.arms[0].localToWorld(w.set(-2.6, -4.9, 4.4)); cam([w.x - X0 - 2.5, w.y + 1.0, w.z + 4.5], [w.x - X0, w.y - .4, w.z]); }); },
    head(t, D) { show(dex, sis); cut(t, D,
      q => { SNOW(false, [0, 0, MZ], 30); M(0, MZ, 0, { awake: 0, jaw: .05, hunch: .2, armL: -.4, armR: -.4 }); mon.head.visible = false; place(dex, 0, 2.8, Math.PI); dex.face('worried');
        dex.body.position.y = Math.abs(Math.sin(t * 7)) * 1.4; LA(dex).rotation.x = RA(dex).rotation.x = -3; cam([6, 4, 15], [0, 7, MZ + 2]); },
      q => { SNOW(false, [0, 0, MZ], 30); M(0, MZ, 0, { awake: 0, jaw: .05, hunch: .2, armL: -.4, armR: -.4, headY: lerp(8.5, 5.4, ease(q)) }); ladder.visible = true; ladder.position.set(X0 + 4.6, 0, MZ + 2); ladder.rotation.set(0, -.4, .12);
        place(sis, 4.4, MZ + 2.4, -H - .2, 8.6); sis.face('smug'); LA(sis).rotation.x = RA(sis).rotation.x = -2.6 + ease(q) * .8; LA(sis).rotation.z = .3;
        cam(v3([10, 9, 14], [9, 9.4, 12.5], q), L(1.6, 11, MZ)); },
      q => { SNOW(false, [0, 0, MZ], 30); M(0, MZ, 0, { awake: 0, jaw: .05, hunch: .2, armL: -.4, armR: -.4 }); ladder.visible = true; ladder.position.set(X0 + 4.6, 0, MZ + 2); ladder.rotation.set(0, -.4, .12);
        place(sis, 4.4, MZ + 2.4, -.4, 8.6); sis.face('grin'); RA(sis).rotation.x = -2.9; cam(v3([9, 12, 12], [8.4, 12, 11], q), L(2.2, 11.6, MZ + 1)); }); },
    sunset(t, D) { show(dex, sis); cut(t, D,
      q => { SNOW(true, [0, 0, MZ], 35); M(0, MZ, 0, { awake: 0, jaw: .05, hunch: .2, armL: -.4, armR: -.4 }); place(dex, DX, DZ, Math.PI); place(sis, SX, SZ, Math.PI + .3); idle(dex, t); idle(sis, t + 1);
        cam(v3([16, 4, 26], [14, 4.5, 24], q), L(-6, 8, MZ)); },
      q => { SNOW(true, [0, 8, MZ], 30); const k = ease(q * 2.2); M(0, MZ, 0, { awake: k > .3 ? (Math.sin(t * 60) > 0 || k > .9 ? k : .2) : 0, jaw: .05 + .3 * k, hunch: .25, hx: .1 }); cam(v3(HP(0, .4, 5.2), HP(0, .4, 3.8), q), HP(0, .3, 0)); }); },
    order(t, D) { cut(t, D,
      q => { SNOW(true, [0, 0, MZ], 30); show(dex); M(0, MZ, 0, { awake: 1, jaw: .3, hunch: .3, hx: .3, armL: -.6, armR: -.5, sway: .05, t }); place(dex, DX, DZ, yawTo(DX, DZ, 0, MZ)); dex.face('angry');
        RA(dex).rotation.x = -2.9 + .15 * Math.sin(t * 12); RA(dex).rotation.z = -.2; cam(v3([DX - .6, 4.6, DZ - 6.5], [DX - .5, 4.6, DZ - 5.7], q), [DX, 4.6, DZ]); },
      q => { SNOW(true, [0, 6, MZ], 30); M(0, MZ, 0, { awake: 1, jaw: .35, hunch: .45, hx: .5, armL: -.7, armR: -.6 }); cam([DX + 3, 1.6, DZ + 2], HP(0, -1, 0)); },
      q => { SNOW(true, [0, 6, MZ], 30); M(0, MZ, 0, { awake: 1, jaw: .2 + .1 * Math.sin(t * 3), hunch: .4, hx: .45, hz: .15, armL: -.6, armR: -.6 }); cam(v3(HP(2, -1.6, 5), HP(1.6, -1.2, 4), q), HP(0, -.2, 0)); }); },
    turn(t, D) { show(sis, dex); cut(t, D,
      q => { SNOW(true, [0, 6, MZ], 30); const k = ease(q); M(0, MZ, -k * .45, { awake: 1, jaw: .3, hunch: .4, hx: .35, hy: -k * .5, armL: -.6, armR: -.6 }); cam([7, 5, 10], HP(0, -.5, 0)); },
      q => { SNOW(true, [0, 0, SZ], 25); place(sis, SX, SZ, yawTo(SX, SZ, 0, MZ)); sis.face('neutral'); HD(sis).rotation.x = -.45; M(0, MZ, -.45, { awake: 1, jaw: .3, hunch: .5, hx: .55, hy: -.5 });
        cam(v3([SX + 3.2, 3.2, SZ - 7], [SX + 2.8, 3.3, SZ - 6.2], q), [SX, 4.4, SZ]); }); },
    smile(t, D) { cut(t, D,
      q => { SNOW(true, [0, 0, SZ], 25); show(sis); place(sis, SX, SZ, yawTo(SX, SZ, DX, DZ)); sis.face('smug'); idle(sis, t); cam(v3([SX + 4, 4.5, SZ + 1.2], [SX + 3.4, 4.5, SZ + 1], q), [SX, 4.4, SZ]); },
      q => { SNOW(true, [0, 0, SZ], 25); show(sis, dex); place(sis, SX, SZ, yawTo(SX, SZ, DX, DZ)); sis.face('grin'); RA(sis).rotation.x = -1.6; RA(sis).rotation.z = .1; place(dex, DX, DZ, yawTo(DX, DZ, SX, SZ)); dex.face('shock');
        M(0, MZ, -.3, { awake: 1, jaw: .5, hunch: .5, hx: .4 }); cam([SX - 7, 7.5, SZ + 12], [DX - 2, 4.5, DZ - 2]); }); },
    twist(t, D) { cut(t, D,
      q => { SNOW(true, [0, 4, MZ], 30); const k = ease(q); M(0, lerp(MZ, MZ + 3, k), .25, { awake: 1, jaw: .4 + .4 * k, hunch: .3 + .5 * k, hx: .1, armL: -1 - .9 * k, armR: -1.1 - .9 * k }); 
        cam([DX, 4.2, DZ + 1], HP(0, -1.5, 0)); },
      q => { SNOW(true, [0, 0, 10], 40); show(dex); const z = lerp(10, 22, q); place(dex, 3, z, 0); run(dex, t * 13); dex.face('cry'); M(0, z - 9, 0, { awake: 1, jaw: .7, hunch: .7, hx: -.1, armL: -1.6 + Math.sin(t * 9) * .4, armR: -1.6 - Math.sin(t * 9) * .4 });
        cam([10, 3.5, z + 14], [2, 5, z - 3]); }); },
    proud(t, D) { cut(t, D,
      q => { SNOW(false, [0, 0, MZ], 30); show(dex, sis); M(0, MZ, 0, { awake: 0, jaw: .1, hunch: .2, armL: -.4, armR: -.4 }); place(dex, 3.2, 4, .15); place(sis, -3.2, 4, -.15); dex.face('grin'); sis.face('happy');
        LA(dex).rotation.x = RA(dex).rotation.x = -2.9; LA(sis).rotation.x = -2.9; idle(sis, t); dex.body.position.y = Math.abs(Math.sin(t * 6)) * .4; cam(v3([0, 4.5, 24], [0, 5, 21], q), [0, 7.5, MZ]); },
      q => { SNOW(false, [0, 8, MZ], 30); M(0, MZ, 0, { awake: 0, jaw: .12, hunch: .2, armL: -.4, armR: -.4 }); cam(v3([-6, 1.2, 8], [-5, 1.4, 7], q), L(0, 10, MZ)); }); },
    closer(t, D) { cut(t, D,
      q => { SNOW(true, [0, 0, MZ], 30); show(dex); M(0, MZ, 0, { awake: 1, jaw: .4, hunch: .3, hx: .3, armL: -.6, armR: -.5 }); place(dex, DX, DZ, yawTo(DX, DZ, 0, MZ)); dex.face('angry');
        LA(dex).rotation.x = RA(dex).rotation.x = -1.5; cam([DX + 7, 3, DZ + 7], [DX - 2, 6, DZ - 4]); },
      q => { SNOW(true, [0, 4, MZ], 30); show(dex); const k = ease(q); M(0, MZ + k * 2, 0, { awake: 1, jaw: .3 + .3 * k, hunch: .4 + .55 * k, hx: .4 + .3 * k, armL: -.7 - .3 * k, armR: -.7 - .4 * k }); place(dex, DX - 1, DZ, Math.PI + .1); dex.face('shock');
        cam([DX + 12, 3.5, DZ + 2], [DX - 2.5, 6.5, DZ - 2.5]); }); },
    chase(t, D) { cut(t, D,
      q => { SNOW(true, [0, 0, 10], 40); show(dex); const z = lerp(4, 16, q); place(dex, -8, z, .2); run(dex, t * 13); dex.face('cry'); M(-10, z - 9, .2, { awake: 1, jaw: .7, hunch: .7, armL: -1.6 + Math.sin(t * 9) * .4, armR: -1.6 - Math.sin(t * 9) * .4 });
        cam([-1, 2.2, z + 9], [-9, 5.5, z - 4]); },
      q => { SNOW(true, [0, 0, 0], 40); show(dex); place(dex, 8, 2, .9, 0); dex.face('worried'); HD(dex).rotation.y = -.8; M(-2, -12, .3, { awake: 1, jaw: .4, hunch: .5, hx: .3 });
        cam([14, 4, 12], [4, 5, -4]); }); },
    last(t, D) { show(dex); cut(t, D,
      q => { SNOW(true, [0, 0, 20], 40); const x = lerp(-10, 10, q); place(dex, x, 22, H); run(dex, t * 13); dex.face('cry'); M(x - 9, 20, H, { awake: 1, jaw: .6, hunch: .6, armL: -1.4 + Math.sin(t * 9) * .3, armR: -1.4 - Math.sin(t * 9) * .3 });
        cam([x + 2, 5, 46], [x - 4, 6, 21]); },
      q => hookFace(t, q, 3)); },
  };
}
