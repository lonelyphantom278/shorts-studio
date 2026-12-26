// Story: in this world kids grade their parents every Friday; three F's and the parent goes back to the Parent Store.
// Max's dad has two F's (burnt pancakes, bad jokes). Friday plan: best friend Omar passes perfect pancakes through the window, Grandma Pearl writes
// jokes inside the cereal box, Pickles the dog laughs at everything. The Inspector (too-wide smile, RETURNS clipboard) passes Dad, then asks
// "How's the boy?" — "Way better than the last one." The family photo shows another boy; Max finds a return tag on his own back: kids are graded on Mondays.
// Duck: hidden on a shelf in the Parent Store (store), revealed on top of Max's burnt pancake stack (last).
// Sets: lib.livingRoom (4600) = the house, lib.shop (5000) = PARENT STORE with boxed dads.
export const cast = { max: 'red', dad: 'dad', gran: 'mrsclaus', omar: 'kai', insp: 'principal' };
let LR, ST, dog, card, clip, clipTex = {}, tag, pan, burnt = [], stackB, stackG, cereal, pen, paper, photo, treat, smoke = [], haha, duck, boxDads = [], bite;

export async function setup(E) {
  const { THREE, scene, std, basic, box, canvasTex, lib, C, HD, RA, LA, hash, loadAvatar, faceImgs } = E; const PI = Math.PI;
  // ambient occlusion (hi quality) must not see sprites (emotes), or they render as black squares
  const ao = E.composer.passes.find(p => p.overrideVisibility);
  if (ao) { const o = ao.overrideVisibility.bind(ao); ao.overrideVisibility = function () { o(); this.scene.traverse(obj => { if (obj.isSprite) obj.visible = false; }); }; }
  LR = lib.livingRoom(4600, 0); ST = lib.shop(5000, 0, 'PARENT STORE');
  const ball = lib.ball, cyl = lib.cyl;
  const grp = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const pic = (w, h, mat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.castShadow = false; return m; };
  const tmat = (tx, o = {}) => new THREE.MeshStandardMaterial({ map: tx, roughness: .6, side: THREE.DoubleSide, ...o });
  // ---------------- the Inspector: tall, too-wide grin, staring eyes ----------------
  C.insp.body.scale.setScalar(1.22);
  const face = open => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    for (const ex of [88, 168]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, 92, 24, 27, 0, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#111'; g.stroke();
      g.fillStyle = '#111'; g.beginPath(); g.arc(ex + (ex < 128 ? 4 : -4), 96, 8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 1, 92, 3, 0, 7); g.fill(); }
    g.lineWidth = 6; g.strokeStyle = '#111'; g.beginPath(); g.moveTo(62, 58); g.lineTo(110, 66); g.moveTo(194, 58); g.lineTo(146, 66); g.stroke();
    const mh = open ? 62 : 34; g.fillStyle = open ? '#5a0a14' : '#fff'; g.beginPath(); g.moveTo(14, 140); g.quadraticCurveTo(128, 150 + mh * 1.9, 242, 140); g.quadraticCurveTo(128, 168, 14, 140); g.fill();
    g.fillStyle = '#fff'; g.strokeStyle = '#222'; g.lineWidth = 2.5;
    for (let i = 0; i < 15; i++) { const x = 26 + i * 14.6, k = 1 - Math.pow((x - 128) / 118, 2); const top = 143 + k * 9;   // upper teeth
      g.beginPath(); g.moveTo(x - 6.5, top); g.lineTo(x + 6.5, top); g.lineTo(x, top + 8 + k * (open ? 14 : 12)); g.closePath(); g.fill(); g.stroke();
      if (open) { const bot = 150 + k * (mh * 1.9 - 4); g.beginPath(); g.moveTo(x - 6.5, bot); g.lineTo(x + 6.5, bot); g.lineTo(x, bot - 8 - k * 10); g.closePath(); g.fill(); g.stroke(); } }
    g.lineWidth = 6; g.strokeStyle = '#111'; g.beginPath(); g.moveTo(14, 140); g.quadraticCurveTo(128, 168, 242, 140); if (!open) { g.moveTo(14, 140); g.quadraticCurveTo(128, 150 + mh * 1.9, 242, 140); } g.stroke();
    return c; };
  faceImgs.wide = face(false); faceImgs.wideO = face(true);
  // ---------------- texts ----------------
  const cardTex = canvasTex(512, 480, (c, W, H) => { c.fillStyle = '#fffdf2'; c.fillRect(0, 0, W, H); c.strokeStyle = '#3a7ad8'; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14);
    c.fillStyle = '#3a7ad8'; c.fillRect(7, 7, W - 14, 92); c.fillStyle = '#fff'; c.font = 'bold 58px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('REPORT CARD', W / 2, 54);
    c.fillStyle = '#222'; c.font = 'bold 50px sans-serif'; c.fillText('DAD', W / 2, 140); c.textAlign = 'left'; c.font = 'bold 44px sans-serif';
    [['PANCAKES', 'F'], ['JOKES', 'F'], ['HUGS', 'A+']].forEach(([k, v], i) => { const y = 222 + i * 86; c.fillStyle = '#222'; c.fillText(k, 36, y); c.strokeStyle = '#ccc'; c.lineWidth = 3; c.beginPath(); c.moveTo(36, y + 34); c.lineTo(W - 36, y + 34); c.stroke();
      c.fillStyle = v === 'F' ? '#e01e1e' : '#1ea04a'; c.font = 'bold 76px sans-serif'; c.textAlign = 'center'; c.fillText(v, 410, y + 2); if (v === 'F') { c.strokeStyle = '#e01e1e'; c.lineWidth = 7; c.beginPath(); c.arc(410, y, 44, 0, 7); c.stroke(); }
      c.textAlign = 'left'; c.font = 'bold 44px sans-serif'; }); });
  card = pic(3.0, 2.8, tmat(cardTex)); card.visible = false; scene.add(card);
  const clipPage = (lines, red) => canvasTex(384, 512, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = red || '#d01818'; c.fillRect(0, 0, W, 120); c.fillStyle = '#fff'; c.font = 'bold 72px sans-serif'; c.fillText(lines[0], W / 2, 64);
    lines.slice(1).forEach((l, i) => { c.fillStyle = '#222'; c.font = 'bold 54px sans-serif'; c.fillText(l, W / 2, 190 + i * 92); });
    c.strokeStyle = '#ddd'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(30, 232 + i * 92); c.lineTo(W - 30, 232 + i * 92); c.stroke(); } });
  clipTex.returns = clipPage(['RETURNS', 'DAD', 'BURNS FOOD', 'BAD JOKES']); clipTex.grades = clipPage(['RETURNS', 'PANCAKES  A', 'JOKES  A', 'DAD: KEEP']); clipTex.monday = clipPage(['MONDAY', 'KIDS', 'MAX', '?'], '#7a3ad8');
  clip = grp(); { box(2.0, 2.7, .12, std(0x8a5a32), 0, 0, 0, clip); const pg = pic(1.8, 2.4, tmat(clipTex.returns)); pg.position.z = .07; clip.add(pg); clip.userData.page = pg;
    box(.8, .3, .2, std(0xc8c8d0, { metalness: .7, roughness: .3 }), 0, 1.3, .1, clip, false); } clip.visible = false;
  E.setClip = k => { clip.userData.page.material.map = clipTex[k]; clip.userData.page.material.needsUpdate = true; };
  tag = pic(.95, .8, tmat(canvasTex(256, 216, (c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d01818'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8);
    c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 56px sans-serif'; c.fillText('MAX', W / 2, 52); c.font = 'bold 34px sans-serif'; c.fillText('30-DAY', W / 2, 112); c.fillStyle = '#d01818'; c.fillText('RETURN', W / 2, 160);
    c.fillStyle = '#111'; c.beginPath(); c.arc(W / 2, 20, 7, 0, 7); c.fill(); })));
  C.max.J.Torso.add(tag); tag.position.set(0, .45, -.53); tag.rotation.set(0, PI, .08);   // always on Max's back: the rewatch clue
  // ---------------- pancakes, pan, smoke, plates ----------------
  const pancake = (g, y, burntP) => { const m = cyl(g, [0, y, 0], .78, .8, .2, std(burntP ? 0x1c1612 : 0xe8a850, { roughness: burntP ? .9 : .6 }), 20); return m; };
  const plate = (g) => { cyl(g, [0, .06, 0], 1.3, 1.15, .12, std(0xffffff, { roughness: .3 }), 24); };
  stackB = grp(); plate(stackB); for (let i = 0; i < 5; i++) { const p = pancake(stackB, .25 + i * .21, true); p.rotation.set((hash(i) - .5) * .12, i, (hash(i + 2) - .5) * .12); } stackB.visible = false;
  stackG = grp(); plate(stackG); for (let i = 0; i < 5; i++) pancake(stackG, .25 + i * .21, false); box(.45, .3, .45, std(0xfff27a), 0, 1.38, 0, stackG); cyl(stackG, [0, 1.2, 0], .7, .72, .05, std(0x9a4a10, { roughness: .2 }), 20); stackG.visible = false;
  pan = grp(); { const m = std(0x2a2a30, { metalness: .5, roughness: .4 }); box(.22, 1.3, .16, std(0x5a3a22), 0, -1.95, 0, pan); const d = cyl(pan, [0, -3.3, .1], .95, .85, .25, m, 20); d.rotation.x = PI / 2;
    const b = cyl(pan, [0, -3.3, .3], .7, .7, .14, std(0x141010, { roughness: .9 }), 18); b.rotation.x = PI / 2; pan.userData.cake = b; } pan.visible = false;
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), new THREE.MeshStandardMaterial({ color: 0x5a5a5a, transparent: true, opacity: .5, roughness: 1, depthWrite: false })); s.visible = false; scene.add(s); smoke.push(s); }
  bite = pancake(grp(), 0, true); bite.parent.visible = false; bite = bite.parent;
  // ---------------- cereal box with Grandma's jokes, pen, plan paper ----------------
  cereal = grp(); { const front = canvasTex(256, 360, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ff5a3a'); gr.addColorStop(1, '#ffb02a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = '#a0280a'; c.strokeText('CRUNCH', W / 2, 70); c.fillText('CRUNCH', W / 2, 70); c.strokeText('O\'S', W / 2, 126); c.fillText('O\'S', W / 2, 126);
      for (let i = 0; i < 9; i++) { c.fillStyle = ['#ffe23a', '#7ad85a', '#5ab8ff'][i % 3]; c.beginPath(); c.arc(40 + (i % 3) * 88, 190 + (i / 3 | 0) * 52, 22, 0, 7); c.fill(); c.fillStyle = '#ff7a3a'; c.beginPath(); c.arc(40 + (i % 3) * 88, 190 + (i / 3 | 0) * 52, 9, 0, 7); c.fill(); } });
    const back = canvasTex(256, 360, (c, W, H) => { c.fillStyle = '#fff6dc'; c.fillRect(0, 0, W, H); c.fillStyle = '#ff5a3a'; c.fillRect(0, 0, W, 50); c.fillStyle = '#fff'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText('JOKES', W / 2, 36);
      c.fillStyle = '#2a3ad8'; c.font = 'italic bold 26px sans-serif'; ['Why did the', 'pancake cry?', 'It was', 'flipped out!', '', 'love,', 'Grandma P.'].forEach((l, i) => c.fillText(l, W / 2, 96 + i * 38));
      c.fillStyle = '#ff3a6a'; c.font = '40px sans-serif'; c.fillText('♥', W / 2 + 80, 330); });
    const side = std(0xff8a2a); const mats = [side, side, side, side, tmat(front), tmat(back)];
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.3, .55), mats); m.castShadow = true; cereal.add(m); } cereal.visible = false;
  pen = grp(); { const m = cyl(pen, [0, 0, 0], .06, .06, 1.0, std(0x3a5ad8), 8); m.rotation.x = PI / 2; } pen.visible = false;
  paper = pic(2.8, 2.1, tmat(canvasTex(400, 300, (c, W, H) => { c.fillStyle = '#f4ead0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#9ad0ff'; c.lineWidth = 2; for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(0, i * 34); c.lineTo(W, i * 34); c.stroke(); }
    c.textAlign = 'center'; c.fillStyle = '#e02a2a'; c.font = 'bold 44px sans-serif'; c.fillText('OPERATION', W / 2, 52); c.fillText('SAVE DAD', W / 2, 100);
    c.fillStyle = '#222'; c.font = 'bold 30px sans-serif'; c.textAlign = 'left'; c.fillText('1. OMAR = PANCAKES', 24, 160); c.fillText('2. GRANDMA = JOKES', 24, 204); c.fillText('3. PICKLES = HA HA', 24, 248);
    c.strokeStyle = '#1ea04a'; c.lineWidth = 6; for (const y of [150, 194, 238]) { c.beginPath(); c.moveTo(340, y); c.lineTo(352, y + 12); c.lineTo(376, y - 14); c.stroke(); } })));
  paper.visible = false; scene.add(paper); paper.material.color.set(0xb8b8b8);
  // ---------------- the family photo (Dad, Grandma and a boy who is NOT Max) ----------------
  photo = grp(); { const tx = canvasTex(400, 300, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fd8ff'); gr.addColorStop(1, '#e8f6ff'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      c.fillStyle = '#7ad05a'; c.fillRect(0, 230, W, 70);
      const fig = (x, h, shirt, legs, hair, hairStyle) => { const s = h / 150; c.fillStyle = legs; c.fillRect(x - 22 * s, 230 - 50 * s, 20 * s, 50 * s); c.fillRect(x + 2 * s, 230 - 50 * s, 20 * s, 50 * s);
        c.fillStyle = shirt; c.fillRect(x - 24 * s, 230 - 100 * s, 48 * s, 52 * s); c.fillRect(x - 40 * s, 230 - 100 * s, 15 * s, 48 * s); c.fillRect(x + 25 * s, 230 - 100 * s, 15 * s, 48 * s);
        c.fillStyle = '#f2c79a'; c.fillRect(x - 16 * s, 230 - 134 * s, 32 * s, 32 * s); c.fillStyle = hair; if (hairStyle === 'bun') { c.beginPath(); c.arc(x, 230 - 136 * s, 18 * s, 0, 7); c.fill(); } else c.fillRect(x - 17 * s, 230 - 140 * s, 34 * s, 12 * s);
        c.fillStyle = '#111'; c.fillRect(x - 8 * s, 230 - 122 * s, 4 * s, 4 * s); c.fillRect(x + 4 * s, 230 - 122 * s, 4 * s, 4 * s); c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.arc(x, 230 - 114 * s, 6 * s, .2, PI - .2); c.stroke(); };
      fig(110, 175, '#9a9a9a', '#2a3a5a', '#7a4a2a'); fig(300, 160, '#d83030', '#d83030', '#f4f4f4', 'bun'); fig(205, 118, '#8a3ad8', '#2a3a5a', '#111');
      c.fillStyle = '#ff3a6a'; c.font = 'bold 28px sans-serif'; c.textAlign = 'center'; c.fillText('OUR FAMILY ♥', W / 2, 282); });
    box(2.5, 1.95, .12, std(0xd8a040, { metalness: .3, roughness: .4 }), 0, 0, 0, photo); const p = pic(2.2, 1.65, new THREE.MeshStandardMaterial({ map: tx, roughness: .4 })); p.position.z = .07; photo.add(p);
    box(.1, 1.2, .8, std(0x8a5a32), 0, -.35, -.4, photo, false); }
  LR.g.add(photo); photo.position.set(-16.85, 6.75, -3.15); photo.rotation.set(0, PI / 2, 0); photo.rotation.order = 'YXZ'; photo.rotation.x = -.08;
  // ---------------- PARENT STORE: boxed dads in a row, KIDS AISLE sign, the hidden duck ----------------
  const labels = [['SUPER DAD', '$99', '#3a7ad8'], ['FUN DAD', '$49', '#ff5a8a'], ['CHEF DAD', '$79', '#ff9a2a'], ['COOL DAD', '$89', '#5ac86a']];
  const avs = ['gary', 'dad_rain', 'pizza_guy', 'fogg'];
  for (let i = 0; i < 4; i++) { const bx = grp(-11 + i * 4.3, 0, 2.5, ST.g); const [nm, price, col] = labels[i];
    const back = pic(3.8, 7.2, tmat(canvasTex(256, 480, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, col); gr.addColorStop(1, '#ffffff'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 10; k++) { c.beginPath(); c.arc(hash(k + i * 9) * W, hash(k * 3 + i) * H, 18 + hash(k) * 20, 0, 7); c.fill(); } })));
    back.position.set(0, 3.6, -1.15); bx.add(back);
    const sideM = std(new THREE.Color(col).getHex(), { roughness: .5 }); box(.2, 7.2, 2.4, sideM, -1.9, 3.6, 0, bx); box(.2, 7.2, 2.4, sideM, 1.9, 3.6, 0, bx); box(4, .3, 2.4, sideM, 0, .15, 0, bx);
    const head = pic(4, 1.3, tmat(lib.txt(nm, { w: 512, h: 160, bg: col, fg: '#ffffff', font: 'bold 92px sans-serif' }))); head.position.set(0, 7.85, 1.21); bx.add(head); box(4, 1.3, 2.4, sideM, 0, 7.85, 0, bx);
    const pt = pic(1.3, .8, tmat(lib.txt(price, { w: 192, h: 120, bg: '#ffe23a', fg: '#d01818', font: 'bold 76px sans-serif', border: '#d01818' }))); pt.position.set(1.15, .9, 1.25); pt.rotation.z = -.15; bx.add(pt);
    const gl = pic(3.6, 7, new THREE.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: .16, roughness: .05, metalness: .2, depthWrite: false })); gl.position.set(0, 3.6, 1.22); bx.add(gl);
    const a = await loadAvatar(avs[i]); bx.add(a.root); a.root.position.set(0, .3, -.2); a.root.rotation.y = 0; a.face('grin'); LA(a).rotation.z = .12; RA(a).rotation.z = -.12; boxDads.push(a); }
  { const s = lib.sign('KIDS AISLE  →', { w: 512, h: 128, bg: '#8a3ad8', fg: '#ffffff', font: 'bold 64px sans-serif', pw: 5, ph: 1.25 }); ST.g.add(s); s.position.set(7.5, 10.2, -8); cyl(ST.g, [6, 11.8, -8], .04, .04, 2.2, std(0x444444)); cyl(ST.g, [9, 11.8, -8], .04, .04, 2.2, std(0x444444)); }
  { const s = lib.sign('RETURNS', { w: 512, h: 128, bg: '#d01818', fg: '#ffffff', font: 'bold 80px sans-serif', pw: 3.6, ph: .9 }); ST.g.add(s); s.position.set(9, 6.4, 8.6); }
  // ---------------- Pickles the dachshund ----------------
  dog = grp(); dog.visible = false;
  { const fur = std(0xb8702e, { roughness: .8 }), blk = basic(0x111111), pink = std(0xff7a9a), b = grp(0, 0, 0, dog); dog.userData.body = b;
    ball(b, [0, 1.25, 0], .62, fur, [1, .9, 2.6]); const head = grp(0, 1.7, 1.75, b); dog.userData.head = head;
    ball(head, [0, 0, 0], .55, fur); const snout = grp(0, -.12, .55, head); ball(snout, [0, 0, 0], .3, fur, [1, .7, 1.4]); ball(snout, [0, .1, .43], .12, blk);
    const jaw = grp(0, -.2, .45, head); ball(jaw, [0, -.05, .1], .26, fur, [1, .45, 1.2]); dog.userData.jaw = jaw; dog.userData.tongue = ball(jaw, [0, .02, .25], .15, pink, [1, .35, 1.4]);
    for (const s of [-1, 1]) { ball(head, [s * .24, .14, .42], .1, blk); ball(head, [s * .2, .18, .5], .035, basic(0xffffff)); const ear = ball(head, [s * .5, -.15, -.05], .3, std(0x6a3418), [.45, 1.2, .8]); ear.rotation.z = s * .2; }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(.5, .1, 8, 18), std(0x3a8ad8)); collar.position.set(0, 1.45, 1.35); collar.rotation.x = .3; b.add(collar);
    dog.userData.legs = []; for (const [x, z] of [[-.35, 1.1], [.35, 1.1], [-.35, -1.1], [.35, -1.1]]) { const l = grp(x, .9, z, b); cyl(l, [0, -.4, 0], .15, .17, .8, fur, 10); dog.userData.legs.push(l); }
    const tail = grp(0, 1.4, -1.6, b); cyl(tail, [0, .35, 0], .06, .13, .8, fur, 8); tail.rotation.x = -.7; dog.userData.tail = tail; }
  haha = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 128, (c, W, H) => { c.font = 'bold 76px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#111'; c.strokeText('HA HA!', W / 2, H / 2); c.fillStyle = '#ffe23a'; c.fillText('HA HA!', W / 2, H / 2); }), depthTest: true }));
  haha.visible = false; scene.add(haha);
  treat = grp(); { const m = std(0xf4e4c0); box(.7, .2, .2, m, 0, 0, 0, treat); for (const s of [-1, 1]) for (const z of [-1, 1]) ball(treat, [s * .38, 0, z * .1], .13, m); } treat.visible = false;
  duck = lib.duck(.6);
}

