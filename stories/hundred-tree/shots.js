// Story: in this world, when you turn a hundred, you turn into a tree. Grandma Rosa is 99 (glowing on her chest).
// Sam's plan to stop her birthday: Lily hides every calendar (even the dentist's), Mister Pinto the baker "forgets" how to make cake,
// Waffles the dog chases the mailman away. At midnight she turns 100 anyway, already standing in the dirt beside Grandpa Ray (the big oak).
// Twist: she reserved that spot 20 years ago and was counting down herself. Now the two trees hold Sam's treehouse; a tiny sign says SAM - NOT YET.
// Duck: hidden in the bakery (small, on the cake stand behind the counter), revealed in the last shot on Grandma-tree's branch by her pink hat.
// Sets: story-only backyard at x=3000; lib.park at 3800 (+ tree-people); lib.shop at 4200 (PINTO'S BAKERY); lib.livingRoom at 4600; engine street.
export const cast = { kid: 'milo', gma: 'grandma', lily: 'lily', pinto: 'pizza_guy', mail: 'gary' };
const X0 = 3000, YZ = -8, OAK = -7, SPOT = 9;
let g, P, SH, LR, duck, ghat, hatTree, gtree, gRoots = [], gBranch = [], gLeaves = [], gTrunk, gReach, calA, calB, stack, calHeld, toothCal, dog, bag, card,
  can, drops = [], paper, cakes = [], fireflies, signNY, PROPS = [];

