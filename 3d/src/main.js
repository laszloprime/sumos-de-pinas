// ===================== SUMOS DE PIÑAS 3D — juego principal =====================
import * as THREE from '../lib/three.module.min.js?v=3d6';
import { RoomEnvironment } from '../lib/RoomEnvironment.js?v=3d6';
import { CHARS, ROSTER_IDS, makeSumo, poseSumo } from './models.js?v=3d6';
import { STAGES, buildStage } from './stages.js?v=3d6';
import { MOVESET } from './moves.js?v=3d6';
// ---------- Golpes únicos de cada luchador (misma fuente que la clásica: moves.js) ----------
Object.assign(CHARS.obesinator.special, { kind: 'beam', dmg: 4, base: 3, growth: 0.035, startup: 16, active: 26, recovery: 18, multi: 6, len: 34 });
CHARS.obesinator.bottle = { proj: 'rocket', dmg: 11, base: 9, growth: 0.14, speed: 40 };
Object.assign(CHARS.bacon.special, { kind: 'proj', proj: 'bacon', ret: true, slide: false, dmg: 8, base: 6, growth: 0.1, speed: 34 });
Object.assign(CHARS.toro.special, { launch: true, dmg: 13 });
Object.assign(CHARS.budin.special, { bounces: 3, vx: 12, vy: 24, dmg: 8, base: 7, growth: 0.12 });
Object.assign(CHARS.mostazo.special, { bounce: 2 });
Object.assign(CHARS.carnicero.special, { fan: true, dmg: 5, base: 4, growth: 0.08 });
Object.assign(CHARS.combo.special, { spray: 5, dmg: 3, base: 3, growth: 0.05, speed: 30 });
Object.assign(CHARS.matambre.special, { kind: 'bite', heal: 4, bites: 3, dmg: 4, base: 2, growth: 0.012, vx: 24, vy: 20 });
Object.assign(CHARS.sudor.special, { toTrap: 45, speed: 16 });
for (const id of ROSTER_IDS) { const S = MOVESET[id]; CHARS[id].special.name = S.special.name; if (CHARS[id].bottle && S.special2) CHARS[id].bottle.name = S.special2.name; CHARS[id].moves = S; }
const PX = 0.056, PY = 0.031;
const hexn = s => parseInt(String(s).slice(1), 16);
function mv3(m, air) { const near = m.back ? -m.back : (m.near ?? 20), far = m.far ?? (20 + (m.reach || 80));
  return { s: m.startup, a: m.active, e: m.recovery, x0: near * PX, x1: far * PX, y0: -(m.y1 ?? 0) * PY - (air ? 1.2 : 0), y1: -(m.y0 ?? -170) * PY, dmg: m.dmg, base: m.pull ? 3 : 3 + m.kb * 0.7, gr: m.pull ? 0.01 : 0.05 + m.kb * 0.008, ang: m.launch ? 82 : m.pull ? 165 : m.throwBack ? 60 : m.trip ? 70 : m.low ? 28 : 38, multi: m.multi, radial: !!m.back, heavy: m.dmg >= 9, air: !!air, src: m, trip: !!m.trip }; }
const MVC = {};
function charMv(f, w, air) { const k = f.id + w + (air ? 'A' : ''); return MVC[k] || (MVC[k] = mv3(MOVESET[f.id][w], air)); }
function airOk(f) { const s = MOVESET[f.id].punch; return !s.hop && !s.trap && !s.grab && !s.counter && !s.lunge; }
const wordTex = {};
function popWord(x, y, txt, col) { let t = wordTex[txt]; if (!t) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.font = '900 36px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#2a0a2a'; g.strokeText(txt, 128, 128); g.fillStyle = col || '#fff27a'; g.fillText(txt, 128, 128); t = wordTex[txt] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; } const sp = fxSprite(t, x, y, 4, 9, 0xffffff, 1.0, false, 0, 3, 1.05); return sp; }

const $ = id => document.getElementById(id);
const canvas = $('c');
const MOBILE = (navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 900) || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const DPR_MAX = MOBILE ? 1.5 : 1.75;
if (window.__webglOK && !window.__webglOK()) { $('loading').innerHTML = '<div>Tu navegador no puede mostrar gráficos 3D (WebGL).<br><br><a class="btn play" style="display:inline-block;text-decoration:none" href="../">Jugar la versión clásica (2D)</a></div>'; throw new Error('WebGL no disponible'); }
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !MOBILE, powerPreference: MOBILE ? 'default' : 'high-performance' }); }
catch (e) { $('loading').innerHTML = '<div>Tu navegador no puede mostrar gráficos 3D (WebGL).<br><br><a class="btn play" style="display:inline-block;text-decoration:none" href="../">Jugar la versión clásica (2D)</a></div>'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, DPR_MAX));
renderer.setSize(innerWidth, innerHeight, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = MOBILE ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
try { scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; } catch (e) { console.warn('Sin mapa de entorno', e); }
const camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.5, 1500);
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.7); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 70, bottom: -40, near: 1, far: 320 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05; sun.shadow.radius = 4;
scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0xffffff, 1.2); rim.position.set(-40, 30, -60); scene.add(rim);
const fill = new THREE.DirectionalLight(0xffffff, 0.5); fill.position.set(0, 10, 80); scene.add(fill);
function onResize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', onResize);

// ---------- Sonido (sintetizado, sin archivos) ----------
let AC = null;
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); }
function sfx(type, v = 1) {
  if (!AC) return; const t = AC.currentTime, o = AC.createOscillator(), gn = AC.createGain(); o.connect(gn); gn.connect(AC.destination);
  const env = (a, d) => { gn.gain.setValueAtTime(a * v, t); gn.gain.exponentialRampToValueAtTime(0.001, t + d); o.start(t); o.stop(t + d); };
  if (type === 'hit') { o.type = 'square'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.15); env(0.25, 0.18); noise(0.12, 0.25 * v); }
  else if (type === 'heavy') { o.type = 'sawtooth'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.3); env(0.35, 0.32); noise(0.25, 0.35 * v); }
  else if (type === 'jump') { o.type = 'sine'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(520, t + 0.12); env(0.12, 0.14); }
  else if (type === 'block') { o.type = 'triangle'; o.frequency.setValueAtTime(900, t); env(0.12, 0.1); }
  else if (type === 'ko') { o.type = 'sawtooth'; o.frequency.setValueAtTime(400, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.9); env(0.35, 1.0); noise(0.9, 0.4 * v); }
  else if (type === 'menu') { o.type = 'square'; o.frequency.setValueAtTime(660, t); env(0.06, 0.07); }
  else if (type === 'ok') { o.type = 'square'; o.frequency.setValueAtTime(520, t); o.frequency.setValueAtTime(780, t + 0.07); env(0.08, 0.16); }
  else if (type === 'glass') { o.type = 'triangle'; o.frequency.setValueAtTime(3200, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.35); env(0.3, 0.4); noise(0.45, 0.5 * v); setTimeout(() => { try { noise(0.2, 0.25 * v); } catch (e) {} }, 90); }
  else if (type === 'throw') { o.type = 'sine'; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.2); env(0.1, 0.2); }
}
function noise(d, v) { if (!AC) return; const n = AC.sampleRate * d | 0, b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = AC.createBufferSource(), gn = AC.createGain(); s.buffer = b; gn.gain.value = v; s.connect(gn); gn.connect(AC.destination); s.start(); }

// ---------- Entrada: teclado, mando, táctil ----------
const keys = {};
const KMAP = [
  { l: ['KeyA'], r: ['KeyD'], jump: ['KeyW'], down: ['KeyS'], punch: ['KeyF'], kick: ['KeyG'], special: ['KeyH'], shield: [] },
  { l: ['ArrowLeft'], r: ['ArrowRight'], jump: ['ArrowUp'], down: ['ArrowDown'], punch: ['KeyK'], kick: ['KeyL'], special: ['Semicolon', 'KeyJ', 'Quote'], shield: [] }
];
const BTN = ['l', 'r', 'jump', 'up', 'down', 'punch', 'kick', 'special', 'shield'];
const touchS = [{}, {}];
let usingTouch = false;
function padsList() { const ps = navigator.getGamepads ? navigator.getGamepads() : []; return [...ps].filter(p => p && p.connected); }
function padInput(gp) {
  const b = i => gp.buttons[i] && gp.buttons[i].pressed, ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
  return { l: ax < -0.4 || b(14), r: ax > 0.4 || b(15), jump: ay < -0.5 || b(12), up: ay < -0.5 || b(12), down: ay > 0.6 || b(13), punch: b(2) || b(4), kick: b(0) || b(5), special: b(3) || b(1) || b(6) || b(7), shield: false, start: b(9), back: b(8) };
}
function readInput(p) {
  const I = {}; const sets = G.mode === 'normal' && p === 0 ? [0, 1] : [p];
  for (const s of sets) for (const k in KMAP[s]) if (KMAP[s][k].some(c => keys[c])) I[k] = true;
  if (I.jump) I.up = true;
  const pads = padsList(); const mine = G.mode === 'normal' ? (p === 0 ? pads : []) : pads.filter((_, i) => i === p);
  for (const gp of mine) { const pi = padInput(gp); for (const k of BTN) if (pi[k]) I[k] = true; }
  const T = touchS[p]; for (const k of BTN) if (T[k]) I[k] = true;
  return I;
}
// navegación de menús
const MENU_KEYS = { ArrowLeft: [1, 'left'], ArrowRight: [1, 'right'], ArrowUp: [1, 'up'], ArrowDown: [1, 'down'], KeyA: [0, 'left'], KeyD: [0, 'right'], KeyW: [0, 'up'], KeyS: [0, 'down'], KeyF: [0, 'ok'], KeyG: [0, 'ok'], KeyK: [1, 'ok'], KeyL: [1, 'ok'], Enter: [-1, 'ok'], Space: [-1, 'ok'], Escape: [-1, 'back'], Backspace: [-1, 'back'] };
addEventListener('keydown', e => {
  audio(); if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (keys[e.code]) return; keys[e.code] = true;
  if (G.state === 'fight' && e.code === 'Escape') { togglePause(); return; }
  if (G.state === 'fight' && G.paused && e.code === 'KeyQ') { G.paused = false; $('pause').classList.remove('show'); goTitle(); return; }
  const m = MENU_KEYS[e.code]; if (m && G.state !== 'fight') menuAction(m[0], m[1]);
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const padPrev = [];
function pollPadMenus() {
  padsList().forEach((gp, i) => {
    const pi = padInput(gp), pv = padPrev[i] || {}; const p = G.mode === 'normal' ? 0 : i;
    const ed = k => pi[k] && !pv[k];
    if (G.state === 'fight') { if (ed('start')) togglePause(); }
    else { if (ed('l')) menuAction(p, 'left'); if (ed('r')) menuAction(p, 'right'); if (ed('up')) menuAction(p, 'up'); if (ed('down')) menuAction(p, 'down'); if (ed('jump') || ed('start') || ed('punch')) menuAction(p, 'ok'); if (ed('back')) menuAction(p, 'back'); }
    padPrev[i] = pi;
  });
}
// táctil: igual que la versión clásica (joystick + BOF/PIS/ESP + MENÚ). Saltar = joystick hacia arriba.
function setupTouch() {
  document.querySelectorAll('.tpad').forEach(pad => {
    const p = +pad.dataset.p, T = touchS[p], stick = pad.querySelector('.stick'), knob = pad.querySelector('.knob');
    let sid = null;
    const move = e => { const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2); const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
      knob.style.transform = 'translate(' + dx * r.width * 0.36 + 'px,' + dy * r.height * 0.36 + 'px)'; T.l = dx < -0.35; T.r = dx > 0.35; T.up = dy < -0.5; T.down = dy > 0.55; T.jump = dy < -0.55; };
    const end = () => { sid = null; knob.style.transform = ''; T.l = T.r = T.up = T.down = T.jump = false; };
    stick.addEventListener('pointerdown', e => { audio(); usingTouch = true; sid = e.pointerId; stick.setPointerCapture(e.pointerId); move(e); e.preventDefault(); });
    stick.addEventListener('pointermove', e => { if (e.pointerId === sid) move(e); });
    stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
    pad.querySelectorAll('.tb').forEach(b => { const a = b.dataset.a; const on = v => { b.classList.toggle('on', v); T[a] = v; };
      b.addEventListener('pointerdown', e => { audio(); usingTouch = true; b.setPointerCapture(e.pointerId); on(true); e.preventDefault(); });
      b.addEventListener('pointerup', () => on(false)); b.addEventListener('pointercancel', () => on(false)); b.addEventListener('lostpointercapture', () => on(false)); });
  });
  addEventListener('touchstart', () => { usingTouch = true; audio(); }, { passive: true });
  $('tback').addEventListener('click', () => { goTitle(); });
}

// ---------- Estado global ----------
const G = { state: 'loading', mode: 'normal', titleFocus: 1, sel: { cur: [0, 1], lock: [false, false] }, stageSel: 0, F: [], projs: [], fx: [], S: null, t: 0, hitlag: 0, slow: 1, shake: 0, paused: false, arc: null, timer: 180 };
window.__game = G;
const STAGE_CACHE = {};
function getStage(i) { const id = STAGES[i].id; if (!STAGE_CACHE[id]) STAGE_CACHE[id] = buildStage(id); return STAGE_CACHE[id]; }
function useStage(i) {
  const S = getStage(i); if (G.S && G.S !== S) scene.remove(G.S.group); scene.add(S.group); G.S = S; G.stageIdx = i;
  const L = S.light; scene.background = S.sky; scene.fog = new THREE.Fog(S.fog[0], S.fog[1], S.fog[2]);
  sun.color.setHex(L.sun); sun.intensity = L.sunI; sun.position.set(...L.sunPos); hemi.color.setHex(L.hemiS); hemi.groundColor.setHex(L.hemiG); hemi.intensity = L.hemiI; rim.color.setHex(L.rim); rim.intensity = L.rimI; renderer.toneMappingExposure = L.exp;
}

// ---------- Retratos (render 3D a imagen) ----------
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const PORTRAIT = new Proxy({}, { get: (t, k) => t[k] || BLANK }), STAGE_IMG = new Proxy({}, { get: (t, k) => t[k] || BLANK });
let portraitsReady = false;
const MENU_MODELS = {};
function menuModel(id) { if (!MENU_MODELS[id]) MENU_MODELS[id] = makeSumo(id); return MENU_MODELS[id]; }
function snapshot(w, h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
function restoreSize() { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, DPR_MAX)); onResize(); }
function makePortraits() {
  useStage(2); G.S.group.visible = false; const bg = scene.background; scene.fog = null;
  // aislar: ocultar a los luchadores del menú (y cualquier otra cosa) para que cada retrato muestre SOLO su luchador
  const hidden = []; for (const m of menuActors) { if (m.root.visible) { m.root.visible = false; hidden.push(m.root); } }
  const hiddenF = []; for (const f of G.F) { if (f.m && f.m.root.visible) { f.m.root.visible = false; hiddenF.push(f.m.root); } }
  for (const id of ROSTER_IDS) {
    const m = menuModel(id); scene.add(m.root); m.root.visible = true; m.root.position.set(0, 0, 0); poseSumo(m, { t: 0.3, facing: 1, state: 'idle' }, 1);
    m.root.rotation.y = 0.55; const s = m.C.scale; snapshot(320, 320);
    scene.background = new THREE.Color(CHARS[id].ui).multiplyScalar(0.35);
    camera.position.set(1.2 * s, 5.2 * s, 19 * s); camera.lookAt(0, 4.8 * s, 0);
    renderer.render(scene, camera); PORTRAIT[id] = canvas.toDataURL('image/jpeg', 0.88); scene.remove(m.root);
  }
  for (const r of hidden) r.visible = true; for (const r of hiddenF) r.visible = true;
  scene.background = bg; G.S.group.visible = true;
  for (let i = 0; i < 3; i++) { useStage(i); snapshot(480, 270); camera.position.set(0, 12, 70); camera.lookAt(0, 6, 0); renderer.render(scene, camera); STAGE_IMG[i] = canvas.toDataURL('image/jpeg', 0.85); }
  restoreSize();
}

