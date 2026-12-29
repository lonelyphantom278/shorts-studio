import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { makeLib } from './lib.js';
// quality: ?q=hi -> 1.5x supersampling (smooth edges), ambient occlusion (contact shadows in corners/under objects), soft shadows
const HQ = new URLSearchParams(location.search).get('q') === 'hi';
const PR = HQ ? 1.5 : 1;

const W = 720, H = 1280;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(PR);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 1500);
const composer = new EffectComposer(renderer); composer.setPixelRatio(PR);
composer.addPass(new RenderPass(scene, camera));
let gtao = null;
if (HQ) { gtao = new GTAOPass(scene, camera, W * PR, H * PR); gtao.blendIntensity = 1.0;
  gtao.updateGtaoMaterial({ radius: 1.6, distanceExponent: 1.5, thickness: 2, scale: 1 }); composer.addPass(gtao);
  renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
// depth of field like the popular videos (Çınar 2026-12-28): the background goes soft behind the character the camera looks at.
// cam() sets the focus to the distance of its target; window.DOF = 0 turns it off for a shot (e.g. wide town shots), 1 = normal, 2 = strong.
const bokeh = new BokehPass(scene, camera, { focus: 8, aperture: 0.0016, maxblur: 0.012 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.55, 0.45, 0.88); composer.addPass(bloom);
composer.addPass(new OutputPass());
// colour grade: a bit more saturation and contrast, warm highlights, soft vignette (the "Roblox YouTube" look)
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.18 }, con: { value: 1.13 }, vig: { value: .38 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, con, vig; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.299,.587,.114));
      c.rgb = mix(vec3(l), c.rgb, sat); c.rgb = (c.rgb - .5) * con + .5; c.rgb *= vec3(1.02, 1.0, .97);
      vec2 d = vUv - .5; d.x *= .75; c.rgb *= 1. - vig * smoothstep(.25, .75, length(d)); gl_FragColor = vec4(clamp(c.rgb, 0., 1.), c.a); }` });
composer.addPass(grade);

// ---------------- helpers ----------------
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = x => Math.max(0, Math.min(1, x));
const ease = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
const v3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0, ...o });
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z);
  m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
}
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const loader = new THREE.TextureLoader();
function tex(url, rep = 1) { const t = loader.load(url); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t; }
// surf('pavers', rx, ry, tint): textured, relief-mapped surface from tools/make_textures.py (pavers, brick, cobble, planks, siding, shingles, tiles)
const _surf = {};
function surf(name, rx = 1, ry = 1, tint = 0xffffff, o = {}) {
  const key = name + rx + '_' + ry; if (!_surf[key]) { const a = tex(`/assets/tex/${name}_col.jpg`), n = loader.load(`/assets/tex/${name}_nrm.png`);
    n.wrapS = n.wrapT = THREE.RepeatWrapping; n.anisotropy = 8; for (const t of [a, n]) t.repeat.set(rx, ry); _surf[key] = [a, n]; }
  const [a, n] = _surf[key]; return new THREE.MeshStandardMaterial({ map: a, normalMap: n, normalScale: new THREE.Vector2(1.2, 1.2), color: tint, roughness: 0.85, ...o });
}
const loadImg = url => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = url; });

// ---------------- avatars (real Roblox R6 meshes from the engine) ----------------
const FACE_NAMES = ['angry', 'blank', 'cry', 'grin', 'happy', 'neutral', 'sad', 'shock', 'smug', 'sus', 'talk', 'worried', 'laugh', 'scared', 'focus', 'love'];
const faceImgs = {};
function geo(p) {
  const n = p.verts.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  p.verts.forEach((v, i) => { pos[i * 3] = -v[0]; pos[i * 3 + 1] = v[1]; pos[i * 3 + 2] = -v[2]; });
  p.normals.forEach((v, i) => { nor[i * 3] = -v[0]; nor[i * 3 + 1] = v[1]; nor[i * 3 + 2] = -v[2]; });
  p.uvs.forEach((v, i) => { uv[i * 2] = v[0]; uv[i * 2 + 1] = 1 - v[1]; });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(p.faces.flat()); return g;
}
const cv = p => new THREE.Vector3(-p[0], p[1], -p[2]);
// Hair must never hide the face (Çınar 2026-12-28, the afro/bangs covered the eyes and the smile): any head accessory that reaches above
// the head (hair, hats) gets a hole where the face is: fragments inside the face box in front of the head are discarded.
// Glasses, beards and moustaches stay below the head top, so they are kept as they are.
function clearFace(m, head) {
  head.geometry.computeBoundingBox(); m.geometry.computeBoundingBox();
  const hb = head.geometry.boundingBox, ab = m.geometry.boundingBox, w = hb.max.x - hb.min.x, h = hb.max.y - hb.min.y, cz = (hb.min.z + hb.max.z) / 2;
  if (ab.max.y < hb.max.y - .05 * h) return;   // not hair/hat
  const fmin = new THREE.Vector3(hb.min.x + .16 * w, hb.min.y + .22 * h, cz), fmax = new THREE.Vector3(hb.max.x - .16 * w, hb.min.y + .80 * h, cz + 50);
  m.material.onBeforeCompile = sh => {
    sh.uniforms.fzMin = { value: fmin }; sh.uniforms.fzMax = { value: fmax };
    sh.vertexShader = 'varying vec3 vObjP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vObjP = position;');
    sh.fragmentShader = 'uniform vec3 fzMin; uniform vec3 fzMax; varying vec3 vObjP;\n' + sh.fragmentShader.replace('void main() {',
      'void main() {\n if (all(greaterThan(vObjP, fzMin)) && all(lessThan(vObjP, fzMax))) discard;');
  };
  m.material.customProgramCacheKey = () => 'clearFace';
  m.castShadow = true;
}
async function loadAvatar(name) {
  const d = await (await fetch(`/assets/avatars/${name}/avatar.json`)).json();
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const bodyTex = tex(`/assets/avatars/${name}/body.png`); bodyTex.wrapS = bodyTex.wrapT = THREE.ClampToEdgeWrapping; bodyTex.repeat.set(1, 1);
  const bodyMat = new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.62 });
  const skin = d.parts.Head.color; const skinCss = `rgb(${skin.map(c => Math.round(c * 255)).join(',')})`;
  const ownFace = await loadImg(`/assets/avatars/${name}/face.png`);
  const headCanvas = document.createElement('canvas'); headCanvas.width = headCanvas.height = 256;
  const headTex = new THREE.CanvasTexture(headCanvas); headTex.colorSpace = THREE.SRGBColorSpace;
  const headMat = new THREE.MeshStandardMaterial({ map: headTex, roughness: 0.6 });
  const joints = {}, meshes = {};
  const order = Object.keys(d.parts).sort((a, b) => (d.parts[a].parent === null ? -1 : 1));
  for (const pn of order) {
    const p = d.parts[pn];
    const mesh = new THREE.Mesh(geo(p), pn === 'Head' ? headMat : bodyMat); mesh.castShadow = true; mesh.receiveShadow = true;
    const j = new THREE.Group();
    if (p.parent === null) { j.position.set(0, 3, 0); body.add(j); j.add(mesh); }
    else { joints[p.parent].add(j); j.position.copy(cv(p.pivot)); mesh.position.copy(cv(p.center).sub(cv(p.pivot))); j.add(mesh); }
    joints[pn] = j; meshes[pn] = mesh;
  }
  for (const a of d.accessories) {
    let mat;
    if (a.texture) { const t = tex(`/assets/avatars/${name}/${a.texture}`); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1, 1);
      mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, color: new THREE.Color(...a.tint), alphaTest: 0.3, side: THREE.DoubleSide }); }
    else mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(...a.tint), roughness: 0.6 });
    const m = new THREE.Mesh(geo(a), mat); m.castShadow = true; meshes[a.part].add(m);
    if (a.part === 'Head') clearFace(m, meshes.Head);
  }
  let cur = null;
  const ch = {
    name, root, body, J: joints, cur: null,
    face(k = 'own') {
      if (cur === k) return; cur = k;
      const g = headCanvas.getContext('2d'); g.fillStyle = skinCss; g.fillRect(0, 0, 256, 256);
      const s = 256 * (window.FACE_SCALE || 1.0), o = (256 - s) / 2; g.drawImage(k === 'own' ? faceImgs.happy : faceImgs[k], o, o, s, s); headTex.needsUpdate = true;
    },
  };
  ch.face('own');
  return ch;
}
// pose helpers (arms: rotation.x negative = forward/up)
function reset(c) {
  for (const k in c.J) c.J[k].rotation.set(0, 0, 0);
  c.body.position.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.root.scale.set(1, 1, 1); c.root.visible = true;
}
function place(c, x, z, yaw = 0, y = 0) { c.root.position.set(x, y, z); c.root.rotation.y = yaw; }
const LA = c => c.J['Left Arm'], RA = c => c.J['Right Arm'], LL = c => c.J['Left Leg'], RL = c => c.J['Right Leg'], HD = c => c.J['Head'];
function walk(c, ph, amp = 0.8) { const s = Math.sin(ph); LA(c).rotation.x = s * amp; RA(c).rotation.x = -s * amp; LL(c).rotation.x = -s * amp; RL(c).rotation.x = s * amp; }
function run(c, ph) { walk(c, ph, 1.25); c.body.position.y = Math.abs(Math.cos(ph)) * 0.35; c.J.Torso.rotation.x = 0.12; }
function idle(c, t, k = 1) { LA(c).rotation.z = 0.04 * k; RA(c).rotation.z = -0.04 * k; HD(c).rotation.y = Math.sin(t * 0.8) * 0.07 * k; c.body.position.y = Math.sin(t * 2.2) * 0.025; }
function bedPose(c, k) { // k=0 lying in bed, k=1 sitting up (room bed at x=4)
  c.root.position.set(4, 0, 400 - 7 + lerp(2.6, 0.6, k)); c.root.rotation.y = 0;
  c.body.rotation.x = lerp(-Math.PI / 2, 0, k); c.body.position.y = lerp(3.05, 0.75, k);
  LL(c).rotation.x = RL(c).rotation.x = -Math.PI / 2 * k; }
function sit(c) { LL(c).rotation.x = -Math.PI / 2; RL(c).rotation.x = -Math.PI / 2; c.body.position.y = -1.0; }

// ---------------- sky + light ----------------
const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } },
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top; uniform vec3 bot; varying vec3 vP; void main(){ float h = clamp(vP.y*1.8+0.1,0.,1.); gl_FragColor = vec4(mix(bot, top, h),1.); }` });
const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), skyMat); scene.add(sky);
const cloudT = new THREE.TextureLoader().load('/assets/tex/clouds.png'); cloudT.colorSpace = THREE.SRGBColorSpace; cloudT.wrapS = THREE.RepeatWrapping;
const clouds = new THREE.Mesh(new THREE.CylinderGeometry(760, 760, 640, 64, 1, true), new THREE.MeshBasicMaterial({ map: cloudT, transparent: true, side: THREE.BackSide, depthWrite: false, fog: false, color: 0xffffff }));
clouds.position.y = 150; cloudT.repeat.set(2, 1); scene.add(clouds);
const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(
  Array.from({ length: 900 }, (_, i) => { const a = hash(i) * 6.28, b = 0.15 + hash(i + 7) * 1.3, r = 700; return [Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r]; }).flat(), 3)),
  new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false })); scene.add(stars);
