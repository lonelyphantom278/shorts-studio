// Story: the clock tower rings every time someone lies. Set: sunny morning town square (own set at the origin, street hidden).
export const cast = { jax: 'jax', sis: 'lily', mom: 'mom', a: 'gary', b: 'zoe', c: 'theo', d: 'grandma', e: 'tess', f: 'pip' };
let plaza, tower, bell, waves = [], keeper, kClock, candy, wrapper, skinM, crackM;
const TZ = -40;                       // tower centre z (front face at z = -32.5)

export async function setup(E) {
  const { THREE, scene, std, basic, box, hash, canvasTex, C } = E;
  const V = a => new THREE.Vector3(...a);
  const limb = (g, a, b, r1, r2, mat) => { const A = V(a), B = V(b), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, d.length(), 10), mat);
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); return m; };
  const ball = (g, p, r, mat, s = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat); m.position.set(...p); m.scale.set(...s); m.castShadow = true; g.add(m); return m; };
  const cone = (g, p, r, L, mat, rot = [0, 0, 0]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, L, 6), mat); m.position.set(...p); m.rotation.set(...rot); m.castShadow = true; g.add(m); return m; };

  // ---------------- town square ----------------
  plaza = new THREE.Group(); scene.add(plaza);
  const cobT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#a89c8a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const o = y % 2 ? 16 : 0, v = 190 + Math.floor(hash(x * 31 + y * 7) * 40);
      g.fillStyle = `rgb(${v},${v - 12},${v - 30})`; g.beginPath(); g.roundRect(x * 32 + o + 2, y * 32 + 2, 28, 28, 8); g.fill(); } });
  cobT.wrapS = cobT.wrapT = THREE.RepeatWrapping; cobT.repeat.set(16, 16);
  box(130, 0.4, 140, new THREE.MeshStandardMaterial({ map: cobT, roughness: 0.95 }), 0, -0.2, -5, plaza, false);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), std(0x86c463, { roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.6; grass.receiveShadow = true; plaza.add(grass);
  for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(60 + hash(i) * 40, 20, 12), std(i % 2 ? 0x6fb257 : 0x7cc062)); const a = i / 16 * 6.283; s.position.set(Math.cos(a) * 330, -30, Math.sin(a) * 330); plaza.add(s); }
  // shops around the square
  const cols = [0xf6b8a0, 0xa8d8f0, 0xfbe3a0, 0xc8e6b0, 0xe8c4f0, 0xffd3b0, 0xb8f0e0];
  const shop = (x, z, yaw, w, h, i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; plaza.add(g);
    box(w, h, 12, std(cols[i % cols.length]), 0, h / 2, 0, g); box(w + 1, 1.2, 13, std(0x7a4a3a), 0, h + 0.6, 0, g);
    for (let fx = -w / 2 + 3; fx < w / 2 - 1; fx += 4.5) { box(2.6, 3, 0.2, basic(0x9fd0ee), fx, h - 4.5, 6.05, g, false); box(3.2, 0.4, 0.5, std(0xffffff), fx, h - 6.1, 6.2, g); }
    box(3, 5, 0.3, std(0x6b3f22), -w / 2 + 3, 2.5, 6.1, g); box(w - 7, 3.4, 0.2, basic(0xcfe8f5), 2, 3.2, 6.05, g, false);
    for (let s = 0; s < 8; s++) { const m = box((w - 2) / 8, 0.25, 3, std(s % 2 ? 0xffffff : [0xe0453a, 0x2f8f5a, 0x2f6fd0][i % 3]), -w / 2 + 1 + (s + .5) * (w - 2) / 8, 6.4, 7.3, g); m.rotation.x = 0.35; }
    return g; };
  let si = 0;
  for (let k = 0; k < 6; k++) { shop(-62, -50 + k * 18, Math.PI / 2, 17, 13 + (k % 3) * 3, si++); shop(62, -50 + k * 18, -Math.PI / 2, 17, 14 + ((k + 1) % 3) * 3, si++); }
  for (let k = 0; k < 7; k++) shop(-54 + k * 18, 62, Math.PI, 17, 13 + (k % 3) * 3, si++);
  for (const x of [-46, -28, 28, 46]) shop(x, -70, 0, 17, 15, si++);
  // trees in planters, benches, lamps
  const tree = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); plaza.add(g); box(3.4, 1.2, 3.4, std(0x9a8a78), 0, .6, 0, g);
    limb(g, [0, 1, 0], [0, 6, 0], .45, .35, std(0x7a5232)); ball(g, [0, 8, 0], 3.2, std(0x4fa043)); ball(g, [1.4, 9.6, .6], 2.2, std(0x5fb84f)); ball(g, [-1.3, 9.2, -.7], 2.2, std(0x58ad49)); };
  for (const [x, z] of [[-30, -18], [30, -18], [-38, 18], [38, 18], [-22, 40], [22, 40]]) tree(x, z);
  const lamp = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); plaza.add(g); limb(g, [0, 0, 0], [0, 8, 0], .22, .16, std(0x2e3540)); box(1, 1.4, 1, basic(0xfff1c8), 0, 8.6, 0, g); box(1.3, .3, 1.3, std(0x2e3540), 0, 9.4, 0, g); };
  for (const [x, z] of [[-14, -22], [14, -22], [-20, 14], [20, 14]]) lamp(x, z);
  // fountain
  { const g = new THREE.Group(); g.position.set(-24, 0, 0); plaza.add(g); const st = std(0xd8d0c0);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.2, 1.4, 32), st); b.position.y = .7; b.castShadow = b.receiveShadow = true; g.add(b);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, .2, 32), std(0x48b8e0, { roughness: .2, metalness: .1 })); w.position.y = 1.25; g.add(w);
    limb(g, [0, 1, 0], [0, 4.5, 0], .6, .5, st); const t2 = new THREE.Mesh(new THREE.CylinderGeometry(2, 1, .7, 24), st); t2.position.y = 4.6; g.add(t2); ball(g, [0, 5.4, 0], .6, basic(0xa8e4ff)); }
  // bunting
  const flagCols = [0xff4d4d, 0xffd23f, 0x3fa7ff, 0x5fd36b, 0xff7fd0];
  const bunt = (a, b, sag) => { for (let i = 0; i <= 24; i++) { const k = i / 24, p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * sag, a[2] + (b[2] - a[2]) * k];
    const f = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.2, 3), std(flagCols[i % 5], { side: THREE.DoubleSide })); f.rotation.x = Math.PI; f.position.set(p[0], p[1] - .6, p[2]); f.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]); plaza.add(f); } };
  bunt([-7.5, 16, -32], [-55, 13, 10], 3); bunt([7.5, 16, -32], [55, 13, 10], 3); bunt([-55, 13, 30], [55, 13, 30], 4);

  // ---------------- clock tower ----------------
  tower = new THREE.Group(); tower.position.set(0, 0, TZ); plaza.add(tower);
  const stone = std(0xe6cfa2, { roughness: .85 }), stone2 = std(0xc9ab7c, { roughness: .9 }), roofM = std(0x2f5d86, { roughness: .6 }), gold = std(0xe0a83a, { metalness: .75, roughness: .3 });
  box(19, 6, 19, stone2, 0, 3, 0, tower); box(15, 41, 15, stone, 0, 26.5, 0, tower);
  for (const y of [6.5, 21, 30.5, 45.5]) box(16.2, 1, 16.2, stone2, 0, y, 0, tower);
  box(4.5, 6.5, .4, std(0x6b3f22), 0, 3.25, 9.6, tower, false);
  for (const y of [11, 16]) for (const x of [-4, 4]) box(1.6, 3.2, .2, basic(0x334455), x, y, 7.6, tower, false);
  const clockT = canvasTex(512, 512, (g, w) => { const c = w / 2; g.fillStyle = '#c69a3a'; g.fillRect(0, 0, w, w); g.fillStyle = '#fff8e6'; g.beginPath(); g.arc(c, c, 236, 0, 7); g.fill();
    g.fillStyle = '#2a1e14'; for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; g.save(); g.translate(c + Math.sin(a) * 212, c - Math.cos(a) * 212); g.rotate(a); g.fillRect(i % 5 ? -2 : -6, -10, i % 5 ? 4 : 12, i % 5 ? 14 : 30); g.restore(); }
    g.font = 'bold 54px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['XII', 'III', 'VI', 'IX'].forEach((s, i) => { const a = i / 4 * 6.283; g.fillText(s, c + Math.sin(a) * 160, c - Math.cos(a) * 160); }); });
  const clockFace = (x, z, yaw) => { const g = new THREE.Group(); g.position.set(x, 36, z); g.rotation.y = yaw; tower.add(g);
    const f = new THREE.Mesh(new THREE.CircleGeometry(5.4, 48), std(0xffffff, { map: clockT, roughness: .5 })); g.add(f);
    const r = new THREE.Mesh(new THREE.TorusGeometry(5.5, .35, 10, 48), gold); g.add(r);
    const hand = (L, wd, a) => { const p = new THREE.Group(); p.position.z = .15; p.rotation.z = a; g.add(p); const m = box(wd, L, .15, std(0x1a1410), 0, L / 2 - .4, 0, p, false); return p; };
    hand(3.2, .45, -2.1); hand(4.5, .3, .6); ball(g, [0, 0, .25], .35, gold); return g; };
  clockFace(0, 7.56, 0); clockFace(7.56, 0, Math.PI / 2); clockFace(-7.56, 0, -Math.PI / 2);
  box(16, 1, 16, stone2, 0, 46.5, 0, tower);
  for (const x of [-6.4, 6.4]) for (const z of [-6.4, 6.4]) box(2.6, 10.4, 2.6, stone, x, 52.2, z, tower);
  for (const s of [-1, 1]) { box(10, 1.6, 1.4, stone, 0, 56.4, s * 6.4, tower); box(1.4, 1.6, 10, stone, s * 6.4, 56.4, 0, tower); }
  box(17, 1.2, 17, stone2, 0, 58, 0, tower);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(12.6, 15, 4), roofM); roof.rotation.y = Math.PI / 4; roof.position.y = 66; roof.castShadow = true; tower.add(roof);
  limb(tower, [0, 73, 0], [0, 77, 0], .25, .18, gold); ball(tower, [0, 77.4, 0], .7, gold);
  // the bell
  bell = new THREE.Group(); bell.position.set(0, 56.4, 0); tower.add(bell);
  const prof = [[.01, 0], [1.4, -.1], [2.1, -.8], [2.35, -2.4], [2.6, -4], [3.2, -5.3], [3.9, -6.1], [4.0, -6.5], [3.6, -6.5]].map(([r, y]) => new THREE.Vector2(r, y));
  const bm = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), std(0xf0b53a, { metalness: .8, roughness: .28, side: THREE.DoubleSide, emissive: 0x5a3a00, emissiveIntensity: .35 })); bm.castShadow = true; bell.add(bm);
  box(5.5, .8, 1, std(0x5a3a22), 0, .2, 0, bell); ball(bell, [0, -6.2, 0], .7, std(0x3a2a1a));
  for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(1, .09, 8, 64), basic(0xfff4c0, { transparent: true, opacity: .6, depthWrite: false })); w.rotation.x = Math.PI / 2; w.position.set(0, 50.5, TZ); scene.add(w); waves.push(w); }

  // ---------------- the Keeper ----------------
  skinM = new THREE.MeshStandardMaterial({ color: 0x4f8f78, roughness: .42, metalness: .35, emissive: 0x0d2a22, emissiveIntensity: .5 });
  const dark = std(0x24382f, { roughness: .5 }), bronze = std(0x9a6a2a, { metalness: .65, roughness: .35 }), bone = std(0xf6eed6, { roughness: .3 }), gum = std(0x7a0f2e, { roughness: .4 });
  crackM = basic(0xffa832); const eyeM = basic(0xfff27a);
  const claws = (g, p, dir, k = 1) => { ball(g, p, .45 * k, skinM); for (let i = -1.5; i <= 1.5; i++) { const side = [dir[2] * i * .38 * k, 0, -dir[0] * i * .38 * k];
      const a = [p[0] + side[0], p[1], p[2] + side[2]], m = [a[0] + dir[0] * .8 * k + side[0] * .5, a[1] + .35 * k, a[2] + dir[2] * .8 * k + side[2] * .5], e = [m[0] + dir[0] * .7 * k, m[1] - 1.3 * k, m[2] + dir[2] * .7 * k];
      limb(g, a, m, .16 * k, .13 * k, skinM); limb(g, m, e, .15 * k, .01, bone); } };
  keeper = new THREE.Group(); scene.add(keeper);
  const hips = new THREE.Group(); hips.position.set(0, 6, -3); keeper.add(hips); keeper.hips = hips;
  ball(hips, [0, 0, 0], 1.4, skinM, [1.2, .9, 1.3]);
  keeper.legs = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 1.1, 0, -.4); hips.add(p);
    const kn = [s * 2.6, 2.4, -1.8], an = [s * 3.1, -5.3, -.8], to = [s * 3.2, -6, .6];
    limb(p, [0, 0, 0], kn, .7, .5, skinM); ball(p, kn, .5, skinM); cone(p, [kn[0], kn[1] + .8, kn[2] - .2], .25, 1.6, bronze); limb(p, kn, an, .5, .28, skinM); limb(p, an, to, .3, .25, skinM); claws(p, to, [0, 0, 1], 1); return p; });
  for (let i = 0; i < 4; i++) cone(hips, [0, 1.1, -1 + i * .6], .22, 1.2 + i * .15, bronze, [-.4, 0, 0]);
  const front = new THREE.Group(); hips.add(front); keeper.front = front;
  ball(front, [0, .3, 2.2], 1.9, skinM, [1.05, .85, 1.5]); ball(front, [0, .5, 4.3], 1.8, skinM, [1.15, 1, 1]);
  for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.85 - Math.abs(i - 2.5) * .12, .13, 8, 28, Math.PI * 1.2), bronze); r.position.set(0, .35, 1.4 + i * .75); r.rotation.z = -Math.PI * .1 - Math.PI; r.scale.set(1.05, .9, 1); front.add(r); }
  for (let i = 0; i < 7; i++) { cone(front, [0, 2.0 - Math.abs(i - 3) * .05, .3 + i * .75], .25, 1.3 + (i % 2) * .5, bronze, [-.35, 0, 0]); }
  box(.25, .12, 5.2, crackM, 0, 1.85, 2.6, front, false);
  // glowing clock in its chest
  kClock = new THREE.Group(); kClock.position.set(0, -.6, 5.6); kClock.rotation.x = .55; front.add(kClock);
  { const t = canvasTex(256, 256, (g, w) => { const c = w / 2; const r = g.createRadialGradient(c, c, 20, c, c, 128); r.addColorStop(0, '#fff7c8'); r.addColorStop(.8, '#ffc94a'); r.addColorStop(1, '#a05a10'); g.fillStyle = r; g.beginPath(); g.arc(c, c, 126, 0, 7); g.fill();
      g.fillStyle = '#3a1a08'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(c + Math.sin(a) * 100 - 5, c - Math.cos(a) * 100 - 5, 10, 10); } });
    const d = new THREE.Mesh(new THREE.CircleGeometry(1.3, 32), basic(0xffffff, { map: t })); kClock.add(d);
    kClock.hands = [[1.0, .14], [.7, .2]].map(([L, w]) => { const p = new THREE.Group(); p.position.z = .05; kClock.add(p); box(w, L, .05, basic(0x2a1004), 0, L / 2 - .1, 0, p, false); return p; });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.35, .14, 8, 32), bronze); kClock.add(rim); }
  limb(front, [0, .9, 5.2], [0, 1.5, 7], .8, .6, skinM);
  const head = new THREE.Group(); head.position.set(0, 1.5, 7.4); front.add(head); keeper.head = head;
  ball(head, [0, .55, -.2], 1.35, skinM, [1.1, .85, 1.3]); ball(head, [0, .1, 1.0], 1.0, skinM, [1.15, .62, 1.15]);
  ball(head, [0, -.28, 1.05], .95, gum, [1.15, .5, .95]);
  for (const s of [-1, 1]) { limb(head, [s * .7, 1.1, -.6], [s * 1.6, 2.4, -1.6], .28, .15, bronze); limb(head, [s * 1.6, 2.4, -1.6], [s * 1.3, 3.5, -2.4], .15, .01, bronze); // horns
    for (const [x, y, z, r] of [[.48, .62, 1.55, .2], [.9, .8, 1.05, .17], [.35, 1.0, 1.25, .12]]) { ball(head, [s * x, y, z], r, eyeM); ball(head, [s * x, y, z + r * .85], r * .35, std(0x120804), [.45, 1.4, .45]); } }
  const tooth = (par, a, rad, y, L, up) => { const m = new THREE.Mesh(new THREE.ConeGeometry(.07, L, 5), bone); m.position.set(Math.sin(a) * rad * 1.1, y, 1.0 + Math.cos(a) * rad * .9); if (!up) m.rotation.x = Math.PI; par.add(m); };
  const jaw = new THREE.Group(); jaw.position.set(0, -.25, 0); head.add(jaw); keeper.jaw = jaw; ball(jaw, [0, -.38, .95], .95, skinM, [1.12, .38, 1.05]);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) { const a = (i / 14 - .5) * 2.8, rad = .95 - r * .2, L = (.42 + .22 * hash(i + r * 5)) * (r ? .7 : 1);
    tooth(head, a, rad, -.22 - L / 2, L, false); tooth(jaw, a, rad, -.3 + L / 2, L, true); }
  keeper.arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 1.7, -.1, 4.5); front.add(p);
    const el = [s * 2.8, 1.4, 1.2], wr = [s * 2.4, -5.4, 3.6];
    ball(p, [0, 0, 0], .8, skinM); limb(p, [0, 0, 0], el, .62, .45, skinM); ball(p, el, .45, skinM); cone(p, [el[0] + s * .3, el[1] + .7, el[2] - .4], .22, 1.4, bronze, [0, 0, -s * .5]);
    limb(p, el, wr, .45, .3, skinM); claws(p, wr, [0, 0, 1], 1.35); return p; });

  // props
  candy = new THREE.Group(); box(1.1, .8, .5, std(0xff6fae), 0, 0, 0, candy); box(1.15, .15, .55, std(0xffffff), 0, .2, 0, candy); scene.add(candy);
  wrapper = new THREE.Group(); box(.9, .45, .12, std(0xffd23f, { metalness: .4, roughness: .3 }), 0, 0, 0, wrapper); box(.3, .4, .13, std(0x8a4a1a), 0, 0, 0, wrapper); scene.add(wrapper);
  // make the narrator a bit more readable: nothing to recolor
}

