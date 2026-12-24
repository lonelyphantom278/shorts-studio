// Story: in this town, if you miss the 7:00 school bus, the 7:01 bus comes for you.
// Theo has never been late. One morning his alarm doesn't ring, the yellow bus leaves without him, and an old grey bus stops.
// The Driver (gaunt, far too tall, arms that bend in three places, a grin full of teeth, headlight eyes) says "Late again, Theo."
// twist: every seat on the bus is filled with Theo: every morning he thought was his first time late. Loop: tomorrow the alarm won't ring again.
// Sets: the engine street on a bright early morning, two buses built here (yellow + old grey with a real interior), the bedroom in daylight, the hallway.
export const cast = { theo: 'theo', mom: 'mom', pip: 'pip', zoe: 'zoe',
  c0: 'theo', c1: 'theo', c2: 'theo', c3: 'theo', c4: 'theo', c5: 'theo', c6: 'theo', c7: 'theo', c8: 'theo', c9: 'theo' };
const COPIES = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9'];
let busY, busG, drv, eyeM, clock, clockFace, clockTex = {}, stopSign, packs = {}, nightstand;

export async function setup(E) {
  const { THREE, scene, std, basic, box, canvasTex, hash, room, C } = E;
  const V = a => new THREE.Vector3(...a);
  const Y = new THREE.Vector3(0, 1, 0);
  const ball = (g, p, r, mat, s = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat); m.position.set(...p); m.scale.set(...s); m.castShadow = true; g.add(m); return m; };
  const coneAt = (g, base, tip, r, mat, seg = 6) => { const A = V(base), B = V(tip), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.ConeGeometry(r, d.length(), seg), mat);
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.castShadow = true; g.add(m); return m; };
  const seg = (parent, len, r0, r1, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 12), mat); m.position.y = -len / 2; m.castShadow = true; parent.add(m); return m; };

  // ================= BUSES (local: front = +x, door on +z side, floor y = 2.2) =================
  function makeBus(old) {
    const g = new THREE.Group(); scene.add(g);
    const L = 30, Wd = 8, F = 2.2, hw = Wd / 2;
    const body = std(old ? 0x8c9196 : 0xf2b416, { roughness: old ? .85 : .45, metalness: old ? .05 : .15 });
    const trim = std(old ? 0x34373a : 0x1a1a1a, { roughness: .6 });
    const glassM = new THREE.MeshStandardMaterial({ color: old ? 0x7d8c84 : 0xa8c4d4, transparent: true, opacity: old ? .24 : .28, roughness: .1, metalness: .3, depthWrite: false, side: THREE.DoubleSide });
    box(L, .4, Wd - .2, std(0x4a4e52), 0, F - .2, 0, g);                       // floor
    box(L, 1.2, Wd - .6, trim, 0, 1.4, 0, g, false);                            // chassis
    box(L, 4.8, .3, body, 0, 3.6, -hw, g);                                      // -z side lower
    box(26.2, 4.8, .3, body, -1.9, 3.6, hw, g); box(.8, 4.8, .3, body, 14.6, 3.6, hw, g);   // +z side lower (door gap 11.2..14.2)
    for (const s of [-1, 1]) box(L, 1.6, .3, body, 0, 10.2, s * hw, g);         // top band
    for (const s of [-1, 1]) for (let x = -15; x <= 15.01; x += 3.6) { if (s > 0 && x > 11) continue; box(.45, 3.8, .35, body, Math.min(x, 14.8), 7.8, s * hw, g); }
    for (const x of [11.2, 14.2]) box(.35, 7.4, .4, trim, x, F + 3.7, hw, g);    // door frame
    const g1 = new THREE.Mesh(new THREE.PlaneGeometry(L, 3.6), glassM); g1.position.set(0, 7.8, -hw); g.add(g1);
    const g2 = new THREE.Mesh(new THREE.PlaneGeometry(26.2, 3.6), glassM); g2.position.set(-1.9, 7.8, hw); g.add(g2);
    box(L + .3, .5, Wd + .3, std(old ? 0x9a9ea2 : 0xf6f0dc, { roughness: .6 }), 0, 11.2, 0, g);   // roof
    // front
    box(.3, 4.8, Wd, body, 15, 3.6, 0, g); box(.3, 1.6, Wd, body, 15, 10.2, 0, g); box(.35, 3.6, .3, body, 15, 7.8, 0, g);
    const ws = new THREE.Mesh(new THREE.PlaneGeometry(Wd, 3.6), glassM); ws.position.set(15, 7.8, 0); ws.rotation.y = Math.PI / 2; g.add(ws);
    const signT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = old ? '#120c04' : '#f2b416'; c.fillRect(0, 0, w, h);
      c.fillStyle = old ? '#ffb830' : '#111'; c.font = `bold ${old ? 104 : 78}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(old ? '7:01' : 'SCHOOL BUS', w / 2, h / 2 + 4); });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), old ? new THREE.MeshBasicMaterial({ map: signT, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: signT }));
    sign.position.set(15.2, 10.2, 0); sign.rotation.y = Math.PI / 2; g.add(sign);
    // back
    box(.3, 9.8, Wd, body, -15, 6.1, 0, g);
    for (const s of [-1, 1]) box(.3, .9, .9, basic(0xd01818), -15.2, 4.2, s * 3, g);
    // hood, grill, headlights, bumper
    box(4.2, 3.2, 6.6, body, 17.1, 3.6, 0, g); box(.2, 2.2, 3.4, trim, 19.25, 3.6, 0, g);
    for (let i = 0; i < 5; i++) box(.25, .12, 3.2, std(old ? 0x55585a : 0xc8c8c8, { metalness: .6 }), 19.3, 2.8 + i * .4, 0, g, false);
    const lights = [];
    for (const s of [-1, 1]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(.6, 16, 10), basic(old ? 0xffe9a0 : 0xffffff, { toneMapped: !old })); hl.scale.set(.5, 1, 1); hl.position.set(19.2, 4.2, s * 2.55); g.add(hl); lights.push(hl);
      box(.3, 1.5, 1.5, trim, 19.1, 4.2, s * 2.55, g, false); }
    box(.6, .8, Wd, trim, 19.4, 1.8, 0, g);
    // stripes / rust
    if (!old) for (const y of [2.6, 5.2]) { box(L, .25, .05, trim, 0, y, -hw - .17, g, false); box(26.2, .25, .05, trim, -1.9, y, hw + .17, g, false); }
    if (old) { const rust = std(0x6a3f22, { roughness: 1 }); for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1; const x = -14 + hash(i * 3.3) * 24;
      if (s > 0 && x > 10.5) continue; box(.8 + hash(i) * 1.6, .4 + hash(i + 5) * .9, .05, rust, x, 1.8 + hash(i + 9) * 3.6, s * (hw + .17), g, false); } }
    // wheels
    const wheels = [];
    for (const x of [-9.5, 9.4]) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(x, 1.8, s * (hw - .1)); g.add(w);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 1.2, 22), std(0x161616, { roughness: .9 })); t.rotation.x = Math.PI / 2; t.castShadow = true; w.add(t);
      const hb = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 1.25, 10), std(old ? 0x6a6a64 : 0xbcbcbc, { metalness: .6, roughness: .4 })); hb.rotation.x = Math.PI / 2; w.add(hb); wheels.push(w); }
    // folding door (two panels hinged at x=11.2 and x=14.2)
    const doors = [];
    for (const [px, dir] of [[11.2, 1], [14.2, -1]]) { const p = new THREE.Group(); p.position.set(px, F, hw); g.add(p);
      box(1.5, 7.2, .12, trim, dir * .75, 3.6, 0, p); const dg = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 5.4), glassM); dg.position.set(dir * .75, 4.2, .08); p.add(dg); p.userData.dir = dir; doors.push(p); }
    box(3, .5, 1.6, trim, 12.7, 1.0, hw - .8, g); box(3, .5, 1.2, trim, 12.7, 1.6, hw - 1.9, g);   // steps
    // interior: seats (5 rows x 2), driver seat, dashboard, steering wheel, ceiling lights
    const seatM = std(old ? 0x5a4a3a : 0x2f5a8a, { roughness: .7 });
    const rows = [7.5, 3.7, -.1, -3.9, -7.7, -11.5];
    for (const x of rows) for (const s of [-1, 1]) { box(2.2, .6, 3.0, seatM, x, 3.7, s * 2.3, g); box(.45, 2.0, 3.0, seatM, x - 1.3, 4.8, s * 2.3, g); box(.3, 1.4, .3, trim, x, 2.9, s * 2.3, g, false); }
    box(2.4, .6, 2.6, seatM, 10.5, 3.7, -2.3, g); box(.45, 4.0, 2.6, seatM, 9.2, 5.8, -2.3, g);
    box(1.4, 1.6, Wd - .6, trim, 14.2, 5.2, 0, g);
    const sw = new THREE.Group(); sw.position.set(13.9, 6.6, -2.3); sw.rotation.z = .55; g.add(sw);
    const tor = new THREE.Mesh(new THREE.TorusGeometry(1.0, .12, 8, 24), std(0x1a1a1a)); tor.rotation.y = Math.PI / 2; sw.add(tor);
    box(.2, .2, 1.8, std(0x1a1a1a), 0, 0, 0, sw, false); box(.8, .2, .2, std(0x1a1a1a), .5, -.4, 0, sw, false);
    const lampM = basic(old ? 0xd8f0c8 : 0xfff6dc); for (const x of [-10, -3, 4, 10]) box(2.4, .1, .6, lampM, x, 10.85, 0, g, false);
    const light = new THREE.PointLight(old ? 0xd8f0d0 : 0xfff2dc, 0, 40, 1.4); light.position.set(0, 9.8, 0); g.add(light);
    const light2 = new THREE.PointLight(old ? 0xd8f0d0 : 0xfff2dc, 0, 30, 1.4); light2.position.set(10, 9.5, 0); g.add(light2);
    g.userData = { doors, wheels, light, light2, lights, rows };
    return g;
  }
  busY = makeBus(false); busG = makeBus(true);

  // ================= THE DRIVER =================
  // gaunt, far too tall, uniform + cap, arms bending in three places with long clawed fingers, headlight eyes, a wide grin of needle teeth.
  const skin = std(0xa9aca2, { roughness: .55 }), uni = std(0x2b3550, { roughness: .8 }), pants = std(0x232838, { roughness: .8 }), shoe = std(0x111111, { roughness: .3 });
  const clawM = std(0x2a2620, { roughness: .35, metalness: .2 }), toothM = std(0xf2eedc, { roughness: .4 }), mouthIn = std(0x2a0608, { roughness: .9 }), gold = std(0xd8b04a, { metalness: .6, roughness: .35 });
  const sockM = std(0x14100e, { roughness: .5 });
  eyeM = new THREE.MeshBasicMaterial({ color: 0xfff0a0, toneMapped: false });
  drv = new THREE.Group(); scene.add(drv);
  drv.legs = [-1, 1].map(s => { const hip = new THREE.Group(); hip.position.set(s * .85, 6.85, 0); drv.add(hip); seg(hip, 3.4, .4, .32, pants);
    const knee = new THREE.Group(); knee.position.y = -3.4; hip.add(knee); ball(knee, [0, 0, 0], .38, pants); seg(knee, 3.2, .3, .22, pants);
    box(.8, .45, 2.0, shoe, 0, -3.25, .6, knee); hip.knee = knee; return hip; });
  const up = new THREE.Group(); up.position.set(0, 6.85, 0); drv.add(up); drv.up = up;
  box(2.2, 1.2, 1.3, pants, 0, .3, 0, up);
  box(2.0, 1.6, 1.2, uni, 0, 1.6, 0, up); box(2.6, 1.8, 1.4, uni, 0, 3.2, 0, up); box(3.1, .8, 1.5, uni, 0, 4.4, 0, up);
  box(.6, 2.2, .05, std(0xd8d8cc), 0, 3.3, .72, up); box(.25, 1.8, .06, std(0x7a1a1a), 0, 3.2, .76, up);
  box(.55, .55, .06, gold, -.9, 3.8, .73, up);
  for (let i = 0; i < 3; i++) ball(up, [.55, 1.4 + i * .75, .64], .09, gold);
  for (let i = 0; i < 5; i++) coneAt(up, [0, 1.2 + i * .8, -.6], [0, 1.45 + i * .8, -1.15], .16, skin);   // spine spikes through the jacket
  const neck = new THREE.Group(); neck.position.set(0, 4.7, .15); up.add(neck); drv.neck = neck;
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(.26, .34, 1.7, 12), skin); m.position.y = .85; m.castShadow = true; neck.add(m); }
  const head = new THREE.Group(); head.position.set(0, 1.6, .1); neck.add(head); drv.head = head;
  ball(head, [0, .55, 0], 1.0, skin, [.95, 1.3, 1.0]);
  ball(head, [0, -.35, .12], .82, skin, [1.12, .72, .95]);
  box(1.8, .56, .55, mouthIn, 0, -.25, .62, head);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) { const u = i / 14, x = (u - .5) * (1.7 - r * .3), z = .95 - r * .14 - x * x * .32;
    const lu = (.3 + hash(i * 1.7 + r) * .14) * (1 - r * .25); const t = new THREE.Mesh(new THREE.ConeGeometry(.065, lu, 4), toothM); t.position.set(x, -.03 - lu / 2, z); t.rotation.x = Math.PI; head.add(t);
    const ld = (.26 + hash(i * 2.9 + r) * .12) * (1 - r * .25); const b = new THREE.Mesh(new THREE.ConeGeometry(.06, ld, 4), toothM); b.position.set(x * .96, -.5 + ld / 2, z - .02); head.add(b); }
  for (const s of [-1, 1]) coneAt(head, [s * .9, -.25, .55], [s * 1.1, .05, .35], .08, mouthIn, 4);   // grin corners stretched up
  for (const [ex, ey, r] of [[-.42, .55, .25], [.42, .55, .25], [-.3, 1.0, .11], [.3, 1.0, .11]]) {
    const so = new THREE.Mesh(new THREE.SphereGeometry(r * 1.4, 16, 10), sockM); so.position.set(ex, ey, .78); so.scale.set(1, .8, .5); head.add(so);
    const e = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), eyeM); e.position.set(ex, ey, .86); head.add(e);
    const pu = new THREE.Mesh(new THREE.BoxGeometry(r * .25, r * 1.2, .05), basic(0x100800)); pu.position.set(ex, ey, .86 + r * .98); head.add(pu); }
  { const capM = std(0x1f2a44, { roughness: .7 }); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(1.05, .98, .6, 20), capM); c1.position.set(0, 1.62, -.02); c1.castShadow = true; head.add(c1);
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.08, .22, 20), capM); c2.position.set(0, 1.98, -.02); head.add(c2);
    const vi = box(1.7, .1, .85, std(0x101420, { roughness: .3 }), 0, 1.38, .95, head); vi.rotation.x = .18; box(.45, .35, .06, gold, 0, 1.68, 1.02, head); }
  drv.arms = [-1, 1].map(s => { const sh = new THREE.Group(); sh.position.set(s * 1.65, 4.4, 0); up.add(sh); ball(sh, [0, 0, 0], .52, uni);
    seg(sh, 3.0, .32, .26, uni); const e1 = new THREE.Group(); e1.position.y = -3.0; sh.add(e1); ball(e1, [0, 0, 0], .3, skin);
    seg(e1, 2.8, .22, .18, skin); const e2 = new THREE.Group(); e2.position.y = -2.8; e1.add(e2); ball(e2, [0, 0, 0], .24, skin);
    seg(e2, 2.4, .18, .15, skin); const wr = new THREE.Group(); wr.position.y = -2.4; e2.add(wr);
    box(.55, .7, .3, skin, 0, -.3, 0, wr);
    const fingers = []; for (let f = 0; f < 4; f++) { const fg = new THREE.Group(); fg.position.set((f - 1.5) * .15, -.62, 0); wr.add(fg);
      seg(fg, 1.1, .06, .05, skin); coneAt(fg, [0, -1.05, 0], [0, -1.7, .14], .065, clawM, 5); fingers.push(fg); }
    const th = new THREE.Group(); th.position.set(-s * .3, -.4, .1); wr.add(th); seg(th, .7, .06, .05, skin); coneAt(th, [0, -.68, 0], [0, -1.1, .1], .06, clawM, 5); fingers.push(th);
    sh.e1 = e1; sh.e2 = e2; sh.wr = wr; sh.fingers = fingers; sh.side = s; return sh; });

  // ================= backpacks (every Theo) =================
  const packM = std(0xd8402a, { roughness: .7 }), packD = std(0x8a2418, { roughness: .7 });
  for (const k of ['theo', ...COPIES]) { const p = new THREE.Group(); C[k].J.Torso.add(p);
    box(1.6, 1.8, .8, packM, 0, 0, 0, p); box(1.3, .8, .25, packD, 0, -.4, .52 * (k === 'theo' ? -1 : 1), p, false);   // front pocket on the outside
    box(1.62, .15, .82, std(0xf0c040), 0, .55, 0, p, false); packs[k] = p; }

  // ================= bedroom: nightstand + alarm clock (digital) =================
  nightstand = new THREE.Group(); nightstand.position.set(-.6, 0, -9); room.add(nightstand);
  box(2.4, 2.2, 2.2, std(0x7a5a3a), 0, 1.1, 0, nightstand);
  clock = new THREE.Group(); clock.position.set(0, 2.2, .2); nightstand.add(clock);
  box(1.5, .95, .8, std(0x2a2a30, { roughness: .4 }), 0, .48, 0, clock); box(.3, .1, .3, std(0xbcbcbc, { metalness: .6 }), .4, 1.0, 0, clock, false);
  for (const tm of ['6:58', '6:59', '7:00', '7:01', '7:02', '']) clockTex[tm] = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#100404'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ff3a2a'; c.font = 'bold 96px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tm, w / 2, h / 2 + 4); });
  clockFace = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .65), new THREE.MeshBasicMaterial({ map: clockTex['6:58'], toneMapped: false })); clockFace.position.set(0, .5, .41); clock.add(clockFace);

  // ================= bus stop sign =================
  stopSign = new THREE.Group(); stopSign.position.set(47, .35, -11.6); scene.add(stopSign);
  box(.3, 9, .3, std(0x8a8a8a, { metalness: .5 }), 0, 4.5, 0, stopSign);
  const stT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1f5fb8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#fff'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.fillText('BUS', w / 2, 92); c.fillText('STOP', w / 2, 152);
    c.fillRect(70, 180, 116, 40); c.fillStyle = '#1f5fb8'; c.fillRect(80, 186, 30, 16); c.fillRect(120, 186, 30, 16); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshStandardMaterial({ map: stT, side: THREE.DoubleSide })); sp.position.set(0, 8, .2); stopSign.add(sp);
}

export function shots(E) {
  const { THREE, sky, skyMat, DAY, INSIDE, setSun, scene, renderer, bloom, street, room, hall, fdoor, outside, curtains, interiorLight, pts, hemi, sun, stars, moon,
    show, place, walk, run, idle, sit, bedPose, HD, RA, LA, LL, RL, cam, v3, ease, lerp, clamp01, C } = E;
  const { theo, mom, pip, zoe } = C;
  const PI = Math.PI;
  function base() { [busY, busG].forEach(b => { b.visible = false; b.userData.light.intensity = 0; b.userData.light2.intensity = 0; b.userData.doors.forEach(d => d.rotation.y = 0); });
    drv.visible = false; stopSign.visible = false; street.visible = false; room.visible = false; hall.visible = fdoor.visible = outside.visible = false;
    stars.visible = moon.visible = false; packs.theo.visible = true; sky.position.set(0, 0, 0); }
  // bright early morning on the street, low warm sun from the east
  function MORNING(at = [24, 0, -6], pale = 0) { DAY(); base(); street.visible = true;
    skyMat.uniforms.top.value.set(0x5ea8ee).lerp(new THREE.Color(0x9aa8b8), pale); skyMat.uniforms.bot.value.set(0xffe4c4).lerp(new THREE.Color(0xd8dce0), pale);
    setSun(new THREE.Color(0xffe2b4).lerp(new THREE.Color(0xe8eef4), pale), 2.6 - pale * .7, at, [70, 48, 30], 55);
    hemi.color.set(0xe8f0ff); hemi.groundColor.set(0x8a7a5a); hemi.intensity = 1.15 - pale * .2; scene.fog = new THREE.Fog(new THREE.Color(0xffe8d4).lerp(new THREE.Color(0xd8dce0), pale), 140, 520);
    renderer.toneMappingExposure = 1.05; bloom.strength = .3; }
  function ROOM(tm = '6:58') { DAY(); base(); room.visible = true; interiorLight(true); street.visible = false; scene.fog = null; sky.position.set(0, 0, 400);
    room.userData.winGlow.material.color.set(0xcfe8ff); curtains.forEach((c, i) => c.position.x = -5 + (i ? 3.6 : -3.6));
    hemi.intensity = 1.0; bloom.strength = .35; renderer.toneMappingExposure = 1.08; setSun(0xffe8c8, 2.2, [0, 0, 396], [-15, 34, -40], 30);
    pts[0].color.set(0xfff2e0); pts[0].intensity = 110; pts[0].distance = 45; pts[0].position.set(2, 12.5, 404);
    pts[1].color.set(0xdfeeff); pts[1].intensity = 70; pts[1].distance = 30; pts[1].position.set(-5, 8, 390);
    clockFace.material.map = clockTex[tm]; clockFace.material.needsUpdate = true; }
  function HALL() { INSIDE(); base(); hall.visible = fdoor.visible = outside.visible = true; outside.material.color.set(0xe4f2ff); fdoor.rotation.y = -1.25;
    hemi.intensity = .95; pts[0].intensity = 110; pts[1].intensity = 90; pts[2].color.set(0xeaf4ff); pts[2].intensity = 120; pts[2].distance = 30; pts[2].position.set(0, 7, 588); bloom.strength = .3; }
  // bus helpers: x = position of the bus centre on the road, facing -x (yaw PI) so its door is on the north (-z) side
  function BUS(b, x, z = -2.5, roll = 0) { b.visible = true; b.position.set(x, 0, z); b.rotation.set(0, PI, 0); b.userData.wheels.forEach(w => w.rotation.z = roll); b.updateMatrixWorld(true); }
  const BW = (b, lx, ly, lz) => { b.updateMatrixWorld(true); const v = new THREE.Vector3(lx, ly, lz); b.localToWorld(v); return [v.x, v.y, v.z]; };
  const openDoor = (b, k) => b.userData.doors.forEach(d => d.rotation.y = d.userData.dir * 1.45 * ease(k));
  const inLight = (b, I = 1) => { b.userData.light.intensity = 90 * I; b.userData.light2.intensity = 50 * I; };
  // copies sitting in the grey bus seats, facing the front, backpack on the lap
  function seatKids(b, face = 'blank', look = 0) { COPIES.forEach((k, i) => { const c = C[k]; show(c); const row = i >> 1, s = i % 2 ? 1 : -1;
    const x = b.userData.rows[row]; const p = BW(b, x, 3.55, s * 2.3); place(c, p[0], p[2], b.rotation.y + PI / 2, p[1]); sit(c);
    packs[k].position.set(0, .05, 1.15); LA(c).rotation.x = RA(c).rotation.x = -.75; c.face(face); HD(c).rotation.y = look * -s * .15; }); }
  const hideKids = () => COPIES.forEach(k => C[k].root.visible = false);
  // the Driver. a = [shoulderX, shoulderZ, elbow1X, elbow2X, wristX]
  function DRV(pos, yaw, { hunch = .3, sit = 0, hy = 0, hp = 0, ht = 0, neckF = .25, aL = [0, -.1, 0, 0, 0], aR = [0, .1, 0, 0, 0], curl = .2, eye = 1, s = 1 } = {}) {
    drv.visible = true; drv.position.set(...pos); drv.rotation.set(0, yaw, 0); drv.scale.setScalar(s);
    drv.up.rotation.set(hunch, 0, 0); drv.neck.rotation.set(neckF, 0, 0); drv.head.rotation.set(hp - hunch * .7 - neckF * .7, hy, ht);
    drv.arms.forEach(a => { const p = a.side < 0 ? aL : aR; a.rotation.set(p[0], 0, p[1]); a.e1.rotation.x = p[2]; a.e2.rotation.x = p[3]; a.wr.rotation.x = p[4] || 0; a.fingers.forEach(f => f.rotation.x = curl); });
    drv.legs.forEach(l => { l.rotation.x = -PI / 2 * sit - (sit ? .55 : 0); l.knee.rotation.x = sit ? 2.05 : 0; });
    eyeM.color.setRGB(2.4 * eye, 2.1 * eye, 1.0 * eye); drv.updateMatrixWorld(true); }
  // seated at the wheel of the grey bus (bus local seat x=10.5, z=-2.3)
  function DRVseat(b, o = {}) { const p = BW(b, 10.5, -2.45, -2.3); DRV(p, b.rotation.y + PI / 2, { sit: 1, hunch: .62, neckF: .35,
    aL: [-1.45, -.15, 1.2, -1.5, -.3], aR: [-1.45, .15, 1.2, -1.5, -.3], curl: .6, ...o }); }
  const HW = (x, y, z) => { drv.updateMatrixWorld(true); const v = new THREE.Vector3(x, y, z); drv.head.localToWorld(v); return [v.x, v.y, v.z]; };
  const glide = (t, D, a, b, target, fov = 50) => { E.camera.fov = fov; E.camera.updateProjectionMatrix(); cam(v3(a, b, ease(t / D)), target); };

  return {
    // frame 0: bright morning street, the grey 7:01 bus stopped with its doors open, the Driver stepping out behind Theo and reaching for him
    hook(t, D) { MORNING([28, 0, -8]); BUS(busG, 40); openDoor(busG, 1); inLight(busG, .7); seatKids(busG); show(theo); const k = t / D;
      const r = Math.sin(t * 2.2) * .06;
      DRV([29, .35, -9.4], -PI / 2 + .25, { hunch: .45, hy: .1, hp: .15, aR: [-1.35 + r, .15, -.15, .1, .2], aL: [-.2, -.25, -.4, -.2, 0], curl: .35 });
      place(theo, 24, -11.4, -.6); idle(theo, t); theo.face('shock'); HD(theo).rotation.y = .9; LA(theo).rotation.x = -.3; RA(theo).rotation.x = -.3;
      glide(t, D, [10, 7.2, 7], [11.5, 7, 5], [25.5, 7, -10]); },
    rule(t, D) { HALL(); show(theo, mom); const k = t / D;
      place(theo, -2.2, 592, PI / 2 + .15); idle(theo, t); theo.face(k > .5 ? 'worried' : 'neutral'); HD(theo).rotation.x = -.2;
      place(mom, 2.4, 591.5, -PI / 2 + .55); idle(mom, t); mom.face(k > .45 ? 'angry' : 'talk');
      if (k > .45) { RA(mom).rotation.x = -1.6; RA(mom).rotation.z = .25; }
      glide(t, D, [-3, 6.5, 605], [-2.6, 6.3, 602.5], [1.2, 5, 591]); },
    stop(t, D) { MORNING([46, 0, -8]); show(theo, pip, zoe); stopSign.visible = true; const k = ease(clamp01(t / (D * .9)));
      const bx = lerp(90, 64, k); BUS(busY, bx, -2.5, -bx / 1.8);
      place(theo, 44.5, -10.5, -1.1); idle(theo, t); theo.face('happy'); LA(theo).rotation.x = -1.2; LA(theo).rotation.z = -.4; HD(theo).rotation.x = .25;  // looking at his watch
      place(pip, 48.5, -10.8, -1.4); idle(pip, t + 1); pip.face('happy'); place(zoe, 51, -11.6, -1.6); idle(zoe, t + 2); zoe.face('neutral');
      glide(t, D, [29, 7, 7], [30.5, 6.8, 5], [50, 5.5, -8]); },
    alarm(t, D) { const k = t / D; ROOM(k < .5 ? '6:59' : '7:00'); show(theo); packs.theo.visible = false;
      bedPose(theo, 0); theo.face('blank');
      glide(t, D, [-6.5, 7, 399], [-5.8, 6.4, 397.5], [1.2, 2.8, 391.5], 52); },
    missed(t, D) { MORNING([10, 0, -10]); show(theo); const k = t / D;
      const bx = lerp(2, -45, ease(k)); BUS(busY, bx, -2.5, -bx / 1.8);
      const z = lerp(-19, -11.5, ease(clamp01(k * 1.3))); place(theo, 12.7, z, .2); run(theo, t * 9); theo.face('shock'); HD(theo).rotation.y = -.6;
      glide(t, D, [24, 6.5, 5], [23, 6.3, 3.5], [11, 4.5, -14]); },
    silent(t, D) { MORNING([14, 0, -10], .55); show(theo); place(theo, 13, -11, -.15); idle(theo, t, .3); theo.face('worried'); HD(theo).rotation.y = Math.sin(t * .9) * .5;
      glide(t, D, [13, 7.5, 7], [13, 7, 3.5], [13, 4.5, -11], 50); },
    greybus(t, D) { MORNING([28, 0, -8], .25); BUS(busG, 0); const k = ease(clamp01(t / (D * .6))); const bx = lerp(78, 40, k); BUS(busG, bx, -2.5, -bx / 1.8);
      openDoor(busG, clamp01((t / D - .62) / .3)); inLight(busG, .7); seatKids(busG); show(theo);
      DRVseat(busG, { hy: -.2 });
      place(theo, 24.5, -11.5, .5); idle(theo, t); theo.face('worried');
      glide(t, D, [11, 6.2, -18], [12.5, 6.2, -17], [30, 6, -6]); },
    driver(t, D) { MORNING([28, 0, -8], .2); BUS(busG, 40); openDoor(busG, 1); inLight(busG, 1); seatKids(busG); show(theo);
      const k = ease(clamp01(t / (D * .5))); DRVseat(busG, { hy: lerp(0, -.55, k), hp: .1 });
      place(theo, 26.5, -11, 0); idle(theo, t); theo.face('shock'); HD(theo).rotation.x = -.2;
      const f = HW(0, .1, 0); glide(t, D, BW(busG, 24, 9.0, -1.2), BW(busG, 22.2, 9.0, -1.6), f, 50); },
    late(t, D) { MORNING([28, 0, -8], .2); BUS(busG, 40); openDoor(busG, 1); inLight(busG, 1); seatKids(busG);
      DRVseat(busG, { hy: -1.25, hp: .25, hunch: .62, ht: -.12 * Math.sin(t * 1.3) });
      const f = HW(0, .1, .6); const a = HW(.2, .3, 3.6), b = HW(.1, .2, 3.0);
      glide(t, D, a, b, f, 50); },
    again(t, D) { MORNING([26, 0, -10], .2); BUS(busG, 40); openDoor(busG, 1); show(theo);
      place(theo, 26.6, -11, .05); idle(theo, t); theo.face(t / D > .45 ? 'sus' : 'shock'); HD(theo).rotation.set(-.25, 0, Math.sin(t * 2) * .08);
      glide(t, D, [27.2, 7.6, -4], [27, 7.3, -5], [26.6, 4.6, -11], 55); },
    windows(t, D) { MORNING([28, 0, -8], .2); BUS(busG, 40); openDoor(busG, 1); inLight(busG, 1); seatKids(busG, 'blank'); show(theo); DRVseat(busG, { hy: -1.0 });
      place(theo, 25.5, -10.2, .5); idle(theo, t); theo.face('worried'); HD(theo).rotation.x = -.15;
      glide(t, D, [14, 7.5, -18], [15, 7.5, -17], [31, 7.5, -4], 50); },
    // inside: camera at the front of the bus looking down the aisle, every seat holds a Theo; all heads turn to the camera
    twist(t, D) { MORNING([28, 0, -8], .2); BUS(busG, 40); openDoor(busG, 1); inLight(busG, .6); const k = ease(clamp01((t - .3) / 1.0));
      seatKids(busG, k > .5 ? 'grin' : 'blank', k);
      const a = BW(busG, 14.7, 8.0, .8), b = BW(busG, 14.3, 7.8, .8), f = BW(busG, -4, 6.0, .3);
      glide(t, D, a, b, f, 60); },
    mornings(t, D) { MORNING([28, 0, -8], .2); BUS(busG, 40); openDoor(busG, 1); inLight(busG, .6); seatKids(busG, 'sad');
      HD(C.c4).rotation.x = -.15;
      const a = BW(busG, 6.0, 9.0, .5), b = BW(busG, 5.4, 8.8, .4), f = BW(busG, -.1, 6.2, -2.0);
      glide(t, D, a, b, f, 55); },
    doors(t, D) { MORNING([28, 0, -8], .2); BUS(busG, 40); const k = clamp01((t / D - .35) / .45); openDoor(busG, 1 - k); inLight(busG, 1); seatKids(busG, 'blank');
      show(theo); const p = BW(busG, 12.4, 2.2, 1.6); place(theo, p[0], p[2], busG.rotation.y - PI / 2 - .3, p[1]); idle(theo, t); theo.face('sad');
      DRVseat(busG, { hy: -1.1, hp: .15 });
      const a = BW(busG, 6.5, 8.2, .3), b = BW(busG, 7.2, 8.0, .4), f = BW(busG, 12.7, 5.2, 2.8);
      glide(t, D, a, b, f, 55); },
    last(t, D) { ROOM(t / D < .6 ? '6:58' : '6:59'); show(theo); packs.theo.visible = false; bedPose(theo, 0); theo.face('blank');
      glide(t, D, [6, 9.5, 404], [5.2, 8.6, 402.5], [2, 2.5, 392], 52); },
  };
}
