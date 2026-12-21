// Story: the sun is a giant eye. Set: sunny seaside beach (own set at the origin, street hidden).
export const cast = { remy: 'remy', mom: 'nora', a: 'ivy', b: 'kai', c: 'gary', d: 'zoe', e: 'theo', f: 'grandma' };
let beach, eye, iris, lidT, lidB, rays, halo, lidM, beam, umb = {}, shades = [], crawler, freeU, sparks, shadeMat;
const EYE = [0, 135, -300], R = 62;

export async function setup(E) {
  const { THREE, scene, std, basic, box, hash, canvasTex, C } = E;
  // ---------- beach ----------
  beach = new THREE.Group(); scene.add(beach);
  const sandT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f0d9a0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { g.fillStyle = hash(i) > 0.5 ? 'rgba(200,165,105,.35)' : 'rgba(255,245,210,.4)'; g.fillRect(hash(i + .3) * w, hash(i + .7) * h, 3, 3); } });
  sandT.wrapS = sandT.wrapT = THREE.RepeatWrapping; sandT.repeat.set(40, 12);
  const sand = box(800, 2, 240, new THREE.MeshStandardMaterial({ map: sandT, roughness: 1 }), 0, -1, 96, beach, false);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1600, 700, 1, 1), std(0x25a7c9, { roughness: 0.25, metalness: 0.1 })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.8, -370); beach.add(sea);
  for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(30 + hash(i) * 60, 0.5 + hash(i + 5) * 0.6), basic(0xe8fbff, { transparent: true, opacity: 0.7 }));
    f.rotation.x = -Math.PI / 2; f.position.set((hash(i + 2) - .5) * 260, -0.7, -30 - i * i * 0.45); beach.add(f); }
  for (let i = 0; i < 2; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(800, 1.6), basic(0xf4feff, { transparent: true, opacity: 0.85 })); f.rotation.x = -Math.PI / 2; f.position.set(0, -0.6, -25.2 - i * 4); beach.add(f); }
  // beach huts behind the crowd
  const cols = [0xff8f7a, 0x6fd0c5, 0xffd166, 0x8fb8ff, 0xf49ac2, 0xa8e07f];
  for (let i = -8; i <= 8; i++) { const h = new THREE.Group(); h.position.set(i * 11, 0, 46); h.rotation.y = Math.PI; beach.add(h); const m = std(cols[(i + 12) % 6]);
    box(8, 8, 8, m, 0, 4.6, 0, h); for (let s = -3; s <= 3; s += 2) box(0.9, 7.9, 0.1, std(0xffffff), s, 4.6, 4.05, h); box(3, 5.5, 0.2, std(0x44546a), 0, 3.4, 4.12, h); box(9, 0.6, 11, std(0xb98a5a), 0, 0.3, 1, h);
    const s = new THREE.Shape(); s.moveTo(-5, 0); s.lineTo(5, 0); s.lineTo(0, 4); const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 9.4, bevelEnabled: false }), std(0xffffff)); rf.position.set(0, 8.6, -4.6); rf.castShadow = true; h.add(rf); }
  for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(40 + hash(i) * 30, 20, 12), std(0x62b257)); s.position.set(-330 + i * 60, -18, 150 + hash(i + 9) * 40); beach.add(s); }
  const palm = (x, z, h, r) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; beach.add(g);
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.55 - i * .025, .68 - i * .025, h / 9 + .1, 8), std(i % 2 ? 0x9a6f45 : 0x86603b)); m.position.set(i * i * 0.045, h / 9 * (i + .5), 0); m.castShadow = true; g.add(m); }
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; for (let j = 0; j < 5; j++) { const m = box(2.3, .18, 1.7 - j * .28, std(j % 2 ? 0x3fa34d : 0x4cb85a), 0, 0, 0, g); const rr = .9 + j * 1.65; m.position.set(3 + Math.cos(a) * rr, h + .5 - j * j * .26, -Math.sin(a) * rr); m.rotation.set(0, a, -j * .3, 'YXZ'); } } };
  palm(-15, 20, 15, .4); palm(17, 24, 17, 2.6); palm(-34, 26, 16, 1.2); palm(36, 16, 14, 2.9); palm(-24, -8, 14, .2); palm(26, -10, 15, 2.8);

  // ---------- the eye ----------
  eye = new THREE.Group(); eye.position.set(...EYE); scene.add(eye);
  const irisT = canvasTex(1024, 1024, (g, w) => { const c = w / 2; const bg = g.createRadialGradient(c, c, 150, c, c, 512); bg.addColorStop(0, '#fff3cf'); bg.addColorStop(.6, '#ffe39a'); bg.addColorStop(1, '#ff9d2e'); g.fillStyle = bg; g.fillRect(0, 0, w, w);
    g.lineCap = 'round'; for (let i = 0; i < 46; i++) { let a = i / 46 * 6.283 + hash(i) * .1, r = 505; g.strokeStyle = 'rgba(214,50,20,.75)'; g.lineWidth = 6; g.beginPath(); g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r); const end = 285 + hash(i + 4) * 110;
      while (r > end) { r -= 26; a += (hash(i * 9 + r) - .5) * .13; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.stroke(); }
    const ir = g.createRadialGradient(c, c, 60, c, c, 245); ir.addColorStop(0, '#ffd23c'); ir.addColorStop(.45, '#ff7a14'); ir.addColorStop(.85, '#c42a08'); ir.addColorStop(1, '#4a0c05'); g.fillStyle = ir; g.beginPath(); g.arc(c, c, 245, 0, 7); g.fill();
    for (let i = 0; i < 150; i++) { const a = i / 150 * 6.283; g.strokeStyle = i % 2 ? 'rgba(255,225,90,.55)' : 'rgba(110,15,5,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(c + Math.cos(a) * 100, c + Math.sin(a) * 100); g.lineTo(c + Math.cos(a + .03) * (170 + hash(i) * 66), c + Math.sin(a + .03) * (170 + hash(i) * 66)); g.stroke(); }
    g.fillStyle = '#080206'; g.beginPath(); g.arc(c, c, 104, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(c - 78, c - 88, 40, 30, -.6, 0, 7); g.fill(); g.beginPath(); g.arc(c + 70, c + 62, 14, 0, 7); g.fill(); });
  const eg = new THREE.SphereGeometry(R, 64, 48); const P = eg.attributes.position, U = eg.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / (2 * R) + .5, P.getY(i) / (2 * R) + .5);
  iris = new THREE.Mesh(eg, basic(0xe6e0da, { map: irisT, fog: false })); eye.add(iris);
  lidM = new THREE.MeshStandardMaterial({ color: 0xff9a1f, emissive: 0xe06a00, emissiveIntensity: .55, roughness: .8, side: THREE.DoubleSide, fog: false });
  const lid = up => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, 48, 20, 0, 6.2832, up ? 0 : Math.PI / 2, Math.PI / 2), lidM); g.add(m);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R * 1.05, 2.4, 10, 80), basic(0xb84a08, { fog: false })); rim.rotation.x = Math.PI / 2; g.add(rim);
    eye.add(g); return g; };
  lidT = lid(true); lidB = lid(false);
  rays = new THREE.Group(); rays.position.z = -8; eye.add(rays);
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, L = i % 2 ? 26 : 44; const m = new THREE.Mesh(new THREE.ConeGeometry(6.5, L, 4), basic(i % 2 ? 0xffc02e : 0xff9416, { fog: false })); m.position.set(Math.cos(a) * (R + 6 + L / 2), Math.sin(a) * (R + 6 + L / 2), 0); m.rotation.z = a - Math.PI / 2; m.scale.z = .4; rays.add(m); }
  const haloT = canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 60, 128, 128, 128); r.addColorStop(0, 'rgba(255,225,130,.95)'); r.addColorStop(1, 'rgba(255,225,130,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  halo = new THREE.Mesh(new THREE.PlaneGeometry(R * 5, R * 5), basic(0xffffff, { map: haloT, transparent: true, depthWrite: false, fog: false })); halo.position.z = -30; eye.add(halo);

  // ---------- umbrellas ----------
  const makeUmb = (c1, c2) => { const g = new THREE.Group(); const n = 8, rad = 3.7;
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(rad * 1.12, 6, 8, i / n * 6.2832, 6.2832 / n, 0, 1.12), std(i % 2 ? c1 : c2, { side: THREE.DoubleSide, roughness: .6 })); m.scale.y = .72; m.position.y = 6.75; m.castShadow = true; g.add(m); }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 7, 8), std(0x333842)); pole.position.y = 6.4; pole.castShadow = true; g.add(pole); const tip = new THREE.Mesh(new THREE.ConeGeometry(.14, .7, 8), std(0x333842)); tip.position.y = 10; g.add(tip);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(.3, .1, 8, 12, Math.PI), std(0x7a3a1a)); hook.rotation.z = Math.PI; hook.position.set(.3, 2.9, 0); g.add(hook); scene.add(g); return g; };
  const uc = { remy: [0xff3b3b, 0xffffff], mom: [0x7b4dff, 0xffe14d], a: [0x18b8a6, 0xffffff], b: [0xffa726, 0x2f6fed], c: [0x2fbf4a, 0xfff3b0], d: [0xff5fa8, 0xffffff], e: [0x2f8fff, 0xffffff], f: [0xff7043, 0xffe0b2] };
  for (const k in uc) umb[k] = makeUmb(...uc[k]);
  freeU = makeUmb(...uc.remy);

  // ---------- the Shades ----------
  shadeMat = new THREE.MeshStandardMaterial({ color: 0x35194f, roughness: .45, emissive: 0x2a0b48, emissiveIntensity: .55 });
  const dark = std(0x120718, { roughness: .4 }), bone = std(0xf5edd2, { roughness: .35 }), gum = std(0x8c1238, { roughness: .4 }), glow = basic(0xc9ff3d), crack = basic(0xd43dff);
  const V = a => new THREE.Vector3(...a);
  const limb = (g, a, b, r1, r2, mat) => { const A = V(a), B = V(b), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, d.length(), 8), mat); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); return m; };
  const ball = (g, p, r, mat, s = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat); m.position.set(...p); m.scale.set(...s); m.castShadow = true; g.add(m); return m; };
  const hand = (g, p, dir, k = 1) => { ball(g, p, .2 * k, shadeMat); for (let i = -1.5; i <= 1.5; i++) { const side = [dir[2] * i * .28 * k, 0, -dir[0] * i * .28 * k]; const a = [p[0] + side[0], p[1], p[2] + side[2]]; const m = [a[0] + dir[0] * .4 * k + side[0] * .6, a[1] + (dir[1] + .35) * .4 * k, a[2] + dir[2] * .4 * k + side[2] * .6]; const e = [m[0] + dir[0] * .35 * k, m[1] + (dir[1] - .9) * .75 * k, m[2] + dir[2] * .35 * k];
    limb(g, a, m, .09 * k, .08 * k, shadeMat); limb(g, m, e, .09 * k, .008, bone); } };
  const head = (p) => { const h = new THREE.Group(); h.position.set(...p);
    ball(h, [0, .28, 0], .78, shadeMat, [1, .82, 1.05]); ball(h, [0, .05, .52], .5, shadeMat, [1.15, .5, .9]);           // skull + snout
    for (const s of [-1, 1]) { limb(h, [s * .45, .7, -.1], [s * 1.0, 1.35, -.5], .17, .1, dark); limb(h, [s * 1.0, 1.35, -.5], [s * .8, 2.0, -.7], .1, .01, dark);      // horns
      for (const [x, y, r] of [[.33, .42, .17], [.6, .5, .1], [.2, .72, .09]]) { ball(h, [s * x, y, .68 - x * .25], r, glow); ball(h, [s * x, y, .68 - x * .25 + r * .82], r * .38, dark, [.5, 1.3, .5]); } }
    const mouth = ball(h, [0, -.14, .55], .56, gum, [1.1, .5, .75]);
    const jaw = new THREE.Group(); jaw.position.set(0, -.2, 0); h.add(jaw); ball(jaw, [0, -.28, .45], .55, shadeMat, [1.12, .35, .95]);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 2.7, rad = .58 - r * .13; const mk = up => { const L = (.32 + .16 * hash(i + r * 7)) * (r ? .75 : 1); const m = new THREE.Mesh(new THREE.ConeGeometry(.055, L, 5), bone); m.position.set(Math.sin(a) * rad * 1.08, up ? -.02 - L / 2 : -.12 + L / 2 - .08, .42 + Math.cos(a) * rad * .82); if (up) m.rotation.x = Math.PI; (up ? h : jaw).add(m); }; mk(true); mk(false); }
    h.jaw = jaw; return h; };
  const spine = (g, pts) => pts.forEach(([p, d, L]) => limb(g, p, [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L], .13, .01, dark));
  // clinging to the inside of an umbrella, head hanging down in front
  const hang = () => { const g = new THREE.Group();
    ball(g, [0, 8.35, -.5], .85, shadeMat, [1, .8, 1.25]); ball(g, [0, 8.0, .7], .7, shadeMat, [1.1, .8, 1]); limb(g, [0, 8.0, .9], [0, 7.0, 2.0], .32, .26, shadeMat);
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(.66 - i * .03, .05, 6, 20), crack); m.position.set(0, 8.3 - i * .06, -.9 + i * .45); g.add(m); }
    for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const a = [x * .5, 8.1, z * .6], k = [x * 1.9, 7.35, z * 1.4], e = [x * 2.75, 7.95, z * 2.15]; limb(g, a, k, .22, .15, shadeMat); ball(g, k, .2, shadeMat); limb(g, k, e, .15, .11, shadeMat); hand(g, e, [x * .77, .1, z * .6], 1.05); }
    const arms = [-1, 1].map(x => { const p = new THREE.Group(); p.position.set(x * .55, 7.9, 1.1); g.add(p); limb(p, [0, 0, 0], [x * 1.15, -.9, .5], .18, .13, shadeMat); ball(p, [x * 1.15, -.9, .5], .17, shadeMat); limb(p, [x * 1.15, -.9, .5], [x * .95, -2.3, .9], .13, .09, shadeMat); hand(p, [x * .95, -2.3, .9], [0, -.7, .5], 1); return p; });
    const h = head([0, 6.55, 2.5]); h.scale.setScalar(1.15); g.add(h); g.head = h; g.arms = arms; scene.add(g); return g; };
  for (const k in uc) { const s = hang(); s.role = k; shades.push(s); }
  // hunched crawling version
  crawler = new THREE.Group(); { const g = crawler;
    ball(g, [0, 2.7, -1.6], 1.0, shadeMat, [1, .85, 1.3]); ball(g, [0, 3.1, 0], 1.15, shadeMat, [1.15, .9, 1.2]); limb(g, [0, 3.2, .6], [0, 3.0, 2.0], .45, .35, shadeMat);
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1.02 - Math.abs(i - 3.4) * .06, .06, 6, 24), crack); m.position.set(0, 2.72 + i * .08, -2.1 + i * .48); m.scale.y = .88; g.add(m); }
    spine(g, [0, 1, 2, 3, 4].map(i => [[0, 3.35 + (i > 2 ? .6 : i * .25), -2.2 + i * .6], [0, .85, -.5], 1.1 + (i === 3 ? .5 : 0)]));
    g.legs = []; for (const [x, z, L] of [[-1, 1, 1], [1, 1, 1], [-1, -.3, .9], [1, -.3, .9], [-1, -1.7, 1], [1, -1.7, 1]]) { const p = new THREE.Group(); p.position.set(x * .8, 3, z * .6); g.add(p); const k = [x * 1.7, 1.5, z * .6], e = [x * 2.6, -2.75, z * 1.3 + .3]; limb(p, [0, 0, 0], k, .28, .19, shadeMat); ball(p, k, .24, shadeMat); limb(p, k, e, .19, .11, shadeMat); spine(p, [[k, [x * .4, .9, 0], .7]]); hand(p, e, [x * .4, -.1, .9], 1.5); g.legs.push(p); }
    const h = head([0, 2.9, 2.5]); h.scale.setScalar(1.5); g.add(h); g.head = h; scene.add(g); }

  // ---------- light beam + sparks ----------
  beam = new THREE.Group(); scene.add(beam); for (const [r, c, o] of [[1.7, 0xfff6cf, .42], [3, 0xffc94a, .22]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * .8, r * 1.2, 1, 24, 1, true), basic(c, { transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false, fog: false })); m.rotation.x = Math.PI / 2; m.position.z = .5; beam.add(m); }
  sparks = new THREE.Group(); scene.add(sparks); for (let i = 0; i < 40; i++) box(.22, .22, .22, basic(i % 3 ? 0xff9a1f : 0xc34dff), 0, 0, 0, sparks, false);
}

