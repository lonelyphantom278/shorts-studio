// whole-body hand animation test (no mocap clips): pickUp, go + carry, handOver, gesture, pointAt, flinch, life. Classic faces.
export const cast = { kid: 'remy', gma: 'rosa' };
let P, cake, table, spider;
const X0 = 3800;
export async function setup(E) {
  const { THREE, box, std, scene, lib } = E;
  P = lib.park(X0, 0);
  table = new THREE.Group(); scene.add(table); table.position.set(X0 + 4, 0, -4);
  box(3.2, .25, 2.2, std(0xffffff), 0, 2.6, 0, table); for (const [x, z] of [[-1.4, -.9], [1.4, -.9], [-1.4, .9], [1.4, .9]]) box(.22, 2.5, .22, std(0x8a5a3a), x, 1.25, z, table);
  box(3.3, .06, 2.3, std(0xff5a7a), 0, 2.75, 0, table);
  cake = new THREE.Group(); scene.add(cake);
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .45, 32), std(0xffe0f0)); c1.castShadow = true; cake.add(c1);
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(.58, .58, .1, 32), std(0xff4f8a)); c2.position.y = .2; cake.add(c2);
  const cd = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .35, 8), std(0x5ac8ff)); cd.position.y = .42; cake.add(cd);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffb020 })); fl.position.y = .65; cake.add(fl);
  spider = new THREE.Group(); scene.add(spider); const sb = std(0x151515);
  const sp = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 10), sb); spider.add(sp);
  for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .35, 5), sb); const a = (i % 4 - 1.5) * .45 + (i < 4 ? 0 : Math.PI); l.position.set(Math.sin(a) * .2, -.05, Math.cos(a) * .2); l.rotation.set(0, a, .9 * (i < 4 ? 1 : -1)); spider.add(l); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2020 })); e.position.set(s * .05, .06, .12); spider.add(e); }
}
export function shots(E) {
  const { show, place, C, lib, GOLDEN, cam, clamp01 } = E;
  const scene0 = () => { GOLDEN(); P.show(); table.visible = cake.visible = true; spider.visible = false; };
  const cakeOnTable = () => cake.position.set(X0 + 4, 2.98, -4);
  const G = [X0 - 4, -1];                       // where grandma stands
  return {
    street(t, D) { E.DAY(); show(C.kid); E.street.visible = true; const x0 = E.houseX(8) - 14, x1 = E.houseX(8) + 4;
      lib.go(C.kid, [x0, -9.5], [x1, -9.5], Math.min(1, t / D)); C.kid.face('happy');
      lib.cut(t, D,
        (t, D) => lib.wideMove(t, D, [x0 - 2, 5, 2], [x0 + 4, 4.5, 1], [x0 + 6, 1.5, -12], 60),
        (t, D) => lib.hero(t, D, C.kid, { dist: 6, yaw: -.6, move: 'orbit' })); },
    pick(t, D) { scene0(); show(C.kid); place(C.kid, X0 + 4, 6, Math.PI); cakeOnTable();
      lib.pickUp(C.kid, cake, clamp01(t / (D - .2)), { from: [X0 + 13, -3.5], face: 'grin', side: 'L' });
      lib.cut(t, D,
        (t, D) => lib.wideMove(t, D, [X0 + 6, 4.5, 5.5], [X0 + 7, 4.2, 4.5], [X0 + 7, 2.6, -4], 58),
        (t, D) => lib.wideMove(t, D, [X0 + 5.5, 3.6, 4.5], [X0 + 5.2, 3.4, 3.6], [X0 + 5.4, 2.9, -4], 58)); },
    carry(t, D) { scene0(); show(C.kid, C.gma); place(C.gma, G[0], G[1], .6, 0); lib.life(C.gma, t); C.gma.face('happy');
      const S = [X0 + 6.2, -3.5], T = [G[0] + 3.2, G[1] + 1.2]; lib.go(C.kid, S, T, clamp01(t / D)); lib.carry(C.kid, cake, 'L'); C.kid.face('happy');
      lib.cut(t, D,
        (t, D) => lib.hero(t, D, C.kid, { dist: 7, move: 'orbit', yaw: .3 }),
        (t, D) => lib.wideMove(t, D, [X0 + 2, 4.5, 9], [X0 + 1, 4.2, 8], [X0, 2.5, -1], 58)); },
    give(t, D) { scene0(); show(C.kid, C.gma); const K = [G[0] + 3.2, G[1] + 1.2];
      place(C.kid, K[0], K[1], Math.atan2(G[0] - K[0], G[1] - K[1]), 0); place(C.gma, G[0], G[1], Math.atan2(K[0] - G[0], K[1] - G[1]), 0);
      lib.handOver(C.kid, C.gma, cake, clamp01(t / (D * .7)), { faceA: 'grin', faceB: 'shock' });
      if (t > D * .75) { C.gma.face('happy'); lib.emote(C.gma, 'heart', t - D * .75); }
      lib.cut(t, D,
        (t, D) => lib.wideMove(t, D, [X0 - 2, 4.3, 7], [X0 - 2.2, 4.1, 6.2], [X0 - 2.4, 2.9, -.4], 62),
        (t, D) => lib.hero(t, D, C.gma, { dist: 5.5, yaw: -.3 })); },
    talk(t, D) { scene0(); show(C.kid, C.gma); const K = [G[0] + 3.2, G[1] + 1.2];
      place(C.kid, K[0], K[1], Math.atan2(G[0] - K[0], G[1] - K[1]), 0); place(C.gma, G[0], G[1], Math.atan2(K[0] - G[0], K[1] - G[1]), 0);
      lib.gesture(C.gma, t, 1.1); lib.speak(C.gma, t, 'happy'); lib.carry(C.gma, cake);
      lib.life(C.kid, t, .8); C.kid.face(t > D * .5 ? 'neutral' : 'happy');
      lib.cut(t, D,
        (t, D) => lib.hero(t, D, C.gma, { dist: 6, move: 'in', yaw: -.4 }),
        (t, D) => lib.hero(t, D, C.kid, { dist: 5.5, move: 'orbit', yaw: .3 }),
        (t, D) => lib.hero(t, D, C.gma, { dist: 5, move: 'out', yaw: .2 })); },
    spider(t, D) { scene0(); show(C.kid, C.gma); const K = [G[0] + 3.2, G[1] + 1.2];
      place(C.kid, K[0], K[1], Math.atan2(G[0] - K[0], G[1] - K[1]), 0); place(C.gma, G[0], G[1], Math.atan2(K[0] - G[0], K[1] - G[1]), 0);
      lib.carry(C.gma, cake); spider.visible = true; C.gma.root.updateMatrixWorld(true);
      spider.position.copy(cake.position); spider.position.y += .55 + Math.min(.15, t * .1); spider.rotation.y = t * 1.5;
      lib.flinch(C.kid, t, .5, spider.position); lib.emote(C.kid, '!', t - .5);
      if (t > 1.2) lib.pointAt(C.gma, spider.position, t - 1.2, 0); C.gma.face(t > .9 ? 'shock' : 'happy');
      lib.cut(t, D,
        (t, D) => lib.hero(t, D, C.gma, { dist: 4.5, amt: 2, look: 4.2 }),
        (t, D) => lib.hero(t, D, C.kid, { dist: 5.5, roll: .1 })); },
  };
}