// ---------- Etiquetas sobre la cabeza ----------
function tagSprite(txt, col) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 80; const g = c.getContext('2d');
  g.fillStyle = col; g.strokeStyle = '#000'; g.lineWidth = 6; g.font = '900 44px Arial Black'; g.textAlign = 'center'; g.strokeText(txt, 64, 36); g.fillText(txt, 64, 36);
  g.beginPath(); g.moveTo(48, 52); g.lineTo(80, 52); g.lineTo(64, 74); g.closePath(); g.stroke(); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); sp.scale.set(3.2, 2, 1); sp.renderOrder = 10; return sp;
}
const PCOL = ['#ff4d4d', '#4da6ff'];

// ---------- Efectos ----------
const starTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,240,180,.9)'); gr.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 14 : 62; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
function fxSprite(tex, x, y, z, size, col, life, add, vx = 0, vy = 0, grow = 1.6) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  sp.position.set(x, y, z); sp.scale.setScalar(size); scene.add(sp); G.fx.push({ sp, life, max: life, size, vx, vy, grow }); return sp;
}
function spark(x, y, big, col = 0xffe08a) { fxSprite(starTex, x, y, 3, big ? 7 : 4.5, col, 0.22, true, 0, 0, 1.2); for (let i = 0; i < (big ? 8 : 4); i++) { const a = Math.random() * 6.28, s = 8 + Math.random() * 18; fxSprite(starTex, x, y, 3, 1.2, col, 0.3, true, Math.cos(a) * s, Math.sin(a) * s, 0.5); } }
function puff(x, y, n = 4, col = 0xffffff) { for (let i = 0; i < n; i++) fxSprite(puffTex, x + (Math.random() - 0.5) * 3, y + Math.random(), 1, 2.5 + Math.random() * 2, col, 0.5 + Math.random() * 0.3, false, (Math.random() - 0.5) * 8, 2 + Math.random() * 3, 2.2); }
const koLight = new THREE.PointLight(0xffaa44, 0, 120, 1.5); scene.add(koLight);
function koBlast(x, y, col) {
  const S = G.S, cx = Math.max(S.blast.l + 8, Math.min(S.blast.r - 8, x)), cy = Math.max(S.blast.b + 8, Math.min(S.blast.t - 6, y));
  for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, s = 15 + Math.random() * 45; fxSprite(starTex, cx, cy, 2, 2 + Math.random() * 3, i % 2 ? col : 0xffffff, 0.8, true, Math.cos(a) * s, Math.sin(a) * s, 0.4); }
  fxSprite(starTex, cx, cy, 2, 30, col, 0.5, true, 0, 0, 2.5); koLight.position.set(cx, cy, 10); koLight.color.setHex(col); koLight.intensity = 4000; G.shake = 1.2; sfx('ko');
}
function updFx(dt) {
  for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.life -= dt; const k = 1 - f.life / f.max; f.sp.position.x += f.vx * dt; f.sp.position.y += f.vy * dt; f.vx *= 0.92; f.vy *= 0.92; { const sz = f.size * (1 + k * (f.grow - 1)); f.sp.scale.set(sz * (f.ax || 1), sz, 1); } f.sp.material.opacity = Math.max(0, 1 - k);
    if (f.life <= 0) { scene.remove(f.sp); f.sp.material.dispose(); G.fx.splice(i, 1); } }
  koLight.intensity *= Math.pow(0.02, dt);
}

// ---------- Hamburguesa (proyectil) ----------
function makeBurger() {
  const g = new THREE.Group(); const bun = new THREE.MeshPhysicalMaterial({ color: 0xc9853c, roughness: 0.4, clearcoat: 0.6 });
  const top = new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), bun); top.position.y = 0.3; top.scale.y = 0.7; g.add(top);
  const pat = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.45, 24), new THREE.MeshStandardMaterial({ color: 0x4a2412, roughness: 0.8 })); g.add(pat);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 2.4), new THREE.MeshPhysicalMaterial({ color: 0xffa21a, roughness: 0.3, clearcoat: 0.5 })); ch.position.y = 0.26; ch.rotation.y = 0.6; g.add(ch);
  const lt = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.08, 18), new THREE.MeshStandardMaterial({ color: 0x55b83a, roughness: 0.6 })); lt.position.y = -0.26; g.add(lt);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.2, 0.45, 24), bun); bot.position.y = -0.5; g.add(bot);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

function makeNori() {
  const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? 0.45 : 1.5; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath();
  s.holes.push(new THREE.Path().absarc(0, 0, 0.28, 0, Math.PI * 2, true));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }); g.center();
  const mt = new THREE.MeshPhysicalMaterial({ color: 0x1d3a1f, roughness: 0.45, clearcoat: 0.5, sheen: 0.6, sheenColor: new THREE.Color(0x4a8a3a) });
  const o = new THREE.Mesh(g, mt); o.castShadow = true; const grp = new THREE.Group(); grp.add(o); grp.userData.spinAxis = 'z'; return grp;
}
function makeFries() {
  const g = new THREE.Group(); const fry = new THREE.MeshStandardMaterial({ color: 0xf6c445, roughness: 0.5 });
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.8, 0.28), fry); f.position.set((i % 3 - 1) * 0.45, (Math.floor(i / 3) - 0.5) * 0.5, (i % 2) * 0.3); f.rotation.z = Math.PI / 2 + (i - 2.5) * 0.12; f.castShadow = true; g.add(f); }
  return g;
}
function makeBottle() { const g = new THREE.Group(); const glass = new THREE.MeshPhysicalMaterial({ color: 0x2e8b3a, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.85 }); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.4, 16), glass)); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.42, 0.8, 16), glass); n.position.y = 1.05; g.add(n); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function makeLolli() { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.25, 32), new THREE.MeshPhysicalMaterial({ color: 0xff4fa0, roughness: 0.15, clearcoat: 1 })); d.rotation.x = Math.PI / 2; g.add(d); const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.14, 8, 30), new THREE.MeshPhysicalMaterial({ color: 0xffd23f, roughness: 0.2, clearcoat: 1 })); r2.position.z = 0.13; g.add(r2); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.8), new THREE.MeshStandardMaterial({ color: 0xffffff })); st.position.y = -1.6; g.add(st); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function makeSweat() { const g = new THREE.Group(); const mt = new THREE.MeshPhysicalMaterial({ color: 0x9fdcff, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.7 }); for (let i = 0; i < 7; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.35 + (i % 3) * 0.15, 12, 8), mt); d.position.set((i - 3) * 0.35, Math.sin(i * 2) * 0.4, (i % 2) * 0.3); d.scale.set(1.4, 0.8, 1); g.add(d); } return g; }
function makeCheeseMouse() { const g = new THREE.Group(); const fur = new THREE.MeshStandardMaterial({ color: 0x9e9e9e, roughness: 0.85 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), fur); b.scale.set(1.4, 0.9, 1); g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), fur); h.position.x = 0.6; g.add(h); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: 0xff9db0 })); e.position.set(0.55, 0.3, s * 0.2); e.scale.z = 0.3; g.add(e); } const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.2, 3), new THREE.MeshPhysicalMaterial({ color: 0xffc22a, roughness: 0.4 })); ch.rotation.x = Math.PI / 2; ch.position.set(1.0, 0, 0); g.add(ch); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function makeRocket() { const g = new THREE.Group(); const st = new THREE.MeshPhysicalMaterial({ color: 0xaeb9c1, metalness: 0.9, roughness: 0.25 }); const fist = new THREE.Mesh(new THREE.SphereGeometry(0.9, 18, 12), st); fist.position.x = 0.6; fist.scale.set(1, 0.85, 0.85); g.add(fist); const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 1.6, 14), st); arm.rotation.z = Math.PI / 2; arm.position.x = -0.6; g.add(arm); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 12), new THREE.MeshBasicMaterial({ color: 0xff7a1a })); fl.rotation.z = Math.PI / 2; fl.position.x = -2.1; g.add(fl); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function makeBaconStrip() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.32, 0.12), new THREE.MeshStandardMaterial({ color: i === 1 ? 0xffe8d0 : 0xc8453a, roughness: 0.5 })); b.position.y = (i - 1) * 0.3; b.rotation.z = Math.sin(i) * 0.1; g.add(b); } return g; }
function makeMustard() { const g = new THREE.Group(); const mt = new THREE.MeshPhysicalMaterial({ color: 0xffcc00, roughness: 0.2, clearcoat: 1 }); for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.5 - i * 0.08, 10, 8), mt); d.position.x = -i * 0.6; g.add(d); } return g; }
function makeProj(kind) { if (kind === 'sweat') return makeSweat(); if (kind === 'bottle') return makeBottle(); return kind === 'nori' ? makeNori() : kind === 'fries' ? makeFries() : makeBurger(); }
// ---------- Física y combate (estilo Smash) ----------
const GRAV = 88, FALL = 40, FFALL = 64, WALK = 14, AIRACC = 70, AIRMAX = 13.5, JUMP = 40, DJUMP = 36, UPV = 50, KB = 4.1;
const MV = {
  punch: { s: 5, a: 4, e: 11, x0: 1.0, x1: 5.6, y0: 2.0, y1: 4.9, dmg: 6, base: 5, gr: 0.09, ang: 35 },
  kick: { s: 11, a: 5, e: 16, x0: 0.6, x1: 6.0, y0: -0.2, y1: 3.2, dmg: 11, base: 8, gr: 0.15, ang: 42, heavy: true },
  apunch: { s: 4, a: 6, e: 10, x0: 0.6, x1: 5.4, y0: 1.4, y1: 4.8, dmg: 7, base: 6, gr: 0.1, ang: 40, air: true },
  kickF: { s: 4, a: 24, e: 10, x0: 0.4, x1: 5.6, y0: -0.2, y1: 3.4, dmg: 2.6, base: 2.5, gr: 0.03, ang: 30, multi: 5, fin: { dmg: 4, base: 8, gr: 0.13, ang: 40 } },
  airF: { s: 3, a: 20, e: 8, x0: -1.5, x1: 4.8, y0: -1.2, y1: 3.0, dmg: 2.6, base: 2.5, gr: 0.03, ang: 30, multi: 5, air: true, fin: { dmg: 4, base: 7, gr: 0.12, ang: 45 } },
  air: { s: 5, a: 16, e: 8, x0: -2.6, x1: 2.8, y0: -1.8, y1: 2.0, dmg: 12, base: 7, gr: 0.12, ang: -72, meteor: true, air: true, heavy: true },
  rollfwd: { s: 5, a: 14, e: 12, x0: -4.4, x1: 4.4, y0: -0.3, y1: 4.6, dmg: 8, base: 6, gr: 0.1, ang: 35, radial: true, roll: 'fwd' },
  rollspin: { s: 6, a: 28, e: 12, x0: -5.2, x1: 5.2, y0: -0.3, y1: 4.6, dmg: 3, base: 3, gr: 0.04, ang: 40, radial: true, multi: 8, roll: 'spin' },
  up: { s: 2, a: 20, e: 0, x0: -3.4, x1: 3.4, y0: -0.5, y1: 6.2, dmg: 8, base: 6, gr: 0.1, ang: 80, air: true }
};
function spMove(C) { const s = C.special; return { ang0: 0, s: s.kind === 'proj' ? 10 : 4, a: 999, e: 0, x0: s.slide ? 0 : 0.3, x1: s.slide ? 5.5 : 4.8, y0: s.slide ? -0.5 : 0.3, y1: s.slide ? 2.6 : 5.4, dmg: s.dmg, base: s.base, gr: s.growth, ang: s.launch ? 80 : s.kind === 'leap' ? 55 : 36, heavy: true, sp: s }; }

