// Babulal "Made by hand": two small 3D scenes (three.js).
//  1. the kancha machine: a wooden hand-churn with ice and salt; the crank turns, cold air rises.
//  2. the adkitta: dry fruits cut by hand on a wooden board; slivers fall into the bowl.
// Drag to look around. Rendering pauses when a scene is off screen. Falls back to the drawn picture without WebGL.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ------------------------------------------------------------------ textures drawn on canvases
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
function grain(g, w, h, r, n, vertical, color, alpha) {
  g.strokeStyle = color; g.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    g.lineWidth = 0.6 + r() * 1.8; g.beginPath();
    const p = r() * (vertical ? w : h), amp = 2 + r() * 6, f = 0.01 + r() * 0.02, ph = r() * 6;
    for (let s = 0; s <= (vertical ? h : w); s += 6) {
      const o = p + Math.sin(s * f + ph) * amp;
      vertical ? (s ? g.lineTo(o, s) : g.moveTo(o, s)) : (s ? g.lineTo(s, o) : g.moveTo(s, o));
    }
    g.stroke();
  }
  g.globalAlpha = 1;
}
const tex = {
  staves: () => canvasTex(1024, 512, (g, w, h) => {
    const r = rng(3), N = 18;
    for (let i = 0; i < N; i++) {
      const l = 30 + r() * 10, x = i * w / N;
      const grd = g.createLinearGradient(x, 0, x + w / N, 0);
      grd.addColorStop(0, `hsl(26,52%,${l - 6}%)`); grd.addColorStop(.5, `hsl(28,55%,${l + 4}%)`); grd.addColorStop(1, `hsl(25,50%,${l - 8}%)`);
      g.fillStyle = grd; g.fillRect(x, 0, w / N + 1, h);
    }
    grain(g, w, h, r, 240, true, '#3b1f0c', .22);
    grain(g, w, h, r, 80, true, '#f0c08a', .12);
    g.fillStyle = 'rgba(30,14,4,.85)'; for (let i = 0; i < N; i++) g.fillRect(i * w / N - 1, 0, 2.5, h);
    g.fillStyle = 'rgba(40,20,6,.5)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(r() * w, r() * h, 5 + r() * 6, 10 + r() * 10, 0, 0, 7); g.fill(); }
    // damp darker bottom
    const d = g.createLinearGradient(0, h * .7, 0, h); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(10,6,2,.35)'); g.fillStyle = d; g.fillRect(0, 0, w, h);
  }),
  board: () => canvasTex(1024, 512, (g, w, h) => {
    const r = rng(9); g.fillStyle = '#c98f55'; g.fillRect(0, 0, w, h);
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#d9a467'); s.addColorStop(.5, '#c48749'); s.addColorStop(1, '#d29b5e'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    grain(g, w, h, r, 260, false, '#6e3d17', .25); grain(g, w, h, r, 90, false, '#f6d2a2', .18);
    g.fillStyle = 'rgba(90,45,15,.45)'; g.beginPath(); g.ellipse(w * .72, h * .4, 22, 9, 0, 0, 7); g.fill();
    // knife and cut marks from years of use
    g.strokeStyle = 'rgba(80,40,10,.25)'; g.lineWidth = 1; for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, a = r() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); g.stroke(); }
  }),
  almond: () => canvasTex(256, 256, (g, w, h) => {
    const r = rng(5); g.fillStyle = '#8a4f27'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = r() > .5 ? 'rgba(90,40,15,.28)' : 'rgba(200,135,80,.22)'; g.fillRect(r() * w, r() * h, 1 + r() * 1.5, 8 + r() * 22); }
    grain(g, w, h, r, 60, true, '#5a2a10', .4);
  }),
  almondBump: () => canvasTex(256, 256, (g, w, h) => { const r = rng(6); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); grain(g, w, h, r, 90, true, '#202020', .65); grain(g, w, h, r, 50, true, '#ffffff', .35); }, false),
  kaju: () => canvasTex(256, 128, (g, w, h) => { const r = rng(7); g.fillStyle = '#f0dcb2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = r() > .5 ? 'rgba(200,160,100,.18)' : 'rgba(255,245,220,.25)'; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); g.fill(); } }),
  pista: () => canvasTex(256, 128, (g, w, h) => {
    const r = rng(8); g.fillStyle = '#738f2e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.fillStyle = r() > .35 ? 'rgba(110,40,55,.6)' : 'rgba(140,90,50,.5)'; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 26, 6 + r() * 14, r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(170,200,90,.5)'; g.beginPath(); g.ellipse(r() * w, r() * h, 4 + r() * 10, 2 + r() * 5, r() * 3, 0, 7); g.fill(); }
  }),
  shell: () => canvasTex(128, 128, (g, w, h) => { const r = rng(10); g.fillStyle = '#e3cfa6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(150,110,60,.2)'; g.fillRect(r() * w, r() * h, 1, 3); } }),
  sliver: () => canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#f4e8cc'; g.fillRect(0, 0, w, h); g.fillStyle = '#9a5e34'; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6); }),
  soft: () => canvasTex(128, 128, (g, w, h) => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,.9)'); d.addColorStop(.4, 'rgba(240,248,255,.45)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); }),
  bandhani: () => canvasTex(256, 256, (g, w, h) => {
    const r = rng(31); g.fillStyle = '#d0141f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(110,0,10,.35)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, i * 19 + r() * 6); g.bezierCurveTo(w * .3, i * 19 - 8, w * .7, i * 19 + 10, w, i * 19 + r() * 6); g.stroke(); }
    g.fillStyle = '#fff4e8'; for (let y = 6; y < h; y += 13) for (let x = (y / 13 % 2) * 7 + 4; x < w; x += 14) { g.beginPath(); g.arc(x + r() * 2, y + r() * 2, 1.6, 0, 7); g.fill(); }
    g.fillStyle = '#ffd25a'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * w, r() * h, 1.4, 0, 7); g.fill(); }
  }),
  uparna: () => canvasTex(128, 256, (g, w, h) => {
    const bands = [['#c8202a', 14], ['#f2b81e', 10], ['#1f8a4c', 12], ['#f2b81e', 6], ['#c8202a', 8], ['#f6efd9', 78]];
    let x = 0; bands.forEach(([c, bw]) => { g.fillStyle = c; g.fillRect(x, 0, bw, h); x += bw; });
    g.fillStyle = 'rgba(255,255,255,.25)'; for (let y = 0; y < h; y += 8) g.fillRect(14, y, 10, 3);
  }),
  tag: () => canvasTex(512, 300, (g, w, h) => {
    g.fillStyle = '#fbf0d2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9ab72'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#6b4a1f'; g.font = '700 86px Kalam, "Comic Sans MS", cursive'; g.textAlign = 'center'; g.fillText('Old Vanilla', w / 2, 140);
    g.fillStyle = '#e8006f'; g.font = '700 92px Kalam, Georgia, serif'; g.fillText('1968', w / 2, 245);
    g.fillStyle = '#c9ab72'; g.beginPath(); g.arc(46, h / 2, 14, 0, 7); g.fill();
  })
};

