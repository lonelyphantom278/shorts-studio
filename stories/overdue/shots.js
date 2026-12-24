// Story: in this world, if you return a library book late, the Overdue (a tall creature built from old books) comes to collect it.
// Nora keeps a big blue book past its due date; at three o'clock the Overdue climbs in through her window...
// twist: it doesn't want the book: there is a library barcode on Nora's wrist. Mom checked HER out twelve years ago and never returned her.
// Sets: a bright library at x≈2000 (new), the engine bedroom in daylight (back wall rebuilt with a real window hole + garden outside), the street.
export const cast = { nora: 'nora', mom: 'mom', lib: 'teacher' };
const LX = 2000;                                  // library origin
let library, mon, eyeM, eyeLight, bookC, bookO, stampP, shelfBooks, fallBooks, garden, backWall, barcode, sunBeams, clockHands, returned;
let bookHand;                                     // closed blue book that hangs from Nora's right hand

export async function setup(E) {
  const { THREE, scene, std, basic, box, tex, hash, canvasTex, room, C } = E;
  const V = a => new THREE.Vector3(...a);
  const Y = new THREE.Vector3(0, 1, 0);
  const ball = (g, p, r, mat, s = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat); m.position.set(...p); m.scale.set(...s); m.castShadow = true; g.add(m); return m; };
  const coneAt = (g, base, tip, r, mat, seg = 6) => { const A = V(base), B = V(tip), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.ConeGeometry(r, d.length(), seg), mat);
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.castShadow = true; g.add(m); return m; };
  const leather = [0x7a2a22, 0x2f4a6a, 0x3f5a2e, 0x6a4a28, 0x4a2a4a, 0x8a5a2a, 0x2a3a3a, 0x5a1e1e];
  const leatherM = leather.map(c => std(c, { roughness: .75 }));
  const pageM = std(0xf1e6c8, { roughness: .9 }), goldM = std(0xd8b04a, { metalness: .6, roughness: .35 });

  // ================= LIBRARY =================
  library = new THREE.Group(); scene.add(library);
  const plank = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { const c = 150 + hash(i) * 40; g.fillStyle = `rgb(${c},${c * .66 | 0},${c * .4 | 0})`; g.fillRect(0, i * 32, w, 32);
    g.fillStyle = 'rgba(60,30,10,.5)'; g.fillRect(0, i * 32, w, 2); g.fillRect((hash(i + 9) * w) | 0, i * 32, 2, 32); } });
  plank.wrapS = plank.wrapT = THREE.RepeatWrapping; plank.repeat.set(8, 8);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(92, 84), new THREE.MeshStandardMaterial({ map: plank, roughness: .7 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(LX, 0, -4); floor.receiveShadow = true; library.add(floor);
  const wallM = std(0xe9dcc0, { roughness: .9 }), trimM = std(0x6b4326, { roughness: .7 });
  // back wall with four tall windows (hole-built so the sun comes through)
  const BZ = -36, WH = 26;
  const wins = [-30, -12, 12, 30];
  let x0 = -46;
  for (const wx of wins) { box(wx - 3.5 - x0, WH, 1, wallM, LX + (x0 + wx - 3.5) / 2, WH / 2, BZ, library); box(7, 4, 1, wallM, LX + wx, 2, BZ, library); box(7, WH - 20, 1, wallM, LX + wx, 20 + (WH - 20) / 2, BZ, library);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(7, 16), basic(0xfff3d6, { toneMapped: false })); gl.position.set(LX + wx, 12, BZ - .8); library.add(gl);
    box(7.6, .5, 1.4, trimM, LX + wx, 4, BZ + .2, library); box(7.6, .5, 1.4, trimM, LX + wx, 20, BZ + .2, library); box(.35, 16, .4, trimM, LX + wx, 12, BZ - .3, library); box(7, .3, .4, trimM, LX + wx, 13, BZ - .3, library);
    x0 = wx + 3.5; }
  box(46 - x0, WH, 1, wallM, LX + (x0 + 46) / 2, WH / 2, BZ, library);
  for (const s of [-1, 1]) box(1, WH, 84, wallM, LX + s * 46, WH / 2, -4, library);
  box(92, 1.4, 84, std(0xd8c8a8), LX, WH + .7, -4, library);                 // ceiling
  for (let i = 0; i < 4; i++) box(92, .8, 1.2, trimM, LX, WH - .2, -30 + i * 14, library, false);   // beams
  // sun shafts (soft additive slabs) from the windows to the floor
  sunBeams = new THREE.Group(); library.add(sunBeams);
  const beamM = new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: .08, depthWrite: false, blending: THREE.AdditiveBlending });
  for (const wx of wins) { const b = new THREE.Mesh(new THREE.BoxGeometry(6.5, 26, 14), beamM); b.position.set(LX + wx + 2, 9, BZ + 10); b.rotation.x = .6; sunBeams.add(b); }
  // runner rug in the centre aisle
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(5, 46), std(0x9a2a2a, { roughness: .95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(LX, .03, -10); rug.receiveShadow = true; library.add(rug);
  // bookshelves (instanced books)
  const spineT = canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 14, w, 8); g.fillRect(0, h - 24, w, 8);
    g.fillStyle = 'rgba(255,230,150,.8)'; g.fillRect(8, 40, w - 16, 26); });
  const bookG = new THREE.BoxGeometry(1, 1, 1);
  const shelfBookList = [];
  const shelfUnit = (cx, z0, z1, H = 11, levels = 5, parent = library, list = shelfBookList) => {
    const L = z1 - z0, cz = (z0 + z1) / 2; const wood = std(0x7a4a2a, { roughness: .75 });
    box(2.6, H, .4, wood, cx, H / 2, z0, parent); box(2.6, H, .4, wood, cx, H / 2, z1, parent); box(.3, H, L, wood, cx, H / 2, cz, parent);
    box(2.9, .5, L + .6, trimM, cx, H + .25, cz, parent);
    for (let l = 0; l < levels; l++) { const y = .4 + l * (H - .6) / levels; box(2.6, .25, L, wood, cx, y, cz, parent, false);
      for (const s of [-1, 1]) { let z = z0 + .35; let k = 0;
        while (z < z1 - .6) { const w = .3 + hash(cx * 3 + l * 17 + z * 5.1 + s) * .35, h = 1.15 + hash(cx + l * 7 + z * 2.3 + s) * .6;
          if (hash(z * 9 + l + cx + s) > .93) { z += .7; continue; }
          list.push({ x: cx + s * .75, y: y + .13 + h / 2, z: z + w / 2, w, h, d: 1.1, c: leather[(hash(z * 3.3 + l * 11 + cx + s) * leather.length) | 0], tilt: hash(z + l) > .9 ? .18 : 0 }); z += w + .03; k++; } } }
  };
  for (const cx of [-27, -18, -9, 9, 18, 27]) shelfUnit(LX + cx, -30, -8);
  // wall shelves along the side walls
  for (const s of [-1, 1]) for (const z0 of [-32, -14, 2]) shelfUnit(LX + s * 44.4, z0, z0 + 14, 14, 6);
  const buildBooks = (list, parent) => { const m = new THREE.InstancedMesh(bookG, new THREE.MeshStandardMaterial({ map: spineT, roughness: .7 }), list.length);
    const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    list.forEach((b, i) => { e.set(b.tilt, 0, 0); q.setFromEuler(e); mx.compose(V([b.x, b.y, b.z]), q, V([b.d, b.h, b.w])); m.setMatrixAt(i, mx); col.set(b.c); m.setColorAt(i, col); });
    m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  buildBooks(shelfBookList, library);
  // the gap on the top shelf where the blue book was (pick shot): unit at LX-9, side +1 (aisle side), top level
  // checkout desk
  const desk = new THREE.Group(); desk.position.set(LX + 10, 0, 4); library.add(desk);
  box(10, 3.4, 2.6, std(0x6b3f22, { roughness: .6 }), 0, 1.7, 0, desk); box(10.6, .3, 3.2, std(0x4a2a16, { roughness: .4 }), 0, 3.55, 0, desk);
  for (let i = -2; i <= 2; i++) box(1.6, 2.2, .1, std(0x5a3418), i * 2, 1.7, 1.33, desk);
  box(1.6, .4, 1.2, std(0x2a2a2a), 3, 3.9, -.3, desk);                                    // card box
  for (let i = 0; i < 4; i++) box(1.2, .3, 1.6, leatherM[i], -3.5, 3.85 + i * .3, -.4, desk);  // returned pile
  const bell = ball(desk, [1.2, 3.9, .6], .35, goldM, [1, .7, 1]);
  // reading tables + green lamps
  for (const [tx, tz] of [[-16, 6], [-16, 16]]) { const tb = new THREE.Group(); tb.position.set(LX + tx, 0, tz); library.add(tb);
    box(9, .4, 4, std(0x7a4a2a, { roughness: .5 }), 0, 3, 0, tb); for (const [a, b] of [[-4, -1.6], [4, -1.6], [-4, 1.6], [4, 1.6]]) box(.4, 3, .4, std(0x5a3418), a, 1.5, b, tb);
    box(.25, 1.2, .25, goldM, 0, 3.8, 0, tb); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.4, 1.0, .7, 16, 1, true), std(0x1f6a3a, { side: THREE.DoubleSide })); sh.position.set(0, 4.5, 0); tb.add(sh);
    for (const s of [-1, 1]) { box(2, 2, 2, std(0x5a3418), s * 2.5, 2, s * 3.2, tb); box(2, 2.6, .3, std(0x5a3418), s * 2.5, 3.3, s * 4.1, tb); } }
  // plants, globe
  for (const [px, pz] of [[-40, 18], [40, 18], [-6, -32], [6, -32]]) { const pg = new THREE.Group(); pg.position.set(LX + px, 0, pz); library.add(pg);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(1.1, .8, 1.8, 14), std(0xb8643a)); pot.position.y = .9; pot.castShadow = true; pg.add(pot);
    for (let i = 0; i < 6; i++) ball(pg, [Math.cos(i) * .7, 2.6 + hash(i + px) * 1.4, Math.sin(i) * .7], .9, std(0x3f8a3a)); }
  { const gg = new THREE.Group(); gg.position.set(LX - 22, 0, 14); library.add(gg); box(.3, 3, .3, std(0x4a2a16), 0, 1.5, 0, gg);
    ball(gg, [0, 4, 0], 1.1, std(0x3a7ab8, { roughness: .4 })); const r = new THREE.Mesh(new THREE.TorusGeometry(1.3, .07, 6, 30), goldM); r.position.y = 4; r.rotation.y = .5; gg.add(r); }
  // "RETURNED" display shelf where Nora ends up (low, wide)
  returned = new THREE.Group(); returned.position.set(LX - 5, 0, 10); library.add(returned);
  { const wood = std(0x7a4a2a, { roughness: .7 }); box(8, 3.2, 2.6, wood, 0, 1.6, 0, returned); box(8.4, .3, 3, trimM, 0, 3.35, 0, returned);
    const lab = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#f5ecd0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b4326'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#7a1e1e'; g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RETURNED', w / 2, h / 2 + 3); });
    const lp = new THREE.Mesh(new THREE.PlaneGeometry(4.4, .85), new THREE.MeshStandardMaterial({ map: lab })); lp.position.set(0, 2.2, 1.32); returned.add(lp);
    for (let i = 0; i < 5; i++) { const b = box(.5, 1.5, 1.2, leatherM[i + 1], -3.4 + i * .55, 4.25, 0, returned); b.rotation.z = i === 4 ? -.3 : 0; } }

  // ================= BEDROOM in daylight: rebuild back wall with a real window hole + garden outside =================
  backWall = room.children.find(m => m.geometry && m.geometry.parameters && m.geometry.parameters.width === 30 && m.geometry.parameters.height === 14 && Math.abs(m.position.z + 13) < .01);
  const bw = new THREE.Group(); room.add(bw); room.userData.newWall = bw;
  const wallR = backWall.material;
  box(7, 14, .5, wallR, -11.5, 7, -13, bw); box(17, 14, .5, wallR, 6.5, 7, -13, bw); box(6, 5.8, .5, wallR, -5, 2.9, -13, bw); box(6, 3.8, .5, wallR, -5, 12.1, -13, bw);
  box(.4, 4.6, .6, std(0xffffff), -8.1, 8, -12.9, bw); box(.4, 4.6, .6, std(0xffffff), -1.9, 8, -12.9, bw);
  // calendar + clock on the back wall
  const calT = canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0392b'; g.fillRect(0, 0, w, 60);
    g.fillStyle = '#fff'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText('DECEMBER', w / 2, 44); g.fillStyle = '#333'; g.font = '22px sans-serif';
    for (let i = 0; i < 31; i++) { const cx = 22 + (i % 7) * 35, cy = 96 + Math.floor(i / 7) * 46; g.fillText(String(i + 1), cx + 8, cy + 8); if (i < 23) { g.strokeStyle = '#555'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 4, cy - 8); g.lineTo(cx + 20, cy + 14); g.stroke(); }
      if (i === 23) { g.strokeStyle = '#d0102a'; g.lineWidth = 6; g.beginPath(); g.arc(cx + 8, cy, 20, 0, 7); g.stroke(); } } });
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4), new THREE.MeshStandardMaterial({ map: calT })); cal.position.set(-11.5, 8, -12.7); room.add(cal);
  const clk = new THREE.Group(); clk.position.set(7.3, 11.3, -12.7); room.add(clk);
  { const face = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), basic(0xfaf6ea)); clk.add(face); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.6, .18, 8, 32), std(0x2a2a2a)); clk.add(rim);
    for (let i = 0; i < 12; i++) { const m = box(.1, .3, .05, basic(0x222222), Math.sin(i / 12 * 6.283) * 1.3, Math.cos(i / 12 * 6.283) * 1.3, .02, clk, false); m.rotation.z = -i / 12 * 6.283; }
    clockHands = [[.85, .14], [1.25, .09]].map(([L, w]) => { const p = new THREE.Group(); p.position.z = .05; clk.add(p); box(w, L, .05, basic(0x111111), 0, L / 2 - .1, 0, p, false); return p; }); }
  // bookshelf on the left wall with books that topple (three o'clock)
  const bs = new THREE.Group(); bs.position.set(-14, 0, 0); room.add(bs); room.userData.bs = bs;
  { const wood = std(0x8a5a32); box(1.6, 7.4, .3, wood, .5, 3.7, -4.3, bs); box(1.6, 7.4, .3, wood, .5, 3.7, 4.3, bs); box(.2, 7.4, 8.6, wood, -.2, 3.7, 0, bs); box(1.8, .3, 8.9, wood, .5, 7.5, 0, bs);
    fallBooks = [];
    for (let l = 0; l < 3; l++) { const y = .3 + l * 2.4; box(1.6, .2, 8.6, wood, .5, y, 0, bs, false);
      for (let i = 0; i < 13; i++) { const h = 1.4 + hash(i + l * 13) * .6, w = .45 + hash(i * 3 + l) * .15; const pv = new THREE.Group(); pv.position.set(.6, y + .1, -3.8 + i * .6); bs.add(pv);
        box(1.1, h, w, leatherM[(i + l * 3) % leatherM.length], 0, h / 2, 0, pv); pv.userData = { d: hash(i * 7 + l), h }; fallBooks.push(pv); } } }
  // garden outside the window
  garden = new THREE.Group(); scene.add(garden);
  { const g0 = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), new THREE.MeshStandardMaterial({ map: tex('/assets/tex/grass_col.jpg', 30), color: 0xa8d880 }));
    g0.rotation.x = -Math.PI / 2; g0.position.set(0, -.05, 386.6 - 60); g0.receiveShadow = true; garden.add(g0);
    for (let i = 0; i < 9; i++) { const x = -60 + i * 15 + hash(i) * 6, z = 340 - hash(i + 2) * 25; const tg = new THREE.Group(); tg.position.set(x, 0, z); garden.add(tg);
      box(1.4, 7, 1.4, std(0x6b4a2b), 0, 3.5, 0, tg); ball(tg, [0, 10, 0], 5 + hash(i) * 2, std(0x4f9a3a)); }
    for (let x = -40; x <= 40; x += 3) box(.5, 3, .3, std(0xf4f0e6), x, 1.5, 365, garden); box(82, .3, .2, std(0xf4f0e6), 0, 2.4, 365.1, garden); }

  // ================= props =================
  const coverT = canvasTex(128, 160, (g, w, h) => { g.fillStyle = '#2257b8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c25a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#e8c25a'; g.beginPath(); g.arc(w / 2, h / 2, 20, 0, 7); g.fill(); });
  const coverM = new THREE.MeshStandardMaterial({ map: coverT, roughness: .6 }), blueM = std(0x2257b8, { roughness: .6 });
  // closed book: thin axis = x, height y, width z  (hangs below the hand, top edge at y=0)
  bookC = new THREE.Group(); scene.add(bookC);
  { box(.45, 1.9, 1.5, blueM, 0, -.95, 0, bookC); const pg = box(.36, 1.8, 1.4, pageM, 0, -.95, .07, bookC); const c1 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), coverM);
    c1.position.set(.23, -.95, 0); c1.rotation.y = Math.PI / 2; bookC.add(c1); const c2 = c1.clone(); c2.position.x = -.23; c2.rotation.y = -Math.PI / 2; bookC.add(c2); }
  bookHand = bookC;
  // open book (reading): lies in local xz, spine along z... we use: width x (2.6), height y, opened facing +z
  bookO = new THREE.Group(); scene.add(bookO);
  { const pageT = canvasTex(128, 160, (g, w, h) => { g.fillStyle = '#f6eed6'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(60,50,40,.5)'; for (let y = 16; y < h - 50; y += 9) g.fillRect(10, y, w - 20 - (y % 27 ? 0 : 30), 3);
      g.fillStyle = '#7a9ab8'; g.fillRect(30, h - 48, 60, 38); });
    const pm = new THREE.MeshStandardMaterial({ map: pageT, roughness: .9 });
    for (const s of [-1, 1]) { const half = new THREE.Group(); half.rotation.y = s * .25; bookO.add(half);
      box(1.35, 1.8, .08, blueM, s * .68, 0, -.06, half, false); box(1.25, 1.7, .14, pageM, s * .64, 0, .04, half, false);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.65), pm); p.position.set(s * .64, 0, .115); half.add(p); } }
  // stamp (librarian)
  stampP = new THREE.Group(); scene.add(stampP);
  { box(.7, .25, .5, std(0x222222), 0, 0, 0, stampP); const hnd = new THREE.Mesh(new THREE.CylinderGeometry(.13, .16, .6, 10), std(0x8a5a32)); hnd.position.y = .4; stampP.add(hnd); ball(stampP, [0, .8, 0], .25, std(0x8a5a32)); }
  // barcode sticker on Nora's right forearm (back side, shows when the arm is turned over)
  const bcT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#000';
    let x = 14; let i = 0; while (x < w - 18) { const bw2 = 2 + ((hash(i * 3.7) * 4) | 0) * 2; if (i % 2 === 0) g.fillRect(x, 10, bw2, h - 40); x += bw2; i++; }
    g.font = 'bold 22px monospace'; g.textAlign = 'center'; g.fillText('3 1 0 4 2 9 7 7', w / 2, h - 8); });
  barcode = new THREE.Mesh(new THREE.PlaneGeometry(.92, .5), new THREE.MeshStandardMaterial({ map: bcT, roughness: .8, color: 0xc8c8c8 }));
  // Right Arm joint local: arm spans x -1..0, y -1.5..0.5, z -.5..+.5; back face z = -.5
  barcode.position.set(-.5, -1.05, -.515); barcode.rotation.y = Math.PI; C.nora.J['Right Arm'].add(barcode);

  // ================= THE OVERDUE =================
  // tall hunched creature built from stacked old books, page-fan ruff, open-book head with rows of paper teeth, glowing amber eyes,
  // letter-opener claws, bookmark ribbons, dripping ink.
  const inkM = std(0x0a0810, { roughness: .15, metalness: .3 }), clawM = std(0xc8ccd4, { metalness: .85, roughness: .25 });
  const toothM = std(0xf6efd8, { roughness: .5 }), mouthIn = std(0x3a0a10, { roughness: .9 }), ribbonM = std(0xb0182a, { roughness: .6 });
  eyeM = new THREE.MeshBasicMaterial({ color: 0xffb040, toneMapped: false });
  const bookAt = (g, A, B, w, d, n, seed) => { // stack of n books along A->B
    const a = V(A), b = V(B), dir = b.clone().sub(a), L = dir.length(); dir.normalize();
    const q0 = new THREE.Quaternion().setFromUnitVectors(Y, dir);
    for (let i = 0; i < n; i++) { const th = L / n; const c = a.clone().addScaledVector(dir, th * (i + .5));
      const grp = new THREE.Group(); grp.position.copy(c); grp.quaternion.copy(q0); grp.rotateY((hash(seed + i) - .5) * .9); g.add(grp);
      const ww = w * (.85 + hash(seed + i * 3) * .3), dd = d * (.85 + hash(seed + i * 5) * .3);
      const cv = new THREE.Mesh(new THREE.BoxGeometry(ww, th * .96, dd), leatherM[((hash(seed * 7 + i) * leatherM.length) | 0)]); cv.castShadow = true; grp.add(cv);
      const pg = new THREE.Mesh(new THREE.BoxGeometry(ww * .92, th * .8, dd * .9), pageM); pg.position.x = ww * .06; grp.add(pg);
      if (i % 2 === 0) { const band = new THREE.Mesh(new THREE.BoxGeometry(ww * .1, th * .98, dd * 1.01), goldM); band.position.x = -ww * .38; grp.add(band); } } };
  const pageFan = (g, at, n, R, spread, tiltOut, y0) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * spread; const p = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.9, .04), pageM);
    p.position.set(at[0] + Math.sin(a) * R, at[1] + y0, at[2] + Math.cos(a) * R); p.rotation.set(-tiltOut, a, 0); p.castShadow = true; g.add(p); } };
  mon = new THREE.Group(); scene.add(mon);
  // legs: hip at y=6.4, knee bends forward, long foot with claws
  mon.legs = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 1.3, 6.4, 0); mon.add(p);
    bookAt(p, [0, 0, 0], [0, -3.2, .9], 1.3, 1.0, 4, 10 + s * 5); bookAt(p, [0, -3.2, .9], [0, -6.0, -.4], 1.1, .9, 4, 20 + s * 5);
    ball(p, [0, -3.2, .9], .55, leatherM[1]);
    box(1.4, .5, 2.4, leatherM[5], 0, -6.15, .5, p); for (const t of [-.45, 0, .45]) coneAt(p, [t, -6.2, 1.6], [t * 1.3, -6.35, 2.6], .16, clawM, 5); return p; });
  const up = new THREE.Group(); up.position.set(0, 6.4, 0); mon.add(up); mon.up = up;
  // pelvis + spine of books + chest
  bookAt(up, [0, -.4, 0], [0, 1.4, 0], 3.2, 1.8, 2, 40);
  bookAt(up, [0, 1.4, 0], [0, 3.4, .25], 2.9, 2.0, 3, 50);
  bookAt(up, [0, 3.4, .25], [0, 5.2, .1], 4.0, 2.4, 3, 60);
  // ink drips down the chest
  for (let i = 0; i < 6; i++) ball(up, [(hash(i + 3) - .5) * 3, 3.6 - hash(i) * 2.4, 1.25 + hash(i + 1) * .2], .12 + hash(i + 2) * .08, inkM, [1, 2.6, 1]);
  // library card pocket with DUE stamp on the chest
  { const dueT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#efe0b8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a01818'; g.lineWidth = 6; g.strokeRect(14, 30, w - 28, 60);
      g.fillStyle = '#a01818'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText('DUE', w / 2, 76); });
    const card = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshStandardMaterial({ map: dueT })); card.position.set(-.9, 4.3, 1.42); card.rotation.x = -.05; up.add(card); }
  // page ruff around the neck
  pageFan(up, [0, 5.0, 0], 13, 1.6, 3.6, .7, .6);
  // arms: very long, book segments, letter-opener claws
  mon.arms = [-1, 1].map(s => { const sh = new THREE.Group(); sh.position.set(s * 2.4, 4.9, .1); up.add(sh); ball(sh, [0, 0, 0], .85, leatherM[2]);
    bookAt(sh, [0, 0, 0], [0, -3.8, 0], 1.0, .9, 4, 70 + s * 3); const el = new THREE.Group(); el.position.set(0, -3.8, 0); sh.add(el); ball(el, [0, 0, 0], .5, leatherM[0]);
    bookAt(el, [0, 0, 0], [0, -3.6, 0], .9, .8, 4, 80 + s * 3); const wr = new THREE.Group(); wr.position.set(0, -3.6, 0); el.add(wr);
    box(1.0, .7, .9, leatherM[3], 0, -.3, 0, wr);
    const fingers = []; for (let f = 0; f < 4; f++) { const fx = (f - 1.5) * .26; const fg = new THREE.Group(); fg.position.set(fx, -.6, .1); wr.add(fg);
      coneAt(fg, [0, 0, 0], [fx * .5, -1.9, .3], .1, clawM, 4); fingers.push(fg); }
    const th = new THREE.Group(); th.position.set(-s * .5, -.5, .35); wr.add(th); coneAt(th, [0, 0, 0], [-s * .4, -1.2, .7], .09, clawM, 4); fingers.push(th);
    // ribbon bookmarks dangling from the elbow
    for (let r = 0; r < 2; r++) { const rb = box(.18, 1.8, .03, ribbonM, (r - .5) * .4, -1.1, .48, el, false); rb.rotation.z = (r - .5) * .3; }
    sh.el = el; sh.wr = wr; sh.fingers = fingers; sh.side = s; return sh; });
  // head: an open book, spine at the back; upper cover hinged, lower jaw cover hinged
  const head = new THREE.Group(); head.position.set(0, 6.0, .6); up.add(head); mon.head = head;
  bookAt(head, [0, -1.4, -.3], [0, -.3, -.2], 1.4, 1.2, 2, 90);       // neck
  const upper = new THREE.Group(); upper.position.set(0, 0, -1.0); head.add(upper);
  box(3.6, .32, 3.2, leatherM[0], 0, .55, 1.5, upper); box(3.3, .5, 3.0, pageM, 0, .2, 1.45, upper); box(.35, .9, 3.3, goldM, 0, .35, -.1, upper).scale.set(10, 1, .12);
  const lower = new THREE.Group(); lower.position.set(0, -.2, -1.0); head.add(lower); mon.jaw = lower;
  box(3.4, .32, 3.0, leatherM[0], 0, -.55, 1.4, lower); box(3.1, .45, 2.8, pageM, 0, -.2, 1.35, lower);
  { const inside = new THREE.Mesh(new THREE.BoxGeometry(2.9, .9, 2.4), mouthIn); inside.position.set(0, .05, 1.05); head.add(inside); }
  // paper teeth: rows along the front and sides of both jaws
  const teeth = (par, y, dirY, zFront, half, n, L) => { for (let i = 0; i < n; i++) { const u = i / (n - 1); let x, z;
      if (u < .25) { x = -half; z = zFront - 2.6 + u / .25 * 2.6; } else if (u > .75) { x = half; z = zFront - (u - .75) / .25 * 2.6; } else { x = -half + (u - .25) / .5 * half * 2; z = zFront; }
      const l = L * (.7 + .6 * hash(i * 3.1 + n)); const m = new THREE.Mesh(new THREE.ConeGeometry(.12, l, 4), toothM); m.position.set(x, y + dirY * l / 2, z); if (dirY < 0) m.rotation.x = Math.PI; m.castShadow = true; par.add(m); } };
  teeth(upper, -.05, -1, 2.85, 1.5, 26, .75); teeth(lower, .03, 1, 2.65, 1.4, 24, .6);
  // eyes on the upper cover (two big + two small) + a crown of bookmark ribbons
  for (const [ex, ez, r] of [[-.95, 2.55, .36], [.95, 2.55, .36], [-.35, 2.65, .22], [.35, 2.65, .22]]) {
    const sock = new THREE.Mesh(new THREE.SphereGeometry(r * 1.35, 16, 10), inkM); sock.position.set(ex, .78, ez); sock.scale.set(1, .55, .8); upper.add(sock);
    const e = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), eyeM); e.position.set(ex, .86, ez + .12); e.scale.set(1, .75, 1); upper.add(e);
    const pu = new THREE.Mesh(new THREE.BoxGeometry(r * .22, r * 1.1, .06), basic(0x1a0800)); pu.position.set(ex, .9, ez + .12 + r * .97); upper.add(pu); }
  for (let r = 0; r < 5; r++) { const rb = box(.2, 2.4, .03, ribbonM, -1.2 + r * .6, .3, -.2, upper, false); rb.rotation.x = .25; rb.position.y = -.5; }
  pageFan(upper, [0, .9, .2], 7, .6, 2.4, -.5, .6);   // torn pages sticking up like hair
  eyeLight = new THREE.PointLight(0xffa040, 0, 14, 1.6); scene.add(eyeLight);
}

