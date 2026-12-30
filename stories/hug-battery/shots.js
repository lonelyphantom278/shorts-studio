// Story: in this world everyone has a battery on their chest; hugs charge it; at zero you fade away. Milo is always 100%, Mom is at 4%.
// Operation Hug Mom (before school, during her phone call, Theo forced to hug her) gets her to 5% and back to 4%. At midnight Mom sneaks in and
// hugs him asleep: her battery goes down, his goes up — every night of his life she gave him hers. He hugs her back and doesn't let go.
// Duck: hidden on the kitchen counter by the window (line "plan"), revealed on Mom's palm in the last shot.
// Sets: lib.kitchen 3000, lib.livingRoom 4600, engine street (house 8), engine bedroom at night.
export const cast = { kid: 'pip', mom: 'mom', theo: 'theo', t1: 'teacher', t2: 'mayor' };
let K, L, duck, phone, plan, plate, flow = [], nightLamp, moonFill;
const BAT = new Map();

export async function setup(E) {
  const { THREE, scene, std, lib, C, HD } = E; const PI = Math.PI;
  for (const c of Object.values(C)) lib.bigHead(c, 1.15);
  const ao = E.composer.passes.find(p => p.overrideVisibility);   // sprites must not turn black in the AO pass
  if (ao) { const o = ao.overrideVisibility.bind(ao); ao.overrideVisibility = function () { o(); this.scene.traverse(obj => { if (obj.isSprite || obj.isPoints) obj.visible = false; }); }; }
  // ---------- the chest battery (the premise, readable on a phone in every shot) ----------
  for (const c of [C.kid, C.mom, C.theo, C.t1, C.t2]) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 300; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.14), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false }));
    m.position.set(0, .15, .52); c.J.Torso.add(m); BAT.set(c, { cv, tx, m, key: '' });
  }
  lib.battery = (c, pct, flash = 0) => {
    const b = BAT.get(c); const p = Math.max(0, Math.min(100, Math.round(pct))), key = p + '';
    b.m.visible = true; b.m.scale.setScalar(1 + .3 * Math.max(0, flash));
    if (b.key === key) return; b.key = key; const g = b.cv.getContext('2d'); g.clearRect(0, 0, 512, 300);
    const col = p > 50 ? '#3dff5a' : p > 20 ? '#ffd21a' : '#ff2a2a';
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.shadowColor = col; g.shadowBlur = 28; rr(18, 40, 440, 220, 34); g.fillStyle = 'rgba(10,12,18,.88)'; g.fill(); g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.stroke();
    g.fillStyle = '#ffffff'; rr(462, 112, 34, 76, 10); g.fill();
    g.shadowBlur = 36; g.fillStyle = col; if (p > 0) { rr(40, 62, Math.max(26, 396 * p / 100), 176, 20); g.fill(); }
    g.shadowBlur = 0; g.font = '900 150px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 18; g.strokeStyle = '#000'; g.strokeText(p + '%', 238, 156); g.fillStyle = '#fff'; g.fillText(p + '%', 238, 156); b.tx.needsUpdate = true;
  };
  lib.noBattery = c => { BAT.get(c).m.visible = false; };
  // ---------- sets ----------
  K = lib.kitchen(3000, 0); L = lib.livingRoom(4600, 0); lib.furnishBedroom(); lib.decorateStreet();
  // pancakes on the kitchen table
  plate = new THREE.Group(); K.g.add(plate); plate.position.set(-1, 3.55, 2.2);
  { const p0 = new THREE.Mesh(new THREE.CylinderGeometry(1.0, .9, .1, 24), std(0xffffff)); plate.add(p0);
    for (let i = 0; i < 5; i++) { const pc = new THREE.Mesh(new THREE.CylinderGeometry(.72, .72, .16, 24), std(0xd89a4a, { roughness: .7 })); pc.position.y = .13 + i * .17; pc.castShadow = true; plate.add(pc); }
    const bt = new THREE.Mesh(new THREE.BoxGeometry(.35, .14, .35), std(0xfff0a0)); bt.position.y = 1.0; plate.add(bt); }
  // the duck: hidden on the counter under the kitchen window, later on Mom's palm
  duck = lib.duck(.55); duck.position.set(3000 - 1.4, 3.95, -10.2); duck.rotation.y = .5;
  // Mom's phone (beside her head) and the plan sign
  phone = new THREE.Mesh(new THREE.BoxGeometry(.18, 1.1, .55), std(0x1a1a22, { roughness: .3 })); HD(C.mom).add(phone); phone.position.set(-1.0, 1.4, .1); phone.visible = false;
  plan = lib.sign('OPERATION\nHUG MOM', { pw: 2.2, ph: 1.45, w: 512, h: 340, bg: '#fff4c8', fg: '#e0203a', font: '900 92px sans-serif' }); plan.visible = false;
  // midnight: warm light from the open door, cold moon fill through the window
  nightLamp = new THREE.PointLight(0xffc880, 0, 34, 1.4); nightLamp.position.set(13.5, 6.5, 404); scene.add(nightLamp);
  moonFill = new THREE.PointLight(0x7a9aff, 0, 40, 1.2); moonFill.position.set(-5, 9, 389); scene.add(moonFill);
  // light flowing from Mom's battery to Milo's
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0x7dff8a, toneMapped: false })); scene.add(s); s.visible = false; flow.push(s); }
}