export function shots(E) {
  const { THREE, DAY, sky, skyMat, hemi, sun, setSun, scene, renderer, bloom, street, room, hall, fdoor, outside, stars, moon, show, place: place0, walk, run, idle, HD, RA, LA, LL, RL, cam, v3, ease, lerp, clamp01, hash, C, pts } = E;
  const { remy, mom } = C;
  const place = (c, ...a) => { c.root.visible = true; place0(c, ...a); };   // SUN() hides everybody, placing shows
  const col = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);
  // day scene; dusk k: 0 = bright, 1 = nearly night. open: 1 = eye wide, 0 = shut
  function SUN(look = [0, 4, 0], open = 1, dusk = 0, t = 0) {
    Object.values(C).forEach(c => c.root.visible = false);
    DAY(); [street, room, hall, fdoor, outside].forEach(o => o.visible = false);
    skyMat.uniforms.top.value.copy(col(0x2f93ee, 0x150a35, dusk)); skyMat.uniforms.bot.value.copy(col(0xbfe9ff, 0x9a3a5a, dusk));
    scene.fog = new THREE.Fog(col(0xbfe9ff, 0x6a3050, dusk), 120, 620);
    hemi.color.copy(col(0xf2f7ff, 0x9a7ad0, dusk)); hemi.groundColor.copy(col(0xc9ab78, 0x3a2444, dusk)); hemi.intensity = lerp(1.7, .75, dusk);
    setSun(dusk > .5 ? 0xff8a5a : 0xfff0d0, lerp(2.5, .5, dusk), [0, 0, 4], [14, 55, -34], 42); stars.visible = dusk > .8;
    bloom.strength = .18; renderer.toneMappingExposure = 1;
    beach.visible = eye.visible = true; [beam, sparks, freeU, crawler].forEach(o => o.visible = false); Object.values(umb).forEach(u => u.visible = false); shades.forEach(s => s.visible = false);
    eye.position.set(...EYE); eye.rotation.set(.36, 0, 0); eye.scale.setScalar(1); iris.lookAt(...look); lidT.rotation.x = lerp(.12, -.95, open); lidB.rotation.x = lerp(-.05, .85, open); rays.rotation.z = t * .15; rays.scale.setScalar((1 + .03 * Math.sin(t * 5)) * lerp(.82, 1, open));
    halo.material.opacity = lerp(.25, 1, open);
    shadeMat.color.set(0x35194f); shadeMat.emissive.set(0x2a0b48); shadeMat.emissiveIntensity = .55; crawler.scale.setScalar(1);
    freeU.position.set(0, 0, 0); freeU.rotation.set(0, 0, 0);
  }
  const loc = (x, z, yaw, lx, lz) => [x + Math.cos(yaw) * lx + Math.sin(yaw) * lz, z - Math.sin(yaw) * lx + Math.cos(yaw) * lz];
  // character holding an umbrella in the right hand (hand is at local -1.5, 3.6, 1)
  function hold(role, x, z, yaw, withShade = false, t = 0, by = 0) {
    const c = C[role]; place(c, x, z, yaw); RA(c).rotation.x = -1.35; const u = umb[role]; u.visible = true; const [ux, uz] = loc(x, z, yaw, -1.1, 1.35); u.position.set(ux, by, uz); u.rotation.set(0, yaw, 0);
    const s = shades.find(q => q.role === role); s.visible = withShade; if (withShade) { s.position.copy(u.position); s.rotation.set(0, yaw, 0); s.head.jaw.rotation.x = .25 + .12 * Math.sin(t * 6); s.head.rotation.set(0, Math.sin(t * 2 + x) * .25, Math.sin(t * 3 + x) * .12); s.arms.forEach((a, i) => a.rotation.x = Math.sin(t * 2.5 + i * 2 + x) * .15); }
  }
  function crawl(x, y, z, yaw, t, s = 1) { crawler.visible = true; crawler.position.set(x, y, z); crawler.rotation.set(0, yaw, 0); crawler.scale.setScalar(s); crawler.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 9 + (i % 2 ? 0 : 3.1) + i) * .16; l.rotation.z = Math.cos(t * 9 + i * 2) * .05; }); crawler.head.jaw.rotation.x = .35 + .2 * Math.sin(t * 8); crawler.head.rotation.set(0, Math.sin(t * 3) * .2, Math.sin(t * 4.3) * .15); }
  const wide = k => [k * .16, 4, 0];
  const crowd = [['a', -7.5, -3, .3], ['b', 8.5, -5, -.2], ['c', -15, 5, .5], ['d', 15, 5, -.4], ['e', -3, -13, .1], ['f', 5.5, 11, 0]];
  const cut = (t, D, ...fs) => { const n = fs.length, i = Math.min(n - 1, Math.floor(t / D * n)); fs[i]((t / D * n) - i); };

  return {
    hook(t, D) { const k = t / D; show(remy, C.a, C.b);
      if (k < .5) { const kk = k * 2; const dart = kk < .3 ? [-120, 0, 60] : kk < .65 ? [140, 20, 40] : [0, 3, 12]; SUN(dart, kk < .1 ? .8 + kk * 2 : 1, 0, t); hold('remy', -3.4, 0, Math.PI); hold('a', -9, -13, Math.PI); hold('b', 10, -14, Math.PI); walk(C.a, t * 6, .4); RA(C.a).rotation.x = -1.35; cam(v3([1.6, 1.8, 25], [1.2, 1.8, 22], kk), [.6, 11.6, -14]); }
      else { SUN([0, 40, 100], 1, 0, t); place(remy, 0, 60, 0); const kk = k * 2 - 1; cam(v3([0, 60, -90], [0, 66, -112], ease(kk)), [0, 118, -300]); } },
    rule(t, D) { show(C.e, C.a, C.f); cut(t, D,
      k => { SUN([0, 4, -4], 1, 0, t); umb.e.visible = false; place(C.e, 0, -3, .2); C.e.face('shock'); LA(C.e).rotation.z = -.4 - k; RA(C.e).rotation.z = .4 + k; hold('a', -8, 7, .3); beamTo([0, 2, -3], 1.4); cam([3.5, 4.4, 8], [0, 3.6, -3]); },
      k => { SUN([0, 4, -4], 1, 0, t); place(C.e, 0, -3, .2); C.e.face('shock'); LA(C.e).rotation.x = RA(C.e).rotation.x = -2.6; const s = Math.max(.001, 1 - ease(k * 1.6)); C.e.root.scale.set(s, 1 + k, s); C.e.root.visible = s > .02; beamTo([0, 2, -3], 1.4); burst([0, 3.5, -3], k, 1.6); hold('a', -7, 4, .3); C.a.face('shock'); hold('f', 6.5, 5, -.3); C.f.face('shock'); cam(v3([-1, 5.5, 13], [-1, 5, 11], k), [0, 4.6, -3]); }); },
    umbrellas(t, D) { show(remy, mom, C.a, C.b, C.c, C.d, C.f); cut(t, D,
      k => { SUN([60, 0, 60], 1, 0, t); crowd.filter(c => c[0] !== 'e').forEach(([r, x, z, y]) => { walk(C[r], t * 7 + x, .5); hold(r, x * .38 + k * 1.2, z * 1.1, Math.PI / 2 + y); }); cam([1, 13, 27], [0, 5.5, -6]); },
      k => { SUN([60, 0, 60], 1, 0, t); hold('remy', -1.8, 0, .25); hold('mom', 3, .4, -.2); walk(remy, t * 7, .35); walk(mom, t * 7 + 1, .35); RA(remy).rotation.x = RA(mom).rotation.x = -1.35; mom.face('happy'); remy.face('neutral'); HD(remy).rotation.y = .4; cam(v3([1, 4.6, 15], [.6, 4.8, 13], k), [.4, 5.6, 0]); },
      k => { SUN([60, 0, 60], 1, 0, t); hold('f', 1, 0, Math.PI); hold('c', -5, -4, Math.PI); hold('d', 6, -5, Math.PI); cam([2, 3, 13], [.5, 11, -10]); }); },
    wind(t, D) { show(remy, mom); cut(t, D,
      k => { SUN([0, 4, 0], 1, 0, t); place(remy, 0, 0, .3); RA(remy).rotation.x = LA(remy).rotation.x = -2.3 - .15 * Math.sin(t * 30); remy.face('shock'); remy.body.rotation.z = -.12; freeU.visible = true; fly([-2.2 - k * .8, 8 + k * 1.6, .6], [0, .3, .25 + k * .4 + Math.sin(t * 25) * .06]); cam([2.5, 4, 16], [-1.2, 6.2, 0], .05, t); },
      k => { SUN([0, 4, 0], 1, 0, t); place(remy, 1.2, 3, Math.PI - .25); run(remy, t * 12); RA(remy).rotation.x = -2.7; freeU.visible = true; fly([-1.2 - k * 1.5, 9 + k * 4, -3 - k * 7], [.4 + t * 2, t * 2, .8 + t * 3]); cam([2, 3, 17], [-.2, 7.8, -4]); }); },
    seen(t, D) { show(remy); cut(t, D,
      k => { SUN(k < .3 ? [120, 10, 0] : [0, 60, 40], 1 , 0, t); cam(v3([0, 70, -130], [0, 78, -150], ease(k)), [0, 128, -300]); },
      k => { SUN([0, 4, 0], 1, 0, t); place(remy, 0, 0, Math.PI); remy.face('shock'); HD(remy).rotation.x = -.3; LA(remy).rotation.z = -.35; RA(remy).rotation.z = .35; cam(v3([1.4, 5.6, -7], [1, 5.4, -5.4], k), [0, 4.6, 0]); }); },
    wait(t, D) { show(remy); cut(t, D,
      k => { SUN([0, 4, 0], 1, 0, t); place(remy, 0, 0, Math.PI); remy.face('cry'); LA(remy).rotation.x = RA(remy).rotation.x = -2.35; HD(remy).rotation.x = .2; remy.body.position.x = Math.sin(t * 40) * .04; cam([-3, 4.6, -8], [0, 3.9, 0]); },
      k => { SUN([0, 4, 0], 1, 0, t); place(remy, 0, 0, Math.PI); remy.face('neutral'); LA(remy).rotation.x = RA(remy).rotation.x = -1.1; HD(remy).rotation.x = .3; HD(remy).rotation.y = Math.sin(t * 6) * .3; cam([-1, 6.8, -10], [0, 3.6, 0]); }); },
    stare(t, D) { show(remy); cut(t, D,
      k => { SUN([lerp(0, 90, ease(k * 2)), 30, 60], 1, 0, t); cam([0, 74, -140], [0, 126, -300]); },
      k => { SUN([9, 2, 9], 1, 0, t); place(remy, 0, 0, Math.PI - lerp(0, 2.4, ease(k * 1.5))); remy.face('shock'); cam([2.6, 5.2, 7.5], [0, 4.5, 0]); }); },
    under(t, D) { show(remy); cut(t, D,
      k => { SUN([0, 3, 0], 1, 0, t); place(remy, 50, 90, 0); fallen(0, -2.5); crawl(0, lerp(-1, 0, ease(k * 2)), lerp(-1, 2, ease(k)), .15, t); cam([4.2, 2.2, 11.5], [0, 3.6, 1.5], .04, t); },
      k => { SUN([0, 3, 0], 1, 0, t); place(remy, 50, 90, 0); fallen(0, -4); crawl(0, 0, lerp(1, 3, k), 0, t); cam([.8, 3.4, 9.6], [0, 3.6, 3], .06, t); },
      k => { SUN([0, 3, 0], 1, 0, t); place(remy, 3.3, 5, Math.PI + .3); remy.face('shock'); LA(remy).rotation.z = -.6; RA(remy).rotation.z = .6; remy.root.position.z += k * 1.2; fallen(-2.5, -8); crawl(-2, 0, lerp(-5, -3, k), .35, t); cam([1.2, 5, 18], [.2, 5.5, -4]); }); },
    everyone(t, D) { show(remy, mom, C.a, C.b, C.c, C.d, C.f); [mom, C.a, C.b, C.c, C.d, C.f].forEach((c, i) => { idle(c, t + i); c.face('happy'); }); cut(t, D,
      k => { SUN([0, 4, 0], 1, 0, t); hold('d', 0, 0, .1, true, t); cam(v3([.6, 4.6, 14], [.4, 5, 12], k), [-.8, 6.0, 0]); },
      k => { SUN([0, 4, 0], 1, 0, t); hold('a', -4.4, 0, .1, true, t); hold('c', 4.4, .5, -.1, true, t); hold('f', 0, -8, 0, true, t); hold('d', -9, -9, .1, true, t); hold('b', 9.5, -9, -.1, true, t); cam(v3([0, 7, 22], [0, 7, 20], k), [-.4, 5.8, 0]); }); },
    beam(t, D) { show(remy); cut(t, D,
      k => { SUN([0, 3, 0], 1, 0, t); place(remy, 3.6, 6, Math.PI + .3); remy.face('shock'); crawl(-1.5, 0, 0, .5, t); beamTo([-1.5, 1, 0], lerp(.3, 1.5, ease(k * 3))); cam([1.5, 3.4, 16], [0, 8, -4]); },
      k => { SUN([0, 3, 0], 1, 0, t); place(remy, 50, 90, 0); crawl(0, 0, 0, .2, t * 2, Math.max(.01, 1 - ease((k - .45) / .5))); burn(Math.min(1, k * 1.4)); beamTo([0, 1, 0], 2); burst([0, 3, 0], k, 1.8); cam([3, 3.4, 11], [0, 3.6, 0], .12, t); },
      k => { SUN([0, 30, 60], .8, 0, t); cam([0, 72, -135], [0, 128, -300]); }); },
    mom_drop(t, D) { show(remy, mom); cut(t, D,
      k => { SUN([0, 4, 0], 1, 0, t); place(remy, 0, 0, 0); remy.face('shock'); run(remy, t * 13); RA(remy).rotation.x = -1.7; cam([1.4, 4.4, 8.6], [0, 4.2, 0]); },
      k => { SUN([0, 4, 0], 1, 0, t); hold('mom', 0, 0, .15, true, t); mom.face('happy'); cam(v3([1.2, 4.4, 13], [.9, 4.6, 11.8], k), [-.6, 5.9, 0]); }); },
    mom_voice(t, D) { show(remy, mom); mom.face('blank'); cut(t, D,
      k => { SUN([0, 4, 0], 1, 0, t); hold('mom', 0, 0, .15, true, t); cam([-4, 5.4, 11.5], [-.8, 6.2, 2.5]); },
      k => { SUN([0, 4, 0], 1, 0, t); hold('mom', 0, 0, 0, true, t); const s = shades.find(q => q.role === 'mom'); s.head.jaw.rotation.x = .15 + .4 * Math.abs(Math.sin(t * 9)); s.head.rotation.set(.05, 0, .3); cam(v3([-1.1, 7.0, 9], [-1.1, 7.2, 7.8], k), [-1.1, 7.2, 3]); },
      k => { SUN([0, 4, 0], 1, 0, t); place(remy, 0, 9, Math.PI); hold('mom', 0, 0, 0, true, t); LA(mom).rotation.x = -1.5 * ease(k * 2); place(remy, 2.4, 8, Math.PI); remy.root.position.z += k; LA(remy).rotation.z = -.4; cam([3.6, 5.6, 16.5], [.2, 5.6, 0]); }); },
    closing(t, D) { show(remy); cut(t, D,
      k => { SUN([0, 20, 60], lerp(.85, .45, ease(k)), .15 + k * .2, t); cam([0, 68, -120], [0, 126, -300]); },
      k => { SUN([0, 0, 20], lerp(.45, .25, k), .35 + k * .25, t); place(remy, 0, 0, Math.PI); LA(remy).rotation.x = -2.6; RA(remy).rotation.x = -2.6; cam([1.6, 2, 10], [0, 10, -10]); }); },
    last(t, D) { show(remy, mom, C.a, C.b, C.c, C.d); cut(t, D,
      k => { const du = .55 + k * .1; SUN([0, 4, 0], .25, du, t); place(remy, 0, 6, .1); remy.face('cry'); hold('a', -5.2, -2, .1, true, t); hold('mom', 5.6, -2, -.1, true, t); hold('b', 0, -8, 0, true, t); cam(v3([0, 5, 15], [0, 5, 14], k), [0, 5.3, 0]); },
      k => { SUN([0, 0, 20], .22 - k * .1, .7, t); place(remy, 0, 0, Math.PI); LA(remy).rotation.x = RA(remy).rotation.x = -2.8; hold('mom', -6.5, -3, .9, true, t); hold('c', 6.5, -4, -.9, true, t); cam([.8, 2.4, 14], [0, 11, -12]); },
      k => { const o = k < .55 ? .1 : lerp(.1, 1, ease((k - .55) / .35)); SUN([0, 40, 100], o, k < .55 ? .75 : lerp(.75, 0, ease((k - .55) / .35)), t); cam(v3([0, 60, -90], [0, 66, -112], k), [0, 118, -300]); }); },
  };
  function fly(p, rot) { freeU.visible = true; freeU.rotation.set(...rot); const o = new THREE.Vector3(0, 7.5, 0).applyEuler(freeU.rotation); freeU.position.set(p[0] - o.x, p[1] - o.y, p[2] - o.z); }   // p = canopy centre
  function fallen(x, z) { freeU.visible = true; freeU.rotation.set(-1.75, 0, 0, 'XYZ'); freeU.position.set(x, 4.2, z + 5.6); }
  function burn(k) { shadeMat.emissive.set(0xff3a00); shadeMat.emissiveIntensity = .4 + k * .9; shadeMat.color.copy(col(0x35194f, 0xd8480c, k)); }
  function burst(p, k, r) { sparks.visible = true; sparks.position.set(...p); sparks.children.forEach((s, i) => { const a = hash(i) * 6.283, b = (hash(i + 3) - .3) * 2, q = r * 4 * k * (.4 + hash(i + 8)); s.position.set(Math.cos(a) * q, b * q * .8 + k * 2, Math.sin(a) * q); s.rotation.set(k * 9 + i, i, k * 5); s.scale.setScalar(Math.max(.01, 1.5 * (1 - k * .8))); }); }
  function beamTo(p, r = 1) { beam.visible = true; beam.position.set(...p); beam.lookAt(...EYE); const d = Math.hypot(EYE[0] - p[0], EYE[1] - p[1], EYE[2] - p[2]) - R; beam.scale.set(r, r, d); }
}