export function shots(E) {
  const { THREE, sky, DAY, setSun, scene, renderer, bloom, street, room, hall, fdoor, outside, curtains, interiorLight, pts, hemi, sun, skyMat, stars, moon,
    show, place, walk, run, idle, sit, bedPose, HD, RA, LA, LL, RL, cam, v3, ease, lerp, clamp01, C } = E;
  const { nora, mom, lib } = C;
  const PI = Math.PI;
  const props = () => [bookC, bookO, stampP, eyeLight].forEach(p => { if (p.isLight) p.intensity = 0; else { p.visible = false; if (p.parent !== scene) scene.add(p); } });
  function base() { props(); mon.visible = false; garden.visible = false; library.visible = false; room.visible = false; street.visible = false; hall.visible = fdoor.visible = outside.visible = false;
    stars.visible = moon.visible = false; backWall.visible = true; room.userData.newWall.visible = false; room.userData.winGlow.visible = true; barcode.visible = false;
    fallBooks.forEach(b => b.rotation.set(0, 0, 0)); room.userData.bedL.visible = true; curtains.forEach(c => c.visible = true); }
  // bright library: sun streams through the back windows
  function LIB(span = 40, at = [LX, 0, -6]) { DAY(); base(); library.visible = true; sky.position.set(LX, 0, 0);
    setSun(0xffe8c0, 2.4, at, [-20, 55, -60], span); hemi.color.set(0xfff0dc); hemi.groundColor.set(0x8a6a4a); hemi.intensity = 1.25; scene.fog = null; bloom.strength = .35; renderer.toneMappingExposure = 1.1;
    pts[0].color.set(0xffe0b0); pts[0].intensity = 160; pts[0].distance = 60; pts[0].position.set(LX + 6, 18, 10);
    pts[1].color.set(0xfff0d8); pts[1].intensity = 120; pts[1].distance = 60; pts[1].position.set(LX - 12, 18, 0); }
  // Nora's bedroom on a sunny afternoon, real window hole with the garden behind
  function ROOM(clock = 2.75) { DAY(); base(); sky.position.set(0, 0, 400); room.visible = true; garden.visible = true; interiorLight(true); street.visible = false;
    backWall.visible = false; room.userData.newWall.visible = true; room.userData.winGlow.visible = false; room.userData.bedL.visible = false;
    curtains.forEach(c => c.visible = false);
    scene.fog = null; hemi.intensity = 1.05; bloom.strength = .3; renderer.toneMappingExposure = 1.1;
    setSun(0xfff0d0, 2.6, [-3, 0, 394], [-10, 34, -40], 30);
    pts[0].color.set(0xfff2e0); pts[0].intensity = 120; pts[0].distance = 45; pts[0].position.set(2, 12.5, 404);
    pts[1].color.set(0xffe4c0); pts[1].intensity = 50; pts[1].distance = 30; pts[1].position.set(-8, 9, 392);
    const hr = clock % 12, mn = (clock * 60) % 60; clockHands[0].rotation.z = -hr / 12 * 2 * PI; clockHands[1].rotation.z = -mn / 60 * 2 * PI; }
  // hold the closed book hanging from the right hand
  function holdC(c) { bookC.visible = true; RA(c).add(bookC); bookC.position.set(-.5, -1.45, 0); bookC.rotation.set(0, 0, 0); }
  // open book held in front with both hands (reading)
  function holdO(c, tilt = -.5) { bookO.visible = true; c.J.Torso.add(bookO); bookO.position.set(0, -.35, 1.75); bookO.rotation.set(tilt, PI, 0);
    LA(c).rotation.x = RA(c).rotation.x = -1.05; LA(c).rotation.z = -.32; RA(c).rotation.z = .32; }
  const sitBed = (c, k = 1) => { bedPose(c, k); };
  // ---- Overdue pose ----
  function O(x, z, yaw, { y = 0, s = 1, hunch = .25, look = 0, turn = 0, tilt = 0, jaw = .1, step = null, aL = [-.1, 0, .12, -.25], aR = [-.1, 0, -.12, -.25], eye = 1, curl = 0 } = {}) {
    mon.visible = true; mon.position.set(x, y, z); mon.rotation.set(0, yaw, 0); mon.scale.setScalar(s);
    eyeM.color.setRGB(2.2 * eye, 1.2 * eye, .25 * eye);
    mon.up.rotation.set(hunch, 0, 0); mon.head.rotation.set(look - hunch * .7, turn, tilt); mon.jaw.rotation.x = jaw;
    mon.arms.forEach(a => { const p = a.side < 0 ? aL : aR; a.rotation.set(p[0], 0, p[2]); a.el.rotation.set(p[3], 0, 0); a.wr.rotation.set(p[1], 0, 0);
      a.fingers.forEach(f => f.rotation.x = curl); });
    mon.legs.forEach((l, i) => { l.rotation.set(0, 0, 0); if (step !== null) l.rotation.x = Math.sin(step + i * PI) * .35; });
    mon.updateMatrixWorld(true);
  }
  const HW = (x, y, z) => { mon.updateMatrixWorld(true); const v = new THREE.Vector3(x, y, z); mon.head.localToWorld(v); return [v.x, v.y, v.z]; };
  const eyesGlow = (I = 25) => { eyeLight.position.set(...HW(0, 1.6, 3.5)); eyeLight.intensity = I; };
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const cut = (t, D, ...fs) => { const n = fs.length, i = Math.min(n - 1, Math.floor(t / D * n)); fs[i]((t / D * n) - i); };
  const glide = (t, D, a, b, target, fov = 50) => { E.camera.fov = fov; E.camera.updateProjectionMatrix(); cam(v3(a, b, ease(t / D)), target); };

  return {
    // frame 0: library in bright sun, the Overdue standing in the centre aisle, Nora walking toward camera with the blue book
    hook(t, D) { LIB(); show(nora, lib); const k = t / D;
      O(LX + .5, -17, 0, { hunch: .3, look: .15, eye: 1.1, jaw: .25 + .08 * Math.sin(t * 3), aL: [-.15, 0, .1, -.3], aR: [-.35, 0, -.1, -.5] }); eyesGlow(20);
      place(nora, LX + 4.3, lerp(6.6, 9, k), PI * .08); walk(nora, t * 5, .5); holdC(nora); nora.face('happy');
      place(lib, LX + 10, 1.8, -.2); idle(lib, t); lib.face('smug');
      glide(t, D, [LX + 5, 8, 25], [LX + 4.6, 7.8, 22], [LX + 1, 7.5, -10]); },
    rule(t, D) { LIB(30, [LX + 10, 0, 4]); show(nora, lib); place(lib, LX + 10, 1.6, 0); idle(lib, t); lib.face(t / D > .5 ? 'talk' : 'neutral');
      place(nora, LX + 13, 7.6, PI + .35); idle(nora, t); nora.face('happy'); HD(nora).rotation.x = .25;
      bookO.visible = true; bookO.position.set(LX + 10, 3.78, 4.3); bookO.rotation.set(-PI / 2, 0, 0);
      const st = Math.max(0, Math.sin(Math.min(1, t / (D * .5)) * PI * 2)); stampP.visible = true; stampP.position.set(LX + 10.6, 4.0 + st * 1.1, 4.4);
      RA(lib).rotation.x = -.9 + st * -.35; RA(lib).rotation.z = .15;
      glide(t, D, [LX + 5.5, 7.5, 14], [LX + 6, 7.2, 12.5], [LX + 10, 4.4, 3.5], 55); },
    pick(t, D) { LIB(30, [LX - 4, 0, -16]); show(nora); const k = clamp01(t / (D * .7));
      place(nora, LX - 6.2, -16, -PI / 2); idle(nora, t); nora.face(k < .9 ? 'neutral' : 'happy'); HD(nora).rotation.x = -.35 * (1 - k);
      RA(nora).rotation.x = lerp(-2.9, -1.4, ease(k)); holdC(nora);
      glide(t, D, [LX + 2.5, 6, -7.5], [LX + 2, 6, -9.5], [LX - 7, 6.5, -17], 55); },
    reading(t, D) { ROOM(1.5); show(nora); sitBed(nora, 1); holdO(nora); nora.face('happy'); HD(nora).rotation.x = .3;
      glide(t, D, [9, 7.5, 405], [8.2, 7, 403], [4, 4.2, 393], 55); },
    duedate(t, D) { ROOM(2.4); show(nora); sitBed(nora, 1); holdO(nora); nora.face('neutral'); HD(nora).rotation.x = .3;
      glide(t, D, [-6, 8, 401], [-6.5, 8.2, 399.5], [-9.5, 7.2, 387]); },
    mom(t, D) { ROOM(2.6); show(nora, mom); sitBed(nora, 1); holdO(nora); nora.face('neutral'); HD(nora).rotation.set(.1, -.6, 0);
      place(mom, 12.6, 403.6, -PI / 2 - .25); idle(mom, t); const talk = t / D > .5; mom.face(talk ? 'shock' : 'worried'); if (talk) { RA(mom).rotation.x = -1.5; RA(mom).rotation.z = .2; }
      glide(t, D, [-13, 8, 402.5], [-12.5, 7.8, 401.5], [9, 4.5, 398.5], 70); },
    ignore(t, D) { ROOM(2.85 + .12 * t / D); show(nora); sitBed(nora, 1); holdO(nora); nora.face('smug'); HD(nora).rotation.set(.3, .2, 0);
      glide(t, D, [4.5, 7.5, 407], [4.8, 7.4, 405.5], [6, 7, 391], 55); },
    three(t, D) { ROOM(3); show(nora); const k = clamp01((t - .3) / 1.0);
      fallBooks.forEach((b, i) => { const kk = clamp01(k * 1.4 - b.userData.d * .4); b.rotation.x = (b.userData.d > .5 ? 1 : -1) * ease(kk) * (PI / 2 - .1); b.rotation.z = -ease(kk) * .15; });
      place(nora, -2, 404, -PI / 2 - .3); idle(nora, t); holdC(nora); nora.face(k > .1 ? 'shock' : 'neutral');
      glide(t, D, [6, 7, 409], [5.5, 6.8, 407.5], [-12, 4, 400], 60); },
    window(t, D) { ROOM(3); show(nora); place(nora, 1, 398.5, PI + .25); idle(nora, t); holdC(nora); nora.face('shock');
      const tap = Math.max(0, Math.sin(t * 9)) * (Math.sin(t * 1.5) > -.2 ? 1 : 0);
      O(-4.6, 380.5, 0, { hunch: .55, look: .25, eye: 1.2, jaw: .15, aR: [-1.25 - tap * .12, .2, -.3, -.6], aL: [-.1, 0, .1, -.2] }); eyesGlow(12);
      glide(t, D, [5.5, 6.6, 409], [5, 6.8, 407.5], [-4.2, 7.6, 386]); },
    keeper(t, D) { ROOM(3); show(nora); place(nora, 3, 400, -PI / 2 - .35); idle(nora, t); holdC(nora); nora.face('shock');
      const k = ease(clamp01(t / (D * .45)));
      O(-6.5, 396, PI / 2 - .25, { s: .78, hunch: .7, look: .15, eye: 1.2, jaw: lerp(.1, .75, k), aL: [-.6, 0, .25, -.9], aR: [-.8, 0, -.25, -.9] }); eyesGlow(10);
      const f = HW(0, .3, 1.6); cam(v3(HW(.4, 3.4, 8.2), HW(.3, 2.8, 6.8), ease(t / D)), f); },
    offer(t, D) { ROOM(3); show(nora); place(nora, 3, 400, -PI / 2 - .2); idle(nora, t); nora.face(t / D > .4 ? 'cry' : 'worried');
      const k = ease(clamp01(t / (D * .4))); RA(nora).rotation.x = lerp(-.2, -1.5, k); holdC(nora);
      O(-6.2, 396.5, PI / 2 - .3, { s: .78, hunch: .75, look: .1, eye: 1.1, jaw: .2, aL: [-.6, 0, .25, -.9], aR: [-.7, 0, -.25, -.9] }); eyesGlow(10);
      glide(t, D, [8, 7.5, 406], [7.5, 7.4, 405], [-5, 6.5, 396], 60); },
    wrist(t, D) { ROOM(3); show(nora); place(nora, 3, 400, -PI / 2 - .2); idle(nora, t); nora.face('shock');
      const k = ease(clamp01((t - .4) / (D * .5)));
      bookC.visible = true; bookC.position.set(1.2, .25, 400.6); bookC.rotation.set(PI / 2, 0, .4);                 // book dropped on the floor
      RA(nora).rotation.set(-1.5, -k * PI * .9, 0); barcode.visible = true;
      // claw comes in from the left, curls around the forearm
      O(-5.6, 396.8, PI / 2 - .3, { s: .78, hunch: .8, look: .1, eye: 1.1, jaw: .3, aL: [-.6, 0, .25, -.9], aR: [-1.05, 0, -.3, -.55], curl: -.5 }); eyesGlow(10);
      glide(t, D, [8.5, 6.5, 407.5], [8, 6.4, 406.5], [-1.5, 5, 398], 55); },
    barcode(t, D) { ROOM(3); show(nora); place(nora, 3, 400, -PI / 2 - .2); idle(nora, .2); nora.face('shock'); barcode.visible = true;
      RA(nora).rotation.set(-1.5, -PI * .9, 0);
      O(-5.6, 396.8, PI / 2 - .3, { s: .78, hunch: .8, look: .1, eye: 1.1, jaw: .3, aL: [-.6, 0, .25, -.9], aR: [-1.05, 0, -.3, -.55], curl: -.5 }); eyesGlow(10);
      nora.root.updateMatrixWorld(true); const b = new THREE.Vector3(); barcode.getWorldPosition(b);
      glide(t, D, [b.x + .4, b.y + 2.6, b.z + 2.4], [b.x + .3, b.y + 2.1, b.z + 1.8], [b.x, b.y, b.z]); },
    momdoor(t, D) { ROOM(3.1); show(nora, mom); place(nora, 3, 400, PI / 2 - .3); idle(nora, t); nora.face('sad'); barcode.visible = true;
      place(mom, 12.8, 403.8, -PI / 2); idle(mom, t); mom.face('cry'); LA(mom).rotation.x = -.5; HD(mom).rotation.x = .15;
      O(-6, 397, PI / 2 + .1, { s: .78, hunch: .45, look: .05, turn: .1, eye: 1, jaw: .1 }); eyesGlow(8);
      glide(t, D, [-13, 8, 402], [-12.5, 7.8, 401.5], [9, 5, 401], 70); },
    street(t, D) { DAY(); base(); street.visible = true; sky.position.set(0, 0, 0); setSun(0xfff4e0, 2.6, [10, 0, 0], [30, 60, 35], 50); const k = t / D;
      const x = lerp(-6, 6, k); show(nora); barcode.visible = true;
      O(x, 5.5, PI / 2, { hunch: .35, look: .2, eye: .9, jaw: .1, step: t * 3.2, aR: [-.25, 0, -.55, -.35], aL: [-.1, 0, .12, -.2] }); eyesGlow(0);
      place(nora, x + 3.4, 2.2, PI / 2); walk(nora, t * 6.4, .5); nora.face('sad');
      glide(t, D, [x + 7, 7.5, -17], [x + 6, 7.5, -16.5], [x + 1.5, 7, 4], 55); },
    last(t, D) { LIB(30, [LX - 5, 0, 8]); show(nora, lib); place(nora, LX - 5.8, 10.2, -.1, 2.95); sit(nora); nora.face('sad'); barcode.visible = true; RA(nora).rotation.set(-.6, -PI * .9, 0);
      place(lib, LX + 10, 1.6, -.4); idle(lib, t); lib.face('smug');
      O(LX - .5, 3, -.35, { hunch: .3, look: .25, turn: -.2, eye: 1, jaw: .12 }); eyesGlow(12);
      glide(t, D, [LX - 1, 9, 30], [LX - 1.5, 8.5, 27], [LX - 2.5, 7, 6]); },
  };
}
