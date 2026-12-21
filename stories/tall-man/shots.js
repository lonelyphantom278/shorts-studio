// Story: The Tall Man. Loaded by engine/common.js as /stories/tall-man/shots.js
export const cast = { milo: 'milo', mom: 'mom', lily: 'lily', jax: 'jax', tall: 'fogg', momShadow: 'mom' };
const MILO_X = 14;
export async function setup(E) {
  const { THREE, canvasTex, C } = E;
  const tallFace = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#050507'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2f2f2'; g.shadowColor = '#ffffff'; g.shadowBlur = 18;
    g.beginPath(); g.ellipse(92, 100, 18, 28, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(164, 100, 18, 28, 0, 0, 7); g.fill();
    g.fillStyle = '#050507'; g.beginPath(); g.ellipse(92, 104, 7, 10, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(164, 104, 7, 10, 0, 0, 7); g.fill();
    g.strokeStyle = '#f2f2f2'; g.lineWidth = 7; g.beginPath(); g.moveTo(80, 176); g.quadraticCurveTo(128, 196, 176, 176); g.stroke(); });
  
  function makeTall(ch) {
    const black = new THREE.MeshStandardMaterial({ color: 0x07070a, roughness: 0.9 });
    const faceM = new THREE.MeshBasicMaterial({ map: tallFace });
    ch.root.traverse(m => { if (m.isMesh) m.material = black; });
    const head = ch.J.Head.children.find(c => c.isMesh); head.material = faceM;
    ch.root.scale.set(0.85, 2.3, 0.85); ch.tallScale = true;
  }
  
  
  makeTall(C.tall);
  // invisible double of mom that only casts a long shadow
  C.momShadow.root.traverse(m => { if (m.isMesh) { m.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); m.castShadow = true; } });
}
export function shots(E) {
  const { FOG, INSIDE, lampsOn, show, place, reset, walk, run, idle, HD, RA, LA, cam, v3, ease, lerp, windows, doors, fdoor, outside, shadowSpot, pts, flicker, C } = E;
  const { milo, mom, lily, jax, tall, momShadow } = C;
  return {
    hook(t, D) { FOG(); lampsOn(10); pts.forEach((p, i) => p.intensity = flicker(t, i) ? 110 : 10);
      show(tall); tall.root.scale.set(0.85, 2.3, 0.85); const z = lerp(-20, -6, t / D);
      place(tall, 10, z, 0.0); walk(tall, t * 3.2, 0.45); HD(tall).rotation.y = Math.sin(t * 1.3) * 0.3;
      if (t < D * 0.55) cam(v3([4, 2.0, 10], [5, 2.4, 8], ease(t / D)), [10, 8, z]);
      else cam([12.5, 3, z + 9], [10, 11.5, z]); },
    rule(t, D) { FOG(); lampsOn(-12); show(lily, jax);
      const k = t / D; place(lily, lerp(-20, -14, k), lerp(-6, -19, k), Math.PI * 0.85); run(lily, t * 12); place(jax, lerp(-34, -38, k), lerp(4, 18, k), 0.1); run(jax, t * 12 + 1);
      if (t < D * 0.5) cam([-24, 4, 6], [-18, 3, -12]);
      else { doors[4].rotation.y = -1.4 * (1 - ease((t - D * 0.5) / 0.3)); cam([-38, 5, -6], [-38, 4, -20]); } },
    knock_rule(t, D) { FOG(); lampsOn(-60); show(tall); place(tall, -63, 27 - 6 - 3.2, 0); tall.root.scale.set(0.85, 2.3, 0.85);
      const kn = Math.max(0, Math.sin(t * 9)); RA(tall).rotation.x = -1.2 - kn * 0.5;
      if (t < D * 0.5) cam([-58, 3, 4], [-63, 9, 19]);
      else { cam([-53.5, 7, 11], [-62.5, 7.5, 19], 0.05, t); } },
    stopped(t, D) { FOG(); lampsOn(14); windows.forEach((w, i) => w.material.color.set(i % 3 ? 0x0a0e1a : 0xffd27a)); show(tall);
      const k = ease(t / (D * 0.7)); place(tall, MILO_X - 1.3 + 0.2, lerp(-9, -17, k), Math.PI); tall.root.scale.set(0.85, 2.3, 0.85); if (k < 1) walk(tall, t * 3.2, 0.45);
      if (t < D * 0.5) cam([MILO_X + 16, 9, 8], [MILO_X, 6, -16]);
      else cam([MILO_X - 6, 3, -8], [MILO_X - 1, 9, -17]); },
    knocks(t, D) { INSIDE(); show(milo); place(milo, 1.5, 600 - 6, Math.PI, 0); milo.face('shock');
      const ph = (t / D) * 3, i = Math.floor(ph), f = ph - i; const hit = f < 0.18;
      fdoor.position.z = 600 - 15 + (hit ? 0.12 : 0); milo.body.position.z = hit ? 0.25 : 0; HD(milo).rotation.x = hit ? -0.1 : 0;
      const shots = [[[6, 7, 600 + 4], [0, 4.5, 600 - 15]], [[0.5, 5.5, 600 - 9], [0, 5, 600 - 15]], [[-7, 9, 600 + 6], [1, 4, 600 - 10]]];
      const sh = shots[Math.min(2, i)]; cam(sh[0], sh[1], hit ? 0.15 : 0, t); },
    moms_voice(t, D) {
      if (t < D * 0.45) { FOG(); lampsOn(14); show(tall); place(tall, MILO_X - 1.3 + 0.2, -17, Math.PI); tall.root.scale.set(0.85, 2.3, 0.85);
        tall.body.rotation.x = 0.35 * ease(t / 0.6); HD(tall).rotation.z = 0.2; cam([MILO_X - 5, 4, -9], [MILO_X - 1, 8, -18]); }
      else { INSIDE(); show(milo); place(milo, 0.8, 600 - 13.2, Math.PI); milo.face('worried'); HD(milo).rotation.y = 0.5; LA(milo).rotation.x = -1.5;
        cam([5, 5.5, 600 - 8], [0.5, 4.8, 600 - 13.5]); } },
    behind(t, D) { INSIDE(); show(milo, mom); place(milo, 0.8, 600 - 12.5, lerp(Math.PI, 0.2, ease(t / 0.5))); milo.face('shock');
      place(mom, -1, 600 - 4, Math.PI); mom.face('worried'); idle(mom, t);
      if (t < D * 0.5) cam([7, 6, 600 - 16 + 1.5], [-0.5, 4.5, 600 - 6]);
      else cam([0.5, 5.2, 600 - 10], [-1, 5, 600 - 4]); },
    whisper(t, D) { INSIDE(); show(milo, mom); place(milo, 0.8, 600 - 12.5, 0.2); milo.face('shock');
      const k = ease(t / 0.5); place(mom, lerp(-1, 0.2, k), lerp(600 - 4, 600 - 10, k), Math.PI); mom.face(t > D * 0.4 ? 'sus' : 'worried'); RA(mom).rotation.x = -1.4 * k;
      if (t < D * 0.4) cam([8, 7, 600 - 5], [0.5, 4, 600 - 11]);
      else cam([-2.2, 5.7, 600 - 13.2], [0.2, 5.2, 600 - 10]); },
    voice_out(t, D) {
      if (t < D * 0.4) { INSIDE(); fdoor.position.z = 600 - 15; cam([1.2, 5, 600 - 11], [0, 5.5, 600 - 15]); HD(milo).rotation.x = 0; show(milo); place(milo, 50, 650); }
      else { INSIDE(); show(milo, mom); place(milo, 0.8, 600 - 12.5, 0.2); place(mom, 0.2, 600 - 10, Math.PI); RA(mom).rotation.x = -1.4; milo.face('shock'); mom.face('sus');
        cam(v3([4.4, 4.5, 600 - 9.8], [3.8, 4.5, 600 - 10.4], ease((t - D * 0.4) / (D * 0.6))), [0.8, 5.3, 600 - 12.5]); } },
    look_wall(t, D) { INSIDE(); show(milo, mom); place(milo, 0.8, 600 - 12.5, lerp(0.2, -1.2, ease(t / 0.5))); milo.face('shock');
      place(mom, 0.2, 600 - 10, Math.PI); RA(mom).rotation.x = -1.4; mom.face('sus');
      cam([7, 6.5, 600 - 5], [-4, 5, 600 - 12]); },
    shadow(t, D) { INSIDE(); show(milo, mom); place(milo, 0.8, 600 - 12.5, -1.2); milo.face('shock'); place(mom, 0.2, 600 - 10, Math.PI); RA(mom).rotation.x = -1.4; mom.face('sus');
      momShadow.root.visible = true; reset(momShadow); place(momShadow, 0.2, 600 - 10, Math.PI); momShadow.root.scale.set(1, 2.4, 1); RA(momShadow).rotation.x = -1.4;
      const grow = ease(t / (D * 0.6)); momShadow.root.scale.y = lerp(1.0, 2.4, grow);
      shadowSpot.intensity = 22; pts[0].intensity = 25; pts[1].intensity = 10; shadowSpot.position.set(9, 2.5, 600 - 10); shadowSpot.target.position.set(-12, 8, 600 - 10);
      if (t < D * 0.5) cam([7, 6, 600 - 14.3], [-11, 9, 600 - 9]);
      else cam(v3([4, 5, 600 - 14.3], [3, 7, 600 - 14.3], ease((t - D * 0.5) / (D * 0.5))), [-12, 13, 600 - 9]); },
    open_door(t, D) { INSIDE(); show(milo); place(milo, 0.8, 600 - 12.6, Math.PI); milo.face('worried'); RA(milo).rotation.x = -1.4;
      const o = ease((t - D * 0.35) / (D * 0.6)); fdoor.rotation.y = 1.5 * o; outside.material.color.set(0xd8deea);
      if (t < D * 0.35) cam([3.5, 4.5, 600 - 11.5], [1.4, 4.4, 600 - 14.5]);
      else cam([1, 6, 600 - 5], [0, 5.5, 600 - 15]); },
    mistake(t, D) { INSIDE(); show(milo, tall); fdoor.rotation.y = 1.5; outside.material.color.set(0xb8c2d6);
      place(milo, 0.8, 600 - 12.6, Math.PI); milo.face('shock'); tall.root.scale.set(0.85, 2.3, 0.85); place(tall, 0, 600 - 17.5, 0); tall.body.rotation.x = 0.45;
      HD(tall).rotation.x = 0.35; RA(tall).rotation.x = -1.2 * ease(t / D); LA(tall).rotation.x = -1.2 * ease(t / D);
      if (t < D * 0.45) cam([2.5, 5, 600 - 6], [0, 7, 600 - 15], 0.06, t);
      else cam(v3([0.5, 4.8, 600 - 10], [0.3, 5.5, 600 - 12], ease((t - D * 0.45) / (D * 0.55))), [0, 9, 600 - 16]); },
  };
  
}