function makeFighter(id, p, x, cpu) {
  const m = makeSumo(id); scene.add(m.root); const C = CHARS[id];
  const tag = tagSprite(cpu != null && cpu !== false ? 'CPU' : 'J' + (p + 1), PCOL[p]); scene.add(tag);
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.6 * C.scale, 3.1 * C.scale, 40), new THREE.MeshBasicMaterial({ color: PCOL[p], transparent: true, opacity: 0.55, depthWrite: false })); ring.rotation.x = -Math.PI / 2; scene.add(ring);
  const rev = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.4, 32), new THREE.MeshStandardMaterial({ color: PCOL[p], emissive: PCOL[p], emissiveIntensity: 1.5, transparent: true, opacity: 0.8 })); rev.visible = false; scene.add(rev);
  return { id, C, m, p, tag, ring, rev, x, y: 0, vx: 0, vy: 0, face: x < 0 ? 1 : -1, ground: true, plat: null, jumps: 1, pct: 0, shownPct: 0, stocks: 3, state: 'idle', act: null, af: 0, lag: 0, hitstun: 0, launch: 0, shield: 1, broken: 0, inv: 0, cpu: cpu === false ? null : cpu, upUsed: false, airSp: false, helpless: false, dead: false, out: false, respawn: 0, revive: 0, inp: {}, prev: {}, flash: 0, impact: 0, sc: C.scale, cool: 0, drop: 0, hitSet: null, face2: 'idle', faceT: 0, animT: Math.random() * 5, ai: null, kos: 0 };
}
const HW = f => 3.15 * f.sc, HH = f => 5.6 * f.sc;
function removeFighter(f) { scene.remove(f.m.root, f.tag, f.ring, f.rev); if (f.beam) scene.remove(f.beam); }

function startAct(f, mv, name) { f.act = mv; f.actName = name; f.af = 0; f.hitSet = new Set(); const L = mv.src && mv.src.lunge; f.lungeV = Array.isArray(L) ? L[0] + Math.random() * (L[1] - L[0]) : (L || 0); }
function onSolid(f) { return f.ground && f.plat && !f.plat.soft; }
function land(f, pl) {
  const wasAct = f.act, fast = f.vy < -30; f.ground = true; f.plat = pl; f.y = pl.y; f.vy = 0; f.jumps = 1; f.upUsed = false; f.airSp = false; f.helpless = false;
  if (wasAct && wasAct.sp && wasAct.sp.slam) { shockwave(f, wasAct); const sp = wasAct.sp;
    if (sp.bounces && (f.bn || 0) < sp.bounces - 1) { f.bn = (f.bn || 0) + 1; const o = G.F.find(x => x !== f && !x.dead); if (o) f.face = Math.sign(o.x - f.x) || f.face; f.vy = sp.vy * 0.85; f.vx = f.face * sp.vx; f.ground = false; f.y += 0.05; f.af = 4; f.hitSet = new Set(); popWord(f.x, f.y + 8 * f.sc, '¡BOING!', '#ffd7a8'); return; }
    f.act = null; f.lag = 14; }
  else if (wasAct && (wasAct.air || (wasAct.sp && wasAct.sp.kind === 'leap'))) { f.act = null; f.lag = wasAct === MV.air ? 12 : 8; if (wasAct === MV.air) { puff(f.x, f.y, 6); G.shake = Math.max(G.shake, 0.3); } }
  if (fast || f.m.C.weight > 1.2) { puff(f.x, f.y, fast ? 6 : 2); f.impact = Math.max(f.impact, fast ? 0.8 : 0.3); }
  if (f.hitstun > 0 && fast) { f.vy = -f.vy * 0.25; f.ground = f.vy < 3; if (!f.ground) f.y += 0.05; }
}
function shockwave(f, mv) {
  const big = mv.sp && mv.sp.wave; puff(f.x - 4, f.y, big ? 10 : 5, 0xffe2b0); puff(f.x + 4, f.y, big ? 10 : 5, 0xffe2b0); if (big) { puff(f.x - 9, f.y, 6, 0xffe2b0); puff(f.x + 9, f.y, 6, 0xffe2b0); G.shake = 1.1; } G.shake = Math.max(G.shake, 0.7); sfx('heavy');
  for (const o of G.F) if (o !== f && !o.dead && Math.abs(o.x - f.x) < ((mv.sp && mv.sp.wave) || 9) * f.sc && Math.abs(o.y - f.y) < 5) hit(f, o, { ...mv, ang: 70, dmg: mv.dmg * 0.8 }, Math.sign(o.x - f.x) || f.face);
}
function hit(att, def, mv, dirx) {
  if (def.inv > 0 || def.dead || def.revive > 0) return false;
  const dsrc = def.act && def.act.src;
  if (dsrc && dsrc.counter && def.af >= dsrc.startup && def.af <= dsrc.startup + dsrc.active) { // Capotazo del torero
    popWord(def.x, def.y + 8 * def.sc, dsrc.text || '¡OLÉ!', '#ffd400'); puff(def.x + def.face * 3, def.y + 3, 6, 0xd4142b); def.af = dsrc.startup + dsrc.active; sfx('block');
    if (!mv.isProj) { def.hitSet.add(att); hit(def, att, { dmg: dsrc.cdmg || 10, base: 9, gr: 0.14, ang: 45, heavy: true }, Math.sign(att.x - def.x) || def.face); }
    return true;
  }
  const pw = (att.C.power || 1) * (att.C.rage && att.pct >= 100 ? 1.2 : 1), dmg = mv.dmg * pw;
  if (def.state === 'shield' && def.shield > 0 && !(mv.src && mv.src.grab)) {
    def.shield -= dmg * 0.022; def.vx = dirx * (6 + mv.base * 0.6); att.vx = -dirx * 5; spark((att.x + def.x) / 2, def.y + 3 * def.sc, false, 0x66ccff); sfx('block'); G.hitlag = 0.05;
    if (def.shield <= 0) { def.shield = 0; def.broken = 2.2; def.state = 'hit'; def.vy = 22; def.ground = false; G.banner && showBanner('¡ESCUDO ROTO!', 900); }
    return true;
  }
  def.pct = Math.min(999, def.pct + dmg);
  let kb = (mv.base + mv.gr * def.pct) * KB / def.C.weight * (pw > 1 ? 1.06 : 1);
  if (def.C.slippery) kb *= 0.88;
  let ang = mv.ang; if (mv.meteor && def.ground) ang = 75;
  const a = ang * Math.PI / 180; def.vx = Math.cos(a) * kb * dirx; def.vy = Math.sin(a) * kb;
  if (def.vy > 0) { def.ground = false; def.y += 0.05; }
  def.launch = kb; def.hitstun = Math.min(1.25, 0.12 + kb * 0.0085) + (mv.trip ? 0.55 : 0); if (mv.trip) { def.face2 = 'hurt'; puff(def.x, def.y, 4, 0x9fdcff); } def.act = null; def.lag = 0; def.helpless = false; def.upUsed = false; def.airSp = false; def.jumps = Math.max(def.jumps, 1);
  const S2 = mv.src;
  if (S2) {
    if (S2.throwBack) { def.x = att.x - att.face * 3.4 * att.sc; def.vx = -att.face * Math.max(8, Math.abs(def.vx) * 0.8); def.vy = Math.max(def.vy, 22); def.ground = false; def.y += 0.3; G.shake = 1; puff(def.x, def.y, 8, 0xe0d0b0); }
    if (S2.slow) def.slowT = Math.max(def.slowT || 0, S2.slow / 60);
    if (S2.root) def.rootT = Math.max(def.rootT || 0, S2.root / 60);
    if (S2.dizzy) { def.hitstun += S2.dizzy / 60; def.dizzyT = def.hitstun; }
    if (S2.text) popWord(def.x, def.y + 8.5 * def.sc, S2.text, '#fff27a');
  }
  if (att.act && att.act.sp && att.act.sp.kind === 'bite') att.latchN = (att.latchN || 0) + 1;
  def.flash = 0.12; def.impact = 1.2; def.face2 = 'hurt'; def.faceT = 0.5; def.lastHit = att; def.face = -Math.sign(dirx) || def.face;
  G.hitlag = Math.min(0.16, 0.035 + dmg * 0.005); G.shake = Math.max(G.shake, Math.min(1, kb / 90));
  const hx = (att.x + def.x) / 2 + dirx * 0.5, hy = def.y + 3.2 * def.sc;
  spark(hx, hy, kb > 50, kb > 70 ? 0xff6a3a : 0xffe08a); sfx(mv.heavy || kb > 50 ? 'heavy' : 'hit', Math.min(1.4, 0.6 + kb / 80));
  att.face2 = 'shout'; att.faceT = 0.3;
  if (mv.sp && mv.sp.heal) { att.pct = Math.max(0, att.pct - mv.sp.heal); spark(att.x, att.y + 6 * att.sc, false, 0x7dff7a); }
  if (att.act && att.act.sp && att.act.sp.kind === 'cannon') { att.rollDir = -(att.rollDir || att.face); att.face = att.rollDir; att.hitSet.clear(); att.x += att.rollDir * 2.5; }
  if (att.act && att.act.sp && att.act.sp.kind === 'dash') { att.vx *= 0.25; att.af = Math.max(att.af, (att.act.sp.frames || 24) - 6); }
  return true;
}
function hitboxCheck(f, mv) {
  const s = f.sc, x0 = f.face > 0 ? f.x + mv.x0 * s : f.x - mv.x1 * s, x1 = f.face > 0 ? f.x + mv.x1 * s : f.x - mv.x0 * s, y0 = f.y + mv.y0 * s, y1 = f.y + mv.y1 * s;
  for (const o of G.F) { if (o === f || o.dead || f.hitSet.has(o)) continue;
    if (x1 > o.x - HW(o) && x0 < o.x + HW(o) && y1 > o.y && y0 < o.y + HH(o)) { f.hitSet.add(o); const dir = mv === MV.up || mv.meteor || mv.radial ? (Math.sign(o.x - f.x) || f.face) : f.face; hit(f, o, mv, dir); } }
}
function respawn(f) { f.dead = false; f.x = f.p === 0 ? -6 : 6; f.y = 26; f.vx = f.vy = 0; f.pct = 0; f.ground = false; f.revive = 2.4; f.inv = 2.4 + 1.2; f.act = null; f.hitstun = 0; f.helpless = false; f.jumps = 1; f.upUsed = false; f.shield = 1; f.broken = 0; f.m.root.visible = true; f.tag.visible = true; f.rev.visible = true; f.face = f.p === 0 ? 1 : -1; }
function ko(f) {
  koBlast(f.x, f.y + 3, f.lastHit ? parseInt(PCOL[f.lastHit.p].slice(1), 16) : 0xffaa44);
  f.stocks--; f.dead = true; f.m.root.visible = false; f.tag.visible = false; f.ring.visible = false; f.act = null; f.respawn = 1.4; f.vx = f.vy = 0; if (f.lastHit) f.lastHit.kos++;
  if (f.stocks <= 0) { f.out = true; f.respawn = 1e9; endMatch(); } else showBanner('¡FUERA!', 700, true);
}

