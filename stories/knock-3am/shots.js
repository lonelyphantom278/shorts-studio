// knock-3am: in this world, every night at 3 AM everyone hears one knock on their door. Never open it.
// Twist: the knocker is you from tomorrow, warning yourself. Cold open = the last image (two identical boys face to face in the open doorway).
// Sets: engine street at night (house 8 = ours), hallway + front door (z 585) with a rainy porch built outside it, bedroom at 2:59.
// Duck: hidden on our porch beside the wet footprints (prints), revealed in the wet boy's hand at the open door (last).
export const cast = { kid: 'kai', twin: 'kai', henley: 'fogg', n1: 'ben', n2: 'teacher', n3: 'mayor' };
let porch, rain, ring = [], prints, ourPrints, duck, clockBed, clockHall, poster, mask, car, boxes, porchLamp;
const HX = () => 0;

export async function setup(E) {
  const { THREE, scene, std, lib, C, box, camera } = E; const PI = Math.PI;
  for (const c of Object.values(C)) lib.bigHead(c, 1.15);
  if (!camera.parent) scene.add(camera);
  // ----- materials for "who is knocking": shadows (before the twist) and blue ghosts (the twist) -----
  for (const c of [C.n1, C.n2, C.n3, C.twin]) {
    c._mats = []; c.root.traverse(o => { if (o.isMesh) c._mats.push([o, o.material]); });
  }
  const shadowM = new THREE.MeshStandardMaterial({ color: 0x07080c, roughness: 1 });
  const ghostM = new THREE.MeshStandardMaterial({ color: 0x7ab8ff, emissive: 0x2a6cff, emissiveIntensity: 1.2, transparent: true, opacity: .7, roughness: .4 });
  lib.look = (c, mode) => { for (const [o, m] of c._mats) o.material = mode === 'shadow' ? shadowM : mode === 'ghost' ? ghostM : m; };
  // ----- the porch outside the hallway front door (z < 584.4): planks, posts, a dim lamp, rain -----
  porch = new THREE.Group(); scene.add(porch);
  box(14, .4, 10, E.surf('planks', 3, 2, 0x8a7a6a), 0, -.2, 579, porch);
  for (const x of [-6.5, 6.5]) box(.5, 10, .5, std(0xe8e2d6), x, 5, 575, porch);
  box(14, .5, 10, std(0x3a3a44), 0, 10.2, 579, porch);
  porchLamp = new THREE.PointLight(0xffd08a, 40, 18, 1.5); porchLamp.position.set(3.5, 8.5, 583.5); porch.add(porchLamp);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.35, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe0a0, toneMapped: false })); bulb.position.copy(porchLamp.position); porch.add(bulb);
  const rg = new THREE.BufferGeometry(), N = 1400, P = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) { const x = (Math.random() - .5) * 40, y = Math.random() * 22, z = 560 + Math.random() * 24; P.set([x, y, z, x - .05, y - .9, z], i * 6); }
  rg.setAttribute('position', new THREE.BufferAttribute(P, 3));
  rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0x9ab4d8, transparent: true, opacity: .55 })); rain.userData.base = P.slice(); scene.add(rain);
  // ----- knock rings: a pulse of light on a door at the moment of a knock -----
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(.9, 1.15, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); r.visible = false; scene.add(r); ring.push(r); }
  // ----- wet footprints on every north porch; ours (house 8) match my shoe -----
  prints = new THREE.Group(); scene.add(prints); const pm = new THREE.MeshStandardMaterial({ color: 0x1a2430, roughness: .15, metalness: .2, transparent: true, opacity: .85 });
  for (let h = 4; h < 12; h++) for (let k = 0; k < 5; k++) { const s = k % 2 ? 1 : -1, f = new THREE.Mesh(new THREE.CircleGeometry(.32, 16), pm);
    f.scale.set(.75, 1.35, 1); f.rotation.x = -PI / 2; f.position.set(E.houseX(h) - 1.3 + s * .45, .45, -12.5 - k * 1.4); prints.add(f); }
  porch.userData.prints = new THREE.Group(); porch.add(porch.userData.prints);
  for (let k = 0; k < 4; k++) { const sx = k % 2 ? 1 : -1, f = new THREE.Mesh(new THREE.CircleGeometry(.32, 16), pm); f.scale.set(.75, 1.35, 1); f.rotation.x = -PI / 2; f.position.set(sx * .45, .02, 583.6 - k * 1.3); porch.userData.prints.add(f); }
  // ----- clocks and the poster -----
  const clockTex = t => lib.txt(t, { w: 256, h: 128, bg: '#050505', fg: '#ff2a2a', font: '900 96px monospace' });
  clockBed = new THREE.Mesh(new THREE.BoxGeometry(1.9, .95, .6), [std(0x111111), std(0x111111), std(0x111111), std(0x111111), new THREE.MeshBasicMaterial({ map: clockTex('2:59'), toneMapped: false }), std(0x111111)]);
  clockBed.position.set(7.6, 3.4, 390.5); clockBed.rotation.y = -.35; scene.add(clockBed);
  clockBed.userData.set = t => { clockBed.material[4].map = clockTex(t); };
  clockHall = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: clockTex('3:00'), toneMapped: false })); clockHall.position.set(-6.5, 10.5, 585.35); scene.add(clockHall);
  clockHall.userData.set = t => { clockHall.material.map = clockTex(t); };
  poster = lib.sign('AT 3 AM\nNEVER OPEN\nTHE DOOR', { pw: 3.6, ph: 3.6, w: 512, h: 512, bg: '#fff3c4', fg: '#c01020', font: '900 86px sans-serif' });
  poster.position.set(6.8, 7.4, 585.4); poster.rotation.y = 0;
  // ----- peephole mask: a black card with a round hole, stuck to the camera -----
  mask = new THREE.Mesh(new THREE.RingGeometry(.2, 4, 64), new THREE.MeshBasicMaterial({ color: 0x000000, depthTest: false, depthWrite: false })); mask.renderOrder = 999;
  mask.position.set(0, 0, -.5); camera.add(mask); mask.visible = false;
  // ----- Mr. Henley moving away: car + boxes -----
  car = lib.car(0x8a9aa8); car.position.set(E.houseX(10) + 2, 0, -5.5); car.rotation.y = PI / 2; car.visible = false;
  boxes = new THREE.Group(); scene.add(boxes); for (let i = 0; i < 4; i++) box(1.6, 1.3, 1.6, std(0xc8a070), 0, .65 + (i > 1 ? 1.3 : 0), 0, boxes).position.x = (i % 2) * 1.7;
  boxes.position.set(E.houseX(10) - 2, 0, -9); boxes.visible = false;
  duck = lib.duck(.45);
}