export function shots(E) {
  const { show, place, C, lib, clamp01, ease, now, room, street, HD, LA, RA, LL, RL, THREE } = E; const PI = Math.PI;
  const { kid, mom, theo, t1, t2 } = C;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const chest = (c, dy = 0) => { c.root.updateMatrixWorld(true); return c.J.Torso.getWorldPosition(new THREE.Vector3()).add(V(0, dy, 0)); };
  const face2 = (a, b) => { a.root.rotation.y = Math.atan2(b.root.position.x - a.root.position.x, b.root.position.z - a.root.position.z); };
  // hug: a wraps both arms around b (hands reach behind b's back), leans in, head on the shoulder
  function hug(a, b, k, tight = 1) {
    if (k <= 0) return; const P = chest(b, .3), y = a.root.rotation.y, left = V(Math.cos(y), 0, -Math.sin(y)), fwd = V(Math.sin(y), 0, Math.cos(y));
    lib.lean(a, .14 * k * tight, 0); lib.plantFeet(a);
    lib.aimArm(a, 'L', P.clone().addScaledVector(left, 1.4).addScaledVector(fwd, .9), k); lib.aimArm(a, 'R', P.clone().addScaledVector(left, -1.4).addScaledVector(fwd, .9), k);
    HD(a).rotation.z += .2 * k; HD(a).rotation.x += .1 * k;
  }
  const KITCH = () => { E.DAY(); K.show(); K.light({ warm: 1 }); duck.visible = true; };
  const LIVING = () => { E.DAY(); L.show(); L.light({ warm: 1 }); };
  const pulse = (t, at) => t > at && t < at + .5 ? Math.sin((t - at) / .5 * PI) : 0;
  // kitchen blocking: Milo by the table, Mom facing him
  const KM = [3000 + 5, 6.2], KMOM = [3000 + 9.6, 5.6];
  function kitchenPair(t, momPct = 4) {
    KITCH(); show(kid, mom); place(kid, KM[0], KM[1], 0, 0); place(mom, KMOM[0], KMOM[1], 0, 0); face2(kid, mom); face2(mom, kid); kid.root.rotation.y -= .7; mom.root.rotation.y += .7;
    lib.battery(kid, 100); lib.battery(mom, momPct); lib.life(kid, t, .8); lib.life(mom, t + 3, .6);
  }
  // two-shot from the open front of the kitchen: both people and both batteries readable
  const two = (t, D, push = 2) => { const mx = (KM[0] + KMOM[0]) / 2, mz = (KM[1] + KMOM[1]) / 2, k = ease(clamp01(t / D));
    E.camera.fov = 62; E.camera.updateProjectionMatrix(); E.cam([mx - .5, 4.6, mz + 9.5 - push * k], [mx, 3.7, mz]); };
  return {
    // 1. the rule + the first image: green 100% kid next to red 4% mom
    hook(t, D) { kitchenPair(t); kid.face(t < D * .55 ? 'happy' : 'worried'); mom.face('happy');
      if (t > D * .62) { lib.battery(mom, 4, pulse(t, D * .62)); lib.react(kid, t, D * .62, 'scared'); }
      lib.fast(t, D,
        (t, D) => two(t, D),
        (t, D) => lib.angle(t, D, kid, 'low', { yaw: -.6 }),
        (t, D) => lib.angle(t, D, kid, 'hand', { at: chest(kid, .2) }),
        (t, D) => lib.angle(t, D, mom, 'hand', { at: chest(mom, .2) })); },
    // 2. "mine has always been 100%": proud kid, morning
    mine(t, D) { kitchenPair(t); kid.face(t < D * .5 ? 'grin' : 'happy'); mom.face('happy'); lib.battery(kid, 100, pulse(t, .3));
      if (t < D * .5) lib.pose(kid, 'hipHands', t, 1); else lib.pose(kid, 'cheer', t, .6);
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, kid, 'low', { yaw: -.6 }),
        (t, D) => lib.angle(t, D, kid, 'hand', { at: chest(kid, .2) }),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: -.5 })); },
    // 3. he sees Mom's: 4%
    moms(t, D) { kitchenPair(t); kid.face(t < D * .3 ? 'neutral' : 'shock'); mom.face('happy'); lib.battery(mom, 4, pulse(t, D * .45));
      lib.react(kid, t, D * .3, 'shock'); lib.emote(kid, '!', t - D * .3);
      lib.fast(t, D,
        (t, D) => two(t, D, 3),
        (t, D) => lib.angle(t, D, mom, 'hand', { at: chest(mom, .2) }),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: -.5 })); },
    // 4. "It's just an old battery, sweetie. Eat your pancakes."
    old(t, D) { kitchenPair(t); kid.face('worried'); if (t > D * .3) { lib.gesture(mom, t, .8); lib.speak(mom, t, 'happy'); } else mom.face('happy');
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, mom, 'face', { yaw: .5 }),
        (t, D) => lib.angle(t, D, mom, 'low', { yaw: .6 }),
        (t, D) => two(t, D, 3),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: -.5 })); },
    // 5. the plan (sign), duck hidden on the counter by the window
    plan(t, D) { KITCH(); show(kid); place(kid, 3000 + 4, 5, 0, 0); lib.battery(kid, 100); kid.face(t < D * .5 ? 'focus' : 'smug');
      lib.pose(kid, 'hold', t, 1); plan.visible = true; kid.root.updateMatrixWorld(true);
      const h = lib.handWorld(kid, 'L').lerp(lib.handWorld(kid, 'R'), .5); plan.position.copy(h).add(V(Math.sin(kid.root.rotation.y) * .4, .9, Math.cos(kid.root.rotation.y) * .4)); plan.rotation.set(0, kid.root.rotation.y, 0);
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, kid, 'low', { yaw: .1 }),
        (t, D) => { E.camera.fov = 58; E.camera.updateProjectionMatrix(); E.cam([3004.5, 5.2, 12.5 - 1.5 * ease(clamp01(t / D))], [3004, 4.6, 5]); },
        (t, D) => lib.angle(t, D, kid, 'low', { yaw: .5 })); },
    // 6. hug before school (street, townspeople walking by), during her phone call (living room)
    hugs(t, D) { const u = t / D;
      if (u < .55) { E.GOLDEN(); show(kid, mom, t1, t2); const hx = E.houseX(8);
        place(mom, hx - 1, -12.6, 0, 0); place(kid, hx - 1, -10.4, PI, 0); hug(kid, mom, clamp01(t / .4)); hug(mom, kid, clamp01(t / .5), .4);
        lib.battery(kid, 100); lib.battery(mom, 4); kid.face('grin'); mom.face('laugh'); lib.battery(t1, 63); lib.battery(t2, 81);
        lib.go(t1, [hx - 20, -8.4], [hx + 14, -8.4], clamp01(t / (D * .7))); lib.go(t2, [hx + 22, -9.8], [hx - 10, -9.8], clamp01(t / (D * .7)));
        lib.fast(t, D * .55,
          (t, D) => lib.angle(t, D, kid, 'wide', { yaw: .9, dist: 10 }),
          (t, D) => lib.angle(t, D, mom, 'face', { yaw: .5 })); }
      else { const t2_ = t - D * .55, D2 = D * .45; LIVING(); show(kid, mom); place(mom, 4600 + 4, 7, .3, 0); place(kid, 4600 + 6.2, 7.6, -PI / 2, 0);
        phone.visible = true; lib.aimArm(mom, 'L', phone.getWorldPosition(V(0, 0, 0)), 1); lib.speak(mom, t, 'neutral'); hug(kid, mom, clamp01(t2_ / .3));
        lib.battery(kid, 100); lib.battery(mom, 4); kid.face('grin'); lib.life(mom, t, .5);
        lib.fast(t2_, D2,
          (t, D) => lib.angle(t, D, mom, 'low', { yaw: .2 }),
          (t, D) => { E.camera.fov = 58; E.camera.updateProjectionMatrix(); E.cam([4605.6, 4.6, 14.5 - 1.2 * ease(clamp01(t / D))], [4605.2, 4.2, 7.3]); }); } },
    // 7. best friend Theo forced to hug her; he hated it
    theo(t, D) { LIVING(); show(kid, mom, theo); place(mom, 4600 + 4, 7, .5, 0); place(theo, 4600 + 6.2, 7.5, -PI / 2, 0); place(kid, 4600 + 1, 10.5, .4, 0);
      const k = clamp01((t - .3) / .6); hug(theo, mom, k * .8); lib.battery(theo, 77); lib.battery(mom, 4); lib.battery(kid, 100);
      theo.face(t > D * .5 ? 'angry' : 'sus'); mom.face('laugh'); kid.face('grin'); lib.pose(kid, 'pointUp', t, .0); lib.pointAt(kid, chest(theo), t, 1);
      if (t > D * .5) lib.emote(theo, 'anger', t - D * .5);
      lib.fast(t, D,
        (t, D) => { E.camera.fov = 60; E.camera.updateProjectionMatrix(); E.cam([4604.6, 4.4, 17 - 1.5 * ease(clamp01(t / D))], [4604.8, 3.8, 8.2]); },
        (t, D) => { E.camera.fov = 55; E.camera.updateProjectionMatrix(); const h = HD(theo).getWorldPosition(V(0, 0, 0)); E.cam([h.x - 3.2 + .4 * t, h.y + .5, h.z + 1.4], h.toArray()); },
        (t, D) => lib.angle(t, D, kid, 'low', { yaw: 0 })); },
    // 8. up to 5%, back to 4%
    drop(t, D) { kitchenPair(t, t < D * .5 ? 5 : 4); lib.battery(mom, t < D * .5 ? 5 : 4, pulse(t, .2) + pulse(t, D * .5));
      kid.face(t < D * .5 ? 'grin' : 'sad'); mom.face('happy'); if (t > D * .5) { lib.react(kid, t, D * .5, 'sad'); lib.pose(kid, 'headHands', t, .8); }
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, mom, 'hand', { at: chest(mom, .2) }),
        (t, D) => two(t, D),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: -.5 })); },
    // 9. can't sleep; midnight; the door creaks open
    door(t, D) { E.NIGHT(); street.visible = false; room.visible = true; show(kid); E.bedPose(kid, 0); lib.battery(kid, 100); kid.face(t < D * .5 ? 'worried' : 'shock');
      HD(kid).rotation.y = t > D * .5 ? -.6 : 0; const op = clamp01((t - D * .5) / (D * .4)); room.userData.door.rotation.y = -1.3 * ease(op);
      nightLamp.intensity = 140 * op; moonFill.intensity = 60;
      lib.fast(t, D,
        (t, D) => { window.DOF = .6; lib.angle(t, D, kid, 'high'); },
        (t, D) => { E.camera.fov = 55; E.camera.updateProjectionMatrix(); E.cam([2, 4.5, 404 - 1.5 * clamp01(t / D)], [14.5, 4.6, 402]); },
        (t, D) => { E.camera.fov = 50; E.camera.updateProjectionMatrix(); const h = HD(kid).getWorldPosition(V(0, 0, 0)); E.cam([h.x + .3, h.y + 3.4 - .3 * t, h.z + 1.4], h.toArray()); }); },
    // 10. it was Mom. She knelt by the bed and hugged him (he pretends to sleep)
    knelt(t, D) { E.NIGHT(); street.visible = false; room.visible = true; show(kid, mom); E.bedPose(kid, 0); room.userData.door.rotation.y = -1.3; nightLamp.intensity = 140; moonFill.intensity = 60;
      lib.battery(kid, 100); lib.battery(mom, 4); kid.face('blank'); const u = t / D;
      if (u < .45) { lib.go(mom, [12, 404], [.2, 395], u / .45); mom.face('sad'); }
      else { place(mom, .2, 395, PI / 2, 0); lib.pose(mom, 'kneel', t, clamp01((u - .45) / .15)); const k = clamp01((u - .55) / .2);
        lib.aimArm(mom, 'L', chest(kid).add(V(0, .4, -1.2)), k); lib.aimArm(mom, 'R', chest(kid).add(V(0, .4, 1.2)), k); mom.face('love'); }
      lib.fast(t, D,
        (t, D) => { E.camera.fov = 58; E.camera.updateProjectionMatrix(); E.cam([-4.5, 4.4, 402], [6, 3.6, 398]); },
        (t, D) => { E.camera.fov = 55; E.camera.updateProjectionMatrix(); const h = HD(mom).getWorldPosition(V(0, 0, 0)); E.cam([h.x + 2.6, h.y + 1.0, h.z + 2.4 - .4 * t], [h.x, h.y - .1, h.z]); },
        (t, D) => { window.DOF = .5; E.camera.fov = 55; E.camera.updateProjectionMatrix(); E.cam([1 - .5 * clamp01(t / D), 8.5, 399], [3.2, 2.8, 394.5]); }); },
    // 11. her battery went down, mine went up (light flows from her chest to his)
    flow(t, D) { E.NIGHT(); street.visible = false; room.visible = true; show(kid, mom); E.bedPose(kid, 0); room.userData.door.rotation.y = -1.3; nightLamp.intensity = 140; moonFill.intensity = 60;
      place(mom, .2, 395, PI / 2, 0); lib.pose(mom, 'kneel', t, 1); lib.aimArm(mom, 'L', chest(kid).add(V(0, .4, -1.2)), 1); lib.aimArm(mom, 'R', chest(kid).add(V(0, .4, 1.2)), 1);
      kid.face('blank'); mom.face('love'); const u = t / D, mp = u < .5 ? 4 - 1 * clamp01(u / .3) : 3, kp = u < .5 ? 99 : 99 + clamp01((u - .5) / .25);
      lib.battery(mom, mp, pulse(t, D * .3)); lib.battery(kid, kp, pulse(t, D * .75));
      const A = chest(mom, .2), B = chest(kid, .3);
      flow.forEach((s, i) => { const f = ((t * .9 + i / flow.length) % 1); s.visible = true; s.position.lerpVectors(A, B, f); s.position.y += Math.sin(f * PI) * 1.3; s.scale.setScalar(.6 + .6 * Math.sin(f * PI)); });
      lib.fast(t, D,
        (t, D) => { window.DOF = .4; E.camera.fov = 55; E.camera.updateProjectionMatrix(); E.cam([1.2, 9.5 - t * .4, 399.5], [2.8, 2.8, 394.6]); },
        (t, D) => { E.camera.fov = 50; E.camera.updateProjectionMatrix(); const hm = HD(mom).getWorldPosition(V(0, 0, 0)); E.cam([hm.x + 2.6, hm.y + 1.0, hm.z + 2.4 - .4 * t], [hm.x, hm.y - .3, hm.z]); },
        (t, D) => { E.camera.fov = 50; E.camera.updateProjectionMatrix(); E.cam([6.5, 6.2, 396.5 + t * .3], B.toArray()); }); },
    // 12. every night of my life she'd been giving me hers (he opens his eyes; she doesn't see)
    hers(t, D) { E.NIGHT(); street.visible = false; room.visible = true; show(kid, mom); E.bedPose(kid, 0); room.userData.door.rotation.y = -1.3; nightLamp.intensity = 140; moonFill.intensity = 60;
      place(mom, .2, 395, PI / 2, 0); lib.pose(mom, 'kneel', t, 1); lib.aimArm(mom, 'L', chest(kid).add(V(0, .4, -1.2)), 1); lib.aimArm(mom, 'R', chest(kid).add(V(0, .4, 1.2)), 1);
      lib.battery(mom, 3); lib.battery(kid, 100); mom.face('sad'); kid.face(t < D * .4 ? 'blank' : 'cry'); if (t > D * .4) lib.emote(kid, 'tears', t - D * .4);
      lib.fast(t, D,
        (t, D) => { E.camera.fov = 52; E.camera.updateProjectionMatrix(); const h = HD(mom).getWorldPosition(V(0, 0, 0)); E.cam([h.x + 2.6, h.y + 1.0, h.z + 2.4 - .3 * t], h.toArray()); },
        (t, D) => { E.camera.fov = 48; E.camera.updateProjectionMatrix(); const h = HD(kid).getWorldPosition(V(0, 0, 0)); E.cam([h.x + .4, h.y + 3.6 - t * .2, h.z + 1.2], h.toArray()); },
        (t, D) => { window.DOF = .4; E.camera.fov = 55; E.camera.updateProjectionMatrix(); E.cam([1, 9, 399], [3, 2.8, 394.5]); }); },
    // 13. he sits up and hugs her back; both batteries climb
    back(t, D) { E.NIGHT(); street.visible = false; room.visible = true; show(kid, mom); room.userData.door.rotation.y = -1.3; nightLamp.intensity = 140; moonFill.intensity = 60;
      const k = clamp01(t / .7); E.bedPose(kid, k); kid.root.rotation.y = -PI / 2 * k; place(mom, 1.4, 395.4, PI / 2, 0); lib.pose(mom, 'kneel', t, 1);
      hug(mom, kid, 1, .3); if (k > .5) hug(kid, mom, clamp01((t - .4) / .4)); kid.face('cry'); mom.face(t > D * .5 ? 'cry' : 'shock');
      const g = clamp01((t - D * .45) / (D * .5)); lib.battery(mom, 3 + 38 * g, pulse(t, D * .45)); lib.battery(kid, 100);
      if (t > D * .6) { lib.emote(mom, 'heart', t - D * .6); lib.emote(kid, 'heart', t - D * .7); }
      lib.fast(t, D,
        (t, D) => { E.camera.fov = 55; E.camera.updateProjectionMatrix(); E.cam([-3.5, 4.2, 402], [2.6, 3.6, 396]); },
        (t, D) => { window.DOF = .5; E.camera.fov = 55; E.camera.updateProjectionMatrix(); E.cam([4.5, 8.5 - .5 * t, 403], [2.6, 3.4, 395.4]); },
        (t, D) => { E.camera.fov = 50; E.camera.updateProjectionMatrix(); const h = HD(mom).getWorldPosition(V(0, 0, 0)); E.cam([h.x + 2.6, h.y + 1.2, h.z + 3.0 - .4 * t], [h.x + .8, h.y - .4, h.z]); }); },
    // 14. now we charge each other every night (morning kitchen, both green); duck revealed on Mom's palm -> loop
    last(t, D) { kitchenPair(t, 41); lib.battery(mom, 41 + Math.min(59, t * 8)); kid.face('laugh'); mom.face('laugh'); duck.visible = true;
      hug(kid, mom, clamp01(t / .5)); lib.carry(mom, duck, 'L'); lib.emote(kid, 'heart', t);
      lib.fast(t, D,
        (t, D) => two(t, D),
        (t, D) => lib.angle(t, D, mom, 'face', { yaw: .6 }),
        (t, D) => lib.angle(t, D, mom, 'hand', { at: duck.position })); },
  };
}