// ------------------------------------------------------------------ shared stage
function stage(el, opts) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = opts.exposure || 1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'stage3d';
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = opts.env || 0.7;
  const camera = new THREE.PerspectiveCamera(opts.fov || 30, 1, 0.05, 60);
  camera.position.set(...opts.cam);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...opts.target);
  controls.enableZoom = false; controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = .08;
  controls.minPolarAngle = opts.minPolar || .55; controls.maxPolarAngle = opts.maxPolar || 1.42;
  controls.minAzimuthAngle = -(opts.swing || .8); controls.maxAzimuthAngle = opts.swing || .8;
  controls.autoRotate = !reduced; controls.autoRotateSpeed = opts.spin || .9;
  controls.update();
  const hemi = new THREE.HemisphereLight(0xe8eeff, 0x5a3a1c, .55); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff0dc, opts.key || 2.4);
  key.position.set(3.5, 6, 4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -3; key.shadow.camera.right = 3; key.shadow.camera.top = 4; key.shadow.camera.bottom = -2; key.shadow.camera.near = 1; key.shadow.camera.far = 16;
  key.shadow.radius = 6; key.shadow.bias = -0.0006; key.shadow.normalBias = .02;
  scene.add(key);
  const rim = new THREE.DirectionalLight(opts.rimColor || 0xa8b8ff, opts.rim || 1.2); rim.position.set(-4, 3, -3); scene.add(rim);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: opts.shadow || .28 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  let visible = true, last = performance.now(), running = true;
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: '100px' }); io.observe(el);
  const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); });
  ro.observe(el);
  const api = { scene, camera, renderer, controls, update: null };
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!visible) return;
    const az = controls.getAzimuthalAngle();
    if (az > controls.maxAzimuthAngle - .02 && controls.autoRotateSpeed < 0) controls.autoRotateSpeed *= -1;   // three spins the other way round
    if (az < controls.minAzimuthAngle + .02 && controls.autoRotateSpeed > 0) controls.autoRotateSpeed *= -1;
    controls.update();
    if (api.update && !reduced) api.update(dt, now / 1000);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  el.classList.add('is-3d'); el.__three = api;
  return api;
}
const std = (o) => new THREE.MeshStandardMaterial(o);
function shadows(obj) { obj.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return obj; }

// ------------------------------------------------------------------ nuts
function almondGeometry(len, wid, thick, seed, plump) {
  const pts = [];
  for (let i = 0; i <= 30; i++) { const t = i / 30, y = -1 + 2 * t; const r = plump ? Math.pow(Math.sin(Math.PI * t), .5) * (1.05 - .18 * t) : Math.pow(Math.sin(Math.PI * t), .62) * (1.12 - .55 * t) * Math.pow(1 - t, .18); pts.push(new THREE.Vector2(Math.max(r, 0.0001), y)); }   // almond: round base, pointed tip; pista: plump
  const g = new THREE.LatheGeometry(pts, 28);
  const p = g.attributes.position, r = rng(seed), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + (r() - .5) * .04; p.setXYZ(i, v.x * thick / 2 * n, v.y * len / 2, v.z * wid / 2 * n); }
  g.rotateZ(Math.PI / 2); g.computeVertexNormals();
  return g;
}
function cashewGeometry(seed) {
  const r = rng(seed), R = .068, bend = 1 + (r() - .5) * .15;
  return new ParametricGeometry((u, v, target) => {
    const th = (-1.25 + u * 2.85) * bend, rad = Math.max(.004, .058 * Math.pow(Math.sin(Math.PI * u), .38) * (.92 + .1 * Math.sin(u * 3)));
    const cx = R * Math.cos(th), cy = R * Math.sin(th);
    const ang = v * Math.PI * 2;
    target.set(cx + Math.cos(th) * Math.cos(ang) * rad, cy + Math.sin(th) * Math.cos(ang) * rad, Math.sin(ang) * rad * .82);
  }, 36, 18);
}
function makeNuts() {
  const almondMat = std({ map: tex.almond(), bumpMap: tex.almondBump(), bumpScale: 2.2, roughness: .78 });
  const kajuMat = std({ map: tex.kaju(), roughness: .45, color: 0xe9cf9e });
  const pistaMat = std({ map: tex.pista(), bumpMap: tex.almondBump(), bumpScale: .8, roughness: .55 });
  const shellMat = std({ map: tex.shell(), roughness: .7, side: THREE.DoubleSide });
  const sliverMat = std({ map: tex.sliver(), roughness: .6, color: 0xeadbb8 });
  const pistaSliverMat = std({ color: 0xa6c95a, roughness: .55 });
  const geo = {
    almond: [0, 1, 2].map(s => almondGeometry(.25, .14, .095, 20 + s)),
    pista: [0, 1].map(s => almondGeometry(.17, .085, .075, 40 + s, true)),
    kaju: [0, 1, 2].map(s => cashewGeometry(60 + s)),
    shell: (() => { const g = almondGeometry(.21, .11, .09, 80); return g; })(),
    sliver: (() => { const g = new RoundedBoxGeometry(.2, .014, .07, 2, .006); return g; })(),
    pistaSliver: new RoundedBoxGeometry(.12, .014, .035, 2, .006)
  };
  return {
    almond(i) { return new THREE.Mesh(geo.almond[i % 3], almondMat); },
    pista(i) { return new THREE.Mesh(geo.pista[i % 2], pistaMat); },
    kaju(i) { return new THREE.Mesh(geo.kaju[i % 3], kajuMat); },
    shellPista(i) {
      const g = new THREE.Group();
      const a = new THREE.Mesh(geo.shell, shellMat); a.scale.set(1, 1, .55); a.position.z = .03; a.rotation.y = .25;
      const b = a.clone(); b.position.z = -.03; b.rotation.y = -.25;
      const k = this.pista(i); k.scale.setScalar(.85);
      g.add(a, b, k); return g;
    },
    sliver() { return new THREE.Mesh(geo.sliver, sliverMat); },
    pistaSliver() { return new THREE.Mesh(geo.pistaSliver, pistaSliverMat); },
    kajuPiece(i) { const m = new THREE.Mesh(geo.kaju[i % 3], kajuMat); m.scale.setScalar(.55); return m; }
  };
}
function lathe(profile, seg, mat) { return new THREE.Mesh(new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(p[0], p[1])), seg), mat); }
function heap(group, make, n, cx, cz, rad, y0, seed, scale = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const m = make(i); const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rad;
    m.position.set(cx + Math.cos(a) * d, y0 + (1 - d / rad) * rad * .45 + r() * .03, cz + Math.sin(a) * d);
    m.rotation.set((r() - .5) * .9, r() * 6.28, (r() - .5) * .9); m.scale.multiplyScalar(scale * (.9 + r() * .2));
    group.add(m);
  }
}