const moon = new THREE.Mesh(new THREE.SphereGeometry(18, 24, 16), basic(0xf4f1dd, { fog: false })); moon.position.set(-250, 260, -560); scene.add(moon);
const hemi = new THREE.HemisphereLight(0xffffff, 0x556644, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(HQ ? 4096 : 2048, HQ ? 4096 : 2048); if (HQ) sun.shadow.radius = 3; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight(0xfff2e6, 0.0); scene.add(fill, fill.target);   // soft key from the camera side so faces are never in shadow
function setSun(col, I, at, off = [30, 60, 35], span = 45) { sun.color.set(col); sun.intensity = I; sun.target.position.set(...at);
  sun.position.set(at[0] + off[0], at[1] + off[1], at[2] + off[2]); const c = sun.shadow.camera; c.left = -span; c.right = span; c.top = span; c.bottom = -span; c.far = 300; c.updateProjectionMatrix(); }
const pts = Array.from({ length: 5 }, () => { const p = new THREE.PointLight(0xffffff, 0, 30, 1.6); scene.add(p); return p; });
function DAY() { clouds.visible = true; clouds.material.color.set(0xffffff); clouds.material.opacity = 1; skyMat.uniforms.top.value.set(0x5aa8f0); skyMat.uniforms.bot.value.set(0xcfe8ff); stars.visible = moon.visible = false;
  hemi.color.set(0xdfeeff); hemi.groundColor.set(0x6a5a40); hemi.intensity = 0.8; setSun(0xfff0d8, 3.1, [0, 0, 0]); scene.fog = new THREE.Fog(0xcfe8ff, 140, 520);
  renderer.toneMappingExposure = 1.0; bloom.strength = 0.25; windows.forEach(w => w.material.color.set(0x8fb6d6)); lampBulbs.forEach(b => b.material.color.set(0xbbbbaa)); }
function NIGHT() { clouds.visible = true; clouds.material.color.set(0x2a3560); clouds.material.opacity = .55; skyMat.uniforms.top.value.set(0x03061a); skyMat.uniforms.bot.value.set(0x14204a); stars.visible = moon.visible = true;
  hemi.color.set(0x6f86d6); hemi.groundColor.set(0x141a30); hemi.intensity = 0.55; setSun(0x9cb2ff, 0.9, [0, 0, 0], [-40, 70, -30]); scene.fog = new THREE.Fog(0x0c1430, 60, 330);
  renderer.toneMappingExposure = 1.05; bloom.strength = 0.6; lampBulbs.forEach(b => b.material.color.set(0xffe6a8)); }
function interiorLight(on) { street.visible = false; hemi.color.set(on ? 0xffe8cc : 0x4a5a9a); hemi.groundColor.set(on ? 0x6a5040 : 0x101428); hemi.intensity = on ? 1.0 : 0.45; }

// ---------------- STREET ----------------
const street = new THREE.Group(); scene.add(street);
const grassT = tex('/assets/tex/grass_col.jpg', 60), asphT = tex('/assets/tex/asphalt_col.jpg', 1), concT = tex('/assets/tex/concrete_col.jpg', 1);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: grassT, color: 0x9fd07f, roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; street.add(ground);
asphT.repeat.set(60, 1.5); const road = new THREE.Mesh(new THREE.PlaneGeometry(600, 14), new THREE.MeshStandardMaterial({ map: asphT, color: 0x8a8a8a, roughness: 0.9 }));
road.rotation.x = -Math.PI / 2; road.position.y = 0.02; road.receiveShadow = true; street.add(road);
for (let x = -300; x < 300; x += 10) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.45), basic(0xe9e1b0)); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.04, 0); street.add(m); }
concT.repeat.set(120, 1);
for (const z of [-9.5, 9.5]) { const s = new THREE.Mesh(new THREE.BoxGeometry(600, 0.35, 5), surf('pavers', 75, 0.625)); s.position.set(0, 0.17, z); s.receiveShadow = true; street.add(s); }
const windows = [], lampBulbs = [], doors = {}, lampList = [], truckBulbs = [];
const houseCols = [0xf1e3c6, 0xbcd4e6, 0xe9c0b4, 0xd2e3bc, 0xf4f4ee, 0xdccbe8, 0xe8d9a8];
const roofCols = [0x7a3326, 0x34435f, 0x4a4a4e, 0x5d3a52, 0x3e5a3a];
function house(x, side, i) {
  const h = new THREE.Group(); h.position.set(x, 0, side * 27); h.rotation.y = side > 0 ? Math.PI : 0; street.add(h);
  const w = 16, d = 12, hh = 9;
  box(w, hh, d, surf('siding', 2, 1.1, houseCols[i % houseCols.length], { roughness: 0.75 }), 0, hh / 2, 0, h);
  box(w + 0.4, 0.6, d + 0.4, std(0xffffff), 0, 0.3, 0, h);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.8, 5.5, 4), surf('shingles', 6, 3, roofCols[i % roofCols.length], { roughness: 0.8 }));
  roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, d / w); roof.position.y = hh + 2.75; roof.castShadow = true; h.add(roof);
  const door = new THREE.Group(); door.position.set(-2.6, 0.6, d / 2 + 0.05); h.add(door);
  box(2.6, 4.6, 0.3, std(0x6b3f22), 1.3, 2.3, 0, door); box(0.3, 0.3, 0.3, std(0xd8b04a, { metalness: 0.6 }), 2.3, 2.3, 0.25, door);
  doors[i] = door;
  for (const [wx, wy] of [[3.5, 3.6], [-3.5, 7], [3.5, 7]]) {
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.4), basic(0xffd27a)); wm.position.set(wx, wy, d / 2 + 0.06); h.add(wm); windows.push(wm);
    box(3.5, 0.3, 0.3, std(0xffffff), wx, wy - 1.3, d / 2 + 0.15, h); box(0.2, 2.4, 0.1, std(0xffffff), wx, wy, d / 2 + 0.1, h);
  }
  box(4.4, 0.4, 4, surf('planks', 1, 1), -1.3, 0.2, d / 2 + 2, h); // porch step
  // path to sidewalk
  const pth = new THREE.Mesh(new THREE.PlaneGeometry(3, 12), surf('cobble', 0.5, 2)); pth.receiveShadow = true; pth.rotation.x = -Math.PI / 2; pth.position.set(-1.3, 0.03, d / 2 + 7); h.add(pth);
  // hedge + mailbox
  box(5, 2, 1.6, std(0x3f7f35), 5.5, 1, d / 2 + 9.5, h); box(0.3, 3, 0.3, std(0x555555), -4.5, 1.5, d / 2 + 11, h); box(1, 0.8, 1.6, std(0x2d5fa8), -4.5, 3.2, d / 2 + 11, h);
  return h;
}
const houses = [];
for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1; houses.push(house(-90 + Math.floor(i / 2) * 26, side, i)); }
// Milo's house = index 8 (x = 14, side -1 -> z = -27)
for (let i = 0; i < 14; i++) {
  const x = -100 + i * 15 + 6, z = (i % 2 ? 1 : -1) * 13.5; const lg = new THREE.Group(); lg.position.set(x, 0, z); street.add(lg);
  box(0.4, 9, 0.4, std(0x2a2a30), 0, 4.5, 0, lg); box(0.4, 0.3, 2.2, std(0x2a2a30), 0, 9, (z > 0 ? -1 : 1), lg);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.9), basic(0xffe6a8)); b.position.set(0, 8.6, (z > 0 ? -2 : 2)); lg.add(b); lampBulbs.push(b); lampList.push([x, z + (z > 0 ? -2 : 2)]);
}
for (let i = 0; i < 18; i++) { const x = -110 + i * 13 + hash(i) * 5, z = (i % 2 ? 1 : -1) * (40 + hash(i + 3) * 8);
  const tg = new THREE.Group(); tg.position.set(x, 0, z); street.add(tg);
  box(1.2, 6, 1.2, std(0x6b4a2b), 0, 3, 0, tg); box(6, 4.5, 6, std(0x3d7f35), 0, 7.5, 0, tg); box(4, 2.6, 4, std(0x4d9442), 0, 10.6, 0, tg); }


