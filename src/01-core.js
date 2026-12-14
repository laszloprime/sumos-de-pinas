// ===================== 01 · NÚCLEO / UTILIDADES / ENTRADA =====================
'use strict';
const W = 960, H = 540;
const FLOOR_Y = 455;            // donde empieza el suelo (horizonte del piso)
const GROUND = 490;             // y de los pies de los luchadores
const WALL_L = 70, WALL_R = 890;
const ROUNDS_TO_WIN = 2, ROUND_TIME = 99;
const SPEED = 3.6, JUMP = 15.5, GRAV = 0.8, COOL = 90;
const TAU = Math.PI * 2;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const view = { x: 0, y: 0, k: 1 };   // dónde se dibuja el juego (960x540) dentro del lienzo a pantalla completa
const FONT = "'Trebuchet MS','Segoe UI',Impact,Arial,sans-serif";

function resize() {
  const dpr = window.devicePixelRatio || 1;
  cv.width = Math.max(1, Math.floor(innerWidth * dpr)); cv.height = Math.max(1, Math.floor(innerHeight * dpr));
  view.k = Math.min(cv.width / W, cv.height / H);
  view.x = Math.round((cv.width - W * view.k) / 2); view.y = Math.round((cv.height - H * view.k) / 2);
}
addEventListener('resize', resize); resize();

function rng(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function shade(hex, amt) { // amt -1..1
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round(lerp(r, f, p)); g = Math.round(lerp(g, f, p)); b = Math.round(lerp(b, f, p));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
function text(c, s, x, y, size, fill, align, stroke, sw) {
  c.font = '900 ' + size + 'px ' + FONT; c.textAlign = align || 'center'; c.textBaseline = 'middle';
  if (stroke) { c.lineJoin = 'round'; c.lineWidth = sw || size * 0.18; c.strokeStyle = stroke; c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y);
}
function fitText(c, s, x, y, maxW, size, fill, align, stroke) {
  c.font = '900 ' + size + 'px ' + FONT; const w = c.measureText(s).width;
  text(c, s, x, y, w > maxW ? Math.floor(size * maxW / w) : size, fill, align, stroke);
}
function fillStroke(c, fill, stroke, lw) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.lineWidth = lw || 3; c.strokeStyle = stroke; c.lineJoin = 'round'; c.stroke(); }
}
function pth(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); }
function poly(c, pts, fill, stroke, lw) { pth(c, pts); fillStroke(c, fill, stroke, lw); }
function circ(c, x, y, r, fill, stroke, lw) { c.beginPath(); c.arc(x, y, r, 0, TAU); fillStroke(c, fill, stroke, lw); }
function ell(c, x, y, rx, ry, fill, stroke, lw, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); fillStroke(c, fill, stroke, lw); }
function rrect(c, x, y, w, h, r, fill, stroke, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); fillStroke(c, fill, stroke, lw); }
function star(c, x, y, r1, r2, n, fill, stroke, rot) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU + (rot || -Math.PI / 2), r = i % 2 ? r2 : r1; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
  c.closePath(); fillStroke(c, fill, stroke, 2);
}