// ------------------------------------------------------------------ cartoon people (clay-toy style)
// Built facing +z. Arms follow the hands with a simple two-bone reach, so a hand can hold a moving handle.
function makePerson(o) {
  const g = new THREE.Group();
  const clay = (c, rough = .62) => std({ color: c, roughness: rough });
  const skin = clay(o.skin, .55), cloth = clay(o.top), cloth2 = clay(o.bottom), hairM = clay(o.hair, .8), dark = clay(0x1d1410, .4), gold = std({ color: 0xd8ad45, metalness: 1, roughness: .3 });
  const add = (geo, mat, x, y, z, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  let shoulderY, headY;
  if (o.seated) {
    // cross-legged, sari spread around
    const skirt = add(new THREE.SphereGeometry(.62, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), cloth2, 0, .02, .08); skirt.scale.set(1, .42, .85);
    const border = add(new THREE.TorusGeometry(.6, .03, 10, 60), gold, 0, .04, .08); border.rotation.x = Math.PI / 2; border.scale.set(1, .85, 1);
    const torso = add(new THREE.CapsuleGeometry(.3, .38, 8, 20), cloth, 0, .62, 0); torso.scale.set(1, 1, .82);
    const pallu = add(new THREE.BoxGeometry(.2, .7, .05), cloth2, .12, .66, .24); pallu.rotation.z = -.55;
    const palluB = add(new THREE.BoxGeometry(.2, .7, .055), gold, .12, .66, .225); palluB.rotation.z = -.55; palluB.scale.set(.18, 1, 1); palluB.position.x = .19;
    shoulderY = .86; headY = 1.27;
  } else {
    // standing, dhoti and kurta
    for (const sx of [-1, 1]) {
      add(new THREE.CapsuleGeometry(.15, .62, 8, 16), cloth2, sx * .17, .48, 0);
      const foot = add(new RoundedBoxGeometry(.17, .08, .3, 2, .03), clay(0x5a3418), sx * .17, .05, .07);
    }
    const kurta = add(new THREE.CylinderGeometry(.34, .44, .95, 28), cloth, 0, 1.33, 0); kurta.scale.z = .85;
    const chest = add(new THREE.SphereGeometry(.345, 28, 16), cloth, 0, 1.8, 0); chest.scale.set(1, .55, .85);
    for (let k = 0; k < 3; k++) add(new THREE.SphereGeometry(.022, 10, 8), clay(0xd9d2c2), 0, 1.72 - k * .14, .3);
    shoulderY = 1.86; headY = 2.32;
  }
  add(new THREE.CylinderGeometry(.11, .12, .16, 16), skin, 0, headY - .32, 0);
  const head = add(new THREE.SphereGeometry(.34, 36, 28), skin, 0, headY, 0);
  // face
  for (const sx of [-1, 1]) {
    const eye = add(new THREE.SphereGeometry(.04, 14, 10), dark, sx * .12, headY + .04, .3); eye.scale.z = .6;
    add(new THREE.SphereGeometry(.012, 8, 6), clay(0xffffff, .3), sx * .12 + .014, headY + .056, .325);
    const cheek = add(new THREE.SphereGeometry(.055, 14, 10), clay(0xf08a8a, .7), sx * .19, headY - .07, .26); cheek.scale.z = .4;
    if (o.glasses !== false) {
      add(new THREE.TorusGeometry(.075, .012, 8, 24), dark, sx * .12, headY + .04, .32);
      add(new THREE.SphereGeometry(.07, 10, 6), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .12, roughness: 0 }), sx * .12, headY + .04, .315).scale.z = .1;
      const arm = add(new THREE.CylinderGeometry(.009, .009, .3, 6), dark, sx * .26, headY + .05, .17); arm.rotation.x = Math.PI / 2;
    }
    const brow = add(new THREE.CapsuleGeometry(.012, .07, 4, 8), clay(0x2a1d16, .6), sx * .12, headY + .115, .312); brow.rotation.z = Math.PI / 2 + sx * .12;
    add(new THREE.SphereGeometry(.06, 12, 10), skin, sx * .335, headY, 0).scale.set(.5, 1, .8); // ears
  }
  if (o.glasses !== false) add(new THREE.CylinderGeometry(.008, .008, .07, 6), dark, 0, headY + .04, .325).rotation.z = Math.PI / 2;     // bridge of the glasses
  const nose = add(new THREE.SphereGeometry(.05, 14, 10), skin, 0, headY - .03, .34); nose.scale.set(.8, 1, .9);
  const smile = add(new THREE.TorusGeometry(.07, .013, 8, 20, Math.PI * .8), clay(0x8a3b2e, .5), 0, headY - .1, .31); smile.rotation.z = Math.PI + Math.PI * .1;
  if (o.female) {
    const cap = add(new THREE.SphereGeometry(.355, 36, 20, 0, Math.PI * 2, 0, Math.PI * .5), hairM, 0, headY + .02, -.02); cap.scale.set(1, 1, 1.02);
    add(new THREE.SphereGeometry(.16, 20, 14), hairM, 0, headY + .02, -.35);                                     // bun
    add(new THREE.SphereGeometry(.022, 10, 8), clay(0xd01030, .3), 0, headY + .16, .325);                      // bindi
    for (const sx of [-1, 1]) add(new THREE.TorusGeometry(.035, .008, 6, 16), gold, sx * .345, headY - .1, .02).rotation.y = Math.PI / 2; // earrings
  } else {
    const cap = add(new THREE.SphereGeometry(.352, 36, 20, 0, Math.PI * 2, 0, Math.PI * .42), hairM, 0, headY + .02, -.04);
    if (o.tache) { const tache = add(new THREE.CapsuleGeometry(.03, .16, 6, 12), hairM, 0, headY - .07, .335); tache.rotation.z = Math.PI / 2; }
    if (o.cap) { const topi = add(new THREE.CylinderGeometry(.3, .33, .16, 30), clay(0xf4f1ea, .7), 0, headY + .3, -.02); topi.scale.z = .62; topi.rotation.x = -.12; }
    if (o.pheta) {
      // red bandhani pheta: a wrapped crown and the fan of cloth standing up on his right
      const bt = tex.bandhani(); bt.repeat.set(3, 2);
      const ph = std({ map: bt, roughness: .78 });
      const crown = add(new THREE.SphereGeometry(.39, 36, 24, 0, Math.PI * 2, 0, Math.PI * .5), ph, 0, headY + .17, -.03); crown.scale.set(1.05, .62, 1.05);
      [[.2, .37, .06, -.1], [.27, .375, .055, .08], [.33, .34, .05, -.05]].forEach(([dy, R, tube, tilt]) => {
        const band = add(new THREE.TorusGeometry(R, tube, 12, 44), ph, 0, headY + dy, -.03); band.rotation.x = Math.PI / 2 + tilt; band.scale.set(1.04, 1, 1);
      });
      const fan = add(new THREE.SphereGeometry(.17, 24, 16), ph, -.24, headY + .43, -.02); fan.scale.set(1.2, .9, .5); fan.rotation.z = .6;
      const fold = add(new THREE.SphereGeometry(.11, 20, 14), ph, -.12, headY + .4, .1); fold.scale.set(1, .7, .75);
    }
    if (o.tilak) { const t = add(new THREE.CapsuleGeometry(.016, .04, 4, 8), clay(0xd80f1c, .4), 0, headY + .165, .31); t.scale.z = .5; }
    if (o.uparna) {
      // striped uparna round the neck, both ends hanging down the front
      const up = std({ map: tex.uparna(), roughness: .7, side: THREE.DoubleSide });
      const collar = add(new THREE.TorusGeometry(.25, .04, 10, 30), up, 0, headY - .4, .0); collar.rotation.x = Math.PI / 2 + .25; collar.scale.set(1.2, 1, .45);
      for (const sx of [-1, 1]) { const strip = add(new RoundedBoxGeometry(.19, .8, .03, 2, .012), up, sx * .2, headY - .78, .33); strip.rotation.z = sx * .1; strip.rotation.x = -.12; if (sx > 0) strip.scale.x = -1; }
    }
  }
  // arms
  const arms = {};
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const sh = new THREE.Vector3(sx * (o.seated ? .3 : .38), shoulderY, 0);
    const rU = o.seated ? .075 : .085, rF = o.seated ? .062 : .08;
    const foMat = o.seated ? skin : cloth;   // his kurta has full sleeves; her blouse has short ones
    const up = new THREE.Mesh(new THREE.CylinderGeometry(rU, rU * .96, 1, 16, 1, true), cloth); g.add(up);
    const fo = new THREE.Mesh(new THREE.CylinderGeometry(rF * .98, rF * .9, 1, 16, 1, true), foMat); g.add(fo);
    const elbowJ = new THREE.Mesh(new THREE.SphereGeometry(rU * .99, 16, 12), o.seated ? skin : cloth); g.add(elbowJ);
    const wristJ = new THREE.Mesh(new THREE.SphereGeometry(rF * .9, 14, 10), foMat); g.add(wristJ);
    const hand = new THREE.Group(); g.add(hand);
    const hr = o.seated ? .075 : .085;
    const palm = new THREE.Mesh(new THREE.SphereGeometry(hr, 18, 14), skin); palm.scale.set(1, .8, 1.15); hand.add(palm);
    for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(hr * .26, hr * .5, 4, 8), skin); f.position.set((k - 1.5) * hr * .42, -hr * .55, hr * .55); f.rotation.x = 1.2; hand.add(f); }
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(hr * .28, hr * .6, 4, 8), skin); thumb.position.set(sx * hr * .7, hr * .1, hr * .5); thumb.rotation.z = sx * .9; hand.add(thumb);
    const bangle = o.female ? new THREE.Mesh(new THREE.TorusGeometry(.07, .015, 8, 18), gold) : null; if (bangle) g.add(bangle);
    add(new THREE.SphereGeometry(o.seated ? .085 : .1, 14, 10), cloth, sh.x, sh.y, sh.z);
    arms[side] = { sh, up, fo, hand, bangle, elbowJ, wristJ, L1: o.seated ? .44 : .62, L2: o.seated ? .44 : .62 };
  }
  const tmp = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Zup = new THREE.Quaternion();
  function bone(mesh, a, b) {
    const d = tmp.subVectors(b, a), len = d.length();
    mesh.position.copy(a).addScaledVector(d, .5);
    mesh.quaternion.setFromUnitVectors(Y, d.clone().normalize());
    mesh.scale.set(1, Math.max(.001, len), 1);
  }
  g.userData.reach = (side, worldTarget, pole, pick) => {
    const a = arms[side]; g.updateMatrixWorld(true);
    const t = g.worldToLocal(worldTarget.clone());
    const dir = t.clone().sub(a.sh); let d = dir.length(); const maxD = a.L1 + a.L2 - .01; if (d > maxD) { dir.setLength(maxD); d = maxD; }
    const hand = a.sh.clone().add(dir);
    const cosA = Math.min(1, Math.max(-1, (a.L1 * a.L1 + d * d - a.L2 * a.L2) / (2 * a.L1 * d)));
    const ang = Math.acos(cosA);
    // the elbow bends towards the pole direction (down and back for a natural arm), never the wrong way round
    const pv = (pole || new THREE.Vector3(0, -1, -.4)).clone().normalize();
    const bendAxis = new THREE.Vector3().crossVectors(dir, pv).normalize();
    if (!isFinite(bendAxis.x) || bendAxis.lengthSq() < 1e-6) bendAxis.set(1, 0, 0);
    const nd = dir.clone().normalize();
    const e1 = a.sh.clone().add(nd.clone().applyAxisAngle(bendAxis, ang).multiplyScalar(a.L1));
    const e2 = a.sh.clone().add(nd.clone().applyAxisAngle(bendAxis, -ang).multiplyScalar(a.L1));
    const midP = a.sh.clone().addScaledVector(dir, .5);
    const elbow = !pick ? e2 : (e1.clone().sub(midP).dot(pv) >= e2.clone().sub(midP).dot(pv) ? e1 : e2);
    const wrist = hand.clone().addScaledVector(hand.clone().sub(elbow).normalize(), -.06);
    bone(a.up, a.sh, elbow); bone(a.fo, elbow, wrist); a.elbowJ.position.copy(elbow); a.wristJ.position.copy(wrist);
    a.hand.position.copy(hand); a.hand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), hand.clone().sub(elbow).normalize());
    if (a.bangle) { a.bangle.position.lerpVectors(elbow, hand, .82); a.bangle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), hand.clone().sub(elbow).normalize()); }
  };
  // turn a fist so the fingers close round a handle running between two points
  g.userData.grip = (side, p1, p2) => {
    const a = arms[side]; const l1 = g.worldToLocal(p1.clone()), l2 = g.worldToLocal(p2.clone());
    const along = l2.sub(l1).normalize();
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(a.hand.quaternion);
    const up = new THREE.Vector3().crossVectors(fwd, along).normalize();
    if (up.lengthSq() > 1e-6) { const m = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(up, fwd), up, fwd); a.hand.quaternion.setFromRotationMatrix(m); }
  };
  return shadows(g);
}

