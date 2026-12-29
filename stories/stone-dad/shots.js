// Story: in this town, if you don't laugh for a hundred days, you turn to stone. Zoe's dad hasn't laughed in 97 days (grey from the feet up).
// Zoe's plan: Omar's 400-page joke book, Noodle the dog dancing in a tutu, a whoopee cushion at Mrs. Fig's diner, then Zoe dressed as Dad,
// trips on the tie into the duck pond and laughs for the first time since they moved. Stone cracks off HER legs ("those weren't my ugly grey
// pants"). Twist: Dad's stone was paint (Noodle licks a stripe off); he painted himself grey every morning so she'd spend 99 days trying to
// make someone laugh. Duck: hidden on Mrs. Fig's diner counter next to the register (line 8), revealed on Dad's head in the last shot.
// Sets: lib.kitchen 3000, lib.park 3400 (+ statue of Mr. Grumble), lib.shop 3800 (FIG'S DINER + tables), lib.livingRoom 4200, engine street.
export const cast = { kid: 'zoe', dad: 'pizza_guy', omar: 'ben', fig: 'lunchlady', guest: 'teacher', statue: 'fogg' };
let K, P, SH, LR, duck, mug, mug2, chicken, briefcase, book, paper, sign, signTex = {}, can0, cans, brush, cushion, pfft, tie, stache, dog, treat,
  drops = [], chips = [], haSprites = [], pigeons = [], dinerProps, STONE = {}, ORIG = {}, PROPS = [];

