// Library demo: every set + every pose from engine/lib.js. Reference for writing new stories; never published.
export const cast = { a: 'jax', b: 'lily', c: 'grandma', d: 'pip', e: 'zoe', f: 'theo' };
let K, CL, P, SH, DK;
export async function setup(E) { const { lib } = E; K = lib.kitchen(3000, 0); CL = lib.classroom(3400, 0, 'NO RUNNING\nIN THE HALL'); P = lib.park(3800, 0); SH = lib.shop(4200, 0, "BOB'S SHOP");
  lib.furnishBedroom(); lib.decorateStreet(); DK = lib.duck(1); }
export function shots(E) {
  const { lib, DAY, show, place, idle, sit, C, cam } = E; const { a, b, c, d, e, f } = C; const PI = Math.PI;
  const seat = (ch, p) => { place(ch, p[0], p[2], p[3], p[1]); sit(ch); };
  const grid = (names, t) => { DAY(); const cs = [a, b, c, d, e, f]; show(...cs);
    cs.forEach((ch, i) => { place(ch, 40 + (i % 3 - 1) * 3.2, -(i / 3 | 0) * 5 - 1, 0); lib.pose(ch, names[i], t); ch.face(['happy', 'shock', 'smug', 'cry', 'worried', 'grin'][i]); });
    E.camera.fov = 55; E.camera.updateProjectionMatrix(); cam([40, 6, 11], [40, 3.2, -3]); };
  return {
    kitchen(t, D) { DAY(); K.show(); K.light(); show(a, c); seat(a, K.spots.seatB); a.face('happy'); lib.pose(a, 'talk', t);
      place(c, ...[K.spots.fridge[0] - 3, K.spots.fridge[2] + 3.5], -.6); lib.pose(c, 'hipHands'); c.face('smug');
      lib.cut(t, D, (u, d2) => lib.glide(u, d2, K.w(-2, 8, 20), K.w(-1.5, 7.6, 18), K.w(1, 4, -2)), (u, d2) => lib.shotOn(u, d2, a, { dist: 7, yaw: .3 })); },
    classroom(t, D) { DAY(); CL.show(); CL.light(); show(b, d, e); seat(d, CL.spots.desk(0, 1)); seat(e, CL.spots.desk(1, 0)); d.face('sus'); e.face('neutral');
      place(b, ...[CL.spots.teacher[0] - 4, CL.spots.teacher[2] + 2], 0); lib.pose(b, 'point', t); b.face('angry'); lib.pose(e, 'facepalm');
      lib.glide(t, D, CL.w(2, 9, 22), CL.w(1.5, 8.6, 20), CL.w(0, 5, -8)); },
    park(t, D) { DAY(); P.show(); P.light(); show(a, f); place(a, 3800 + 14, 4, -.8); lib.pose(a, 'run', t); a.face('grin'); place(f, 3800 + 9, 9, .4); lib.pose(f, 'wave', t); f.face('happy');
      lib.glide(t, D, [3800 + 18, 7, 28], [3800 + 17, 6.8, 25], [3800 + 8, 4, 2]); },
    shop(t, D) { DAY(); SH.show(); SH.light(); show(c, d); place(c, ...[SH.spots.cashier[0], SH.spots.cashier[2]], -PI / 2); idle(c, t); c.face('smug');
      place(d, ...[SH.spots.counter[0] - 4, SH.spots.counter[2] + 1], PI / 2); lib.pose(d, 'give', t); d.face('worried');
      lib.glide(t, D, SH.w(-4, 8, 20), SH.w(-3.5, 7.8, 18), SH.w(3, 4, 0)); },
    bedroom(t, D) { DAY(); E.room.visible = true; E.interiorLight(true); E.street.visible = false; show(f); place(f, -6, 404, .6); lib.pose(f, 'think', t); f.face('sus');
      E.pts[0].intensity = 120; E.pts[0].position.set(0, 12, 404); lib.glide(t, D, [6, 8, 414], [5.5, 7.8, 412], [-6, 4.5, 400]); },
    duck(t, D) { DAY(); K.show(); K.light(); show(c); place(c, K.x + 7, K.z + 6, 0); lib.pose(c, 'give', t); c.face('smug');
      DK.visible = true; E.RA(c).add(DK); DK.position.set(-.5, -1.2, .5); DK.rotation.set(PI / 2, 0, 0);   // sits on the palm of a forward arm
      lib.shotOn(t, D, c, { dist: 10, yaw: -.9, h: 4.5, look: 3.6, side: -1 }); },
    motion(t, D) { DAY(); show(a, e); const u = t / D;
      lib.walkTo(a, [0, -10.5], [26, -10.5], u, { gait: 'run' }); a.face('shock'); lib.emote(a, 'sweat', t);
      lib.walkTo(e, [-6, -10.8], [14, -10.8], u * 1.2); e.face('happy');
      const px = a.root.position.x; lib.glide(t, D, [px - 4, 6, 6], [px - 2, 6, 6], [px + 1, 3.5, -10.5]); },
    faces(t, D) { DAY(); K.show(); K.light(); show(b, c, d); const P = [['cry', 'tears', 'cry'], ['facepalm', 'sweat', 'worried'], ['headHands', '!', 'shock']];
      [b, c, d].forEach((ch, i) => { place(ch, K.x - 3 + i * 3.6, K.z + 7 - i * .3, 0); lib.pose(ch, P[i][0], t); lib.react(ch, t, .4, P[i][2]); if (t > .4) lib.emote(ch, P[i][1], t - .4); });
      lib.glide(t, D, K.w(0.6, 5, 24), K.w(0.6, 5, 23.5), K.w(0.6, 3.8, 6), 55); },
    faces2(t, D) { DAY(); K.show(); K.light(); show(b, c, d); const P = [['crossed', 'anger', 'angry'], ['think', '?', 'sus'], ['cheer', 'heart', 'grin']];
      [b, c, d].forEach((ch, i) => { place(ch, K.x - 3 + i * 3.6, K.z + 7 - i * .3, 0); lib.pose(ch, P[i][0], t); lib.react(ch, t, .4, P[i][2]); if (t > .4) lib.emote(ch, P[i][1], t - .4); });
      lib.speak(c, t, 'sus'); lib.glide(t, D, K.w(0.6, 5, 24), K.w(0.6, 5, 23.5), K.w(0.6, 3.8, 6), 55); },
    street(t, D) { DAY(); show(e); place(e, 14, -10.5, .3); lib.pose(e, 'cheer', t); e.face('grin'); lib.glide(t, D, [30, 8, 14], [29, 7.6, 12], [12, 4, -14]); },
    ...Object.fromEntries(Object.keys(lib.POSES).map(n => ['pose_' + n, (t, D) => { DAY(); show(f); place(f, 40, -2, 0); lib.pose(f, n, t); f.face('happy');
      E.camera.fov = 50; E.camera.updateProjectionMatrix(); cam([43, 5, 9], [40, 3, -2]); }])),
    poses1(t, D) { grid(['wave', 'scared', 'crossed', 'cry', 'headHands', 'jump'], t); },
    poses2(t, D) { grid(['shrug', 'think', 'pointUp', 'sneak', 'hold', 'sitFloor'], t); },
  };
}