// ------------------------------------------------------------------ scene 1: the kancha machine
export function kancha(el) {
  const s = stage(el, { cam: [1.4, 3.1, 8.0], target: [.65, 1.75, 0], fov: 30, swing: .55, spin: 1.1, exposure: 1.05, env: .8, key: 2.6, rim: 1.6 });
  if (!s) return false;
  const root = new THREE.Group(); s.scene.add(root);
  const wood = std({ map: tex.staves(), roughness: .72, metalness: 0 });
  const woodIn = std({ map: tex.staves(), color: 0x7a5236, roughness: .85, side: THREE.BackSide });
  const iron = std({ color: 0x2b2e35, metalness: .85, roughness: .42 });
  const castIron = std({ color: 0x1c1e23, metalness: .7, roughness: .55 });
  const steel = std({ color: 0xe6e9ee, metalness: 1, roughness: .18 });
  const brass = std({ color: 0xcfa548, metalness: 1, roughness: .3 });
  const handleWood = std({ color: 0x7b4720, roughness: .45, metalness: 0 });
  const H = 2.2, RT = 1.0, RB = .88, rAt = y => RB + (RT - RB) * y / H;
  const tub = new THREE.Mesh(new THREE.CylinderGeometry(RT, RB, H, 72, 1, true), wood); tub.position.y = H / 2; root.add(tub);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(RT - .06, RB - .06, H - .05, 72, 1, true), woodIn); inner.position.y = H / 2 + .02; root.add(inner);
  const lip = new THREE.Mesh(new THREE.RingGeometry(RT - .065, RT, 72), std({ color: 0x9a6a3e, roughness: .8, side: THREE.DoubleSide })); lip.rotation.x = -Math.PI / 2; lip.position.y = H; root.add(lip);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(RB, 48), std({ color: 0x4a2c14 })); bottom.rotation.x = -Math.PI / 2; bottom.position.y = .01; root.add(bottom);
  [.32, 1.12, 1.9].forEach(y => {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(rAt(y + .07) + .018, rAt(y - .07) + .018, .15, 72, 1, true), iron); band.position.y = y; root.add(band);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + .3; const rv = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), steel); rv.position.set(Math.cos(a) * (rAt(y) + .032), y, Math.sin(a) * (rAt(y) + .032)); root.add(rv); }
  });
  // drain cork near the bottom
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .12, 20), std({ color: 0xb98d5a, roughness: .9 })); cork.rotation.z = Math.PI / 2; cork.position.set(rAt(.62) + .03, .62, .25); root.add(cork);
  // crushed ice and rock salt
  const iceTop = H - .1;
  const slush = new THREE.Mesh(new THREE.RingGeometry(.5, RT - .065, 64), std({ color: 0xdfeefa, roughness: .35 })); slush.rotation.x = -Math.PI / 2; slush.position.y = iceTop - .04; root.add(slush);
  const iceMat = new THREE.MeshPhysicalMaterial({ color: 0xeef7ff, roughness: .08, metalness: 0, clearcoat: 1, clearcoatRoughness: .1, transparent: true, opacity: .9, envMapIntensity: 1.4 });
  const r = rng(11);
  for (let i = 0; i < 70; i++) {
    const ice = new THREE.Mesh(new THREE.IcosahedronGeometry(.07 + r() * .1, 0), iceMat);
    const a = r() * Math.PI * 2, d = .56 + r() * .36;
    ice.position.set(Math.cos(a) * d, iceTop + r() * .1, Math.sin(a) * d); ice.rotation.set(r() * 3, r() * 3, r() * 3); ice.scale.set(1, .7 + r() * .5, 1);
    root.add(ice);
  }
  const salt = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .03, .03), std({ color: 0xffffff, roughness: .4 }), 160);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, d = .54 + r() * .4; e.set(r() * 3, r() * 3, r() * 3); q.setFromEuler(e); m4.compose(new THREE.Vector3(Math.cos(a) * d, iceTop + .06 + r() * .08, Math.sin(a) * d), q, new THREE.Vector3(1, 1, 1).multiplyScalar(.6 + r())); salt.setMatrixAt(i, m4); }
  root.add(salt);
  // the steel can of milk, frosty
  const can = new THREE.Mesh(new THREE.CylinderGeometry(.47, .47, .5, 64), steel); can.position.y = iceTop + .18; root.add(can);
  const frost = new THREE.Mesh(new THREE.CylinderGeometry(.475, .475, .2, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .35 })); frost.position.y = iceTop + .02; root.add(frost);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .06, 64), steel); lid.position.y = iceTop + .46; root.add(lid);
  const lidKnob = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, .1, 24), steel); lidKnob.position.y = iceTop + .53; root.add(lidKnob);
  // cast-iron frame clamped on the rim
  const barY = H + .62;
  const bar = new THREE.Mesh(new RoundedBoxGeometry(2.25, .13, .17, 3, .04), castIron); bar.position.y = barY; root.add(bar);
  [-1, 1].forEach(sx => {
    const leg = new THREE.Mesh(new RoundedBoxGeometry(.1, .78, .15, 2, .03), castIron); leg.position.set(sx * 1.06, barY - .36, 0); root.add(leg);
    const clamp = new THREE.Mesh(new RoundedBoxGeometry(.2, .1, .17, 2, .03), castIron); clamp.position.set(sx * .99, H - .03, 0); root.add(clamp);
  });
  const box = new THREE.Mesh(new RoundedBoxGeometry(.42, .38, .36, 3, .06), castIron); box.position.set(0, barY + .1, 0); root.add(box);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .5, 16), steel); shaft.position.y = barY - .22; root.add(shaft);
  // gear wheel on the side of the box (turns with the crank)
  const CS = 1;   // handle side of the machine
  const gear = new THREE.Group(); gear.position.set(CS * .23, barY + .1, 0);
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .035, 32), brass); wheel.rotation.z = Math.PI / 2; gear.add(wheel);
  for (let k = 0; k < 16; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(.035, .05, .03), brass); const a = k / 16 * Math.PI * 2; t.position.set(0, Math.cos(a) * .17, Math.sin(a) * .17); t.rotation.x = -a; gear.add(t); }
  for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.02, .26, .02), brass); sp.rotation.x = k * Math.PI / 4; gear.add(sp); }
  root.add(gear);
  // crank: axle out of the box, arm, wooden grip
  const crank = new THREE.Group(); crank.position.set(CS * .3, barY + .1, 0); root.add(crank);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .2, 16), steel); axle.rotation.z = Math.PI / 2; axle.position.x = CS * .02; crank.add(axle);
  const arm = new THREE.Mesh(new RoundedBoxGeometry(.06, .52, .1, 2, .025), iron); arm.position.set(CS * .12, .22, 0); crank.add(arm);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .12, 12), steel); pin.rotation.z = Math.PI / 2; pin.position.set(CS * .18, .44, 0); crank.add(pin);
  const grip = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .24, 6, 16), handleWood); grip.rotation.z = Math.PI / 2; grip.position.set(CS * .36, .44, 0); crank.add(grip);
  const gripPoint = new THREE.Object3D(); gripPoint.position.set(CS * .36, .44, 0); crank.add(gripPoint);
  // paper tag hanging from the bar
  const tagG = new THREE.Group(); tagG.position.set(-.72, barY - .05, .1); root.add(tagG);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .26, 6), std({ color: 0xc9ab72 })); string.position.y = -.13; tagG.add(string);
  const tagMat = std({ map: tex.tag(), roughness: .9, side: THREE.DoubleSide });
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(.52, .3), tagMat); tag.position.y = -.4; tag.rotation.y = .25; tagG.add(tag);
  document.fonts && document.fonts.ready.then(() => { tagMat.map = tex.tag(); tagMat.needsUpdate = true; });
  shadows(root); slush.castShadow = false;
  // cold air rising from the can
  const vapTex = tex.soft();
  const puffs = [];
  for (let i = 0; i < 9; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: vapTex, transparent: true, opacity: 0, depthWrite: false })); sp.userData.t = i / 9; root.add(sp); puffs.push(sp); }
  // salty water dripping from the cork, into a small puddle
  const drop = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 10), new THREE.MeshPhysicalMaterial({ color: 0xcfe7ff, roughness: .05, transparent: true, opacity: .85, clearcoat: 1 })); root.add(drop);
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(.4, 40), new THREE.MeshPhysicalMaterial({ color: 0x9fc3e6, roughness: .05, transparent: true, opacity: .35, clearcoat: 1 })); puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1.5, .8, 1); puddle.position.set(1.25, .005, .45); root.add(puddle);
  // Babulalji at the handle
  const dada = makePerson({ skin: 0xa86e48, hair: 0x2a221d, top: 0xf3ebd3, bottom: 0xefe7d4, glasses: false, pheta: true, tilak: true, uparna: true });
  dada.scale.setScalar(1.16); dada.position.set(1.5, 0, .55); dada.rotation.y = -Math.PI / 2 + 1.05; s.scene.add(dada);   // beside the churn, facing you
  // his other hand steadies the tub at the rim
  root.updateMatrixWorld(true);
  const restPoint = new THREE.Vector3(), poleL = new THREE.Vector3(.2, -1, .6), crankPole = new THREE.Vector3();
  const wp = new THREE.Vector3();
  let dropT = 0, spin = 0;
  s.update = (dt, t) => {
    spin += dt * 2.6; crank.rotation.x = -spin; gear.rotation.x = -spin;
    // one hand turns the handle, the other hangs relaxed at his side
    gripPoint.getWorldPosition(wp); dada.userData.reach('R', wp, crankPole.set(0, -1, 0), true);   // one hand turns the handle, elbow down
    restPoint.set(.5, .68 + Math.sin(spin) * .01, .05); dada.localToWorld(restPoint); dada.userData.reach('L', restPoint, new THREE.Vector3(0, 0, -1), true);   // the other hangs straight at his side
    dada.rotation.z = Math.sin(spin) * .025; dada.rotation.x = Math.sin(spin + 1) * .02;
    root.rotation.z = Math.sin(t * 5.2) * .004; // the tub rocks a little as the crank is turned
    tagG.rotation.z = Math.sin(t * 1.7) * .14; tagG.rotation.x = Math.sin(t * 1.3) * .08;
    puffs.forEach(p => {
      p.userData.t = (p.userData.t + dt * .16) % 1; const k = p.userData.t;
      const a = p.userData.a ?? (p.userData.a = Math.random() * 6.28);
      p.position.set(Math.cos(a) * .25 * (1 + k), iceTop + .55 + k * 1.2, Math.sin(a) * .25 * (1 + k));
      p.material.opacity = Math.sin(k * Math.PI) * .5; p.scale.setScalar(.35 + k * .9);
    });
    dropT = (dropT + dt / 2.4) % 1;
    const fall = Math.max(0, (dropT - .45) / .55);
    drop.position.set(cork.position.x + .1, .58 - fall * fall * .58, cork.position.z);
    drop.visible = dropT > .3; drop.scale.setScalar(dropT < .45 ? (dropT - .3) / .15 : 1);
  };
  return true;
}