export async function setup(E) {
  const { THREE, scene, std, basic, box, canvasTex, lib, C, hash, HD } = E; const PI = Math.PI; const { ball, cyl, txt } = lib;
  for (const c of Object.values(C)) lib.bigHead(c, 1.3);
  const ao = E.composer.passes.find(p => p.overrideVisibility);   // emote sprites / fireflies must not turn black in the AO pass
  if (ao) { const o = ao.overrideVisibility.bind(ao); ao.overrideVisibility = function () { o(); this.scene.traverse(obj => { if (obj.isSprite || obj.isPoints) obj.visible = false; }); }; }
  const grp = (x = 0, y = 0, z = 0, parent = scene) => { const q = new THREE.Group(); q.position.set(x, y, z); parent.add(q); return q; };
  const plane = (w, h, mat) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  const tmat = (tx, o = {}) => new THREE.MeshStandardMaterial({ map: tx, roughness: .6, side: THREE.DoubleSide, ...o });
  const prop = o => { PROPS.push(o); o.visible = false; return o; };
  // ---- Grandma's pink sun hat (worn) ----
  const hatMake = () => { const h = grp(); const pk = std(0xff7ac0, { roughness: .6 }); cyl(h, [0, 0, 0], 1.5, 1.5, .1, pk, 28); cyl(h, [0, .42, 0], .78, .72, .8, pk, 22);
    cyl(h, [0, .2, 0], .8, .8, .25, std(0xffffff), 22); for (let i = 0; i < 3; i++) ball(h, [.78, .25, -.3 + i * .3], .18, std([0xffd23a, 0xff3a6a, 0x7ad8ff][i]), [1, 1, 1], 10); return h; };
  ghat = hatMake(); HD(C.gma).add(ghat); ghat.position.set(0, 1.12, 0); ghat.rotation.set(-.08, 0, .06);
  hatTree = prop(hatMake());
  // ---- tree-person builder (a tree that still wears its person's things + a name plaque) ----
  const treeP = (parent, p, { s = 1, trunk = 0x8a5a32, leaf = [0x3f9a3a, 0x55b048, 0x2f8a35], glasses = true, hat = null, scarf = null, name = '', bow = null, seed = 0 } = {}) => {
    const q = grp(p[0], 0, p[2], parent); q.scale.setScalar(s); const tm = std(trunk, { roughness: .9 });
    cyl(q, [0, 3.2, 0], 1.25, .9, 6.4, tm, 14); for (let i = 0; i < 5; i++) { const r = cyl(q, [0, .25, 0], .35, .05, 2.2, tm, 6); r.rotation.set(PI / 2 - .25, 0, 0); r.position.set(Math.sin(i * 1.3) * 1.1, .25, Math.cos(i * 1.3) * 1.1); r.rotation.y = i * 1.3; r.rotation.order = 'YXZ'; }
    for (let i = 0; i < 7; i++) ball(q, [(hash(seed + i) - .5) * 4.6, 8.2 + hash(seed + i * 2) * 2.2, (hash(seed + i * 3) - .5) * 3.4], 2.1 + hash(seed + i * 5) * .9, std(leaf[i % leaf.length]), [1, .9, 1], 14);
    if (glasses) { const gm = std(0x1a1a1a, { roughness: .3 }); for (const sx of [-.42, .42]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.34, .07, 8, 20), gm); r.position.set(sx, 4.9, 1.0); q.add(r);
        const l = new THREE.Mesh(new THREE.CircleGeometry(.3, 18), std(0xcfe8ff, { transparent: true, opacity: .45, roughness: .1 })); l.position.set(sx, 4.9, 1.01); q.add(l); }
      box(.25, .07, .07, gm, 0, 4.92, 1.02, q, false); for (const sx of [-1, 1]) ball(q, [sx * .3, 4.55, 1.0], .07, basic(0x2a1a0a)); const sm = new THREE.Mesh(new THREE.TorusGeometry(.32, .05, 6, 14, PI), basic(0x2a1a0a)); sm.rotation.z = PI; sm.position.set(0, 4.15, 1.0); q.add(sm); }
    if (hat === 'top') { const m = std(0x222228); cyl(q, [0, 10.9, 0], 1.4, 1.4, .15, m, 20); cyl(q, [0, 11.8, 0], .9, .9, 1.8, m, 20); cyl(q, [0, 11.2, 0], .92, .92, .3, std(0xd02a2a), 20); }
    if (hat === 'beanie') { ball(q, [0, 10.7, 0], 1.3, std(0x3a8aff), [1, .8, 1], 16); ball(q, [0, 11.8, 0], .45, std(0xffffff)); }
    if (hat === 'cap') { ball(q, [0, 10.7, 0], 1.25, std(0xff9a1a), [1, .6, 1], 16); box(1.6, .1, 1.2, std(0xff9a1a), 0, 10.6, 1.4, q, false); }
    if (scarf) { const sc = new THREE.Mesh(new THREE.TorusGeometry(1.05, .28, 8, 24), std(scarf)); sc.rotation.x = PI / 2; sc.position.y = 6.0; q.add(sc); box(.5, 1.6, .2, std(scarf), .5, 5.2, 1.0, q, false); }
    if (bow) { for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.ConeGeometry(.5, 1, 4), std(bow)); b.rotation.z = sx * PI / 2; b.position.set(sx * .5, 6.6, 1.0); q.add(b); } ball(q, [0, 6.6, 1.05], .25, std(bow)); }
    if (name) { const pl = plane(1.9, .8, tmat(txt(name, { w: 256, h: 108, bg: '#f4e2b8', fg: '#4a2a10', font: 'bold 44px serif', border: '#7a4a20' }))); pl.position.set(0, 2.0, 1.27); q.add(pl); }
    return q; };
  // ======================= backyard (x=3000) =======================
  g = new THREE.Group(); g.position.set(X0, 0, 0); g.visible = false; scene.add(g);
  { const gt = E.tex('/assets/tex/grass_col.jpg', 30); const m = plane(260, 260, new THREE.MeshStandardMaterial({ map: gt, color: 0x9ed86a, roughness: .95 })); m.rotation.x = -PI / 2; m.position.set(0, 0, -40); m.receiveShadow = true; g.add(m); }
  // Grandma's yellow house behind (back wall faces +z at z=-26), red back door at x=-12, windows, white trim, roof
  box(44, 13, 14, std(0xffd24a, { roughness: .85 }), -6, 6.5, -33, g); { const r = new THREE.Mesh(new THREE.ConeGeometry(30, 9, 4, 1), std(0xd84a3a)); r.rotation.y = PI / 4; r.scale.set(1, 1, .36); r.position.set(-6, 17.4, -33); g.add(r); }
  for (const x of [-22, 2, 12]) { const w = plane(4.2, 4, basic(0xcfeaff)); w.position.set(x, 7.5, -25.98); g.add(w); box(4.8, .4, .4, std(0xffffff), x, 5.3, -25.8, g, false); box(.3, 4, .3, std(0xffffff), x, 7.5, -25.85, g, false); }
  box(3.6, 7.2, .3, std(0xd83a3a), -12, 3.6, -25.9, g); ball(g, [-10.7, 3.6, -25.6], .2, std(0xffd23a, { metalness: .5 })); box(6, .5, 3, std(0xb08a60), -12, .25, -24.4, g);
  const porchBulb = ball(g, [-12, 8, -25.5], .35, basic(0xfff0c0));
  lib.fence(g, -40, -15.5, -22.5, 0xffffff, 2.6); lib.fence(g, -8.5, 40, -22.5, 0xffffff, 2.6);
  for (const x of [-32, -20, 16, 28]) lib.bush(g, [x, 0, -20], 1.3, 1);
  for (let i = 0; i < 26; i++) ball(g, [-30 + hash(i) * 60, .35, -18 + hash(i + 9) * 22], .28, basic([0xff5a8a, 0xffd23a, 0xffffff, 0xb46aff, 0xff9a3a][i % 5]), [1, 1, 1], 8);
  lib.tree(g, [-34, 0, -14], 1.4, 3); lib.tree(g, [32, 0, -12], 1.3, 8); lib.tree(g, [40, 0, -40], 1.6, 11); lib.tree(g, [-46, 0, -44], 1.7, 13);
  // neighbours' houses far behind
  for (let i = 0; i < 6; i++) { const hx = -60 + i * 24; box(14, 10, 10, std([0x7ad0ff, 0xff9ad0, 0x9ae08a, 0xffb46a, 0xb48aff, 0xff7a6a][i]), hx, 5, -62, g); const r = new THREE.Mesh(new THREE.ConeGeometry(10.5, 5, 4), std(0xffffff)); r.position.set(hx, 12.5, -62); r.rotation.y = PI / 4; g.add(r); }
  // GRANDPA RAY: the big oak at (OAK, YZ), wearing his glasses, plaque RAY
  treeP(g, [OAK, 0, YZ], { s: 1.45, trunk: 0x7a4a26, leaf: [0x2f8a35, 0x3f9a3a, 0x4fae42], name: 'RAY', seed: 21 });
  // the dirt patch with the RESERVED sign next to Grandpa (rewatch clue from the first yard shot)
  { const d = new THREE.Mesh(new THREE.CircleGeometry(2.6, 28), std(0x6a4426, { roughness: 1 })); d.rotation.x = -PI / 2; d.position.set(SPOT, .03, YZ); g.add(d);
    for (let i = 0; i < 10; i++) ball(g, [SPOT + (hash(i * 4) - .5) * 4, .1, YZ + (hash(i * 7) - .5) * 4], .25, std(0x5a3418, { roughness: 1 }), [1, .4, 1], 6);
    const s = grp(SPOT + 2.6, 0, YZ + 1.6, g); s.rotation.y = -.35; box(.18, 2.2, .18, std(0x8a5a32), 0, 1.1, 0, s); const p = plane(2.0, 1.0, tmat(txt('RESERVED', { w: 256, h: 128, bg: '#ffffff', fg: '#d02a5a', font: 'bold 50px sans-serif', border: '#ff7ac0' }))); p.position.set(0, 2.3, .1); s.add(p);
    ball(s, [.85, 2.75, .12], .14, basic(0xff3a6a), [1, 1, .4], 8); }
  // treehouse between the two trees (x ~ 1, y 9.5), held by an oak branch; rope ladder
  { const th = grp(1.0, 9.2, YZ, g); const w = std(0xc88a4a, { roughness: .8 });
    box(9, .4, 7, std(0x8a5a32), 0, 0, 0, th); box(4.6, 4, 3.6, w, -.6, 2.2, -1.4, th); const r = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.2, 4), std(0x3a8aff)); r.rotation.y = PI / 4; r.position.set(-.6, 5.3, -1.4); th.add(r);
    for (const [x, z, h] of [[-4.3, 3.3, 1.6], [4.3, 3.3, 1.6], [-4.3, -3.3, 1.6], [4.3, -3.3, 1.6]]) box(.25, h, .25, std(0xffffff), x, h / 2, z, th, false); box(8.6, .2, .2, std(0xffffff), 0, 1.5, 3.3, th, false);
    const win = plane(1.6, 1.4, basic(0xffe6a0)); win.position.set(-1.6, 2.5, .41); th.add(win);
    const fl = plane(1.4, .9, tmat(txt('SAM', { w: 256, h: 160, bg: '#ff4a6a', fg: '#ffffff', font: 'bold 90px sans-serif' }))); fl.position.set(.6, 2.8, .41); th.add(fl);
    for (const sx of [-.4, .4]) box(.08, 9.2, .08, std(0xd8c49a), 3.6 + sx, -4.6, 3.5, th, false); for (let i = 0; i < 8; i++) box(1.0, .14, .2, std(0x8a5a32), 3.6, -1 - i * 1.05, 3.5, th, false);
    const br = cyl(g, [OAK + 2.6, 8.4, YZ], .55, .4, 5.4, std(0x7a4a26), 10); br.rotation.z = -1.25; }
  // GRANDMA-TREE (hidden until the roots line): trunk grows up from the spot, roots spread, arms -> branches, pink blossom canopy
  gtree = grp(SPOT, 0, YZ, g); gtree.visible = false;
  { const tm = std(0x9a6a46, { roughness: .9 });
    gTrunk = cyl(gtree, [0, 4.5, 0], 1.45, 1.05, 9, tm, 16);
    for (let i = 0; i < 7; i++) { const r = grp(0, .2, 0, gtree); r.rotation.y = i / 7 * PI * 2 + .3; const c = cyl(r, [0, 0, 1.6], .45, .08, 3.2, tm, 7); c.rotation.x = PI / 2 - .12; gRoots.push(r); }
    for (const [sx, a] of [[-1, .9], [1, -.7]]) { const b = grp(sx * .9, 7.2, 0, gtree); b.rotation.z = a; const c = cyl(b, [0, 2.4, 0], .45, .22, 4.8, tm, 9); gBranch.push(b); }
    const pinks = [0xff8ac8, 0xffb0dc, 0xff6ab4, 0xffd0ea];
    for (let i = 0; i < 11; i++) { const l = ball(gtree, [(hash(i + 50) - .5) * 7, 9.2 + hash(i + 51) * 3, (hash(i + 52) - .5) * 4], 1.9 + hash(i + 53) * .9, std(pinks[i % 4], { roughness: .75 }), [1, .9, 1], 14); gLeaves.push(l); }
    // glasses (she wears hers too) + plaque ROSA
    const gm = std(0x9a3a7a, { roughness: .3 }); for (const sx of [-.42, .42]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.34, .07, 8, 20), gm); r.position.set(sx, 5.4, 1.32); gtree.add(r); }
    box(.25, .07, .07, gm, 0, 5.42, 1.34, gtree, false); for (const sx of [-1, 1]) ball(gtree, [sx * .3, 5.05, 1.3], .07, basic(0x2a1a0a)); { const sm = new THREE.Mesh(new THREE.TorusGeometry(.32, .05, 6, 14, PI), basic(0x2a1a0a)); sm.rotation.z = PI; sm.position.set(0, 4.65, 1.3); gtree.add(sm); }
    const pl = plane(1.9, .8, tmat(txt('ROSA', { w: 256, h: 108, bg: '#f4e2b8', fg: '#4a2a10', font: 'bold 44px serif', border: '#7a4a20' }))); pl.position.set(0, 2.2, 1.42); gtree.add(pl); }
  // her branch reaching to Grandpa's (grows in the roots line; holds the treehouse afterwards)
  gReach = cyl(g, [0, 0, 0], .5, .3, 1, std(0x9a6a46), 10); gReach.visible = false;
  // the tiny sign for Sam (last line)
  signNY = grp(1.4, 0, YZ + 3.0, g); signNY.visible = false; { box(.14, 1.2, .14, std(0x8a5a32), 0, .6, 0, signNY); const p = plane(1.3, .8, tmat(txt('SAM\nNOT YET', { w: 256, h: 160, bg: '#ffffff', fg: '#2a6ad8', font: 'bold 52px sans-serif', border: '#ffd23a' }))); p.position.set(0, 1.45, .09); signNY.add(p); }
  // fireflies for the night yard
  { const N = 70, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { p[i * 3] = (hash(i) - .5) * 40; p[i * 3 + 1] = 1 + hash(i + 2) * 9; p[i * 3 + 2] = YZ + (hash(i + 4) - .5) * 26; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.userData.base = p.slice();
    fireflies = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xfff07a, size: .35, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); fireflies.visible = false; g.add(fireflies); }
  // ======================= park (tree-people) =======================
  P = lib.park(3800, 0);
  treeP(P.g, [3.7, 0, -12.5], { s: 1.05, hat: 'top', name: 'MR. OLSEN', seed: 3 });
  treeP(P.g, [8, 0, -10], { s: 1.0, leaf: [0xffb0dc, 0xff8ac8], scarf: 0x3a8aff, name: 'AUNT MAY', seed: 7 });
  treeP(P.g, [-15, 0, -4], { s: .95, hat: 'beanie', glasses: false, name: 'BIG TONY', seed: 11 });
  treeP(P.g, [15, 0, -13], { s: 1.1, hat: 'cap', name: 'COACH DEE', seed: 15 });
  treeP(P.g, [-1, 0, -19], { s: 1.15, bow: 0xff3a6a, leaf: [0xffd23a, 0xffb83a], name: 'MISS JUNE', seed: 19 });
  // ======================= bakery =======================
  SH = lib.shop(4200, 0, "PINTO'S BAKERY");
  { const cakeMake = (c1, c2, s = 1) => { const q = grp(); q.scale.setScalar(s); cyl(q, [0, .55, 0], 1.0, 1.0, 1.1, std(c1, { roughness: .5 }), 22); cyl(q, [0, 1.15, 0], 1.04, 1.04, .14, std(c2, { roughness: .4 }), 22);
      for (let i = 0; i < 8; i++) ball(q, [Math.cos(i / 8 * PI * 2) * .82, 1.25, Math.sin(i / 8 * PI * 2) * .82], .13, std(0xffffff), [1, 1, 1], 8); ball(q, [0, 1.42, 0], .2, std(0xd81a3a, { roughness: .3 })); return q; };
    // cake stand on the counter (counter top y=4.1 at local (9, 4))
    const st = grp(SH.x + 9, 4.1, .4, scene); st.visible = false; PROPS.push(st); cyl(st, [0, .6, 0], .2, .2, 1.2, std(0xffffff), 10); cyl(st, [0, 1.2, 0], 1.4, 1.4, .12, std(0xffffff), 20);
    st.add(cakeMake(0xffb0dc, 0xffffff, .9)); st.children[st.children.length - 1].position.y = 1.26;
    cakes.push(st);
    for (const [x, z, c1, c2] of [[9, 7.7, 0x7a3a1a, 0x5a2a0a], [9, 4.3, 0xffe08a, 0xff7ac0]]) { const k = cakeMake(c1, c2, .75); k.position.set(SH.x + x, 4.1, z); prop(k); cakes.push(k); }
    // sign on the counter front: NO CAKE TODAY (shown after he says yes)
    const ns = plane(2.8, 1.2, tmat(txt('NO CAKE\nTODAY :(', { w: 256, h: 128, bg: '#ffffff', fg: '#d02a2a', font: 'bold 44px sans-serif', border: '#d02a2a' }))); ns.position.set(SH.x + 9, 2.4, 8.56); scene.add(ns); prop(ns); cakes.push(ns); }
  // ======================= living room =======================
  LR = lib.livingRoom(4600, 0);
  const calTex = crossed => canvasTex(512, 600, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#ff5a8a'; c.fillRect(0, 0, W, 120);
    c.fillStyle = '#ffffff'; c.font = 'bold 76px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('THIS WEEK', W / 2, 62);
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']; c.font = 'bold 40px sans-serif';
    days.forEach((d, i) => { const x = 90 + (i % 3) * 166, y = 190 + Math.floor(i / 3) * 120; c.fillStyle = '#333'; c.fillText(d, x, y);
      if (crossed) { c.strokeStyle = '#d02a2a'; c.lineWidth = 9; c.beginPath(); c.moveTo(x - 50, y - 38); c.lineTo(x + 50, y + 38); c.moveTo(x + 50, y - 38); c.lineTo(x - 50, y + 38); c.stroke(); } });
    c.fillStyle = '#333'; c.font = 'bold 60px sans-serif'; c.fillText('SUNDAY', W / 2, 432);
    c.strokeStyle = '#ff3a6a'; c.lineWidth = 10; c.beginPath(); c.ellipse(W / 2, 432, 150, 52, 0, 0, 7); c.stroke();
    c.fillStyle = '#ff3a6a'; c.font = 'bold 70px sans-serif'; c.fillText('100 \u2665', W / 2, 520);
    if (crossed) { c.save(); c.translate(395, 520); c.rotate(-.12); c.fillStyle = '#fff27a'; c.fillRect(-110, -62, 220, 124); c.fillStyle = '#7a2a5a'; c.font = 'bold 30px sans-serif';
      c.fillText('SEE YOU', 0, -26); c.fillText('SOON, RAY', 0, 10); c.fillStyle = '#ff3a6a'; c.fillText('\u2665 \u2665', 0, 44); c.restore(); } });
  const calMake = cr => { const m = plane(4.2, 4.9, new THREE.MeshStandardMaterial({ map: calTex(cr), roughness: .7 })); m.position.set(LR.x - 17.7, 7.4, 1.4); m.rotation.y = PI / 2; scene.add(m); return prop(m); };
  calA = calMake(false); calB = calMake(true);
  // ======================= props =======================
  const calSmall = (col, label) => { const q = grp(); box(1.5, 1.8, .12, std(0xffffff), 0, 0, 0, q, false); const p = plane(1.4, 1.7, tmat(txt(label, { w: 128, h: 160, bg: col, fg: '#ffffff', font: 'bold 34px sans-serif' }))); p.position.z = .07; q.add(p); return q; };
  stack = prop(grp()); { const cols = ['#ff5a8a', '#3a8aff', '#3ac85a', '#ff9a1a', '#9a4aff', '#ffd23a', '#ff3a3a']; for (let i = 0; i < 7; i++) { const k = calSmall(cols[i], ['JAN', 'MAY', '2027', 'CATS', 'DOGS', 'JUN', 'OCT'][i]); k.position.set((hash(i) - .5) * .3, i * .26, (hash(i + 3) - .5) * .3); k.rotation.set(-PI / 2, 0, (hash(i * 5) - .5) * .5); stack.add(k); } }
  toothCal = prop(grp()); { box(1.9, 2.3, .14, std(0xffffff), 0, 0, 0, toothCal, false); const p = plane(1.8, 2.2, tmat(canvasTex(180, 220, (c, W, H) => { c.fillStyle = '#7ad0ff'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(45, 40); c.quadraticCurveTo(90, 20, 135, 40); c.quadraticCurveTo(150, 100, 125, 150); c.lineTo(110, 115); c.lineTo(90, 160); c.lineTo(70, 115); c.lineTo(55, 150); c.quadraticCurveTo(30, 100, 45, 40); c.fill();
      c.fillStyle = '#2a4a8a'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.fillText('DR. MOLAR', W / 2, 195); }))); p.position.z = .08; toothCal.add(p); }
  calHeld = prop(calSmall('#ff5a8a', 'DEC'));
  // dentist sign on a street house
  { const s = plane(7, 2.4, tmat(txt('DR. MOLAR - DENTIST', { w: 1024, h: 300, bg: '#ffffff', fg: '#2a6ad8', font: 'bold 96px sans-serif', border: '#7ad0ff' }))); s.position.set(E.houseX(4), 10.5, -20.6); E.street.add(s); }
  lib.decorateStreet();
  // Waffles the dog (golden, floppy ears, red collar)
  dog = prop(grp());
  { const fur = std(0xe8b25a, { roughness: .8 }), wh = std(0xfff2dc, { roughness: .8 }), blk = basic(0x111111), b = grp(0, 0, 0, dog); dog.userData.body = b;
    ball(b, [0, 1.35, 0], .8, fur, [1, .9, 1.75]); ball(b, [0, 1.15, .7], .55, wh, [1, .8, 1]); const head = grp(0, 2.1, 1.35, b); dog.userData.head = head;
    ball(head, [0, 0, 0], .62, fur); ball(head, [0, -.18, .48], .36, wh, [1, .7, 1.1]); ball(head, [0, -.06, .88], .14, blk);
    const jaw = grp(0, -.34, .45, head); ball(jaw, [0, -.05, .15], .27, wh, [1, .4, 1.1]); ball(jaw, [0, -.1, .3], .14, std(0xff6a8a), [1, .3, 1.2]); dog.userData.jaw = jaw;
    for (const s of [-1, 1]) { ball(head, [s * .26, .16, .5], .1, blk); ball(head, [s * .23, .2, .58], .035, basic(0xffffff)); ball(head, [s * .6, -.15, -.05], .3, std(0xb07a32), [.45, 1.3, .8]); }
    const col = new THREE.Mesh(new THREE.TorusGeometry(.5, .1, 6, 16), std(0xd82a2a)); col.position.set(0, 1.75, 1.0); col.rotation.x = 1.2; b.add(col);
    dog.userData.legs = []; for (const [x, z] of [[-.42, .85], [.42, .85], [-.42, -.85], [.42, -.85]]) { const l = grp(x, .8, z, b); cyl(l, [0, -.4, 0], .18, .2, .8, fur, 10); dog.userData.legs.push(l); }
    const tail = grp(0, 1.65, -1.35, b); const tl = cyl(tail, [0, .4, 0], .14, .08, .9, fur, 8); tl.rotation.x = -.5; dog.userData.tail = tail; }
  // mailman's bag + a birthday card
  bag = prop(grp()); { box(1.6, 1.3, .6, std(0x2a4a9a), 0, 0, 0, bag); box(1.66, .5, .66, std(0x3a5ab8), 0, .45, 0, bag, false); const p = plane(.8, .4, tmat(txt('MAIL', { w: 128, h: 64, bg: '#ffffff', fg: '#2a4a9a', font: 'bold 40px sans-serif' }))); p.position.z = .32; bag.add(p); }
  card = prop(grp()); { const p = plane(1.6, 1.1, tmat(txt('HAPPY\n100th!', { w: 256, h: 176, bg: '#ff7ac0', fg: '#ffffff', font: 'bold 54px sans-serif', border: '#ffd23a' }))); card.add(p); }
  // watering can + water drops
  can = prop(grp()); { const m = std(0x3ac8a0, { roughness: .4, metalness: .3 }); cyl(can, [0, 0, 0], .5, .45, 1.0, m, 16); const sp = cyl(can, [0, .1, .75], .08, .14, 1.2, m, 8); sp.rotation.x = 1.0; const h = new THREE.Mesh(new THREE.TorusGeometry(.38, .07, 6, 14, PI), m); h.position.set(0, .45, -.1); h.rotation.y = PI / 2; can.add(h); }
  for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 4), std(0x7ad0ff, { roughness: .1 })); scene.add(d); drops.push(prop(d)); }
  // the plan paper
  paper = prop(plane(2.4, 1.9, tmat(canvasTex(420, 330, (c, W, H) => { c.fillStyle = '#fffbe8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#9ad0ff'; c.lineWidth = 2; for (let i = 1; i < 10; i++) { c.beginPath(); c.moveTo(0, i * 33); c.lineTo(W, i * 33); c.stroke(); }
    c.textAlign = 'center'; c.fillStyle = '#e02a2a'; c.font = 'bold 40px sans-serif'; c.fillText('OPERATION', W / 2, 46); c.fillText('NO BIRTHDAY', W / 2, 90);
    c.fillStyle = '#222'; c.font = 'bold 29px sans-serif'; c.textAlign = 'left'; c.fillText('1. LILY = CALENDARS', 18, 152); c.fillText('2. PINTO = NO CAKE', 18, 202); c.fillText('3. WAFFLES = MAILMAN', 18, 252);
    c.fillStyle = '#ff3a6a'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText('GRANDMA STAYS 99!', W / 2, 304); }))));
  scene.add(paper);
  duck = lib.duck(.5); PROPS.push(duck);
}