function updFighter(f, dt) {
  f.animT += dt; if (f.faceT > 0) { f.faceT -= dt; if (f.faceT <= 0) f.face2 = 'idle'; }
  if (f.dead) { if (!f.out) { f.respawn -= dt; if (f.respawn <= 0) respawn(f); } return; }
  const I = f.inp, Pv = f.prev, pr = k => I[k] && !Pv[k];
  if (f.slowT > 0) f.slowT -= dt; if (f.rootT > 0) f.rootT -= dt; if (f.dizzyT > 0) f.dizzyT -= dt;
  f.inv = Math.max(0, f.inv - dt); f.flash -= dt; f.drop -= dt; f.impact *= Math.pow(0.05, dt);
  const dir = (I.r ? 1 : 0) - (I.l ? 1 : 0);
  if (f.revive > 0) { f.revive -= dt; f.vx = f.vy = 0; f.state = 'idle'; if (f.revive < 2.0 && (dir || pr('jump') || pr('punch') || pr('kick') || pr('down'))) f.revive = 0; if (f.revive <= 0) { f.rev.visible = false; } return; }
  if (!(f.state === 'shield')) f.shield = Math.min(1, f.shield + dt * 0.1);
  const S = G.S;
  if (f.broken > 0) { f.broken -= dt; f.state = 'hit'; f.face2 = 'hurt'; if (f.broken <= 0) f.shield = 0.4; physics(f, dt, true); return; }
  if (f.hitstun > 0) { f.hitstun -= dt; const k = Math.pow(0.18, dt); f.vx *= k; if (f.vy > 0) f.vy *= Math.pow(0.4, dt); f.state = f.launch > 48 ? 'tumble' : 'hit'; physics(f, dt, false); if (f.hitstun <= 0 && f.launch > 48) { f.state = 'air'; } return; }
  if (f.lag > 0) { f.lag--; f.state = 'land'; f.vx *= Math.pow(0.001, dt); physics(f, dt, true); return; }
  if (f.act) { runAct(f, dt, dir, pr); return; }
  if (f.ground) {
    const shieldHeld = I.shield || (I.down && onSolid(f));
    if (pr('down') && f.plat && f.plat.soft && !I.shield) { f.drop = 0.25; f.ground = false; f.y -= 0.05; f.state = 'air'; }
    else if (pr('jump') && !(f.rootT > 0)) { f.vy = JUMP * (f.slowT > 0 ? 0.8 : 1); f.ground = false; f.state = 'air'; puff(f.x, f.y, 3); sfx('jump'); if (dir) f.vx = dir * WALK * 0.9; }
    else if (shieldHeld) { f.state = 'shield'; f.shield -= dt * 0.15; f.vx *= Math.pow(0.0001, dt); if (f.shield <= 0) { f.shield = 0; f.broken = 2.2; f.vy = 20; f.ground = false; } }
    else {
      if (dir) f.face = dir;
      if (pr('special')) { if (I.up) upSpecial(f, dir); else special(f); }
      else if (pr('punch')) f.C.roller ? startAct(f, MV.rollfwd, 'rollfwd') : startAct(f, charMv(f, 'punch'), 'punch');
      else if (pr('kick')) f.C.roller ? startAct(f, MV.rollspin, 'rollspin') : startAct(f, charMv(f, 'kick'), 'kick');
      if (!f.act) { const w = WALK * (1.15 - 0.15 * f.C.weight) * (f.rootT > 0 ? 0 : f.slowT > 0 ? 0.45 : 1); const tv = dir * w; f.vx += Math.sign(tv - f.vx) * Math.min(Math.abs(tv - f.vx), 90 * dt); f.state = Math.abs(f.vx) > 1 ? 'walk' : 'idle'; }
    }
    physics(f, dt, true);
  } else {
    if (dir) { if (f.vx * dir < AIRMAX) f.vx += dir * AIRACC * dt; } else f.vx *= Math.pow(0.4, dt);
    if (!f.helpless) {
      if (pr('jump') && f.jumps > 0) { f.vy = DJUMP; f.jumps = 0; if (dir) { f.vx = dir * AIRMAX; f.face = dir; } puff(f.x, f.y, 3); sfx('jump'); }
      if (pr('special')) { if (I.up && !f.upUsed) upSpecial(f, dir); else if (!I.up && !f.airSp) { if (dir) f.face = dir; f.airSp = true; special(f); } }
      else if (pr('kick')) f.C.roller ? startAct(f, MV.rollspin, 'rollspin') : startAct(f, f.C.multiKick ? MV.airF : MV.air, f.C.multiKick ? 'airkick' : 'air');
      else if (pr('punch')) { if (dir) f.face = dir; f.C.roller ? startAct(f, MV.rollfwd, 'rollfwd') : startAct(f, airOk(f) ? charMv(f, 'punch', true) : MV.apunch, 'apunch'); }
    }
    if (I.down && f.vy < 8) f.ff = true;
    f.state = f.helpless ? 'helpless' : 'air';
    physics(f, dt, false);
  }
}
function upSpecial(f, dir) { startAct(f, MV.up, 'up'); f.upUsed = true; f.ground = false; f.vy = UPV; f.vx = (dir || f.face) * 9; if (dir) f.face = dir; f.y += 0.05; puff(f.x, f.y, 5, 0xffe0a0); sfx('jump', 1.3); f.face2 = 'shout'; f.faceT = 0.5; }
function special(f) {
  if (f.C.bottle && f.inp.down && f.ground) { if (f.cool > 0) return; startAct(f, { ...spMove(f.C), sp: { kind: 'proj', bottle: true } }, 'sp'); f.face2 = 'shout'; f.faceT = 0.5; return; }
  const s = f.C.special, mv = spMove(f.C); if (f.cool > 0 && s.kind === 'proj') return; startAct(f, mv, 'sp');
  f.face2 = 'shout'; f.faceT = 0.6; f.bn = 0; f.latchN = 0; f.latchT = 0;
  if (s.kind === 'leap') { f.vy = s.vy; f.vx = f.face * s.vx; f.ground = false; f.y += 0.05; sfx('jump', 1.2); }
  if (s.kind === 'dash') { sfx('throw'); }
}
function runAct(f, dt, dir, pr) {
  const mv = f.act; f.af++; const af = f.af;
  if (mv === MV.up) { f.state = 'up'; if (af >= 2 && af <= 22) hitboxCheck(f, mv); if (dir && f.vx * dir < 10) f.vx += dir * 30 * dt; physics(f, dt, false); if (af > 22) { f.act = null; f.helpless = true; } return; }
  if (mv.sp) { const s = mv.sp;
    if (s.kind === 'dash') { const N = s.frames || 24; f.state = s.slide ? 'slide' : 'dash'; f.vx = af < N - 6 ? f.face * s.speed : f.vx * 0.85; if (!f.ground) f.vy = Math.max(f.vy, -6); if (af > 3 && af < N - 4) hitboxCheck(f, mv); if (af % 4 === 0 && f.ground) puff(f.x - f.face * 2, f.y, 1, s.slide ? 0xffd7a8 : 0xffffff);
      if (af >= N) { f.act = null; f.lag = 6; } physics(f, dt, f.ground); if (!f.ground && af >= N) { f.lag = 0; } return; }
    if (s.kind === 'cannon') { const N = 120; f.state = af <= 10 ? 'rollend' : 'cannon'; f.k = af <= 10 ? af / 10 : Math.min(1, (af - N) / 16 + 0.0);
      if (af <= 10) { f.vx = 0; f.rollDir = f.face; }
      else if (af <= N) { if (!f.rollDir) f.rollDir = f.face; f.vx = f.rollDir * (s.speed || 26);
        const mn = G.S.main; if (f.ground && ((f.x < mn.x0 + 2.5 && f.rollDir < 0) || (f.x > mn.x1 - 2.5 && f.rollDir > 0))) { f.rollDir *= -1; f.face = f.rollDir; f.hitSet.clear(); puff(f.x, f.y + 2, 5); G.shake = Math.max(G.shake, 0.4); }
        if (af % 10 === 0) f.hitSet.clear(); if (af > 12) hitboxCheck(f, { ...mv, x0: -4.6, x1: 4.6, y0: -0.3, y1: 4.8, radial: true }); if (af % 4 === 0 && f.ground) puff(f.x - f.rollDir * 2.5, f.y, 1, 0xffd0a0); }
      else { f.vx *= 0.8; f.state = 'rollend'; f.k = Math.min(1, (af - N) / 16); }
      if (af >= N + 16) { f.act = null; f.rollDir = 0; }
      physics(f, dt, f.ground); if (!f.ground && af > 10 && af <= N) { /* en el aire sigue */ } return; }
    if (s.kind === 'leap') { f.state = 'leap'; if (s.slam && !s.bounces && f.vy < 0 && af > 8) f.vy = -60; if (af > 3) hitboxCheck(f, mv); if (dir && !s.slam) f.vx += dir * 10 * dt; physics(f, dt, false); if (af > 160) f.act = null; return; }
    if (s.kind === 'frenzy') { f.state = 'frenzy'; f.vx *= 0.8; const N = s.frames; if (af % 5 === 0) { f.hitSet.clear(); if (f.ground) { puff(f.x + (af % 10 ? 2 : -2), f.y, 1); G.shake = Math.max(G.shake, 0.25); } } const fin = af > N - 6; hitboxCheck(f, fin ? { ...mv, x0: -4.8, x1: 4.8, y0: -0.5, y1: 3.6, radial: true, dmg: 6, base: 9, gr: 0.15, ang: 50 } : { ...mv, x0: -4.6, x1: 4.6, y0: -0.5, y1: 3.4, radial: true, ang: 25 }); physics(f, dt, f.ground); if (af >= N) { f.act = null; f.lag = 8; } return; }
    if (s.kind === 'proj') { f.state = 'throw'; f.k = Math.min(1, af / 26); if (af === 10) { spawnProj3(f, s.bottle ? f.C.bottle : f.C.special); f.cool = 0.9; } if (af >= 26) f.act = null; physics(f, dt, f.ground); return; }
    if (s.kind === 'beam') { f.state = 'beam'; f.vx *= 0.7; const N = s.startup + s.active, b = ensureBeam(f), ey = f.y + 5.0 * f.sc, ex = f.x + f.face * 1.7 * f.sc;
      if (af <= s.startup) { const q = af / s.startup; b.visible = true; b.rotation.z = 0; b.scale.set(0.6 + q * 1.8, 0.6 + q * 1.8, 0.6 + q * 1.8); b.position.set(ex, ey, 1); b.geometry = BEAM_BALL; }
      else if (af <= N) { const L = s.len; b.geometry = BEAM_GEO; b.rotation.z = Math.PI / 2; const w = 1 + Math.sin(af * 1.3) * 0.2; b.scale.set(w, L, w); b.position.set(ex + f.face * L / 2, ey, 1); if ((af - s.startup) % s.multi === 1) f.hitSet.clear(); hitboxCheck(f, { ...mv, x0: 1.2, x1: L / f.sc, y0: 4.1, y1: 5.9 }); if (af % 3 === 0) fxSprite(starTex, ex + f.face * Math.random() * L, ey, 2, 1.5, 0xff5050, 0.25, true); }
      else b.visible = false;
      if (af >= N + s.recovery) { f.act = null; b.visible = false; } physics(f, dt, f.ground); return; }
    if (s.kind === 'bite') { f.state = af < 8 ? 'land' : 'leap'; f.k = 0.5;
      if (af === 8) { f.vy = s.vy; f.vx = f.face * s.vx; f.ground = false; f.y += 0.05; sfx('jump', 1.4); }
      if (f.latchN) { f.latchT = (f.latchT || 0) + 1; f.vx *= 0.5; f.vy = Math.max(f.vy, -4); if (f.latchT % 12 === 0 && f.latchN < s.bites) f.hitSet.clear(); if (f.latchT > 12 * s.bites + 6) f.act = null; }
      else if (af > 10 && f.ground) { f.act = null; f.lag = 10; }
      if (af > 8 && f.act) hitboxCheck(f, { ...mv, x0: 0.3, x1: 5.2, y0: 2.5, y1: 6.5 });
      physics(f, dt, f.ground); if (af > 150) f.act = null; return; }
  }
  f.state = f.actName === 'apunch' ? 'punch' : f.actName === 'air' ? 'airkick' : f.actName;
  if (mv.air && mv.multi) f.vy = Math.max(f.vy, -8); const tot = mv.s + mv.a + mv.e; f.k = af / tot;
  if (mv.multi && af > mv.s && (af - mv.s) % mv.multi === 0) f.hitSet.clear();
  const src = mv.src;
  if (src) {
    if (src.hop && af === mv.s && f.ground) { f.vy = src.hop * 3.2; f.ground = false; f.y += 0.05; }
    if (f.lungeV && af > mv.s - 2 && af <= mv.s + mv.a) f.vx = f.face * f.lungeV * 2.6;
    if (src.proj && af === mv.s) spawnProj3(f, { proj: src.proj, speed: src.speed * 3, dmg: src.dmg, base: 3 + src.kb * 0.6, growth: 0.04, life: (src.life || 18) / 60 * 1.2, src });
    if (src.trap && af === mv.s + 2) spawnTrap3(f, src);
    if (src.wave && af === mv.s + 1) { for (const sd of [-1, 1]) if (sd === f.face || src.back) { puff(f.x + sd * 3 * f.sc, f.y, 5, hexn(src.wave)); puff(f.x + sd * 6 * f.sc, f.y, 3, hexn(src.wave)); } G.shake = Math.max(G.shake, 0.5); sfx('heavy'); }
    if (src.cloud && af > mv.s && af <= mv.s + mv.a && af % 2 === 0) fxSprite(puffTex, f.x + f.face * (3 + (af - mv.s) * 0.45) * f.sc, f.y + 6.2 * f.sc, 1, 2.6, hexn(src.cloud), 0.6, false, f.face * 4, 0.5, 2);
    if (src.geyser && af > mv.s && af <= mv.s + mv.a) for (let i = 0; i < 2; i++) fxSprite(puffTex, f.x + f.face * (6 + (Math.random() - 0.5) * 2.5) * f.sc, f.y + Math.random() * 8, 1, 2.2, i ? hexn(src.geyser) : 0xf3e2c0, 0.4, false, 0, 22, 1.5);
    if (src.splash && af === mv.s + 6) puff(f.x + f.face * 3, f.y, 6, hexn(src.splash));
    if (src.anim === 'drill' && af > mv.s && af <= mv.s + mv.a && af % 2 === 0) fxSprite(starTex, f.x + f.face * 6 * f.sc, f.y + 4.4 * f.sc, 2, 0.9, 0xffd23f, 0.2, true, f.face * 8, 6, 0.5);
  }
  if (af > mv.s && af <= mv.s + mv.a && !(src && (src.proj || (src.counter && af <= mv.s + mv.a - 4)))) hitboxCheck(f, mv.fin && af > mv.s + mv.a - mv.multi ? { ...mv, ...mv.fin } : mv);
  if (mv === MV.air && af > mv.s) f.vy = Math.min(f.vy, -48);
  if (mv.air) { if (dir && f.vx * dir < AIRMAX) f.vx += dir * AIRACC * 0.6 * dt; physics(f, dt, false); if (mv === MV.air && af >= tot && !f.ground) { f.act = null; } }
  else { if (mv.roll === 'fwd') { f.state = 'rollfwd'; if (af > mv.s && af <= mv.s + mv.a) f.vx = f.face * 16; } else if (mv.roll === 'spin') { f.state = 'rollspin'; f.vx *= 0.5; } else f.vx *= Math.pow(0.002, dt); physics(f, dt, f.ground); }
  if (af >= tot) f.act = null;
}
function physics(f, dt, grounded) {
  const S = G.S, prevY = f.y;
  if (!f.ground) { const fm = f.ff && !f.act && f.hitstun <= 0 ? FFALL : FALL; if (f.ff && !f.act && f.hitstun <= 0 && f.vy < 2) f.vy = -FFALL; else f.vy = Math.max(f.vy - GRAV * dt, -fm); }
  else f.vy = 0;
  f.x += f.vx * dt; f.y += f.vy * dt;
  if (f.ground) {
    const pl = f.plat; if (!pl || f.x < pl.x0 - 0.6 || f.x > pl.x1 + 0.6) { f.ground = false; f.plat = null; }
    else f.y = pl.y;
  }
  if (!f.ground && f.vy <= 0) {
    for (const pl of S.allPlats) { if (pl.soft && (f.drop > 0 || (f.inp.down && f.hitstun <= 0 && !f.act))) continue; if (f.x >= pl.x0 - 0.6 && f.x <= pl.x1 + 0.6 && prevY >= pl.y - 0.01 && f.y <= pl.y) { f.ff = false; land(f, pl); break; } }
  }
  const mn = S.main, hw = HW(f) * 0.7;
  if (f.y < mn.y - 0.05 && f.y > mn.y - mn.depth - HH(f) && f.x > mn.x0 - hw && f.x < mn.x1 + hw) {
    if (prevY >= mn.y - 0.05) { f.y = mn.y; land(f, mn); }
    else { const left = Math.abs(f.x - (mn.x0 - hw)) < Math.abs(f.x - (mn.x1 + hw)); f.x = left ? mn.x0 - hw : mn.x1 + hw; f.vx = f.hitstun > 0 ? -f.vx * 0.4 : 0; }
  }
  if (f.x < S.blast.l || f.x > S.blast.r || f.y > S.blast.t || f.y < S.blast.b) ko(f);
}
function pushApart() {
  const [a, b] = G.F; if (!a || !b || a.dead || b.dead || a.revive > 0 || b.revive > 0) return;
  const min = (HW(a) + HW(b)) * 0.75, dx = b.x - a.x; if (Math.abs(dx) < min && Math.abs(a.y - b.y) < 4) { const push = (min - Math.abs(dx)) * 0.5 * (dx >= 0 ? 1 : -1); if (!(a.hitstun > 0)) a.x -= push * 0.5; if (!(b.hitstun > 0)) b.x += push * 0.5; }
}
function spawnProj3(f, P) {
  const mk = k => k === 'lolli' ? makeLolli() : k === 'cheese' ? makeCheeseMouse() : k === 'rocket' ? makeRocket() : k === 'bacon' ? makeBaconStrip() : k === 'mustard' ? makeMustard() : makeProj(k);
  const flat = P.proj === 'rocket' || P.proj === 'mustard' || P.ret;
  const one = (vx, vy, grav, life) => { const mesh = mk(P.proj); const x = f.x + f.face * 3.6 * f.sc, y = f.y + (P.proj === 'sweat' ? 1.2 : P.proj === 'mustard' ? 4.8 : 4.2) * f.sc; mesh.position.set(x, y, 0); if (P.proj === 'rocket' || P.proj === 'cheese' || P.proj === 'mustard') mesh.scale.x = f.face; if (P.proj === 'cheese') f.mouseOut = 1.2; scene.add(mesh);
    G.projs.push({ mesh, x, y, vx, vy, grav, owner: f, life, spin: P.proj === 'nori' ? 30 : P.proj === 'bacon' ? 18 : (P.proj === 'rocket' || P.proj === 'cheese' || P.proj === 'mustard' || P.proj === 'sweat') ? 0.001 : P.arc ? 10 : 14, bounce: P.bounce || 0, ret: P.ret ? f.face : 0, toTrap: P.toTrap || 0, age: 0, P, mv: { dmg: P.dmg, base: P.base, gr: P.growth, ang: P.trip ? 85 : P.arc ? 45 : 32, trip: P.trip, isProj: true, src: P.src } }); };
  const sp = P.speed;
  if (P.fan) for (const vy of [8, 1.5, -5]) one(f.face * sp, vy, 3, 1.6);
  else if (P.spray) for (let i = 0; i < P.spray; i++) one(f.face * sp * (0.75 + Math.random() * 0.5), -4 + Math.random() * 12, 18, 0.45 + Math.random() * 0.15);
  else if (P.arc || P.proj === 'lolli' || P.proj === 'bottle' || P.proj === 'cheese') one(f.face * sp, P.proj === 'cheese' ? 16 : 26, 45, 2.2);
  else one(f.face * sp, P.proj === 'nori' ? 1.5 : P.proj === 'sweat' ? 3 : flat ? 0 : 6, flat ? 0 : P.proj === 'nori' ? 3 : 18, P.life || (P.ret ? 2.4 : 1.6));
  sfx('throw');
}
function updProjs(dt) {
  const fy = G.S.main.y + 0.8;
  for (let i = G.projs.length - 1; i >= 0; i--) { const p = G.projs[i]; p.life -= dt; p.age += dt; p.vy -= (p.grav ?? 18) * dt;
    if (p.ret) { p.vx -= p.ret * 48 * dt; p.y += Math.sin(p.age * 9) * 0.04; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.toTrap && p.y < fy && Math.abs(p.x) < 24) { p.y = fy; p.vy = 0; }
    if (p.bounce > 0 && p.y < fy && p.vy < 0 && Math.abs(p.x) < 24) { p.y = fy; p.vy = Math.abs(p.vy) * 0.75; p.bounce--; puff(p.x, p.y - 0.8, 2, 0xffcc88); }
    p.mesh.position.set(p.x, p.y, 0); p.mesh.rotation.z -= dt * p.spin * Math.sign(p.vx || 1);
    let dead = p.life <= 0 || p.y < fy && Math.abs(p.x) < 24;
    if (p.ret && Math.sign(p.vx) === -p.ret && Math.abs(p.x - p.owner.x) < 3) dead = true;
    if (p.toTrap && p.age > p.toTrap / 60) { spawnTrap3(p.owner, { trap: 'sweat', trapW: 60, trapLife: 300, dmg: p.mv.dmg }, p.x, p.y - 0.8); dead = true; }
    if (!dead) for (const o of G.F) if (o !== p.owner && !o.dead && Math.abs(o.x - p.x) < HW(o) + 1 && p.y > o.y - 0.5 && p.y < o.y + HH(o)) { hit(p.owner, o, p.mv, Math.sign(p.vx) || p.owner.face); dead = true; break; }
    if (dead) { puff(p.x, p.y, 3, 0xffcc88); scene.remove(p.mesh); G.projs.splice(i, 1); } }
}
// ---------- Trampas (glaseado pegajoso y charco de sudor) ----------
G.traps = [];
function spawnTrap3(f, src, x, y) { const kind = src.trap || 'sweat', w = (src.trapW || 70) * PX * 1.4, tx = x ?? f.x + f.face * (src.trapX || 110) * PX * f.sc, ty = y ?? (f.ground ? f.y : G.S.main.y);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 0.14, 28), new THREE.MeshPhysicalMaterial({ color: kind === 'frost' ? 0xfbe3ee : 0x9fdcff, roughness: kind === 'frost' ? 0.6 : 0.05, clearcoat: 1, transparent: kind !== 'frost', opacity: 0.8 }));
  mesh.position.set(tx, ty + 0.08, 0); mesh.scale.z = 0.7; mesh.receiveShadow = true; scene.add(mesh);
  if (kind === 'frost') for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshStandardMaterial({ color: [0xff6fa0, 0x7fd0ff, 0xffe066][i % 3] })); d.position.set((i - 2.5) * w * 0.32, 0.12, ((i * 7) % 3 - 1) * 0.5); mesh.add(d); }
  G.traps.push({ owner: f, kind, x: tx, y: ty, w, life: (src.trapLife || 300) / 60, mesh, dmg: src.dmg || 7 }); }