// ---------------- BEDROOM ----------------
const room = new THREE.Group(); room.position.set(0, 0, 400); scene.add(room);
{
  const wallM = std(0x8fa7c9), floorM = surf('planks', 4, 3, 0xffffff, { roughness: 0.6 });
  box(30, 0.4, 26, floorM, 0, -0.2, 0, room); box(30, 14, 0.5, wallM, 0, 7, -13, room); box(0.5, 14, 26, wallM, -15, 7, 0, room); box(0.5, 14, 12.5, wallM, 15, 7, -6.75, room); box(0.5, 14, 9, wallM, 15, 7, 8.5, room); box(0.5, 5, 4.5, wallM, 15, 11.5, 1.75, room);
  box(30, 0.5, 26, std(0xe8e4dc), 0, 14, 0, room, false);
  // window on back wall
  const wv = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.5), basic(0x0b1636)); wv.position.set(-5, 8, -12.7); room.add(wv);
  box(6.6, 0.4, 0.4, std(0xffffff), -5, 5.6, -12.6, room); box(6.6, 0.4, 0.4, std(0xffffff), -5, 10.4, -12.6, room); box(0.3, 4.6, 0.3, std(0xffffff), -5, 8, -12.6, room);
  // beds
  const bed = (x, col) => { const b = new THREE.Group(); b.position.set(x, 0, -7); room.add(b);
    box(5, 1.6, 9, std(0x6b4a2b), 0, 0.8, 0, b); box(4.6, 0.8, 8.6, std(0xffffff), 0, 2, 0, b); box(4.7, 0.6, 5.6, std(col), 0, 2.5, 1.4, b);
    box(3, 0.7, 1.6, std(0xf4f4f4), 0, 2.7, -3.3, b); box(5, 4, 0.6, std(0x6b4a2b), 0, 2, -4.7, b); return b; };
  room.userData.bedM = bed(4, 0x5b4bc4); room.userData.bedL = bed(10.5, 0xff9fc8);
  box(3, 1.6, 2.5, std(0x7a5a3a), -11, 0.8, -10, room); const lampS = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 1.2, 12), basic(0xffe2a8)); lampS.position.set(-11, 2.6, -10); room.add(lampS);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(5, 32), std(0xc94f6d)); rug.rotation.x = -Math.PI / 2; rug.position.set(2, 0.02, 2); room.add(rug);
  // door on right wall
  room.userData.door = new THREE.Group(); room.userData.door.position.set(14.7, 0, 4); room.add(room.userData.door);
  box(0.3, 9, 4.5, std(0x6b3f22), 0, 4.5, -2.25, room.userData.door);
  room.userData.hall = box(0.2, 9, 4.5, basic(0xffe6b0), 21, 4.5, 1.75, room, false);
  room.userData.winGlow = wv;
}
const curtains = [0, 1].map(i => box(3.2, 5, 0.3, std(0xc07ad8), -5 + (i ? 2.4 : -2.4), 8, -12.3, room));
// lily's blanket for empty bed
const blanket = box(4.4, 0.4, 4, std(0xff9fc8), 0, 2.5, 0, room); blanket.visible = false;


