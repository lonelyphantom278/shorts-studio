// Motion-capture test reel (Mixamo clips retargeted to R6). Not a Short: a preview for Çınar.
export const cast = { ben: 'ben', gran: 'grandma', lily: 'lily', mom: 'mom', ortiz: 'mayor' };
let P;
export async function setup(E) { P = E.lib.park(3800, 0); E.lib.decorateStreet(); }
export function shots(E) {
  const { lib, DAY, show, place, cam, C } = E; const { ben, gran, lily, mom, ortiz } = C;
  const { anim, walkClip, glide, react, emote, speak } = lib;
  return {
    talk(t, D) { DAY(); show(ben, gran, lily); place(ben, 9, -11, .5); place(gran, 13.5, -12.5, -.1); place(lily, 18, -11, -.6);
      anim(ben, 'Talking_2', t); speak(ben, t, 'happy'); anim(gran, 'Laughing', t); gran.face('grin'); anim(lily, 'Happy_Idle', t); lily.face('happy');
      glide(t, D, [13.5, 5.5, 12], [13.5, 5.3, 10], [13.5, 3.4, -11.5], 50); },
    walk(t, D) { DAY(); show(ben, mom); walkClip(ben, [-4, -10.5], [22, -10.5], t / D); ben.face('happy');
      walkClip(mom, [-9, -11.2], [15, -11.2], t / D); mom.face('neutral'); const x = ben.root.position.x;
      cam([x - 2, 4.6, 2.5], [x - 2, 3.2, -10.8]); },
    run(t, D) { DAY(); show(lily); walkClip(lily, [-10, -10.5], [30, -10.5], t / D, { clip: 'Running' }); lily.face('shock'); const x = lily.root.position.x;
      cam([x + 1, 4.2, 2.5], [x, 3.2, -10.5]); },
    react(t, D) { DAY(); show(ben, gran); place(ben, 12, -11, .3); place(gran, 15.5, -11.5, -.3);
      anim(ben, 'Surprised', t, { offset: .5 }); react(ben, t, .3, 'shock'); emote(ben, '!', t - .3); anim(gran, 'Crying', t); gran.face('cry'); emote(gran, 'tears', t);
      glide(t, D, [13.8, 5, 1], [13.8, 5, -.5], [13.8, 3.6, -11.2], 50); },
    sit(t, D) { DAY(); P.show(); P.light(); show(gran, ben); const [bx, by, bz] = P.spots.bench, yaw = P.spots.benchYaw;
      const ax = Math.cos(yaw), az = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);
      place(gran, bx - 1.9 * ax - .2 * fx, bz - 1.9 * az - .2 * fz, yaw, 2.35 - 1.08); anim(gran, 'Sitting_Talking', t, { ground: false }); speak(gran, t, 'happy');
      place(ben, bx + 1.9 * ax - .2 * fx, bz + 1.9 * az - .2 * fz, yaw, 2.35 - 1.08); anim(ben, 'Sitting_Idle', t, { ground: false }); ben.face('happy');
      glide(t, D, [bx + fx * 14 + ax * 1, 4.8, bz + fz * 14 + az * 1], [bx + fx * 12.5 + ax, 4.7, bz + fz * 12.5 + az], [bx, 2.9, bz], 50); },
    scared(t, D) { DAY(); show(ortiz, lily); place(ortiz, 12, -11, .3); place(lily, 16, -11.5, -.4);
      anim(ortiz, 'Terrified', t, { offset: 2 }); ortiz.face('shock'); emote(ortiz, 'sweat', t); anim(lily, 'Nervously_Look_Around', t); lily.face('worried');
      glide(t, D, [14, 5, 6], [14, 5, 4.5], [14, 3.2, -11.2], 50); },
    cheer(t, D) { DAY(); show(ben, lily, mom); place(ben, 10, -11, .4); place(lily, 13.5, -12, 0); place(mom, 17, -11, -.4);
      anim(ben, 'Cheering', t); ben.face('grin'); anim(lily, 'Clapping', t); lily.face('happy'); anim(mom, 'Waving', t, { mirror: true }); mom.face('happy');
      glide(t, D, [13.5, 5.5, 10], [13.5, 5.3, 8.5], [13.5, 3.4, -11.5], 50); },
  };
}
