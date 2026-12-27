// camera test for the ref4 look: hero() close low wide-angle moving camera, chestText(), GOLDEN() light, big faces.
export const cast = { kid: 'remy', gma: 'grandma', man: 'fogg', girl: 'mia' };
let P;
export async function setup(E) { P = E.lib.park(3800, 0); for (const c of Object.values(E.C)) E.lib.bigHead(c, 1.3); }
export function shots(E) {
  const { show, place, idle, C, lib, GOLDEN } = E;
  const at = (c, dx, dz, yaw) => { const s = P.x; place(c, s + dx, dz, yaw, 0); };
  const scene = () => { GOLDEN(); P.show(); P.light && P.light(); };
  return {
    a(t, D) { scene(); show(C.kid, C.gma, C.man, C.girl);
      at(C.man, 0, 0, 0); at(C.girl, 3.2, -6, -.3); at(C.kid, -3.4, -3, .3); at(C.gma, 6, -6, -.4);
      for (const [c, n, col] of [[C.man, '95%', '#38ff5a'], [C.girl, '72', '#38ff5a'], [C.kid, '14', '#ff3a2a'], [C.gma, '3', '#ff3a2a']]) { idle(c, t); lib.chestText(c, n, col); }
      C.man.face('smug'); C.girl.face('happy'); C.kid.face('worried'); C.gma.face('happy');
      lib.cut(t, D,
        (t, D) => lib.hero(t, D, C.man, { dist: 4.2, amt: 2.5 }),
        (t, D) => lib.hero(t, D, C.girl, { dist: 5, yaw: -.4, move: 'orbit' }),
        (t, D) => lib.hero(t, D, C.kid, { dist: 4, amt: 3, roll: .08 })); },
    b(t, D) { scene(); show(C.gma, C.kid); at(C.gma, 0, 0, 0); at(C.kid, 4, 3, -1.2); idle(C.gma, t); idle(C.kid, t);
      lib.chestText(C.gma, '3', '#ff3a2a'); lib.chestText(C.kid, '14', '#38ff5a'); C.gma.face('happy');
      lib.cut(t, D,
        (t, D) => { lib.pose(C.gma, 'armsUp', t, 1); lib.hero(t, D, C.gma, { dist: 6, move: 'out', amt: 2 }); },
        (t, D) => { lib.react(C.kid, t, .1, 'shock'); lib.emote(C.kid, '!', t - .1); lib.hero(t, D, C.kid, { dist: 3.8, amt: 3.5 }); }); },
    c(t, D) { scene(); show(C.kid); at(C.kid, -8, 8, 2.5); lib.chestText(C.kid, '14', '#38ff5a'); C.kid.face('sus'); lib.pose(C.kid, 'sneak', t, 1);
      lib.cut(t, D,
        (t, D) => lib.hero(t, D, C.kid, { dist: 5, h: 1.6, look: 4.5, move: 'rise' }),
        (t, D) => lib.hero(t, D, C.kid, { dist: 5, yaw: .6, move: 'orbit', roll: -.1 })); },
  };
}