// ---- hallway set (inside Milo's house) ----
const hall = new THREE.Group(); hall.position.set(0, 0, 600); scene.add(hall);
const wallpaper = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9b48f'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8a27c';
  for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 10, h); });
wallpaper.wrapS = wallpaper.wrapT = THREE.RepeatWrapping; wallpaper.repeat.set(4, 2);
{
  const wm = new THREE.MeshStandardMaterial({ map: wallpaper, roughness: 0.9 });
  box(24, 0.4, 30, std(0x7a5236, { roughness: 0.8 }), 0, -0.2, 0, hall);
  box(0.5, 16, 30, wm, -12, 8, 0, hall); box(0.5, 16, 30, wm, 12, 8, 0, hall);
  box(24, 0.5, 30, std(0xe8e2d6), 0, 16, 0, hall, false);
  // front wall with door opening (door at x=0, width 5, height 9)
  box(9.5, 16, 0.6, wm, -7.25, 8, -15, hall); box(9.5, 16, 0.6, wm, 7.25, 8, -15, hall); box(5, 7, 0.6, wm, 0, 12.5, -15, hall);
  box(24, 16, 0.6, wm, 0, 8, 15, hall);
  // rug, table, picture frames, coat rack
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(6, 18), std(0x8a2f3a)); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.02, -2); hall.add(rug);
  box(4, 3, 2, std(0x5a3a22), -9.5, 1.5, -6, hall); const lampB = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 1.4, 12), basic(0xffe0a0)); lampB.position.set(-9.5, 4, -6); hall.add(lampB);
  for (const z of [-2, 4]) { box(0.2, 3, 2.4, std(0x3a2a1a), 11.7, 8, z, hall); }
}
const fdoor = new THREE.Group(); fdoor.position.set(-2.5, 0, 600 - 15); scene.add(fdoor);
box(5, 9, 0.4, std(0x5e3a1f), 2.5, 4.5, 0, fdoor); box(0.4, 0.4, 0.5, std(0xd8b04a, { metalness: 0.6 }), 4.4, 4.5, 0.3, fdoor);
const peep = new THREE.Mesh(new THREE.CircleGeometry(0.18, 12), basic(0x223040)); peep.position.set(2.5, 6.8, 0.22); fdoor.add(peep);
const outside = new THREE.Mesh(new THREE.PlaneGeometry(5, 9), basic(0x8f9ab4)); outside.position.set(0, 4.5, 600 - 15.6); scene.add(outside);
// shadow-casting lamp behind mom
const shadowSpot = new THREE.SpotLight(0xffd8a0, 0, 60, 0.9, 0.4, 1.0); shadowSpot.castShadow = true; shadowSpot.shadow.mapSize.set(1024, 1024); shadowSpot.shadow.bias = -0.001;
scene.add(shadowSpot, shadowSpot.target);


