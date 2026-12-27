// Motion-capture demo: every clip in assets/anim on R6 avatars (reference + test, never published).
export const cast = { a: 'ben', b: 'grandma', c: 'lily' };
export function shots(E) {
  const { lib, DAY, show, place, cam, C } = E; const { a, b, c } = C;
  const S = {};
  for (const n of Object.keys(lib.ANIMS)) S[n] = (t, D) => { DAY(); show(a); place(a, 40, -2, .35); lib.anim(a, n, t); a.face('happy');
    E.camera.fov = 50; E.camera.updateProjectionMatrix(); cam([43.5, 5.2, 12], [40, 3.4, -2]); };
  S.trio = (t, D) => { DAY(); show(a, b, c); place(a, 36, -2, .4); place(b, 40, -2.5, 0); place(c, 44, -2, -.4);
    lib.anim(a, 'Talking_2', t); lib.anim(b, 'Laughing', t); lib.anim(c, 'Waving', t, { mirror: true }); a.face('talk'); b.face('grin'); c.face('happy');
    E.camera.fov = 50; E.camera.updateProjectionMatrix(); cam([40, 5.5, 16], [40, 3.4, -2]); };
  S.sit = (t, D) => { DAY(); show(b); place(b, 40, -2, .35, 0); const h = lib.anim(b, 'Sitting_Idle', t, { ground: false }); b.face('happy');
    E.camera.fov = 50; E.camera.updateProjectionMatrix(); cam([43.5, 4.2, 12], [40, 2.4, -2]); };
  S.walk = (t, D) => { DAY(); show(a); const r = lib.walkClip(a, [30, -6], [50, -6], t / D); a.face('happy'); cam([a.root.position.x, 4.5, 8], [a.root.position.x, 3, -6]); };
  return S;
}
