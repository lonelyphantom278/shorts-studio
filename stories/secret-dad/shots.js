// Story: in this town the number on your chest shows how many secrets you keep; at 100 you vanish. Kai's is always 0 ("I tell my dad everything"),
// Dad is at 99 and fading. Operation Spill It: Dad confesses (candy 98, scared of the neighbour's cat 97) but it keeps going back up — every time Kai
// messes up he runs and whispers it to Dad. The vase pushes Dad to 100. Twist: 99 of Dad's secrets were Kai's (Dad never told Mom). Kai tells Mom
// everything, Dad drops to 1 and stays. His last secret: the duck behind his back.
// Duck: hidden on the park bench next to Dad (line "plan"), revealed in Dad's hand in the last shot.
// Sets: engine street (house 8, sunset / night), lib.park 3800, lib.shop 4200 (CORNER SHOP), lib.livingRoom 4600.
export const cast = { kid: 'kai', dad: 'dad', mom: 'mom', n1: 'gary', n2: 'holly' };
let P, SH, L, duck, sign, bucket, cat, lamp, vase, shards = [], pops = [], dadMats = [];
const BADGE = new Map();

export async function setup(E) {
  const { THREE, scene, std, basic, lib, C, box } = E; const PI = Math.PI;
  for (const c of Object.values(C)) lib.bigHead(c, 1.2);
  const ao = E.composer.passes.find(p => p.overrideVisibility);   // sprites must not turn black in the AO pass
  if (ao) { const o = ao.overrideVisibility.bind(ao); ao.overrideVisibility = function () { o(); this.scene.traverse(obj => { if (obj.isSprite || obj.isPoints) obj.visible = false; }); }; }
  // ---------- the secret counter on every chest (the premise, readable in every shot) ----------
  for (const c of Object.values(C)) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 300; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.14), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false }));
    m.material.color.setScalar(.74); m.position.set(0, .12, .53); c.J.Torso.add(m); BADGE.set(c, { cv, tx, m, key: '' });
  }
  lib.num = (c, n, flash = 0) => {
    const b = BADGE.get(c); n = Math.max(0, Math.round(n)); const key = n + ''; b.m.visible = true; b.m.scale.setScalar(1 + .35 * Math.max(0, flash));
    if (b.key === key) return; b.key = key; const g = b.cv.getContext('2d'); g.clearRect(0, 0, 512, 300);
    const col = n === 0 ? '#3dff5a' : n <= 5 ? '#7dff3a' : n < 60 ? '#ffd21a' : '#ff2a2a';
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.shadowColor = col; g.shadowBlur = 30; rr(14, 30, 484, 240, 40); g.fillStyle = 'rgba(12,10,22,.9)'; g.fill(); g.lineWidth = 14; g.strokeStyle = col; g.stroke();
    // padlock icon
    g.shadowBlur = 18; g.lineWidth = 20; g.strokeStyle = col; g.beginPath(); g.arc(104, 128, 40, PI, 0); g.stroke(); g.fillStyle = col; rr(46, 124, 116, 98, 16); g.fill();
    g.shadowBlur = 0; g.fillStyle = 'rgba(12,10,22,.95)'; g.beginPath(); g.arc(104, 162, 14, 0, 7); g.fill(); g.fillRect(98, 166, 12, 30);
    let fs = 190; g.font = `900 ${fs}px Montserrat, Arial Black, sans-serif`; while (g.measureText(key).width > 290 && fs > 80) { fs -= 10; g.font = `900 ${fs}px Montserrat, Arial Black, sans-serif`; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#000'; g.strokeText(key, 336, 160); g.shadowBlur = 0; g.fillStyle = '#fff'; g.fillText(key, 336, 160);
    b.tx.needsUpdate = true;
  };
  // ---------- Dad fading: his own materials go see-through with a blue glow ----------
  C.dad.root.traverse(o => { if (o.isMesh && o !== BADGE.get(C.dad).m) { o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); [].concat(o.material).forEach(m => dadMats.push(m)); } });
  lib.fade = op => dadMats.forEach(m => { m.transparent = op < .99; m.opacity = op; m.depthWrite = op > .99; if (m.emissive) m.emissive.setRGB(.15 * (1 - op), .35 * (1 - op), 1.0 * (1 - op)); });
  // ---------- "+1" / "-1" pops that fly off a chest ----------
  const popTex = (s, col) => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const g = cv.getContext('2d'); g.font = '900 130px Montserrat, Arial Black, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#000'; g.strokeText(s, 128, 84); g.shadowColor = col; g.shadowBlur = 24; g.fillStyle = col; g.fillText(s, 128, 84);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const TP = popTex('+1', '#ff3a3a'), TM = popTex('-1', '#3dff5a');
  for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TP, depthTest: false, transparent: true })); s.renderOrder = 10; s.scale.set(1.6, 1, 1); s.visible = false; scene.add(s); pops.push(s); }
  lib.pop = (i, c, age, plus = true) => { const s = pops[i]; if (age < 0 || age > 1.1) return; c.root.updateMatrixWorld(true); const p = c.J.Torso.getWorldPosition(new THREE.Vector3());
    s.material.map = plus ? TP : TM; s.visible = true; s.position.set(p.x, p.y + 1.6 + age * 2.2, p.z); const k = Math.min(1, age / .12); s.scale.set(1.9 * k, 1.2 * k, 1); s.material.opacity = Math.min(1, (1.1 - age) / .3); };
  // ---------- sets ----------
  P = lib.park(3800, 0); SH = lib.shop(4200, 0, 'CORNER SHOP'); L = lib.livingRoom(4600, 0); lib.decorateStreet();
  L.clock(8, 55);
  duck = lib.duck(.55);
  sign = lib.sign('OPERATION\nSPILL IT', { pw: 2.4, ph: 1.55, w: 512, h: 330, bg: '#fff4c8', fg: '#e0203a', font: '900 88px sans-serif' }); sign.visible = false;
  // Halloween bucket (empty): orange pumpkin with a carved face and a handle
  bucket = new THREE.Group(); scene.add(bucket); bucket.visible = false;
  { const b = new THREE.Mesh(new THREE.SphereGeometry(.55, 18, 14), std(0xff7a1a, { roughness: .5 })); b.scale.set(1, .85, 1); bucket.add(b);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.42, .06, 8, 20), std(0xd85a10)); rim.rotation.x = PI / 2; rim.position.y = .42; bucket.add(rim);
    const h = new THREE.Mesh(new THREE.TorusGeometry(.42, .04, 6, 20, PI), std(0x222222)); h.position.y = .42; bucket.add(h);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.12, .18, 3), basic(0x1a0a00)); e.rotation.z = PI; e.position.set(sx * .2, .12, .5); bucket.add(e); }
    const mo = new THREE.Mesh(new THREE.BoxGeometry(.4, .08, .05), basic(0x1a0a00)); mo.position.set(0, -.15, .52); bucket.add(mo);
    for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(.25, .06, .12), basic([0xff3a7a, 0x3ab8ff, 0xffe03a, 0x7aff5a][i])); w.position.set(-.5 + i * .3, -.5, .7); bucket.add(w); w.name = 'wrap'; } }
  // the neighbour's cat on the fence: orange tabby, glowing green eyes, angry little fangs
  cat = new THREE.Group(); scene.add(cat); cat.visible = false;
  { const o = std(0xff9a3a, { roughness: .8 }), w = std(0xfff2e0), dk = std(0xc8641a);
    const body = new THREE.Mesh(new THREE.BoxGeometry(.8, .75, 1.5), o); body.position.set(0, .55, 0); body.castShadow = true; cat.add(body);
    for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(.82, .12, .2), dk); st.position.set(0, .8, -.4 + i * .4); cat.add(st); }
    const head = new THREE.Group(); head.position.set(0, 1.15, .75); cat.add(head); cat.userData.head = head;
    const hm = new THREE.Mesh(new THREE.BoxGeometry(.95, .8, .75), o); hm.castShadow = true; head.add(hm); const mz = new THREE.Mesh(new THREE.BoxGeometry(.5, .3, .2), w); mz.position.set(0, -.18, .4); head.add(mz);
    for (const sx of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(.2, .4, 4), o); ear.position.set(sx * .3, .55, 0); ear.rotation.y = PI / 4; head.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), basic(0x6aff3a)); eye.position.set(sx * .22, .08, .38); eye.scale.z = .5; head.add(eye);
      const pu = new THREE.Mesh(new THREE.BoxGeometry(.04, .16, .04), basic(0x000000)); pu.position.set(sx * .22, .08, .43); head.add(pu);
      const fang = new THREE.Mesh(new THREE.ConeGeometry(.04, .14, 4), basic(0xffffff)); fang.rotation.x = PI; fang.position.set(sx * .08, -.38, .48); head.add(fang);
      for (let k = 0; k < 2; k++) { const wh = new THREE.Mesh(new THREE.BoxGeometry(.5, .02, .02), basic(0x333333)); wh.position.set(sx * .45, -.12 + k * .08, .42); head.add(wh); } }
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(.24, .1, .05), basic(0x5a0a1a)); mouth.position.set(0, -.32, .5); head.add(mouth);
    for (const [x, z] of [[-.25, .55], [.25, .55], [-.25, -.55], [.25, -.55]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.2, .5, .2), w); l.position.set(x, .1, z); cat.add(l); }
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 1.3, 8), o); tail.position.set(0, 1.1, -.85); tail.rotation.x = -.4; cat.add(tail); cat.userData.tail = tail; }
  // living room: a floor lamp that gets knocked over, Mom's favourite vase on the table (+ its pieces)
  lamp = new THREE.Group(); L.g.add(lamp); lamp.position.set(-8, 0, 9);
  { const p = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 7, 8), std(0x333333, { metalness: .5 })); p.position.y = 3.5; lamp.add(p);
    const bs = new THREE.Mesh(new THREE.CylinderGeometry(.8, .9, .2, 16), std(0x333333)); bs.position.y = .1; lamp.add(bs);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(.8, 1.4, 1.5, 16, 1, true), std(0xffe08a, { side: THREE.DoubleSide, emissive: 0xffc860, emissiveIntensity: .6 })); sh.position.y = 7.2; lamp.add(sh); }
  vase = new THREE.Group(); L.g.add(vase);
  { const pts = [[.0, 0], [.45, .05], [.65, .5], [.6, 1.1], [.32, 1.5], [.3, 1.8], [.42, 1.95]].map(([x, y]) => new THREE.Vector2(x, y));
    const v = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), std(0xe8304a, { roughness: .25, metalness: .1 })); v.castShadow = true; vase.add(v);
    const band = new THREE.Mesh(new THREE.TorusGeometry(.64, .06, 6, 20), std(0xffd23a)); band.rotation.x = PI / 2; band.position.y = .75; vase.add(band);
    for (let i = 0; i < 5; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.4, 5), std(0x3aa83a)); const a = i * 1.25; st.position.set(Math.cos(a) * .12, 2.4, Math.sin(a) * .12); st.rotation.set(Math.sin(a) * .25, 0, Math.cos(a) * .25); vase.add(st);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), std([0xff4a7a, 0xffd23a, 0xff7a3a, 0xffffff, 0xff4a7a][i])); fl.position.set(Math.cos(a) * .3, 3.1, Math.sin(a) * .3); vase.add(fl); } }
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.3 + (i % 3) * .12, .12, .25 + (i % 2) * .15), std(i % 4 ? 0xe8304a : 0xffd23a, { roughness: .25 }));
    const a = i * 2.39, r = .4 + (i % 4) * .35; s.position.set(Math.cos(a) * r, .07, Math.sin(a) * r); s.rotation.y = a; s.castShadow = true; s.visible = false; L.g.add(s); s.userData.p = s.position.clone(); shards.push(s); }
}