function FOG() { NIGHT(); skyMat.uniforms.top.value.set(0x1a2236); skyMat.uniforms.bot.value.set(0x4a5468); stars.visible = moon.visible = false;
  scene.fog = new THREE.FogExp2(0x5a6478, 0.028); hemi.color.set(0x8a96b8); hemi.groundColor.set(0x22283a); hemi.intensity = 0.75; bloom.strength = 0.7; }
function flicker(t, seed) { return Math.sin(t * 23 + seed) > -0.85 && Math.sin(t * 7.3 + seed * 3) > -0.95; }


function INSIDE() { clouds.visible = false; street.visible = false; scene.fog = null; skyMat.uniforms.top.value.set(0x05060a); skyMat.uniforms.bot.value.set(0x05060a); stars.visible = moon.visible = false;
  hemi.color.set(0xffe2c0); hemi.groundColor.set(0x3a2a20); hemi.intensity = 0.55; sun.intensity = 0; bloom.strength = 0.45;
  pts[0].color.set(0xffd59a); pts[0].intensity = 90; pts[0].distance = 30; pts[0].position.set(-9.5, 5.5, 600 - 6);
  pts[1].color.set(0xffe8c8); pts[1].intensity = 50; pts[1].distance = 30; pts[1].position.set(4, 13, 600 + 4); }