export function shots(E) {
  const { THREE, lib, GOLDEN, NIGHT, DAY, show, place, idle, C, cam, LA, RA, LL, RL, HD, ease, lerp, clamp01, hash, scene, camera, pts, hemi, setSun, skyMat, stars, moon, renderer, bloom, street } = E;
  const { kid, gma, lily, pinto, mail } = C; const PI = Math.PI;
  const { cut, cutAt, hero, wideMove, pose, react, speak, hop, anim, walkClip, chestText } = lib; const emote = (c, k, t) => { if (t > 0) lib.emote(c, k, t); };
  const W = (x, y, z) => [X0 + x, y, z];
  const pl = (c, x, z, yaw = 0, y = 0) => place(c, X0 + x, z, yaw, y);
  const attach = (o, parent, p, r = [0, 0, 0]) => { parent.add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; };
  const wm = (t, D, a, b, look, fov = 62) => wideMove(t, D, W(...a), W(...b), W(...look), fov);
  const AGE = { kid: ['10', '#ffe14a'], lily: ['10', '#ffe14a'], pinto: ['47', '#7ad0ff'], mail: ['38', '#7ad0ff'] };
  const ages = (g99 = '99') => { for (const [r, [n, col]] of Object.entries(AGE)) chestText(C[r], n, col); chestText(gma, g99, g99 === '100' ? '#ff3a2a' : '#ff7ad0'); };
  // ---- scenes ----
  const YARD = () => { GOLDEN(); g.visible = true; street.visible = false; E.room.visible = false; E.sky.position.set(X0, 0, 0);
    setSun(0xffc88a, 3.0, W(0, 0, YZ), [-50, 34, 44], 40); hemi.intensity = 1.3; scene.fog = new THREE.Fog(0xffd3a0, 90, 380); };
  const YARD_N = (t) => { NIGHT(); g.visible = true; street.visible = false; E.room.visible = false; E.sky.position.set(X0, 0, 0); stars.position.set(X0, 0, 0); moon.position.set(X0 + 150, 220, -520);
    skyMat.uniforms.top.value.set(0x101e6a); skyMat.uniforms.bot.value.set(0x6a4ab8); scene.fog = new THREE.Fog(0x3a3a88, 100, 300);
    hemi.color.set(0xb0c0ff); hemi.groundColor.set(0x5a7a6a); hemi.intensity = 1.35; setSun(0xd0dcff, 1.8, W(0, 0, YZ), [-30, 50, 40], 36); renderer.toneMappingExposure = 1.08; bloom.strength = .35;
    pts[0].color.set(0xffd08a); pts[0].intensity = 160; pts[0].distance = 30; pts[0].position.set(...W(1, 11, YZ + 5));   // treehouse lantern
    pts[1].color.set(0xfff0c0); pts[1].intensity = 120; pts[1].distance = 30; pts[1].position.set(...W(-12, 8, -22));    // porch light
    pts[3].color.set(0xffe0b0); pts[3].intensity = 120; pts[3].distance = 30; pts[3].position.set(...W(OAK + 4, 5, YZ + 8));   // warm fill on the oak + yard
    pts[2].color.set(0xffa8e0); pts[2].intensity = 40; pts[2].distance = 26; pts[2].position.set(...W(SPOT + 2, 5, YZ + 7)); // pink glow near her spot
    fireflies.visible = true; const Pp = fireflies.geometry.attributes.position, B = fireflies.geometry.userData.base;
    for (let i = 0; i < Pp.count; i++) { Pp.array[i * 3] = B[i * 3] + Math.sin(t * .7 + i) * .8; Pp.array[i * 3 + 1] = B[i * 3 + 1] + Math.sin(t * 1.1 + i * 2) * .5; } Pp.needsUpdate = true; };
  const PARK = () => { GOLDEN(); P.show(); P.light(); setSun(0xffc88a, 3.0, P.w(0, 0, 0), [-50, 34, 44], 40); hemi.intensity = 1.3; scene.fog = new THREE.Fog(0xffd3a0, 90, 380); };
  const BAKERY = () => { DAY(); SH.show(); SH.light(); cakes.forEach(k => k.visible = true); cakes[3].visible = false; };
  const LIVING = (night = false) => { DAY(); LR.show(); LR.light(night ? { I: .8 } : {}); if (night) { hemi.color.set(0xffd8b0); renderer.toneMappingExposure = .95; bloom.strength = .22; } };
  const STREET = () => { GOLDEN(); street.visible = true; E.room.visible = false; setSun(0xffc88a, 3.0, [0, 0, -6], [-50, 34, 44], 60); hemi.intensity = 1.3; };
  const DOG = (p, yaw, t, { run = 0, sitP = 0, wag = 1, bark = 0 } = {}) => { dog.visible = true; dog.position.set(...p); dog.rotation.set(0, yaw, 0); const u = dog.userData;
    u.body.position.y = run ? Math.abs(Math.sin(t * 14)) * .35 : 0; u.body.rotation.x = -sitP * .35;
    u.legs.forEach((l, i) => l.rotation.x = run ? Math.sin(t * 14 + (i % 2 ? PI : 0) + (i > 1 ? PI / 2 : 0)) * .9 : (i > 1 ? sitP * 1.1 : 0));
    u.tail.rotation.z = Math.sin(t * 18) * .6 * wag; u.head.rotation.x = sitP * .3 - bark * .2; u.jaw.rotation.x = bark ? (Math.sin(t * 16) > 0 ? .5 : .05) : .05; };
  const GTREE = k => { // Grandma-tree growth k 0..1 (0 = nothing, 1 = full tree)
    gtree.visible = k > 0; if (k <= 0) return; const kr = clamp01(k / .3), kt = clamp01((k - .28) / .45), kb = clamp01((k - .5) / .35), kl = clamp01((k - .62) / .36);
    gRoots.forEach((r, i) => { r.scale.setScalar(Math.max(.01, ease(clamp01(kr * 1.2 - i * .03)))); });
    gTrunk.scale.set(1, Math.max(.01, ease(kt)), 1); gTrunk.position.y = 4.5 * ease(kt);
    gBranch.forEach(b => { b.visible = kb > 0; b.scale.setScalar(Math.max(.01, ease(kb))); b.position.y = 7.2 * Math.max(.3, ease(kt)); });
    gLeaves.forEach((l, i) => { const s = ease(clamp01(kl * 1.4 - i * .04)); l.visible = s > 0; l.scale.setScalar(Math.max(.01, s)); });
    gtree.children.forEach(ch => { if (ch.isMesh && ch.geometry.type !== 'CylinderGeometry' && ch.geometry.type !== 'SphereGeometry') ch.visible = kt > .75; });
    gtree.children.forEach(ch => { if (ch.isMesh && ch.geometry.type === 'SphereGeometry' && !gLeaves.includes(ch)) ch.visible = kt > .75; }); };
  const REACH = k => { if (k <= 0) return; gReach.visible = true; const a = new THREE.Vector3(...W(SPOT - 1, 8.6, YZ)), b = new THREE.Vector3(...W(lerp(SPOT - 1, -1.5, k), lerp(8.6, 8.95, k), YZ));
    const m = a.clone().add(b).multiplyScalar(.5), L = Math.max(.05, a.distanceTo(b)); gReach.position.copy(m); gReach.scale.set(1, L, 1); gReach.rotation.set(0, 0, Math.atan2(b.y - a.y, b.x - a.x) - PI / 2); };
  const HATTREE = () => { hatTree.visible = true; scene.add(hatTree); hatTree.position.set(...W(SPOT - 1.4, 8.3, YZ + 4.6)); hatTree.rotation.set(.15, 0, .18); };
  const WATER = (t, from) => drops.forEach((d, i) => { const f = ((t * 1.8) + i / drops.length) % 1; d.visible = true; d.position.set(from.x + .25 + f * .7 + (hash(i) - .5) * .2, from.y - f * f * 3.2, from.z + (hash(i + 2) - .5) * .3); });
  const wp = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld); };
  const WORRY = (c, t) => { anim(c, 'Nervously_Look_Around', t); };

  const S = {
    // 1 ---- frame 0: golden park of tree-people (hats, glasses, plaques); Grandma Rosa with a glowing 99, Sam beside her, worried
    hook(t, D) { PARK(); ages(); show(gma, kid); const px = P.x;
      place(gma, px + 2.0, -6.2, .3); anim(gma, 'Happy_Idle', t); gma.face('happy');
      place(kid, px + 5.4, -5.4, -.3); anim(kid, 'Nervously_Look_Around', t, { offset: 1 }); kid.face('worried');
      cutAt(t, D, [.38, .7],
        (u, d) => { emote(kid, 'sweat', u - .2); wideMove(u, d, [px + 1.8, 3.8, 6.4], [px + 2.2, 3.9, 4.6], [px + 3.6, 6.4, -10], 66); },
        (u, d) => { gma.face('grin'); react(gma, u, .1, 'grin'); emote(gma, 'heart', u - .2); hero(u, d, gma, { dist: 4.4, amt: 2.6, yaw: .1, look: 3.5 }); },
        (u, d) => { react(kid, u, .15, 'shock'); emote(kid, '!', u - .15); hero(u, d, kid, { dist: 3.9, amt: 2.6, yaw: -.25, roll: .08 }); }); },
    // 2 ---- her birthday is on Sunday (calendar with SUNDAY circled, 100 heart) -> six days to stop it
    sunday(t, D) { LIVING(); ages(); calA.visible = true; LR.clock(4, 10);
      cutAt(t, D, [.45],
        (u, d) => { const c = calA.position; wideMove(u, d, [c.x + 8.5, c.y - .3, c.z - .6], [c.x + 5.4, c.y - .2, c.z - .2], [c.x, c.y - .2, c.z], 60); },
        (u, d) => { show(kid); place(kid, LR.x - 14.6, .2, PI / 2 + .25); anim(kid, 'Thinking', u); kid.face('worried'); react(kid, u, .2, 'angry'); emote(kid, 'anger', u - .3);
          hero(u, d, kid, { dist: 4.6, amt: 2.4, yaw: .35, roll: -.06, look: 4.4 }); }); },
    // 3 ---- Grandpa Ray is the big oak in our backyard, still wearing his glasses (RESERVED sign already next to him)
    oak(t, D) { YARD(); ages(); show(gma, kid);
      cutAt(t, D, [.36, .68],
        (u, d) => { wm(u, d, [3, 3, 26], [2, 7, 30], [1, 8.5, YZ], 62); },
        (u, d) => { const o = W(OAK, 7.1, YZ + 1.45); wideMove(u, d, [o[0] + .8, o[1] - .4, o[2] + 7], [o[0] + .3, o[1] - .1, o[2] + 4.2], o, 58); },
        (u, d) => { pl(gma, OAK + 1.6, YZ + 3.2, .35); anim(gma, 'Talking_1', u); speak(gma, u, 'happy'); pose(gma, 'point'); LA(gma).rotation.set(-.4, 0, .6); pl(kid, OAK + 5.6, YZ + 4.4, -.15); anim(kid, 'Sad_Idle', u); kid.face('sad');
          emote(gma, 'heart', u - .3); wm(u, d, [OAK + 6, 3.4, YZ + 15], [OAK + 5, 3.8, YZ + 11.5], [OAK + 3, 4.6, YZ + 2], 62); }); },
    // 4 ---- I was not losing Grandma too. So I made a plan. (OPERATION NO BIRTHDAY)
    plan(t, D) { YARD(); ages(); show(kid);
      cutAt(t, D, [.5],
        (u, d) => { pl(kid, 1, YZ + 5, 0); anim(kid, 'Angry', u, { offset: 2 }); kid.face('angry'); react(kid, u, .15, 'angry'); pose(kid, 'crossed');
          hero(u, d, kid, { dist: 3.9, amt: 3, yaw: -.2, roll: .07 }); },
        (u, d) => { pl(kid, 1, YZ + 5, 0); anim(kid, 'Happy_Idle', u); kid.face('smug'); pose(kid, 'hold'); react(kid, u, .1, 'grin'); emote(kid, 'sparkle', u - .2);
          attach(paper, kid.J.Torso, [0, .2, 1.9], [-.35, 0, 0]); kid.root.updateMatrixWorld(true); const p = wp(paper);
          wideMove(u, d, [p.x + .3, p.y + 1.6, p.z + 4.6], [p.x + .1, p.y + .8, p.z + 3.0], [p.x, p.y + .1, p.z], 55); }); },
    // 5 ---- Lily hid every calendar in town. Even the one at the dentist.
    calendars(t, D) { STREET(); ages(); show(lily); const dx = E.houseX(4);
      cutAt(t, D, [.52],
        (u, d) => { walkClip(lily, [dx - 16, -10], [dx - 6, -10], clamp01(u / d), { clip: 'Walking' }); pose(lily, 'hold'); lily.face('grin'); emote(lily, 'note', u - .3);
          attach(stack, lily.J.Torso, [0, -.7, 1.6], [0, 0, 0]); stack.scale.setScalar(.85);
          const p = lily.root.position; wideMove(u, d, [p.x + 7, 3.6, p.z + 1.8], [p.x + 5.2, 3.8, p.z + 1.4], [p.x, 4.2, p.z], 64); },
        (u, d) => { place(lily, dx - 1.2, -15, -.15); anim(lily, 'Happy_Idle', u); pose(lily, 'give'); lily.face('smug'); react(lily, u, .15, 'smug'); emote(lily, 'sparkle', u - .2);
          attach(toothCal, RA(lily), [-.5, -1.6, .6], [PI / 2 - .2, 0, 0]);
          wm(u, d, [dx - 3.2 - X0, 4.8, -9.5], [dx - 2.4 - X0, 5.0, -11.2], [dx - .5 - X0, 5.6, -18], 66); }); },
    // 6 ---- Mister Pinto the baker: forget how to make cake. He cried a little. But he said yes. (duck hidden on the cake stand)
    baker(t, D) { BAKERY(); ages(); show(pinto, kid);
      place(pinto, SH.x + 12.0, 10.6, -PI / 2 + .55); place(kid, SH.x + 6.6, 10.4, PI / 2 - .55);
      duck.visible = true; scene.add(duck); duck.scale.setScalar(.36); duck.position.set(SH.x + 9.25, 4.1 + 1.33, .4 + 1.1); duck.rotation.set(0, .6, 0);
      cutAt(t, D, [.36, .68],
        (u, d) => { anim(kid, 'Talking_2', u); speak(kid, u, 'worried'); anim(pinto, 'Breathing_Idle', u); pinto.face('happy'); react(pinto, u, d * .7, 'shock');
          wideMove(u, d, [SH.x + 9.4, 5.6, 22.5], [SH.x + 9.3, 5.4, 19.5], [SH.x + 9.2, 4.4, 6], 60); },
        (u, d) => { anim(pinto, 'Crying', u); pinto.face('cry'); emote(pinto, 'tears', u); anim(kid, 'Breathing_Idle', u); kid.face('worried');
          hero(u, d, pinto, { dist: 4.2, amt: 2.4, yaw: .2, look: 4.1, h: 3.5 }); },
        (u, d) => { cakes[3].visible = true; anim(pinto, 'Happy_Idle', u); pose(pinto, 'give'); pinto.face('grin'); react(pinto, u, .1, 'grin'); emote(pinto, 'tears', u);
          anim(kid, 'Cheering', u); kid.face('grin'); react(kid, u, .2, 'grin'); emote(kid, 'sparkle', u - .3);
          wideMove(u, d, [SH.x + 9.3, 4.6, 24], [SH.x + 9.3, 5.0, 21.5], [SH.x + 9.3, 4.0, 9], 62); }); },
    // 7 ---- Waffles chased the mailman away every day, so no birthday card could get in
    waffles(t, D) { STREET(); ages(); show(mail); const hx = E.houseX(6);
      cutAt(t, D, [.42],
        (u, d) => { const k = clamp01(u / d); place(mail, hx - 1.5, -11, .2); anim(mail, 'Breathing_Idle', u); mail.face('happy'); attach(card, RA(mail), [-.5, -1.6, .6], [-.3, 0, 0]); RA(mail).rotation.set(-1.3, 0, 0);
          attach(bag, mail.J.Torso, [1.1, -.6, 0], [0, PI / 2, 0]); react(mail, u, d * .45, 'shock'); emote(mail, '!', u - d * .45);
          DOG([hx - 3.5, 0, lerp(-24, -15, ease(k))], .1, u, { run: 1, bark: 1 });
          wideMove(u, d, [hx + 3.5, 4.0, -1], [hx + 2.6, 3.8, -3.5], [hx - 2.5, 3.0, -14], 66); },
        (u, d) => { const k = clamp01(u / d); walkClip(mail, [hx - 1, -8], [hx + 20, -5], k, { clip: 'Running' }); mail.face('shock'); emote(mail, 'sweat', u);
          attach(bag, mail.J.Torso, [1.1, -.6, 0], [0, PI / 2, 0]);
          const m = mail.root.position, dk = clamp01(k - .07); const dxp = lerp(hx - 7, hx + 13.5, ease(dk)), dzp = lerp(-9, -5.7, ease(dk));
          DOG([dxp, 0, dzp], Math.atan2(20.5, 3.3), u, { run: 1, bark: 1 });
          card.visible = true; scene.add(card); const cf = clamp01(u / (d * .8)); card.position.set(hx + lerp(0, 2, cf), lerp(5, .1, cf * cf), -7.5 + cf * 1.5); card.rotation.set(-PI / 2 * cf, cf * 3, 0);
          wideMove(u, d, [m.x + 8, 3.4, m.z + 6.5], [m.x + 7, 3.6, m.z + 5.5], [m.x - 2.5, 2.8, m.z - .5], 64); }); },
    // 8 ---- Grandma didn't notice a thing: every morning she watered the empty dirt next to Grandpa
    water(t, D) { YARD(); ages(); show(gma);
      pl(gma, SPOT - 2.2, YZ + 2.6, .9); anim(gma, 'Happy_Idle', t); gma.face('happy'); pose(gma, 'point'); RA(gma).rotation.set(-1.25, 0, 0);
      attach(can, RA(gma), [0, -2.1, .3], [PI / 2 + .55, 0, 0]); gma.root.updateMatrixWorld(true); WATER(t, wp(can, 0, .4, 1.25));
      cutAt(t, D, [.4, .72],
        (u, d) => { emote(gma, 'note', u - .2); hero(u, d, gma, { dist: 5.2, amt: 2.2, yaw: -.7, look: 3.4 }); },
        (u, d) => { wm(u, d, [SPOT + 1.2, 2.6, YZ + 8], [SPOT + 2.0, 2.0, YZ + 5.6], [SPOT + 2.2, 1.6, YZ + 1.2], 58); },
        (u, d) => { show(kid); pl(kid, .8, YZ + 2.5, .6, 9.4); anim(kid, 'Looking_Around', u); kid.face('sus'); emote(kid, '?', u - .2);
          wm(u, d, [4.5, 10.2, YZ + 13], [4, 11.2, YZ + 10.5], [1, 13, YZ + 2.5], 60); }); },
    // 9 ---- Saturday night: her number still says 99. I thought I'd won.
    saturday(t, D) { LIVING(true); ages(); show(gma); LR.clock(11, 50 + t / D * 9);
      place(gma, LR.x - 14.4, 6.5, PI / 2, 2.85 - 1.08); anim(gma, 'Sitting_Idle', t, { ground: false }); HD(gma).rotation.x = .35; HD(gma).rotation.z = .2; gma.face('blank'); emote(gma, 'zzz', t);
      cutAt(t, D, [.48],
        (u, d) => { hero(u, d, gma, { dist: 6.4, amt: 2.4, yaw: .15, look: 3.4, h: 3.0 }); },
        (u, d) => { show(kid); place(kid, LR.x - 8, 7.5, PI / 2 + .25); anim(kid, 'Cheering', u); kid.face('grin'); react(kid, u, .1, 'grin'); emote(kid, 'sparkle', u - .2);
          hero(u, d, kid, { dist: 4.8, amt: 2.6, yaw: .3, move: 'in', h: 4.0, look: 3.9 }); }); },
    // 10 ---- the clock hit midnight -> 100 (red, HUGE) -> Sam shock
    midnight(t, D) { LIVING(true); show(gma);
      cutAt(t, D, [.4, .7],
        (u, d) => { ages(); LR.clock(11, Math.min(60, 59 + u / (d * .7))); const c = LR.spots.clock; wideMove(u, d, [c[0], c[1] - .3, c[2] + 9], [c[0], c[1] - .1, c[2] + 4.5], c, 55); },
        (u, d) => { ages('100'); place(gma, LR.x - 14.4, 6.5, PI / 2, 2.85 - 1.08); anim(gma, 'Sitting_Idle', u, { ground: false }); gma.face('happy'); HD(gma).rotation.x = -.1;
          const tor = wp(gma.J.Torso, 0, .1, 0); wideMove(u, d, [tor.x + 5.5, tor.y + .2, tor.z + .6], [tor.x + 2.6, tor.y + .1, tor.z + .2], [tor.x, tor.y + .1, tor.z], 60); camera.rotateZ(.08); },
        (u, d) => { ages('100'); show(kid); place(kid, LR.x - 8, 7.5, PI / 2 + .25); anim(kid, 'Terrified', u); kid.face('shock'); react(kid, u, .05, 'shock'); emote(kid, '!', u - .05);
          hero(u, d, kid, { dist: 3.9, amt: 3.2, yaw: -.25, roll: -.11, h: 4.0, look: 4.0 }); }); },
    // 11 ---- I ran outside. Grandma was already standing in the dirt next to Grandpa, smiling.
    run(t, D) { YARD_N(t); ages('100'); show(kid);
      cutAt(t, D, [.45],
        (u, d) => { walkClip(kid, [X0 - 12, -21.5], [X0 - 5, -11], clamp01(u / d), { clip: 'Running' }); kid.face('shock'); emote(kid, 'sweat', u);
          const p = kid.root.position; wm(u, d, [-1, 4.6, -2], [-1.6, 4.4, -4], [p.x - X0 - 1, 3.6, p.z - 3], 64); },
        (u, d) => { show(gma); pl(gma, SPOT, YZ, -.2); anim(gma, 'Happy_Idle', u); gma.face('happy'); react(gma, u, .4, 'grin');
          pl(kid, -1.5, YZ + 7, 1.9); anim(kid, 'Breathing_Idle', u); kid.face('shock');
          hero(u, d, gma, { dist: 6, amt: 3, move: 'out', yaw: -.35, look: 4 }); }); },
    // 12 ---- "Sammy, sweetheart. I've been saving this spot for twenty years."
    spot(t, D) { YARD_N(t); ages('100'); show(gma, kid); pl(gma, SPOT, YZ, -.35); pl(kid, SPOT - 4.2, YZ + 3.8, 2.3);
      cutAt(t, D, [.4, .72],
        (u, d) => { anim(gma, 'Talking', u); speak(gma, u, 'happy'); anim(kid, 'Sad_Idle', u); kid.face('sad');
          hero(u, d, gma, { dist: 4.3, amt: 2.4, yaw: -.25, look: 4.1 }); },
        (u, d) => { kid.root.rotation.y = 1.0; anim(kid, 'Sad_Idle', u); kid.face('cry'); emote(kid, 'tears', u); anim(gma, 'Talking', u + 2); speak(gma, u, 'happy');
          const kp = kid.root.position; pts[4].color.set(0xffe8c8); pts[4].intensity = 90; pts[4].distance = 14; pts[4].position.set(kp.x - 1, 6, kp.z + 4);
          hero(u, d, kid, { dist: 4.2, amt: 2.4, yaw: .15, h: 2.4, look: 4.6 }); },
        (u, d) => { anim(gma, 'Pointing', u); speak(gma, u, 'grin'); anim(kid, 'Sad_Idle', u); kid.face('sad');
          wm(u, d, [SPOT + 6, 4, YZ + 13], [SPOT + 4.5, 4.4, YZ + 10.5], [SPOT, 4, YZ], 62); }); },
    // 13 ---- feet -> roots, arms -> branches, reaching for Grandpa's (one continuous growth over the line)
    roots(t, D) { YARD_N(t); ages('100'); const k = clamp01(t / (D * .95)); GTREE(k); REACH(clamp01((k - .7) / .3));
      const gv = k < .7; if (gv) { show(gma); pl(gma, SPOT, YZ, 0); pose(gma, 'armsUp', t, ease(clamp01(k / .4))); gma.face('happy'); emote(gma, 'sparkle', t - .3); }
      if (k > .6) HATTREE();
      cutAt(t, D, [.33, .64],
        (u, d) => { wm(u, d, [SPOT + 1.5, 1.2, YZ + 7], [SPOT + 1, 1.6, YZ + 5.2], [SPOT, 1.0, YZ], 60); },
        (u, d) => { wm(u, d, [SPOT + 2, 3.4, YZ + 11], [SPOT + 1.6, 4.4, YZ + 13], [SPOT, 6.5, YZ], 64); },
        (u, d) => { show(kid); pl(kid, 0, YZ + 9, PI - .1); anim(kid, 'Surprised', u); kid.face('shock'); HD(kid).rotation.x = -.35;
          wm(u, d, [1.5, 4, YZ + 21], [1.5, 6, YZ + 27], [1.5, 8.5, YZ], 62); }); },
    // 14 ---- she was never scared of a hundred: she was the one counting down (calendar crossed off + SEE YOU SOON, RAY)
    counting(t, D) { LIVING(); calB.visible = true; LR.clock(9, 0);
      cutAt(t, D, [.5],
        (u, d) => { const c = calB.position; wideMove(u, d, [c.x + 7.5, c.y - .4, c.z - .4], [c.x + 3.4, c.y - 1.2, c.z - 1.0], [c.x, c.y - 1.4, c.z - .8], 58); },
        (u, d) => { ages('100'); show(kid); place(kid, LR.x - 14.6, .2, PI / 2 + .25); anim(kid, 'Breathing_Idle', u); kid.face('shock'); react(kid, u, d * .45, 'happy'); emote(kid, 'tears', u); if (u > d * .45) emote(kid, 'heart', u - d * .45);
          hero(u, d, kid, { dist: 4.4, amt: 2.2, yaw: .35, look: 4.4 }); }); },
    // 15 ---- now my treehouse sits between them, and they hold it up together (golden day)
    together(t, D) { YARD(); ages('100'); GTREE(1); REACH(1); HATTREE(); show(kid, lily);
      pl(kid, .8, YZ + 2.5, .1, 9.4); anim(kid, 'Waving', t); kid.face('grin'); emote(kid, 'heart', t - .4);
      pl(lily, -1.5, YZ + 4.5, .3); anim(lily, 'Waving_1', t); lily.face('happy');
      DOG(W(2.2, 0, YZ + 6.4), .4, t, { wag: 1 });
      cutAt(t, D, [.55],
        (u, d) => { wm(u, d, [1, 4, YZ + 30], [1.5, 7.5, YZ + 24], [1.5, 8.2, YZ], 62); },
        (u, d) => { hero(u, d, kid, { dist: 4.5, amt: 2.4, yaw: .25, h: 2.6, look: 4.4 }); }); },
    // 16 ---- the tiny sign SAM / NOT YET -> Sam -> duck on Grandma-tree's branch by her hat (reveal), loops into line 1
    last(t, D) { YARD(); ages('100'); GTREE(1); REACH(1); HATTREE(); signNY.visible = true;
      cutAt(t, D, [.34, .62],
        (u, d) => { const s = W(1.4, 1.45, YZ + 3.3); wideMove(u, d, [s[0] + .6, s[1] + .6, s[2] + 6], [s[0] + .2, s[1] + .2, s[2] + 2.6], s, 55); },
        (u, d) => { show(kid); pl(kid, 1.9, YZ + 6.0, .15); anim(kid, 'Surprised', u); kid.face('shock'); react(kid, u, .1, 'shock'); emote(kid, '!', u - .1); if (u > d * .6) { kid.face('grin'); }
          hero(u, d, kid, { dist: 3.8, amt: 2.4, yaw: .35, h: 2.8, look: 4.3 }); },
        (u, d) => { show(kid); pl(kid, 1.2, YZ + 6.5, -.1); anim(kid, 'Laughing', u); kid.face('grin'); emote(kid, 'heart', u - .3);
          duck.visible = true; scene.add(duck); duck.scale.setScalar(.8); const hp = hatTree.position; duck.position.set(hp.x + .05, hp.y + .82, hp.z + .1); duck.rotation.set(.15, -.25, .18);
          // a little branch the duck sits on
          wideMove(u, d, [hp.x + 2.4, hp.y - .6, hp.z + 9], [hp.x + 1.3, hp.y + .5, hp.z + 5.4], [hp.x, hp.y + .7, hp.z], 52); }); },
  };
  const clean = () => { PROPS.forEach(o => { if (o.parent !== scene && o !== calA && o !== calB) scene.add(o); o.visible = false; });
    gtree.visible = false; gReach.visible = false; signNY.visible = false; g.visible = false; fireflies.visible = false; stars.position.set(0, 0, 0); moon.position.set(-250, 260, -560);
    duck.scale.setScalar(.5); Object.values(C).forEach(c => { c.noUnclip = false; }); };
  return Object.fromEntries(Object.entries(S).map(([k, f]) => [k, (t, D) => { clean(); f(t, D); }]));
}