export function shots(E) {
  const { show, place, C, lib, clamp01, ease, THREE, HD, LA, RA } = E; const PI = Math.PI;
  const { kid, twin, henley, n1, n2, n3 } = C;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const camAt = (p, t, fov = 60) => { E.camera.fov = fov; E.camera.updateProjectionMatrix(); E.cam(p, t); };
  const hide = () => { porch.visible = rain.visible = prints.visible = false; ring.forEach(r => r.visible = false); mask.visible = false; car.visible = boxes.visible = false;
    duck.visible = false; for (const c of [n1, n2, n3, twin]) lib.look(c, 'normal'); };
  const knockRing = (i, P, t, at) => { const u = (t - at) / .45; const r = ring[i]; if (u < 0 || u > 1) return; r.visible = true; r.position.copy(P); r.scale.setScalar(.6 + 2.2 * u); r.material.opacity = 1 - u; };
  const rainAt = t => { rain.visible = true; const a = rain.geometry.attributes.position, b = rain.userData.base; for (let i = 0; i < a.count; i++) { const y = ((b[i * 3 + 1] - t * 30) % 22 + 22) % 22; a.array[i * 3 + 1] = y - (i % 2 ? .9 : 0); } a.needsUpdate = true; };
  // night street; neighbours (or their tomorrow-selves) knocking at their own doors
  const doorOf = h => V(E.houseX(h) - 1.3, 0, -20.6);
  const STREET = () => { hide(); E.NIGHT(); E.street.visible = true; for (let i = 0; i < 16; i++) E.lampsOn && E.lampsOn(E.houseX(i)); };
  function knockers(t, mode) {
    show(n1, n2, n3); const hs = [5, 7, 9]; [n1, n2, n3].forEach((c, i) => { const d = doorOf(hs[i]); place(c, d.x, d.z + 2.2, PI, 0); lib.look(c, mode);
      const k = Math.max(0, Math.sin((t - i * .25) * 9)); RA(c).rotation.set(-1.6 - .25 * k, 0, .1); lib.life(c, t, .3);
      knockRing(i, V(d.x, 5.2, d.z + .5), (t + i * .3) % 1.2, .1); });
  }
  // hallway at night: warm lamp inside, rainy porch outside the front door
  const HALL = () => { hide(); E.INSIDE(); E.hall.visible = true; E.outside.visible = false; porch.visible = true; porch.userData.prints.visible = false; rain.position.set(0, 0, 0); rainAt(E.now ? E.now(0) : 0); };
  const door = a => { E.fdoor.rotation.y = a; };
  return {
    // 1. the rule: our street at 3 AM, a knock lands on a door
    hook(t, D) { STREET(); show(kid); place(kid, E.houseX(8) - 1.3, -16.5, 0, 0); kid.face(t < D * .6 ? 'worried' : 'scared'); lib.life(kid, t, 1.2);
      knockers(t, 'shadow'); rainAt(t); rain.position.set(E.houseX(8) - 20, 0, -585);
      lib.fast(t, D,
        (t, D) => camAt([E.houseX(8) + 6, 3 + t * .4, -2 - t], [E.houseX(7), 4.5, -20], 62),
        (t, D) => lib.angle(t, D, n2, 'low', { yaw: 2.6 }),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: .2 })); },
    // 2. every house, every night — who's knocking? (black silhouettes at every door)
    every(t, D) { STREET(); knockers(t, 'shadow');
      lib.fast(t, D,
        (t, D) => { window.DOF = .3; camAt([E.houseX(10), 14 - t, 2], [E.houseX(7), 3, -20], 58); },
        (t, D) => camAt([E.houseX(5) + 4, 4.5, -12 - t * .5], [E.houseX(5) - 1.3, 4.6, -20], 55),
        (t, D) => camAt([E.houseX(9) - 5, 3.5, -13 + t * .4], [E.houseX(9) - 1.3, 4.6, -20], 55)); },
    // 3. the rule: never open it (poster in the hallway, the kid backing away from the door)
    never(t, D) { HALL(); show(kid); door(0); clockHall.userData.set('3:00'); lib.go(kid, [0, 590.5], [0, 594], clamp01(t / D)); kid.root.rotation.y = PI; kid.face('scared');
      lib.fast(t, D,
        (t, D) => camAt([5, 7, 597 - t], [6.8, 7.4, 585.4], 52),
        (t, D) => camAt([-3, 5, 598], [0, 4.5, 588], 60)); },
    // 4. Mr. Henley moved away the next morning (car, boxes, he looks back, scared)
    henley(t, D) { hide(); E.GOLDEN(); E.street.visible = true; car.visible = boxes.visible = true; show(henley, kid);
      const hx = E.houseX(10); lib.go(henley, [hx - 1.3, -17], [hx, -9.5], clamp01(t / (D * .6))); lib.carry(henley, boxes.children[3], 'L');
      boxes.children[3].visible = true; henley.face(t > D * .55 ? 'scared' : 'worried'); if (t > D * .6) { henley.root.rotation.y = -2.3; lib.lookAt(henley, kid.root.position.clone().setY(4), 1); }
      place(kid, hx - 8, -10, PI / 2, 0); kid.face('sus'); lib.life(kid, t);
      lib.fast(t, D,
        (t, D) => camAt([hx - 5, 4.6, 3 - t * .6], [hx - .5, 3.6, -11], 58),
        (t, D) => { const h = HD(henley).getWorldPosition(V(0, 0, 0)); camAt([h.x - 2.6, h.y + .3, h.z + 2.6], h.toArray(), 52); },
        (t, D) => lib.angle(t, D, kid, 'low', { yaw: .5 })); },
    // 5. wet footprints on every porch; ours are my size (duck hidden on the porch)
    prints(t, D) { hide(); E.GOLDEN(); E.street.visible = true; prints.visible = true; show(kid); const x = E.houseX(8) - 1.3;
      place(kid, x - .9, -13.6, PI, 0); kid.face(t > D * .55 ? 'shock' : 'focus'); duck.visible = true; duck.position.set(x + 2.1, .5, -19.2); duck.rotation.y = -.6;
      if (t > D * .45) { lib.react(kid, t, D * .55, 'shock'); lib.emote(kid, '!', t - D * .55); }
      lib.fast(t, D,
        (t, D) => { window.DOF = .4; camAt([E.houseX(11), 6, -6 - t * .6], [E.houseX(6), 0, -16], 55); },
        (t, D) => camAt([x + 2.8, 2.6, -10.6], [x - .6, .4, -14.2], 50),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: .4 })); },
    // 6. last night the knock didn't stop (bedroom, clock 2:59 -> 3:00, he sits up)
    nonstop(t, D) { hide(); E.NIGHT(); E.street.visible = false; E.room.visible = true; show(kid); const k = clamp01((t - .9) / .4);
      E.bedPose(kid, k * .6); kid.face(t > .9 ? 'shock' : 'blank'); clockBed.userData.set(t > .8 ? '3:00' : '2:59');
      lib.fast(t, D,
        (t, D) => camAt([5.6, 5.4, 396.5 - t * .4], [7.6, 3.4, 390.5], 42),
        (t, D) => { window.DOF = .5; const h = HD(kid).getWorldPosition(V(0, 0, 0)); camAt([h.x + .4, h.y + 3.2, h.z + 1.4], h.toArray(), 50); }); },
    // 7. someone whispered my name, in my own voice (he walks down the dark hall toward the door)
    voice(t, D) { HALL(); show(kid); door(0); clockHall.userData.set('3:00'); lib.go(kid, [0, 597], [0, 590], clamp01(t / D)); kid.root.rotation.y = PI; kid.face('scared');
      knockRing(0, V(0, 5.5, 585.3), t % 1.1, .2);
      lib.fast(t, D,
        (t, D) => camAt([0, 4.2, 589], [0, 4.6, 597], 60),
        (t, D) => camAt([-4, 6.5, 599], [0, 5, 586], 55),
        (t, D) => lib.angle(t, D, kid, 'face', { yaw: -.3 })); },
    // 8. I looked through the peephole (eye to the door, then the round fisheye view)
    peep(t, D) { HALL(); show(kid, twin); door(0); place(kid, 0, 587.4, PI, 0); lib.lean(kid, .12, 0); lib.plantFeet(kid); kid.face('scared');
      place(twin, 0, 581, 0, 0); twin.face('cry'); porchLamp.intensity = 40;
      lib.fast(t, D,
        (t, D) => camAt([2.8, 6.8, 590.5], [0, 6.4, 586], 55),
        (t, D) => { mask.visible = true; camAt([0, 6.8, 584.2], [0, 4.9, 581], 100); }); },
    // 9. it was me, soaking wet, crying
    me(t, D) { HALL(); show(kid, twin); door(0); place(kid, 0, 589.8, PI, 0); kid.face('shock'); place(twin, 0, 580.2, 0, 0); twin.face('cry');
      lib.pose(twin, 'scared', t, .6);
      lib.fast(t, D,
        (t, D) => { mask.visible = true; camAt([0, 6.8, 584.2], HD(twin).getWorldPosition(V(0, 0, 0)).toArray(), 70 - t * 6); },
        (t, D) => lib.angle(t, D, twin, 'face', { yaw: .2, dist: 3.0 }),
        (t, D) => { const h = HD(kid).getWorldPosition(V(0, 0, 0)); h.y += 1.1; camAt([h.x + 1.6, h.y + .1, h.z - 3.2 + t * .5], h.toArray(), 52); }); },
    // 10. "Tomorrow, don't go near the lake!" (the wet boy pounds the door, pleading)
    lake(t, D) { HALL(); show(kid, twin); door(0); place(kid, 0, 589.8, PI, 0); kid.face('scared'); place(twin, 0, 580.2, 0, 0);
      lib.speak(twin, t, 'cry'); lib.gesture(twin, t, 1.3); lib.aimArm(twin, 'R', V(-.6, 6, 584.4), .7 + .3 * Math.abs(Math.sin(t * 8)));
      lib.fast(t, D,
        (t, D) => { mask.visible = true; camAt([0, 6.8, 584.2], HD(twin).getWorldPosition(V(0, 0, 0)).toArray(), 85); },
        (t, D) => lib.angle(t, D, twin, 'face', { yaw: -.4, dist: 3.0 }),
        (t, D) => { const h = HD(kid).getWorldPosition(V(0, 0, 0)); h.y += 1.1; camAt([h.x - 1.7, h.y + .5, h.z - 3.1], h.toArray(), 54); E.camera.up.set(.25, 1, 0); E.camera.lookAt(h); }); },
    // 11. the clock hit 3:01 and he was gone (empty porch, wet footprints)
    gone(t, D) { HALL(); show(kid); const opened = t > D * .35; door(opened ? -1.4 * ease(clamp01((t - D * .35) / .5)) : 0); clockHall.userData.set(t > D * .2 ? '3:01' : '3:00');
      place(kid, 0, 589, PI, 0); kid.face(opened ? 'shock' : 'scared'); porch.userData.prints.visible = true;
      lib.fast(t, D,
        (t, D) => camAt([-5.5, 9.4, 592], [-6.5, 10.3, 585.4], 52),
        (t, D) => camAt([.6, 5.4, 594], [0, 3.6, 581], 55),
        (t, D) => camAt([1.6, 4.2, 586.4], [0, .3, 581.5], 55)); },
    // 12. twist: it's you, from tomorrow (the street again: the knockers are blue copies of the people inside)
    twist(t, D) { STREET(); knockers(t, 'ghost'); show(kid, twin); place(kid, E.houseX(8) - 1.3, -16.5, 0, 0); kid.face('shock');
      place(twin, E.houseX(8) - 1.3, -18.5, PI, 0); lib.look(twin, 'ghost'); twin.face('sad');
      lib.fast(t, D,
        (t, D) => { window.DOF = .3; camAt([E.houseX(10), 12 - t, 0], [E.houseX(7), 3, -20], 58); },
        (t, D) => lib.angle(t, D, n1, 'low', { yaw: 2.8 }),
        (t, D) => camAt([E.houseX(8) + 3.5, 4.6, -14], [E.houseX(8) - 1.3, 4.4, -17.5], 55),
        (t, D) => { const h = HD(kid).getWorldPosition(V(0, 0, 0)); h.y += 1.1; camAt([h.x + 1.6, h.y + .1, h.z - 3.2 + t * .5], h.toArray(), 52); }); },
    // 13. everyone gets warned; nobody ever opens (a hand on the knob that lets go)
    nobody(t, D) { STREET(); knockers(t, 'ghost'); rainAt(t);
      lib.fast(t, D,
        (t, D) => camAt([E.houseX(6) + 4, 4.2, -13], [E.houseX(5) - 1.3, 4.6, -20.5], 55),
        (t, D) => { window.DOF = .2; camAt([E.houseX(12), 18 - t, 4], [E.houseX(6), 2, -20], 60); }); },
    // 14 + cold open: I open the door. The wet boy is there, holding the duck.
    last(t, D) { HALL(); show(kid, twin); door(-1.45 * ease(clamp01(t / .5))); place(kid, 0, 588.6, PI, 0); kid.face(t > .4 ? 'shock' : 'focus');
      lib.aimArm(kid, 'L', V(1.5, 4.5, 585), 1 - clamp01(t / .6)); place(twin, 0, 583.2, 0, 0); twin.face('cry'); lib.carry(twin, duck, 'R'); duck.visible = true;
      porchLamp.intensity = 60;
      lib.fast(t, D,
        (t, D) => camAt([1.8, 6.2, 594.5 - t * .6], [0, 4.6, 583], 58),
        (t, D) => lib.angle(t, D, twin, 'low', { yaw: -.35 }),
        (t, D) => lib.angle(t, D, twin, 'hand', { at: duck.position })); },
  };
}
