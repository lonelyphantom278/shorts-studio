// Story: in this world everyone has a number floating over their head; everybody says it counts how many people love you.
// Pip has 1 (he thinks it's his dog Waffles). Zero makes you see-through (Mr. Gary across the street: "we just wave at his hat").
// Pip's plan to get loved (poster, burnt cookies, fake birthday) changes nothing; he yells at Waffles, drops to 0 and fades.
// Grandma (3,000) laughs: it counts who YOU love. He hugs Waffles (1), Zoe, Mom, Gary's hat (4) -> Gary's number becomes 1. Loop.
// Sets: lib.park at sunset (3800), lib.kitchen (3000), engine street at sunset + night (Gary = house 9, Grandma = house 4).
export const cast = { pip: 'pip', zoe: 'zoe', mom: 'mom', gary: 'gary', gran: 'grandma', rosa: 'rosa', mail: 'ben', jax: 'jax', lily: 'lily' };
let K, P, dog, nums = {}, plate, cookies = [], smoke = [], poster, bdaySign, hat, calendar, lastCookie, kGlow;

export async function setup(E) {
  const { THREE, scene, std, basic, canvasTex, lib, C, HD } = E;
  // ambient occlusion (hi quality) must not see the number sprites, or they render as black boxes
  const ao = E.composer.passes.find(p => p.overrideVisibility);
  if (ao) { const o = ao.overrideVisibility.bind(ao); ao.overrideVisibility = function () { o(); this.scene.traverse(obj => { if (obj.isSprite) obj.visible = false; }); }; }
  K = lib.kitchen(3000, 0); P = lib.park(3800, 0); lib.decorateStreet();
  // ---------- floating numbers (a sprite above every character, always facing the camera) ----------
  const texCache = {};
  const numTex = (s, col) => { const k = s + col; if (texCache[k]) return texCache[k];
    const w = 140 + s.length * 96, h = 180;
    const t = canvasTex(w, h, (c, W, H) => { c.font = 'bold 150px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.shadowColor = col; c.shadowBlur = 26; c.lineWidth = 16; c.strokeStyle = '#1a1030'; c.strokeText(s, W / 2, H / 2 + 6);
      c.fillStyle = col; c.fillText(s, W / 2, H / 2 + 6); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.55)'; c.fillText(s, W / 2, H / 2 + 6); });
    t.userData = { w, h }; texCache[k] = t; return t; };
  const mkNum = (parent, y) => { const m = new THREE.SpriteMaterial({ map: numTex('0', '#fff'), toneMapped: false, depthWrite: false }); const s = new THREE.Sprite(m);
    s.position.y = y; s.renderOrder = 5; parent.add(s); return s; };
  for (const r in C) nums[r] = mkNum(C[r].root, 7.0);
  E.setNum = (sp, s, col = '#ffffff', sc = 1, y = null) => { const t = numTex(String(s), col); sp.material.map = t; sp.material.needsUpdate = true;
    const hh = 1.55 * sc; sp.scale.set(hh * t.userData.w / t.userData.h, hh, 1); if (y !== null) sp.position.y = y; sp.visible = true; };
  // ---------- Waffles the dog ----------
  dog = new THREE.Group(); scene.add(dog); dog.visible = false;
  { const fur = std(0xe0a04a, { roughness: .8 }), wht = std(0xfff4e4), blk = basic(0x111111), pink = std(0xff7a9a);
    const b = new THREE.Group(); dog.add(b); dog.userData.body = b;
    lib.ball(b, [0, 1.35, 0], .85, fur, [1, .82, 1.6]); lib.ball(b, [0, 1.2, .9], .6, wht, [1, .9, .8]);
    const head = new THREE.Group(); head.position.set(0, 2.15, 1.25); b.add(head); dog.userData.head = head;
    lib.ball(head, [0, 0, 0], .62, fur, [1, .95, 1]); lib.ball(head, [0, -.18, .5], .36, wht, [1, .8, 1.1]); lib.ball(head, [0, -.05, .86], .13, blk);
    for (const s of [-1, 1]) { lib.ball(head, [s * .25, .16, .5], .12, blk); lib.ball(head, [s * .21, .2, .58], .04, basic(0xffffff));
      const ear = new THREE.Mesh(new THREE.ConeGeometry(.24, .6, 4), fur); ear.position.set(s * .36, .62, -.05); ear.rotation.z = -s * .25; ear.castShadow = true; head.add(ear); }
    const tongue = lib.ball(head, [0, -.42, .66], .14, pink, [1, .4, 1.3]); dog.userData.tongue = tongue;
    dog.userData.legs = [];
    for (const [x, z] of [[-.42, .7], [.42, .7], [-.42, -.75], [.42, -.75]]) { const l = new THREE.Group(); l.position.set(x, 1.0, z); b.add(l);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(.18, .2, 1.0, 10), fur); m.position.y = -.5; m.castShadow = true; l.add(m); lib.ball(l, [0, -1.0, .06], .2, wht, [1, .6, 1.2]); dog.userData.legs.push(l); }
    const tail = new THREE.Group(); tail.position.set(0, 1.7, -1.25); b.add(tail); dog.userData.tail = tail;
    const tm = new THREE.Mesh(new THREE.CylinderGeometry(.08, .16, .9, 8), fur); tm.position.y = .4; tail.add(tm); tail.rotation.x = -.6;
    nums.dog = mkNum(dog, 3.7); }
  // ---------- props ----------
  const mk = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; scene.add(m); m.visible = false; return m; };
  plate = new THREE.Group(); scene.add(plate); plate.visible = false;
  { const pm = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.0, .14, 28), std(0xf4f4f4)); plate.add(pm);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, r = i < 5 ? .62 : 0; const ck = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .16, 18), std(0x2a1a10, { roughness: 1 }));
      ck.position.set(Math.cos(a) * r, .14 + (i === 5 ? .12 : 0), Math.sin(a) * r); ck.castShadow = true; plate.add(ck); cookies.push(ck);
      for (let j = 0; j < 3; j++) { const ch = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 4), basic(0x0a0604)); ch.position.set((j - 1) * .18, .09, (j % 2) * .15 - .05); ck.add(ch); } } }
  for (let i = 0; i < 7; i++) { const s = mk(new THREE.SphereGeometry(.45, 12, 8), new THREE.MeshStandardMaterial({ color: 0x777777, transparent: true, opacity: .5, depthWrite: false })); smoke.push(s); }
  lastCookie = mk(new THREE.CylinderGeometry(.42, .42, .16, 18), std(0x2a1a10, { roughness: 1 }));
  poster = lib.sign('LOVE ME!\nI HAVE\nCOOKIES', { w: 512, h: 640, bg: '#ffe24a', fg: '#e0306a', font: 'bold 120px sans-serif', border: '#ff5ab0', pw: 2.6, ph: 3.25 }); poster.visible = false;
  bdaySign = lib.sign("IT'S MY\nBIRTHDAY!", { w: 640, h: 400, bg: '#5ad0ff', fg: '#ffffff', font: 'bold 120px sans-serif', border: '#ffffff', pw: 4.0, ph: 2.5 }); bdaySign.visible = false; { const post = new THREE.Mesh(new THREE.BoxGeometry(.25, 3.6, .25), std(0x8a5a32)); post.position.set(0, -1.8, -.15); bdaySign.add(post); }
  calendar = lib.sign('TUESDAY\n(not Pip\'s\nbirthday)', { w: 400, h: 480, bg: '#ffffff', fg: '#d02a2a', font: 'bold 62px sans-serif', border: '#d02a2a', pw: 2.6, ph: 3.1 }); calendar.visible = false;
  hat = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.3, 20), std(0xff4aa0)); hat.position.set(0, 1.85, 0); HD(C.pip).add(hat); hat.visible = false;
  { const pom = new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), std(0xffe24a)); pom.position.y = .7; hat.add(pom); }
  // a warm glow light for interior kitchen evening
  kGlow = new THREE.PointLight(0xffb070, 0, 30, 1.4); scene.add(kGlow);
  // remember materials so see-through can be undone
  for (const r in C) C[r].root.traverse(o => { if (o.isMesh) { o.material.userData.op = 1; o.userData.acc = !!(o.parent && o.parent.isMesh); } });
}