// SUNSET: low orange sun from the side, purple-pink sky, long shadows, faces lit warm on one side (dramatic scenes)
function SUNSET() { DAY(); clouds.material.color.set(0xffa070); skyMat.uniforms.top.value.set(0x4a3a8a); skyMat.uniforms.bot.value.set(0xff8a4a);
  hemi.color.set(0xb89ad8); hemi.groundColor.set(0x5a3a30); hemi.intensity = 0.55; setSun(0xff9a50, 3.6, [0, 0, 0], [-80, 18, 30]);
  scene.fog = new THREE.Fog(0xe88a6a, 80, 400); renderer.toneMappingExposure = 1.08; bloom.strength = 0.7; }
function GOLDEN() { DAY(); clouds.material.color.set(0xffd8b0); skyMat.uniforms.top.value.set(0x7fb4ec); skyMat.uniforms.bot.value.set(0xffc27a);
  hemi.color.set(0xffe2c4); hemi.groundColor.set(0x8a6a4a); hemi.intensity = 1.25; setSun(0xffc27a, 3.0, [0, 0, 0], [-60, 28, 40]);
  scene.fog = new THREE.Fog(0xffd3a0, 90, 420); renderer.toneMappingExposure = 1.12; bloom.strength = 0.55; }
// ---------------- generic helpers ----------------
const show = (...cs) => cs.forEach(c => { reset(c); c.root.visible = true; c.face('own'); });
function cam(p, t, shake = 0, time = 0) { camera.up.set(0, 1, 0); FOCUS = Math.hypot(p[0] - t[0], p[1] - t[1], p[2] - t[2]); camera.position.set(p[0] + Math.sin(time * 31) * shake, p[1] + Math.cos(time * 37) * shake, p[2]); camera.lookAt(...t); }
let FOCUS = 8;
function camCut(t, D, A, B) { const k = t < D / 2 ? t / (D / 2) : (t - D / 2) / (D / 2); const s = t < D / 2 ? A : B; cam(v3(s[0], s[1], ease(k)), s[2]); }
function lampsOn(cx, n = 3, I = 110) { lampList.map(l => [Math.abs(l[0] - cx), l]).sort((a, b) => a[0] - b[0]).slice(0, n).forEach(([, l], k) => { const p = pts[k]; p.color.set(0xffd08a); p.intensity = I; p.distance = 30; p.position.set(l[0], 8.2, l[1]); }); }
// house index -> door position helpers. Houses: i=0..15, x = -90 + floor(i/2)*26, even i on the north side (z=-27, door faces +z), odd i south side (z=+27, door faces -z)
function houseX(i) { return -90 + Math.floor(i / 2) * 26; }
const C = {}; // cast by role
function hideAll() {
  street.visible = true; room.visible = true; hall.visible = true; Object.values(C).forEach(c => { c.root.visible = false; });
  pts.forEach(p => { p.intensity = 0; p.distance = 30; }); shadowSpot.intensity = 0; fdoor.rotation.y = 0; fdoor.position.z = 600 - 15; outside.material.color.set(0x8f9ab4);
  windows.forEach(w => w.material.color.set(0xffd27a)); camera.up.set(0, 1, 0); camera.fov = 50; camera.updateProjectionMatrix(); Object.values(doors).forEach(d => d.rotation.y = 0);
  curtains.forEach((c, i) => c.position.x = -5 + (i ? 2.4 : -2.4)); blanket.visible = false; scene.fog = null; sun.intensity = 2.5;
  if (window.E && window.E.lib) window.E.lib.hideSets();
}
// expose everything a story needs
window.E = { ANIM: {}, THREE, scene, camera, renderer, composer, bloom, sky, skyMat, stars, moon, hemi, sun, setSun, pts, std, basic, box, canvasTex, tex, loadImg,
  lerp, clamp01, ease, hash, v3, surf, loadAvatar, reset, place, walk, run, idle, sit, bedPose, LA, RA, LL, RL, HD, FACE_NAMES, faceImgs,
  DAY, GOLDEN, SUNSET, NIGHT, FOG, clouds, INSIDE, interiorLight, flicker, street, houses, windows, doors, lampList, lampBulbs, room, curtains, blanket, hall, fdoor, outside, shadowSpot,
  show, cam, camCut, lampsOn, houseX, hideAll, C, now: t => (window.T0 || 0) + t };