export function shots(E) {
  const { THREE, lib, DAY, show, place, idle, sit, C, cam, LA, RA, LL, RL, HD, ease, lerp, clamp01, hash, scene, camera } = E;
  const { max, dad, gran, omar, insp } = C; const PI = Math.PI;
  const { cutAt, glide, shotOn, pose, react, speak, hop, walkTo } = lib; const emote = (c, k, t) => { if (t > 0) lib.emote(c, k, t); };
  const L = (x, y, z) => LR.w(x, y, z), SW = (x, y, z) => ST.w(x, y, z);
  const ROOM = (h = 7, m = 52) => { DAY(); LR.show(); LR.light(); LR.clock(h, m); LR.door.rotation.y = 0; };
  const STORE = () => { DAY(); ST.show(); ST.light(); };
  const pl = (c, x, z, yaw = 0, y = 0) => place(c, LR.x + x, LR.z + z, yaw, y);
  const seat = (c, s) => { place(c, s[0], s[2], s[3], s[1]); sit(c); };
  const cl = (t, D, a, b, look, fov = 50) => glide(t, D, L(...a), L(...b), L(...look), fov);
  const wp = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld); };
  const attach = (o, parent, p, r = [0, 0, 0]) => { parent.add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; };
  const iface = (t, talking) => insp.face(talking && Math.sin(t * 19) + Math.sin(t * 12.3) > .1 ? 'wideO' : 'wide');
  const CARD = c => attach(card, c.J.Torso, [0, -.75, 1.75]);
  const CLIP = (k, c = insp) => { E.setClip(k); attach(clip, c.J.Torso, [.15, -.35, 1.45], [-.45, 0, 0]); };
  const PAN = (c, t) => { attach(pan, RA(c), [-.5, 0, 0]); RA(c).rotation.set(-1.45, 0, .05); const p = wp(pan.userData.cake);
    smoke.forEach((s, i) => { const f = ((t * .55) + i / smoke.length) % 1; s.visible = true; s.position.set(p.x + Math.sin(i * 2.3 + t) * .4 * f, p.y + .3 + f * 3.2, p.z + Math.cos(i * 1.7) * .4 * f); s.scale.setScalar(.35 + f * 1.1); s.material.opacity = .55 * (1 - f); }); };
  const SMOKE_AT = (p, t) => smoke.forEach((s, i) => { const f = ((t * .55) + i / smoke.length) % 1; s.visible = true; s.position.set(p[0] + Math.sin(i * 2.3 + t) * .4 * f, p[1] + .3 + f * 2.6, p[2] + Math.cos(i * 1.7) * .4 * f); s.scale.setScalar(.3 + f * .9); s.material.opacity = .5 * (1 - f); });
  const DOG = (p, yaw, t, { laugh = 0, roll = 0, sitP = 0 } = {}) => { dog.visible = true; dog.position.set(...p); dog.rotation.set(0, yaw, 0); const u = dog.userData;
    u.body.rotation.set(-sitP * .45, 0, roll); u.body.position.y = sitP * .15 + (roll ? .3 : 0);
    u.tail.rotation.z = Math.sin(t * 16) * .7; u.legs.forEach((l, i) => l.rotation.x = (roll ? Math.sin(t * 14 + i * 1.7) * .9 : 0) + (i < 2 ? -sitP * .1 : sitP * 1.0));
    u.head.rotation.set(-laugh * (.35 + Math.abs(Math.sin(t * 11)) * .25) + sitP * .35, 0, Math.sin(t * 2) * .1); u.jaw.rotation.x = laugh * (.35 + Math.abs(Math.sin(t * 11)) * .45); };
  const HAHA = (t, k = 1) => { const hp = wp(dog.userData.head); haha.visible = true; haha.position.set(hp.x + .4, hp.y + 1.0 + Math.sin(t * 8) * .1, hp.z); haha.scale.set(1.8 * k, .9 * k, 1); };
  const hipH = c => pose(c, 'hipHands');

  const S = {
    // 1 ---- frame 0: Max holds Dad's report card (two red F's) in the bright morning living room; Dad behind with a smoking burnt pancake. Then the PARENT STORE.
    hook(t, D) { cutAt(t, D, [.56],
      (u, d) => { ROOM(); show(max, dad); pl(max, 3.0, 7.2, -.08); pose(max, 'hold'); CARD(max); max.face('smug'); react(max, u, 1.5, 'worried'); emote(max, 'sweat', u - 1.5);
        pl(dad, 0.6, 1.8, .35); PAN(dad, u); dad.face('happy'); react(dad, u, .9, 'grin'); HD(dad).rotation.y = -.2;
        cl(u, d, [2.2, 5.6, 18.5], [2.3, 5.4, 16.6], [2.0, 4.2, 3.5], 50); },
      (u, d) => { STORE(); boxDads.forEach((a, i) => a.face(i % 2 ? 'grin' : 'happy'));
        glide(u, d, SW(-4.5, 5.2, 13), SW(-4.5, 5.8, 19), SW(-4.5, 5.4, -4), 55); }); },
    // 2 ---- "My dad already had two. Pancakes, F. Jokes, F."
    card(t, D) { ROOM(); cutAt(t, D, [.38, .7],
      (u, d) => { show(max); pl(max, 3.6, 7.2, 0); pose(max, 'hold'); CARD(max); max.face('worried'); const p = wp(card);
        glide(u, d, [p.x + .3, p.y + .5, p.z + 5.2], [p.x + .2, p.y + .4, p.z + 4.4], [p.x, p.y - .1, p.z], 50); },
      (u, d) => { show(dad); pl(dad, -1.2, -1.5, .35); PAN(dad, u + 1); dad.face('grin'); react(dad, u, .45, 'worried'); emote(dad, 'sweat', u - .45);
        shotOn(u, d, dad, { dist: 8, yaw: -.35, h: 6.6, look: 4.3 }); },
      (u, d) => { show(dad, max); pl(dad, -1.2, -1.5, .6); pose(dad, 'talk', u); speak(dad, u, 'grin'); pl(max, 3.0, 1.8, -1.0); pose(max, 'facepalm'); max.face('sus'); react(max, u, .15, 'sus');
        cl(u, d, [1.0, 5.4, 12.5], [1.1, 5.3, 11.3], [1.0, 3.9, .2], 50); }); },
    // 3 ---- the Parent Store: dads in boxes on shelves, still smiling. Duck hidden on top of the middle shelf.
    store(t, D) { STORE(); duck.visible = true; duck.position.set(...SW(-5.9, 8.5, 2.9)); duck.rotation.set(0, .5, 0); cutAt(t, D, [.33, .7],
      (u, d) => { show(max); walkTo(max, [ST.x + 1.5, ST.z + 10], [ST.x + 1.5, ST.z + 6.5], u / d); max.face('worried'); HD(max).rotation.y = .35;
        glide(u, d, SW(1.5, 4.6, 24), SW(1.5, 4.5, 21), SW(-3, 3.8, 0), 55); },
      (u, d) => { boxDads.forEach(a => a.face('grin')); const x = lerp(-9, -1, ease(u / d)); glide(u, d, SW(-10, 5.6, 11.5), SW(-1.5, 5.8, 11.5), SW(-5.5 + (u / d) * 4, 5.6, 0), 50); },
      (u, d) => { boxDads[1].face('grin'); boxDads[1].root.rotation.y = 0; const p = wp(HD(boxDads[1]), 0, 1.2, 0);
        glide(u, d, [p.x + .2, p.y + .1, p.z + 6], [p.x + .1, p.y, p.z + 3.8], [p.x, p.y - .2, p.z], 50); }); },
    // 4 ---- "But he's my dad. Burnt pancakes and all. I wasn't trading him."
    love(t, D) { ROOM(); cutAt(t, D, [.6],
      (u, d) => { show(dad, max); seat(dad, LR.spots.seatB); seat(max, LR.spots.seatA); stackB.visible = true; stackB.position.set(...L(2, 3.55, .9)); SMOKE_AT(L(2, 4.4, .9), u);
        pose(dad, 'give', u); dad.face('grin'); HD(dad).rotation.y = .5; max.face('neutral'); react(max, u, .7, 'happy'); emote(max, 'heart', u - .7); HD(max).rotation.y = -.4;
        cl(u, d, [2, 7.2, 9.4], [2, 7.0, 8.4], [2, 4.4, -1.6], 50); },
      (u, d) => { show(max); pl(max, 3, 6.5, -.15); pose(max, 'crossed'); max.face('neutral'); react(max, u, .2, 'angry'); emote(max, 'anger', u - .2);
        shotOn(u, d, max, { dist: 8.5, yaw: .2, h: 4.4, look: 4 }); }); },
    // 5 ---- "So on Friday morning, I had a plan." (OPERATION SAVE DAD)
    plan(t, D) { ROOM(); cutAt(t, D, [.5],
      (u, d) => { paper.visible = true; paper.position.set(...L(2, 3.39, 1.8)); paper.rotation.set(-PI / 2, 0, 0);
        show(max); seat(max, LR.spots.seatA); pose(max, 'point'); RA(max).rotation.x = -1.0; max.face('smug');
        const p = paper.position; glide(u, d, [p.x, p.y + 5.5, p.z + 3.2], [p.x, p.y + 4.6, p.z + 2.6], [p.x, p.y, p.z - .1], 50); },
      (u, d) => { paper.visible = true; paper.position.set(...L(2, 3.39, 1.8)); paper.rotation.set(-PI / 2, 0, 0);
        show(max); seat(max, LR.spots.seatA); pose(max, 'think', u); max.face('smug'); react(max, u, .25, 'grin'); emote(max, 'sparkle', u - .25);
        shotOn(u, d, max, { dist: 8, yaw: .3, h: 4.6, look: 3.4 }); }); },
    // 6 ---- Omar passes perfect pancakes through the window
    omar(t, D) { ROOM(); cutAt(t, D, [.36, .7],
      (u, d) => { show(omar); pl(omar, 5, -15.4, 0, 2.2); pose(omar, 'give'); omar.face('grin'); react(omar, u, .3, 'grin'); emote(omar, 'sparkle', u - .3);
        attach(stackG, omar.J.Torso, [0, -.55, 2.0]); stackG.scale.setScalar(.95);
        cl(u, d, [5.2, 6.9, -5.5], [5.1, 6.9, -7.2], [5, 6.5, -14], 50); },
      (u, d) => { show(omar, max); pl(omar, 5, -15.4, 0, 2.2); pose(omar, 'give'); omar.face('happy');
        walkTo(max, [LR.x + 6.5, LR.z - 5], [LR.x + 5.2, LR.z - 10.4], u / (d * .6)); max.root.rotation.y = PI; const got = u > d * .62; if (got) pose(max, 'give');
        max.face(got ? 'grin' : 'happy'); if (got) emote(max, 'sparkle', u - d * .62);
        if (got) attach(stackG, max.J.Torso, [0, -.55, 1.9]); else attach(stackG, omar.J.Torso, [0, -.55, 2.0]);
        cl(u, d, [13, 6.5, -2.5], [12.4, 6.4, -3.2], [5, 5.4, -11.5], 50); },
      (u, d) => { show(dad, max); seat(dad, LR.spots.seatB); dad.face('neutral'); react(dad, u, .55, 'shock'); emote(dad, '!', u - .55); HD(dad).rotation.y = .3;
        stackG.visible = true; stackG.position.set(...L(5.6, 3.55, 1.4)); stackG.scale.setScalar(1);
        pl(max, 6.3, 3.6, -1.9); pose(max, 'point', u); RA(max).rotation.x = -1.1; max.face('smug'); react(max, u, .2, 'smug');
        cl(u, d, [4.5, 6.2, 10.5], [4.5, 6.0, 9.2], [4.6, 3.9, 0], 50); }); },
    // 7 ---- Grandma Pearl writes new jokes inside the cereal box
    gran(t, D) { ROOM(); cutAt(t, D, [.5],
      (u, d) => { show(gran); seat(gran, LR.spots.seatL); pose(gran, 'hold'); gran.face('smug'); react(gran, u, .55, 'grin'); emote(gran, 'note', u - .55);
        attach(cereal, gran.J.Torso, [.1, -.15, 1.7], [-.25, PI, 0]); attach(pen, RA(gran), [-.5, -1.6, .3], [0, 0, 0]); RA(gran).rotation.x = -1.35 + Math.sin(u * 14) * .06;
        shotOn(u, d, gran, { dist: 7.5, yaw: .35, h: 4.6, look: 3.0 }); },
      (u, d) => { show(dad, gran); seat(dad, LR.spots.seatB); pose(dad, 'hold'); attach(cereal, dad.J.Torso, [0, -.1, 1.7], [-.15, PI, 0]); speak(dad, u, 'grin'); HD(dad).rotation.x = .15;
        seat(gran, LR.spots.seatL); gran.face('smug'); HD(gran).rotation.set(0, .3, .15); emote(gran, 'sparkle', u - .4);
        cl(u, d, [3.0, 5.4, 8.2], [3.1, 5.3, 7.2], [2.6, 4.2, -1], 50); }); },
    // 8 ---- Pickles learns to laugh at everything
    dog(t, D) { ROOM(); cutAt(t, D, [.45],
      (u, d) => { show(max); pl(max, -5, 6, PI / 2); pose(max, 'kneel'); RA(max).rotation.x = -1.3; max.face('happy'); react(max, u, .3, 'grin');
        attach(treat, RA(max), [-.5, -1.75, .2], [0, 0, 0]); DOG(L(-1.6, 0, 6.2), -PI / 2, u, { sitP: 1 });
        cl(u, d, [-3.4, 4.6, 16.5], [-3.4, 4.4, 15.2], [-3.5, 2.8, 6], 50); },
      (u, d) => { show(max); pl(max, -5.4, 6, PI / 2 - .3); pose(max, 'cheer', u); max.face('grin'); emote(max, 'note', u);
        DOG(L(-1.6, 0, 6.2), -PI / 2 + .5, u, { laugh: 1, sitP: 1 }); HAHA(u, Math.min(1, u * 4));
        cl(u, d, [-2, 4.4, 14], [-2.1, 4.2, 12.8], [-3.0, 3.0, 6], 50); }); },
    // 9 ---- 8:00 sharp, knock at the front door
    knock(t, D) { ROOM(8, 0); cutAt(t, D, [.45],
      (u, d) => { const c = LR.spots.clock; glide(u, d, [c[0] - .4, c[1] - .2, c[2] + 5.2], [c[0] - .3, c[1] - .1, c[2] + 4.2], [c[0], c[1], c[2]], 50); },
      (u, d) => { LR.door.rotation.y = Math.abs(Math.sin(u * 26)) * .03 * (Math.sin(u * 5) > 0 ? 1 : 0); show(max, dad);
        pl(max, 8, 4, PI / 2 + .25); max.face('worried'); react(max, u, .1, 'shock'); emote(max, '!', u - .1); pose(max, 'scared', u);
        pl(dad, 6, -.8, PI / 2); dad.face('worried'); react(dad, u, .25, 'shock'); emote(dad, 'sweat', u - .25);
        cl(u, d, [2, 6, 11], [2.6, 5.8, 9.8], [14, 4.4, -2], 50); }); },
    // 10 ---- the Inspector at the door: too-wide smile, RETURNS clipboard
    insp(t, D) { ROOM(8, 1); show(insp); pose(insp, 'hold'); CLIP('returns'); insp.face('wide'); cutAt(t, D, [.36, .7],
      (u, d) => { LR.door.rotation.y = 1.6 * ease(u / (d * .6)); pl(insp, 20.2, -2, -PI / 2); HD(insp).rotation.z = Math.sin(u * 1.5) * .06;
        LR.door.rotation.y = 1.6 * ease(u / (d * .45)); cl(u, d, [7.5, 6.0, -7.5], [9.5, 6.0, -7], [19.6, 5.8, -2], 50); },
      (u, d) => { LR.door.rotation.y = 1.6; pl(insp, 20.2, -2, -PI / 2); HD(insp).rotation.z = .12 * ease(u / d);
        const p = wp(HD(insp), 0, 1.3, 0); glide(u, d, [p.x - 6.5, p.y + .2, p.z + 1.2], [p.x - 4.4, p.y + .1, p.z + .7], [p.x, p.y, p.z], 50); },
      (u, d) => { LR.door.rotation.y = 1.6; pl(insp, 20.2, -2, -PI / 2); const p = wp(clip.userData.page);
        glide(u, d, [p.x - 4.6, p.y + 1.4, p.z + .6], [p.x - 3.8, p.y + 1.2, p.z + .4], [p.x, p.y, p.z], 50); }); },
    // 11 ---- Pancakes A, Jokes A, Pickles laughs so hard he falls over
    grades(t, D) { ROOM(8, 3); LR.door.rotation.y = 1.6; cutAt(t, D, [.34, .67],
      (u, d) => { show(insp, dad); pl(insp, 8.0, -4.5, -.94); pose(insp, 'hold'); CLIP('grades'); insp.face('wide'); HD(insp).rotation.x = .25;
        seat(dad, LR.spots.seatB); dad.face('worried'); react(dad, u, .55, 'happy'); emote(dad, 'sparkle', u - .55); stackG.visible = true; stackG.position.set(...L(4, 3.55, .6));
        cl(u, d, [6.0, 6.4, 13], [6.2, 6.2, 11.8], [6.0, 4.4, 1.0], 50); },
      (u, d) => { show(insp, dad); pl(insp, 8.0, -4.5, -.94); pose(insp, 'hold'); CLIP('grades'); iface(u, true); HD(insp).rotation.z = Math.sin(u * 9) * .08;
        seat(dad, LR.spots.seatB); pose(dad, 'hold'); attach(cereal, dad.J.Torso, [0, -.1, 1.7], [-.15, PI, 0]); speak(dad, u, 'grin');
        cl(u, d, [3.0, 5.8, 11], [3.3, 5.6, 9.8], [5.8, 4.4, 1.0], 50); },
      (u, d) => { show(max); pl(max, 4.4, 8.2, -.4); pose(max, 'cheer', u); max.face('grin'); react(max, u, .5, 'grin'); emote(max, 'note', u - .5);
        const k = clamp01((u - .35) / .35); DOG(L(-1.2, 0, 7.8), .9 - k * .4, u, { laugh: 1, roll: k * PI * .55, sitP: 1 - k }); HAHA(u, 1);
        cl(u, d, [-0.8, 4.4, 16.5], [-0.8, 4.2, 15.2], [-1.0, 2.6, 8], 50); }); },
    // 12 ---- "Then he smiled at Dad. 'Last question. How's the boy?'"
    ask(t, D) { ROOM(8, 4); LR.door.rotation.y = 1.6; show(insp, dad, max); pl(insp, 8.0, -4.5, -.94); pose(insp, 'hold'); CLIP('grades');
      seat(dad, LR.spots.seatB); pl(max, 1.2, 5.0, 2.74); idle(max, t); max.face('happy'); cutAt(t, D, [.38],
      (u, d) => { insp.face('wide'); insp.J.Torso.rotation.x = .2 * ease(u / d); HD(insp).rotation.z = .1; dad.face('happy'); react(dad, u, .3, 'grin');
        cl(u, d, [5.6, 6.2, 12.5], [5.8, 6.0, 11.2], [6.0, 4.4, 1.2], 50); },
      (u, d) => { iface(u, u > .1); insp.J.Torso.rotation.x = .2; HD(insp).rotation.set(.1, -.3, .14); dad.face('worried');
        const p = wp(HD(insp), 0, 1.3, 0); glide(u, d, [p.x - 4.0, p.y + .3, p.z + 3.0], [p.x - 3.2, p.y + .2, p.z + 2.4], [p.x, p.y - .3, p.z], 50); }); },
    // 13 ---- "Dad looked at me for a long time. 'Honestly? Way better than the last one.'"
    answer(t, D) { ROOM(8, 5); LR.door.rotation.y = 1.6; show(dad, max, insp); seat(dad, LR.spots.seatB); pl(max, 1.2, 5.0, 2.74); pl(insp, 8.0, -4.5, -.94); pose(insp, 'hold'); CLIP('grades'); insp.face('wide');
      cutAt(t, D, [.45],
      (u, d) => { HD(dad).rotation.y = -.75 * ease(u / .6); dad.face('neutral'); max.face('happy'); react(max, u, .9, 'grin'); emote(max, 'heart', u - .9);
        cl(u, d, [2.4, 6.0, 13], [2.5, 5.8, 11.8], [2.8, 4.0, 1.0], 50); },
      (u, d) => { HD(dad).rotation.y = -.5; speak(dad, u, 'grin'); pose(dad, 'shrug', u); max.face('grin'); react(max, u, d * .8, 'shock'); emote(max, '!', u - d * .8);
        shotOn(u, d, dad, { dist: 8.5, yaw: -.35, h: 5.4, look: 3.3 }); }); },
    // 14 ---- "The last one. On the shelf was our family photo. Dad, Grandma, and a boy who wasn't me."
    photo(t, D) { ROOM(8, 6); cutAt(t, D, [.22, .6],
      (u, d) => { show(max); pl(max, 4.8, 6.4, .7); max.face('shock'); pose(max, 'scared', u); emote(max, '!', u);
        shotOn(u, d, max, { dist: 9, yaw: -.1, h: 4.6, look: 4.3, push: 2.2 }); },
      (u, d) => { show(max, gran); walkTo(max, [LR.x - 8, LR.z + 2.5], [LR.x - 12.6, LR.z - 1.6], u / (d * .7)); max.face('worried');
        pl(gran, -9.5, -6.5, .5); gran.face('sad'); pose(gran, 'hold', u, .5); HD(gran).rotation.y = -.5;
        cl(u, d, [-3.5, 7, 9], [-4.5, 6.8, 7.5], [-15, 5.4, -3], 50); },
      (u, d) => { const p = wp(photo); glide(u, d, [p.x + 4.6, p.y + .5, p.z + .4], [p.x + 2.9, p.y + .15, p.z + .1], [p.x, p.y - .05, p.z + .05], 50); }); },
    // 15 ---- "Then I found the tag on my back. Kids get graded on Mondays."
    tag(t, D) { ROOM(8, 7); LR.door.rotation.y = 1.6; cutAt(t, D, [.48],
      (u, d) => { show(max); pl(max, -10.5, 1, PI - .2); const k = ease(u / (d * .5)); RA(max).rotation.set(2.6 * k, 0, -.25 * k); LA(max).rotation.set(0, 0, .15); HD(max).rotation.y = .9 * k;
        max.face('worried'); react(max, u, d * .55, 'shock'); emote(max, 'sweat', u - d * .55);
        const p = wp(tag); glide(u, d, [p.x - .9, p.y + .8, p.z + 4.4], [p.x - .8, p.y + .6, p.z + 3.6], [p.x, p.y, p.z], 50); },
      (u, d) => { show(max, insp); pl(insp, 13.5, -2, -.91); pose(insp, 'hold'); CLIP('monday'); iface(u, false); HD(insp).rotation.z = .14; pose(insp, 'wave', u); LA(insp).rotation.z = 2.4 + Math.sin(u * 5) * .2;
        pl(max, 9, 1.5, 1.4); max.face('shock'); pose(max, 'scared', u); react(max, u, .1, 'cry'); emote(max, 'tears', u);
        cl(u, d, [11.2, 5.8, 13.5], [11.3, 5.6, 12.2], [11.2, 4.8, -.3], 50); }); },
    // 16 ---- "So now I eat every burnt pancake, and I laugh at every joke. Because in this world..." duck on the pancakes; Inspector at the window
    last(t, D) { ROOM(8, 30); cutAt(t, D, [.34, .66],
      (u, d) => { show(max, dad); seat(max, LR.spots.seatA); seat(dad, LR.spots.seatB); stackB.visible = true; stackB.position.set(...L(0, 3.55, .7)); SMOKE_AT(L(0, 4.5, .7), u);
        RA(max).rotation.set(-2.1 + Math.sin(u * 6) * .08, 0, .15); attach(bite, RA(max), [-.5, -1.85, .45], [PI / 2, 0, 0]); bite.scale.setScalar(.75);
        max.face('grin'); emote(max, 'sweat', u); dad.face('happy'); react(dad, u, .4, 'grin'); emote(dad, 'heart', u - .4); HD(dad).rotation.y = .45;
        cl(u, d, [1.4, 6.3, 8.6], [1.4, 6.2, 7.6], [1.4, 4.4, -1.4], 50); },
      (u, d) => { show(max, dad, gran); seat(max, LR.spots.seatA); seat(dad, LR.spots.seatB); seat(gran, LR.spots.seatL); pose(dad, 'talk', u); speak(dad, u, 'grin');
        pose(max, 'cheer', u); max.face('grin'); HD(max).rotation.x = -.2 + Math.sin(u * 13) * .08; emote(max, 'sweat', u); gran.face('sad'); HD(gran).rotation.y = .4;
        DOG(L(6, 0, 5.5), -.4, u, { laugh: 1, sitP: 1 }); HAHA(u, .8); stackB.visible = true; stackB.position.set(...L(0, 3.55, .7));
        cl(u, d, [2.5, 6.4, 13], [2.5, 6.2, 11.8], [2, 3.6, 1], 50); },
      (u, d) => { show(max, insp); seat(max, LR.spots.seatA); max.face('grin'); RA(max).rotation.set(-.6, 0, -.2); LA(max).rotation.set(-.6, 0, .2); HD(max).rotation.x = Math.sin(u * 13) * .05; emote(max, 'sweat', u);
        stackB.visible = true; stackB.position.set(...L(.4, 3.55, 1.6)); duck.visible = true; duck.scale.setScalar(.75); duck.position.set(...L(.4, 4.62, 1.6)); duck.rotation.set(0, .35, 0);
        pl(insp, 5, -15.0, 0, 1.4); pose(insp, 'wave', u); LA(insp).rotation.z = 2.3 + Math.sin(u * 4) * .25; insp.face('wide'); HD(insp).rotation.z = .12;
        cl(u, d, [1.0, 6.0, 9.0], [.9, 5.8, 7.6], [1.4, 5.1, -4], 50); }); },
  };
  // every shot starts clean
  const clean = () => { dog.visible = false; haha.visible = false; smoke.forEach(s => s.visible = false); duck.visible = false; duck.scale.setScalar(.6);
    for (const o of [card, clip, pan, stackB, stackG, cereal, pen, treat, bite]) { scene.add(o); o.visible = false; o.scale.setScalar(1); }
    paper.visible = false; insp.J.Torso.rotation.set(0, 0, 0); };
  return Object.fromEntries(Object.entries(S).map(([k, f]) => [k, (t, D) => { clean(); f(t, D); }]));
}