export function shots(E) {
  const { THREE, lib, DAY, NIGHT, show, place, idle, sit, C, cam, setSun, hemi, skyMat, scene, renderer, bloom, pts, lampsOn, houseX, LA, RA, LL, RL, HD, ease, lerp, clamp01 } = E;
  const { pip, zoe, mom, gary, gran, rosa, mail, jax, lily } = C; const PI = Math.PI;
  const { cut, cutAt, glide, shotOn, pose } = lib;
  const N = (c, s, col, sc, y) => E.setNum(nums[Object.keys(C).find(k => C[k] === c) || 'dog'], s, col, sc, y);
  const YEL = '#ffe040', GRN = '#7dff7a', RED = '#ff4a4a', WHT = '#ffffff', PNK = '#ff8ad8';
  // see-through: op 1 = solid. keepAcc keeps hats/hair solid (Mr. Gary's hat)
  const ghost = (c, op, keepAcc = false) => c.root.traverse(o => { if (!o.isMesh) return; const m = o.material; const v = (keepAcc && o.userData.acc) ? 1 : op;
    if (m.transparent !== (v < 1)) { m.transparent = v < 1; m.needsUpdate = true; } m.opacity = v; m.depthWrite = v >= 1; });
  const DOG = (x, z, yaw, t = 0, { walk = 0, wag = 1, sit: s = 0 } = {}) => { dog.visible = true; dog.position.set(x, 0, z); dog.rotation.y = yaw; const u = dog.userData;
    u.tail.rotation.z = Math.sin(t * 14) * .6 * wag; u.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 9 + (i % 3 ? PI : 0)) * .5 * walk);
    u.body.rotation.x = -.35 * s; u.body.position.y = -.25 * s; u.head.rotation.z = Math.sin(t * 1.5) * .12; u.tongue.visible = true; N(null, 1, YEL, .8, 3.7); };
  const SUNSET = (at = [0, 0, 0], off = [-60, 35, -25]) => { DAY(); skyMat.uniforms.top.value.set(0x4a7ae0); skyMat.uniforms.bot.value.set(0xffb27a);
    setSun(0xffc890, 2.9, at, off, 50); hemi.color.set(0xffe2c8); hemi.groundColor.set(0x8a6a5a); hemi.intensity = 1.2; scene.fog = new THREE.Fog(0xffc8a0, 150, 520); bloom.strength = .35; };
  const PARK = (at = [0, 0, 20]) => { SUNSET(); P.show(); P.light(at); skyMat.uniforms.top.value.set(0x4a7ae0); skyMat.uniforms.bot.value.set(0xffb27a);
    setSun(0xffc890, 2.9, P.w(at[0], 0, at[2]), [-45, 35, -45], 50); scene.fog = new THREE.Fog(0xffc8a0, 150, 520); };
  const KIT = (evening = 0) => { DAY(); K.show(); K.light(); if (evening) { kGlow.intensity = 90; kGlow.position.set(...K.w(-2, 9, 6)); } };
  const NITE = (x) => { NIGHT(); hemi.intensity = .95; hemi.color.set(0x8aa0ff); lampsOn(x, 4, 160); renderer.toneMappingExposure = 1.2; bloom.strength = .55; };
  const seat = (c, p) => { place(c, p[0], p[2], p[3], p[1]); sit(c); };
  const hugPose = (c, k = 1) => { LA(c).rotation.set(-1.45 * k, 0, -.55 * k); RA(c).rotation.set(-1.45 * k, 0, .55 * k); };
  const pop = (t, a = 0) => 1 + .35 * Math.max(0, 1 - (t - a) / .25) * (t > a ? 1 : 0);   // number pops when it changes
  // ---------- street spots ----------
  const GX = houseX(9) - .2, GZ = 15;            // Mr. Gary's front yard (south side, he faces the street: yaw PI)
  const RX = houseX(4) - 1.3, RZ = -16.4;        // Grandma's porch (north side, she faces +z)
  const ROSAX = houseX(7) - 1.2, ROSAZ = 6;

  const p = (x, z) => [3800 + x, z];   // park-local
  const S = {
    // 1 ---- premise: Pip in the park at sunset with a yellow "1" over his head, friends around him with big numbers
    hook(t, D) { PARK(); show(pip, zoe, jax, lily, mom);
      place(pip, ...p(0, 20), PI); idle(pip, t); pip.face('worried'); N(pip, 1, YEL, 1.3);
      place(zoe, ...p(2.5, 22.5), PI - .4); pose(zoe, 'wave', t); zoe.face('happy'); N(zoe, 212, GRN);
      place(jax, ...p(-2.5, 22.5), PI + .35); pose(jax, 'cheer', t); jax.face('grin'); N(jax, 87, GRN);
      place(lily, ...p(4.6, 26), PI - .5); pose(lily, 'hipHands'); lily.face('smug'); N(lily, 140, GRN);
      place(mom, ...p(-4.6, 26), PI + .4); pose(mom, 'talk', t); mom.face('happy'); N(mom, 50, GRN);
      cutAt(t, D, [.55],
        (u, d) => { DOG(...p(-2.2, 17.8), PI + .5, u); glide(u, d, [3800 + .8, 5.6, 11], [3800 + .6, 5.5, 12.3], [3800 + .4, 5.4, 22], 66); },
        (u, d) => { DOG(...p(-2.2, 17.8), PI + .5, u); pose(pip, 'pointUp', u); pip.face('sus'); glide(u, d, [3800 + 2.6, 3.4, 12.5], [3800 + 2.3, 3.5, 13.5], [3800, 6.2, 20], 50); }); },
    // 2 ---- Zoe 212, Mom 50
    others(t, D) { cut(t, D,
      (u, d) => { PARK(); show(zoe, jax); place(zoe, ...p(0, 20), PI); pose(zoe, 'cheer', u); zoe.face('grin'); N(zoe, 212, GRN, 1.15);
        place(jax, ...p(-4.5, 24), PI + .3); idle(jax, u); jax.face('happy'); N(jax, 87, GRN); glide(u, d, [3800 + .8, 5, 9.5], [3800 + .7, 5.2, 11], [3800, 5.2, 20], 50); },
      (u, d) => { KIT(); show(mom); place(mom, ...[K.spots.stove[0] - 1, K.spots.stove[2] + 4], 0); pose(mom, 'wave', u); mom.face('happy'); N(mom, 50, GRN, 1.15);
        glide(u, d, K.w(4.2, 5.2, 12.5), K.w(4.0, 5.2, 11), K.w(3, 5.4, -2.5), 50); }); },
    // 3 ---- Pip has one. Probably Waffles.
    mine(t, D) { PARK(); show(pip); cutAt(t, D, [.45],
      (u, d) => { place(pip, ...p(0, 20), PI); pose(pip, 'shrug'); pip.face('sad'); N(pip, 1, YEL, 1.3); glide(u, d, [3800, 5.2, 12], [3800, 5.3, 13], [3800, 5.6, 20], 50); },
      (u, d) => { place(pip, ...p(0, 23), PI - .5); pose(pip, 'sitFloor'); pip.face('happy'); N(pip, 1, YEL, 1.0, 5.6); DOG(3800 - 2.6, 22.2, PI - .2, u, { wag: 1.4, sit: 1 });
        glide(u, d, [3800 - 1.2, 4.2, 12.5], [3800 - 1.1, 4.0, 13.3], [3800 - 1.3, 2.8, 22.5], 55); }); },
    // 4 ---- zero = see-through. Mr. Gary. We wave at his hat.
    gary(t, D) { SUNSET([GX, 0, GZ], [-60, 35, -25]); cutAt(t, D, [.3, .62],
      (u, d) => { show(gary); place(gary, GX, GZ, PI); idle(gary, u); gary.face('neutral'); ghost(gary, .14, true); N(gary, 0, RED, 1.2);
        glide(u, d, [GX - 1, 5, GZ - 11], [GX - 1, 5, GZ - 9.5], [GX, 4.8, GZ], 50); },
      (u, d) => { show(gary); place(gary, GX, GZ, PI); pose(gary, 'wave', u); gary.face('happy'); ghost(gary, .14, true); N(gary, 0, RED, 1.1);
        glide(u, d, [GX - 4, 4.8, GZ - 8], [GX - 3.6, 4.9, GZ - 7.2], [GX, 5, GZ], 50); },
      (u, d) => { show(gary, pip); place(gary, GX, GZ, PI); pose(gary, 'wave', u); ghost(gary, .14, true); N(gary, 0, RED);
        place(pip, GX - 2.5, GZ - 8, .25); pose(pip, 'wave', u); pip.face('grin'); N(pip, 1, YEL);
        glide(u, d, [GX - 9, 5, GZ - 16], [GX - 8.6, 5, GZ - 15.2], [GX - .8, 4.6, GZ - 3], 50); }); },
    // 5 ---- the plan + poster
    plan(t, D) { KIT(); show(pip); cutAt(t, D, [.4],
      (u, d) => { seat(pip, K.spots.seatB); pose(pip, 'think', u); pip.face('smug'); N(pip, 1, YEL);
        glide(u, d, K.w(3.5, 5.6, 8.5), K.w(3.2, 5.6, 8), K.w(1, 4.6, 0), 50); },
      (u, d) => { const [x, , z] = K.w(6, 0, 5); place(pip, x, z, 0); pose(pip, 'hold'); pip.face('grin'); N(pip, 1, YEL, 1, 7.4);
        poster.visible = true; poster.position.set(x, 2.6, z + 2.0); poster.rotation.set(0, 0, 0);
        glide(u, d, [x + .6, 4.8, z + 11], [x + .4, 4.8, z + 9.5], [x, 4.4, z], 50); }); },
    // 6 ---- burnt cookies for the whole street
    cookies(t, D) { cutAt(t, D, [.4, .7],
      (u, d) => { KIT(); show(pip); const [x, , z] = K.w(6, 0, -3); plate.visible = true; plate.position.set(x, 3.1, z + 1.6); cookies.forEach(c => c.visible = true);
        smoke.forEach((s, i) => { s.visible = true; const k = ((u * .5 + i / 7) % 1); s.position.set(x + Math.sin(i * 2) * .5, 3.4 + k * 3.4, z + 1.6 + Math.cos(i * 3) * .4); s.scale.setScalar(.6 + k * 1.4); s.material.opacity = .55 * (1 - k); });
        place(pip, x, z, 0); pose(pip, 'hold'); pip.face('shock'); N(pip, 1, YEL, 1, 7.4);
        glide(u, d, [x + 1.2, 5.4, z + 10], [x + 1, 5.3, z + 8.8], [x, 4.4, z], 50); },
      (u, d) => { SUNSET([ROSAX, 0, ROSAZ], [-60, 35, -25]); show(pip, rosa); place(rosa, ROSAX, ROSAZ, PI); pose(rosa, 'talk', u); rosa.face('worried'); N(rosa, 33, GRN);
        place(pip, ROSAX, ROSAZ - 3.2, 0); pose(pip, 'give'); pip.face('grin'); N(pip, 1, YEL);
        plate.visible = true; cookies.forEach(c => c.visible = true); plate.position.set(ROSAX, 3.0, ROSAZ - 1.6);
        glide(u, d, [ROSAX - 4.6, 5.4, ROSAZ - 8], [ROSAX - 4.3, 5.4, ROSAZ - 7.4], [ROSAX - .3, 4.6, ROSAZ - .6], 50); },
      (u, d) => { SUNSET([ROSAX, 0, ROSAZ], [-60, 35, -25]); show(pip, rosa); place(rosa, ROSAX, ROSAZ, PI); pose(rosa, 'facepalm'); rosa.face('grin'); N(rosa, 33, GRN);
        place(pip, ROSAX, ROSAZ - 3.2, 0); pose(pip, 'shrug'); pip.face('worried'); N(pip, 1, YEL);
        glide(u, d, [ROSAX + 3.5, 5.2, ROSAZ - 11], [ROSAX + 3.2, 5.2, ROSAZ - 10.2], [ROSAX, 4.8, ROSAZ - 1], 50); }); },
    // 7 ---- fake birthday
    birthday(t, D) { cutAt(t, D, [.55],
      (u, d) => { PARK(); show(pip, jax); hat.visible = true; place(pip, ...p(0, 20), PI); pose(pip, 'cheer', u); pip.face('grin'); N(pip, 1, YEL, 1, 7.8);
        bdaySign.visible = true; bdaySign.position.set(3800 - 3.4, 3.6, 19.6); bdaySign.rotation.set(0, PI - .3, 0);
        place(jax, ...p(3.6, 22.5), PI + .5); pose(jax, 'crossed'); jax.face('sus'); N(jax, 87, GRN);
        glide(u, d, [3800 + .2, 5.2, 11], [3800 + .1, 5.2, 12.3], [3800, 4.6, 21], 50); },
      (u, d) => { KIT(); show(mom); calendar.visible = true; const [fx, , fz] = K.spots.fridge; calendar.position.set(fx - .4, 7.2, fz - 1.05); calendar.rotation.set(0, 0, 0);
        place(mom, fx - 4.6, fz + 3.5, .5); pose(mom, 'crossed'); mom.face('smug'); N(mom, 50, GRN);
        glide(u, d, [fx - 2.6, 6.2, fz + 15.5], [fx - 2.5, 6.2, fz + 14], [fx - 2.5, 5.8, fz + 1], 50); }); },
    // 8 ---- still one
    still(t, D) { PARK(); show(pip); place(pip, ...p(0, 20), PI); pose(pip, 'shrug'); pip.face('sad'); hat.visible = true; HD(pip).rotation.x = .2; N(pip, 1, YEL, 1.4, 7.6);
      glide(t, D, [3800, 5.6, 13.2], [3800, 5.8, 13.9], [3800, 6.0, 20], 50); },
    // 9 ---- Waffles eats the last cookie, Pip yells
    yell(t, D) { KIT(1); cutAt(t, D, [.45],
      (u, d) => { show(); const [x, , z] = K.w(9.5, 0, 7); DOG(x, z, -PI / 2 + .5, u, { wag: 1.5 }); const k = clamp01(u / (d * .7));
        dog.userData.head.rotation.x = .2 + Math.sin(u * 12) * .12; dog.updateMatrixWorld(true); const cp = dog.userData.head.localToWorld(new THREE.Vector3(0, -.35, 1.05));
        lastCookie.visible = true; lastCookie.position.copy(cp); lastCookie.rotation.set(PI / 2, 0, -dog.rotation.y); lastCookie.scale.setScalar(1 - ease(k) * .55);
        glide(u, d, [x - 1, 3.0, z + 6.5], [x - 1.2, 2.8, z + 5.6], [x - 1.2, 2.0, z + .6], 50); },
      (u, d) => { show(pip); const [x, , z] = K.w(6, 0, 7); place(pip, x, z, .75); pose(pip, 'point'); RA(pip).rotation.x = -1.55 + Math.sin(u * 14) * .12; pip.face('angry'); N(pip, 1, YEL, 1.1);
        DOG(x + 3.6, z + 3.4, -2.4, u, { wag: 0, sit: 1 }); dog.userData.head.rotation.x = .25;
        glide(u, d, [x + .5, 5.2, z + 11.5], [x + .4, 5.2, z + 10.5], [x + 1.6, 4.2, z + 1.2], 50); }); },
    // 10 ---- zero, see-through, socks
    zero(t, D) { KIT(1); show(pip); const [x, , z] = K.w(6, 0, 7); place(pip, x, z, .2); cutAt(t, D, [.45],
      (u, d) => { const k = ease(u / d); ghost(pip, lerp(1, .72, k)); pose(pip, 'scared', u); pip.face('shock'); N(pip, u < d * .25 ? 1 : 0, u < d * .25 ? YEL : RED, 1.3 * pop(u, d * .25));
        glide(u, d, [x + .6, 5.2, z + 10.5], [x + .5, 5.4, z + 9.2], [x, 5.4, z], 50); },
      (u, d) => { ghost(pip, .72); pose(pip, 'shrug'); pip.face('worried'); HD(pip).rotation.x = .45; N(pip, 0, RED, 1, 6.6);
        glide(u, d, [x + 2.5, 4.2, z + 9.5], [x + 2.3, 4.0, z + 8.8], [x, 3.6, z], 50); }); },
    // 11 ---- running to Grandma's in the dark
    run(t, D) { NITE(RX); show(pip); cutAt(t, D, [.5],
      (u, d) => { const px = RX + 22 - u * 6; place(pip, px, -4, -PI / 2); pose(pip, 'run', u); pip.face('cry'); ghost(pip, .6); N(pip, 0, RED);
        cam([px - 5, 4.6, 7], [px, 4.0, -4]); },
      (u, d) => { show(gran); place(pip, RX + 3.2, RZ + 4.5 - u * .6, PI + .5); pose(pip, 'run', u); pip.face('cry'); ghost(pip, .6); N(pip, 0, RED);
        place(gran, RX, RZ, .3); idle(gran, u); gran.face('shock'); N(gran, '3,000', PNK, .9);
        glide(u, d, [RX + 3, 4.8, RZ + 15], [RX + 3, 4.8, RZ + 14], [RX + 1.6, 4.6, RZ + 1.5], 50); }); },
    // 12 ---- Grandma: it counts who YOU love
    gran(t, D) { NITE(RX); show(gran, pip); place(gran, RX, RZ, .5); place(pip, RX + 2.6, RZ + 3.2, PI + .7); ghost(pip, .6); N(pip, 0, RED); N(gran, '3,000', PNK, .9);
      cutAt(t, D, [.25, .65],
        (u, d) => { pose(gran, 'cheer', u * .5); gran.face('grin'); glide(u, d, [RX + 1.2, 5, RZ + 9.5], [RX + 1.1, 5, RZ + 8.8], [RX, 5.2, RZ], 50); },
        (u, d) => { pose(gran, 'talk', u); gran.face('happy'); pip.face('sad'); glide(u, d, [RX - 2, 5, RZ + 12], [RX - 1.8, 5, RZ + 11.2], [RX + 1.3, 4.6, RZ + 1.5], 50); },
        (u, d) => { pose(gran, 'point'); gran.face('smug'); pose(pip, 'scared', u); pip.face('shock'); glide(u, d, [RX + 6.5, 5, RZ + 9], [RX + 6.2, 5, RZ + 8.3], [RX + 2.6, 4.8, RZ + 3.2], 50); }); },
    // 13 ---- 3,000 + even the mailman
    granum(t, D) { NITE(RX); cutAt(t, D, [.55],
      (u, d) => { show(gran); place(gran, RX, RZ, 0); pose(gran, 'armsUp'); gran.face('grin'); N(gran, '3,000', PNK, 1.5, 7.6);
        glide(u, d, [RX + .5, 4.4, RZ + 12], [RX + .4, 4.8, RZ + 11], [RX, 6.0, RZ], 50); },
      (u, d) => { show(gran, mail); place(gran, RX, RZ, .9); pose(gran, 'wave', u); gran.face('happy'); N(gran, '3,000', PNK, .9);
        place(mail, RX + 4.2, -8.5, -.8); pose(mail, 'wave', u + .5); mail.face('grin'); N(mail, 61, GRN);
        glide(u, d, [RX + 1.5, 5, 2], [RX + 1.5, 5, 1], [RX + 3, 4.6, -11.5], 60); }); },
    // 14 ---- hug Waffles: back to 1
    waffles(t, D) { NITE(14); show(pip); const x = 12, z = -12; cutAt(t, D, [.35, .62],
      (u, d) => { place(pip, x, z, 0); ghost(pip, .6); pose(pip, 'think'); pip.face('sus'); N(pip, 0, RED); DOG(x + 2.4, z + 3.4, -.6, u);
        glide(u, d, [x + 1.5, 5, z + 9.5], [x + 1.4, 5, z + 8.8], [x + .8, 4.4, z], 50); },
      (u, d) => { place(pip, x, z - 6 + u * 8, 0); ghost(pip, .6); pose(pip, 'run', u); pip.face('happy'); N(pip, 0, RED); DOG(x + .3, z + 4.5, PI, u, { walk: 1, wag: 1.5 });
        cam([x + 7, 4, z + 6], [x, 3.2, z + 1]); },
      (u, d) => { place(pip, x, z, 0); pose(pip, 'kneel'); hugPose(pip, .7); const on = u > d * .3; ghost(pip, on ? 1 : .6); pip.face(on ? 'happy' : 'cry');
        N(pip, on ? 1 : 0, on ? YEL : RED, 1.2 * pop(u, d * .3), 5.6); DOG(x, z + 2.7, PI, u, { wag: 2 });
        glide(u, d, [x + 5.5, 3.4, z + 6.5], [x + 5, 3.4, z + 6], [x, 3.0, z + 1], 50); }); },
    // 15 ---- Zoe, Mom, Gary's hat: four
    hugs(t, D) { NITE(14); cutAt(t, D, [.28, .55],
      (u, d) => { show(pip, zoe); place(pip, 12, -6, PI / 2); place(zoe, 14.6, -6, -PI / 2); hugPose(pip); hugPose(zoe); pip.face('grin'); zoe.face('happy'); N(pip, 2, YEL, 1.2 * pop(u, .1)); N(zoe, 212, GRN, .9);
        glide(u, d, [13.3, 5, 4], [13.3, 5, 3], [13.3, 4.6, -6], 50); },
      (u, d) => { show(pip, mom); place(pip, 12, -6, -PI / 2); place(mom, 9.4, -6, PI / 2); hugPose(pip); hugPose(mom); pip.face('happy'); mom.face('grin'); N(pip, 3, YEL, 1.2 * pop(u, .1)); N(mom, 50, GRN, .9);
        glide(u, d, [10.7, 5, 4], [10.7, 5, 3], [10.7, 4.6, -6], 50); },
      (u, d) => { show(pip, gary); place(gary, GX, 8, PI); ghost(gary, .14, true); idle(gary, u); gary.face('shock'); N(gary, 0, RED);
        place(pip, GX, 5.4, 0); hugPose(pip); pip.face('grin'); N(pip, 4, YEL, 1.3 * pop(u, .15));
        glide(u, d, [GX - 12.5, 5, 6.7], [GX - 11.8, 5, 6.7], [GX, 4.8, 6.7], 50); }); },
    // 16 ---- Gary's number says one now -> loop
    last(t, D) { NITE(14); cutAt(t, D, [.5],
      (u, d) => { show(gary); place(gary, GX, 8, PI); const on = u > d * .25; ghost(gary, on ? .75 : .12, true); pose(gary, on ? 'cheer' : 'shrug', u); gary.face(on ? 'grin' : 'shock');
        N(gary, on ? 1 : 0, on ? GRN : RED, 1.3 * pop(u, d * .25)); shotOn(u, d, gary, { dist: 10, yaw: .2, look: 4.8, h: 5 }); },
      (u, d) => { show(gary, pip, zoe, mom); dog.visible = true; place(gary, GX, 8, PI); ghost(gary, .75, true); pose(gary, 'wave', u); gary.face('happy'); N(gary, 1, GRN);
        place(pip, GX - 1, 4.5, PI + .15); pose(pip, 'cheer', u); pip.face('grin'); N(pip, 4, YEL, 1.15);
        place(zoe, GX - 4.5, 3.8, PI - .3); pose(zoe, 'wave', u); zoe.face('happy'); N(zoe, 212, GRN);
        place(mom, GX + 3.5, 3.2, PI + .4); idle(mom, u); mom.face('happy'); N(mom, 50, GRN);
        DOG(GX + 1.3, 1.2, PI - .3, u, { wag: 2 }); glide(u, d, [GX - .5, 5, -10], [GX - .5, 5.1, -8.5], [GX - .5, 4.8, 5], 50); }); },
  };
  // every shot starts clean: no props, solid avatars, numbers on
  const clean = () => { dog.visible = false; plate.visible = false; smoke.forEach(s => s.visible = false); poster.visible = false; bdaySign.visible = false; calendar.visible = false;
    hat.visible = false; lastCookie.visible = false; kGlow.intensity = 0; lastCookie.scale.setScalar(1); dog.userData.head.rotation.set(0, 0, 0);
    for (const r in C) { ghost(C[r], 1); nums[r].visible = false; nums[r].position.y = 7.0; } renderer.toneMappingExposure = 1.0; };
  return Object.fromEntries(Object.entries(S).map(([k, f]) => [k, (t, D) => { clean(); f(t, D); }]));
}