export function shots(E) {
  const { show, place, C, lib, clamp01, ease, HD, LA, RA, LL, RL, THREE } = E; const PI = Math.PI;
  const { kid, dad, mom, n1, n2 } = C;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const chest = (c, dy = 0) => { c.root.updateMatrixWorld(true); return c.J.Torso.getWorldPosition(new THREE.Vector3()).add(V(0, dy, 0)); };
  const face2 = (a, b) => { a.root.rotation.y = Math.atan2(b.root.position.x - a.root.position.x, b.root.position.z - a.root.position.z); };
  const pulse = (t, at) => t > at && t < at + .5 ? Math.sin((t - at) / .5 * PI) : 0;
  const camAt = (pos, tgt, fov = 60) => { E.camera.fov = fov; E.camera.updateProjectionMatrix(); E.cam(pos, tgt); };
  const hideProps = () => { [duck, sign, bucket, cat].forEach(o => o.visible = false); pops.forEach(s => s.visible = false); lib.fade(1); };
  function hug(a, b, k, tight = 1) {
    if (k <= 0) return; const Pc = chest(b, .3), y = a.root.rotation.y, left = V(Math.cos(y), 0, -Math.sin(y)), fwd = V(Math.sin(y), 0, Math.cos(y));
    lib.lean(a, .14 * k * tight, 0); lib.plantFeet(a);
    lib.aimArm(a, 'L', Pc.clone().addScaledVector(left, 1.4).addScaledVector(fwd, .9), k); lib.aimArm(a, 'R', Pc.clone().addScaledVector(left, -1.4).addScaledVector(fwd, .9), k);
    HD(a).rotation.z += .2 * k;
  }
  // kid whispers into Dad's ear: hand cupped at the mouth, leaning in on tiptoe; Dad bends down, head turned to listen
  function whisper(k) {
    if (k <= 0) return; const a = kid.root.position, b = dad.root.position, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), m = Math.max(0, d - 2.3) * k;
    a.x += dx / d * m; a.z += dz / d * m; face2(kid, dad); kid.root.rotation.y += .5;
    RA(kid).rotation.set(-2.5 * k, 0, .55 * k); lib.lean(kid, .12 * k, 0); kid.body.position.y += .25 * k; lib.lookAt(kid, chest(dad, 2.4), k);
    if (dad.root.position.y < .5) { lib.lean(dad, .3 * k, 0); lib.plantFeet(dad); } else HD(dad).rotation.z -= .25 * k; lib.lookAt(dad, chest(kid, 2), k * .8); kid.face('sus');
  }
  // medium-close on a chest number with the face above it (camera in front, a little to one side)
  const badge = (c, t, D, yaw = .25, d0 = 5.6) => { const p = chest(c, .2), a = c.root.rotation.y + yaw, k = ease(clamp01(t / D)), d = d0 - .9 * k;
    camAt([p.x + Math.sin(a) * d, p.y + 1.0, p.z + Math.cos(a) * d], [p.x, p.y + .3, p.z], 50); lib.clearLens(c); };
  // ---------- street, sunset: kid + Dad on the sidewalk in front of house 8, neighbours walking by ----------
  const HX = E.houseX(8), SK = [HX - 2.6, -9.6], SDad = [HX + .2, -9.2];
  function street(t, light = 'GOLDEN', walkers = true) {
    E[light](); hideProps(); show(kid, dad); place(kid, SK[0], SK[1], .35, 0); place(dad, SDad[0], SDad[1], -.3, 0);
    lib.life(kid, t, .9); lib.life(dad, t + 2, .7);
    if (walkers) { show(n1, n2); lib.num(n1, 12); lib.num(n2, 41);
      lib.go(n1, [HX - 30, -8.6], [HX - 8, -8.6], clamp01((t % 9) / 9)); lib.go(n2, [HX + 26, -10.6], [HX + 7, -10.6], clamp01((t % 9) / 9)); n1.face('happy'); n2.face('smug'); }
  }
  const two = (t, D, push = 2.5, h = 3.2) => { const mx = (SK[0] + SDad[0]) / 2, k = ease(clamp01(t / D)); camAt([mx + 1.2, h, -9.4 + 9.2 - push * k], [mx, 3.6, -9.4], 64); };
  // ---------- living room ----------
  const LR = x => 4600 + x;
  const SOFA = [LR(-14.6), 6.5];
  function living(t) { E.DAY(); hideProps(); L.show(); L.light({ warm: 1 }); lamp.visible = vase.visible = true; lamp.rotation.set(0, 0, 0); vase.position.set(5.4, 3.45, 2.8); vase.rotation.set(0, 0, 0);
    shards.forEach(s => s.visible = false); show(dad); place(dad, SOFA[0], SOFA[1], PI / 2, 1.6); E.sit(dad); lib.life(dad, t, .5); }
  function vaseFall(u) {   // u 0..1: tips off the table edge, falls, shatters on the floor
    if (u <= 0) return; if (u < .55) { const k = u / .55; vase.position.set(5.4 + 1.6 * k, 3.45 - 3.45 * k * k, 2.8 + 1.0 * k); vase.rotation.set(0, 0, -1.6 * k); return; }
    vase.visible = false; const k = clamp01((u - .55) / .15); shards.forEach(s => { s.visible = true; s.position.set(7.0 + s.userData.p.x * (.3 + k), .07 + Math.sin(k * PI) * .5, 3.8 + s.userData.p.z * (.3 + k)); }); }
  const DADP = () => V(SOFA[0], 0, SOFA[1]);
  return {
    // 1. the rule as one image: green 0 kid next to red 98 Dad, sunset street, neighbours with their own numbers
    hook(t, D) { street(t); lib.num(kid, 0); lib.num(dad, 98, pulse(t, D * .55)); kid.face(t < D * .5 ? 'grin' : 'scared'); dad.face('happy');
      lib.pose(kid, 'hipHands', t, 1); if (t > D * .62) { lib.react(kid, t, D * .62, 'shock'); lib.emote(kid, '!', t - D * .62); }
      lib.fast(t, D,
        (t, D) => two(t, D),
        (t, D) => lib.angle(t, D, kid, 'low', { yaw: -.2 }),
        (t, D) => badge(dad, t, D),
        (t, D) => lib.angle(t, D, dad, 'dutch', { yaw: .3 })); },
    // 2. "mine has always been zero, I tell my dad everything" — he whispers, Dad's number ticks up (the rewatch clue)
    mine(t, D) { street(t); const u = t / D; lib.num(kid, 0, pulse(t, .2)); const up = u > .62; lib.num(dad, up ? 99 : 98, pulse(t, D * .62));
      if (u < .4) { kid.face('grin'); lib.pose(kid, 'pointUp', t, .0); lib.pose(kid, 'hipHands', t, 1); dad.face('happy'); }
      else { whisper(clamp01((u - .4) / .12)); dad.face(up ? 'worried' : 'neutral'); if (up) lib.pop(0, dad, t - D * .62); }
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, kid, 'low', { yaw: -.3 }),
        (t, D) => badge(kid, t, D, -.2),
        (t, D) => two(t, D, 3.2, 4.2),
        (t, D) => two(t, D, 4, 3.6)); },
    // 3. Dad hit 99 and he is starting to fade
    fade(t, D) { street(t, 'SUNSET'); lib.num(kid, 0); lib.num(dad, 99, pulse(t, .25)); const op = .55 + .2 * Math.sin(t * 9) + .1 * Math.sin(t * 23); lib.fade(t > D * .4 ? op : .85);
      kid.face(t < D * .4 ? 'worried' : 'shock'); dad.face('neutral'); lib.react(kid, t, D * .4, 'shock'); if (t > D * .4) lib.pose(kid, 'headHands', t, 1);
      LA(dad).rotation.x = -1.2; RA(dad).rotation.x = -1.2; lib.lookAt(dad, chest(dad, -.5).add(V(Math.sin(dad.root.rotation.y) * 2, 0, Math.cos(dad.root.rotation.y) * 2)), 1);
      lib.fast(t, D,
        (t, D) => badge(dad, t, D),
        (t, D) => lib.angle(t, D, dad, 'low', { yaw: .3 }),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: -.3 }),
        (t, D) => two(t, D, 2, 3.6)); },
    // 4. He just laughed: "It's fine, buddy. Dads have a lot of secrets."
    laugh(t, D) { street(t, 'SUNSET'); lib.num(kid, 0); lib.num(dad, 99); lib.fade(.7 + .12 * Math.sin(t * 8)); kid.face('worried');
      if (t < D * .3) { dad.face('laugh'); lib.pose(dad, 'shrug', t, .6); } else { lib.gesture(dad, t, 1); lib.speak(dad, t, 'laugh'); }
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, dad, 'low', { yaw: .2 }),
        (t, D) => lib.angle(t, D, dad, 'face', { yaw: -.2 }),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: -.2 }),
        (t, D) => lib.angle(t, D, dad, 'low', { yaw: -.5, move: 'out' })); },
    // 5. the plan sign in the park; Dad on the bench behind him — and the duck sitting on the bench next to Dad (hidden)
    plan(t, D) { E.GOLDEN(); hideProps(); P.show(); P.light(); show(kid, dad); const bx = 3806, bz = 6;
      place(dad, bx + .6, bz + .6, -.5, 1.6); E.sit(dad); lib.num(dad, 99); lib.fade(.8 + .1 * Math.sin(t * 7)); dad.face('happy'); lib.life(dad, t, .5);
      duck.visible = true; duck.position.set(bx - 1.5, 2.25, bz - .6); duck.rotation.y = -.4;
      place(kid, bx - 4.6, bz + 5.2, .25, 0); lib.num(kid, 0); kid.face(t < D * .45 ? 'focus' : 'smug'); lib.pose(kid, 'hold', t, 1);
      sign.visible = true; kid.root.updateMatrixWorld(true); const h = lib.handWorld(kid, 'L').lerp(lib.handWorld(kid, 'R'), .5);
      sign.position.copy(h).add(V(Math.sin(kid.root.rotation.y) * .4, .9, Math.cos(kid.root.rotation.y) * .4)); sign.rotation.set(0, kid.root.rotation.y, 0);
      if (t > D * .45) lib.emote(kid, 'sparkle', t - D * .45);
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, kid, 'low', { yaw: .05 }),
        (t, D) => camAt([bx - .6 - .5 * ease(t / D), 4.0, bz + 9.5 - 1.2 * ease(t / D)], [bx - .6, 2.9, bz], 56),
        (t, D) => lib.angle(t, D, kid, 'low', { yaw: .7, dist: 5.5 }),
        (t, D) => lib.angle(t, D, dad, 'wide', { yaw: .1, dist: 9 })); },
    // 6. at the corner shop: he confesses he ate my Halloween candy (empty pumpkin bucket) -> 98
    candy(t, D) { E.DAY(); hideProps(); SH.show(); SH.light(); show(kid, dad); const sx = 4200;
      place(dad, sx + 4, 6.5, -1.9, 0); place(kid, sx + .8, 5.6, 1.3, 0); face2(kid, dad); face2(dad, kid);
      lib.num(kid, 0); const dn = t > D * .65; lib.num(dad, dn ? 98 : 99, pulse(t, D * .65)); lib.fade(.8 + .1 * Math.sin(t * 7));
      bucket.visible = true; lib.carry(dad, bucket, 'R'); bucket.rotation.set(.5, dad.root.rotation.y, 0);
      dad.face(t < D * .3 ? 'worried' : dn ? 'happy' : 'sad'); kid.face(t < D * .4 ? 'angry' : 'shock'); lib.pose(kid, 'crossed', t, t < D * .4 ? 1 : 0);
      if (t > D * .4) lib.pose(kid, 'headHands', t, 1); if (dn) lib.pop(0, dad, t - D * .65, false); lib.life(kid, t, .8);
      lib.fast(t, D,
        (t, D) => camAt([sx + 2.4, 4.2, 14.5 - 1.5 * ease(t / D)], [sx + 2.4, 3.4, 6], 58),
        (t, D) => lib.angle(t, D, dad, 'hand', { at: bucket.position }),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: .2 }),
        (t, D) => badge(dad, t, D, -.2)); },
    // 7. scared of the neighbour's cat (on the fence): Dad hides behind Kai -> 97
    cat(t, D) { street(t, 'SUNSET', false); lib.fade(.8 + .1 * Math.sin(t * 7)); const cx = HX + 7.5;
      cat.visible = true; cat.position.set(cx, 2.55, -12.4); cat.rotation.y = -.35; cat.userData.head.rotation.set(.1, Math.sin(t * 2) * .2, 0); cat.userData.tail.rotation.z = Math.sin(t * 3) * .4;
      place(kid, cx - 3.6, -8.6, 2.6, 0); const dk = clamp01(t / (D * .35)); lib.go(dad, [cx - 2, -9], [cx - 5.2, -7], dk); if (dk >= 1) { place(dad, cx - 5.2, -7, 2.4, 0); lib.pose(dad, 'scared', t, 1); }
      dad.face('scared'); kid.face(t < D * .5 ? 'sus' : 'laugh'); lib.pointAt(kid, cat.position, t, t > D * .2 ? 1 : 0);
      const dn = t > D * .68; lib.num(kid, 0); lib.num(dad, dn ? 97 : 98, pulse(t, D * .68)); if (dn) lib.pop(0, dad, t - D * .68, false);
      lib.fast(t, D,
        (t, D) => camAt([cx + 5 - .8 * ease(t / D), 4.5, -2.5], [cx - 4.4, 3.4, -8.2], 55),
        (t, D) => camAt([cx - 1.5, 3.6, -8.6 - .6 * ease(t / D)], [cx, 3.3, -12.4], 52),
        (t, D) => lib.angle(t, D, dad, 'face', { yaw: .1 }),
        (t, D) => badge(dad, t, D, .1)); },
    // 8. every time it went down it went back up: Kai knocks the lamp over, runs to Dad, whispers -> 98, 99
    back(t, D) { living(t); const u = t / D; show(kid); lib.num(kid, 0);
      const tip = clamp01((u - .08) / .2); lamp.rotation.z = -1.45 * ease(tip); lamp.rotation.x = .1 * ease(tip);
      if (u < .35) { place(kid, LR(-6.2), 9.4, -PI / 2, 0); lib.go(kid, [LR(-4), 9.6], [LR(-7.4), 9], clamp01(u / .2)); kid.face(u < .12 ? 'happy' : 'shock'); if (u > .12) { lib.pose(kid, 'headHands', t, 1); lib.emote(kid, '!', t - D * .12); } }
      else { place(kid, LR(-12.4), 4.0, 0, 0); whisper(clamp01((u - .35) / .1)); }
      const n = u < .5 ? 97 : u < .78 ? 98 : 99; lib.num(dad, n, pulse(t, D * .5) + pulse(t, D * .78)); dad.face(u < .5 ? 'happy' : 'worried'); lib.fade(.75 + .1 * Math.sin(t * 9));
      if (u > .5) lib.pop(0, dad, t - D * .5); if (u > .78) lib.pop(1, dad, t - D * .78);
      lib.fast(t, D,
        (t, D) => camAt([LR(-4.5), 4, 17 - 1.5 * ease(t / D)], [LR(-7), 3, 9], 60),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: .3 }),
        (t, D) => camAt([LR(-7.5), 4.4, 9 - .8 * ease(t / D)], [LR(-13.4), 3.4, 5.2], 60),
        (t, D) => badge(dad, t, D, -.4)); },
    // 9. the vase: it falls and shatters, he runs to Dad and whispers -> 100, Dad flickers
    vase(t, D) { living(t); const u = t / D; show(kid); lib.num(kid, 0); lamp.rotation.z = -1.45;
      vaseFall(clamp01((u - .06) / .3));
      if (u < .42) { place(kid, LR(8.6), 5.2, .2, 0); kid.face(u < .1 ? 'happy' : 'scared'); if (u > .1) { lib.pose(kid, 'headHands', t, 1); lib.emote(kid, 'sweat', t - D * .1); } lib.life(kid, t, 1.4); }
      else if (u < .62) { lib.go(kid, [LR(8.6), 5.2], [LR(-12.4), 4.0], (u - .42) / .2, { run: true }); kid.face('scared'); }
      else { place(kid, LR(-12.4), 4.0, 0, 0); whisper(clamp01((u - .62) / .08)); }
      const hit = u > .8; lib.num(dad, hit ? 100 : 99, pulse(t, D * .8)); dad.face(hit ? 'shock' : 'worried'); lib.fade(hit ? .35 + .25 * Math.abs(Math.sin(t * 13)) : .75);
      if (hit) { lib.pop(0, dad, t - D * .8); lib.react(dad, t, D * .8, 'shock'); }
      lib.fast(t, D,
        (t, D) => camAt([LR(8.4), 4.6, 13.5 - .8 * ease(t / D)], [LR(7.4), 2.8, 3.6], 58),
        (t, D) => camAt([LR(4.2), 2.2, 6.8], [LR(7), .4, 3.8], 55),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: .2 }),
        (t, D) => { const p = kid.root.position; camAt([LR(-1), 4.4, 13], [p.x, 3.2, p.z], 62); },
        (t, D) => badge(dad, t, D, -.4),
        (t, D) => lib.angle(t, D, dad, 'dutch', { yaw: .4, roll: -.16 })); },
    // 10. the twist: every secret I told him he kept from Mom; 99 of them were mine (flashback whispers, +1 each; Dad nearly gone)
    mine2(t, D) { const u = t / D;
      if (u < .45) { const f = Math.floor(u / .15); // three quick flashback whispers, each one +1
        if (f === 1) { living(t); lamp.rotation.z = -1.45; show(kid); place(kid, LR(-12.4), 4.0, 0, 0); whisper(1); lib.num(dad, 61); lib.num(kid, 0); dad.face('worried'); lib.pop(0, dad, (u - .15) / .15 * .9);
          camAt([LR(-7.5), 4.4, 8.6], [LR(-13.4), 3.4, 5.2], 60); }
        else { street(t, 'GOLDEN', false); whisper(1); lib.num(kid, 0); lib.num(dad, f ? 84 : 23); dad.face(f ? 'worried' : 'happy'); lib.pop(0, dad, (u - f * .15) / .15 * .9);
          two(u * 10 - f * 1.5, 1.5, 2, 4.4); }
        E.bloom.strength = 1.4; }
      else { living(t); show(kid); place(kid, LR(-10.8), 4.0, PI / 2 - .25, 0); lamp.rotation.z = -1.45; lib.num(kid, 0); lib.num(dad, 100, pulse(t, D * .7));
        lib.fade(.3 + .25 * Math.abs(Math.sin(t * 11))); dad.face('sad'); kid.face(u < .7 ? 'shock' : 'cry'); lib.react(kid, t, D * .45, 'shock');
        if (u > .7) { lib.pose(kid, 'cry', t, 1); lib.emote(kid, 'tears', t - D * .7); } else lib.pose(kid, 'headHands', t, 1);
        lib.cutAt(t - D * .45, D * .55, [.45],
          (t, D) => lib.angle(t, D, kid, 'face', { yaw: .4 }),
          (t, D) => camAt([LR(-3.5) - 1.8 * ease(t / D), 4.2, 4.4], [LR(-12.4), 3.4, 5], 60)); } },
    // 11. so I told Mom everything (she comes in the front door): Dad's number spins down, he turns solid again
    tell(t, D) { living(t); const u = t / D; show(kid, mom); lib.num(mom, 3); lib.num(kid, 0);
      lamp.rotation.z = -1.45; lib.go(mom, [LR(19.6), -2], [LR(11.2), 2.0], clamp01(u / .2)); if (u >= .2) place(mom, LR(11.2), 2.0, 0, 0);
      lib.go(kid, [LR(-10.8), 4.0], [LR(7.8), 4.8], clamp01(u / .22), { run: true }); if (u >= .22) { place(kid, LR(7.8), 4.8, 0, 0); face2(kid, mom); lib.gesture(kid, t, 1.4); lib.speak(kid, t, 'worried'); }
      face2(mom, kid); if (u > .2) { mom.face(u < .6 ? 'shock' : 'angry'); lib.react(mom, t, D * .25, 'shock'); lib.pose(mom, u < .6 ? 'headHands' : 'hipHands', t, 1); } else mom.face('happy');
      const dn = clamp01((u - .3) / .6), n = Math.round(100 - 99 * dn); lib.num(dad, n, dn > 0 && dn < 1 ? .15 : 0); lib.fade(.35 + .65 * dn); dad.face(dn < 1 ? 'shock' : 'happy');
      for (let i = 0; i < 3; i++) lib.pop(i, dad, ((t * 2.2 + i * .37) % 1.1), false);
      if (dn <= 0 || dn >= 1) pops.forEach(s => s.visible = false);
      lib.fast(t, D,
        (t, D) => { const p = kid.root.position; camAt([LR(-1), 4.4, 13], [p.x, 3.2, p.z], 62); },
        (t, D) => camAt([LR(9.8) + 1.5, 4.4, 14 - 1.5 * ease(t / D)], [LR(9.5), 3.4, 3.2], 60),
        (t, D) => lib.angle(t, D, mom, 'face', { yaw: .1 }),
        (t, D) => badge(dad, t, D, -.4),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: -.3 }),
        (t, D) => badge(dad, t, D, .2, 6.5)); },
    // 12. Dad at 1, solid; Mom: grounded till thirty (points at the house); Dad hugs him under the street lamps
    one(t, D) { E.NIGHT(); E.lampsOn(HX, 3, 130); hideProps(); show(kid, dad, mom); place(kid, SK[0] + .6, SK[1], 0, 0); place(dad, SDad[0] + .6, SDad[1], -.3, 0); place(mom, SK[0] - 3.4, SK[1] - .8, .7, 0);
      const u = t / D; lib.num(kid, 0); lib.num(dad, 1, pulse(t, .2)); lib.num(mom, 3); lib.fade(1);
      mom.face(u < .65 ? 'angry' : 'smug'); lib.pointAt(mom, V(HX - 3, 4, -22), t, u < .65 ? 1 : 0); if (u >= .65) lib.pose(mom, 'crossed', t, 1);
      kid.face(u < .3 ? 'happy' : u < .65 ? 'sad' : 'grin'); if (u > .3 && u < .65) lib.pose(kid, 'facepalm', t, 1);
      if (u > .65) { face2(dad, kid); hug(dad, kid, clamp01((u - .65) / .1), .6); dad.face('love'); lib.emote(dad, 'heart', t - D * .7); } else { dad.face('grin'); lib.pose(dad, 'cheer', t, .8); }
      lib.fast(t, D,
        (t, D) => badge(dad, t, D),
        (t, D) => badge(mom, t, D, -.45),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: -.2 }),
        (t, D) => two(t, D, 2.5, 3.4)); },
    // 13. his last secret: Dad winks and shows the duck he kept behind his back -> loop
    last(t, D) { E.NIGHT(); E.lampsOn(HX, 3, 130); hideProps(); show(kid, dad); place(kid, SK[0] + .6, SK[1], .4, 0); place(dad, SDad[0] + .6, SDad[1], -.4, 0);
      const u = t / D; lib.num(kid, 0); lib.num(dad, 1); lib.life(kid, t); kid.face(u < .5 ? 'sus' : 'laugh');
      duck.visible = true; duck.rotation.set(0, dad.root.rotation.y, 0);
      if (u < .45) { RA(dad).rotation.set(.55, 0, .25); dad.root.updateMatrixWorld(true); const h = lib.handWorld(dad, 'R'); duck.position.copy(h).add(V(0, .1, 0)); dad.face('smug'); lib.life(dad, t, .6); }
      else { lib.carry(dad, duck, 'R', clamp01((u - .45) / .12)); dad.face(u < .7 ? 'smug' : 'grin'); lib.emote(dad, 'sparkle', t - D * .5); }
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, dad, 'face', { yaw: -.2 }),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: .3 }),
        (t, D) => two(t, D, 2.5, 3.6),
        (t, D) => { const h = HD(dad).getWorldPosition(V(0, 0, 0)), g = duck.position.clone().lerp(h, .5), a = dad.root.rotation.y - .15, d = 6.2 - .9 * ease(t / D);
          camAt([g.x + Math.sin(a) * d, g.y + .4, g.z + Math.cos(a) * d], g.toArray(), 50); lib.clearLens(dad); }); },
  };
}