export async function setup(E) {
  const { THREE, scene, std, basic, box, canvasTex, lib, C, hash, HD } = E; const PI = Math.PI; const { ball, cyl, txt } = lib;
  for (const c of Object.values(C)) lib.bigHead(c, 1.3);
  const ao = E.composer.passes.find(p => p.overrideVisibility);   // sprites must not turn black in the AO pass
  if (ao) { const o = ao.overrideVisibility.bind(ao); ao.overrideVisibility = function () { o(); this.scene.traverse(obj => { if (obj.isSprite || obj.isPoints) obj.visible = false; }); }; }
  const grp = (x = 0, y = 0, z = 0, parent = scene) => { const q = new THREE.Group(); q.position.set(x, y, z); parent.add(q); return q; };
  const plane = (w, h, mat) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  const tmat = (tx, o = {}) => new THREE.MeshStandardMaterial({ map: tx, roughness: .6, side: THREE.DoubleSide, ...o });
  const prop = o => { PROPS.push(o); o.visible = false; return o; };

  // ---------- stone: a grey, speckled, cracked copy of each avatar's clothes texture ----------
  const stoneTex = async (name, dark = 0) => { const img = await E.loadImg(`/assets/avatars/${name}/body.png`);
    return canvasTex(img.width, img.height, (g, W, H) => { g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, W, H), a = d.data;
      for (let i = 0; i < a.length; i += 4) { const l = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11), n = (hash(i * .37) - .5) * 34;
        const v = Math.max(0, Math.min(255, 118 + l * .35 + n - dark)); a[i] = v; a[i + 1] = v; a[i + 2] = v + 6; }
      g.putImageData(d, 0, 0); g.strokeStyle = 'rgba(40,40,48,.75)'; g.lineWidth = Math.max(1.5, W / 260);
      for (let k = 0; k < 70; k++) { let x = hash(k * 3.1) * W, y = hash(k * 7.7) * H; g.beginPath(); g.moveTo(x, y);
        for (let s = 0; s < 4; s++) { x += (hash(k * 11 + s) - .5) * W * .05; y += (hash(k * 13 + s) - .5) * H * .05; g.lineTo(x, y); } g.stroke(); } }); };
  const partMesh = (c, part) => c.J[part].children.find(o => o.isMesh);
  const PARTS = ['Left Leg', 'Right Leg', 'Torso', 'Left Arm', 'Right Arm'];
  for (const r of ['dad', 'kid', 'statue']) { const c = C[r]; const tx = await stoneTex(c.name, r === 'kid' ? 18 : 0);
    STONE[r] = new THREE.MeshStandardMaterial({ map: tx, roughness: .95, color: 0xffffff }); ORIG[r] = partMesh(c, 'Torso').material; }
  // statue: every part + head stone, accessories grey, face drawn grey
  { const c = C.statue; for (const p of PARTS) partMesh(c, p).material = STONE.statue;
    const hm = partMesh(c, 'Head'); const ft = canvasTex(256, 256, (g) => { g.fillStyle = '#9a9aa0'; g.fillRect(0, 0, 256, 256); g.globalAlpha = .9; g.drawImage(E.faceImgs.angry, 0, 0, 256, 256); });
    hm.material = new THREE.MeshStandardMaterial({ map: ft, roughness: .95 });
    c.root.traverse(o => { if (o.isMesh && o !== hm && !PARTS.some(p => partMesh(c, p) === o)) o.material = std(0x8e8e94, { roughness: .95 }); });
    // pigeons living on him (attached to his head and shoulders)
    const pig = (parent, p, ry) => { const q = grp(p[0], p[1], p[2], parent); q.rotation.y = ry; const g1 = std(0x8a8fa8, { roughness: .8 }), w = std(0xd8dae6);
      ball(q, [0, .28, 0], .3, g1, [.85, .8, 1.25], 12); ball(q, [0, .58, .26], .19, std(0x6a7088), [1, 1, 1], 10); ball(q, [0, .5, .3], .12, std(0x5ad0a0, { metalness: .4 }), [1.1, .6, .8], 8);
      const bk = new THREE.Mesh(new THREE.ConeGeometry(.06, .18, 6), std(0xffb03a)); bk.rotation.x = PI / 2; bk.position.set(0, .56, .48); q.add(bk);
      for (const s of [-1, 1]) { ball(q, [s * .1, .64, .4], .035, basic(0xff6a2a), [1, 1, 1], 6); ball(q, [s * .24, .3, -.05], .14, w, [.4, .8, 1.3], 8); }
      ball(q, [0, .22, -.42], .12, g1, [1, .5, 1.6], 8); pigeons.push(q); return q; };
    pig(HD(c), [.15, 1.35, 0], .4); pig(c.J.Torso, [-1.45, 1.05, .1], -.6); pig(c.J.Torso, [1.45, 1.05, 0], .9); }

  // ---------- kitchen ----------
  K = lib.kitchen(3000, 0);
  const signDraw = (lines, col = '#e02a2a') => canvasTex(512, 420, (g, W, H) => { g.fillStyle = '#fff2b8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3a8ad8'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#222'; g.font = 'bold 62px sans-serif'; g.fillText(lines[0], W / 2, 80); g.fillText(lines[1], W / 2, 150);
    g.fillStyle = col; g.font = '900 150px sans-serif'; g.fillText(lines[2], W / 2, 268); g.fillStyle = '#222'; g.font = 'bold 56px sans-serif'; g.fillText(lines[3], W / 2, 370); });
  signTex[97] = signDraw(['DAD:', 'NO LAUGH', '97', 'DAYS']); signTex[99] = signDraw(['DAD:', 'NO LAUGH', '99', 'DAYS!!']);
  signTex.ok = signDraw(['DAD + ZOE', 'LAUGHED', '\u2713', 'TODAY!'], '#2ab84a');
  sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.13), new THREE.MeshStandardMaterial({ map: signTex[97], roughness: .8, color: 0xc8c8c8 })); sign.position.set(K.x + 11.6, 4.6, -7.16); K.g.attach(sign);
  // the clue: a grey paint can (with a drip) by the fridge
  const canMake = (label = false) => { const q = grp(); const m = std(0xb8bcc4, { metalness: .5, roughness: .35 }); cyl(q, [0, .55, 0], .55, .55, 1.1, m, 18);
    cyl(q, [0, 1.12, 0], .57, .57, .06, std(0x8a8e96, { metalness: .5 }), 18); ball(q, [.35, 1.05, .35], .16, std(0x8a8a90), [1, 2.2, 1], 8);
    if (label) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.56, .56, .55, 18, 1, true, -.9, 1.8), tmat(txt('GREY', { w: 256, h: 96, bg: '#7a7a82', fg: '#ffffff', font: 'bold 70px sans-serif' }))); l.position.y = .55; q.add(l); }
    return q; };
  can0 = canMake(); K.g.add(can0); can0.position.set(8.4, 0, -6.6);
  cans = prop(grp()); for (let i = 0; i < 11; i++) { const c = canMake(true); const row = i < 5 ? 0 : i < 9 ? 1 : 2, k = row === 0 ? i : row === 1 ? i - 5 : i - 9;
    c.position.set((k - (row === 0 ? 2 : row === 1 ? 1.5 : .5)) * 1.18, row * 1.14, (hash(i) - .5) * .2); c.rotation.y = hash(i + 3) * 2; cans.add(c); }
  brush = prop(grp()); { cyl(brush, [0, 0, 0], .07, .07, 1.0, std(0xc8843a), 8); box(.34, .34, .12, std(0x333333), 0, -.62, 0, brush, false); box(.32, .3, .1, std(0x8e8e94), 0, -.9, 0, brush, false); }
  // ---------- park + statue ----------
  P = lib.park(3400, 0);
  { const pd = grp(P.x + 4, 0, -6.5); box(3.4, 2, 3.4, E.surf('pavers', 1, 1, 0xd8d0c0), 0, 1, 0, pd); box(3.8, .3, 3.8, std(0xb8b0a0), 0, 2.05, 0, pd);
    const pl = plane(2.6, 1.1, tmat(txt('MR. GRUMBLE\nLAST LAUGH: 1987', { w: 512, h: 216, bg: '#c89a3a', fg: '#3a2a0a', font: 'bold 56px serif', border: '#7a5a1a' }))); pl.position.set(0, 1.1, 1.72); pd.add(pl);
    P.g.attach(pd); const ds = plane(2.4, .9, tmat(txt('DUCK POND', { w: 384, h: 144, bg: '#ffffff', fg: '#2a7ad8', font: 'bold 64px sans-serif', border: '#3ab0ff' })));
    const sp = grp(P.x - 1.2, 0, -12.5); box(.16, 2.4, .16, std(0x8a5a32), 0, 1.2, 0, sp); ds.position.set(0, 2.6, .1); sp.add(ds); sp.rotation.y = .5; P.g.attach(sp); }
  // ---------- diner ----------
  SH = lib.shop(3800, 0, "FIG'S DINER");
  dinerProps = grp(SH.x, 0, 0, SH.g); SH.g.attach(dinerProps); dinerProps.position.set(0, 0, 0);
  const chairM = (p, ry, col) => { const c = grp(p[0], 0, p[2], dinerProps); c.rotation.y = ry; const m = std(col); box(2.2, .35, 2.2, m, 0, 2.0, 0, c); box(2.2, 2.6, .3, m, 0, 3.3, -1.0, c);
    for (const [a, b] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) box(.25, 2, .25, std(0x333333), a, 1.0, b, c, false); return c; };
  const tableM = (p, r = 2.2) => { const t = grp(p[0], 0, p[2], dinerProps); cyl(t, [0, 3.2, 0], r, r, .25, std(0xff5a6a, { roughness: .4 }), 28); cyl(t, [0, 1.6, 0], .25, .25, 3.2, std(0xd0d0d8, { metalness: .6 }), 10);
    cyl(t, [0, .1, 0], 1, 1, .2, std(0xd0d0d8, { metalness: .6 }), 16); return t; };
  tableM([-6.5, 0, 7.5]); chairM([-6.5, 0, 4.8], 0, 0xff8a3a); tableM([3.2, 0, 8.5], 1.8);
  chairM([-2.2, 0, 6.2], .55, 0x3ab8d8);    // Dad's chair (the whoopee cushion)
  { const t = tableM([-1.4, 0, 3.4], 1.7); cyl(t, [.4, 3.75, 0], .35, .3, .9, std(0xffffff), 14); ball(t, [-.5, 3.5, .3], .5, std(0xffd26a), [1.2, .35, 1.2], 14); }
  for (let i = 0; i < 6; i++) { const l = plane(1.4, 1.0, tmat(txt(['PIE', 'PANCAKES', 'SOUP', 'COFFEE', 'EGGS', 'TOAST'][i], { w: 256, h: 180, bg: ['#ff5a5a', '#ffd23a', '#5ab8ff', '#7ad85a', '#ff9a3a', '#ff8adc'][i], fg: '#ffffff', font: 'bold 46px sans-serif' })));
    l.position.set(SH.x - 13 + i * 2.6 + (i > 2 ? 13 : 0), 8.6, -11.6); scene.add(l); SH.g.attach(l); }
  cushion = prop(grp()); { ball(cushion, [0, .12, 0], .75, std(0xff5aa8, { roughness: .4 }), [1, .28, 1.05], 18); const nz = cyl(cushion, [0, .12, .85], .14, .2, .4, std(0xff3a8a), 10); nz.rotation.x = PI / 2; }
  const spriteTxt = (s, col, w = 512) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(w, 200, (g, W, H) => { g.font = '900 120px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 18; g.lineJoin = 'round'; g.strokeStyle = '#111'; g.strokeText(s, W / 2, H / 2); g.fillStyle = col; g.fillText(s, W / 2, H / 2); }), depthTest: false })); m.renderOrder = 10; scene.add(m); m.visible = false; return m; };
  pfft = prop(spriteTxt('PFFFT!', '#ff7ad0'));
  for (let i = 0; i < 6; i++) haSprites.push(prop(spriteTxt(i % 2 ? 'HA HA!' : 'HA!', ['#ffe23a', '#7affa0', '#7ad8ff'][i % 3], 420)));
  // ---------- living room ----------
  LR = lib.livingRoom(4200, 0);
  // ---------- street ----------
  lib.decorateStreet();
  // ---------- props ----------
  const mugMake = () => { const q = grp(); cyl(q, [0, 0, 0], .32, .32, .7, std(0xffffff, { roughness: .3 }), 16); cyl(q, [0, .33, 0], .28, .28, .04, std(0x5a3418), 16);
    const h = new THREE.Mesh(new THREE.TorusGeometry(.2, .06, 6, 12), std(0xffffff)); h.position.set(.36, 0, 0); q.add(h); const l = box(.3, .25, .02, std(0x3a8ad8), 0, 0, .32, q, false); return prop(q); };
  mug = mugMake(); mug2 = mugMake();
  chicken = prop(grp()); { const y = std(0xffd23a, { roughness: .5 }); ball(chicken, [0, 0, 0], .32, y, [1, 1, 1.8], 12); ball(chicken, [0, .25, .55], .22, y, [1, 1, 1], 10);
    for (let i = 0; i < 3; i++) ball(chicken, [0, .5, .45 + i * .1], .07, std(0xff3a3a), [1, 1, 1], 6); const bk = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 6), std(0xff8a1a)); bk.rotation.x = PI / 2; bk.position.set(0, .25, .8); chicken.add(bk);
    for (const s of [-1, 1]) ball(chicken, [s * .12, .32, .7], .04, basic(0x111111), [1, 1, 1], 6); }
  briefcase = prop(grp()); { box(1.5, 1.1, .45, std(0x7a4a26, { roughness: .5 }), 0, -.55, 0, briefcase); box(.6, .14, .14, std(0x3a2a1a), 0, .08, 0, briefcase, false); box(1.52, .08, .47, std(0xd8b04a, { metalness: .6 }), 0, -.3, 0, briefcase, false); }
  book = prop(grp()); { box(2.6, 1.9, .9, std(0xffffff), 0, 0, 0, book); const cv = plane(2.6, 1.9, tmat(txt("UNCLE BOB'S\nJOKES\n400 PAGES", { w: 512, h: 380, bg: '#e8402a', fg: '#ffe23a', font: 'bold 76px sans-serif', border: '#ffe23a' })));
    cv.position.z = .46; book.add(cv); }
  paper = prop(plane(2.4, 1.9, tmat(canvasTex(420, 330, (c, W, H) => { c.fillStyle = '#fff0b0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#9ad0ff'; c.lineWidth = 2; for (let i = 1; i < 10; i++) { c.beginPath(); c.moveTo(0, i * 33); c.lineTo(W, i * 33); c.stroke(); }
    c.textAlign = 'center'; c.fillStyle = '#e02a2a'; c.font = 'bold 38px sans-serif'; c.fillText('OPERATION', W / 2, 44); c.fillText('MAKE DAD LAUGH', W / 2, 88);
    c.fillStyle = '#222'; c.font = 'bold 30px sans-serif'; c.textAlign = 'left'; c.fillText('1. OMAR = JOKES', 22, 152); c.fillText('2. NOODLE = TUTU', 22, 202); c.fillText('3. WHOOPEE CUSHION', 22, 252);
    c.fillStyle = '#2a8ad8'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText('NO PIGEON HOTEL!', W / 2, 306); }))));
  scene.add(paper);
  tie = prop(grp()); { const r = std(0xe02a3a, { roughness: .5 }); box(.45, .35, .2, r, 0, 0, 0, tie, false); const t2 = new THREE.Mesh(new THREE.CylinderGeometry(.42, .12, 3.4, 4), r); t2.rotation.y = PI / 4; t2.scale.z = .3; t2.position.y = -1.85; tie.add(t2);
    for (let i = 0; i < 4; i++) box(.5, .08, .12, std(0xffd23a), 0, -.6 - i * .75, .1, tie, false); }
  stache = prop(grp()); { const k = basic(0x151515); for (const s of [-1, 1]) { const m = ball(stache, [s * .2, 0, 0], .2, k, [1.2, .45, .3], 10); m.rotation.z = s * -.25; } }
  treat = prop(grp()); { const b = std(0xc8843a); box(.7, .18, .18, b, 0, 0, 0, treat, false); for (const s of [-1, 1]) for (const z of [-1, 1]) ball(treat, [s * .38, 0, z * .1], .12, b, [1, 1, 1], 8); }
  for (let i = 0; i < 22; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.11, 6, 4), std(0x8ad8ff, { roughness: .1, transparent: true, opacity: .85 })); scene.add(d); drops.push(prop(d)); }
  for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.22, .18, .2), std(0x9a9aa2, { roughness: .95 })); scene.add(d); chips.push(prop(d)); }
  // Noodle the dog (fluffy white, brown ears, red collar) + pink tutu
  dog = prop(grp());
  { const fur = std(0xfaf4ea, { roughness: .85 }), ear = std(0xb0784a, { roughness: .8 }), blk = basic(0x111111), b = grp(0, 0, 0, dog); dog.userData.body = b;
    ball(b, [0, 1.35, 0], .78, fur, [1, .9, 1.6]); for (let i = 0; i < 6; i++) ball(b, [(hash(i) - .5) * .9, 1.6 + hash(i + 2) * .3, (hash(i + 4) - .5) * 1.6], .38, fur, [1, 1, 1], 10);
    const head = grp(0, 2.1, 1.25, b); dog.userData.head = head; ball(head, [0, 0, 0], .6, fur); ball(head, [0, .45, -.05], .35, fur); ball(head, [0, -.16, .48], .34, fur, [1, .75, 1.1]); const nose = ball(head, [0, -.04, .86], .14, blk); dog.userData.nose = nose;
    const jaw = grp(0, -.34, .45, head); ball(jaw, [0, -.05, .15], .26, fur, [1, .4, 1.1]); const tg = ball(jaw, [0, -.12, .32], .14, std(0xff6a8a), [1, .3, 1.5]); dog.userData.jaw = jaw; dog.userData.tongue = tg;
    for (const s of [-1, 1]) { ball(head, [s * .25, .16, .5], .1, blk); ball(head, [s * .22, .2, .58], .035, basic(0xffffff)); ball(head, [s * .58, -.15, -.05], .3, ear, [.45, 1.3, .8]); }
    const col = new THREE.Mesh(new THREE.TorusGeometry(.48, .1, 6, 16), std(0xd82a2a)); col.position.set(0, 1.78, .95); col.rotation.x = 1.2; b.add(col);
    const tu = new THREE.Mesh(new THREE.CylinderGeometry(.95, 1.45, .5, 20, 1, true), std(0xff8ad0, { roughness: .6, side: THREE.DoubleSide })); tu.position.set(0, 1.2, -.2); tu.rotation.x = PI / 2 - .1; b.add(tu); dog.userData.tutu = tu;
    dog.userData.legs = []; for (const [x, z] of [[-.4, .8], [.4, .8], [-.4, -.8], [.4, -.8]]) { const l = grp(x, .8, z, b); cyl(l, [0, -.4, 0], .17, .19, .8, fur, 10); dog.userData.legs.push(l); }
    const tail = grp(0, 1.65, -1.25, b); ball(tail, [0, .45, -.1], .25, fur); const tl = cyl(tail, [0, .2, 0], .1, .08, .5, fur, 8); tl.rotation.x = -.4; dog.userData.tail = tail; }
  duck = lib.duck(.5); PROPS.push(duck);
}