(async () => {
  const slug = new URLSearchParams(location.search).get('story');
  const mod = await import(`/stories/${slug}/shots.js`);
  await Promise.all(FACE_NAMES.map(async n => { faceImgs[n] = await loadImg(`/assets/faces/${n}.png`); }));
  const roles = Object.entries(mod.cast);
  const chars = await Promise.all(roles.map(([, av]) => loadAvatar(av)));
  roles.forEach(([role], i) => { C[role] = chars[i]; });
  // recorded human motion (assets/anim, from tools/anim_convert.py) before the library is built
  try { const idx = await (await fetch('/assets/anim/index.json')).json();
    await Promise.all(Object.keys(idx).map(async n => { E.ANIM[n] = await (await fetch(`/assets/anim/${n}.json`)).json(); })); } catch (e) { console.warn('no animations', e); }
  E.lib = makeLib(E);
  if (mod.setup) await mod.setup(E);
  const S = mod.shots(E);
  window.SHOTS = Object.keys(S);
  window.draw = (name, t, D) => { hideAll(); window.DOF = 1; window.FILL = undefined; S[name](t, D); Object.values(C).forEach(c => E.lib.unclip(c));
    fill.intensity = window.FILL ?? (sun.intensity > 0.5 ? 0.55 : 0.3); fill.position.copy(camera.position).add(new THREE.Vector3(0, 4, 0)); fill.target.position.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(10)); fill.target.updateMatrixWorld();
    const dof = window.DOF ?? 1; bokeh.enabled = dof > 0; bokeh.uniforms.focus.value = FOCUS; bokeh.uniforms.aperture.value = .0016 * dof * 8 / Math.max(3, FOCUS); composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.9); };
  await new Promise(r => setTimeout(r, 1500));
  window.ready = true;
})();
