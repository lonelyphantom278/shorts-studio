// whole-body hand animation + pro camera test: ONE continuous action across the lines (E.now), ~1 s cuts with the hit videos' angles,
// town backdrop, cloud sky, depth of field. No mocap clips. Classic faces.
export const cast = { kid: 'remy', gma: 'rosa' };
let P, cake, table, spider;
const X0 = 3800;
export async function setup(E) {
  const { THREE, box, std, scene, lib } = E;
  P = lib.park(X0, 0);
  table = new THREE.Group(); scene.add(table); table.position.set(X0 + 4, 0, -4);
  box(3.2, .25, 2.2, E.surf('planks', 1, 1), 0, 2.6, 0, table); for (const [x, z] of [[-1.4, -.9], [1.4, -.9], [-1.4, .9], [1.4, .9]]) box(.22, 2.5, .22, std(0x8a5a3a), x, 1.25, z, table);
  box(3.3, .06, 2.3, std(0xff5a7a), 0, 2.75, 0, table);
  cake = new THREE.Group(); scene.add(cake);
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .45, 32), std(0xffe0f0)); c1.castShadow = true; cake.add(c1);
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(.58, .58, .1, 32), std(0xff4f8a)); c2.position.y = .2; cake.add(c2);
  const cd = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .35, 8), std(0x5ac8ff)); cd.position.y = .42; cake.add(cd);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffb020 })); fl.position.y = .65; cake.add(fl);
  spider = new THREE.Group(); scene.add(spider); const sb = std(0x151515);
  spider.add(new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 10), sb));
  for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .35, 5), sb); const a = (i % 4 - 1.5) * .45 + (i < 4 ? 0 : Math.PI); l.position.set(Math.sin(a) * .2, -.05, Math.cos(a) * .2); l.rotation.set(0, a, .9 * (i < 4 ? 1 : -1)); spider.add(l); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2020 })); e.position.set(s * .05, .06, .12); spider.add(e); }
}
export function shots(E) {
  const { show, place, C, lib, GOLDEN, clamp01, now } = E;
  const G0 = [X0 - 3, -2], TBL = [X0 + 4, -4];
  // the whole park action as one function of time since the kid reached the park (g): no stop between pick, carry and give
  function act(g) {
    GOLDEN(); P.show(); table.visible = cake.visible = true; spider.visible = false; show(C.kid, C.gma);
    const k = C.kid, m = C.gma; place(m, G0[0], G0[1], 0, 0); place(k, X0 + 13, -3.5, -Math.PI / 2, 0);
    const S = [TBL[0] + 2.2, TBL[1]], M = [G0[0] + 3.1, G0[1] + .4], G1 = [G0[0] + .7, G0[1] + .1];
    if (g < 2.6) cake.position.set(TBL[0], 2.98, TBL[1]);
    if (g < 2.6) lib.pickUp(k, cake, g / 2.6, { from: [X0 + 13, TBL[1]], face: 'grin', side: 'L' });
    else if (g < 5.4) { lib.go(k, S, M, clamp01((g - 2.45) / 2.95)); lib.carry(k, cake, 'L'); k.face('happy'); lib.lookAt(k, m.root.position.clone().setY(4.5), clamp01(g - 3.2)); }
    else { place(k, M[0], M[1], Math.atan2(G1[0] - M[0], G1[1] - M[1]), 0); }
    // grandma: notices, steps forward to meet him, takes it, then holds it and talks
    const yawM = Math.atan2(M[0] - G1[0], M[1] - G1[1]);
    if (g < 4.4) { place(m, G0[0], G0[1], yawM, 0); lib.life(m, g); m.face(g > 2.8 ? 'happy' : 'neutral'); if (g > 2.8) lib.lookAt(m, k.root.position.clone().setY(4.5), 1); }
    else if (g < 5.2) { lib.go(m, G0, G1, (g - 4.4) / .8); m.face('happy'); }
    else place(m, G1[0], G1[1], yawM, 0);
    if (g >= 4.9 && g < 6.9) { if (g < 5.4) k.root.rotation.y = Math.atan2(G1[0] - k.root.position.x, G1[1] - k.root.position.z);
      lib.handOver(k, m, cake, (g - 4.9) / 2, { faceA: 'grin', faceB: 'shock' }); }
    if (g >= 6.9) { lib.carry(m, cake, 'R'); lib.life(k, g, .8); k.face('happy'); m.face('happy'); }
    return { k, m };
  }
  const T = () => (window.PS ?? 3);                     // story time when the park action starts (set by the first park line)
  return {
    street(t, D) { E.DAY(); show(C.kid); const x0 = E.houseX(8) - 14, x1 = E.houseX(8) + 4;
      lib.go(C.kid, [x0, -9.5], [x1, -9.5], Math.min(1, t / D)); C.kid.face('happy');
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, C.kid, 'wide', { yaw: -.9 }),
        (t, D) => lib.angle(t, D, C.kid, 'low', { yaw: -.5 }),
        (t, D) => lib.angle(t, D, C.kid, 'side', { dir: -1 })); },
    pick(t, D) { if (t === 0 || window.PS === undefined) window.PS = now(0); const { k } = act(now(t) - T());
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, k, 'wide', { yaw: .9, dist: 10 }),
        (t, D) => lib.angle(t, D, k, 'side', { dir: 1 }),
        (t, D) => lib.angle(t, D, k, 'hand', { at: cake.position }),
        (t, D) => lib.angle(t, D, k, 'face', { yaw: .3 })); },
    carry(t, D) { const { k, m } = act(now(t) - T());
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, k, 'low', { yaw: .2 }),
        (t, D) => lib.angle(t, D, k, 'ots', { from: m }),
        (t, D) => lib.angle(t, D, m, 'face')); },
    give(t, D) { const { k, m } = act(now(t) - T());
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, k, 'side', { dir: -1, yaw: 0 }),
        (t, D) => lib.angle(t, D, m, 'ots', { from: k }),
        (t, D) => lib.angle(t, D, m, 'face'),
        (t, D) => lib.angle(t, D, k, 'low', { yaw: -.3 })); },
    talk(t, D) { const { k, m } = act(now(t) - T()); lib.gesture(m, t, 1.1); lib.speak(m, t, 'happy'); lib.carry(m, cake, 'R');
      if (t > D * .5) k.face('neutral');
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, m, 'low', { yaw: -.3 }),
        (t, D) => lib.angle(t, D, k, 'ots', { from: m }),
        (t, D) => lib.angle(t, D, m, 'high'),
        (t, D) => lib.angle(t, D, m, 'face', { yaw: .2 })); },
    spider(t, D) { const { k, m } = act(now(t) - T()); spider.visible = true; m.root.updateMatrixWorld(true);
      spider.position.copy(cake.position); spider.position.y += .55 + Math.min(.15, t * .1); spider.rotation.y = t * 1.5;
      lib.flinch(k, t, .5, spider.position); lib.emote(k, '!', t - .5);
      if (t > 1.0) lib.pointAt(m, spider.position, t - 1.0); m.face(t > .8 ? 'shock' : 'happy');
      lib.fast(t, D,
        (t, D) => lib.angle(t, D, m, 'hand', { at: spider.position }),
        (t, D) => lib.angle(t, D, k, 'dutch'),
        (t, D) => lib.angle(t, D, m, 'face', { yaw: -.3 })); },
  };
}