export function shots(E) {
  const { THREE, lib, GOLDEN, DAY, show, place, sit, C, cam, LA, RA, LL, RL, HD, ease, lerp, clamp01, hash, scene, camera, hemi, setSun, street } = E;
  const { kid, dad, omar, fig, guest, statue } = C; const PI = Math.PI;
  const { fast, angle, wideMove, react, speak, life, go, carry, gesture, lookAt, lean, plantFeet, aimArm, pose } = lib;
  const emote = (c, k, t) => { if (t > 0) lib.emote(c, k, t); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const partMesh = (c, part) => c.J[part].children.find(o => o.isMesh);
  // stone(c, role, parts): which parts are stone this frame
  const STONEP = { 0: [], 1: ['Left Leg', 'Right Leg'], 2: ['Left Leg', 'Right Leg', 'Torso'], 3: ['Left Leg', 'Right Leg', 'Torso', 'Left Arm', 'Right Arm'] };
  const stone = (role, lvl, except = []) => { const c = C[role], on = Array.isArray(lvl) ? lvl : STONEP[lvl];
    for (const p of ['Left Leg', 'Right Leg', 'Torso', 'Left Arm', 'Right Arm']) partMesh(c, p).material = on.includes(p) && !except.includes(p) ? STONE[role] : ORIG[role]; };
  const faceTo = (c, x, z) => { c.root.rotation.y = Math.atan2(x - c.root.position.x, z - c.root.position.z); };
  const wp = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld); };
  const attach = (o, parent, p, r = [0, 0, 0]) => { parent.add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; };
  const chest = c => wp(c.J.Torso, 0, .3, 0), head = c => wp(HD(c), 0, .5, 0), legs = c => { const p = c.root.position; return V(p.x, p.y + 1.3, p.z); };
  // laugh: big grin, head back, hands to the belly, shoulders bounce, HA HA! sprites
  let haN = 0;
  const LAUGH = (c, t, k = 1, ha = true) => { c.face('grin'); const b = Math.abs(Math.sin(t * 13));
    lean(c, -.12 * k + b * .06 * k, Math.sin(t * 3) * .05 * k); HD(c).rotation.x -= (.22 + b * .1) * k;
    LA(c).rotation.x += -.75 * k; LA(c).rotation.z += -.35 * k; RA(c).rotation.x += -.75 * k; RA(c).rotation.z += .35 * k; plantFeet(c); c.body.position.y += b * .1 * k;
    if (ha && haN < haSprites.length) { const s = haSprites[haN++]; s.visible = true; const h = head(c), ph = (t * .9 + haN * .37) % 1;
      s.position.set(h.x + (haN % 2 ? 1.3 : -1.3), h.y + .8 + ph * 1.2, h.z + .3); s.scale.set(1.9 * (.8 + .2 * Math.sin(ph * PI)), .74, 1); } };
  // ---- scenes ----
  const KITCHEN = () => { DAY(); K.show(); K.light(); sign.material.map = signTex[97]; sign.material.needsUpdate = true; };
  const PARK = () => { GOLDEN(); P.show(); P.light(); setSun(0xffd2a0, 3.0, P.w(0, 0, -4), [-50, 34, 44], 40); hemi.intensity = 1.3; scene.fog = new THREE.Fog(0xffdcb0, 90, 380); };
  const DINER = () => { DAY(); SH.show(); SH.light(); };
  const LIVING = () => { DAY(); LR.show(); LR.light(); };
  const STREET = () => { GOLDEN(); street.visible = true; E.room.visible = false; setSun(0xffc88a, 3.0, [0, 0, -6], [-50, 34, 44], 60); hemi.intensity = 1.3; };
  const KX = x => K.x + x, PX = x => P.x + x, SX = x => SH.x + x, LX = x => LR.x + x;
  const DOG = (p, yaw, t, { run = 0, dance = 0, wag = 1, lick = 0, bark = 0 } = {}) => { dog.visible = true; dog.position.set(...p); dog.rotation.set(0, yaw, 0); const u = dog.userData;
    u.body.position.y = run ? Math.abs(Math.sin(t * 14)) * .35 : 0; u.body.rotation.set(0, 0, 0); u.head.rotation.set(0, 0, 0);
    u.legs.forEach((l, i) => l.rotation.x = run ? Math.sin(t * 14 + (i % 2 ? PI : 0) + (i > 1 ? PI / 2 : 0)) * .9 : 0);
    if (dance) { u.body.rotation.x = -1.05 * dance; u.body.position.y = 1.0 * dance + Math.abs(Math.sin(t * 7)) * .25; u.body.position.z = -.7 * dance; dog.rotation.y = yaw + t * 4.2;
      u.legs[0].rotation.x = -1.2 + Math.sin(t * 9) * .5; u.legs[1].rotation.x = -1.2 - Math.sin(t * 9) * .5; u.legs[2].rotation.x = u.legs[3].rotation.x = 1.0 * dance; }
    u.tail.rotation.z = Math.sin(t * 18) * .6 * wag; u.jaw.rotation.x = bark ? (Math.sin(t * 16) > 0 ? .5 : .05) : lick ? .45 : .05;
    u.tongue.scale.set(1, .3, lick ? 2.6 : 1.5); if (lick) { u.head.rotation.x = .35 + Math.sin(t * 11) * .25; u.body.rotation.x = .12; } };
  const DROPS = (P0, t, spread = 1, up = 3.4) => drops.forEach((d, i) => { const f = (t + hash(i) * .25); if (f < 0 || f > 1.3) { d.visible = false; return; } d.visible = true;
    const a = hash(i + 7) * PI * 2, r = (1.5 + hash(i + 3) * 2.5) * spread; d.position.set(P0.x + Math.cos(a) * r * f, P0.y + up * f * (1 + hash(i)) - 6 * f * f, P0.z + Math.sin(a) * r * f); if (d.position.y < P0.y - .2) d.visible = false; });
  const CHIPS = (c, t) => chips.forEach((d, i) => { if (t < 0 || t > 1.4) { d.visible = false; return; } d.visible = true; const p = c.root.position, a = hash(i * 3) * PI * 2, r = .6 + hash(i) * 1.8;
    d.position.set(p.x + Math.cos(a) * (.45 + r * t), Math.max(.1, .5 + hash(i + 5) * 2.2 + 3 * t - 7 * t * t), p.z + Math.sin(a) * (.45 + r * t)); d.rotation.set(t * 9 + i, t * 7, 0); });

  const S = {
    // 1 ---- frame 0: kitchen; Dad grey from the feet up, holding his coffee; Zoe with a rubber chicken; fridge board DAD: NO LAUGH 97 DAYS
    hook(t, D) { KITCHEN(); show(dad, kid); stone('dad', 1); stone('kid', 1);
      place(dad, KX(7.2), -3.2, -.45); life(dad, t, .6); carry(dad, mug, 'R'); dad.face('blank');
      place(kid, KX(4.3), -.9, 0); faceTo(kid, KX(7.2), -3.2); kid.root.rotation.y -= .5; life(kid, t, 1.1); carry(kid, chicken, 'L'); kid.face('worried'); lookAt(kid, head(dad), .6);
      fast(t, D,
        (u, d) => { window.DOF = .25; wideMove(u, d, [KX(5.4), 4.3, 7.8], [KX(5.6), 4.2, 6.3], [KX(6.4), 3.6, -2.8], 70); },
        (u, d) => angle(u, d, dad, 'low', { yaw: .25 }),
        (u, d) => { window.DOF = .3; const p = legs(dad); wideMove(u, d, [p.x + 2.6, 1.4, p.z + 4.0], [p.x + 1.8, 1.6, p.z + 2.9], [p.x, 1.5, p.z], 60); },
        (u, d) => { react(kid, u, .1, 'worried'); emote(kid, 'sweat', u); angle(u, d, kid, 'face', { yaw: .3 }); },
        (u, d) => { emote(dad, '?', u - .3); angle(u, d, dad, 'face', { yaw: .2 }); },
        (u, d) => { window.DOF = 0; const s = sign.getWorldPosition(V(0, 0, 0)); wideMove(u, d, [s.x - 1.6, s.y + .2, s.z + 6.2], [s.x - .7, s.y + .1, s.z + 3.7], s, 52); }); },
    // 2 ---- his legs were grey; he still walked to work (street, briefcase) — Zoe facepalms at the gate
    walk(t, D) { STREET(); show(dad, kid); stone('dad', 1); stone('kid', 1); const hx = E.houseX(8);
      go(dad, [hx + 1, -9.6], [hx + 15, -9.4], clamp01(t / D)); dad.face('neutral'); attach(briefcase, RA(dad), [-.5, -1.55, 0]);
      place(kid, hx - 1.4, -13.6, .2); life(kid, t); kid.face('sus'); if (t > D * .55) { pose(kid, 'facepalm', t, ease((t - D * .55) / .4)); kid.face('angry'); }
      fast(t, D,
        (u, d) => angle(u, d, dad, 'side', { dir: -1 }),
        (u, d) => { window.DOF = .4; const p = legs(dad); wideMove(u, d, [p.x + 3.6, 1.2, p.z + 2.8], [p.x + 3.0, 1.3, p.z + 2.2], [p.x, 1.4, p.z], 62); },
        (u, d) => angle(u, d, dad, 'wide', { yaw: -.7 }),
        (u, d) => angle(u, d, kid, 'face', { yaw: -.15 })); },
    // 3 ---- Mister Grumble the statue (since 1987), pigeons living on him
    statue(t, D) { PARK(); show(statue, kid); stone('kid', 1); place(statue, PX(4), -6.5, 0, 2.2); pose(statue, 'crossed'); HD(statue).rotation.x = .06;
      place(kid, PX(1.6), -1.4, 0); faceTo(kid, PX(4), -6.5); life(kid, t); lookAt(kid, head(statue), 1); kid.face('sus');
      pigeons.forEach((q, i) => { q.rotation.y += Math.sin(t * 3 + i * 2) * .3; q.children[1].position.y = .58 + Math.max(0, Math.sin(t * 5 + i * 3)) * .08; });
      fast(t, D,
        (u, d) => { const p = statue.root.position; wideMove(u, d, [p.x - 3.5, 3.0, p.z + 13], [p.x - 2.6, 3.6, p.z + 10.5], [p.x - .5, 4.6, p.z], 64); },
        (u, d) => { window.DOF = 0; const p = statue.root.position; wideMove(u, d, [p.x + .6, 1.4, p.z + 5.2], [p.x + .3, 1.2, p.z + 3.8], [p.x, 1.1, p.z + 1.75], 55); },
        (u, d) => { const h = head(statue); wideMove(u, d, [h.x + 2.6, h.y + .9, h.z + 3.6], [h.x + 1.6, h.y + .6, h.z + 2.6], [h.x, h.y + .3, h.z], 56); },
        (u, d) => { react(kid, u, .2, 'shock'); emote(kid, '!', u - .2); angle(u, d, kid, 'face', { yaw: .5 }); }); },
    // 4 ---- not letting Dad become a pigeon hotel -> the plan
    plan(t, D) { PARK(); show(statue, kid); stone('kid', 1); place(statue, PX(4), -6.5, 0, 2.2); pose(statue, 'crossed');
      place(kid, PX(1.0), -.4, -.25); life(kid, t, 1.2);
      const k = t / D; if (k < .5) { pose(kid, 'crossed', t, 1); kid.face('angry'); } else { pose(kid, 'hold', t, 1); attach(paper, kid.J.Torso, [0, -.7, 1.8], [-.2, 0, 0]); paper.material.color.set(0xc8c8c8); kid.face('smug'); }
      fast(t, D,
        (u, d) => { react(kid, u, .1, 'angry'); emote(kid, 'anger', u - .1); angle(u, d, kid, 'dutch', { yaw: .3 }); },
        (u, d) => { const h = head(statue); wideMove(u, d, [h.x - 2.4, h.y + .2, h.z + 4], [h.x - 1.6, h.y + .4, h.z + 2.8], [h.x, h.y + .2, h.z], 55); },
        (u, d) => { window.DOF = 0; kid.root.updateMatrixWorld(true); const p = paper.getWorldPosition(V(0, 0, 0)); wideMove(u, d, [p.x + .4, p.y + 1.4, p.z + 4.4], [p.x + .2, p.y + .7, p.z + 2.9], p, 55); },
        (u, d) => { react(kid, u, .1, 'smug'); emote(kid, 'sparkle', u - .2); angle(u, d, kid, 'face', { yaw: .2 }); }); },
    // 5 ---- Omar reads the 400-page joke book to Dad (kitchen)
    jokes(t, D) { KITCHEN(); show(dad, kid, omar); stone('dad', 1); stone('kid', 1);
      place(dad, KX(7.4), -3.4, -.7); life(dad, t, .5); carry(dad, mug, 'R'); dad.face('blank');
      place(omar, KX(3.6), -1.4, 1.1); pose(omar, 'hold'); attach(book, omar.J.Torso, [0, -.25, 1.75], [-.25, 0, 0]); speak(omar, t, 'grin'); HD(omar).rotation.x = .25 + Math.sin(t * 3) * .05; c_bounce(omar, t);
      place(kid, KX(1.6), 2.6, 1.9); life(kid, t, 1.2); kid.face('worried'); lookAt(kid, head(dad), 1);
      fast(t, D,
        (u, d) => angle(u, d, omar, 'low', { yaw: .3 }),
        (u, d) => { window.DOF = 0; omar.root.updateMatrixWorld(true); const p = book.getWorldPosition(V(0, 0, 0)); wideMove(u, d, [p.x + 1.4, p.y + 1.2, p.z + 3.6], [p.x + .8, p.y + .7, p.z + 2.6], p, 56); },
        (u, d) => angle(u, d, dad, 'face', { yaw: .3 }),
        (u, d) => { window.DOF = .3; wideMove(u, d, [KX(3), 5, 11], [KX(3.6), 4.8, 9], [KX(5.4), 3.6, -2], 64); }); },
    // 6 ---- "hmm" -> by dinner stone up to his belt
    belt(t, D) { KITCHEN(); show(dad, kid, omar); const k = t / D, turned = k > .42; stone('dad', turned ? 2 : 1); stone('kid', 1);
      place(dad, KX(7.4), -3.4, -.7); life(dad, t, .5); pose(dad, 'think'); dad.face('sus');
      place(omar, KX(3.6), -1.4, 1.1); life(omar, t); place(kid, KX(4.4), 1.6, 2.4); life(kid, t, 1.3);
      if (turned) { CHIPS(dad, (k - .42) * D * .9 - .2); kid.face('shock'); omar.face('shock'); pose(omar, 'headHands', t); } else { kid.face('worried'); omar.face('worried'); }
      fast(t, D,
        (u, d) => { emote(dad, '?', u - .2); angle(u, d, dad, 'face', { yaw: .25 }); },
        (u, d) => angle(u, d, dad, 'wide', { yaw: .3, dist: 9 }),
        (u, d) => { react(kid, u, .05, 'shock'); emote(kid, '!', u - .05); angle(u, d, kid, 'face', { yaw: -.3 }); }); },
    // 7 ---- Noodle dances in a tutu, Dad gives him a treat, no laugh (living room)
    noodle(t, D) { LIVING(); show(dad, kid); stone('dad', 2); stone('kid', 1); const k = t / D;
      const so = LR.spots.sofa; place(dad, so[0], so[2], PI / 2, so[1] - .1); sit(dad); dad.face('blank'); life(dad, t, .3);
      const dp = [LX(-10.6), 0, 5.6]; const giving = k > .55;
      DOG(dp, -PI / 2, t, { dance: giving ? Math.max(0, 1 - (k - .55) * 6) : 1, wag: 1 });
      if (giving) { const tp = V(dp[0] - 1.4, 2.6, dp[2] + .3); aimArm(dad, 'R', tp, ease((k - .55) * 5)); dad.root.updateMatrixWorld(true); treat.visible = true; const h = lib.handWorld(dad, 'R'); treat.position.copy(h); treat.position.y += .15; }
      place(kid, LX(-8.4), 9.6, -2.2); life(kid, t, 1.2); kid.face(giving ? 'angry' : 'worried'); if (k > .75) pose(kid, 'headHands', t, ease((k - .75) * 6));
      fast(t, D,
        (u, d) => { window.DOF = .3; wideMove(u, d, [LX(-9.5), 4.2, 15.5], [LX(-10.2), 4.0, 13], [LX(-12.4), 2.8, 5.8], 64); },
        (u, d) => { window.DOF = .5; wideMove(u, d, [dp[0] + 3.6, 2.4, dp[2] + 3.6], [dp[0] + 2.6, 2.6, dp[2] + 2.6], [dp[0], 2.4, dp[2]], 60); },
        (u, d) => angle(u, d, dad, 'face', { yaw: .1 }),
        (u, d) => { react(kid, u, .1, 'angry'); angle(u, d, kid, 'face', { yaw: .3 }); }); },
    // 8 ---- whoopee cushion at Mrs. Fig's diner; everyone laughs except Dad (duck hidden next to the register)
    diner(t, D) { DINER(); show(dad, kid, omar, fig, guest); stone('dad', 2); stone('kid', 1); const k = t / D; haN = 0;
      const ch = [SX(-2.2), 0, 6.2], cy = .55; const sitK = ease(clamp01((k - .12) / .2)), pf = k > .32;
      place(dad, ch[0] + Math.sin(cy) * .3, ch[2] + Math.cos(cy) * .3, cy, lerp(0, 1.5, sitK)); LL(dad).rotation.x = RL(dad).rotation.x = -PI / 2 * sitK; dad.body.position.y = -1.0 * sitK;
      dad.face(pf ? 'blank' : 'neutral');
      cushion.visible = true; cushion.position.set(ch[0], 2.2, ch[2]); cushion.rotation.y = cy; cushion.scale.set(1, pf ? .35 : 1, 1);
      if (pf && k < .55) { pfft.visible = true; const s = Math.min(1, (k - .32) * 12); pfft.position.set(ch[0] + 1.2, 4.6 + (k - .32) * 3, ch[2] + 1.2); pfft.scale.set(3.4 * s, 1.33 * s, 1); }
      place(omar, SX(3.0), 5.6, -.6); place(guest, SX(-6.0), 9.8, 2.6); place(fig, SX(12), 3.4, -PI / 2 - .2); place(kid, SX(3.4), 2.6, -1.4);
      for (const c of [omar, guest, fig]) { if (pf) LAUGH(c, t + hash(c.name.length) * 3, 1, k < .92); else { life(c, t); c.face('happy'); } }
      if (pf) { LAUGH(kid, t, .5, false); kid.face('smug'); } else { life(kid, t); kid.face('sus'); }
      duck.visible = true; scene.add(duck); duck.scale.setScalar(.32); duck.position.set(SX(9.15), 4.1, 3.25); duck.rotation.set(0, -.9, 0);
      fast(t, D,
        (u, d) => { window.DOF = .3; wideMove(u, d, [ch[0] + 3.4, 4.0, ch[2] + 7.4], [ch[0] + 2.8, 4.2, ch[2] + 6.2], [ch[0], 3.4, ch[2]], 62); },
        (u, d) => { window.DOF = .4; wideMove(u, d, [SX(1), 5.2, 19], [SX(1.4), 5.6, 16.5], [SX(1), 4, 4], 66); },
        (u, d) => { window.DOF = .2; wideMove(u, d, [SX(4.6), 5.6, 6.6], [SX(5.6), 5.4, 5.6], [SX(11.2), 4.6, 3.4], 58); },
        (u, d) => angle(u, d, omar, 'low', { yaw: .2 }),
        (u, d) => angle(u, d, dad, 'low', { yaw: -.15, dist: 5.4 })); },
    // 9 ---- day ninety-nine: grey up to his chin
    day99(t, D) { KITCHEN(); sign.material.map = signTex[99]; sign.material.needsUpdate = true; show(dad, kid); stone('dad', 3); stone('kid', 1);
      place(dad, KX(7.2), -3.2, -.45); life(dad, t, .4); carry(dad, mug, 'R'); dad.face('blank');
      place(kid, KX(3.6), -.4, 1.1); pose(kid, 'cry', t); kid.face('cry'); emote(kid, 'tears', t);
      fast(t, D,
        (u, d) => { window.DOF = 0; const s = sign.getWorldPosition(V(0, 0, 0)); wideMove(u, d, [s.x - 1.2, s.y + .3, s.z + 6], [s.x - .5, s.y + .1, s.z + 3.6], s, 52); },
        (u, d) => angle(u, d, dad, 'wide', { yaw: .2, dist: 9.5 }),
        (u, d) => angle(u, d, kid, 'face', { yaw: -.2 })); },
    // 10 ---- dressed as Dad: tie, coffee, marker mustache (park path)
    dress(t, D) { PARK(); show(kid, dad, omar); stone('kid', 1); stone('dad', 3);
      place(kid, PX(3.2), -3.6, .25); life(kid, t, .7); attach(tie, kid.J.Torso, [0, 1.0, .56]); attach(stache, HD(kid), [0, .3, .62]); carry(kid, mug2, 'R'); pose(kid, 'think', t, .0);
      kid.face('sus'); HD(kid).rotation.x = -.12;
      place(dad, PX(6.4), .8, -2.4); life(dad, t, .4); dad.face('blank');
      place(omar, PX(.4), .6, 2.5); life(omar, t); omar.face('grin'); pose(omar, 'cheer', t, .0);
      fast(t, D,
        (u, d) => angle(u, d, kid, 'low', { yaw: .2 }),
        (u, d) => { emote(kid, '?', u - .3); angle(u, d, kid, 'face', { yaw: -.2 }); },
        (u, d) => { window.DOF = .5; kid.root.updateMatrixWorld(true); const p = wp(tie, 0, -1.6, 0); wideMove(u, d, [p.x + 1.4, p.y + .6, p.z + 4.2], [p.x + .8, p.y + .4, p.z + 3.2], p, 58); },
        (u, d) => angle(u, d, dad, 'face', { yaw: .2 }),
        (u, d) => angle(u, d, omar, 'low', { yaw: -.3 })); },
    // 11 ---- trips on the tie, falls into the pond
    pond(t, D) { PARK(); show(kid, dad, omar); stone('kid', 1); stone('dad', 3); const k = t / D;
      attach(tie, kid.J.Torso, [0, 1.0, .56]); attach(stache, HD(kid), [0, .3, .62]);
      const A = [PX(2.6), -4.4], B = [PX(-.6), -5.6], Wt = [PX(-4.6), -7.1];
      if (k < .38) { go(kid, A, B, k / .38); kid.face('sus'); carry(kid, mug2, 'R'); }
      else { const f = clamp01((k - .38) / .3); place(kid, lerp(B[0], Wt[0], f), lerp(B[1], Wt[1], f), Math.atan2(Wt[0] - B[0], Wt[1] - B[1]), Math.sin(f * PI) * 1.6 - f * 1.4);
        kid.body.rotation.x = f * 1.45; pose(kid, 'armsUp', t, 1); kid.face('shock'); LL(kid).rotation.x = -.6 * f; RL(kid).rotation.x = .4 * f;
        mug2.visible = true; scene.add(mug2); mug2.position.set(lerp(B[0], Wt[0] + 1, f), 3 + Math.sin(f * PI) * 3 - f * 2.5, lerp(B[1], Wt[1], f) + 1.5); mug2.rotation.set(f * 6, 0, f * 4);
        if (f >= 1) { kid.root.position.y = -1.8; mug2.visible = false; }
        DROPS(V(Wt[0], .1, Wt[1]), (k - .66) * D * .85, 1.2, 4.2); }
      place(dad, PX(5.4), -.2, -2.3); life(dad, t, .4); dad.face(k > .6 ? 'shock' : 'blank'); place(omar, PX(5.6), 3.2, -2.4); life(omar, t); omar.face(k > .55 ? 'shock' : 'grin');
      if (k > .6) { lib.flinch(omar, t, D * .6, V(Wt[0], 1, Wt[1])); }
      fast(t, D,
        (u, d) => angle(u, d, kid, 'low', { yaw: .6, dist: 6 }),
        (u, d) => { window.DOF = .4; wideMove(u, d, [PX(1.5), 3.4, 3], [PX(1.0), 3.8, 5.0], [PX(-3.6), 1.2, -6.6], 62); },
        (u, d) => { window.DOF = .5; wideMove(u, d, [PX(.5), 2.6, 1], [PX(.2), 3.2, 3.5], [PX(-4.4), 1.0, -7.0], 62); },
        (u, d) => angle(u, d, dad, 'face', { yaw: -.3 })); },
    // 12 ---- sitting in the pond, she laughs for the first time since they moved here
    laugh(t, D) { PARK(); show(kid, dad, omar); stone('kid', 1); stone('dad', 3); haN = 0;
      attach(tie, kid.J.Torso, [0, 1.0, .56]); attach(stache, HD(kid), [0, .3, .62]);
      place(kid, PX(-4.4), -6.8, .7, -.95); pose(kid, 'sitFloor'); LAUGH(kid, t, 1.2); kid.body.position.y = -1.5 + Math.abs(Math.sin(t * 13)) * .12; emote(kid, 'sparkle', t - .4);
      DROPS(V(PX(-4.4), .1, -6.8), ((t * .9) % 1.1) - .1, .5, 2.2);
      place(dad, PX(.6), -2.4, -2.1); life(dad, t, .3); dad.face('shock'); react(dad, t, D * .5, 'happy');
      place(omar, PX(2.4), -.4, -2.3); life(omar, t); omar.face('shock'); if (t > D * .45) LAUGH(omar, t, .7, false);
      fast(t, D,
        (u, d) => angle(u, d, kid, 'face', { yaw: .1, dist: 3.2 }),
        (u, d) => { window.DOF = .3; wideMove(u, d, [PX(-1.5), 3.4, 3.5], [PX(-2), 4.6, 6.5], [PX(-3.2), 2.2, -5.6], 64); },
        (u, d) => angle(u, d, kid, 'low', { yaw: -.4, dist: 5 }),
        (u, d) => angle(u, d, dad, 'face', { yaw: .1 })); },
    // 13 ---- something cracked: on ME — stone chips burst off her legs ("those weren't my ugly grey pants")
    crack(t, D) { PARK(); show(kid, dad, omar); stone('dad', 3); const k = t / D, cr = .3; stone('kid', k < cr ? 1 : 0);
      attach(tie, kid.J.Torso, [0, 1.0, .56]); attach(stache, HD(kid), [0, .3, .62]);
      place(kid, PX(-.4), -5.0, .45); life(kid, t, 1.3); CHIPS(kid, (k - cr) * D * .8);
      if (k < cr) { kid.face('grin'); } else { kid.face('shock'); HD(kid).rotation.x = .45; pose(kid, 'scared', t, ease((k - cr) * 5)); if (k > .7) { kid.face('sus'); HD(kid).rotation.x = .3; } }
      place(dad, PX(3.2), -2.2, -2.1); life(dad, t, .3); dad.face(k > cr + .1 ? 'happy' : 'shock'); place(omar, PX(.2), .8, -2.4); life(omar, t); omar.face('shock');
      fast(t, D,
        (u, d) => { window.DOF = .4; const p = legs(kid); wideMove(u, d, [p.x + 1.2, 1.6, p.z + 4.6], [p.x + .8, 1.4, p.z + 3.3], [p.x, 1.3, p.z], 60); },
        (u, d) => { react(kid, u, .05, 'shock'); emote(kid, '!', u - .05); angle(u, d, kid, 'dutch', { yaw: .3 }); },
        (u, d) => angle(u, d, kid, 'wide', { yaw: .4, dist: 9 }),
        (u, d) => { window.DOF = .4; const p = legs(kid); wideMove(u, d, [p.x - 1.0, 2.4, p.z + 4.4], [p.x - .6, 2.0, p.z + 3.2], [p.x, 1.4, p.z], 58); }); },
    // 14 ---- DAD: "Kiddo, mine is just paint. Yours was real." Noodle licks a clean stripe off his leg
    paint(t, D) { PARK(); show(kid, dad); stone('kid', 0); const k = t / D; stone('dad', 3, k > .14 ? ['Left Leg'] : []);
      attach(tie, kid.J.Torso, [0, 1.0, .56]); attach(stache, HD(kid), [0, .3, .62]);
      place(dad, PX(2.6), -2.6, -2.25); place(kid, PX(-.4), -4.4, 1.0);
      speak(dad, t, 'happy'); gesture(dad, t, .7); if (k < .3) dad.face('sus');
      dad.root.updateMatrixWorld(true); const lp = wp(dad.J['Left Leg'], 0, -1, 0), dy = dad.root.rotation.y;
      DOG([lp.x + Math.sin(dy + 1.2) * 1.9, 0, lp.z + Math.cos(dy + 1.2) * 1.9], dy + 1.2 + PI, t, { lick: 1, wag: 1 });
      life(kid, t, 1.2); kid.face(k > .6 ? 'cry' : 'shock'); if (k > .6) emote(kid, 'tears', t); lookAt(kid, head(dad), 1);
      fast(t, D,
        (u, d) => { window.DOF = .4; const p = V(lp.x, 1.2, lp.z); wideMove(u, d, [p.x + Math.sin(dy + .4) * 4.2, 1.8, p.z + Math.cos(dy + .4) * 4.2], [p.x + Math.sin(dy + .5) * 3.2, 1.6, p.z + Math.cos(dy + .5) * 3.2], p, 60); },
        (u, d) => angle(u, d, dad, 'low', { yaw: -.3 }),
        (u, d) => angle(u, d, dad, 'face', { yaw: .15 }),
        (u, d) => angle(u, d, kid, 'face', { yaw: -.1 })); },
    // 15 ---- flashback: he painted himself grey every morning (cans of GREY, brush on the leg) -> Zoe now: tears + heart
    reveal(t, D) { const k = t / D;
      const kitchenPart = k < .72;
      if (kitchenPart) { KITCHEN(); show(dad); stone('dad', 1, ['Left Leg']); E.hemi.color.set(0xffd8b8);
        cans.visible = true; cans.position.set(KX(-9), 0, -6.2); cans.rotation.y = .2;
        place(dad, KX(-4.6), -4.0, .35); life(dad, t, .5); dad.face('smug');
        dad.root.updateMatrixWorld(true); const tgt = wp(dad.J['Right Leg'], 0, -.9, .9); lean(dad, .35, 0); aimArm(dad, 'R', tgt.add(V(0, Math.sin(t * 9) * .5, 0)), 1); plantFeet(dad);
        dad.root.updateMatrixWorld(true); attach(brush, RA(dad), [-.5, -1.7, .1], [.3, 0, 0]); }
      else { PARK(); show(kid, dad); stone('dad', 0); stone('kid', 0); place(kid, PX(-.4), -4.4, 1.0); life(kid, t); kid.face('cry'); emote(kid, 'tears', t); place(dad, PX(2.6), -2.6, -2.25); life(dad, t); dad.face('happy'); }
      lib.cutAt(t, D, [.24, .48, .72],
        (u, d) => { window.DOF = 0; const p = cans.getWorldPosition(V(0, 0, 0)); wideMove(u, d, [p.x + 2.6, 2.6, p.z + 6.4], [p.x + 1.6, 2.2, p.z + 4.6], [p.x, 1.4, p.z], 58); },
        (u, d) => { window.DOF = .3; const p = legs(dad); wideMove(u, d, [p.x - 3.8, 3.2, p.z + 5.0], [p.x - 3.0, 3.0, p.z + 4.0], [p.x, 2.4, p.z], 64); },
        (u, d) => { emote(dad, 'sparkle', u - .3); angle(u, d, dad, 'low', { yaw: .5, dist: 5.5 }); },
        (u, d) => { if (u > d * .4) { kid.face('happy'); emote(kid, 'heart', u - d * .4); } angle(u, d, kid, 'face', { yaw: -.15 }); }); },
    // 16 ---- now we laugh every morning, just in case (kitchen; duck on Dad's head = the reveal); leads back to line 1
    last(t, D) { KITCHEN(); sign.material.map = signTex.ok; sign.material.needsUpdate = true; show(dad, kid); stone('dad', 0); stone('kid', 0); haN = 0;
      place(dad, KX(7.0), -3.0, -.6); place(kid, KX(3.8), -.8, .5);
      LAUGH(dad, t, 1.1); LAUGH(kid, t + .7, 1.1);
      DOG([KX(9.6), 0, .8], -PI / 2, t, { dance: 1, wag: 1 });
      duck.visible = true; attach(duck, HD(dad), [0, 1.62, .1], [-.15, 0, 0]); duck.scale.setScalar(.42);
      fast(t, D,
        (u, d) => { window.DOF = .2; wideMove(u, d, [KX(3.4), 4.6, 11], [KX(4), 4.4, 8.4], [KX(6.6), 3.8, -3.4], 64); },
        (u, d) => angle(u, d, kid, 'low', { yaw: .2 }),
        (u, d) => angle(u, d, dad, 'low', { yaw: .3 }),
        (u, d) => { window.DOF = .3; const h = wp(duck); wideMove(u, d, [h.x + 1.4, h.y + .9, h.z + 5.6], [h.x + .9, h.y + .6, h.z + 4.2], [h.x, h.y - .5, h.z], 58); }); },
  };
  function c_bounce(c, t) { lean(c, Math.sin(t * 6) * .04, 0); plantFeet(c); }
  const clean = () => { PROPS.forEach(o => { if (o.parent !== scene) scene.add(o); o.visible = false; }); duck.scale.setScalar(.5); duck.rotation.set(0, 0, 0); cushion.scale.set(1, 1, 1);
    haN = 0; Object.values(C).forEach(c => { c.body.rotation.set(0, 0, 0); }); };
  return Object.fromEntries(Object.entries(S).map(([k, f]) => [k, (t, D) => { clean(); f(t, D); }]));
}