function updTraps(dt) {
  for (let i = G.traps.length - 1; i >= 0; i--) { const t = G.traps[i]; t.life -= dt; t.mesh.material.opacity = Math.min(0.8, t.life);
    for (const o of G.F) if (o !== t.owner && !o.dead && o.ground && Math.abs(o.x - t.x) < t.w + 1.5 && Math.abs(o.y - t.y) < 1) {
      if (t.kind === 'frost') { o.slowT = Math.max(o.slowT || 0, 0.4); if (Math.random() < dt * 6) puff(o.x, o.y, 1, 0xfff0f5); }
      else if (!(o.hitstun > 0)) { hit(t.owner, o, { dmg: t.dmg, base: 6, gr: 0.06, ang: 85, trip: true, isProj: true }, Math.sign(o.x - t.x) || 1); popWord(o.x, o.y + 8 * o.sc, '¡RESBALÓN!', '#9fdcff'); t.life = 0; } }
    if (t.life <= 0) { scene.remove(t.mesh); G.traps.splice(i, 1); } }
}
const BEAM_GEO = new THREE.CylinderGeometry(0.42, 0.42, 1, 14), BEAM_BALL = new THREE.SphereGeometry(0.5, 14, 10);
function ensureBeam(f) { if (!f.beam) { f.beam = new THREE.Mesh(BEAM_GEO, new THREE.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); f.beam.visible = false; scene.add(f.beam); } return f.beam; }
// ---------- Utilería de los golpes en la mano (3D) ----------
function makeProp3(id) {
  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc0c8cf, metalness: 0.9, roughness: 0.25 }); const g = new THREE.Group(); const add = (geo, mat, y, rx) => { const o = new THREE.Mesh(geo, mat); o.position.y = y; if (rx) o.rotation.x = rx; o.castShadow = true; g.add(o); return o; };
  if (id === 'drill') add(new THREE.ConeGeometry(0.6, 2.4, 14), steel, -1.3, Math.PI);
  else if (id === 'lasso') { const geo = new THREE.BoxGeometry(0.34, 7, 0.14); geo.translate(0, -3.5, 0); add(geo, new THREE.MeshStandardMaterial({ color: 0xc8453a }), 0); const geo2 = new THREE.BoxGeometry(0.12, 7, 0.16); geo2.translate(0, -3.5, 0); add(geo2, new THREE.MeshStandardMaterial({ color: 0xffe8d0 }), 0); }
  else if (id === 'sword') { const geo = new THREE.BoxGeometry(0.12, 4.2, 0.12); geo.translate(0, -2.3, 0); add(geo, steel, 0); add(new THREE.BoxGeometry(0.9, 0.12, 0.2), new THREE.MeshStandardMaterial({ color: 0xffd400 }), -0.2); }
  else if (id === 'frosting') { const geo = new THREE.CylinderGeometry(0.3, 0.45, 3, 10); geo.translate(0, -1.5, 0); add(geo, new THREE.MeshStandardMaterial({ color: 0xfbe3ee }), 0); }
  else if (id === 'mustard') add(new THREE.CylinderGeometry(0.35, 0.4, 1.4, 12), new THREE.MeshStandardMaterial({ color: 0xffcc00 }), -0.4);
  else if (id === 'mallet') { const geo = new THREE.CylinderGeometry(0.12, 0.12, 2.4, 8); geo.translate(0, -1.2, 0); add(geo, new THREE.MeshStandardMaterial({ color: 0x9a6a3a }), 0); add(new THREE.BoxGeometry(1.6, 0.9, 0.9), steel, -2.4); }
  else if (id === 'tray') add(new THREE.CylinderGeometry(1.5, 1.5, 0.12, 24), steel, -0.4);
  else if (id === 'towel') { const geo = new THREE.BoxGeometry(0.9, 6.5, 0.08); geo.translate(0, -3.25, 0); add(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), 0); }
  else return null;
  return g;
}
function updProp3(f) { const m = f.m, src = f.act && f.act.src, id = src && src.prop; if (!m.props3) m.props3 = {}; for (const k in m.props3) if (m.props3[k]) m.props3[k].visible = k === id; if (!id) return; if (!(id in m.props3)) { const p = makeProp3(id); m.props3[id] = p; if (p) m.armF.userData.hand.add(p); } const p = m.props3[id]; if (!p) return;
  if (id === 'lasso' || id === 'towel') { const s = src.startup, e = s + src.active, af = f.af; const ext = af > s && af <= e ? 1 : af > e ? Math.max(0.15, 1 - (af - e) / 8) : 0.15; p.scale.y = ext; } }