// ------------------------------------------------------------------ scene 2: the adkitta and the dry fruits
export function adkitta(el) {
  const s = stage(el, { cam: [0.25, 2.25, 4.1], target: [0.05, .72, -.4], fov: 32, swing: .55, spin: .6, minPolar: .55, maxPolar: 1.3, exposure: 1.1, env: .9, key: 2.4, rim: 1, rimColor: 0xffe0c0, shadow: .3 });
  if (!s) return false;
  const nuts = makeNuts();
  const root = new THREE.Group(); s.scene.add(root);
  const board = new THREE.Mesh(new RoundedBoxGeometry(3.4, .14, 1.7, 4, .06), std({ map: tex.board(), roughness: .65 })); board.position.set(0, .07, .15); root.add(board);
  const top = .14;
  const bowlWood = std({ map: tex.board(), color: 0xf2d6ad, roughness: .55 });
  const steel = std({ color: 0xe8ebf0, metalness: 1, roughness: .16 });
  const iron = std({ color: 0x3a3d44, metalness: .9, roughness: .38 });
  const brass = std({ color: 0xd4a640, metalness: 1, roughness: .28 });
  // three wooden bowls: almonds, pista, kaju
  const woodBowl = (x, z) => { const b = lathe([[0, 0], [.3, .005], [.42, .06], [.47, .18], [.48, .24], [.44, .245], [.42, .19], [.37, .08], [.27, .04], [0, .04]], 64, bowlWood); b.position.set(x, top, z); root.add(b); return b; };
  woodBowl(-1.12, .5); heap(root, i => nuts.almond(i), 30, -1.12, .5, .32, top + .1, 1); heap(root, i => nuts.almond(i + 1), 16, -1.12, .5, .22, top + .2, 11);
  woodBowl(-.2, .62); heap(root, i => nuts.pista(i), 40, -.2, .62, .32, top + .1, 3); heap(root, i => nuts.pista(i + 1), 22, -.2, .62, .22, top + .19, 13);
  woodBowl(.72, .55); heap(root, i => nuts.kaju(i), 22, .72, .55, .32, top + .1, 2); heap(root, i => nuts.kaju(i + 1), 10, .72, .55, .2, top + .2, 12);
  // steel bowl that catches the slivers
  const sbowl = lathe([[0, 0], [.22, .01], [.33, .09], [.36, .17], [.34, .17], [.31, .1], [.21, .03], [0, .03]], 64, steel); sbowl.position.set(.42, top, -.38); root.add(sbowl);
  const bowlFill = new THREE.Group(); root.add(bowlFill);
  heap(bowlFill, i => (i % 4 === 3 ? nuts.pistaSliver() : i % 5 === 4 ? nuts.kajuPiece(i) : nuts.sliver()), 26, .42, -.38, .24, top + .07, 4);
  // Kasubai, sitting behind the board
  const aaji = makePerson({ skin: 0xb9805a, hair: 0xe6e2dc, top: 0x7d1d3a, bottom: 0x2e7d4f, female: true, seated: true });
  aaji.scale.setScalar(1.25); aaji.position.set(.1, 0, -1.25); root.add(aaji);
  // the adkitta, like the real one: a straight lower bar with a round hinge, a broad hammered blade and a long handle
  const hammered = canvasTex(256, 256, (g, w, h) => { const r = rng(21); g.fillStyle = '#8c9098'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { g.fillStyle = r() > .55 ? 'rgba(40,42,48,.38)' : 'rgba(225,228,234,.3)'; g.beginPath(); g.ellipse(r() * w, r() * h, .6 + r() * 2.4, .5 + r() * 1.6, r() * 3, 0, 7); g.fill(); } });
  const forged = std({ map: hammered, bumpMap: hammered, bumpScale: .7, metalness: .9, roughness: .42, color: 0xc9ccd2 });
  const tool = new THREE.Group(); root.add(tool);
  tool.position.set(.42, .6, -.62); tool.rotation.set(0, Math.PI + .32, .1); tool.scale.setScalar(.72);   // hand-sized, held in front of her
  // lower bar (the nut sits on it, next to the hinge)
  const lower = new THREE.Group(); tool.add(lower);
  const barShape = new THREE.Shape(); barShape.moveTo(.06, -.03); barShape.lineTo(1.25, -.012); barShape.quadraticCurveTo(1.29, 0, 1.25, .012); barShape.lineTo(.06, .03); barShape.closePath();
  const bar = new THREE.Mesh(new THREE.ExtrudeGeometry(barShape, { depth: .05, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 2 }), forged); bar.position.z = -.025; lower.add(bar);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.085, .028, 14, 32, Math.PI * 1.75), forged); ring.rotation.z = Math.PI * .35; ring.position.set(0, 0, 0); lower.add(ring);
  const pinM = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .13, 16), std({ color: 0x5d6068, metalness: 1, roughness: .3 })); pinM.rotation.x = Math.PI / 2; tool.add(pinM);
  const gripL = new THREE.Object3D(); gripL.position.set(1.08, 0, 0); lower.add(gripL);
  // upper arm: broad blade from the hinge, then a long straight handle
  const upper = new THREE.Group(); tool.add(upper);
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(.02, .02); bladeShape.lineTo(.04, .17); bladeShape.lineTo(.5, .3); bladeShape.lineTo(.54, .22); bladeShape.lineTo(.52, .07); bladeShape.quadraticCurveTo(.3, .03, .1, .035); bladeShape.closePath();
  const bladeM = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: .03, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2 }), forged); bladeM.position.set(0, -.015, -.015); upper.add(bladeM);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(.44, .012, .012), std({ color: 0xf2f4f7, metalness: 1, roughness: .12 })); edge.position.set(.31, .045, 0); edge.rotation.z = .02; upper.add(edge);
  const hShape = new THREE.Shape(); hShape.moveTo(0, -.03); hShape.lineTo(.78, -.016); hShape.quadraticCurveTo(.82, 0, .78, .016); hShape.lineTo(0, .03); hShape.closePath();
  const handle = new THREE.Mesh(new THREE.ExtrudeGeometry(hShape, { depth: .045, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 2 }), forged);
  handle.position.set(.47, .24, -.0225); handle.rotation.z = -.05; upper.add(handle);
  const gripU = new THREE.Object3D(); gripU.position.set(.47 + Math.cos(-.05) * .62, .24 + Math.sin(-.05) * .62, 0); upper.add(gripU);
  const work = nuts.almond(1); work.position.set(.24, .06, 0); work.rotation.y = Math.PI / 2; tool.add(work);
  const jawPoint = new THREE.Object3D(); jawPoint.position.set(.12, -.06, .06); lower.add(jawPoint);
  shadows(root);
  const flying = [];
  let phase = 0, cutDone = false;
  const wp = new THREE.Vector3(), wl = new THREE.Vector3(), mid = new THREE.Vector3();
  const poleR = new THREE.Vector3(0, -1, 0), poleL = new THREE.Vector3(0, -1, 0);
  s.update = (dt) => {
    phase = (phase + dt / 1.3) % 1;
    const press = phase < .35 ? phase / .35 : phase < .5 ? 1 : 1 - (phase - .5) / .5;
    const ease = press * press * (3 - 2 * press);
    upper.rotation.z = -.04 + (1 - ease) * .2;   // a small squeeze, as a hand really does
    // both hands squeeze the two handles
    gripU.getWorldPosition(wp); gripL.getWorldPosition(wl); mid.addVectors(wp, wl).multiplyScalar(.5);
    aaji.userData.reach('R', mid, poleR); aaji.userData.grip('R', wp, wl); jawPoint.getWorldPosition(wl); aaji.userData.reach('L', wl, poleL);
    aaji.rotation.x = ease * .04;
    if (press >= 1 && !cutDone) {
      cutDone = true;
      for (let k = 0; k < 2; k++) {
        const m = Math.random() < .3 ? nuts.pistaSliver() : nuts.sliver();
        work.getWorldPosition(mid); m.position.copy(mid);
        const to = new THREE.Vector3(.42 + (Math.random() - .5) * .3, top + .1 + Math.random() * .05, -.38 + (Math.random() - .5) * .25);
        m.userData = { from: m.position.clone(), to, t: 0, spin: new THREE.Vector3(Math.random() * 9, Math.random() * 9, Math.random() * 9) };
        m.castShadow = true; root.add(m); flying.push(m);
      }
    }
    if (press < 1) cutDone = false;
    for (let i = flying.length - 1; i >= 0; i--) {
      const m = flying[i], u = m.userData; u.t = Math.min(1, u.t + dt / .6);
      m.position.lerpVectors(u.from, u.to, u.t); m.position.y += Math.sin(u.t * Math.PI) * .08;
      if (u.t < 1) { m.rotation.x += u.spin.x * dt; m.rotation.y += u.spin.y * dt; m.rotation.z += u.spin.z * dt; }
      else { m.rotation.x = 0; m.rotation.z = 0; flying.splice(i, 1); bowlFill.add(m); if (bowlFill.children.length > 60) bowlFill.remove(bowlFill.children[26]); }
    }
  };
  return true;
}