export function shots(E) {
  const { THREE, DAY, skyMat, hemi, setSun, scene, renderer, bloom, street, room, hall, fdoor, outside, stars, moon, show, place: place0, walk, run, idle, sit, HD, RA, LA, LL, RL, cam, v3, ease, lerp, clamp01, C } = E;
  const { jax, sis, mom } = C;
  const place = (c, ...a) => { c.root.visible = true; place0(c, ...a); };
  const H = Math.PI / 2;
  function TOWN(at = [0, 0, 0], span = 45) {
    Object.values(C).forEach(c => c.root.visible = false);
    DAY(); [street, room, hall, fdoor, outside].forEach(o => o.visible = false);
    skyMat.uniforms.top.value.set(0x3f9cf0); skyMat.uniforms.bot.value.set(0xffe6c8);
    scene.fog = new THREE.Fog(0xf3e4d0, 160, 650);
    hemi.color.set(0xf4f6ff); hemi.groundColor.set(0xc8a878); hemi.intensity = 1.6;
    setSun(0xffe4bc, 2.5, at, [45, 42, 58], span); bloom.strength = .3; renderer.toneMappingExposure = 1;
    plaza.visible = true; keeper.visible = false; candy.visible = wrapper.visible = false; waves.forEach(w => w.visible = false); bell.rotation.set(0, 0, 0);
    keeper.scale.setScalar(1); keeper.rotation.set(0, 0, 0); keeper.front.rotation.set(0, 0, 0); keeper.head.rotation.set(0, 0, 0); keeper.jaw.rotation.set(.25, 0, 0);
    keeper.arms.forEach(a => a.rotation.set(0, 0, 0)); keeper.legs.forEach(l => l.rotation.set(0, 0, 0)); kClock.hands[0].rotation.z = 0; kClock.hands[1].rotation.z = 2;
    crackM.color.set(0xffa832);
  }
  const cut = (t, D, ...fs) => { const n = fs.length, i = Math.min(n - 1, Math.floor(t / D * n)); fs[i]((t / D * n) - i); };
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // bell swing + sound rings. k: seconds since the strike
  function ring(k) { if (k < 0) return; const d = Math.exp(-k * 1.2); bell.rotation.z = Math.sin(k * 7) * .45 * d;
    waves.forEach((w, i) => { const q = k * 1.3 - i * .28; if (q <= 0 || q > 1.2) return; w.visible = true; const s = 5 + q * 34; w.scale.set(s, s, s); w.material.opacity = .6 * (1 - q / 1.2); }); }
  // keeper on the ground: crawl phase ph, rear 0..1 (stand up on hind legs)
  function K(x, y, z, yaw, o = {}) { keeper.visible = true; keeper.position.set(x, y, z); keeper.rotation.set(0, yaw, 0, 'XYZ'); pose(o); }
  // keeper on the tower's front wall. up = head up, else head down. x along wall, y = height of the root
  function KW(x, y, up, o = {}) { keeper.visible = true; keeper.position.set(x, y, TZ + 7.5 - 2.2); keeper.rotation.set(up ? -H : H, 0, up ? Math.PI : 0, 'XYZ'); pose(o); if (up) keeper.head.rotation.z += Math.PI; }
  function pose({ ph = null, rear = 0, jaw = .3, hx = 0, hy = 0, hz = 0, armL = 0, armR = 0 } = {}) {
    keeper.front.rotation.x = -rear * 1.15; keeper.head.rotation.set(hx + rear * .95, hy, hz); keeper.jaw.rotation.x = jaw;
    keeper.arms[0].rotation.x = armL; keeper.arms[1].rotation.x = armR;
    if (ph !== null) { keeper.arms.forEach((a, i) => a.rotation.x += Math.sin(ph + i * Math.PI) * .28); keeper.legs.forEach((l, i) => l.rotation.x = Math.sin(ph + i * Math.PI + 1.6) * .25); }
  }
  const crowd = [['a', -9, -6], ['b', 8, -8], ['c', -14, 6], ['d', 13, 4], ['e', -4, -14], ['f', 4, 14]];
  const crowdUp = (t, lookUp = true) => crowd.forEach(([r, x, z], i) => { const c = C[r]; place(c, x, z, yawTo(x, z, 0, TZ)); idle(c, t + i); if (lookUp) HD(c).rotation.x = -.45; c.face(i % 2 ? 'shock' : 'worried'); });
  const JX = 2, JZ = 6;   // where Jax stands in the square
  const HP = (dx = 0, dy = 0, dz = 0) => { keeper.updateMatrixWorld(true); const v = new THREE.Vector3(); keeper.head.localToWorld(v.set(0, .3, 1)); return [v.x + dx, v.y + dy, v.z + dz]; };

  return {
    hook(t, D) { const k = t / D; cut(t, D,
      q => { TOWN([0, 34, TZ], 30); ring(t + .1); KW(0, 31.5, true, { jaw: .35 + .25 * Math.abs(Math.sin(t * 5)), hx: -1.25, hz: Math.sin(t * 2) * .15, armL: -.3, armR: .2 }); cam(v3(HP(2.2, .2, 7.5), HP(1.4, .2, 5.6), ease(q)), HP(0, .5, 0)); },
      q => { TOWN([0, 0, 0]); ring(t - D / 2 + .9); show(jax, ...crowd.map(c => C[c[0]])); crowdUp(t); place(jax, 3, 18, Math.PI); HD(jax).rotation.x = -.5; KW(0, 31.5, true, { jaw: .5, hx: -1.25 }); cam(v3([8, 3, 32], [7, 3.4, 30], q), [0, 34, TZ]); }); },
    rule(t, D) { cut(t, D,
      q => { TOWN([0, 20, TZ], 30); const y = lerp(36, 28, q); KW(0, y, false, { ph: t * 6, jaw: .3 + .2 * Math.sin(t * 7), hx: -1.1 }); cam([10, y - 16, -8], HP(0, 1, 0)); },
      q => { TOWN([0, 20, TZ], 30); const y = lerp(26, 23, q); KW(0, y, false, { ph: t * 6, jaw: .55 + .15 * Math.sin(t * 8), hx: -1.2, hy: .25 }); cam(v3(HP(-3.5, -2.5, 7.5), HP(-2.8, -2, 6), q), HP(0, .2, 0)); }); },
    nobody(t, D) { const all = crowd.map(c => C[c[0]]); show(jax, sis, ...all); cut(t, D,
      q => { TOWN([0, 0, 0]); crowd.forEach(([r, x, z], i) => { const c = C[r]; place(c, x + q * 2 * (i % 2 ? 1 : -1), z, i % 2 ? H : -H); walk(c, t * 7 + i, .5); c.face('happy'); }); place(jax, 2, 6, .3); place(sis, -1, 6.5, -.3); jax.face('happy'); sis.face('happy'); idle(jax, t); cam([16, 7, 30], [0, 8, -12]); },
      q => { TOWN([0, 0, 0]); place(C.d, -1.6, 0, .15); place(C.f, 1.6, .3, -.15); C.d.face('happy'); C.f.face('grin'); idle(C.d, t); idle(C.f, t + 1); RA(C.f).rotation.x = -2.8; cam(v3([0, 4.4, 9], [0, 4.5, 8], q), [0, 6, -10]); }); },
    candy(t, D) { show(jax, sis); cut(t, D,
      q => { TOWN([0, 0, 0]); place(sis, -1.5, JZ, H); place(jax, JX, JZ, -H); sis.face('angry'); RA(sis).rotation.x = -1.6 - .15 * Math.sin(t * 14); candy.visible = true;
        const hp = new THREE.Vector3(); sis.J['Right Arm'].updateWorldMatrix(true, false); hp.set(0, -1.7, 0).applyMatrix4(sis.J['Right Arm'].matrixWorld); candy.position.copy(hp); candy.rotation.set(0, H, 0);
        sis.body.position.y = Math.abs(Math.sin(t * 7)) * .3; cam(v3([2.6, 4.3, 9.5], [2.1, 4.3, 8.6], q), [-1.4, 4, JZ]); },
      q => { TOWN([0, 0, 0]); place(sis, -1.5, JZ, H); place(jax, JX, JZ, -H); jax.face('worried'); LA(jax).rotation.x = .5; RA(jax).rotation.x = .55; wrapper.visible = true;
        const hp = new THREE.Vector3(); jax.J['Right Arm'].updateWorldMatrix(true, false); hp.set(0, -1.9, 0).applyMatrix4(jax.J['Right Arm'].matrixWorld); wrapper.position.copy(hp); wrapper.rotation.set(0, H, Math.sin(t * 9) * .2);
        cam([JX + 4.6, 3.6, JZ - 3.4], [JX - .3, 3.2, JZ]); }); },
    ring1(t, D) { show(jax, sis); cut(t, D,
      q => { TOWN([0, 0, 0]); place(sis, -1.5, JZ, H); place(jax, JX, JZ, -H); jax.face('grin'); HD(jax).rotation.z = .15; cam(v3([-1.2, 4.6, 8.8], [-.9, 4.6, 8.2], q), [JX, 4.4, JZ]); },
      q => { TOWN([0, 50, TZ], 30); ring(q * D / 2 + .05); cam([-7, 46, -24], [0, 52, TZ]); }); },
    mom(t, D) { show(jax, mom, sis); cut(t, D,
      q => { TOWN([0, 0, 0]); place(mom, -2.5, 3, yawTo(-2.5, 3, JX, JZ)); place(jax, JX, JZ, yawTo(JX, JZ, -2.5, 3)); place(sis, -4, 7.5, yawTo(-4, 7.5, JX, JZ)); mom.face('sus');
        LA(mom).rotation.z = -.5; RA(mom).rotation.z = .5; LA(mom).rotation.x = RA(mom).rotation.x = .3; idle(mom, t); cam(v3([3.6, 4.8, 9.6], [3.2, 4.8, 9], q), [-2.5, 4.4, 3]); },
      q => { TOWN([0, 0, 0]); place(mom, -2.5, 3, yawTo(-2.5, 3, JX, JZ)); place(jax, JX, JZ, yawTo(JX, JZ, -2.5, 3)); jax.face('grin'); RA(jax).rotation.x = -1.7 + .1 * Math.sin(t * 10); cam(v3([-2.2, 4.6, 9.8], [-1.8, 4.6, 9.3], q), [JX, 4.3, JZ]); }); },
    ring2(t, D) { const all = crowd.map(c => C[c[0]]); show(jax, mom, sis, ...all); cut(t, D,
      q => { TOWN([0, 30, TZ], 40); ring(q * D / 2 + .05); place(jax, JX, JZ, Math.PI); crowdUp(t); cam([-7, 16, 4], [0, 48, TZ]); },
      q => { TOWN([0, 0, 0]); place(jax, JX, JZ, Math.PI); crowd.forEach(([r], i) => { const c = C[r]; const an = -.6 + i * .24, x = JX + Math.sin(an) * 9, z = JZ - 2 - Math.cos(an) * 9 - (i % 2) * 2.5; place(c, x, z, yawTo(x, z, JX, JZ)); c.face(i % 2 ? 'shock' : 'angry'); });
        place(mom, -2.5, 3, yawTo(-2.5, 3, JX, JZ)); mom.face('shock'); place(sis, -4, 7.5, yawTo(-4, 7.5, JX, JZ)); sis.face('shock'); E.camera.fov = 72; E.camera.updateProjectionMatrix(); cam(v3([JX, 4.4, JZ - .8], [JX, 4.4, JZ - 2], q), [JX, 3.8, -8]); }); },
    down(t, D) { const all = crowd.map(c => C[c[0]]); show(...all); cut(t, D,
      q => { TOWN([0, 15, TZ], 30); const y = lerp(22, 16, q); KW(0, y, false, { ph: t * 7, jaw: .45, hx: -1.1 }); cam([12, 3.5, -6], HP(0, -2, 0)); },
      q => { TOWN([0, 0, -10]); const z = lerp(-22, -12, ease(q)); K(0, 0, z, 0, { ph: t * 8, jaw: .5 + .2 * Math.sin(t * 8) });
        crowd.forEach(([r, x, zz], i) => { const c = C[r]; const yw = x < 0 ? -H - .4 : H + .4; place(c, x + Math.sign(x) * q * 4, zz + 6, yw); run(c, t * 12 + i); c.face('shock'); }); cam([7, 3.4, 18], [0, 5.5, -12]); }); },
    face(t, D) { show(jax); cut(t, D,
      q => { TOWN([0, 0, 0]); place(jax, JX, JZ, Math.PI); jax.face('shock'); const z = lerp(-7, -3.2, ease(q)); K(JX, 0, z, 0, { ph: t * 7 * (1 - q), jaw: .4, hx: .15 }); cam([JX + 3.4, 2.2, JZ + 6.5], [JX - .4, 5.6, JZ - 4]); },
      q => { TOWN([0, 0, 0]); place(jax, JX, JZ, Math.PI); jax.face('shock'); K(JX, 0, -3.2, 0, { jaw: .5 + .1 * Math.sin(t * 4), hx: .45, hy: .1 }); cam(v3([JX + 1.8, 5.4, JZ + 3.4], [JX + 1.6, 5.4, JZ + 2.8], q), [JX - .2, 5.4, 4]); },
      q => { TOWN([0, 0, 0]); place(jax, JX, JZ, Math.PI); jax.face('cry'); K(JX, 0, -3.2, 0, { jaw: .15 + .45 * Math.abs(Math.sin(t * 9)), hx: .45, hz: .25 }); const h = HP(); cam([JX + 17, 5.8, (h[2] + JZ) / 2 - .5], [JX, 5.2, (h[2] + JZ) / 2 - .5]); }); },
    ring3(t, D) { show(jax); cut(t, D,
      q => { TOWN([0, 40, TZ], 30); ring(q * D / 2 + .05); cam([7, 46, -24], [0, 52, TZ]); },
      q => { TOWN([0, 0, 0]); place(jax, JX, JZ, Math.PI); K(JX, 0, -3.2, 0, { jaw: .75, hx: .45, hz: -.2 }); cam(v3(HP(-5, .6, 4), HP(-4.4, .5, 3.4), q), HP(0, -.2, 0)); }); },
    twist(t, D) { show(jax); cut(t, D,
      q => { TOWN([0, 0, 0]); place(jax, JX, JZ, Math.PI); jax.face('shock'); K(JX, 0, -4.5, 0, { rear: ease(q * 1.6), jaw: .6, armL: -ease(q) * .8, armR: -ease(q) * 1.4 }); kClock.hands[0].rotation.z = -t * 9; kClock.hands[1].rotation.z = -t * 2; crackM.color.set(0xffd060);
        cam([JX - 6, 3, JZ + 9], [JX, 8, -1]); },
      q => { TOWN([0, 0, 0]); K(JX, 0, -4.5, 0, { rear: 1, jaw: .7, armL: -.6, armR: -1.5 - q * .6 }); kClock.hands[0].rotation.z = -t * 9; crackM.color.set(0xffd060);
        place(jax, JX, JZ - .8, Math.PI, lerp(0, 5, ease(q))); jax.face('cry'); LL(jax).rotation.x = Math.sin(t * 16) * .6; RL(jax).rotation.x = -Math.sin(t * 16) * .6; LA(jax).rotation.z = -.7; RA(jax).rotation.z = .7;
        cam([JX + 9, 4, JZ + 12], [JX, 7.5, 1]); }); },
    last(t, D) { show(jax); cut(t, D,
      q => { TOWN([0, 45, TZ], 30); place(jax, 2.5, TZ + 5.2, 0, 46.9); sit(jax); jax.face('sad'); LL(jax).rotation.x = RL(jax).rotation.x = -H + .9; KW(-4.5, 34, true, { jaw: .3, hx: -1.25, hy: .4, hz: .2 }); ring(q * .6 + 2);
        cam(v3([17, 41, -6], [16, 41.5, -7.5], q), [0, 44, TZ + 5]); },
      q => { TOWN([0, 34, TZ], 30); KW(0, 31.5, true, { jaw: .2 + .1 * q, hx: -1.25 }); cam(v3(HP(0, .3, 6), HP(0, .3, 4), ease(q)), HP(0, .5, 0)); },
      q => { TOWN([0, 34, TZ], 30); ring(q * .9); KW(0, 31.5, true, { jaw: .35 + .2 * q, hx: -1.25, hz: Math.sin(t * 2) * .15, armL: -.3, armR: .2 }); cam(v3(HP(3.5, .2, 10.5), HP(2.2, .2, 7.5), ease(q)), HP(0, .5, 0)); }); },
  };
}