// ---------- IA de la CPU ----------
function cpuInput(f, o, dt) {
  const d = f.cpu, S = G.S, A = f.ai || (f.ai = { t: 0, inp: {} }); const I = {};
  if (f.revive > 0) return f.revive < 1.6 ? { r: f.p === 0, l: f.p !== 0 } : {};
  const off = f.x < S.main.x0 + 0.5 || f.x > S.main.x1 - 0.5 || f.y < S.main.y - 0.5;
  if (off && !f.ground) {
    const toC = f.x < 0 ? 'r' : 'l'; I[toC] = true;
    if (f.vy < 4 && f.jumps > 0 && f.y < S.main.y + 6) I.jump = !f.prev.jump;
    else if (f.jumps === 0 && !f.upUsed && f.vy < 0 && f.y < S.main.y + 3) { I.special = true; I.up = true; }
    if (Math.random() < 0.15 * (1 - d)) delete I[toC];
    return I;
  }
  A.t -= dt;
  if (A.t > 0) { const keep = { ...A.inp }; delete A.inp.punch; delete A.inp.kick; delete A.inp.special; delete A.inp.jump; if (keep.up && !keep.special) delete keep.up; return keep; }
  A.t = (0.42 - 0.34 * d) * (0.6 + Math.random() * 0.8);
  if (o.dead || o.revive > 0) { if (Math.abs(f.x) > 8) I[f.x > 0 ? 'l' : 'r'] = true; A.inp = I; return I; }
  const dx = o.x - f.x, adx = Math.abs(dx), dy = o.y - f.y, toward = dx > 0 ? 'r' : 'l', away = dx > 0 ? 'l' : 'r';
  const range = 4.6 * f.sc + HW(o) * 0.8;
  if (o.act && !o.act.sp && adx < range + 3 && f.ground && Math.random() < d * 0.55) { I.shield = true; A.t = 0.2 + Math.random() * 0.2; }
  else if (o.act && o.act.sp && adx < 14 && Math.random() < d * 0.5) { I.jump = true; I[away] = Math.random() < 0.5; }
  else if (adx > range || Math.abs(dy) > 5) {
    I[toward] = true;
    if (dy > 5 && Math.random() < 0.6) I.jump = true;
    if (dy < -5 && f.plat && f.plat.soft && Math.random() < 0.5) I.down = true;
    const s = f.C.special; if (Math.abs(dy) < 4 && (((s.kind === 'proj' || s.kind === 'beam') && adx > 12) || (s.kind !== 'proj' && adx > 9 && adx < 20)) && Math.random() < 0.15 + 0.3 * d) I.special = true;
  } else {
    I[toward] = Math.random() < 0.6; const r = Math.random();
    if (!f.ground && o.y < f.y - 1 && r < 0.6) I.kick = true;
    else if (r < 0.42) I.punch = true; else if (r < 0.62 + 0.15 * d) I.kick = true; else if (r < 0.7 + 0.15 * d) I.special = true; else if (r < 0.85) I[away] = true, I[toward] = false; else I.jump = true;
    if (o.pct > 90 && Math.random() < d) { I.kick = true; I.punch = false; }
  }
  if (f.ground && f.plat === S.main && ((f.x < S.main.x0 + 4 && I.l) || (f.x > S.main.x1 - 4 && I.r)) && !(I.punch || I.kick)) { I.l = I.r = false; }
  if (Math.random() < 0.25 * (1 - d)) { I.punch = I.kick = I.special = false; }
  A.inp = { ...I }; return I;
}

// ---------- Cámara ----------
const camT = new THREE.Vector3(0, 8, 70), camL = new THREE.Vector3(0, 6, 0);
function updCamera(dt, mode) {
  let tx = 0, ty = 6, tz = 70, lx = 0, ly = 5;
  if (mode === 'fight' && G.F.length) {
    const live = G.F.filter(f => !f.dead); const xs = live.map(f => f.x), ys = live.map(f => f.y + 3 * f.sc);
    if (live.length) { const minx = Math.min(...xs) - 6, maxx = Math.max(...xs) + 6, miny = Math.min(...ys) - 3, maxy = Math.max(...ys) + 4; const cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
      const w = Math.max(maxx - minx, (maxy - miny) * camera.aspect) + 10; const dist = Math.max(36, Math.min(115, w / (2 * Math.tan(THREE.MathUtils.degToRad(18)) * camera.aspect)));
      tx = Math.max(-30, Math.min(30, cx * 0.85)); ty = Math.max(4, Math.min(30, cy + 4)); tz = dist; lx = tx; ly = ty - 3; }
  } else if (mode === 'title') { const t = G.t; tx = Math.sin(t * 0.15) * 14; ty = 12; tz = 52 + Math.sin(t * 0.1) * 4; lx = 0; ly = 9; }
  else if (mode === 'select') { tx = 0; ty = 11; tz = 44; lx = 0; ly = 9; }
  else if (mode === 'win' && G.winner) { const w = G.winner; const fin = G.arc && G.arc.idx >= 2 && w.cpu == null; tx = w.x + (w.face >= 0 ? 3 : -3); ty = w.y + 4.6 * w.sc; tz = (fin ? 33 : 28) * w.sc; lx = w.x + w.face * 1.2; ly = w.y + 4.3 * w.sc; }
  const k = 1 - Math.pow(0.04, dt); camT.lerp(new THREE.Vector3(tx, ty, tz), k); camL.lerp(new THREE.Vector3(lx, ly, 0), k);
  camera.position.copy(camT); if (G.shake > 0) { camera.position.x += (Math.random() - 0.5) * G.shake * 1.6; camera.position.y += (Math.random() - 0.5) * G.shake * 1.6; G.shake = Math.max(0, G.shake - dt * 2.5); }
  camera.lookAt(camL);
  if (G.S) { sun.target.position.set(camL.x, 0, 0); sun.position.set(camL.x + G.S.light.sunPos[0], G.S.light.sunPos[1], G.S.light.sunPos[2]); }
}

// ---------- Interfaz ----------
const screens = ['title', 'controls', 'chars', 'stages', 'ladder', 'result', 'cont', 'loading'];
function show(id) { for (const s of screens) $(s).classList.toggle('show', s === id); $('hud').classList.toggle('show', id === 'fight'); $('timer').classList.toggle('show', id === 'fight'); $('touch').classList.toggle('on', id === 'fight' && usingTouch); $('tback').classList.toggle('show', id === 'fight' && usingTouch);
  document.querySelectorAll('.tpad').forEach(p => p.classList.toggle('show', +p.dataset.p === 0 || G.mode === 'multi')); }
let bannerT = 0;
function showBanner(txt, ms = 1000, small) { const b = $('banner'); b.textContent = txt; b.style.fontSize = small ? 'min(8vw,80px)' : ''; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); bannerT = ms / 1000; }
G.banner = true;
function setMode(m) { G.mode = m; $('modeTxt').textContent = m === 'normal' ? 'MODO: NORMAL' : 'MODO: MULTIJUGADOR'; $('modeSub').textContent = m === 'normal' ? '1 jugador contra la CPU · 3 combates · jefe final' : '2 jugadores en el mismo equipo (teclado, mando o táctil)'; }
function titleFocus(i) { G.titleFocus = (i + 3) % 3; ['modeBtn', 'playBtn', 'ctrlBtn'].forEach((id, k) => $(id).classList.toggle('focus', k === G.titleFocus)); }
function goTitle() { clearFight(); G.state = 'title'; G.paused = false; $('pause').classList.remove('show'); useStage(2); setupMenuStage('title'); show('title'); titleFocus(1); }
let menuActors = [];
function setupMenuStage(kind) {
  for (const m of menuActors) scene.remove(m.root); menuActors = [];
  const put = (id, x, y, face) => { const m = menuModel(id); m.root.position.set(x, y, 0); m.root.visible = true; m.menuFace = face; scene.add(m.root); menuActors.push(m); return m; };
  if (kind === 'title') { put('obesinator', 0, 17, 1).menuState = 'idle'; put('roca', -12, 9, 1).menuState = 'win'; put('mostazo', 12, 9, -1).menuState = 'idle'; put('carnicero', -19, 0, 1).menuState = 'idle'; put('matambre', 19, 0, -1).menuState = 'idle'; put('panzaliento', -6, 0, 1).menuState = 'idle'; put('pataleante', 26, 9, -1).menuState = 'idle'; put('sudor', -26, 9, 1).menuState = 'idle'; put('borrachon', 6, 0, -1).menuState = 'idle'; }
  else if (kind === 'select') { const a = ROSTER_IDS[G.sel.cur[0]], b = ROSTER_IDS[G.sel.cur[1]]; put(a, -12, 9, 1).menuState = G.sel.lock[0] ? 'win' : 'idle'; if (b !== a) put(b, 12, 9, -1).menuState = G.sel.lock[1] ? 'win' : 'idle'; else { const m2 = MENU_MODELS[b + '#2'] || (MENU_MODELS[b + '#2'] = makeSumo(b)); m2.root.position.set(12, 9, 0); m2.menuFace = -1; m2.menuState = G.sel.lock[1] ? 'win' : 'idle'; scene.add(m2.root); menuActors.push(m2); } }
}
function animMenu(dt) { for (const m of menuActors) { const st = m.menuState === 'walk0' ? 'idle' : m.menuState; poseSumo(m, { t: G.t + m.root.position.x, facing: m.menuFace, state: st, face: st === 'win' ? 'happy' : 'idle' }, dt); } }

// selección de luchador
function buildChars() {
  const grid = $('grid'); grid.innerHTML = '';
  ROSTER_IDS.forEach((id, i) => { const C = CHARS[id], d = document.createElement('div'); d.className = 'card'; d.dataset.i = i;
    d.innerHTML = '<img src="' + PORTRAIT[id] + '"><div class="nm" style="color:' + C.ui + '">' + C.name.toUpperCase() + '</div>';
    d.addEventListener('click', () => { audio(); const p = G.mode === 'multi' && G.sel.lock[0] ? 1 : 0; G.sel.cur[p] = i; menuAction(p, 'ok'); }); grid.appendChild(d); });
}
function renderChars() {
  document.querySelectorAll('#grid .card').forEach((c, i) => { c.classList.toggle('s0', G.sel.cur[0] === i); c.classList.toggle('s1', G.mode === 'multi' && G.sel.cur[1] === i); });
  for (let p = 0; p < 2; p++) { const el = $('side' + p); if (p === 1 && G.mode === 'normal') { el.innerHTML = '<div class="pl" style="color:' + PCOL[1] + '">CPU</div><div class="big">¿?</div><p>Te esperan rivales al azar entre 12 sumos y el jefe final en el Templo del Jugo.</p>'; continue; }
    const id = ROSTER_IDS[G.sel.cur[p]], C = CHARS[id];
    el.innerHTML = '<div class="pl" style="color:' + PCOL[p] + '">JUGADOR ' + (p + 1) + '</div><img src="' + PORTRAIT[id] + '"><div class="big" style="color:' + C.ui + '">' + C.name.toUpperCase() + '</div><div>' + C.tag + '</div><div class="st">BOF: ' + C.moves.punch.name + ' · PIS: ' + C.moves.kick.name + '</div><div class="st">ESP: ' + C.special.name + (C.bottle ? ' · ↓ESP: ' + C.bottle.name : '') + '</div><div>Peso: ' + '■'.repeat(Math.round(C.weight * 4)) + '</div>' + (G.sel.lock[p] ? '<div class="ready">¡LISTO!</div>' : ''); }
  $('charsHint').textContent = G.mode === 'normal' ? 'MODO NORMAL · elige tu luchador (A/D/W/S · F confirmar · G cancelar · o toca)' : 'J1: A/D/W/S elegir · F confirmar · G cancelar        J2: flechas elegir · K confirmar · L cancelar';
  if (G.state === 'chars') setupMenuStage('select');
}
function buildStages() { const sg = $('stageGrid'); sg.innerHTML = ''; STAGES.forEach((s, i) => { const d = document.createElement('div'); d.className = 'scard'; d.innerHTML = '<img src="' + STAGE_IMG[i] + '"><div><b>' + s.name.toUpperCase() + '</b><br><small>' + s.sub + '</small></div>'; d.addEventListener('click', () => { audio(); G.stageSel = i; renderStages(); menuAction(0, 'ok'); }); sg.appendChild(d); }); }
function renderStages() { document.querySelectorAll('.scard').forEach((c, i) => c.classList.toggle('sel', i === G.stageSel)); }
function goChars() { G.state = 'chars'; G.sel.lock = [false, false]; useStage(2); show('chars'); renderChars(); }