// ---------- Dibujos reutilizables: piña, rodaja, cartón y vaso de jugo ----------
function pineapple(c, x, y, s, gold, t) { // (x,y) = centro de la base
  c.save(); c.translate(x, y); c.scale(s, s);
  const leaf = gold ? '#e8b923' : '#2e9e4a', leafD = gold ? '#a8780c' : '#1b6b30';
  for (const i of [-2, 2, -1, 1, 0]) poly(c, [[-6, -62], [i * 20, -104 - (2 - Math.abs(i)) * 9], [6, -62]], leaf, leafD, 2);
  ell(c, 0, -32, 28, 40, null);
  const g = c.createLinearGradient(-28, -70, 28, 6);
  if (gold) { g.addColorStop(0, '#fff2a8'); g.addColorStop(0.5, '#f1c232'); g.addColorStop(1, '#a8780c'); } else { g.addColorStop(0, '#ffd84d'); g.addColorStop(1, '#f19a1a'); }
  c.beginPath(); c.ellipse(0, -32, 28, 40, 0, 0, TAU); c.fillStyle = g; c.fill();
  c.save(); c.clip(); c.strokeStyle = gold ? 'rgba(120,80,0,0.55)' : 'rgba(150,80,0,0.55)'; c.lineWidth = 2;
  for (let k = -80; k < 80; k += 13) { c.beginPath(); c.moveTo(k, -75); c.lineTo(k + 60, 10); c.stroke(); c.beginPath(); c.moveTo(k + 60, -75); c.lineTo(k, 10); c.stroke(); }
  c.restore();
  c.beginPath(); c.ellipse(0, -32, 28, 40, 0, 0, TAU); c.lineWidth = 3; c.strokeStyle = gold ? '#7a5200' : '#9a5a00'; c.stroke();
  c.restore();
}
function pineSlice(c, x, y, r, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  circ(c, 0, 0, r, '#f2a516', '#b46e00', 3); circ(c, 0, 0, r * 0.86, '#ffd84a');
  c.strokeStyle = 'rgba(200,120,0,0.6)'; c.lineWidth = 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25); c.lineTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82); c.stroke(); }
  circ(c, 0, 0, r * 0.24, '#fff3b0', '#d49a1a', 2);
  c.restore();
}
function carton(c, x, y, w, h, glow, t) { // (x,y) esquina sup. izq. del frente
  if (glow) { const g = c.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w * 1.8); g.addColorStop(0, 'rgba(255,230,90,' + (0.55 + 0.2 * Math.sin((t || 0) * 0.08)) + ')'); g.addColorStop(1, 'rgba(255,230,90,0)'); c.fillStyle = g; c.fillRect(x - w * 2, y - w * 2, w * 5, h + w * 4); }
  const gh = h * 0.2;
  poly(c, [[x, y], [x + w, y], [x + w * 0.8, y - gh], [x + w * 0.2, y - gh]], '#fff', '#8a6a00', 2);
  rrect(c, x, y, w, h, 3, '#ffd23f', '#8a6a00', 2);
  rrect(c, x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.52, 3, '#fff6c4');
  pineapple(c, x + w / 2, y + h * 0.58, w / 150 * 1.1, false);
  text(c, 'PIÑA', x + w / 2, y + h * 0.82, Math.max(6, w * 0.26), '#c05a00', 'center');
}
function glass(c, x, y, s, level, glow, t) { // (x,y) = centro de la base
  c.save(); c.translate(x, y); c.scale(s, s);
  if (glow) { const g = c.createRadialGradient(0, -30, 4, 0, -30, 90); g.addColorStop(0, 'rgba(255,235,120,' + (0.7 + 0.2 * Math.sin((t || 0) * 0.1)) + ')'); g.addColorStop(1, 'rgba(255,235,120,0)'); c.fillStyle = g; c.fillRect(-100, -130, 200, 200); }
  c.beginPath(); c.moveTo(-18, -60); c.lineTo(-14, 0); c.lineTo(14, 0); c.lineTo(18, -60); c.closePath();
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.fill();
  const ly = -60 + 56 * (1 - level);
  c.save(); c.beginPath(); c.moveTo(-18, -60); c.lineTo(-14, 0); c.lineTo(14, 0); c.lineTo(18, -60); c.closePath(); c.clip();
  c.fillStyle = '#ffd23a'; c.fillRect(-20, ly, 40, 62);
  c.fillStyle = '#fff1a0'; c.fillRect(-20, ly, 40, 4);
  c.restore();
  c.beginPath(); c.moveTo(-18, -60); c.lineTo(-14, 0); c.lineTo(14, 0); c.lineTo(18, -60); c.closePath(); c.lineWidth = 2.5; c.strokeStyle = '#e8f4ff'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-12, -52, 3, 34);
  c.restore();
}

// ---------- Entrada de teclado (event.code: funciona igual en teclado español) ----------
// Para P2 el especial es ";" (en teclado español es la tecla Ñ, mismo código físico) o J.
const BINDS = [
  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], punch: ['KeyF'], kick: ['KeyG'], special: ['KeyH'] },
  { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], punch: ['KeyK'], kick: ['KeyL'], special: ['Semicolon', 'KeyJ'] }
];
const codeMap = {};
BINDS.forEach((b, p) => { for (const a in b) for (const code of b[a]) (codeMap[code] = codeMap[code] || []).push([p, a]); });
const held = {}; const edge = [{}, {}]; const edgeCodes = new Set();
addEventListener('keydown', e => {
  if (codeMap[e.code] || ['Enter', 'NumpadEnter', 'Escape', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  held[e.code] = true; edgeCodes.add(e.code);
  const m = codeMap[e.code]; if (m) for (const [p, a] of m) edge[p][a] = true;
});
addEventListener('keyup', e => { held[e.code] = false; });
addEventListener('blur', () => { for (const k in held) held[k] = false; });
const virt = [{}, {}], pad = [{}, {}];   // botones táctiles y mando
function isDown(p, a) { if (virt[p][a] || pad[p][a]) return true; for (const code of BINDS[p][a]) if (held[code]) return true; return false; }
function readInput(p) { const o = {}; for (const a in BINDS[p]) o[a] = isDown(p, a); return o; }
const confirmKey = () => edgeCodes.has('Enter') || edgeCodes.has('NumpadEnter');
function endTick() { edge[0] = {}; edge[1] = {}; edgeCodes.clear(); }