function menuAction(p, a) {
  audio(); const st = G.state;
  if (st === 'title') {
    if (a === 'left' || a === 'right') { setMode(G.mode === 'normal' ? 'multi' : 'normal'); sfx('menu'); }
    else if (a === 'up' || a === 'down') { titleFocus(G.titleFocus + (a === 'up' ? -1 : 1)); sfx('menu'); }
    else if (a === 'ok') { sfx('ok'); if (G.titleFocus === 2) { G.state = 'controls'; show('controls'); } else if (G.titleFocus === 0) setMode(G.mode === 'normal' ? 'multi' : 'normal'); else goChars(); }
  } else if (st === 'controls') { if (a === 'ok' || a === 'back') { sfx('menu'); goTitle(); } }
  else if (st === 'chars') {
    if (p < 0) p = G.mode === 'multi' && G.sel.lock[0] && !G.sel.lock[1] ? 1 : 0;
    if (G.mode === 'normal') p = 0;
    if (a === 'back') { if (G.sel.lock[p]) G.sel.lock[p] = false; else if (G.sel.lock[0] && G.mode === 'multi') G.sel.lock[0] = false; else { goTitle(); return; } sfx('menu'); renderChars(); return; }
    if (G.sel.lock[p] && a !== 'ok') return;
    const N = ROSTER_IDS.length, c = G.sel.cur[p]; if (a === 'left') G.sel.cur[p] = (c + N - 1) % N; if (a === 'right') G.sel.cur[p] = (c + 1) % N; const CO = 5; if (a === 'up') G.sel.cur[p] = c - CO >= 0 ? c - CO : (c + CO * 2 < N ? c + CO * 2 : c + CO < N ? c + CO : c); if (a === 'down') G.sel.cur[p] = c + CO < N ? c + CO : c % CO;
    if (a === 'ok') { G.sel.lock[p] = true; sfx('ok'); const id = ROSTER_IDS[G.sel.cur[p]]; showBanner(CHARS[id].shout, 700, true);
      if (G.mode === 'normal') { renderChars(); setTimeout(() => startArcade(ROSTER_IDS[G.sel.cur[0]]), 600); return; }
      if (G.sel.lock[0] && G.sel.lock[1]) { renderChars(); setTimeout(() => { G.state = 'stages'; show('stages'); buildStages(); renderStages(); }, 600); return; } }
    else sfx('menu');
    renderChars();
  } else if (st === 'stages') {
    if (a === 'left') G.stageSel = (G.stageSel + 2) % 3; if (a === 'right') G.stageSel = (G.stageSel + 1) % 3; if (a === 'back') { goChars(); return; }
    if (a === 'ok') { sfx('ok'); startFight(ROSTER_IDS[G.sel.cur[0]], ROSTER_IDS[G.sel.cur[1]], G.stageSel, null); return; }
    sfx('menu'); renderStages(); useStage(G.stageSel);
  } else if (st === 'ladder') { if (a === 'ok') { clearTimeout(G.ladderTO); arcadeFight(); } else if (a === 'back') goTitle(); }
  else if (st === 'result') { if (a === 'ok') resultNext(); else if (a === 'back') goTitle(); }
  else if (st === 'cont') { if (a === 'ok') { G.arc.continues++; arcadeLadder(); } else if (a === 'back') goTitle(); }
  else if (st === 'ending') { if (a === 'ok' || a === 'back') goTitle(); }
}

// ---------- Modo Normal (arcade) ----------
function startArcade(pid) {
  const pool = ROSTER_IDS.filter(i => i !== pid && i !== 'obesinator').sort(() => Math.random() - 0.5);
  const rivals = pid === 'obesinator' ? [pool[0], pool[1], pool[2]] : [pool[0], pool[1], 'obesinator'];
  G.arc = { pid, rivals, idx: 0, continues: 0 }; arcadeLadder();
}
function arcadeLadder() {
  const A = G.arc, rid = A.rivals[A.idx], C = CHARS[rid], boss = A.idx === 2; G.state = 'ladder'; clearFight(); useStage(A.idx); setupMenuStage('none');
  const row = A.rivals.map((r, i) => '<img src="' + PORTRAIT[r] + '" class="' + (i < A.idx ? 'done' : i === A.idx ? 'now' : '') + '">').join('');
  $('ladder').innerHTML = '<h1>COMBATE ' + (A.idx + 1) + ' / 3 · ' + STAGES[A.idx].name.toUpperCase() + '</h1>' + (boss ? '<h2 style="color:#ff3b3b">¡JEFE FINAL!</h2>' : '<h2>&nbsp;</h2>') +
    '<div class="vs"><img src="' + PORTRAIT[A.pid] + '"><div class="vsT">VS</div><img src="' + PORTRAIT[rid] + '"></div><h2 style="color:' + C.ui + '">' + C.name.toUpperCase() + '</h2><p class="hint">«' + C.shout + '»' + '</p><div class="row">' + row + '</div><p class="hint">ENTER / F / toca para empezar</p>';
  $('ladder').onclick = () => menuAction(0, 'ok');
  show('ladder'); G.ladderTO = setTimeout(() => { if (G.state === 'ladder') arcadeFight(); }, 3800);
}
function arcadeFight() { const A = G.arc; startFight(A.pid, A.rivals[A.idx], A.idx, [0.3, 0.55, 0.85][A.idx] + A.continues * 0.0); }

// ---------- Combate ----------
function clearFight() { clearVictoryFx(); for (const f of G.F) removeFighter(f); G.F = []; for (const p of G.projs) scene.remove(p.mesh); G.projs = []; for (const t of G.traps) scene.remove(t.mesh); G.traps = []; G.winner = null; G.ending = 0; }
function startFight(a, b, stage, cpuLevel) {
  clearFight(); for (const m of menuActors) scene.remove(m.root); menuActors = [];
  useStage(stage); const S = G.S;
  G.F = [makeFighter(a, 0, S.spawns[0], false), makeFighter(b, 1, S.spawns[1], cpuLevel == null ? false : cpuLevel)];
  G.F[0].y = G.F[1].y = 0; G.F.forEach(f => { f.plat = S.main; });
  G.timer = 180; G.state = 'fight'; G.phase = 'count'; G.phaseT = 0; G.paused = false; G.slow = 1; buildHud(); show('fight');
  camT.set(0, 10, 90); showBanner('3', 700);
}
function buildHud() { $('hud').innerHTML = G.F.map((f, i) => '<div class="pc" style="border-color:' + PCOL[i] + '"><img src="' + PORTRAIT[f.id] + '"><div class="pct" id="pct' + i + '">0<small>%</small></div><div class="nm">' + (f.cpu != null ? 'CPU · ' : 'J' + (i + 1) + ' · ') + f.C.short + '</div><div class="stk" id="stk' + i + '"></div></div>').join(''); }
function updHud() {
  G.F.forEach((f, i) => { f.shownPct += (f.pct - f.shownPct) * 0.3; const v = Math.round(f.shownPct); const el = $('pct' + i); if (el && el.dataset.v != v) { el.dataset.v = v; el.innerHTML = v + '<small>%</small>'; const c = Math.min(1, f.pct / 150); el.style.color = 'rgb(255,' + Math.round(255 - 200 * c) + ',' + Math.round(255 - 240 * c) + ')'; el.style.transform = 'scale(1.25)'; setTimeout(() => el.style.transform = '', 90); }
    const sk = $('stk' + i); const want = Math.max(0, f.stocks); if (sk && sk.childElementCount !== want) sk.innerHTML = ('<i style="background:' + PCOL[i] + '"></i>').repeat(want); });
  const t = Math.max(0, Math.ceil(G.timer)); $('timer').textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
}
function endMatch() { if (G.phase === 'end') return; G.phase = 'end'; G.phaseT = 0; G.slow = 0.25; showBanner('¡JUEGO!', 1500); }
function decideWinner() { const [a, b] = G.F; if (a.stocks !== b.stocks) return a.stocks > b.stocks ? a : b; if (Math.abs(a.pct - b.pct) > 0.5) return a.pct < b.pct ? a : b; return null; }
function togglePause() { if (G.state !== 'fight' || G.phase !== 'fight') return; G.paused = !G.paused; $('pause').classList.toggle('show', G.paused); }
function tickFight(dt) {
  if (G.paused) return;
  G.phaseT += dt;
  if (G.phase === 'count') { const n = 3 - Math.floor(G.phaseT / 0.75); if (G.phaseT < 2.25 && $('banner').textContent !== String(n)) { showBanner(String(n), 700); sfx('menu'); } if (G.phaseT >= 2.25) { G.phase = 'fight'; showBanner('¡A PELEAR!', 900); sfx('ok'); } }
  const live = G.phase === 'fight' || G.phase === 'end';
  if (G.phase === 'fight') { G.timer -= dt; if (G.timer <= 0) { G.timer = 0; endMatch(); } }
  if (G.phase === 'end' && G.phaseT > 1.4 && !G.winner) { G.slow = 1; const w = decideWinner(); G.winner = w || G.F[0]; G.draw = !w; G.phase = 'win'; G.phaseT = 0; for (const p of G.projs) scene.remove(p.mesh); G.projs = []; if (w) { if (w.dead) respawn(w); w.revive = 0; w.rev.visible = false; w.inv = 99; } }
  if (G.phase === 'win') { const w = G.winner; updateVictory(w, dt); w.face2 = 'happy'; w.vx = 0; physics(w, dt, w.ground); const fin = G.arc && G.arc.idx >= 2 && w.cpu == null; if (G.phaseT > (fin ? 8.5 : 6.2) && G.state === 'fight') { clearVictoryFx(); showResult(); } return; }
  if (G.hitlag > 0) { G.hitlag -= dt; return; }
  const sdt = dt * G.slow;
  for (const f of G.F) { f.prev = f.inp; if (!live || G.phase === 'count') { f.inp = {}; continue; } const o = G.F.find(x => x !== f); f.inp = f.cpu != null ? cpuInput(f, o, sdt) : readInput(f.p); }
  if (G.phase !== 'count') { for (const f of G.F) updFighter(f, sdt); pushApart(); updProjs(sdt); updTraps(sdt); }
}
const hicTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.ellipse(64, 32, 60, 28, 0, 0, 7); g.fill(); g.strokeStyle = '#5b2c83'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#5b2c83'; g.font = '900 30px Arial Black'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¡hic!', 64, 33); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const grrTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(64, 32, 60, 28, 0, 0, 7); g.fill(); g.strokeStyle = '#d81e2a'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#d81e2a'; g.font = '900 30px Arial Black'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¡GRR!', 64, 33); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function poseFighters(dt) {
  for (const f of G.F) if (!f.dead && f.C.sweaty) { if (f.mouseOut > 0) f.mouseOut -= dt; if (Math.random() < dt * 6) { const a = Math.random() * Math.PI; fxSprite(puffTex, f.x + Math.cos(a) * 2.5 * f.sc, f.y + (4 + Math.random() * 2) * f.sc, 2, 0.5, 0x9fdcff, 0.6, false, Math.cos(a) * 6, 4 + Math.random() * 4, 0.6); } }
  for (const f of G.F) if (!f.dead && f.C.kid) { if (Math.random() < dt * 0.4) { fxSprite(grrTex, f.x - f.face * 2, f.y + 7.5 * f.sc, 2, 3, 0xffffff, 1.2, false, -f.face, 3, 1.1); G.fx[G.fx.length - 1].ax = 2; } if (Math.random() < dt * 3) { for (const s of [-1, 1]) fxSprite(puffTex, f.x + s * 1.2 * f.sc, f.y + 6.6 * f.sc, 0.5, 0.8, f.pct >= 100 ? 0xff9a9a : 0xffffff, 0.6, false, s * 3, 4, 2.4); } }
  for (const f of G.F) { if (f.dead) continue; if (f.C.drunk && Math.random() < dt * 0.45) { const sp = fxSprite(hicTex, f.x + f.face * 2, f.y + 7 * f.sc, 2, 3, 0xffffff, 1.4, false, f.face * 1.5, 3, 1.1); G.fx[G.fx.length - 1].ax = 2; } const m = f.m; m.root.position.set(f.x, f.y, 0);
    if (f === G.winner && (G.phase === 'win' || G.state === 'result' || G.state === 'ending') && G.arc && G.arc.idx >= 2 && G.winner.cpu == null) { const vs = 1.22; m.root.scale.x *= vs; m.root.scale.y *= vs; m.root.scale.z *= vs; }
    const blink = f.inv > 0 && f.revive <= 0 && Math.floor(G.t * 20) % 2 === 0;
    m.root.visible = !blink || G.phase === 'win';
    poseSumo(m, { t: f.animT, facing: f.face, state: f.state, k: f.k || 0, vy: f.vy, vx: f.vx, impact: f.impact, flash: f.flash, mouseOut: f.mouseOut > 0, face: f.face2, shield: f.state === 'shield' ? Math.max(0.15, f.shield) : 0, color: PCOL[f.p], rolldir: (f.rollDir || f.face) * f.face, rt: f.af / 60, anim: f.act && f.act.src ? f.act.src.anim : null, ks: f.act && f.act.src ? f.act.s / (f.act.s + f.act.a + f.act.e) : 0.3, ka: f.act && f.act.src ? (f.act.s + f.act.a) / (f.act.s + f.act.a + f.act.e) : 0.5 }, dt);
    updProp3(f); if (f.beam && !(f.act && f.act.sp && f.act.sp.kind === 'beam')) f.beam.visible = false;
    if (f.dizzyT > 0 && Math.random() < dt * 14) fxSprite(starTex, f.x + Math.cos(G.t * 9) * 2.2 * f.sc, f.y + 7 * f.sc, 3, 1.1, 0xffe14a, 0.3, true);
    if (f.rootT > 0 && Math.random() < dt * 10) puff(f.x, f.y, 1, 0xffb300);
    if (f.slowT > 0 && Math.random() < dt * 8) puff(f.x, f.y, 1, 0xfbe3ee);
    f.tag.position.set(f.x, f.y + 7.6 * f.sc, 0); f.tag.visible = G.phase !== 'win';
    let gy = -1e9; for (const pl of G.S.allPlats) if (f.x >= pl.x0 - 0.6 && f.x <= pl.x1 + 0.6 && pl.y <= f.y + 0.01 && pl.y > gy) gy = pl.y;
    f.ring.visible = gy > -1e8 && G.phase !== 'win'; f.ring.position.set(f.x, gy + 0.06, 0); const hgt = f.y - gy; f.ring.material.opacity = Math.max(0.1, 0.55 - hgt * 0.02);
    f.rev.visible = f.revive > 0; f.rev.position.set(f.x, f.y - 0.2, 0); }
}
function showResult() {
  const A = G.arc, w = G.winner, pWon = w && w.cpu == null; G.state = 'result';
  let h = G.draw ? '¡EMPATE!' : '¡GANA ' + w.C.name.toUpperCase() + '!'; let sub = '', opts = '';
  if (A) { if (pWon) { if (A.idx >= 2) { showEnding(); return; } sub = 'Siguiente rival: ' + CHARS[A.rivals[A.idx + 1]].name; opts = '<div class="btn play" id="rNext">¡SIGUIENTE!</div>'; } else { G.state = 'result'; sub = 'Has perdido…'; opts = '<div class="btn play" id="rNext">CONTINUAR</div>'; } }
  else { sub = 'KOs: J1 ' + G.F[0].kos + ' · J2 ' + G.F[1].kos; opts = '<div class="btn play" id="rNext">REVANCHA</div>'; }
  $('result').innerHTML = '<h1>' + h + '</h1><h2>' + (G.draw ? '' : '«' + w.C.shout + '»') + '</h2><p>' + sub + '</p><div style="display:flex;gap:2vw;justify-content:center;margin-top:3vh">' + opts + '<div class="btn small" id="rMenu">MENÚ</div></div><p class="hint">ENTER / F: seguir · Esc: menú</p>';
  $('result').style.top = '8vh'; show('result'); $('banner').classList.remove('show'); bannerT = 0;
  $('rNext').onclick = () => resultNext(); $('rMenu').onclick = () => goTitle();
}
function resultNext() {
  const A = G.arc, w = G.winner;
  if (A) { if (w && w.cpu == null) { A.idx++; arcadeLadder(); } else showContinue(); }
  else startFight(G.F[0].id, G.F[1].id, G.stageIdx, null);
}
function showContinue() {
  G.state = 'cont'; G.contT = 10; show('cont');
  const draw = () => { $('cont').innerHTML = '<h1>¿CONTINUAR?</h1><div class="num">' + Math.ceil(G.contT) + '</div><div style="display:flex;gap:2vw;justify-content:center"><div class="btn play" id="cY">¡SÍ!</div><div class="btn small" id="cN">NO</div></div><p>ENTER: sí · Esc: no</p>'; $('cY').onclick = () => menuAction(0, 'ok'); $('cN').onclick = () => goTitle(); };
  draw(); G.contDraw = draw;
}
function showEnding() {
  G.state = 'ending'; const A = G.arc, C = CHARS[A.pid];
  $('result').innerHTML = '<h1>¡EL ÚLTIMO JUGO ES TUYO!</h1><h2 style="color:' + C.ui + '">' + C.name.toUpperCase() + ' CAMPEÓN DEL TEMPLO</h2><p>Has vencido a todos los sumos' + (A.pid !== 'obesinator' ? ', incluido EL OBESINATOR TERMINATOR' : '') + '.<br>Continúes usados: ' + A.continues + '</p><div class="btn play" id="eOk">MENÚ</div>';
  $('result').style.top = '6vh'; show('result'); $('eOk').onclick = () => goTitle(); G.arc = null;
}

// ---------- Bucle principal ----------
let hudHidden = false;
let last = performance.now(), acc = 0; const STEP = 1 / 60;
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.1, (now - last) / 1000); last = now; G.t += dt;
  pollPadMenus();
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('banner').classList.remove('show'); }
  if (G.state === 'fight' || G.state === 'result' || G.state === 'ending' || G.state === 'cont') {
    if (G.state === 'fight') { acc += dt; let n = 0; while (acc >= STEP && n < 6) { tickFight(STEP); acc -= STEP; n++; } updHud(); }
    else if (G.winner) { G.phaseT += dt; const w = G.winner; w.state = G.state === 'cont' ? 'idle' : (G.vicPose || 'drink'); }
    if (G.state === 'cont') { G.contT -= dt; if (G.contT <= 0) goTitle(); else if (Math.ceil(G.contT) !== Math.ceil(G.contT + dt)) G.contDraw(); }
    poseFighters(dt); updFx(dt); updCamera(dt, G.phase === 'win' || G.state !== 'fight' ? 'win' : 'fight');
  } else { animMenu(dt); updFx(dt); updCamera(dt, G.state === 'title' || G.state === 'controls' ? 'title' : G.state === 'chars' ? 'select' : G.state === 'stages' ? 'title' : 'title'); }
  { const hideHud = G.state === 'fight' && G.phase === 'win'; if (hudHidden !== hideHud) { hudHidden = hideHud; $('hud').classList.toggle('show', G.state === 'fight' && !hideHud); $('timer').classList.toggle('show', G.state === 'fight' && !hideHud); } }
  if (G.S) G.S.update(G.t, dt);
  renderer.render(scene, camera);
}

// ---------- Arranque ----------
function init() {
  setupTouch(); setMode('normal');
  $('modeBtn').addEventListener('click', e => { audio(); const d = e.target.dataset && e.target.dataset.d; setMode(G.mode === 'normal' ? 'multi' : 'normal'); sfx('menu'); titleFocus(0); });
  $('playBtn').addEventListener('click', () => { audio(); titleFocus(1); menuAction(0, 'ok'); });
  $('ctrlBtn').addEventListener('click', () => { audio(); titleFocus(2); menuAction(0, 'ok'); });
  document.querySelector('#controls .back').addEventListener('click', () => goTitle());
  $('pResume').addEventListener('click', () => togglePause()); $('pMenu').addEventListener('click', () => { G.paused = false; $('pause').classList.remove('show'); goTitle(); });
  goTitle(); requestAnimationFrame(loop);
  setTimeout(() => { try { makePortraits(); } catch (e) { console.warn(e); } portraitsReady = true; buildChars(); buildStages(); if (G.state === 'chars') renderChars(); if (G.state === 'stages') renderStages(); if (G.state === 'ladder') arcadeLadder(); if (G.state === 'fight') buildHud(); }, 50);
}
setTimeout(init, 30);
window.__sim = (n, both) => { for (let i = 0; i < n; i++) { tickFight(STEP); if (G.state !== 'fight') break; } poseFighters(1 / 60); updCamera(1, G.phase === 'win' ? 'win' : 'fight'); return G.F.map(f => [f.id, +f.x.toFixed(1), +f.y.toFixed(1), Math.round(f.pct), f.stocks, f.state, f.kos]); };
window.__cpuAll = (a, b) => { G.F[0].cpu = a; G.F[1].cpu = b; };
window.__fight = (a, b, st, lvl) => startFight(a, b, st || 0, lvl ?? null); // ganchos de prueba
window.__do = (i, w) => { const f = G.F[i]; f.act = null; f.lag = 0; f.hitstun = 0; f.cool = 0; if (w === 'special2') { f.inp = { down: true }; special(f); f.inp = {}; } else if (w === 'special') special(f); else f.C.roller ? startAct(f, w === 'punch' ? MV.rollfwd : MV.rollspin, w === 'punch' ? 'rollfwd' : 'rollspin') : startAct(f, charMv(f, w), w); return f.act ? (f.act.src ? f.act.src.name : f.act.sp ? (f.act.sp.bottle ? f.C.bottle.name : f.C.special.name) : f.actName) : null; };

// ---------- Secuencia de victoria: toma el jugo, tira el vaso, se rompe, pose única ----------
let vic = null;
const shardMat = new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: 0.05, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
const juiceMat = new THREE.MeshStandardMaterial({ color: 0xffc21a, emissive: 0xff9a00, emissiveIntensity: 0.4 });
function clearVictoryFx() { if (!vic) return; for (const o of vic.objs) scene.remove(o); vic = null; }
function updateVictory(w, dt) {
  const t = G.phaseT;
  if (!vic || vic.w !== w) { clearVictoryFx(); vic = { w, objs: [], thrown: null, smashed: false, shards: [] }; }
  if (t < 2.6) w.state = 'drink';
  else if (t < 3.3) w.state = 'throwglass';
  else w.state = 'vpose';
  G.vicPose = w.state;
  if (t >= 2.6 && !vic.thrown && !vic.smashed) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 1.2, 18, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.45 })));
    const j = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.4, 0.25, 18), juiceMat); j.position.y = -0.4; g.add(j);
    const hx = w.x + w.face * 2.2 * w.sc; g.position.set(hx, w.y + 5.5 * w.sc, 1.5); g.scale.setScalar(w.sc);
    scene.add(g); vic.objs.push(g); vic.thrown = { g, vx: w.face * 4.5, vy: 3 };
    sfx('throw');
  }
  if (vic.thrown) {
    const th = vic.thrown, g = th.g; th.vy -= 22 * dt; g.position.x += th.vx * dt; g.position.y += th.vy * dt; g.rotation.z += dt * 9;
    if (g.position.y <= w.y + 0.6) {
      const px = g.position.x, py = w.y + 0.1; scene.remove(g); vic.thrown = null; vic.smashed = true;
      const fin = G.arc && G.arc.idx >= 2, n = fin ? 34 : 20;
      sfx('glass', fin ? 1.3 : 1); G.shake = fin ? 1.4 : 0.9;
      for (let i = 0; i < n; i++) {
        const sh = new THREE.Mesh(new THREE.TetrahedronGeometry(0.25 + Math.random() * 0.35), shardMat); sh.position.set(px, py + 0.3, 1.5 + (Math.random() - 0.5) * 1.5); sh.scale.setScalar(w.sc);
        scene.add(sh); vic.objs.push(sh);
        vic.shards.push({ m: sh, vx: (Math.random() - 0.5) * 12, vy: 4 + Math.random() * 9, vz: (Math.random() - 0.5) * 6, r: Math.random() * 10 });
      }
      for (let i = 0; i < (fin ? 40 : 24); i++) fxSprite(puffTex, px + (Math.random() - 0.5) * 2, py + 0.5, 1.2, 0.7 + Math.random() * 0.4, i % 3 ? 0xffc21a : 0xffe27a, 0.9, false, (Math.random() - 0.5) * 12, 3 + Math.random() * 8, 1.2);
      const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.6 * w.sc, 24), new THREE.MeshStandardMaterial({ color: 0xffb400, transparent: true, opacity: 0.8 })); puddle.rotation.x = -Math.PI / 2; puddle.position.set(px, py + 0.05, 1.5); puddle.scale.set(0.2, 0.2, 1); scene.add(puddle); vic.objs.push(puddle); vic.puddle = puddle;
    }
  }
  if (vic.puddle && vic.puddle.scale.x < 1) { vic.puddle.scale.x += dt * 3; vic.puddle.scale.y += dt * 3; if (vic.puddle.scale.x > 1) vic.puddle.scale.set(1, 1, 1); }
  for (const s of vic.shards) {
    s.vy -= 24 * dt; s.m.position.x += s.vx * dt; s.m.position.y += s.vy * dt; s.m.position.z += s.vz * dt; s.m.rotation.x += s.r * dt; s.m.rotation.y += s.r * 0.7 * dt;
    if (s.m.position.y < w.y + 0.15) { s.m.position.y = w.y + 0.15; s.vy = Math.abs(s.vy) * 0.35; s.vx *= 0.7; }
  }
}
