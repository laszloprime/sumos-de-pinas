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
// ===================== 02 · PLANTEL DE LUCHADORES (fácil de ampliar) =====================
// Para añadir un luchador: agrega un objeto a ROSTER y (opcional) un decor en DECOR con el mismo id.
// Para usar dibujos/sprites propios: pon  sprite: {img: Image, w:, h:, ox:, oy:}  en el luchador;
// si existe, drawFighter() dibuja esa imagen (con flip según facing) en lugar del sumo procedural.
const ROSTER = [
  { id: 'obesinator', name: 'EL OBESINATOR TERMINATOR', short: 'OBESINATOR', tag: 'Sumo cíborg del futuro', ui: '#e53935',
    skin: '#d9a58b', hair: '#1a1a1a', belt: '#17171a', armF: '#a9b7c0', shout: '¡VOLVERÉ… A GOLPEAR!', hpMax: 120, power: 1.25, strongest: true,
    special: { name: 'Panzazo Cohete', kind: 'dash', startup: 11, active: 28, recovery: 20, speed: 14, dmg: 20, kb: 16, stun: 30, hs: 10, shake: 11, fx: '#ff7a1a' } },
  { id: 'roca', name: 'El Peso Roca', short: 'PESO ROCA', tag: 'Sumo luchador mexicano', ui: '#e91e8c',
    skin: '#cc9060', hair: '#16100c', belt: '#18a85a', legColor: '#18a85a', shout: '¡LUCHA LIBRE!',
    special: { name: 'Plancha Voladora', kind: 'leap', startup: 12, vx: 8, vy: 14, dive: 0.95, recovery: 20, dmg: 16, kb: 11, stun: 26, hs: 8, shake: 8, fx: '#ffd400' } },
  { id: 'bacon', name: 'The Baconator', short: 'BACONATOR', tag: 'Sumo americano de tocino', ui: '#d9423a',
    skin: '#f2a79d', hair: '#4a1d14', belt: '#b22234', shout: '¡USA! ¡USA!',
    special: { name: 'Tocino Resbaloso', kind: 'dash', slide: true, startup: 10, active: 30, recovery: 22, speed: 8.5, dmg: 13, kb: 11, stun: 24, hs: 7, shake: 7, fx: '#ffd7a8' } },
  { id: 'toro', name: 'El Toro Loco', short: 'TORO LOCO', tag: 'Sumo torero español', ui: '#d4a017',
    skin: '#dca274', hair: '#101010', belt: '#e0457b', shout: '¡OLÉ!',
    special: { name: 'Embestida ¡Olé!', kind: 'dash', startup: 11, active: 26, recovery: 24, speed: 10.5, dmg: 15, kb: 13, stun: 26, hs: 8, shake: 8, fx: '#ff3b3b' } },
  { id: 'budin', name: 'El Budín Marmolado', short: 'BUDÍN', tag: 'Sumo de budín blandito', ui: '#9a6a3a', jiggle: true,
    skin: '#f0dcb4', hair: '#4a2a17', belt: '#4a2a17', shout: '¡BOING!',
    special: { name: 'Rebote Gelatinoso', kind: 'leap', slam: true, startup: 12, vx: 3, vy: 19, dive: 0.1, recovery: 24, dmg: 17, kb: 12, stun: 28, hs: 9, shake: 11, fx: '#c89a64' } },
  { id: 'mostazo', name: 'Mostazo Mc King', short: 'MOSTAZO', tag: 'Sumo hamburguesa con cheddar', ui: '#f2a900',
    skin: '#e6b422', hair: '#5a3a10', belt: '#c62828', shout: '¡A COMER!',
    special: { name: 'Hamburguesa Voladora', kind: 'proj', startup: 14, recovery: 22, speed: 8, dmg: 11, kb: 8, stun: 20, hs: 5, shake: 5, fx: '#ff9f1c' } },
  { id: 'carnicero', name: 'El Carnicero de la Cuadra', short: 'CARNICERO', tag: 'Cocinero de wagyu en Japón', ui: '#f5f5f5', hpMax: 110, power: 1.1, speed: 0.85,
    skin: '#e3a98a', hair: '#151515', belt: '#26324f', shout: '¡ITADAKIMASU!',
    special: { name: 'Shurikens de Alga Nori', kind: 'proj', proj: 'nori', startup: 12, recovery: 18, speed: 11, dmg: 10, kb: 7, stun: 18, hs: 5, shake: 4, fx: '#2e5a2e' } },
  { id: 'combo', name: 'El Combo Grasiento', short: 'COMBO', tag: 'Comida rápida con mucha grasa', ui: '#ff3d2e',
    skin: '#f0b07c', hair: '#3a2410', belt: '#ffc400', shout: '¿LO QUIERES AGRANDADO?',
    special: { name: 'Ráfaga de Papas Fritas', kind: 'proj', proj: 'fries', startup: 12, recovery: 20, speed: 9.5, dmg: 10, kb: 7, stun: 18, hs: 5, shake: 4, fx: '#ffd23f' } },
  { id: 'matambre', name: 'El Matambre, el que se mata de hambre', short: 'MATAMBRE', tag: 'Siempre muerto de hambre', ui: '#c0392b', hpMax: 92, speed: 1.2,
    skin: '#d4987a', hair: '#2a160c', belt: '#5a2a12', shout: '¡TENGO HAMBREEE!',
    special: { name: 'Mordisco Hambriento', kind: 'dash', heal: 8, startup: 8, active: 18, recovery: 18, speed: 12, dmg: 12, kb: 10, stun: 22, hs: 7, shake: 6, fx: '#c0392b' } },
  { id: 'panzaliento', name: 'El Panzaliento', short: 'PANZALIENTO', tag: 'La panza más salida del mundo', ui: '#ff8c42', hpMax: 115, power: 1.12, speed: 0.8, bellyMul: 1.32, armW: 0.6, roller: true,
    skin: '#e6aa80', hair: '#1a1008', belt: '#ff8c42', shout: '¡PANZAZO!',
    special: { name: 'Cañonazo de Panza', kind: 'cannon', startup: 12, active: 110, recovery: 20, speed: 13, dmg: 18, kb: 15, stun: 28, hs: 9, shake: 10, fx: '#ff8c42' } },
  { id: 'borrachon', name: 'El Lanzador Borrachón', short: 'BORRACHÓN', tag: 'Tambaleante · ¡aplasta con un SLAM!', ui: '#9b59b6', hpMax: 105, drunk: true,
    skin: '#eaa58c', hair: '#2a1a10', belt: '#5b2c83', shout: '¡HIC! ¡TE APLASTO!',
    special: { name: 'Slam Aplastador', kind: 'leap', slam: true, startup: 10, vx: 5, vy: 21, dive: 0.15, recovery: 22, dmg: 20, kb: 14, stun: 30, hs: 10, shake: 15, fx: '#9b59b6' },
    special2: { name: 'Botellazo', kind: 'proj', proj: 'bottle', arc: true, startup: 10, recovery: 18, speed: 7, dmg: 9, kb: 6, stun: 16, hs: 5, shake: 4, fx: '#2e8b3a' } },
  { id: 'pataleante', name: 'El Pataleante Cascarrabias', short: 'PATALEANTE', tag: 'Niño muy gordo con chupetines', ui: '#ff4fa0', hpMax: 95, speed: 1.05, size: 0.84, headR: 38, rage: true, multiKick: true,
    skin: '#f2a68c', hair: '#3a2010', belt: '#3fa9f5', shout: '¡NO ES JUSTOOO!',
    special: { name: 'Pataleta Frenética', kind: 'frenzy', startup: 6, active: 42, recovery: 14, multi: 6, dmg: 4, kb: 4, stun: 14, hs: 2, shake: 3, fx: '#ff4fa0' },
    special2: { name: 'Chupetín Volador', kind: 'proj', proj: 'lolli', arc: true, startup: 10, recovery: 18, speed: 8, dmg: 8, kb: 6, stun: 16, hs: 5, shake: 4, fx: '#ff4fa0' } },
  { id: 'sudor', name: 'El Que Sudó', short: 'EL QUE SUDÓ', tag: 'Empapado en sudor · con su ratón comequeso', ui: '#29b6f6', hpMax: 104, armor: 0.92, sweaty: true,
    skin: '#e8a07a', hair: '#1a1a1a', belt: '#1565c0', shout: '¡UF… QUÉ CALOR!',
    special: { name: 'Charco de Sudor', kind: 'proj', proj: 'sweat', trip: true, startup: 10, recovery: 18, speed: 8, dmg: 8, kb: 3, stun: 40, hs: 5, shake: 4, fx: '#8fd8ff' },
    special2: { name: 'Ratón Comequeso', kind: 'proj', proj: 'mouse', arc: true, startup: 8, recovery: 16, speed: 9, dmg: 7, kb: 5, stun: 18, hs: 4, shake: 3, fx: '#ffc22a' } }
];

// ---------- Capas decorativas por luchador (cada una recibe el contexto ya transformado) ----------
function capeShape(c, g, fill, inner, trim, big) {
  const d = g.d, sw = Math.sin(g.t * 0.1) * 8 * (big || 1) - g.P.lean * 30;
  c.beginPath(); c.moveTo(-18, -150 + d);
  c.quadraticCurveTo(-66, -148 + d, -104 + sw, -30 + d * 0.3);
  c.quadraticCurveTo(-76 + sw, -12, -40 + sw * 0.5, -6);
  c.quadraticCurveTo(-26, -70, 24, -146 + d); c.closePath();
  fillStroke(c, fill, trim, 3);
  c.beginPath(); c.moveTo(-20, -140 + d); c.quadraticCurveTo(-58, -130 + d, -88 + sw, -36); c.quadraticCurveTo(-60, -50, -20, -140 + d);
  c.fillStyle = inner; c.fill();
}
const DECOR = {
  obesinator: {
    belt(c, g) { c.fillStyle = '#c0c8cf'; for (let i = -50; i < 70; i += 16) circ(c, g.bx + i, g.beltY, 2.4, '#c0c8cf'); },
    apron(c, g) { c.fillStyle = '#2a2a30'; c.fillRect(-100, -100, 300, 200); c.strokeStyle = '#8f9aa3'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(g.bx + 14, g.beltY + 10 + i * 8, 5, 0, TAU); c.stroke(); } },
    body(c, g) { // chaqueta de cuero abierta + hombrera metálica
      const d = g.d; poly(c, [[-36, -152 + d], [4, -158 + d], [2, -112 + d], [-32, -98 + d]], '#1c1c21', '#050505', 2);
      poly(c, [[52, -148 + d], [12, -158 + d], [16, -112 + d], [48, -98 + d]], '#1c1c21', '#050505', 2);
      for (let i = 0; i < 4; i++) { circ(c, -30 + i * 8, -146 + d + i * 12, 1.8, '#d0d8de'); circ(c, 46 - i * 8, -142 + d + i * 12, 1.8, '#d0d8de'); }
      ell(c, g.sxB, g.syB - 2, 20, 14, '#1c1c21', '#050505', 2);
      ell(c, g.sxF + 2, g.syF - 4, 22, 15, '#aeb9c1', '#4a5a64', 3); circ(c, g.sxF - 6, g.syF - 4, 2, '#4a5a64'); circ(c, g.sxF + 10, g.syF - 4, 2, '#4a5a64');
      rrect(c, 8, -128 + d, 18, 12, 3, '#8f9aa3', '#4a5a64', 2); circ(c, 17, -122 + d, 2.5, '#ff2a2a');
    },
    head(c, g) {
      const {hx, hy, hr} = g;
      c.save(); c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.clip();
      poly(c, [[hx + 2, hy - hr - 2], [hx + hr + 2, hy - hr - 2], [hx + hr + 2, hy + 6], [hx + 10, hy + 3]], '#aeb9c1', '#4a5a64', 2);
      circ(c, hx + 8, hy - 18, 1.8, '#4a5a64'); circ(c, hx + 22, hy - 14, 1.8, '#4a5a64');
      c.restore();
      rrect(c, hx - 1, hy - 10, 15, 9, 3, '#0a0a0c', '#000', 2); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(hx + 2, hy - 8, 5, 2);
      c.save(); c.shadowColor = '#ff2020'; c.shadowBlur = 16; circ(c, hx + 20, hy - 4, 5.5, '#ff2a2a', '#7a0000', 1.5); c.restore();
      circ(c, hx + 18.5, hy - 5.5, 1.5, '#ffd0d0');
      c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx + 12, hy - 14); c.lineTo(hx + 26, hy - 10); c.stroke();
    }
  },
  roca: {
    back(c, g) { capeShape(c, g, '#d81b8a', '#ff7ac8', '#ffd400', 1); },
    belt(c, g) { c.strokeStyle = '#ffd400'; c.lineWidth = 5; c.beginPath(); for (let x = g.bx - 60; x < g.bx + 66; x += 14) { c.lineTo(x, g.beltY - 5); c.lineTo(x + 7, g.beltY + 5); } c.stroke(); },
    apron(c, g) { c.fillStyle = '#ffd400'; c.fillRect(-100, -100, 300, 200); star(c, g.bx + 14, g.beltY + 24, 11, 5, 5, '#d81b8a', '#7a0a4a'); },
    body(c, g) { circ(c, g.bx + 12, g.beltY, 9, '#ffd400', '#8a6a00', 2); circ(c, g.bx + 12, g.beltY, 4, '#d81b8a'); },
    head(c, g) {
      const {hx, hy, hr} = g, sw = Math.sin(g.t * 0.12) * 5;
      poly(c, [[hx - hr + 2, hy - 6], [hx - hr - 24 + sw, hy - 12], [hx - hr - 16 + sw, hy + 2]], '#2bd36b', '#145c32', 2);
      poly(c, [[hx - hr + 2, hy], [hx - hr - 22 + sw, hy + 8], [hx - hr - 10 + sw, hy + 12]], '#ffd400', '#8a6a00', 2);
      c.save(); c.beginPath(); c.rect(hx - hr - 2, hy - hr - 2, hr * 2 + 4, hr + 12); c.clip();
      c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.fillStyle = '#ffd23f'; c.fill();
      poly(c, [[hx - hr, hy - 14], [hx - 8, hy - hr - 4], [hx - 2, hy - 10]], '#2bd36b'); poly(c, [[hx + hr, hy - 14], [hx + 14, hy - hr - 4], [hx + 8, hy - 10]], '#2bd36b');
      c.restore();
      c.beginPath(); c.arc(hx, hy, hr, 0, Math.PI * 0.32, false); c.strokeStyle = '#3b2216'; c.lineWidth = 3; c.stroke();
      for (const ex of [hx + 5, hx + 19]) { star(c, ex, hy - 4, 10, 5, 4, '#d81b8a', '#7a0a4a', 0.78); ell(c, ex, hy - 4, 5, 4, '#fff', '#222', 1.5); circ(c, ex + 1.5, hy - 4, 2, '#111'); }
      c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.strokeStyle = '#3b2216'; c.lineWidth = 3; c.stroke();
    }
  },
  bacon: {
    skin(c, g) { // vetas de tocino
      for (let i = -4; i < 5; i++) { const y = g.by + i * 15; c.beginPath(); for (let x = -70; x <= 110; x += 6) c[x === -70 ? 'moveTo' : 'lineTo'](x, y + Math.sin(x * 0.06 + i) * 4); c.strokeStyle = i % 2 ? '#c8453a' : '#b0332b'; c.lineWidth = 9; c.stroke(); c.strokeStyle = 'rgba(255,235,215,0.8)'; c.lineWidth = 3; c.beginPath(); for (let x = -70; x <= 110; x += 6) c[x === -70 ? 'moveTo' : 'lineTo'](x, y + 8 + Math.sin(x * 0.06 + i) * 4); c.stroke(); }
    },
    belt(c, g) { const y0 = g.beltY - 15; for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff' : '#b22234'; c.fillRect(g.bx - 70, y0 + i * 8, 150, 8); } },
    apron(c, g) { c.fillStyle = '#1d3f8a'; c.fillRect(-100, -100, 300, 200); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) star(c, g.bx + 4 + i * 10, g.beltY + 14 + j * 14, 3.5, 1.6, 5, '#fff'); },
    head(c, g) { // sombrero vaquero con cinta de tocino
      const {hx, hy, hr} = g;
      ell(c, hx + 2, hy - hr + 8, 44, 10, '#8a5a2b', '#3b2216', 3);
      c.beginPath(); c.moveTo(hx - 22, hy - hr + 6); c.quadraticCurveTo(hx - 24, hy - hr - 30, hx - 10, hy - hr - 32); c.quadraticCurveTo(hx + 2, hy - hr - 22, hx + 14, hy - hr - 32); c.quadraticCurveTo(hx + 30, hy - hr - 30, hx + 26, hy - hr + 6); c.closePath(); fillStroke(c, '#a56a30', '#3b2216', 3);
      for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#fff0dc' : '#c8453a'; c.fillRect(hx - 23 + i * 9.6, hy - hr - 4, 9.6, 9); }
      star(c, hx + 2, hy - hr - 14, 6, 2.6, 5, '#ffd400', '#7a5a00');
      for (let i = 0; i < 3; i++) { c.beginPath(); for (let k = 0; k < 20; k++) c[k ? 'lineTo' : 'moveTo'](hx - 10 + i * 12 + Math.sin(g.t * 0.1 + k * 0.5 + i) * 3, hy - hr - 36 - k * 2); c.strokeStyle = 'rgba(255,255,255,' + (0.5 - i * 0.1) + ')'; c.lineWidth = 2; c.stroke(); }
    }
  },
  toro: {
    back(c, g) { capeShape(c, g, '#d4142b', '#8e0d1c', '#ffd400', 1.6); },
    belt(c, g) { c.strokeStyle = '#ffd400'; c.lineWidth = 3; for (let x = g.bx - 60; x < g.bx + 70; x += 10) { c.beginPath(); c.moveTo(x, g.beltY - 12); c.lineTo(x, g.beltY + 12); c.stroke(); } },
    apron(c, g) { c.fillStyle = '#e0457b'; c.fillRect(-100, -100, 300, 200); c.strokeStyle = '#ffd400'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(g.bx + 2 + i * 5, g.beltY + 34); c.lineTo(g.bx + 2 + i * 5, g.beltY + 44); c.stroke(); } star(c, g.bx + 14, g.beltY + 20, 7, 3, 4, '#ffd400'); },
    body(c, g) { // chaquetilla bordada
      const d = g.d; poly(c, [[-36, -152 + d], [6, -158 + d], [4, -108 + d], [-30, -96 + d]], '#a8003a', '#ffd400', 2.5);
      poly(c, [[54, -148 + d], [12, -158 + d], [16, -108 + d], [50, -96 + d]], '#a8003a', '#ffd400', 2.5);
      for (let i = 0; i < 5; i++) { circ(c, -28 + i * 7, -140 + d + i * 8, 1.6, '#ffe66a'); circ(c, 48 - i * 7, -136 + d + i * 8, 1.6, '#ffe66a'); }
      for (const [x, y] of [[g.sxB, g.syB], [g.sxF + 2, g.syF]]) { ell(c, x, y - 3, 21, 14, '#a8003a', '#ffd400', 3); for (let k = -2; k <= 2; k++) { c.strokeStyle = '#ffd400'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + k * 7, y + 9); c.lineTo(x + k * 7, y + 17); c.stroke(); } }
    },
    head(c, g) {
      const {hx, hy, hr} = g;
      c.strokeStyle = '#111'; c.lineWidth = 3; c.lineCap = 'round'; // bigote
      c.beginPath(); c.moveTo(hx + 15, hy + 8); c.quadraticCurveTo(hx + 22, hy + 6, hx + 28, hy + 12); c.stroke(); c.beginPath(); c.moveTo(hx + 15, hy + 8); c.quadraticCurveTo(hx + 8, hy + 6, hx + 3, hy + 12); c.stroke();
      circ(c, hx - hr + 2, hy - 8, 7, '#111', '#000', 1); // coleta
      ell(c, hx + 2, hy - hr + 4, 26, 14, '#151515', '#000', 2.5);
      circ(c, hx - 20, hy - hr + 4, 9, '#151515', '#000', 2.5); circ(c, hx + 24, hy - hr + 4, 9, '#151515', '#000', 2.5);
      circ(c, hx - 22, hy - hr + 14, 3, '#ffd400'); circ(c, hx + 26, hy - hr + 14, 3, '#ffd400');
    }
  },
  budin: {
    skin(c, g) { // marmolado
      c.strokeStyle = 'rgba(110,64,32,0.85)'; c.lineWidth = 11; c.lineCap = 'round';
      const sw = [[-50, -20, -10, -70, 10, 0, 50, -30], [-40, 30, 0, -10, 20, 60, 70, 10], [-60, 70, -20, 40, 30, 90, 80, 50], [-20, -60, 20, -30, 40, -80, 80, -50]];
      for (const s of sw) { c.beginPath(); c.moveTo(g.bx + s[0], g.by + s[1]); c.bezierCurveTo(g.bx + s[2], g.by + s[3], g.bx + s[4], g.by + s[5], g.bx + s[6], g.by + s[7]); c.stroke(); }
      c.strokeStyle = 'rgba(255,245,220,0.8)'; c.lineWidth = 5; for (const s of sw) { c.beginPath(); c.moveTo(g.bx + s[0] + 8, g.by + s[1] + 10); c.bezierCurveTo(g.bx + s[2] + 8, g.by + s[3] + 10, g.bx + s[4] + 8, g.by + s[5] + 10, g.bx + s[6] + 8, g.by + s[7] + 10); c.stroke(); }
      c.lineCap = 'butt';
    },
    belt(c, g) { c.fillStyle = '#f6e7c8'; for (let x = g.bx - 60; x < g.bx + 70; x += 12) circ(c, x, g.beltY, 2.8, '#f6e7c8'); },
    apron(c, g) { c.fillStyle = '#4a2a17'; c.fillRect(-100, -100, 300, 200); c.strokeStyle = '#f6e7c8'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 7; i++) c[i ? 'lineTo' : 'moveTo'](g.bx - 2 + i * 5, g.beltY + 18 + (i % 2) * 8); c.stroke(); },
    head(c, g) {
      const {hx, hy, hr} = g;
      c.save(); c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.clip();
      c.strokeStyle = 'rgba(110,64,32,0.8)'; c.lineWidth = 7; c.beginPath(); c.moveTo(hx - 20, hy + 20); c.bezierCurveTo(hx - 10, hy - 10, hx + 5, hy + 20, hx + 25, hy - 6); c.stroke();
      c.beginPath(); c.moveTo(hx - 20, hy - 2); c.bezierCurveTo(hx - 12, hy - 22, hx + 6, hy - 4, hx + 24, hy - 24); c.stroke();
      c.restore();
      c.beginPath(); c.moveTo(hx - hr + 1, hy - 8); c.quadraticCurveTo(hx - hr + 2, hy - hr - 6, hx, hy - hr - 6); c.quadraticCurveTo(hx + hr - 2, hy - hr - 6, hx + hr - 1, hy - 8);
      c.lineTo(hx + 20, hy - 12); c.lineTo(hx + 14, hy - 4); c.lineTo(hx + 6, hy - 14); c.lineTo(hx - 4, hy - 4); c.lineTo(hx - 12, hy - 14); c.lineTo(hx - hr + 1, hy - 8); fillStroke(c, '#5a331c', '#2a1408', 2.5);
      circ(c, hx + 2, hy - hr - 12, 7, '#d3122c', '#6a0010', 2); c.strokeStyle = '#3a6a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(hx + 2, hy - hr - 18); c.quadraticCurveTo(hx + 6, hy - hr - 28, hx + 14, hy - hr - 28); c.stroke();
    }
  },
  mostazo: {
    skin(c, g) { // grasa y mugre
      const r = rng(7); c.fillStyle = 'rgba(90,55,10,0.38)'; for (let i = 0; i < 14; i++) ell(c, g.bx - 50 + r() * 130, g.by - 40 + r() * 110, 6 + r() * 12, 4 + r() * 8, 'rgba(90,55,10,0.30)', null, 0, r() * 3);
      c.fillStyle = 'rgba(60,35,5,0.35)'; for (let i = 0; i < 20; i++) circ(c, g.bx - 50 + r() * 130, g.by - 50 + r() * 120, 1.5 + r() * 2.5, 'rgba(60,35,5,0.45)');
      c.fillStyle = '#ff9f1c'; c.beginPath(); c.moveTo(g.bx - 70, g.by - 18); for (let x = -70; x <= 90; x += 10) c.lineTo(g.bx + x, g.by - 18 + 10 + Math.sin(x * 0.2) * 7 + ((x / 10 | 0) % 3 === 0 ? 20 : 0)); c.lineTo(g.bx + 90, g.by - 80); c.lineTo(g.bx - 70, g.by - 80); c.closePath(); c.fill();
    },
    belt(c, g) { c.strokeStyle = '#ffd23f'; c.lineWidth = 3.5; c.beginPath(); for (let x = g.bx - 62; x < g.bx + 66; x += 8) c[x === g.bx - 62 ? 'moveTo' : 'lineTo'](x, g.beltY + (((x - g.bx) / 8 | 0) % 2 ? -4 : 4)); c.stroke(); },
    apron(c, g) { c.fillStyle = '#c62828'; c.fillRect(-100, -100, 300, 200); c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 6; i++) c[i ? 'lineTo' : 'moveTo'](g.bx + 2 + i * 5, g.beltY + 14 + (i % 2) * 8); c.stroke(); },
    body(c, g) { // cheddar chorreando por los hombros
      const d = g.d; c.beginPath(); c.moveTo(-34, -150 + d); c.quadraticCurveTo(10, -168 + d, 52, -148 + d);
      c.lineTo(52, -134 + d); c.lineTo(44, -128 + d); c.lineTo(40, -108 + d); c.lineTo(34, -128 + d); c.lineTo(22, -126 + d); c.lineTo(16, -102 + d); c.lineTo(8, -128 + d); c.lineTo(-6, -126 + d); c.lineTo(-12, -112 + d); c.lineTo(-18, -128 + d); c.lineTo(-34, -132 + d); c.closePath(); fillStroke(c, '#ff9f1c', '#a85a00', 2.5);
      c.fillStyle = 'rgba(255,230,150,0.6)'; c.fillRect(-20, -154 + d, 24, 3);
    },
    head(c, g) {
      const {hx, hy, hr} = g;
      for (let i = 0; i < 4; i++) circ(c, hx - 18 + i * 12, hy - hr + 2, 7, '#5aa832', '#2c5a14', 2); // lechuga
      c.beginPath(); c.moveTo(hx - 28, hy - hr + 4); c.quadraticCurveTo(hx - 30, hy - hr - 26, hx + 2, hy - hr - 26); c.quadraticCurveTo(hx + 34, hy - hr - 26, hx + 32, hy - hr + 4); c.closePath(); fillStroke(c, '#dc9440', '#7a4410', 3);
      c.fillStyle = '#fff2c6'; for (const [x, y] of [[-14, -16], [-4, -22], [8, -18], [18, -12], [0, -10], [-18, -8], [12, -26]]) ell(c, hx + x, hy - hr + y + 6, 2.6, 1.6, '#fff2c6', null, 0, 0.5);
      poly(c, [[hx + 6, hy - 8], [hx + 30, hy - 10], [hx + 28, hy + 2], [hx + 22, hy + 10], [hx + 18, hy], [hx + 6, hy + 2]], '#ff9f1c', '#a85a00', 2); // loncha de cheddar
      for (const [x, y] of [[-10, 12], [-16, -2], [24, 14]]) circ(c, hx + x, hy + y, 1.8, 'rgba(70,40,5,0.6)');
    }
  },
  carnicero: {
    belt(c, g) { c.fillStyle = '#c9d4ff'; for (let x = g.bx - 60; x < g.bx + 70; x += 18) c.fillRect(x, g.beltY - 2, 8, 4); },
    body(c, g) { const d = g.d; c.beginPath(); c.moveTo(-26, -140 + d); c.lineTo(58, -140 + d); c.quadraticCurveTo(84, -70 + d, 70, -20 + d); c.lineTo(-30, -20 + d); c.quadraticCurveTo(-46, -80 + d, -26, -140 + d); c.closePath(); fillStroke(c, '#fbfbfb', '#7a7a7a', 3);
      c.strokeStyle = '#d0d0d0'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, -60 + d); c.lineTo(60, -60 + d); c.stroke(); rrect(c, 10, -70 + d, 26, 16, 3, '#f0f0f0', '#9a9a9a', 1.5);
      c.strokeStyle = '#fbfbfb'; c.lineWidth = 5; c.beginPath(); c.moveTo(-22, -140 + d); c.lineTo(-6, -160 + d); c.moveTo(54, -140 + d); c.lineTo(36, -162 + d); c.stroke(); },
    head(c, g) { const { hx, hy, hr } = g; c.save(); c.beginPath(); c.arc(hx, hy, hr + 1, 0, TAU); c.clip(); c.fillStyle = '#fff'; c.fillRect(hx - hr - 2, hy - 20, hr * 2 + 4, 9); c.strokeStyle = '#9a9a9a'; c.lineWidth = 1.5; c.strokeRect(hx - hr - 2, hy - 20, hr * 2 + 4, 9); c.restore();
      circ(c, hx + 6, hy - 15.5, 3.5, '#d81e2a'); poly(c, [[hx - hr + 2, hy - 16], [hx - hr - 16, hy - 26], [hx - hr - 12, hy - 12]], '#fff', '#9a9a9a', 1.5); poly(c, [[hx - hr + 2, hy - 14], [hx - hr - 18, hy - 6], [hx - hr - 8, hy - 2]], '#fff', '#9a9a9a', 1.5);
      c.strokeStyle = '#151515'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx + 9, hy + 9); c.lineTo(hx + 25, hy + 9); c.stroke(); c.lineCap = 'butt'; },
    hand(c, g, x, y) { c.save(); c.translate(x, y); c.rotate(-0.5 + (g.P.face === 'shout' ? 0.6 : 0)); rrect(c, -4, -6, 8, 22, 3, '#ff7ab8', '#a0306a', 2); c.beginPath(); c.moveTo(-5, -6); c.lineTo(-5, -52); c.quadraticCurveTo(2, -62, 7, -50); c.lineTo(5, -6); c.closePath(); fillStroke(c, 'rgba(255,255,255,0.92)', '#9aa', 2); c.restore(); }
  },
  combo: {
    skin(c, g) { const r = rng(3); for (let i = 0; i < 6; i++) ell(c, g.bx - 30 + r() * 80, g.by - 40 + r() * 90, 6 + r() * 8, 3 + r() * 4, 'rgba(255,255,255,0.45)', null, 0, r() * 3);
      for (const [x, y, col] of [[-30, -20, '#c8101a'], [20, -40, '#f2c200'], [36, 20, '#c8101a'], [-10, 30, '#f2c200'], [50, -10, '#f2c200']]) { ell(c, g.bx + x, g.by + y, 9, 6, col, null, 0, 0.4); circ(c, g.bx + x + 4, g.by + y + 9, 3, col); } },
    belt(c, g) { c.fillStyle = '#e02a1e'; c.fillRect(g.bx - 70, g.beltY - 3, 150, 6); },
    head(c, g) { const { hx, hy, hr } = g; for (let i = 0; i < 7; i++) rrect(c, hx - 18 + i * 6, hy - hr - 34 + (i % 3) * 4, 5, 26, 1, '#f6c445', '#a8740a', 1.2);
      poly(c, [[hx - 22, hy - hr - 14], [hx + 26, hy - hr - 14], [hx + 20, hy - hr + 8], [hx - 16, hy - hr + 8]], '#e02a1e', '#7a0a04', 2.5); c.beginPath(); c.arc(hx + 2, hy - hr - 3, 6, Math.PI, 0); c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.stroke();
      for (const [x, y] of [[-6, 14], [22, 2]]) circ(c, hx + x, hy + y, 2.5, 'rgba(255,255,255,0.7)'); },
    hand(c, g, x, y) { rrect(c, x - 30, y - 34, 18, 30, 3, '#fff', '#a0a0a0', 2); c.fillStyle = '#e02a1e'; c.fillRect(x - 30, y - 24, 18, 8); c.strokeStyle = '#e02a1e'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 20, y - 34); c.lineTo(x - 14, y - 48); c.stroke(); }
  },
  matambre: {
    skin(c, g) { const cols = ['#8c2b1c', '#f0d2a8', '#f2d23a', '#3f7d2a', '#b33a24', '#f5e6c8']; for (let i = -6; i < 8; i++) { c.strokeStyle = cols[(i + 12) % cols.length]; c.lineWidth = 11; c.beginPath(); c.moveTo(-70, g.by + i * 18 + 30); c.lineTo(110, g.by + i * 18 - 20); c.stroke(); }
      c.strokeStyle = '#fff'; c.lineWidth = 3; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(-70, g.by + i * 40 + 30); c.lineTo(110, g.by + i * 40 - 20); c.stroke(); } },
    belt(c, g) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(g.bx - 60, g.beltY); c.lineTo(g.bx + 70, g.beltY); c.stroke(); },
    body(c, g) { const d = g.d; c.save(); c.beginPath(); c.moveTo(-14, -150 + d); c.lineTo(46, -150 + d); c.lineTo(16, -100 + d); c.closePath(); c.clip(); for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { c.fillStyle = (i + j) % 2 ? '#fff' : '#d32f2f'; c.fillRect(-14 + i * 8, -150 + d + j * 9, 8, 9); } c.restore(); c.beginPath(); c.moveTo(-14, -150 + d); c.lineTo(46, -150 + d); c.lineTo(16, -100 + d); c.closePath(); c.strokeStyle = '#7a1010'; c.lineWidth = 2; c.stroke(); },
    head(c, g) { const { hx, hy } = g; ell(c, hx + 16, hy + 13, 8, 9, '#5a0a0a', '#2a140a', 2); ell(c, hx + 16, hy + 18, 5, 3, '#ff7a9a'); c.strokeStyle = 'rgba(160,220,255,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx + 22, hy + 20); c.quadraticCurveTo(hx + 24, hy + 28 + Math.sin(g.t * 0.15) * 3, hx + 22, hy + 34); c.stroke(); circ(c, hx + 22, hy + 35, 2.5, 'rgba(160,220,255,0.9)'); },
    hand(c, g, x, y) { c.strokeStyle = '#cfd6dc'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20, y - 34); c.stroke(); c.lineWidth = 2; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + 20 + k * 3, y - 34); c.lineTo(x + 24 + k * 3, y - 46); c.stroke(); } }
  },
  panzaliento: {
    skin(c, g) { ell(c, g.bx + 34, g.by + 6, 8, 10, '#8a4a2a', '#3b2216', 2.5); ell(c, g.bx + 35, g.by + 7, 4, 6, '#5a2a14'); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 6; c.beginPath(); c.arc(g.bx + 10, g.by - 10, g.br * 0.7, -2.4, -1.4); c.stroke(); },
    head(c, g) { const { hx, hy, hr } = g; c.save(); c.beginPath(); c.arc(hx, hy, hr + 1, 0, TAU); c.clip(); c.fillStyle = '#ff8c42'; c.fillRect(hx - hr - 2, hy - 22, hr * 2 + 4, 7); c.restore(); }
  },
  borrachon: {
    belt(c, g) { c.fillStyle = '#d6b4ff'; for (let x = g.bx - 60; x < g.bx + 70; x += 14) circ(c, x, g.beltY, 2.5, '#d6b4ff'); },
    head(c, g) { const { hx, hy, hr } = g; circ(c, hx + 9, hy + 8, 7, 'rgba(255,40,60,0.55)'); circ(c, hx + 25, hy + 8, 7, 'rgba(255,40,60,0.55)'); circ(c, hx + 26, hy + 2, 6, '#ff3b4a', '#8a0010', 2);
      c.save(); c.translate(hx - 4, hy - hr + 2); c.rotate(-0.4); c.fillStyle = '#d32f2f'; c.fillRect(-20, -3, 44, 7); c.restore(); },
    hand(c, g, x, y) { c.save(); c.translate(x - 4, y - 8); c.rotate(0.5); rrect(c, -7, -30, 14, 28, 5, 'rgba(46,139,58,0.9)', '#145a20', 2); rrect(c, -3, -42, 6, 14, 2, 'rgba(46,139,58,0.9)', '#145a20', 2); c.fillStyle = '#f3e2b0'; c.fillRect(-7, -22, 14, 8); c.restore(); }
  },
  pataleante: {
    belt(c, g) { c.fillStyle = '#ffd23f'; for (let x = g.bx - 60; x < g.bx + 70; x += 16) star(c, x, g.beltY, 4, 2, 5, '#ffd23f'); },
    head(c, g) { const { hx, hy, hr } = g; circ(c, hx + 6, hy + 12, 9, 'rgba(255,50,80,0.5)'); circ(c, hx + 28, hy + 12, 9, 'rgba(255,50,80,0.5)');
      c.strokeStyle = '#2a140a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx - 2, hy - 16); c.lineTo(hx + 12, hy - 9); c.moveTo(hx + 30, hy - 16); c.lineTo(hx + 17, hy - 9); c.stroke(); c.lineCap = 'butt';
      c.beginPath(); c.arc(hx, hy - 4, hr + 1, Math.PI * 1.08, Math.PI * 1.92); c.closePath(); fillStroke(c, '#3fa9f5', '#0d4a80', 2.5); const sp = Math.sin(g.t * 0.6) * 18; c.fillStyle = '#ffd23f'; c.fillRect(hx - sp, hy - hr - 10, sp * 2 || 2, 4); c.fillStyle = '#ff4fa0'; c.fillRect(hx - 2, hy - hr - 10, 4, 8); },
    hand(c, g, x, y) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y - 40); c.stroke(); const cx = x + 8, cy = y - 58; circ(c, cx, cy, 18, '#fff', '#a0306a', 2.5); c.lineWidth = 5; const cols = ['#ff4fa0', '#ffd23f', '#3fa9f5']; for (let k = 0; k < 3; k++) { c.strokeStyle = cols[k]; c.beginPath(); for (let a = 0; a < 12; a += 0.3) { const r = a * 1.4; c.lineTo(cx + Math.cos(a + k * 2.1 + g.t * 0.1) * r, cy + Math.sin(a + k * 2.1 + g.t * 0.1) * r); } c.stroke(); } }
  },
  sudor: {
    skin(c, g) { const r = rng(9); for (let i = 0; i < 9; i++) ell(c, g.bx - 40 + r() * 100, g.by - 50 + r() * 100, 4 + r() * 5, 2 + r() * 2, 'rgba(255,255,255,0.55)', null, 0, r() * 3); for (let i = 0; i < 8; i++) { const x = g.bx - 40 + r() * 100, y = g.by - 50 + r() * 100; ell(c, x, y, 3, 5, 'rgba(170,225,255,0.9)', 'rgba(60,140,200,0.8)', 1); } },
    body(c, g) { const d = g.d; c.lineWidth = 12; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.beginPath(); c.moveTo(-20, -150 + d); c.quadraticCurveTo(14, -132 + d, 50, -150 + d); c.stroke(); c.beginPath(); c.moveTo(44, -146 + d); c.lineTo(52, -104 + d); c.stroke(); c.strokeStyle = '#29b6f6'; c.lineWidth = 3; c.beginPath(); c.moveTo(46, -116 + d); c.lineTo(56, -116 + d); c.stroke(); c.lineCap = 'butt';
      if (!g.f.mouseOut) { const mx = g.sxB + 2, my = g.syB - 22; ell(c, mx, my, 13, 10, '#9e9e9e', '#4a4a4a', 2); circ(c, mx + 10, my - 6, 8, '#9e9e9e', '#4a4a4a', 2); circ(c, mx + 6, my - 15, 5, '#ff9db0', '#4a4a4a', 1.5); circ(c, mx + 14, my - 7, 1.6, '#111'); circ(c, mx + 18, my - 4, 1.6, '#ff6a8a');
        c.strokeStyle = '#ff9db0'; c.lineWidth = 2; c.beginPath(); c.moveTo(mx - 12, my + 2); c.quadraticCurveTo(mx - 26, my - 8 + Math.sin(g.t * 0.2) * 4, mx - 22, my - 18); c.stroke(); poly(c, [[mx + 16, my + 2], [mx + 28, my - 2], [mx + 26, my + 8]], '#ffc22a', '#a87a00', 1.5); } },
    head(c, g) { const { hx, hy } = g; for (const [x, y] of [[0, -16], [26, -12], [-14, 4]]) ell(c, hx + x, hy + y + ((g.t * 0.5 + x) % 10), 2.5, 4, 'rgba(170,225,255,0.95)', 'rgba(60,140,200,0.8)', 1); }
  }
};
function projectileDraw(c, p) { // proyectiles: hamburguesa, nori, papas, botella, chupetín, sudor, ratón
  c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
  if (p.kind === 'rocket') { c.rotate(-p.rot); c.scale(Math.sign(p.vx) || 1, 1); for (let i = 0; i < 3; i++) circ(c, -28 - i * 10, (Math.random() - 0.5) * 8, 9 - i * 2, i ? '#ffd23f' : '#ff7a1a'); rrect(c, -22, -12, 26, 24, 6, '#aeb9c1', '#4a5a64', 2.5); circ(c, 12, 0, 15, '#c0c8cf', '#4a5a64', 2.5); for (let i = 0; i < 3; i++) c.fillRect(16, -9 + i * 6, 8, 2); c.restore(); return; }
  if (p.kind === 'bacon') { c.lineCap = 'round'; for (const [col, w] of [['#7a2a20', 12], ['#c8453a', 9], ['#ffe8d0', 3]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = -4; i <= 4; i++) c[i === -4 ? 'moveTo' : 'lineTo'](i * 6, Math.sin(i * 1.2) * 6); c.stroke(); } c.lineCap = 'butt'; c.restore(); return; }
  if (p.kind === 'mustard') { c.rotate(-p.rot); ell(c, 0, 0, 16, 9, '#ffcc00', '#a87a00', 2); circ(c, -14, 3, 5, '#ffcc00'); circ(c, -22, -2, 3, '#ffcc00'); c.restore(); return; }
  if (p.kind === 'nori') { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 8 : 24; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); fillStroke(c, '#1d3a1f', '#0a1a0a', 2.5); circ(c, 0, 0, 4, '#0a1a0a'); c.restore(); return; }
  if (p.kind === 'fries') { for (let i = 0; i < 6; i++) rrect(c, -18 + i * 6, -14 + (i % 2) * 6, 5, 24, 1, '#f6c445', '#a8740a', 1.2); c.restore(); return; }
  if (p.kind === 'bottle') { rrect(c, -9, -16, 18, 28, 6, 'rgba(46,139,58,0.95)', '#145a20', 2); rrect(c, -4, -30, 8, 16, 2, 'rgba(46,139,58,0.95)', '#145a20', 2); c.restore(); return; }
  if (p.kind === 'lolli') { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30); c.stroke(); circ(c, 0, 0, 17, '#ff4fa0', '#a0306a', 2.5); circ(c, 0, 0, 10, '#ffd23f'); circ(c, 0, 0, 4, '#3fa9f5'); c.restore(); return; }
  if (p.kind === 'sweat') { c.rotate(-p.rot); for (let i = 0; i < 6; i++) ell(c, -20 + i * 8, Math.sin(i * 2 + p.rot) * 6, 7, 5, 'rgba(160,220,255,0.85)', 'rgba(40,120,190,0.9)', 1.5); c.restore(); return; }
  if (p.kind === 'mouse') { c.rotate(-p.rot); c.scale(Math.sign(p.vx) || 1, 1); ell(c, 0, 0, 16, 11, '#9e9e9e', '#4a4a4a', 2); circ(c, 14, -5, 9, '#9e9e9e', '#4a4a4a', 2); circ(c, 10, -15, 6, '#ff9db0', '#4a4a4a', 1.5); circ(c, 18, -7, 2, '#111'); poly(c, [[20, 0], [34, -4], [32, 8]], '#ffc22a', '#a87a00', 1.5); c.strokeStyle = '#ff9db0'; c.lineWidth = 2; c.beginPath(); c.moveTo(-15, 2); c.quadraticCurveTo(-30, -6, -26, -16); c.stroke(); c.restore(); return; }
  ell(c, 0, 9, 21, 8, '#dc9440', '#7a4410', 2.5); ell(c, 0, 1, 20, 6, '#6a3a1a', '#2a1408', 2); poly(c, [[-22, -4], [22, -4], [14, 4], [0, 10], [-14, 4]], '#ff9f1c', '#a85a00', 2);
  c.beginPath(); for (let x = -22; x <= 22; x += 6) c[x === -22 ? 'moveTo' : 'lineTo'](x, -5 + (x % 12 ? 3 : -1)); c.strokeStyle = '#5aa832'; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(-22, -9); c.quadraticCurveTo(-22, -26, 0, -26); c.quadraticCurveTo(22, -26, 22, -9); c.closePath(); fillStroke(c, '#dc9440', '#7a4410', 2.5);
  for (const [x, y] of [[-9, -17], [0, -21], [9, -17], [-2, -14]]) ell(c, x, y, 2.4, 1.4, '#fff2c6', null, 0, 0.5);
  c.restore();
}
// ===================== 02b · MOVIMIENTOS ÚNICOS DE CADA LUCHADOR =====================
// Fuente única para la clásica y la 3D: build.sh copia este archivo a 3d/src/moves.js.
// Unidades de la clásica (px y frames a 60 fps); la 3D las convierte. Cada luchador tiene su propia
// BOFETADA (punch), PISOTÓN (kick) y ESPECIAL (special); algunos además ↓+ESPECIAL (special2).
// Campos: startup/active/recovery, dmg, kb, stun, near/far (alcance desde el centro, px), back (golpea también detrás),
// y0/y1 (altura relativa a los pies), multi (golpes repetidos), lunge (avance), hop (salto), low (bloquear agachado),
// overhead (no se bloquea agachado), grab (no se bloquea), pull (atrae), launch (lanza hacia arriba), trip (derriba),
// slow (frames lento), root (frames pegado), dizzy (frames mareado), throwBack (suplex: lo tira detrás), heal, trap, proj.
const MOVESET = {
  obesinator: {
    punch: { name: 'Puño Taladro', anim: 'drill', prop: 'drill', startup: 7, active: 15, recovery: 12, multi: 5, dmg: 3.5, far: 120, y0: -172, y1: -100, kb: 3, stun: 14, hs: 3, shake: 3, hitCol: '#c0c8cf' },
    kick: { name: 'Pisotón Hidráulico', anim: 'stomp', startup: 12, active: 4, recovery: 18, dmg: 9, back: 125, far: 125, y0: -45, y1: 0, low: true, kb: 8, stun: 20, hs: 5, shake: 8, wave: '#c0c8cf' },
    special: { name: 'Rayo Láser Ocular', kind: 'beam', startup: 16, active: 26, recovery: 18, multi: 6, dmg: 4, kb: 3, stun: 16, hs: 3, shake: 4, len: 640, y0: -200, y1: -150, fx: '#ff2a2a' },
    special2: { name: 'Puño Cohete', kind: 'proj', proj: 'rocket', startup: 10, recovery: 20, speed: 13, dmg: 11, kb: 12, stun: 22, hs: 7, shake: 7, fx: '#ff7a1a' }
  },
  roca: {
    punch: { name: 'Chop de Lucha', anim: 'chop', startup: 6, active: 4, recovery: 12, dmg: 8, far: 100, y0: -210, y1: -90, overhead: true, kb: 5, stun: 20, hs: 5, shake: 4, text: '¡CHOP!' },
    kick: { name: 'Suplex', anim: 'grab', startup: 7, active: 4, recovery: 26, dmg: 13, far: 85, y0: -170, y1: -30, grab: true, throwBack: true, kb: 6, stun: 34, hs: 9, shake: 12, text: '¡SUPLEX!' },
    special: { name: 'Plancha Voladora', kind: 'leap', startup: 12, vx: 8, vy: 14, dive: 0.95, recovery: 20, dmg: 16, kb: 11, stun: 26, hs: 8, shake: 8, fx: '#ffd400' }
  },
  bacon: {
    punch: { name: 'Lazo de Tocino', anim: 'lasso', prop: 'lasso', startup: 8, active: 5, recovery: 14, dmg: 6, near: 40, far: 185, y0: -160, y1: -105, pull: true, kb: 7, stun: 24, hs: 4, shake: 3, text: '¡VEN PA´CÁ!' },
    kick: { name: 'Pisotón Texano', anim: 'hopstomp', startup: 6, hop: 9, lunge: 4, active: 16, recovery: 10, dmg: 11, near: 0, far: 85, y0: -70, y1: 10, overhead: true, kb: 8, stun: 20, hs: 6, shake: 7 },
    special: { name: 'Tocino Bumerán', kind: 'proj', proj: 'bacon', ret: true, startup: 10, recovery: 22, speed: 11, dmg: 8, kb: 7, stun: 18, hs: 5, shake: 4, fx: '#ffd7a8' }
  },
  toro: {
    punch: { name: 'Estocada', anim: 'thrust', prop: 'sword', startup: 4, active: 3, recovery: 12, dmg: 7, near: 30, far: 165, y0: -152, y1: -118, kb: 5, stun: 16, hs: 4, shake: 3 },
    kick: { name: 'Capotazo', anim: 'counter', prop: 'cape', startup: 2, active: 24, recovery: 14, counter: true, dmg: 4, far: 105, y0: -170, y1: -20, kb: 4, stun: 14, hs: 3, shake: 2, cdmg: 10, text: '¡OLÉ!' },
    special: { name: 'Embestida con Cuernos', kind: 'dash', horns: true, startup: 11, active: 26, recovery: 24, speed: 10.5, dmg: 13, kb: 6, launch: 15, stun: 30, hs: 8, shake: 8, fx: '#ff3b3b' }
  },
  budin: {
    punch: { name: 'Panzazo Gelatina', anim: 'belly', startup: 7, active: 5, recovery: 14, dmg: 6, near: 10, far: 95, y0: -150, y1: -30, kb: 17, stun: 16, hs: 4, shake: 5, text: '¡BOING!' },
    kick: { name: 'Glaseado Pegajoso', anim: 'pour', prop: 'frosting', startup: 10, active: 6, recovery: 16, dmg: 4, near: 40, far: 160, y0: -40, y1: 0, low: true, slow: 150, kb: 1, stun: 12, hs: 3, shake: 2, trap: 'frost', trapX: 120, trapW: 70, trapLife: 320 },
    special: { name: 'Rebote Gelatinoso', kind: 'leap', slam: true, bounces: 3, startup: 10, vx: 6, vy: 12, dive: 0.1, recovery: 20, dmg: 8, kb: 9, stun: 22, hs: 6, shake: 8, fx: '#c89a64' }
  },
  mostazo: {
    punch: { name: 'Chorro de Mostaza', anim: 'squirt', prop: 'mustard', startup: 6, active: 1, recovery: 14, proj: 'mustard', speed: 14, life: 18, dmg: 5, kb: 2, stun: 26, hs: 4, shake: 2, text: '¡EN LOS OJOS!' },
    kick: { name: 'Pisotón de Cheddar', anim: 'stomp', startup: 9, active: 4, recovery: 16, dmg: 8, far: 120, y0: -45, y1: 0, low: true, root: 70, kb: 2, stun: 18, hs: 5, shake: 5, wave: '#ffb300', text: '¡PEGADO!' },
    special: { name: 'Hamburguesa Rebotona', kind: 'proj', proj: 'burger', arc: true, bounce: 2, startup: 14, recovery: 22, speed: 7, dmg: 10, kb: 8, stun: 20, hs: 5, shake: 5, fx: '#ff9f1c' }
  },
  carnicero: {
    punch: { name: 'Cachetada de Cuchillo', anim: 'slash2', prop: 'knife', startup: 3, active: 10, recovery: 10, multi: 5, dmg: 4, far: 110, y0: -175, y1: -100, kb: 4, stun: 14, hs: 3, shake: 2, hitCol: '#ffffff' },
    kick: { name: 'Ablandador de Carne', anim: 'mallet', prop: 'mallet', startup: 15, active: 4, recovery: 18, dmg: 14, far: 120, y0: -210, y1: 0, overhead: true, dizzy: 30, kb: 5, stun: 30, hs: 9, shake: 10, text: '¡TIERNITO!' },
    special: { name: 'Abanico de Nori', kind: 'proj', proj: 'nori', fan: [-2.4, 0, 1.6], startup: 12, recovery: 18, speed: 11, dmg: 5, kb: 6, stun: 16, hs: 4, shake: 3, fx: '#2e5a2e' }
  },
  combo: {
    punch: { name: 'Bandejazo', anim: 'tray', prop: 'tray', startup: 6, active: 6, recovery: 14, dmg: 7, back: 55, far: 125, y0: -190, y1: -80, kb: 10, stun: 17, hs: 5, shake: 5, text: '¡CLONC!' },
    kick: { name: 'Géiser de Gaseosa', anim: 'shake', prop: 'soda', startup: 12, active: 10, recovery: 12, dmg: 9, near: 60, far: 150, y0: -280, y1: 0, launch: 13, kb: 3, stun: 22, hs: 6, shake: 5, geyser: '#7a3a1a' },
    special: { name: 'Ráfaga de Papas Fritas', kind: 'proj', proj: 'fries', spray: 5, life: 30, startup: 12, recovery: 20, speed: 10, dmg: 3, kb: 3, stun: 12, hs: 2, shake: 2, fx: '#ffd23f' }
  },
  matambre: {
    punch: { name: 'Tenedorazo', anim: 'fork', prop: 'fork', startup: 2, active: 3, recovery: 7, dmg: 5, far: 105, y0: -155, y1: -110, kb: 3, stun: 12, hs: 3, shake: 2 },
    kick: { name: 'Barrida Hambrienta', anim: 'sweep', startup: 7, active: 5, recovery: 16, dmg: 8, far: 135, y0: -32, y1: 0, low: true, trip: true, kb: 4, stun: 32, hs: 5, shake: 5, text: '¡AL SUELO!' },
    special: { name: 'Mordisco Hambriento', kind: 'bite', heal: 4, bites: 3, startup: 8, vx: 10, vy: 8, recovery: 18, dmg: 4, kb: 3, stun: 18, hs: 5, shake: 4, fx: '#c0392b' }
  },
  panzaliento: {
    punch: { name: 'Rodada de Panza', kind: 'rollfwd', startup: 5, active: 12, recovery: 12, dmg: 8, kb: 8, stun: 17, hs: 4, shake: 4, speed: 7 },
    kick: { name: 'Rodada Giratoria', kind: 'rollspin', startup: 6, active: 26, recovery: 14, dmg: 4, kb: 5, stun: 14, hs: 3, shake: 3, multi: 9 },
    special: { name: 'Cañonazo de Panza', kind: 'cannon', startup: 12, active: 110, recovery: 20, speed: 13, dmg: 18, kb: 15, stun: 28, hs: 9, shake: 10, fx: '#ff8c42' }
  },
  borrachon: {
    punch: { name: 'Manotazo Mareado', anim: 'lurch', startup: 9, active: 6, recovery: 14, lunge: [3, 9], dmg: 9, far: 115, y0: -175, y1: -90, kb: 8, stun: 18, hs: 5, shake: 5 },
    kick: { name: 'Eructo ¡Hic!', anim: 'burp', startup: 10, active: 12, recovery: 14, dmg: 3, near: 30, far: 160, y0: -230, y1: -125, dizzy: 45, kb: 1, stun: 20, hs: 3, shake: 2, cloud: '#9be36b', text: '¡MAREADO!' },
    special: { name: 'Slam Aplastador', kind: 'leap', slam: true, startup: 10, vx: 5, vy: 21, dive: 0.15, recovery: 22, dmg: 20, kb: 14, stun: 30, hs: 10, shake: 15, fx: '#9b59b6' },
    special2: { name: 'Botellazo', kind: 'proj', proj: 'bottle', arc: true, startup: 10, recovery: 18, speed: 7, dmg: 9, kb: 6, stun: 16, hs: 5, shake: 4, fx: '#2e8b3a' }
  },
  pataleante: {
    punch: { name: 'Chupetinazo', anim: 'uppercut', prop: 'lolli', startup: 5, active: 5, recovery: 12, dmg: 7, far: 100, y0: -270, y1: -110, launch: 9, kb: 4, stun: 18, hs: 4, shake: 4 },
    kick: { name: 'Lluvia de Patadas', anim: 'kicks', startup: 8, active: 20, recovery: 12, multi: 5, dmg: 4, far: 116, y0: -70, y1: 0, kb: 4, stun: 14, hs: 3, shake: 3 },
    special: { name: 'Pataleta Frenética', kind: 'frenzy', startup: 6, active: 42, recovery: 14, multi: 6, dmg: 4, kb: 4, stun: 14, hs: 2, shake: 3, fx: '#ff4fa0' },
    special2: { name: 'Chupetín Volador', kind: 'proj', proj: 'lolli', arc: true, startup: 10, recovery: 18, speed: 8, dmg: 8, kb: 6, stun: 16, hs: 5, shake: 4, fx: '#ff4fa0' }
  },
  sudor: {
    punch: { name: 'Toallazo', anim: 'towel', prop: 'towel', startup: 8, active: 3, recovery: 12, dmg: 9, near: 95, far: 175, y0: -168, y1: -122, kb: 9, stun: 18, hs: 6, shake: 5, text: '¡CHASQUIDO!' },
    kick: { name: 'Panzazo Mojado', anim: 'flop', startup: 8, active: 14, recovery: 20, lunge: 7, dmg: 9, near: 0, far: 100, y0: -75, y1: 0, low: true, kb: 7, stun: 20, hs: 5, shake: 6, splash: '#8fd8ff' },
    special: { name: 'Charco de Sudor', kind: 'proj', proj: 'sweat', trip: true, toTrap: 45, trapW: 60, trapLife: 300, startup: 10, recovery: 18, speed: 8, dmg: 7, kb: 3, stun: 40, hs: 5, shake: 4, fx: '#8fd8ff' },
    special2: { name: 'Ratón Comequeso', kind: 'proj', proj: 'mouse', arc: true, startup: 8, recovery: 16, speed: 9, dmg: 7, kb: 5, stun: 18, hs: 4, shake: 3, fx: '#ffc22a' }
  }
};
// ===================== 03 · DIBUJO DE LUCHADORES (sumo procedural) =====================
function poseOf(f) {
  const t = f.anim, m = f.move, st = f.state;
  const P = { lean: 0, drop: 0, bellyS: 1, sx: 1, sy: 1, rot: 0, jig: 0, dy: 0, face: 'norm',
    hF: [56, -98], hB: [-44, -100], fF: [32, 0], fB: [-32, 0], drink: false };
  const air = f.y < GROUND - 2;
  const br = Math.sin(t * 0.07);
  P.bellyS = 1 + 0.02 * br; P.hF[1] += br * 2; P.hB[1] += br * 2;
  if (f.ch.jiggle) { const w = Math.sin(t * 0.2); P.bellyS = 1 + 0.05 * w; P.sx = 1 + 0.03 * w; P.sy = 1 - 0.025 * w; }
  const e3 = (k, a, b) => k <= a ? -k / a : (k <= b ? 1 : 1 - (k - b) / Math.max(1, m.recovery));
  if (st === 'idle' || st === 'block') {
    if (air) { P.fF = [22, -30]; P.fB = [-22, -22]; P.hF = [60, -150]; P.hB = [-50, -150]; P.lean = 0.05; }
    else if (f.crouch) { P.drop = 28; P.fF = [44, 0]; P.fB = [-44, 0]; P.hF = [60, -82]; P.hB = [-52, -84]; P.lean = 0.04; }
    else if (Math.abs(f.vx) > 0.5) { const s = Math.sin(t * 0.3); P.fF = [32 + s * 16, -Math.max(0, s) * 12]; P.fB = [-32 - s * 16, -Math.max(0, -s) * 12]; P.lean = 0.05 * Math.sign(f.vx * f.facing); P.hF[0] += s * 8; P.hB[0] -= s * 8; P.dy = -Math.abs(s) * 3; }
    if (f.blocking || st === 'block') { P.hF = [50, -170 + P.drop]; P.hB = [38, -150 + P.drop]; P.face = 'guard'; if (st === 'block') P.jig = Math.sin(t * 2) * 2; }
  } else if (st === 'attack') {
    P.face = 'shout';
    const k = f.mf;
    if (m.kind === 'normal') {
      const a = m.startup, b = a + m.active, e = e3(k, a, b), pe = Math.max(0, e), we = e < 0 ? -e : 0;
      const L2 = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
      const h0 = [56, -98], hb0 = [-44, -100], f0 = [32, 0];
      const W2 = (idle, wind, hit) => e < 0 ? L2(idle, wind, we) : L2(idle, hit, pe);
      const an = m.anim || (m.id === 'punch' ? 'jab' : 'kick'), act = k > a && k <= b;
      switch (an) {
        case 'drill': P.hF = W2(h0, [20, -130], [104, -142]); if (act) { P.hF[0] += Math.sin(t * 2.2) * 5; P.hF[1] += Math.cos(t * 2.6) * 3; } P.hB = [-30, -120]; P.lean = e < 0 ? -0.08 * we : 0.12 * pe; break;
        case 'stomp': P.fF = W2(f0, [44, -95], [50, 0]); P.hF = W2(h0, [56, -180], [70, -120]); P.hB = W2(hb0, [-50, -180], [-60, -120]); P.drop = 12 * pe; P.lean = e < 0 ? -0.1 * we : 0.05 * pe; break;
        case 'chop': P.hF = W2(h0, [10, -240], [104, -118]); P.hB = [-40, -150]; P.lean = e < 0 ? -0.12 * we : 0.2 * pe; break;
        case 'grab': P.hF = W2(h0, [40, -120], [92, -120]); P.hB = W2(hb0, [30, -120], [80, -130]); P.lean = e < 0 ? 0.05 : 0.15 * pe;
          if (k > b) { const q = pe; P.hF = L2(h0, [-20, -235], q); P.hB = L2(hb0, [-50, -225], q); P.lean = -0.45 * q; P.dy = -10 * q; } break;
        case 'lasso': P.hF = e < 0 ? [10 + Math.cos(t * 0.6) * 34, -228 + Math.sin(t * 0.6) * 10] : L2(h0, [104, -138], pe); P.lean = 0.1 * pe; break;
        case 'hopstomp': { const q = e < 0 ? we : pe; P.hF = L2(h0, [60, -205], q); P.hB = L2(hb0, [-50, -205], q); P.fF = W2(f0, [40, -60], [70, -10]); if (air) P.fB = [-20, -30]; break; }
        case 'thrust': P.hF = W2(h0, [-10, -130], [110, -138]); P.hB = W2(hb0, [-60, -170], [-70, -180]); P.lean = e < 0 ? -0.1 * we : 0.28 * pe; P.drop = 10 * pe; break;
        case 'counter': { const q = e < 0 ? we : pe; P.hF = L2(h0, [84, -140], q); P.hB = L2(hb0, [62, -130], q); P.lean = 0.05 * Math.sin(t * 0.3); P.face = 'guard'; break; }
        case 'belly': P.bellyS = 1 + 0.4 * pe - 0.06 * we; P.sx = 1 + 0.06 * pe; P.lean = e < 0 ? 0.1 * we : -0.18 * pe; P.hF = W2(h0, [30, -110], [-20, -120]); P.hB = [-60, -110]; if (act) P.jig = Math.sin(t * 1.5) * 4; break;
        case 'pour': P.hF = W2(h0, [50, -160], [96, -70]); P.lean = e < 0 ? -0.05 * we : 0.2 * pe; P.drop = 8 * pe; break;
        case 'squirt': P.hF = W2(h0, [30, -110], [100, -145]); P.lean = 0.1 * pe; break;
        case 'slash2': P.hF = e < 0 ? L2(h0, [0, -200], we) : act ? ((Math.floor((k - a) / 5) & 1) ? [100, -110] : [96, -178]) : L2(h0, [96, -140], pe); P.lean = 0.12 * pe; break;
        case 'mallet': P.hF = W2(h0, [-30, -245], [106, -70]); P.hB = W2(hb0, [-30, -235], [90, -80]); P.lean = e < 0 ? -0.2 * we : 0.3 * pe; P.drop = 14 * pe; break;
        case 'tray': P.hF = e < 0 ? L2(h0, [-70, -150], we) : act ? [lerp(-70, 105, (k - a) / m.active), -150] : L2(h0, [100, -150], pe); P.lean = 0.1 * pe; break;
        case 'shake': P.hF = e < 0 ? [50 + Math.sin(t * 2.5) * 14, -140 + Math.cos(t * 2.7) * 10] : L2(h0, [90, -80], pe); P.hB = e < 0 ? [20 + Math.sin(t * 2.5) * 14, -130] : hb0; break;
        case 'fork': P.hF = W2(h0, [30, -120], [100, -132]); P.lean = 0.1 * pe; break;
        case 'sweep': P.drop = 30 * Math.max(we, pe); P.fF = W2(f0, [20, 0], [120, -6]); P.lean = e < 0 ? -0.05 : -0.22 * pe; P.hF = [40, -80]; P.hB = [-60, -70]; break;
        case 'lurch': P.hF = W2(h0, [-30, -170], [100, -125]); P.lean = e < 0 ? -0.15 * we + Math.sin(t * 0.3) * 0.05 : 0.38 * pe; P.jig = Math.sin(t * 0.5) * 5; break;
        case 'burp': { const q = e < 0 ? we : pe; P.lean = e < 0 ? -0.2 * we : 0.16 * pe; P.bellyS = 1 + 0.12 * q; P.hF = [40, -130]; P.hB = [-50, -120]; P.dy = -we * 6; break; }
        case 'uppercut': P.hF = e < 0 ? L2(h0, [50, -50], we) : L2(h0, [70, -255], pe); P.dy = act ? -12 : 0; P.lean = e < 0 ? 0.15 * we : -0.1 * pe; break;
        case 'towel': P.hF = W2(h0, [-50, -180], [96, -150]); P.lean = e < 0 ? -0.15 * we : 0.15 * pe; break;
        case 'flop': P.lean = e < 0 ? -0.1 * we : 1.15 * pe; P.drop = 26 * pe; if (pe > 0.3) { P.hF = [110, -70]; P.hB = [90, -70]; P.fF = [10, -40]; P.fB = [-30, -50]; } break;
        case 'jab': P.hF = [e < 0 ? lerp(56, -10, -e) : lerp(56, 28 + (m.reach || 80), pe), lerp(-98, e < 0 ? -158 : -148, e < 0 ? -e : pe)]; P.lean = e < 0 ? -0.06 : 0.14 * pe; P.hB = [-30, -120]; break;
        default: P.fF = [e < 0 ? 30 : lerp(32, 28 + (m.reach || 96) * 0.6, pe), e < 0 ? lerp(0, -70, -e) : lerp(0, -58, pe)]; P.lean = e < 0 ? -0.1 : -0.06 + 0.16 * pe; P.hF = [30, -120]; P.hB = [-50, -130];
      }
    } else if (m.kind === 'beam') {
      const on = k > m.startup && k <= m.startup + m.active; P.lean = on ? 0.06 : -0.04; P.hF = [40, -110]; P.hB = [-50, -110]; P.jig = k <= m.startup ? Math.sin(t * 2) * 2 : 0; P.face = 'shout';
    } else if (m.kind === 'bite') {
      if (k < m.startup) { P.drop = 22; P.lean = -0.1; P.hF = [30, -90]; P.hB = [-30, -90]; } else { P.lean = 0.35; P.hF = [90, -175]; P.hB = [80, -115]; P.fF = [20, -30]; P.fB = [-30, -24]; P.face = 'shout'; }
    } else if (m.kind === 'dash') {
      if (k <= m.startup) { P.drop = 22; P.lean = -0.12; P.hF = [-30, -110]; P.hB = [-60, -100]; }
      else if (m.slide) { P.drop = 34; P.lean = 0.7; P.fF = [70, -8]; P.fB = [16, -4]; P.hF = [90, -90]; P.hB = [60, -70]; P.bellyS = 1.08; }
      else { const s = Math.sin(t * 0.7); P.lean = 0.3; P.bellyS = 1.1; P.hF = [-30, -120]; P.hB = [-62, -100]; P.fF = [30 + s * 20, -Math.max(0, s) * 14]; P.fB = [-30 - s * 20, -Math.max(0, -s) * 14]; }
    } else if (m.kind === 'leap') {
      if (f.landT >= 0) { const q = Math.max(0, 1 - f.landT / 10); P.sx = 1 + 0.3 * q; P.sy = 1 - 0.22 * q; P.drop = 14 * q; P.hF = [60, -90]; P.hB = [-50, -90]; }
      else if (air) { P.lean = m.dive; P.hF = [100, -140]; P.hB = [74, -118]; P.fF = [40, -34]; P.fB = [-10, -28]; P.sy = m.slam ? 1.08 : 1; if (m.slam && f.vy > 0) P.sy = 0.95; }
      else { P.drop = 24; P.lean = -0.08; P.hF = [40, -80]; P.hB = [-40, -80]; }
    } else if (m.kind === 'proj') {
      if (k <= m.startup) { P.hF = [-24, -140]; P.hB = [-44, -126]; P.lean = -0.1; }
      else { P.hF = [86, -126]; P.hB = [68, -110]; P.lean = 0.12; }
    }
  } else if (st === 'hit') {
    P.lean = -0.24; P.hF = [20, -150]; P.hB = [-50, -130]; P.face = 'hurt'; P.jig = Math.sin(t * 1.6) * 3;
    if (air) { P.fF = [10, -30]; P.fB = [-26, -20]; }
  } else if (st === 'ko') {
    P.rot = -Math.min(1.45, (f.koT || 0) * 0.1); P.face = 'ko'; P.hF = [30, -140]; P.hB = [-40, -130]; P.fF = [24, -20]; P.fB = [-24, -14];
    P.dy = Math.min(1, (f.koT || 0) * 0.1) * 16;
  } else if (st === 'win') {
    const b = Math.abs(Math.sin(t * 0.14)); P.hF = [40, -220]; P.hB = [-32, -220]; P.face = 'happy'; P.dy = -b * 14; P.fF = [32, -b * 10]; P.fB = [-32, -b * 10];
  } else if (st === 'vpose') {
    const id = f.ch.id, w = Math.sin(t * 0.18), b = Math.abs(Math.sin(t * 0.14));
    P.face = 'happy';
    if (id === 'carnicero') { const sw = Math.sin(t * 0.35); P.hF = [60 + sw * 40, -150 + sw * 40]; P.hB = [-40, -110]; P.lean = sw * 0.08; }
    else if (id === 'roca') { P.hF = [62, -150]; P.hB = [-58, -150]; P.lean = -0.08; P.bellyS = 1.06 + 0.04 * b; P.dy = -b * 6; }
    else if (id === 'panzaliento') { const sl = Math.abs(Math.sin(t * 0.4)); P.hF = [40 + sl * 20, -90]; P.hB = [-30 - sl * 20, -90]; P.bellyS = 1 + 0.12 * sl; P.jig = Math.sin(t * 0.9) * 5 * sl; }
    else if (id === 'borrachon') { P.lean = Math.sin(t * 0.07) * 0.22; P.jig = Math.sin(t * 0.05) * 8; P.hF = [50, -190 + w * 15]; P.hB = [-40, -120]; P.face = 'happy'; }
    else if (id === 'pataleante') { P.dy = -b * 22; P.hF = [30, -240]; P.hB = [-30, -120]; P.fF = [30, -b * 16]; P.fB = [-30, -b * 16]; P.face = 'shout'; P.jig = Math.sin(t * 1.2) * 3; }
    else if (id === 'sudor') { const wp = Math.sin(t * 0.5); P.hF = [26 + wp * 14, -176 + wp * 6]; P.hB = [-44, -110]; }
    else if (id === 'obesinator') { P.hF = [70, -130]; P.hB = [-60, -200]; P.lean = 0.05; P.dy = -b * 4; }
    else if (id === 'bacon') { P.hF = [66, -120]; P.hB = [-30, -220]; P.dy = -b * 10; }
    else if (id === 'toro') { P.hF = [80, -170 + w * 20]; P.hB = [-50, -110]; P.lean = -0.1; }
    else if (id === 'budin') { P.sx = 1 + 0.06 * w; P.sy = 1 - 0.05 * w; P.hF = [44, -215]; P.hB = [-36, -215]; }
    else if (id === 'mostazo') { P.hF = [50, -200]; P.hB = [-46, -200]; P.dy = -b * 16; }
    else if (id === 'combo') { P.hF = [56, -170]; P.hB = [-50, -170]; P.lean = w * 0.12; P.dy = -b * 8; }
    else if (id === 'matambre') { P.hF = [40, -150]; P.hB = [-36, -150]; P.face = 'shout'; P.bellyS = 1 + 0.05 * w; P.dy = -b * 6; }
    else { P.hF = [40, -220]; P.hB = [-32, -220]; P.dy = -b * 14; }
  } else if (st === 'drink') {
    P.face = 'happy'; P.hF = [34, -162]; P.hB = [-40, -96]; P.lean = -0.1 + Math.sin(t * 0.06) * 0.03; P.drink = true; P.bellyS = 1.03;
  }
  if (f.ch.multiKick && st === 'attack' && m && (m.id === 'kick' || m.kind === 'frenzy') && f.mf > m.startup) { const s = Math.sin(t * 1.3); P.fF = [44 + s * 30, -30 - Math.abs(s) * 34]; P.fB = [-20 - s * 24, -Math.max(0, -s) * 40]; P.dy = -Math.abs(Math.sin(t * 0.65)) * 14; P.hF = [60, -170]; P.hB = [-40, -170]; P.face = 'shout'; }
  if (f.ch.bellyBump && st === 'attack' && m && m.id === 'punch') { const k = f.mf, e = k <= m.startup ? 0 : k <= m.startup + m.active ? 1 : Math.max(0, 1 - (k - m.startup - m.active) / m.recovery); P.bellyS = 1 + 0.28 * e; P.lean = -0.12 * e; P.hF = [40, -120]; }
  if (f.ch.roller && st === 'attack' && m && (m.kind === 'rollfwd' || m.kind === 'rollspin' || m.kind === 'cannon')) {
    const act = f.mf > m.startup && f.mf <= m.startup + m.active;
    if (act || f.mf > m.startup + m.active && f.mf < m.startup + m.active + m.recovery * 0.6) {
      const dir = m.kind === 'cannon' ? (f.rollDir || f.facing) * f.facing : 1;
      P.ball = true; P.rot = f.mf * (m.kind === 'rollspin' ? 0.55 : 0.38) * dir; P.dy = -78; P.lean = 0;
      P.hF = [22, -104]; P.hB = [-22, -104]; P.fF = [16, -62]; P.fB = [-16, -62];
    } else { P.drop = 22; P.lean = 0.25; P.hF = [30, -90]; P.hB = [-30, -90]; } // se agacha para hacerse bolita
  }
  if (f.ch.roll && st === 'attack' && m && m.kind === 'dash' && f.mf > m.startup && f.mf <= m.startup + m.active) { P.rot = (f.mf * 0.45) % TAU; P.dy = -60; }
  if (f.ch.drunk && (st === 'idle')) { P.lean += Math.sin(t * 0.045) * 0.12; P.jig += Math.sin(t * 0.03) * 6; }
  if (f.ch.id === 'matambre' && P.face === 'norm') P.face = 'shout';
  return P;
}

function limb(c, x0, y0, x1, y1, w, col, bend) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + (bend || 0);
  c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1);
  c.lineWidth = w + 6; c.strokeStyle = '#3b2216'; c.stroke();
  c.lineWidth = w; c.strokeStyle = col; c.stroke(); c.lineCap = 'butt';
}

function drawFighter(c, f) {
  const ch = f.ch, P = poseOf(f), t = f.anim, d = P.drop;
  if (ch.sprite && ch.sprite.img && ch.sprite.img.complete) { // gancho para dibujos propios
    const s = ch.sprite; c.save(); c.translate(f.x, f.y); c.scale(f.facing, 1); c.drawImage(s.img, -(s.ox || s.w / 2), -(s.oy || s.h), s.w, s.h); c.restore(); return;
  }
  const dec = DECOR[ch.id] || {};
  const skin = ch.skin, skinD = shade(skin, -0.22), line = '#3b2216';
  const hr0 = ch.headR || 28, bm = ch.bellyMul || 1;
  const g = { t, d, P, f, hx: 10, hy: -172 + d - (hr0 - 28) * 0.5, hr: hr0, bx: 18 + (bm - 1) * 60, by: -90 + d + (bm - 1) * 10, br: 54 * P.bellyS * bm, beltY: -60 + d,
    sxF: 26, syF: -146 + d, sxB: -22, syB: -146 + d };
  c.save(); c.translate(f.x, f.y); c.scale(f.facing, 1); if (ch.size) c.scale(ch.size, ch.size);
  if (f.tint) c.filter = 'hue-rotate(70deg) saturate(1.2)';
  if (f.flash > 0 && (f.flash & 2)) c.filter = (f.tint ? 'hue-rotate(70deg) ' : '') + 'brightness(1.8)';
  c.translate(P.jig, P.dy);
  if (P.rot && P.ball) { c.translate(0, -92); c.rotate(P.rot); c.translate(0, 92); } else if (P.rot) c.rotate(P.rot);
  c.scale(P.sx, P.sy);
  c.translate(0, -80); c.rotate(P.lean); c.translate(0, 80);

  if (dec.back) dec.back(c, g);
  // brazo trasero
  const armCol = ch.armB || skin;
  limb(c, g.sxB, g.syB + 4, P.hB[0], P.hB[1] + (d && P.hB[1] > -120 ? d * 0.6 : 0), 25 * (ch.armW || 1), armCol, 14);
  circ(c, P.hB[0], P.hB[1] + (d && P.hB[1] > -120 ? d * 0.6 : 0), 13, armCol, line, 3);
  // piernas
  const legCol = ch.legColor || skin;
  const hipY = -62 + d, lateF = P.fF[1] < -25;
  const leg = (hx0, fx, fy) => { limb(c, hx0, hipY, fx, fy - 8, 40, legCol, 0); ell(c, fx + 4, fy - 6, 24, 12, legCol, line, 3); };
  leg(-24, P.fB[0], P.fB[1]);
  if (!lateF) leg(26, P.fF[0], P.fF[1]);
  // torso y barriga
  const gr = c.createRadialGradient(g.bx + 10, g.by - 14, 8, g.bx, g.by, g.br + 10);
  gr.addColorStop(0, shade(skin, 0.28)); gr.addColorStop(0.75, skin); gr.addColorStop(1, skinD);
  c.beginPath(); c.ellipse(0, -108 + d, 50, 58, 0, 0, TAU); c.fillStyle = skin; c.fill(); c.lineWidth = 3; c.strokeStyle = line; c.stroke();
  c.beginPath(); c.arc(g.bx, g.by, g.br, 0, TAU); c.fillStyle = gr; c.fill(); c.lineWidth = 3.5; c.strokeStyle = line; c.stroke();
  if (dec.skin) { c.save(); c.beginPath(); c.arc(g.bx, g.by, g.br - 1, 0, TAU); c.ellipse(0, -108 + d, 49, 57, 0, 0, TAU); c.clip(); dec.skin(c, g); c.restore(); }
  // ombligo
  c.beginPath(); c.arc(g.bx + 14, g.by + 2, 5, 0.2, Math.PI - 0.2); c.lineWidth = 2.5; c.strokeStyle = line; c.stroke();
  // mawashi (cinturón) y delantal
  c.beginPath(); c.ellipse(g.bx - 2, g.beltY, g.br * 1.04, 15, 0, 0, TAU);
  c.save(); c.fillStyle = ch.belt; c.fill(); c.clip(); if (dec.belt) dec.belt(c, g); c.restore();
  c.beginPath(); c.ellipse(g.bx - 2, g.beltY, g.br * 1.04, 15, 0, 0, TAU); c.lineWidth = 3; c.strokeStyle = line; c.stroke();
  c.beginPath(); c.roundRect(g.bx - 2, g.beltY + 4, 34, 40, [4, 4, 12, 12]);
  c.save(); c.fillStyle = ch.belt; c.fill(); c.clip(); if (dec.apron) dec.apron(c, g); c.restore();
  c.beginPath(); c.roundRect(g.bx - 2, g.beltY + 4, 34, 40, [4, 4, 12, 12]); c.lineWidth = 3; c.strokeStyle = line; c.stroke();
  if (lateF) leg(26, P.fF[0], P.fF[1]);
  if (dec.body) dec.body(c, g);
  // cabeza
  const hg = c.createRadialGradient(g.hx + 8, g.hy - 8, 4, g.hx, g.hy, g.hr + 4); hg.addColorStop(0, shade(skin, 0.25)); hg.addColorStop(1, skin);
  circ(c, g.hx, g.hy, g.hr, hg, line, 3.5);
  // chonmage (moño de sumo)
  c.beginPath(); c.arc(g.hx - 2, g.hy - 2, g.hr + 1, Math.PI * 1.05, Math.PI * 1.95); c.lineTo(g.hx + 22, g.hy - 18); c.quadraticCurveTo(g.hx + 8, g.hy - 22, g.hx - 24, g.hy - 12); c.closePath(); fillStroke(c, ch.hair, '#0a0a0a', 2.5);
  ell(c, g.hx - 3, g.hy - g.hr - 9, 7, 11, ch.hair, '#0a0a0a', 2.5, -0.15);
  ell(c, g.hx + 6, g.hy - g.hr - 12, 14, 6, ch.hair, '#0a0a0a', 2.5, -0.35);
  drawFace(c, g, P);
  if (dec.head) dec.head(c, g);
  // brazo delantero
  const armF = ch.armF || skin, hy2 = P.hF[1] + (d && P.hF[1] > -120 ? d * 0.6 : 0);
  limb(c, g.sxF, g.syF + 4, P.hF[0], hy2, 26 * (ch.armW || 1), armF, 14);
  circ(c, P.hF[0], hy2, 14 * Math.max(0.7, ch.armW || 1), armF, line, 3);
  if (dec.hand && !P.drink) dec.hand(c, g, P.hF[0], hy2);
  drawMoveProp(c, f, g, P.hF[0], hy2);
  if (armF !== skin) { c.fillStyle = '#6b7a84'; c.fillRect(g.sxF + (P.hF[0] - g.sxF) * 0.45 - 3, g.syF + (hy2 - g.syF) * 0.45, 6, 6); }
  if (P.drink) { // vaso de jugo de piña
    const lvl = 1 - ((t % 300) / 300) * 0.9;
    c.save(); c.translate(P.hF[0] + 2, hy2 - 4); c.rotate(Math.PI + 0.6); glass(c, 0, 54, 0.9, lvl, true, t); c.restore();
  }
  c.restore();
}

function drawFace(c, g, P) {
  const {hx, hy} = g, ln = '#2a140a';
  const e1 = [hx + 5, hy - 4], e2 = [hx + 19, hy - 4];
  circ(c, hx + 10, hy + 9, 5, 'rgba(255,90,90,0.30)'); circ(c, hx + 24, hy + 9, 5, 'rgba(255,90,90,0.30)');
  c.lineCap = 'round'; c.strokeStyle = ln; c.lineWidth = 2.5; c.fillStyle = ln;
  const eyes = () => { for (const e of [e1, e2]) { ell(c, e[0], e[1], 4.2, 5, '#fff', ln, 1.5); circ(c, e[0] + 1.2, e[1] + 0.5, 2.2, ln); } };
  switch (P.face) {
    case 'hurt': for (const e of [e1, e2]) { c.beginPath(); c.moveTo(e[0] - 4, e[1] - 4); c.lineTo(e[0] + 3, e[1]); c.lineTo(e[0] - 4, e[1] + 4); c.stroke(); } ell(c, hx + 16, hy + 14, 6, 7, '#7a1010', ln, 2); break;
    case 'ko': for (const e of [e1, e2]) { c.beginPath(); c.moveTo(e[0] - 4, e[1] - 4); c.lineTo(e[0] + 4, e[1] + 4); c.moveTo(e[0] + 4, e[1] - 4); c.lineTo(e[0] - 4, e[1] + 4); c.stroke(); } ell(c, hx + 16, hy + 14, 5, 6, '#7a1010', ln, 2); c.fillStyle = '#ff7a9a'; c.fillRect(hx + 14, hy + 16, 5, 6); break;
    case 'happy': for (const e of [e1, e2]) { c.beginPath(); c.arc(e[0], e[1] + 2, 4, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } c.beginPath(); c.arc(hx + 16, hy + 8, 8, 0.1, Math.PI - 0.1); c.fillStyle = '#7a1010'; c.fill(); c.stroke(); break;
    case 'guard': for (const e of [e1, e2]) { c.beginPath(); c.moveTo(e[0] - 4, e[1]); c.lineTo(e[0] + 4, e[1]); c.stroke(); } c.beginPath(); c.moveTo(hx + 8, hy + 14); c.lineTo(hx + 24, hy + 14); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(hx + 10 + i * 4, hy + 12); c.lineTo(hx + 10 + i * 4, hy + 16); c.lineWidth = 1.2; c.stroke(); } c.lineWidth = 2.5; break;
    case 'shout': eyes(); c.lineWidth = 3.2; c.beginPath(); c.moveTo(e1[0] - 5, e1[1] - 9); c.lineTo(e1[0] + 5, e1[1] - 5); c.moveTo(e2[0] + 6, e2[1] - 9); c.lineTo(e2[0] - 5, e2[1] - 5); c.stroke(); ell(c, hx + 16, hy + 13, 6, 7, '#7a1010', ln, 2); break;
    default: eyes(); c.beginPath(); c.moveTo(e1[0] - 5, e1[1] - 8); c.lineTo(e1[0] + 5, e1[1] - 6); c.moveTo(e2[0] + 5, e2[1] - 8); c.lineTo(e2[0] - 5, e2[1] - 6); c.stroke(); c.beginPath(); c.moveTo(hx + 9, hy + 14); c.quadraticCurveTo(hx + 16, hy + 17, hx + 23, hy + 13); c.stroke();
  }
  circ(c, hx + 25, hy + 3, 3, 'rgba(120,60,30,0.4)'); c.lineCap = 'butt';
}

// ---------- Utilería de cada golpe (en coordenadas del luchador) ----------
function drawMoveProp(c, f, g, hx, hy) {
  const m = f.move; if (f.state !== 'attack' || !m) return;
  const a = m.startup, b = a + (m.active || 0), k = f.mf, act = k > a && k <= b, t = f.anim;
  if (m.horns && k > a) { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(g.hx + 4 + s * 14, g.hy - g.hr + 8); c.quadraticCurveTo(g.hx + 30 + s * 6, g.hy - g.hr - 6 + s * 4, g.hx + 52, g.hy - g.hr - 18 + s * 14); c.lineTo(g.hx + 10 + s * 14, g.hy - g.hr + 16); c.closePath(); fillStroke(c, '#fff6e0', '#5a4020', 2.5); } }
  const sx = 26, sy = -146, ang = Math.atan2(hy - sy, hx - sx);
  switch (m.prop) {
    case 'drill': c.save(); c.translate(hx, hy); c.rotate(ang); poly(c, [[8, -13], [52, 0], [8, 13]], '#c0c8cf', '#4a5a64', 2.5); c.strokeStyle = '#4a5a64'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const x = 14 + i * 9 + (act ? (t * 3) % 9 : 0); c.beginPath(); c.moveTo(x, -12 + i * 2.5); c.lineTo(x + 5, 12 - i * 2.5); c.stroke(); } c.restore(); break;
    case 'lasso': {
      if (k <= a) { c.save(); c.translate(hx, hy - 24); c.rotate(t * 0.4); ell(c, 0, 0, 30, 10, null, '#c8453a', 6); c.restore(); break; }
      const far = (m.far || 160) - 10, ext = act ? 1 : Math.max(0, 1 - (k - b) / 8), L = lerp(hx, far, ext);
      c.lineCap = 'round'; for (const [col, w] of [['#7a2a20', 11], ['#c8453a', 8], ['#ffe8d0', 3]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(hx, hy); for (let i = 1; i <= 12; i++) { const x = lerp(hx, L, i / 12); c.lineTo(x, lerp(hy, -135, i / 12) + Math.sin(i * 1.3 + t * 0.6) * 6); } c.stroke(); }
      if (ext > 0.5) ell(c, L, -135, 18, 26, null, '#c8453a', 6); c.lineCap = 'butt'; break; }
    case 'sword': c.save(); c.translate(hx, hy); c.rotate(ang); c.strokeStyle = '#e8eef2'; c.lineWidth = 4; c.beginPath(); c.moveTo(6, 0); c.lineTo(78, 0); c.stroke(); c.strokeStyle = '#ffd400'; c.lineWidth = 5; c.beginPath(); c.moveTo(6, -9); c.lineTo(6, 9); c.stroke(); c.restore(); break;
    case 'cape': if (k >= a - 2 && k <= b + 6) { const sw = Math.sin(t * 0.35) * 14; poly(c, [[hx - 24, hy - 14], [hx + 30, hy - 20], [hx + 44 + sw, -6], [hx - 18 + sw, -2]], '#d4142b', '#ffd400', 3); poly(c, [[hx - 14, hy - 6], [hx + 18, hy - 10], [hx + 26 + sw, -20], [hx - 8 + sw, -18]], '#ff3b5a'); } break;
    case 'frosting': if (k > a - 4 && k <= b + 4) { c.lineCap = 'round'; c.strokeStyle = '#c97a9a'; c.lineWidth = 13; c.beginPath(); c.moveTo(hx + 4, hy); c.quadraticCurveTo(hx + 20, hy * 0.5, hx + 14, -2); c.stroke(); c.strokeStyle = '#fbe3ee'; c.lineWidth = 9; c.stroke(); c.lineCap = 'butt'; } break;
    case 'mustard': c.save(); c.translate(hx, hy); c.rotate(ang); rrect(c, -4, -9, 30, 18, 5, '#ffcc00', '#a87a00', 2); poly(c, [[26, -5], [40, 0], [26, 5]], '#ff3b3b', '#7a0000', 1.5); c.restore(); break;
    case 'mallet': c.save(); c.translate(hx, hy); c.rotate(ang); c.fillStyle = '#9a6a3a'; c.fillRect(0, -4, 48, 8); rrect(c, 40, -18, 26, 36, 4, '#d0d0d0', '#555', 2.5); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) circ(c, 63, -13 + j * 8 + (i & 1) * 2, 1.6, '#555'); c.restore(); break;
    case 'tray': ell(c, hx + 16, hy, 34, 9, '#cfd8dc', '#607d8b', 2.5, ang * 0.3); break;
    case 'towel': {
      const far = (m.far || 170) - 5, tip = act ? far : k > b ? lerp(hx + 30, far, Math.max(0, 1 - (k - b) / 6)) : hx - 50;
      const ty = act ? -145 : k > b ? -120 : hy + 40; c.lineCap = 'round'; c.strokeStyle = '#3b6fb0'; c.lineWidth = 16; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + tip) / 2, hy - 40, tip, ty); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 11; c.stroke();
      if (act) { c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(tip, ty, 14 + i * 7, -0.8, 0.8); c.stroke(); } } c.lineCap = 'butt'; break; }
  }
  if (m.kind === 'normal' && act && !m.proj && !m.counter && !m.trap) { const far = m.far ?? (20 + (m.reach || 80)); c.save(); c.globalAlpha = 0.45; c.strokeStyle = m.hitCol || '#ffffff'; c.lineWidth = 5; c.beginPath(); c.arc(far * 0.55, (m.y0 + m.y1) / 2, Math.max(24, (m.y1 - m.y0) * 0.45), -1.1, 1.1); c.stroke(); c.restore(); }
}
// ===================== 04 · ESCENARIOS (todo dibujado en código) =====================
// Cada escenario: { name, desc, paint(c) estático (se cachea en un canvas), anim(c,t) animado encima }.
// Para cambiar uno: edita su función paint/anim o añade otro objeto a STAGES.
function perspFloor(c, colA, colB, lineCol, cx) {
  let y = FLOOR_Y, i = 0;
  while (y < H) {
    const h = 7 + i * 3.4, w = 38 + i * 12; const n = Math.ceil(480 / w) + 1;
    for (let j = -n; j <= n; j++) { c.fillStyle = (i + j) % 2 === 0 ? colA : colB; c.fillRect((cx || 480) + j * w - w / 2, y, w + 1, h + 1); }
    if (lineCol) { c.fillStyle = lineCol; c.fillRect(0, y, W, 1.5); }
    y += h; i++;
  }
}
function floorShade(c) { const g = c.createLinearGradient(0, FLOOR_Y - 14, 0, FLOOR_Y + 30); g.addColorStop(0, 'rgba(0,0,0,0.30)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, FLOOR_Y - 14, W, 44); }

function paintLunchbox(c) {
  const r = rng(11);
  let g = c.createLinearGradient(0, 0, 0, FLOOR_Y); g.addColorStop(0, '#2d5a98'); g.addColorStop(1, '#86b9ea'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 48) { c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x, 0, 10, FLOOR_Y); c.fillStyle = 'rgba(0,0,60,0.10)'; c.fillRect(x + 10, 0, 6, FLOOR_Y); }
  // compartimentos / tapa
  c.fillStyle = '#c62f2f'; c.fillRect(0, 0, W, 50); c.fillStyle = '#e85a4a'; c.fillRect(0, 0, W, 10); c.fillStyle = '#8f1d1d'; c.fillRect(0, 44, W, 6);
  for (let x = 20; x < W; x += 60) circ(c, x, 27, 4, '#ddd', '#777', 1.5);
  g = c.createLinearGradient(0, 50, 0, 190); g.addColorStop(0, 'rgba(0,0,30,0.45)'); g.addColorStop(1, 'rgba(0,0,30,0)'); c.fillStyle = g; c.fillRect(0, 50, W, 140);
  rrect(c, 440, 20, 80, 40, 8, '#c7ccd1', '#6b7278', 3); rrect(c, 458, 34, 44, 12, 4, '#6b7278'); // cierre
  perspFloor(c, '#e8473f', '#fff3e0', null); floorShade(c);
  // sándwich gigante (izquierda)
  const sx = 24, base = FLOOR_Y + 10;
  rrect(c, sx, base - 40, 250, 40, 14, '#e0a85c', '#8a5a1c', 3);
  c.beginPath(); c.moveTo(sx + 6, base - 40); for (let x = 0; x <= 238; x += 14) c.lineTo(sx + 6 + x, base - 40 - 6 + (x / 14 % 2 ? 8 : 0)); c.lineTo(sx + 244, base - 36); c.lineTo(sx + 6, base - 36); fillStroke(c, '#f27f93', '#a8404f', 2.5); // jamón
  rrect(c, sx + 10, base - 70, 230, 14, 3, '#ffd23f', '#a8800a', 2.5); // queso
  for (let i = 0; i < 6; i++) { ell(c, sx + 30 + i * 38, base - 82, 17, 11, '#e83a2a', '#8f1d10', 2.5); }
  c.beginPath(); c.moveTo(sx, base - 92); for (let x = 0; x <= 250; x += 18) c.quadraticCurveTo(sx + x + 9, base - 112 + (x / 18 % 2 ? 0 : -8), sx + x + 18, base - 92); c.lineTo(sx + 250, base - 96); c.lineTo(sx, base - 96); fillStroke(c, '#5ab240', '#2c6a1a', 2.5); // lechuga
  c.beginPath(); c.moveTo(sx - 4, base - 100); c.quadraticCurveTo(sx - 4, base - 190, sx + 125, base - 190); c.quadraticCurveTo(sx + 254, base - 190, sx + 254, base - 100); c.closePath(); fillStroke(c, '#e8b66a', '#8a5a1c', 3);
  for (let i = 0; i < 14; i++) ell(c, sx + 30 + r() * 190, base - 175 + r() * 60, 3, 1.8, '#fff2c6', null, 0, r() * 3);
  // rodajas de piña apoyadas
  pineSlice(c, 345, 385, 58, 0.3); pineSlice(c, 400, 400, 48, -0.2);
  // caja de jugo de piña
  carton(c, 585, 300, 86, 140, false);
  rrect(c, 640, 255, 5, 52, 2, '#e83a2a'); // pajita
  // piña entera, manzana, banana, uvas
  pineapple(c, 760, FLOOR_Y + 14, 1.7, false);
  circ(c, 870, FLOOR_Y - 36, 64, '#d92b2b', '#7a1010', 4); ell(c, 850, FLOOR_Y - 70, 14, 22, 'rgba(255,255,255,0.35)', null, 0, 0.6);
  c.strokeStyle = '#5a3a1a'; c.lineWidth = 5; c.beginPath(); c.moveTo(870, FLOOR_Y - 98); c.quadraticCurveTo(872, FLOOR_Y - 118, 884, FLOOR_Y - 124); c.stroke(); ell(c, 892, FLOOR_Y - 120, 16, 8, '#3aa648', '#1e6a28', 2, -0.4);
  c.strokeStyle = '#f2d11c'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.arc(540, FLOOR_Y + 40, 85, Math.PI * 1.15, Math.PI * 1.55); c.stroke(); c.strokeStyle = '#a8800a'; c.lineWidth = 3; c.stroke(); c.lineCap = 'butt';
  for (let i = 0; i < 9; i++) circ(c, 300 + (i % 3) * 14 + (i / 3 | 0) * 7, 430 - (i / 3 | 0) * 12, 11, '#7a3a9a', '#3a1a5a', 2);
}
function animLunchbox(c, t) { const g = c.createLinearGradient(0, 0, W, 0); const a = 0.05 + 0.03 * Math.sin(t * 0.02); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 50, W, FLOOR_Y - 50); }

function paintMarket(c) {
  const r = rng(23);
  let g = c.createLinearGradient(0, 0, 0, FLOOR_Y); g.addColorStop(0, '#f6efd8'); g.addColorStop(1, '#d9cba4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#cfd8dc'; c.fillRect(0, 0, W, 38); c.fillStyle = '#90a4ae'; c.fillRect(0, 36, W, 4);
  const cols = ['#e53935', '#43a047', '#1e88e5', '#fdd835', '#8e24aa', '#fb8c00', '#00acc1', '#f06292'];
  const units = [[16, 304], [328, 304], [640, 304]];
  for (let u = 0; u < 3; u++) {
    const ux = u === 0 ? 14 : u === 1 ? 330 : 646, uw = 300;
    c.fillStyle = '#3f51b5'; c.fillRect(ux, 118, uw, 340); c.fillStyle = '#283593'; c.fillRect(ux, 118, uw, 6);
    for (let row = 0; row < 4; row++) {
      const by = 190 + row * 66; c.fillStyle = '#e8eaf6'; c.fillRect(ux + 6, 124 + row * 66, uw - 12, 62 - 0);
      c.fillStyle = '#9fa8da'; c.fillRect(ux + 4, by, uw - 8, 6);
      let x = ux + 10;
      const juiceRow = (u === 1 && (row === 1 || row === 2));
      while (x < ux + uw - 30) {
        if (juiceRow) { carton(c, x, by - 46, 24, 44, false); x += 28; }
        else if (r() < 0.45) { const w = 16 + r() * 14, h = 26 + r() * 28; rrect(c, x, by - h, w, h, 2, cols[r() * cols.length | 0], 'rgba(0,0,0,0.35)', 1.5); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x + 2, by - h + 6, w - 4, 5); x += w + 3; }
        else { const rr0 = 9 + r() * 4; circ(c, x + rr0, by - rr0 * 1.6, rr0, cols[r() * cols.length | 0], 'rgba(0,0,0,0.35)', 1.5); rrect(c, x + 1, by - rr0 * 2.2, rr0 * 2 - 2, 6, 1, 'rgba(255,255,255,0.6)'); x += rr0 * 2 + 4; }
      }
      // etiqueta de precio
      const px = ux + 20 + r() * 200; rrect(c, px, by + 7, 34, 14, 2, row % 2 ? '#ffeb3b' : '#fff', '#b71c1c', 1.5); text(c, ['$39', '2x1', '$59', '-30%', '$25'][r() * 5 | 0], px + 17, by + 14.5, 10, '#c62828', 'center');
    }
  }
  // cartel de pasillo
  c.strokeStyle = '#607d8b'; c.lineWidth = 2; c.beginPath(); c.moveTo(380, 40); c.lineTo(400, 158); c.moveTo(580, 40); c.lineTo(560, 158); c.stroke();
  rrect(c, 330, 156, 300, 40, 8, '#00897b', '#004d40', 3); text(c, 'PASILLO 7 · JUGOS', 480, 176, 22, '#fff', 'center');
  // carteles colgantes de precios
  for (const [x, y, a, s, col] of [[120, 60, -0.06, '¡OFERTA!', '#e53935'], [230, 74, 0.05, '$49', '#fbc02d'], [740, 62, 0.06, '2x1 PIÑA', '#e53935'], [850, 76, -0.05, '$29', '#fbc02d']]) {
    c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#607d8b'; c.lineWidth = 2; c.beginPath(); c.moveTo(-30, -24); c.lineTo(-20, 0); c.moveTo(30, -24); c.lineTo(20, 0); c.stroke();
    rrect(c, -46, 0, 92, 36, 6, col, '#7a1010', 3); text(c, s, 0, 19, 17, col === '#fbc02d' ? '#7a1010' : '#fff', 'center'); c.restore();
  }
  perspFloor(c, '#eef2f4', '#c3ced4', 'rgba(0,0,0,0.08)'); floorShade(c);
  // carritos
  for (const cx of [48, 912]) {
    const dir = cx < 480 ? 1 : -1; c.save(); c.translate(cx, FLOOR_Y + 14);
    c.strokeStyle = '#78909c'; c.lineWidth = 3; poly(c, [[-40, -80], [40, -80], [28, -22], [-28, -22]], 'rgba(200,220,230,0.5)', '#78909c', 3);
    for (let i = -30; i <= 30; i += 12) { c.beginPath(); c.moveTo(i, -80); c.lineTo(i * 0.7, -22); c.stroke(); } for (let j = 1; j < 3; j++) { c.beginPath(); c.moveTo(-38 + j * 4, -80 + j * 19); c.lineTo(38 - j * 4, -80 + j * 19); c.stroke(); }
    c.beginPath(); c.moveTo(dir * -40, -80); c.lineTo(dir * -56, -104); c.lineTo(dir * -76, -104); c.stroke();
    circ(c, -22, -12, 8, '#37474f', '#000', 2); circ(c, 22, -12, 8, '#37474f', '#000', 2); pineapple(c, 0, -76, 0.45, false); c.restore();
  }
}
function animMarket(c, t) { for (let i = 0; i < 5; i++) { const x = 60 + i * 200, fl = (i === 2 && Math.sin(t * 0.3) > 0.8) ? 0.4 : 1; c.fillStyle = 'rgba(255,255,255,' + 0.9 * fl + ')'; c.fillRect(x, 10, 120, 14); const g = c.createLinearGradient(0, 24, 0, 200); g.addColorStop(0, 'rgba(255,255,230,' + 0.22 * fl + ')'); g.addColorStop(1, 'rgba(255,255,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, 24); c.lineTo(x + 120, 24); c.lineTo(x + 170, 200); c.lineTo(x - 50, 200); c.closePath(); c.fill(); } }

function paintTemple(c) {
  const r = rng(5);
  let g = c.createLinearGradient(0, 0, 0, FLOOR_Y); g.addColorStop(0, '#12042a'); g.addColorStop(1, '#4d1c70'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let y = 0; y < FLOOR_Y; y += 40) for (let x = (y / 40 % 2) * 40; x < W; x += 80) { c.strokeStyle = 'rgba(255,200,80,0.07)'; c.lineWidth = 2; c.strokeRect(x, y, 80, 40); }
  c.beginPath(); c.arc(480, 300, 230, Math.PI, 0); c.lineTo(710, FLOOR_Y); c.lineTo(250, FLOOR_Y); c.closePath(); fillStroke(c, 'rgba(255,190,60,0.10)', '#e8b923', 5);
  c.beginPath(); c.arc(480, 300, 205, Math.PI, 0); c.strokeStyle = 'rgba(255,220,120,0.4)'; c.lineWidth = 2; c.stroke();
  for (const cx of [170, 790]) { // columnas
    const cg = c.createLinearGradient(cx - 38, 0, cx + 38, 0); cg.addColorStop(0, '#47306b'); cg.addColorStop(0.5, '#8b6bb8'); cg.addColorStop(1, '#3a2858');
    c.fillStyle = cg; c.fillRect(cx - 36, 70, 72, FLOOR_Y - 70);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; for (let k = -24; k <= 24; k += 12) { c.beginPath(); c.moveTo(cx + k, 80); c.lineTo(cx + k, FLOOR_Y); c.stroke(); }
    rrect(c, cx - 50, 50, 100, 28, 4, '#e8b923', '#7a5200', 3); rrect(c, cx - 48, FLOOR_Y - 20, 96, 26, 4, '#e8b923', '#7a5200', 3);
    for (let k = 0; k < 4; k++) circ(c, cx - 30 + k * 20, 64, 4, '#fff3b0');
  }
  c.fillStyle = '#e8b923'; c.fillRect(0, 0, W, 22); c.fillStyle = '#7a5200'; c.fillRect(0, 22, W, 4);
  for (let x = 20; x < W; x += 48) { star(c, x, 11, 6, 3, 4, '#fff3b0', null); }
  // estandartes con piña dorada
  for (const bx of [270, 690]) { poly(c, [[bx - 24, 26], [bx + 24, 26], [bx + 24, 150], [bx, 132], [bx - 24, 150]], '#8e1450', '#e8b923', 3); pineapple(c, bx, 112, 0.5, true); }
  // pedestales y estatuas
  for (const sx of [78, 882]) { rrect(c, sx - 38, 380, 76, FLOOR_Y - 380 + 6, 4, '#6b4a8c', '#2a1840', 3); rrect(c, sx - 46, 372, 92, 14, 3, '#e8b923', '#7a5200', 2.5); pineapple(c, sx, 372, 1.55, true); }
  // altar escalonado
  rrect(c, 380, 428, 200, 30, 3, '#7a5a9c', '#2a1840', 3); rrect(c, 410, 402, 140, 28, 3, '#8b6bb8', '#2a1840', 3); rrect(c, 436, 372, 88, 32, 3, '#e8b923', '#7a5200', 3);
  for (let k = 0; k < 5; k++) circ(c, 450 + k * 15, 388, 3, '#fff3b0');
  // piscinas de jugo
  for (const px of [318, 642]) ell(c, px, FLOOR_Y + 6, 52, 9, '#ffcf3a', '#b57a00', 2);
  perspFloor(c, '#2c1450', '#3d1d6a', 'rgba(255,200,80,0.25)'); 
  for (const px of [318, 642]) ell(c, px, FLOOR_Y + 8, 54, 10, 'rgba(255,207,58,0.85)', '#b57a00', 2);
  floorShade(c);
}
function animTemple(c, t) {
  const gl = 0.5 + 0.5 * Math.sin(t * 0.04);
  const rg = c.createRadialGradient(480, 330, 10, 480, 330, 360); rg.addColorStop(0, 'rgba(255,230,120,' + (0.28 + 0.12 * gl) + ')'); rg.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = rg; c.fillRect(0, 0, W, FLOOR_Y);
  c.save(); c.translate(480, 330); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12 + 0.0008 * Math.sin(t * 0.01)); c.fillStyle = 'rgba(255,240,150,' + (0.05 + 0.03 * gl) + ')'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-18, -300); c.lineTo(18, -300); c.closePath(); c.fill(); } c.restore();
  // cascadas de jugo
  for (const wx of [318, 642]) {
    const g = c.createLinearGradient(wx - 18, 0, wx + 18, 0); g.addColorStop(0, 'rgba(255,170,30,0.85)'); g.addColorStop(0.5, 'rgba(255,225,80,0.95)'); g.addColorStop(1, 'rgba(255,170,30,0.85)');
    c.fillStyle = g; c.fillRect(wx - 18, 26, 36, FLOOR_Y - 26);
    rrect(c, wx - 28, 26, 56, 16, 6, '#e8b923', '#7a5200', 2.5);
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 3; for (let k = 0; k < 9; k++) { const y = 40 + ((t * 4 + k * 52) % (FLOOR_Y - 44)); c.beginPath(); c.moveTo(wx - 12 + (k % 3) * 12, y); c.lineTo(wx - 12 + (k % 3) * 12, y + 22); c.stroke(); }
    for (let k = 0; k < 6; k++) { const a = (t * 0.1 + k) % 3; circ(c, wx + Math.sin(k * 2.3) * 30, FLOOR_Y - a * 10, 3 - a * 0.7, 'rgba(255,240,150,' + (0.8 - a * 0.25) + ')'); }
  }
  // vaso de jugo flotando en el altar
  const by = Math.sin(t * 0.05) * 5;
  glass(c, 480, 344 + by, 1.45, 0.95, true, t);
  const r = rng(99); for (let i = 0; i < 28; i++) { const x = r() * W, y = 40 + r() * 400, ph = r() * 6; const a = 0.5 + 0.5 * Math.sin(t * 0.06 + ph); star(c, x, y, 2.5 * a + 0.5, 0.8, 4, 'rgba(255,240,160,' + a + ')', null); }
}
const STAGES = [
  { id: 'fiambrera', name: 'La Fiambrera', desc: 'Dentro de una lonchera gigante', paint: paintLunchbox, anim: animLunchbox },
  { id: 'ultramercado', name: 'El Ultramercado', desc: 'Pasillo de jugos en oferta', paint: paintMarket, anim: animMarket },
  { id: 'templo', name: 'El Templo Final del Jugo', desc: 'El altar del último jugo', paint: paintTemple, anim: animTemple }
];
for (const s of STAGES) { const o = document.createElement('canvas'); o.width = W * 2; o.height = H * 2; const oc = o.getContext('2d'); oc.scale(2, 2); s.paint(oc); s.bg = o; }
function drawStage(c, s, t) { c.drawImage(s.bg, 0, 0, W, H); s.anim(c, t); }
// ===================== 05 · LÓGICA DE COMBATE =====================
const MOVES = {
  punch: { startup: 4, active: 4, recovery: 9, dmg: 6, reach: 80, y0: -178, y1: -118, kb: 5, stun: 15, hs: 3, shake: 3, label: 'bofetada' },
  kick:  { startup: 8, active: 5, recovery: 15, dmg: 10, reach: 96, y0: -70, y1: 0, kb: 9, stun: 19, hs: 5, shake: 5, label: 'pisotón' }
};
// Cada luchador usa su propio juego de golpes (02b-moves.js)
for (const ch of ROSTER) { const S = MOVESET[ch.id]; if (S) { ch.special = S.special; if (S.special2) ch.special2 = S.special2; else delete ch.special2; ch.moves = S; } }
const NOINPUT = {};
let T = 0;                       // reloj global (ticks)
let scene = 'title';             // title | chars | stages | fight | match
const sel = { cur: [0, 1], done: [false, false], timer: 0 };
let stageIdx = 0, M = null;
const FX = { parts: [], shake: 0 };

function makeFighter(p, ch, x, facing, tint) {
  return { p, ch, x, y: GROUND, vx: 0, vy: 0, kx: 0, facing, hp: ch.hpMax || 100, shown: ch.hpMax || 100, state: 'idle', move: null, mf: 0, hitDone: false, landT: -1,
    stun: 0, cool: 0, crouch: false, blocking: false, anim: Math.random() * 100 | 0, wins: 0, flash: 0, koT: 0, combo: 0, tint: !!tint, slowT: 0, rootT: 0, dizzyT: 0, bn: 0, latchN: 0, latchT: 0 };
}
const isAir = f => f.y < GROUND - 0.5;

function startMove(f, which) {
  const MS = MOVESET[f.ch.id] || {};
  let m;
  if (which === 'special2') { m = Object.assign({ id: 'special' }, f.ch.special2); f.cool = COOL * 0.6; if (f.ch.id === 'sudor') f.mouseOut = 90; }
  else if (which === 'special') { m = Object.assign({ id: 'special' }, f.ch.special); f.cool = COOL; popText(f.x, f.y - 235, f.ch.shout, '#fff'); }
  else m = Object.assign({ id: which, kind: 'normal' }, MOVES[which], MS[which] || {});
  f.state = 'attack'; f.move = m; f.mf = 0; f.hitDone = false; f.landT = -1; f.crouch = false; f.blocking = false; f.bn = 0; f.latchN = 0; f.latchT = 0;
  f.lungeV = Array.isArray(m.lunge) ? m.lunge[0] + Math.random() * (m.lunge[1] - m.lunge[0]) : (m.lunge || 0);
  if (m.kind !== 'leap' && !isAir(f)) f.vx = 0;
}
const endMove = f => { f.state = 'idle'; f.move = null; };

function stepFighter(f, o, canAct) {
  const [I, E] = !canAct ? [NOINPUT, NOINPUT] : f.cpu != null ? cpuThink(f, o) : [readInput(f.p), edge[f.p]];
  f.anim++; if (f.slowT > 0) f.slowT--; if (f.rootT > 0) f.rootT--; if (f.dizzyT > 0) f.dizzyT--; if (f.cool > 0) f.cool--; if (f.flash > 0) f.flash--; if (f.mouseOut > 0) f.mouseOut--;
  if (f.ch.drunk && f.anim % 160 === 0) popText(f.x - f.facing * 20, f.y - 230, '¡hic!', '#e6c8ff', 20);
  if (f.ch.rage && f.anim % 140 === 70) popText(f.x, f.y - 225, '¡GRR!', f.hp / (f.ch.hpMax || 100) < 0.35 ? '#ff3b3b' : '#ffb0b0', 20);
  if (f.ch.rage && f.anim % 12 === 0) { puff(f.x - 18 * f.facing, f.y - 190, f.hp / (f.ch.hpMax || 100) < 0.35 ? '#ffb0b0' : '#ffffff', 1); puff(f.x + 34 * f.facing, f.y - 190, '#ffffff', 1); }
  if (f.ch.sweaty && f.anim % 6 === 0) FX.parts.push({ k: 'puff', x: f.x + (Math.random() - 0.5) * 90, y: f.y - 120 - Math.random() * 80, vx: (Math.random() - 0.5) * 4, vy: -2 - Math.random() * 2, life: 20, max: 20, s: 4, col: '#9fdcff' });
  const air = isAir(f);
  if (f.state === 'idle') {
    f.combo = 0;
    if (!air) f.facing = o.x >= f.x ? 1 : -1;
    const dir = (I.right ? 1 : 0) - (I.left ? 1 : 0);
    f.crouch = false; f.blocking = false;
    if (!air) {
      if (I.down) { f.crouch = true; f.vx = 0; }
      else { const sm = f.rootT > 0 ? 0 : f.slowT > 0 ? 0.45 : 1; f.vx = dir * SPEED * (f.ch.speed || 1) * sm; if (I.up && sm > 0) { f.vy = -JUMP * (f.slowT > 0 ? 0.8 : 1); f.vx = dir * SPEED * 1.15 * (f.ch.speed || 1) * sm; } }
      f.blocking = !!I.down || (dir !== 0 && dir !== f.facing);
    }
    if (E.punch) startMove(f, 'punch'); else if (E.kick) startMove(f, 'kick'); else if (E.special && f.cool <= 0 && !air) startMove(f, I.down && f.ch.special2 ? 'special2' : 'special');
  } else if (f.state === 'attack') stepAttack(f);
  else if (f.state === 'hit' || f.state === 'block') {
    f.vx = 0; f.stun--;
    if (f.state === 'block') f.blocking = true;
    if (f.stun <= 0 && !air) { f.state = 'idle'; f.blocking = false; }
  } else if (f.state === 'ko') { f.koT++; f.vx = 0; }
  else if (f.state === 'win' || f.state === 'drink') f.vx = 0;
  // física
  f.x += f.vx + f.kx; f.kx *= air ? 0.97 : 0.85; if (Math.abs(f.kx) < 0.1) f.kx = 0;
  f.x = clamp(f.x, WALL_L, WALL_R);
  f.y += f.vy; if (f.y < GROUND || f.vy < 0) f.vy += GRAV;
  if (f.y >= GROUND) { f.y = GROUND; if (f.vy > 0) f.vy = 0; }
}
function stepAttack(f) {
  const m = f.move; f.mf++; const air = isAir(f);
  if (m.multi && f.mf > m.startup && (f.mf - m.startup) % m.multi === 0) f.hitDone = false;
  if (m.kind === 'normal') {
    const a = m.startup, b = a + m.active;
    if (m.hop && f.mf === a && !air) f.vy = -m.hop;
    if (f.lungeV && f.mf > a - 2 && f.mf <= b && (!m.hop || air || f.mf === a)) f.vx = f.facing * f.lungeV; else if (!air) f.vx = 0;
    if (m.proj && f.mf === a) spawnProj(f, m);
    if (m.trap && f.mf === a + 2) spawnTrap(f, m);
    if (m.wave && f.mf === a + 1) { FX.shake = Math.max(FX.shake, m.shake); for (const s of [-1, 1]) if (s === f.facing || m.back) for (let i = 1; i <= 3; i++) puff(f.x + s * i * 38, GROUND - 6, m.wave, 2); }
    if (m.cloud && f.mf > a && f.mf <= b && f.mf % 2 === 0) FX.parts.push({ k: 'puff', x: f.x + f.facing * (50 + (f.mf - a) * 8), y: f.y - 180 + (Math.random() - 0.5) * 40, vx: f.facing * 1.5, vy: -0.4, life: 34, max: 34, s: 14 + Math.random() * 10, col: m.cloud });
    if (m.geyser && f.mf > a && f.mf <= b) for (let i = 0; i < 2; i++) FX.parts.push({ k: 'puff', x: f.x + f.facing * (105 + (Math.random() - 0.5) * 50), y: GROUND - Math.random() * 270, vx: 0, vy: -4, life: 22, max: 22, s: 10 + Math.random() * 10, col: i ? m.geyser : '#f3e2c0' });
    if (m.splash && f.mf === a + 6) puff(f.x + f.facing * 60, GROUND - 8, m.splash, 8);
    if (m.anim === 'drill' && f.mf > a && f.mf <= b && T % 2 === 0) FX.parts.push({ k: 'dot', x: f.x + f.facing * (m.far - 14), y: f.y - 140, vx: f.facing * (1 + Math.random() * 3), vy: -2 - Math.random() * 3, life: 14, max: 14, s: 2.5, col: '#ffd23f' });
    if (f.mf >= b + m.recovery && !(m.hop && air)) endMove(f);
  }
  else if (m.kind === 'beam') { f.vx = 0; if (f.mf > m.startup && f.mf <= m.startup + m.active && T % 2 === 0) puff(f.x + f.facing * (60 + Math.random() * 520), f.y - 175, '#ff8a8a', 1); if (f.mf >= m.startup + m.active + m.recovery) endMove(f); }
  else if (m.kind === 'bite') {
    if (f.mf < m.startup) f.vx = 0;
    else if (f.mf === m.startup) { f.vy = -m.vy; f.vx = f.facing * m.vx; }
    if (f.latchN) { f.latchT++; f.vx = 0; if (f.latchT % 12 === 0 && f.latchN < m.bites) f.hitDone = false; if (f.latchT > 12 * m.bites + 6) endMove(f); }
    else if (f.mf > m.startup + 2 && !air) { f.vx *= 0.6; if (f.landT < 0) f.landT = 0; f.landT++; if (f.landT >= m.recovery) endMove(f); }
  }
  else if (m.kind === 'frenzy') { f.vx = 0; if (f.mf > m.startup && f.mf % 6 === 0) { FX.shake = Math.max(FX.shake, 3); puff(f.x + (f.mf % 12 ? 30 : -30), f.y - 4, m.fx, 2); } if (f.mf >= m.startup + m.active + m.recovery) endMove(f); }
  else if (m.kind === 'dash') {
    if (f.mf <= m.startup) f.vx = 0;
    else if (f.mf <= m.startup + m.active) { f.vx = f.facing * m.speed; if (T % 2 === 0) puff(f.x - f.facing * 40, f.y - (m.slide ? 10 : 30), m.fx, 1); }
    else f.vx *= 0.7;
    if (f.mf >= m.startup + m.active + m.recovery) endMove(f);
  } else if (m.kind === 'rollfwd') {
    if (f.mf <= m.startup) f.vx = -f.facing * 1.5; else if (f.mf <= m.startup + m.active) { f.vx = f.facing * m.speed; if (T % 3 === 0) puff(f.x - f.facing * 40, f.y - 6, '#d8b48a', 1); } else f.vx *= 0.7;
    if (f.mf >= m.startup + m.active + m.recovery) endMove(f);
  } else if (m.kind === 'rollspin') {
    f.vx = 0; if (f.mf > m.startup && f.mf <= m.startup + m.active && f.mf % 6 === 0) puff(f.x + (f.mf % 12 ? 50 : -50), f.y - 6, '#d8b48a', 1);
    if (f.mf >= m.startup + m.active + m.recovery) endMove(f);
  } else if (m.kind === 'cannon') {
    if (f.mf <= m.startup) { f.vx = 0; f.rollDir = f.facing; }
    else if (f.mf <= m.startup + m.active) {
      if (!f.rollDir) f.rollDir = f.facing;
      f.vx = f.rollDir * m.speed; if (T % 2 === 0) puff(f.x - f.rollDir * 50, f.y - 10, m.fx, 1);
      if ((f.x <= WALL_L + 1 && f.rollDir < 0) || (f.x >= WALL_R - 1 && f.rollDir > 0)) { f.rollDir *= -1; f.facing = f.rollDir; f.hitDone = false; FX.shake = Math.max(FX.shake, 5); puff(f.x, f.y - 40, '#ffffff', 5); }
    } else f.vx *= 0.75;
    if (f.mf >= m.startup + m.active + m.recovery) { f.rollDir = 0; endMove(f); }
  } else if (m.kind === 'leap') {
    if (f.mf === m.startup) { f.vy = -m.vy; f.vx = f.facing * m.vx; }
    if (f.mf > m.startup + 2 && f.y >= GROUND && f.vy >= 0 && f.landT < 0) { f.landT = 0; f.vx = 0; FX.shake = Math.max(FX.shake, m.slam ? 10 : 5); puff(f.x, f.y - 4, m.fx, 8); }
    if (f.landT >= 0) { f.landT++; if (m.bounces && f.landT === 4 && f.bn < m.bounces - 1) { f.bn++; f.landT = -1; f.hitDone = false; f.vy = -m.vy; const o = M.f[1 - f.p]; f.facing = o.x >= f.x ? 1 : -1; f.vx = f.facing * m.vx; } else if (f.landT >= m.recovery) endMove(f); }
    else if (f.mf > m.startup && T % 2 === 0) puff(f.x, f.y - 60, m.fx, 1);
  } else if (m.kind === 'proj') {
    f.vx = 0; if (f.mf === m.startup) spawnProj(f, m);
    if (f.mf >= m.startup + m.recovery) endMove(f);
  }
}
function hitboxOf(f) {
  if (f.state !== 'attack' || f.hitDone) return null;
  const m = f.move, d = f.facing; let x0, x1, y0, y1;
  if (m.kind === 'normal') { if (m.proj || f.mf <= m.startup || f.mf > m.startup + m.active) return null; if (m.counter && f.mf <= m.startup + m.active - 4) return null; const near = m.back ? -m.back : (m.near ?? 20), far = m.far ?? (20 + m.reach); x0 = f.x + d * near; x1 = f.x + d * far; y0 = f.y + m.y0; y1 = f.y + m.y1; }
  else if (m.kind === 'beam') { if (f.mf <= m.startup || f.mf > m.startup + m.active) return null; x0 = f.x + d * 30; x1 = f.x + d * m.len; y0 = f.y + m.y0; y1 = f.y + m.y1; }
  else if (m.kind === 'bite') { if (f.mf <= m.startup || (f.landT >= 0 && !f.latchN)) return null; x0 = f.x + d * 10; x1 = f.x + d * 100; y0 = f.y - 205; y1 = f.y - 80; }
  else if (m.kind === 'rollfwd') { if (f.mf <= m.startup || f.mf > m.startup + m.active) return null; x0 = f.x - 80; x1 = f.x + 80; y0 = f.y - 150; y1 = f.y; }
  else if (m.kind === 'rollspin') { if (f.mf <= m.startup || f.mf > m.startup + m.active) return null; x0 = f.x - 105; x1 = f.x + 105; y0 = f.y - 140; y1 = f.y; }
  else if (m.kind === 'cannon') { if (f.mf <= m.startup || f.mf > m.startup + m.active) return null; x0 = f.x - 85; x1 = f.x + 85; y0 = f.y - 150; y1 = f.y; }
  else if (m.kind === 'dash') { if (f.mf <= m.startup || f.mf > m.startup + m.active) return null; x0 = f.x + d * 10; x1 = f.x + d * 100; y0 = f.y - 150; y1 = f.y - 15; }
  else if (m.kind === 'leap') {
    if (f.landT >= 0) { if (!m.slam || f.landT > 4) return null; x0 = f.x - 150; x1 = f.x + 150; y0 = f.y - 45; y1 = f.y; }
    else { if (f.mf <= m.startup + 2 || f.vy < -4) return null; x0 = f.x + d * 25 - 55; x1 = x0 + 110; y0 = f.y - 170; y1 = f.y + 10; }
  } else if (m.kind === 'frenzy') { if (f.mf <= m.startup || f.mf > m.startup + m.active) return null; x0 = f.x - 115; x1 = f.x + 115; y0 = f.y - 100; y1 = f.y; }
  else return null;
  return { mv: m, heal: m.heal, x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0, y1, dmg: m.dmg, kb: m.kb, stun: m.stun, hs: m.hs || 5, shake: m.shake || 5, big: m.id === 'special' };
}
function hurtOf(f) { return { x0: f.x - 38, x1: f.x + 38, y0: f.y - (f.crouch ? 112 : 178), y1: f.y }; }
const overlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

function applyHit(att, def, hb, dir) {
  if (def.state === 'ko') return;
  const mv = hb.mv || {}, dm = def.move;
  if (def.state === 'attack' && dm && dm.counter && def.mf >= dm.startup && def.mf <= dm.startup + dm.active) { // Capotazo: esquiva con la capa y contraataca
    popText(def.x, def.y - 235, dm.text || '¡OLÉ!', '#ffd400', 32); puff(def.x + def.facing * 50, def.y - 100, '#d4142b', 8); def.mf = dm.startup + dm.active; def.hitDone = true;
    if (!hb.isProj) applyHit(def, att, { mv: {}, dmg: dm.cdmg || 10, kb: 10, stun: 34, hs: 10, shake: 8, big: true }, Math.sign(att.x - def.x) || def.facing);
    return;
  }
  const guarding = !isAir(def) && (def.state === 'block' || (def.state === 'idle' && def.blocking)) && def.facing === -dir;
  const blocked = guarding && !mv.grab && !(mv.low && !def.crouch) && !(mv.overhead && def.crouch);
  let dmg = hb.dmg * Math.max(0.4, 1 - 0.2 * def.combo);
  def.combo++; dmg *= (def.armor || 1) * (def.ch.armor || 1) * (att.ch.power || 1) * (att.ch.rage && att.hp / (att.ch.hpMax || 100) < 0.35 ? 1.2 : 1);
  if (hb.heal && !blocked) { att.hp = Math.min(att.ch.hpMax || 100, att.hp + hb.heal); popText(att.x, att.y - 240, '+' + hb.heal + ' ¡ÑAM!', '#7dff7a', 20); }
  if (hb.trip && !blocked) popText(def.x, def.y - 230, '¡RESBALÓN!', '#9fdcff', 20);
  const hy = def.y - (def.crouch ? 60 : 120);
  if (blocked) {
    dmg = Math.max(1, Math.round(dmg * 0.2)); def.hp -= dmg; def.state = 'block'; def.stun = Math.round(hb.stun * 0.6); def.kx = dir * hb.kb * 0.9; def.move = null;
    M.hitstop = 3; FX.shake = Math.max(FX.shake, 2); spark(def.x - dir * 30, hy, true, hb.big);
  } else {
    dmg = Math.round(dmg); def.hp -= dmg; def.state = 'hit'; def.stun = hb.stun; def.kx = dir * hb.kb; def.move = null; def.crouch = false; def.flash = 8;
    if (hb.big) def.vy = -7;
    M.hitstop = hb.hs; FX.shake = Math.max(FX.shake, hb.shake); spark(def.x - dir * 30, hy, false, hb.big);
    if (!mv.pull && ((dir > 0 && def.x > WALL_R - 80) || (dir < 0 && def.x < WALL_L + 80))) att.kx = -dir * hb.kb * 0.7; // empuje en la esquina
    if (mv.pull) def.kx = -dir * hb.kb;
    if (mv.launch) def.vy = -mv.launch;
    if (mv.trip) def.vy = Math.min(def.vy, -5);
    if (mv.slow) def.slowT = Math.max(def.slowT || 0, mv.slow);
    if (mv.root) def.rootT = Math.max(def.rootT || 0, mv.root);
    if (mv.dizzy) { def.stun += mv.dizzy; def.dizzyT = def.stun; }
    if (mv.throwBack) { def.x = clamp(att.x - att.facing * 95, WALL_L, WALL_R); def.vy = -11; def.kx = -att.facing * hb.kb; FX.shake = 14; puff(def.x, GROUND - 10, '#e0d0b0', 10); }
    if (mv.text) popText(def.x, def.y - 255, mv.text, '#fff27a', 24);
    if (att.state === 'attack' && att.move && att.move.kind === 'bite') att.latchN = (att.latchN || 0) + 1;
  }
  if (att.state === 'attack' && att.move && att.move.kind === 'cannon') { att.rollDir = -(att.rollDir || att.facing); att.facing = att.rollDir; att.hitDone = false; att.mf = Math.min(att.mf, att.move.startup + att.move.active - 20); att.x += att.rollDir * 30; } // rebota contra el rival
  else if (att.state === 'attack' && att.move && (att.move.kind === 'rollspin')) { /* sigue girando */ }
  else if (att.state === 'attack' && att.move && att.move.kind === 'dash') att.mf = Math.max(att.mf, att.move.startup + att.move.active);
  if (def.hp <= 0) { def.hp = 0; def.state = 'ko'; def.koT = 0; def.vy = -9; def.kx = dir * 9; def.blocking = false; M.hitstop = Math.max(M.hitstop, 10); FX.shake = 14; }
}
function resolveHits() {
  if (M.phase !== 'fight') return;
  const [a, b] = M.f;
  const hits = [];
  for (const [x, y] of [[a, b], [b, a]]) { const hb = hitboxOf(x); if (hb && overlap(hb, hurtOf(y))) hits.push([x, y, hb]); }
  for (const [x, y, hb] of hits) { x.hitDone = true; applyHit(x, y, hb, Math.sign(y.x - x.x) || x.facing); }
  for (const p of M.proj) {
    const tgt = M.f[1 - p.owner]; if (p.dead) continue;
    if (tgt.state !== 'ko' && overlap({ x0: p.x - 22, x1: p.x + 22, y0: p.y - 22, y1: p.y + 22 }, hurtOf(tgt))) { p.dead = true; applyHit(M.f[p.owner], tgt, { mv: p.mv, isProj: true, dmg: p.dmg, kb: p.kb, stun: p.stun, hs: p.hs, shake: p.shake, big: p.trip, trip: p.trip }, Math.sign(p.vx)); spark(p.x, p.y, false, false); }
  }
  M.proj = M.proj.filter(p => !p.dead);
}
function spawnProj(f, m) {
  const base = { owner: f.p, kind: m.proj || 'burger', mv: m, trip: !!m.trip, x: f.x + f.facing * 60, y: f.y - (m.proj === 'sweat' ? 40 : m.proj === 'mustard' ? 140 : 115), vx: f.facing * m.speed, vy: m.arc ? -9 : 0, grav: m.arc ? 0.42 : 0, rot: 0, dmg: m.dmg, kb: m.kb, stun: m.stun, hs: m.hs, shake: m.shake, life: m.life || 150, bounce: m.bounce || 0, ret: m.ret ? f.facing : 0, toTrap: m.toTrap || 0, age: 0 };
  if (m.fan) for (const vy of m.fan) M.proj.push(Object.assign({}, base, { vy }));
  else if (m.spray) for (let i = 0; i < m.spray; i++) M.proj.push(Object.assign({}, base, { vx: f.facing * m.speed * (0.75 + Math.random() * 0.5), vy: -3 + Math.random() * 4.5, grav: 0.15, life: (m.life || 30) + (Math.random() * 8 | 0), rot: Math.random() * 6 }));
  else M.proj.push(base);
}
function stepProj() {
  for (const p of M.proj) {
    p.age = (p.age || 0) + 1; p.x += p.vx;
    if (p.ret) { p.vx -= p.ret * 0.26; const o = M.f[p.owner]; if (Math.sign(p.vx) === -p.ret && Math.abs(p.x - o.x) < 40) p.dead = true; p.y += Math.sin(p.age * 0.15) * 0.6; }
    if (p.grav || p.vy) { p.y += p.vy; p.vy += p.grav; if (p.y > GROUND - 10) { if (p.bounce > 0 && p.vy > 0) { p.bounce--; p.y = GROUND - 10; p.vy = -Math.abs(p.vy) * 0.75; puff(p.x, GROUND - 6, '#ffcc88', 2); } else p.life = 0; } }
    if (p.toTrap && p.age >= p.toTrap) { spawnTrap(M.f[p.owner], Object.assign({}, p.mv, { trap: 'sweat' }), p.x); p.dead = true; }
    p.rot += (p.kind === 'nori' ? 0.6 : p.kind === 'bacon' ? 0.45 : 0.3) * Math.sign(p.vx || 1); p.life--;
    if (p.life <= 0 || p.x < -40 || p.x > W + 40) p.dead = true;
  }
  M.proj = M.proj.filter(p => !p.dead);
}
// ---------- Trampas en el piso (glaseado pegajoso, charco de sudor) ----------
function spawnTrap(f, m, x) { M.traps.push({ owner: f.p, kind: m.trap, x: clamp(x != null ? x : f.x + f.facing * (m.trapX || 110), WALL_L, WALL_R), w: m.trapW || 70, life: m.trapLife || 300, mv: m }); }
function stepTraps() {
  for (const t of M.traps) { t.life--; const o = M.f[1 - t.owner];
    if (o.state !== 'ko' && !isAir(o) && Math.abs(o.x - t.x) < t.w + 20) {
      if (t.kind === 'frost') { o.slowT = Math.max(o.slowT || 0, 24); if (T % 10 === 0) puff(o.x, GROUND - 4, '#fff0f5', 1); }
      else if (t.kind === 'sweat' && o.state !== 'hit') { applyHit(M.f[t.owner], o, { mv: {}, isProj: true, dmg: t.mv.dmg, kb: t.mv.kb, stun: t.mv.stun, hs: 5, shake: 5, big: true, trip: true }, o.x >= t.x ? 1 : -1); t.life = 0; }
    } }
  M.traps = M.traps.filter(t => t.life > 0);
}
function drawTraps(c) { for (const t of M.traps) { c.save(); c.globalAlpha = Math.min(1, t.life / 30);
  if (t.kind === 'frost') { ell(c, t.x, GROUND + 4, t.w, 12, '#fbe3ee', '#c97a9a', 2.5); for (let i = -2; i <= 2; i++) circ(c, t.x + i * t.w * 0.35, GROUND + 2 + (i & 1) * 3, 4, ['#ff6fa0', '#7fd0ff', '#ffe066'][(i + 2) % 3]); }
  else { ell(c, t.x, GROUND + 4, t.w, 10, 'rgba(160,220,255,0.75)', 'rgba(40,120,190,0.9)', 2); ell(c, t.x - 10, GROUND + 1, t.w * 0.4, 3, 'rgba(255,255,255,0.7)'); }
  c.restore(); } }
function drawStatus(c, f) {
  if (f.slowT > 0) ell(c, f.x, GROUND + 3, 46, 9, 'rgba(251,227,238,0.85)', '#c97a9a', 2);
  if (f.rootT > 0) { ell(c, f.x, GROUND + 2, 52, 10, 'rgba(255,179,0,0.9)', '#a86a00', 2.5); for (const s of [-1, 1]) ell(c, f.x + s * 24, GROUND - 8, 11, 14, 'rgba(255,179,0,0.9)', '#a86a00', 2); }
  if (f.dizzyT > 0 && f.state === 'hit') { const top = f.y - 215 * (f.ch.size || 1); for (let i = 0; i < 3; i++) { const a = T * 0.15 + i * TAU / 3; star(c, f.x + Math.cos(a) * 30, top + Math.sin(a) * 8, 9, 4, 5, '#ffe14a', '#a86a00'); } }
}
function drawBeams(c) { for (const f of M.f) { const m = f.move; if (f.state !== 'attack' || !m || m.kind !== 'beam') continue; const s = f.ch.size || 1, ey = f.y - 176 * s, ex = f.x + f.facing * 30 * s;
  if (f.mf <= m.startup) { const k = f.mf / m.startup; c.save(); c.shadowColor = '#ff2020'; c.shadowBlur = 20; circ(c, ex, ey, 4 + k * 12, 'rgba(255,60,60,' + (0.4 + k * 0.5) + ')'); c.restore(); continue; }
  if (f.mf > m.startup + m.active) continue; const x1 = clamp(f.x + f.facing * m.len, 0, W), w = 10 + Math.sin(T * 0.9) * 3;
  c.save(); c.shadowColor = '#ff2020'; c.shadowBlur = 24; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,40,40,0.85)'; c.lineWidth = w * 2.2; c.beginPath(); c.moveTo(ex, ey); c.lineTo(x1, ey); c.stroke(); c.strokeStyle = '#fff4f4'; c.lineWidth = w * 0.7; c.stroke(); c.restore(); } }
function pushApart(a, b) {
  if (Math.abs(a.y - b.y) >= 110) return;
  const dx = b.x - a.x, min = 84; if (Math.abs(dx) >= min) return;
  const s = dx === 0 ? (a.facing || 1) : Math.sign(dx), push = min - Math.abs(dx);
  a.x -= s * push / 2; b.x += s * push / 2;
  const ca = clamp(a.x, WALL_L, WALL_R), cb = clamp(b.x, WALL_L, WALL_R);
  if (ca !== a.x) { b.x += (a.x - ca) * -1; } if (cb !== b.x) { a.x += (b.x - cb) * -1; }
  a.x = clamp(a.x, WALL_L, WALL_R); b.x = clamp(b.x, WALL_L, WALL_R);
}

// ---------- Efectos ----------
const HIT_WORDS = ['¡PIÑA!', '¡PAF!', '¡ZAS!', '¡TOMA!', '¡PLAF!'];
function spark(x, y, blocked, big) {
  FX.parts.push({ k: 'star', x, y, life: 14, max: 14, s: big ? 54 : 36, col: blocked ? '#9fd8ff' : '#fff27a' });
  for (let i = 0; i < (big ? 14 : 8); i++) { const a = Math.random() * TAU, v = 3 + Math.random() * 6; FX.parts.push({ k: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 20, max: 20, s: 3 + Math.random() * 3, col: blocked ? '#bfe6ff' : (Math.random() < 0.5 ? '#ffd23f' : '#ff7a1a') }); }
  if (blocked) FX.parts.push({ k: 'ring', x, y, life: 14, max: 14, s: 40, col: '#bfe6ff' });
  else popText(x, y - 40, HIT_WORDS[Math.random() * HIT_WORDS.length | 0], '#ffe14a', big ? 34 : 24);
}
function popText(x, y, s, col, size) { FX.parts.push({ k: 'text', x, y, vy: -0.8, life: 50, max: 50, s: size || 22, txt: s, col: col || '#fff' }); }
function puff(x, y, col, n) { for (let i = 0; i < n; i++) FX.parts.push({ k: 'puff', x: x + (Math.random() - 0.5) * 20, y: y + (Math.random() - 0.5) * 20, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 1.5, life: 24, max: 24, s: 8 + Math.random() * 10, col }); }
function updateFx() {
  for (const p of FX.parts) { p.life--; if (p.vx) p.x += p.vx; if (p.vy) p.y += p.vy; if (p.k === 'dot' || p.k === 'shard') { p.vy += 0.35; if (p.k === 'shard' && p.y > GROUND - 2 && p.vy > 0) { p.y = GROUND - 2; p.vy *= -0.35; p.vx *= 0.7; } } }
  FX.parts = FX.parts.filter(p => p.life > 0); FX.shake *= 0.84; if (FX.shake < 0.3) FX.shake = 0;
}
function drawFx(c) {
  for (const p of FX.parts) {
    const a = p.life / p.max; c.save(); c.globalAlpha = Math.min(1, a * 1.5);
    if (p.k === 'star') { star(c, p.x, p.y, p.s * (1.2 - a * 0.4), p.s * 0.4 * (1.2 - a * 0.4), 8, p.col, '#fff', a * 3); }
    else if (p.k === 'dot') circ(c, p.x, p.y, p.s * a, p.col);
    else if (p.k === 'ring') { c.beginPath(); c.arc(p.x, p.y, p.s * (1.3 - a), 0, TAU); c.lineWidth = 5 * a; c.strokeStyle = p.col; c.stroke(); }
    else if (p.k === 'puff') circ(c, p.x, p.y, p.s * (1.4 - a * 0.4), p.col);
    else if (p.k === 'shard') { c.save(); c.translate(p.x, p.y); c.rotate((p.rot || 0) + p.life * 0.2); c.globalAlpha = Math.min(1, a * 2); c.fillStyle = 'rgba(210,240,255,0.9)'; c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -p.s); c.lineTo(p.s * 0.8, p.s * 0.6); c.lineTo(-p.s * 0.7, p.s * 0.4); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    else if (p.k === 'text') text(c, p.txt, p.x, p.y, p.s * (1 + (1 - a) * 0.2), p.col, 'center', '#2a0a2a', 5);
    c.restore();
  }
}

// ---------- Partida / rondas ----------
function startMatch() {
  const [c0, c1] = sel.cur;
  M = { f: [makeFighter(0, ROSTER[c0], 300, 1, false), makeFighter(1, ROSTER[c1], 660, -1, c0 === c1)], round: 1, phase: 'intro', pt: 0, timer: ROUND_TIME, tc: 0, proj: [], traps: [], hitstop: 0, roundWinner: null, reason: '', winner: null };
  FX.parts = []; scene = 'fight'; startRound(true);
}
function startRound(first) {
  const [a, b] = M.f;
  for (const [f, x, d] of [[a, 300, 1], [b, 660, -1]]) { Object.assign(f, { x, y: GROUND, vx: 0, vy: 0, kx: 0, facing: d, hp: f.ch.hpMax || 100, shown: f.ch.hpMax || 100, state: 'idle', move: null, mf: 0, stun: 0, cool: 0, crouch: false, blocking: false, flash: 0, koT: 0, combo: 0, hitDone: false, landT: -1, slowT: 0, rootT: 0, dizzyT: 0 }); }
  M.phase = 'intro'; M.pt = 0; M.timer = ROUND_TIME; M.tc = 0; M.proj = []; M.traps = []; M.hitstop = 0; M.roundWinner = null; FX.parts = [];
}
function endRound(reason) {
  const [a, b] = M.f; M.phase = 'ko'; M.pt = 0; M.reason = reason;
  let w = null;
  if (reason === 'ko') { if (a.hp > 0) w = a; else if (b.hp > 0) w = b; } else { const pa = a.hp / (a.ch.hpMax || 100), pb = b.hp / (b.ch.hpMax || 100); if (pa > pb) w = a; else if (pb > pa) w = b; }
  M.roundWinner = w; if (w) w.wins++;
}
function tickMatch() {
  const [a, b] = M.f;
  if (M.hitstop > 0) { M.hitstop--; updateFx(); return; }
  const slow = M.phase === 'ko' && M.pt < 70 && (M.pt & 1);
  M.pt++;
  if (!slow) {
    const canAct = M.phase === 'fight';
    stepFighter(a, b, canAct); stepFighter(b, a, canAct); pushApart(a, b); resolveHits(); stepProj(); stepTraps();
  }
  updateFx();
  for (const f of M.f) f.shown += (f.hp - f.shown) * 0.08;
  if (M.phase === 'intro') { if (M.pt >= 150) { M.phase = 'fight'; M.pt = 0; } }
  else if (M.phase === 'fight') {
    if (a.hp <= 0 || b.hp <= 0) endRound('ko');
    else if (++M.tc >= 60) { M.tc = 0; if (--M.timer <= 0) endRound('time'); }
  } else if (M.phase === 'ko') {
    if (M.pt === 60 && M.roundWinner && M.roundWinner.state !== 'ko') M.roundWinner.state = 'win';
    if (M.pt >= 200) {
      if (M.roundWinner && M.roundWinner.wins >= ROUNDS_TO_WIN) { M.winner = M.roundWinner; scene = 'match'; M.winner.state = 'drink'; M.winner.anim = 0; M.pt = 0; M.conf = []; }
      else { M.round++; startRound(false); }
    }
  }
}
// ===================== 05b · CONTROLES TÁCTILES + MANDO (GAMEPAD) =====================
// virt[p] = botones virtuales (táctil), pad[p] = estado del mando. isDown() los combina con el teclado.
const ACTIONS = ['left', 'right', 'up', 'down', 'punch', 'kick', 'special'];
const TOUCH = { on: false, ptrs: new Map() };
const padPrev = [{}, {}];
const BTN_DEF = [{ a: 'punch', label: 'F', name: 'BOFETADA', col: '#ff9a2a', dx: -1.25, dy: 0.9 }, { a: 'kick', label: 'G', name: 'PISOTÓN', col: '#5ad05a', dx: 1.25, dy: 0.9 }, { a: 'special', label: 'H', name: 'ESPECIAL', col: '#ff4fa0', dx: 0, dy: -1.25 }];
function touchGeo() {
  const w = cv.width, h = cv.height;
  const br = clamp(Math.min(h * 0.075, w / 21), 16, 56), R = br * 1.9, m = br * 0.6;
  const geo = [];
  for (let p = 0; p < 2; p++) {
    const sgn = p ? -1 : 1, x0 = p ? w : 0, cy = h - m - 2.3 * br, cx = x0 + sgn * (m * 2 + 2 * R + 2.4 * br);
    geo.push({ stick: { x: x0 + sgn * (m + R), y: h - m - R, R }, btns: BTN_DEF.map(b => ({ a: b.a, label: b.label, col: b.col, x: cx + b.dx * br * 1.15, y: cy + b.dy * br, r: br * 0.95 })) });
  }
  if (mode === 'arcade') geo[0].btns = geo[1].btns.map(b => Object.assign({}, b));   // 1 jugador: joystick a la izquierda, botones a la derecha
  geo.br = br; const bw = Math.max(84, br * 3.4), bh = Math.max(28, br * 0.95); geo.back = { x: (cv.width - bw) / 2, y: cv.height - bh - br * 0.5, w: bw, h: bh };
  return geo;
}
const toGame = (px, py) => [(px - view.x) / view.k, (py - view.y) / view.k];
function setVirt(p, a, v) { if (v && !virt[p][a]) edge[p][a] = true; virt[p][a] = v; }
function stickUpdate(p, st, px, py) {
  const g = touchGeo()[p].stick, dx = px - g.x, dy = py - g.y, R = g.R;
  setVirt(p, 'left', dx < -R * 0.32); setVirt(p, 'right', dx > R * 0.32); setVirt(p, 'up', dy < -R * 0.45); setVirt(p, 'down', dy > R * 0.45);
  st.kx = clamp(dx, -R, R); st.ky = clamp(dy, -R, R);
}
function releasePtr(id) {
  const st = TOUCH.ptrs.get(id); if (!st) return; TOUCH.ptrs.delete(id);
  if (st.kind === 'stick') { for (const a of ['left', 'right', 'up', 'down']) setVirt(st.p, a, false); }
  else if (st.kind === 'btn') setVirt(st.p, st.a, false);
}
function menuBack() { if (scene === 'controls' || scene === 'ladder' || scene === 'continue') { scene = 'title'; TITLE.menu = false; return; } if (scene === 'chars') { scene = 'title'; } else if (scene === 'stages' || scene === 'fight' || scene === 'match') { scene = 'chars'; sel.done = [false, false]; } }
function tapMenu(px, py) {
  const [gx, gy] = toGame(px, py);
  if (scene === 'title') titleTap(gx, gy);
  else if (scene === 'controls') scene = 'title';
  else if (scene === 'ladder') { if (ARC.t > 20) startArcadeFight(); }
  else if (scene === 'continue') contTap();
  else if (scene === 'chars') {
    const cw = CW, chh = CHH, gx0 = W / 2 - cw * COLS / 2, gy0 = 92;
    ROSTER.forEach((ch, i) => { const x = gx0 + (i % COLS) * cw, y = gy0 + (i / COLS | 0) * (chh + 8); if (gx >= x && gx < x + cw && gy >= y && gy < y + chh) {
      const p = !sel.done[0] ? 0 : (!sel.done[1] && mode !== 'arcade' ? 1 : -1); if (p < 0) return;
      if (sel.cur[p] === i) sel.done[p] = true; else sel.cur[p] = i; } });
    for (let p = 0; p < 2; p++) { const cx = p ? W - 125 : 125; if (sel.done[p] && gx > cx - 112 && gx < cx + 112 && gy > 92 && gy < 420) sel.done[p] = false; }
  } else if (scene === 'stages') {
    STAGES.forEach((s, i) => { const x = 40 + i * 305; if (gx >= x && gx < x + 290 && gy >= 110 && gy < 310) { if (stageIdx === i) startMatch(); else stageIdx = i; } });
  } else if (scene === 'match' && M.pt > 200) matchNext();
}
function inCircle(px, py, x, y, r) { return (px - x) * (px - x) + (py - y) * (py - y) <= r * r; }
cv.style.touchAction = 'none';
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') return;
  TOUCH.on = true; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const dpr = cv.width / cv.clientWidth, px = e.clientX * dpr, py = e.clientY * dpr, geo = touchGeo();
  if (scene !== 'title' && px >= geo.back.x && px <= geo.back.x + geo.back.w && py >= geo.back.y && py <= geo.back.y + geo.back.h) { menuBack(); return; }
  if (scene !== 'fight') { tapMenu(px, py); return; }
  for (let p = 0; p < (mode === 'arcade' ? 1 : 2); p++) {
    for (const b of geo[p].btns) if (inCircle(px, py, b.x, b.y, b.r * 1.25)) { setVirt(p, b.a, true); TOUCH.ptrs.set(e.pointerId, { kind: 'btn', p, a: b.a }); return; }
    const s = geo[p].stick; if (inCircle(px, py, s.x, s.y, s.R * 1.6)) { const st = { kind: 'stick', p, kx: 0, ky: 0 }; TOUCH.ptrs.set(e.pointerId, st); stickUpdate(p, st, px, py); return; }
  }
}, { passive: false });
cv.addEventListener('pointermove', e => { const st = TOUCH.ptrs.get(e.pointerId); if (st && st.kind === 'stick') { const dpr = cv.width / cv.clientWidth; stickUpdate(st.p, st, e.clientX * dpr, e.clientY * dpr); e.preventDefault(); } }, { passive: false });
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(ev, e => releasePtr(e.pointerId));
cv.addEventListener('contextmenu', e => e.preventDefault());

function drawTouchUI() {
  if (!TOUCH.on) return;
  const geo = touchGeo(), c = ctx, br = geo.br;
  c.setTransform(1, 0, 0, 1, 0, 0);
  const disc = (x, y, r, fill, alpha, edge) => { c.globalAlpha = alpha; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); c.lineWidth = Math.max(3, r * 0.1); c.strokeStyle = edge || '#1a1020'; c.stroke(); c.globalAlpha = 1; };
  if (scene !== 'title') { const b = geo.back; c.globalAlpha = 0.85; c.fillStyle = '#000'; c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, b.h / 2); c.fill(); c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; text(c, '◄ MENÚ', b.x + b.w / 2, b.y + b.h / 2, br * 0.75, '#fff', 'center'); }
  if (scene !== 'fight') return;
  for (let p = 0; p < (mode === 'arcade' ? 1 : 2); p++) {
    const g = geo[p], st = g.stick, col = p ? '#4da6ff' : '#ff4d4d';
    disc(st.x, st.y, st.R, '#000', 0.45, '#fff');
    disc(st.x, st.y, st.R * 0.62, col, 0.18, col);
    let kx = 0, ky = 0; for (const [id, q] of TOUCH.ptrs) if (q.kind === 'stick' && q.p === p) { kx = q.kx; ky = q.ky; }
    disc(st.x + kx * 0.7, st.y + ky * 0.7, st.R * 0.42, col, 0.85);
    text(c, p ? 'J2' : 'J1', st.x, st.y - st.R * 1.2, br * 0.8, col, 'center', '#000');
    for (const b of g.btns) {
      const on = virt[p][b.a];
      disc(b.x, b.y, b.r, b.col, on ? 0.95 : 0.7);
      c.globalAlpha = on ? 0.5 : 0.28; c.beginPath(); c.arc(b.x - b.r * 0.2, b.y - b.r * 0.25, b.r * 0.55, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = '#fff'; c.lineWidth = Math.max(3, b.r * 0.12); c.stroke(); c.globalAlpha = 1;
      const nm = b.a === 'punch' ? 'BOF' : b.a === 'kick' ? 'PIS' : 'ESP';
      text(c, nm, b.x, b.y, br * 0.62, '#fff', 'center', '#000');
    }
  }
  if (cv.height > cv.width) text(c, 'GIRA EL DISPOSITIVO', cv.width / 2, cv.height * 0.06, br * 0.9, '#ffd23f', 'center', '#000');
}

// ---------- Mando (Gamepad API): hasta 2 mandos ----------
function pollPads() {
  const gps = navigator.getGamepads ? navigator.getGamepads() : [], list = [];
  for (const g of gps) if (g && g.connected) list.push(g);
  for (let p = 0; p < 2; p++) {
    const g = list[p], st = {}, prev = padPrev[p];
    if (g) {
      const B = i => !!(g.buttons[i] && g.buttons[i].pressed), ax = g.axes[0] || 0, ay = g.axes[1] || 0;
      st.left = ax < -0.45 || B(14); st.right = ax > 0.45 || B(15); st.up = ay < -0.6 || B(12); st.down = ay > 0.6 || B(13);
      st.punch = B(2) || B(4); st.kick = B(0) || B(5); st.special = B(1) || B(3) || B(6) || B(7);
      st.start = B(9); st.back = B(8);
      if (st.start && !prev.start) edgeCodes.add('Enter');
      if (st.back && !prev.back) edgeCodes.add('Escape');
    }
    for (const a of ACTIONS) if (st[a] && !prev[a]) edge[p][a] = true;
    pad[p] = st; padPrev[p] = st;
  }
}
// ===================== 05c · MODOS (NORMAL vs CPU / MULTIJUGADOR) Y PANTALLA PRINCIPAL =====================
const TITLE = { menu: false, i: 0 };
let mode = 'arcade', ARC = null, CONT = null;
const ARC_STAGES = [0, 0, 1, 1, 2];   // Fiambrera → Ultramercado → Templo (jefe final)
const TITLE_L = { mode: { y: 296, h: 62 }, play: { y: 372, h: 56 }, ctl: { y: 440, h: 36 } };   // posiciones de los botones de la pantalla principal
const titlePines = Array.from({ length: 12 }, (_, i) => ({ x: i < 6 ? 28 + (i % 3) * 36 : W - 28 - (i % 3) * 36, y: Math.random() * H, v: 0.5 + Math.random() * 1.1, s: 0.34 + Math.random() * 0.2, ph: Math.random() * 6 }));
function triArrow(c, x, y, dir, col) { c.beginPath(); c.moveTo(x + dir * 12, y); c.lineTo(x - dir * 8, y - 14); c.lineTo(x - dir * 8, y + 14); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = '#2a0a3a'; c.stroke(); }
function drawTitle(c) {
  stageBackdrop(c, STAGES[2], 0.38);
  for (const p of titlePines) { p.y += p.v; if (p.y > H + 50) p.y = -50; c.save(); c.translate(p.x + Math.sin(T * 0.03 + p.ph) * 8, p.y); c.rotate(Math.sin(T * 0.025 + p.ph) * 0.3); pineapple(c, 0, 0, p.s, p.ph > 3); c.restore(); }
  const bob = Math.sin(T * 0.06) * 5;
  const gl = c.createRadialGradient(W / 2, 215, 10, W / 2, 215, 150); gl.addColorStop(0, 'rgba(255,214,90,0.55)'); gl.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = gl; c.fillRect(W / 2 - 160, 100, 320, 240);
  carton(c, W / 2 - 22, 170 + bob, 44, 70, true, T);
  const pair = (T / 440 | 0) % ROSTER.length, L = ROSTER[pair], R = ROSTER[(pair + 3) % ROSTER.length];
  previewFighter(c, L, 160, 452, 0.84, 1, false, T);
  previewFighter(c, R, W - 160, 452, 0.84, -1, false, T + 40);
  bigTitle(c, 66, 76);
  text(c, 'La batalla por el último jugo', W / 2, 124, 28, '#fff', 'center', '#3a1260', 6);
  const arc = mode === 'arcade', foc = TITLE.i;
  const M0 = TITLE_L.mode, mx = W / 2 - 215;
  rrect(c, mx, M0.y, 430, M0.h, 14, 'rgba(10,4,30,0.88)', foc === 0 ? '#ffd23f' : '#9a8acb', foc === 0 ? 4 : 3);
  text(c, arc ? 'MODO: NORMAL' : 'MODO: MULTIJUGADOR', W / 2, M0.y + 22, 28, '#ffd23f', 'center', '#14061f', 5);
  text(c, arc ? '1 jugador contra la CPU · 5 combates' : '2 jugadores · escenario a elegir', W / 2, M0.y + 47, 16, '#e8e0ff', 'center');
  const ab = ((T >> 3) & 1) * 3; triArrow(c, mx + 28 - ab, M0.y + M0.h / 2, -1, '#ffd23f'); triArrow(c, mx + 430 - 28 + ab, M0.y + M0.h / 2, 1, '#ffd23f');
  const P0 = TITLE_L.play, pulse = 1 + Math.sin(T * 0.12) * 0.025;
  c.save(); c.translate(W / 2, P0.y + P0.h / 2); c.scale(pulse, pulse);
  const g = c.createLinearGradient(0, -P0.h / 2, 0, P0.h / 2); g.addColorStop(0, '#ffe46a'); g.addColorStop(1, '#ff9f1c');
  rrect(c, -130, -P0.h / 2, 260, P0.h, 16, g, foc === 0 ? '#fff' : '#3a1260', 4);
  text(c, '¡JUGAR!', 0, 2, 38, '#3a1260', 'center'); c.restore();
  const C0 = TITLE_L.ctl;
  rrect(c, W / 2 - 100, C0.y, 200, C0.h, 10, 'rgba(10,4,30,0.8)', foc === 1 ? '#ffd23f' : '#9a8acb', 3);
  text(c, 'CONTROLES', W / 2, C0.y + C0.h / 2 + 1, 18, foc === 1 ? '#ffd23f' : '#fff', 'center');
  text(c, '◄ ► cambiar modo · ENTER / F / START: jugar · 3: versión 3D', W / 2, 500, 15, '#e8e0ff', 'center', '#3a1260', 4);
  { const s = 'Creado por Hilario Cornejo y Bosco Jack'; const fs = 24; c.font = '900 ' + fs + 'px "Arial Black", Arial, sans-serif'; const w = c.measureText(s).width; const bw = w + 34, bh = 40; rrect(c, W / 2 - bw / 2, 146, bw, bh, 10, 'rgba(0,0,0,0.66)', '#ffd23f', 2.5); text(c, s, W / 2, 146 + bh / 2 + 1, fs, '#fff', 'center', '#3a1260', 4); }
  rrect(c, W - 196, 508, 184, 28, 9, 'rgba(10,4,30,0.88)', '#7dd3ff', 3); text(c, 'VERSIÓN 3D ›', W - 104, 523, 16, '#7dd3ff', 'center');
}
function startMode() { scene = 'chars'; sel.done = [false, false]; sel.timer = 0; }
function titleTap(gx, gy) {
  const M0 = TITLE_L.mode, P0 = TITLE_L.play, C0 = TITLE_L.ctl;
  if (gx > W - 200 && gy > 504) { location.href = 'https://laszloprime.github.io/sumos-de-pinas/3d/'; return; }
  if (gy > M0.y - 4 && gy < M0.y + M0.h + 4 && Math.abs(gx - W / 2) < 225) { mode = mode === 'arcade' ? 'versus' : 'arcade'; TITLE.i = 0; }
  else if (gy > P0.y - 4 && gy < P0.y + P0.h + 4 && Math.abs(gx - W / 2) < 140) startMode();
  else if (gy > C0.y - 4 && gy < C0.y + C0.h + 4 && Math.abs(gx - W / 2) < 110) scene = 'controls';
}
function drawControls(c) {
  stageBackdrop(c, STAGES[0], 0.7);
  text(c, 'CONTROLES', W / 2, 50, 44, '#ffd23f', 'center', '#3a1260');
  rrect(c, 60, 96, 840, 360, 14, 'rgba(10,4,30,0.88)', '#ffd23f', 3);
  const cx = [0, 230, 330, 465, 610, 715, 820];
  const rows = [['', 'Mover', 'Saltar', 'Agachar/Bloq.', 'Bofetada', 'Pisotón', 'Especial'], ['J1', 'A / D', 'W', 'S', 'F', 'G', 'H'], ['J2', '← / →', '↑', '↓', 'K', 'L', 'Ñ  o  J']];
  rows.forEach((r, i) => r.forEach((s, j) => text(c, s, j === 0 ? 90 : cx[j], 128 + i * 30, 17, i === 0 ? '#cfc2ff' : (i === 1 ? '#ff8a80' : '#82b1ff'), j === 0 ? 'left' : 'center')));
  const ln = ['Bloquea con ↓/S o la tecla hacia atrás (recibes 20% del daño).', 'Cada sumo tiene su propia BOF, PIS y ESP (se ven al elegirlo) · algunos: ↓ + ESP.', 'Táctil: joystick + botones BOF / PIS / ESP en pantalla.', 'Mando: stick o cruceta · X bofetada · A pisotón · B/Y especial · START.', 'MODO NORMAL: tú contra 5 rivales de la CPU hasta el Templo.', 'MULTIJUGADOR: 2 jugadores en el mismo equipo, escenario libre.'];
  ln.forEach((s, i) => text(c, s, W / 2, 238 + i * 34, 17, i < 2 ? '#fff' : i < 4 ? '#9be37a' : '#ffe98a', 'center'));
  if ((T >> 5) & 1) text(c, 'Pulsa START o Esc para volver', W / 2, 500, 22, '#fff', 'center', '#3a1260');
}
// ---------- Modo normal (arcade) ----------
function startArcade() {
  const me = sel.cur[0], opp = ROSTER.map((_, i) => i).filter(i => i !== me);
  for (let i = opp.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [opp[i], opp[j]] = [opp[j], opp[i]]; }
  const pz = ROSTER.findIndex(r => r.strongest); if (me !== pz) { opp.splice(opp.indexOf(pz), 1); opp.length = 4; opp.push(pz); } else opp.length = 5;
  ARC = { me, opp, n: 0, cont: 0, t: 0 }; scene = 'ladder';
}
function startArcadeFight() {
  sel.cur[0] = ARC.me; sel.cur[1] = ARC.opp[ARC.n]; stageIdx = ARC_STAGES[ARC.n]; startMatch();
  const cpu = M.f[1]; cpu.cpu = ARC.n === 4 ? 5 : ARC.n; cpu.armor = ARC.n === 4 ? 0.75 : 1; cpu.ai = null;
}
function matchNext() {
  if (mode !== 'arcade') { startMatch(); return; }
  if (ARC.n >= 4) { scene = 'title'; TITLE.menu = false; return; }
  ARC.n++; ARC.t = 0; scene = 'ladder';
}
function drawArcadeInfo(c) {
  const cx = W - 125; rrect(c, cx - 112, 92, 224, 328, 14, 'rgba(10,4,30,0.88)', '#ffd23f', 3);
  text(c, 'MODO NORMAL', cx, 114, 17, '#ffd23f', 'center');
  ['Tú contra la CPU', '5 rivales seguidos', '', 'La Fiambrera', 'El Ultramercado', 'El Templo Final', 'del Jugo', '', '¡Jefe final en', 'el Templo!'].forEach((s, i) => text(c, s, cx, 148 + i * 26, 17, i < 2 ? '#fff' : i < 7 ? '#9be37a' : '#ff8a80', 'center'));
}
function drawLadder(c) {
  const n = ARC.n, me = ROSTER[ARC.me], opp = ROSTER[ARC.opp[n]], st = STAGES[ARC_STAGES[n]];
  stageBackdrop(c, st, 0.55);
  text(c, 'MODO NORMAL', W / 2, 36, 28, '#ffd23f', 'center', OL);
  text(c, n === 4 ? '¡JEFE FINAL!' : 'RIVAL ' + (n + 1) + ' DE 5', W / 2, 80, n === 4 ? 44 : 30, n === 4 ? '#ff4a3a' : '#fff', 'center', OL);
  previewFighter(c, me, 230, 398, 1.25, 1, false, T);
  previewFighter(c, opp, W - 230, 398, 1.25, -1, false, T + 30);
  text(c, 'VS', W / 2, 262, 80, '#ff5a3a', 'center', OL);
  fitText(c, me.short, 230, 428, 300, 22, '#ff8a80', 'center', OL);
  fitText(c, opp.short, W - 230, 428, 300, 22, '#82b1ff', 'center', OL);
  fitText(c, st.name || '', W / 2, 330, 300, 20, '#ffe98a', 'center', OL);
  for (let i = 0; i < 5; i++) {
    const x = W / 2 - 180 + i * 90; rrect(c, x - 36, 452, 72, 72, 10, i === n ? '#3a1260' : 'rgba(10,4,30,0.88)', i === n ? '#ffd23f' : i < n ? '#666' : '#9a8acb', 3);
    previewFighter(c, ROSTER[ARC.opp[i]], x, 516, 0.3, -1, false, 0);
    if (i < n) text(c, 'X', x, 488, 48, '#ff3b3b', 'center', OL);
  }
  if ((T >> 5) & 1) text(c, 'ENTER / F / toca para pelear', W / 2, 380, 22, '#fff', 'center', OL);
  if (ARC.cont) text(c, 'Continúas: ' + ARC.cont, 20, 520, 17, '#cfc2ff', 'left', OL);
}
function drawContinue(c) {
  c.fillStyle = '#0a0418'; c.fillRect(0, 0, W, H);
  const me = ROSTER[ARC.me];
  if (CONT.t > 0) {
    text(c, '¿CONTINUAR?', W / 2, 90, 56, '#ffd23f', 'center', OL);
    text(c, String(Math.ceil(CONT.t / 60)), W / 2, 210, 120, '#fff', 'center', OL);
    previewFighter(c, me, W / 2, 420, 1.1, 1, false, T, 'ko');
    if ((T >> 4) & 1) text(c, 'Pulsa START para volver a pelear', W / 2, 470, 22, '#fff', 'center', OL);
    fitText(c, 'Rival: ' + ROSTER[ARC.opp[ARC.n]].name, W / 2, 510, 800, 17, '#82b1ff', 'center', OL);
  } else {
    text(c, 'FIN DEL JUEGO', W / 2, 230, 64, '#ff4a3a', 'center', OL);
    text(c, 'El último jugo se queda sin dueño...', W / 2, 310, 24, '#fff', 'center', OL);
  }
}
function contTap() { if (CONT.t > 0 && CONT.t < 590) { ARC.cont++; startArcadeFight(); } else if (CONT.t <= -30) { scene = 'title'; TITLE.menu = false; } }
function tickModes() {
  if (scene === 'title' && edgeCodes.has('Digit3')) { location.href = 'https://laszloprime.github.io/sumos-de-pinas/3d/'; return true; }
  if (scene === 'title') {
    const go = confirmKey() || edge[0].punch || edge[1].punch || edgeCodes.has('Space');
    if (edge[0].left || edge[1].left || edge[0].right || edge[1].right) mode = mode === 'arcade' ? 'versus' : 'arcade';
    if (edge[0].up || edge[1].up) TITLE.i = 0; if (edge[0].down || edge[1].down) TITLE.i = 1;
    if (go) { if (TITLE.i === 1) scene = 'controls'; else startMode(); }
    return true;
  }
  if (scene === 'controls') { if (confirmKey() || edgeCodes.has('Escape') || edge[0].punch || edge[1].punch || edge[0].kick || edge[1].kick) scene = 'title'; return true; }
  if (scene === 'ladder') { ARC.t++; if ((ARC.t > 30 && (confirmKey() || edge[0].punch)) || ARC.t > 330) startArcadeFight(); else if (edgeCodes.has('Escape')) { scene = 'title'; TITLE.menu = false; } return true; }
  if (scene === 'continue') {
    CONT.t--;
    if (CONT.t > 0) { if (CONT.t < 590 && (confirmKey() || edge[0].punch)) { ARC.cont++; startArcadeFight(); } else if (edgeCodes.has('Escape')) CONT.t = 0; }
    else if (CONT.t < -200 || (CONT.t < -30 && confirmKey())) { scene = 'title'; TITLE.menu = false; }
    return true;
  }
  return false;
}
// ---------- IA de la CPU (se vuelve más lista en cada rival) ----------
function cpuThink(f, o) {
  const A = f.ai || (f.ai = { hold: {}, t: 20, blockT: 0 }), L = f.cpu, E = {};
  const dx = o.x - f.x, dist = Math.abs(dx), toward = dx > 0 ? 'right' : 'left', away = dx > 0 ? 'left' : 'right';
  const threat = (o.state === 'attack' && dist < 250) || M.proj.some(p => p.owner !== f.p && Math.abs(p.x - f.x) < 220 && Math.sign(p.vx) === Math.sign(f.x - p.x));
  if (A.blockT > 0) { A.blockT--; return [A.hold, E]; }
  if (threat && !A.saw && Math.random() < 0.12 + L * 0.14) { A.saw = true; const low = o.move && o.move.id === 'kick'; A.hold = low ? { down: true } : { [away]: true }; A.blockT = 12 + L * 2; return [A.hold, E]; }
  if (!threat) A.saw = false;
  if (--A.t > 0) return [A.hold, E];
  A.hold = {}; A.t = Math.max(5, 30 - L * 5) + (Math.random() * 10 | 0);
  const r = Math.random(), sp = f.ch.special.kind;
  if (f.cool <= 0 && r < 0.1 + L * 0.05 && (sp === 'proj' ? dist > 230 : sp === 'beam' ? dist > 160 : dist < (sp === 'leap' ? 400 : sp === 'bite' ? 260 : 470))) { E.special = true; return [A.hold, E]; }
  if (dist > 132) { A.hold[toward] = true; if (Math.random() < 0.05 + L * 0.01) A.hold.up = true; A.t = 8 + (Math.random() * 14 | 0); }
  else if (r < 0.42 + L * 0.03) E.punch = true;
  else if (r < 0.68 + L * 0.03) E.kick = true;
  else if (r < 0.8) { A.hold[away] = true; A.t = 10; }
  else if (r < 0.88) A.hold.down = true;
  return [A.hold, E];
}
// ===================== 06 · PANTALLAS, HUD Y BUCLE PRINCIPAL =====================
const COLS = 5, CW = 96, CHH = 104;
const OL = '#1a0a2a';   // contorno de textos
function stageBackdrop(c, s, dim) { drawStage(c, s, T); if (dim) { c.fillStyle = 'rgba(8,2,20,' + dim + ')'; c.fillRect(0, 0, W, H); } }
function previewFighter(c, ch, x, y, s, facing, tint, anim, state) {
  const f = { ch, x: 0, y: GROUND, vx: 0, vy: 0, facing, state: state || 'idle', move: null, anim: anim || T, tint, flash: 0, mf: 0, crouch: false, blocking: false, koT: 40, stun: 0 };
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, -GROUND); drawFighter(c, f); c.restore();
}
function bigTitle(c, y, size) {
  const wob = Math.sin(T * 0.05) * 3;
  text(c, 'SUMOS DE PIÑAS', W / 2, y + wob, size, '#ffd23f', 'center', '#3a1260', size * 0.2);
}
function drawChars(c) {
  stageBackdrop(c, STAGES[1], 0.7);
  text(c, 'ELIGE TU LUCHADOR', W / 2, 40, 36, '#ffd23f', 'center', '#3a1260', 8);
  const cw = CW, chh = CHH, gx = W / 2 - cw * COLS / 2, gy = 92;
  ROSTER.forEach((ch, i) => {
    const x = gx + (i % COLS) * cw, y = gy + (i / COLS | 0) * (chh + 8);
    rrect(c, x + 3, y, cw - 6, chh, 12, 'rgba(20,8,50,0.85)', ch.ui, 3);
    c.save(); c.beginPath(); c.roundRect(x + 3, y, cw - 6, chh, 12); c.clip(); previewFighter(c, ch, x + cw / 2 - 2, y + 84, 0.34, 1, false); c.restore();
    fitText(c, ch.short, x + cw / 2, y + 95, cw - 10, 12, '#fff', 'center');
    for (let p = 0; p < (mode === 'arcade' ? 1 : 2); p++) if (sel.cur[p] === i) {
      const col = p ? '#4da6ff' : '#ff4d4d'; const pulse = sel.done[p] ? 0 : Math.sin(T * 0.2) * 2;
      c.save(); c.lineWidth = 5; c.strokeStyle = col; c.strokeRect(x + 1 - pulse - p * 3, y - 2 - pulse - p * 3, cw - 2 + pulse * 2 + p * 6, chh + 4 + pulse * 2 + p * 6); c.restore();
      rrect(c, x + (p ? cw - 34 : 5), y + 3, 28, 15, 4, col); text(c, p ? 'J2' : 'J1', x + (p ? cw - 20 : 19), y + 11, 11, '#fff', 'center');
      if (sel.done[p]) text(c, '¡LISTO!', x + cw / 2, y + 30 + p * 16, 13, col, 'center', '#fff', 4);
    }
  });
  for (let p = 0; p < 2; p++) {
    if (p === 1 && mode === 'arcade') { drawArcadeInfo(c); continue; }
    const ch = ROSTER[sel.cur[p]], cx = p ? W - 125 : 125, col = p ? '#4da6ff' : '#ff4d4d';
    rrect(c, cx - 112, 92, 224, 344, 14, 'rgba(10,4,30,0.7)', col, 3);
    text(c, p ? 'JUGADOR 2' : 'JUGADOR 1', cx, 112, 16, col, 'center');
    previewFighter(c, ch, cx, 340, 0.9, p ? -1 : 1, p === 1 && sel.cur[0] === sel.cur[1], T);
    fitText(c, ch.name, cx, 372, 208, 21, '#fff', 'center', '#000');
    fitText(c, ch.tag, cx, 394, 208, 14, '#d8ccff', 'center');
    const mv = ch.moves || {};
    fitText(c, 'BOF: ' + (mv.punch ? mv.punch.name : 'Bofetada') + ' · PIS: ' + (mv.kick ? mv.kick.name : 'Pisotón'), cx, 410, 212, 12, '#9fe8ff', 'center');
    fitText(c, 'ESP: ' + ch.special.name + (ch.special2 ? ' · ↓ESP: ' + ch.special2.name : ''), cx, 426, 212, 12, '#ffd23f', 'center');
  }
  text(c, mode === 'arcade' ? 'MODO NORMAL · elige tu luchador (A/D/W/S · F confirmar · G cancelar · o toca)' : 'J1: A/D/W/S elegir · F confirmar · G cancelar        J2: flechas elegir · K confirmar · L cancelar', W / 2, 475, 15, '#fff', 'center');
  text(c, sel.done[0] && (sel.done[1] || mode === 'arcade') ? (mode === 'arcade' ? '¡A pelear!' : '¡A elegir escenario!') : 'Esc: volver al título', W / 2, 505, 15, '#cfc2ff', 'center');
}
function drawStages(c) {
  stageBackdrop(c, STAGES[stageIdx], 0.45);
  text(c, 'ELIGE EL ESCENARIO', W / 2, 40, 36, '#ffd23f', 'center', '#3a1260', 8);
  const cw = 290, chh = 200;
  STAGES.forEach((s, i) => {
    const x = 40 + i * (cw + 15), y = 110, on = i === stageIdx;
    c.save(); if (on) { c.translate(x + cw / 2, y + chh / 2); c.scale(1.06, 1.06); c.translate(-x - cw / 2, -y - chh / 2); }
    c.save(); c.beginPath(); c.roundRect(x, y, cw, chh, 12); c.clip(); c.drawImage(s.bg, x, y, cw, chh); if (!on) { c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(x, y, cw, chh); } c.restore();
    rrect(c, x, y, cw, chh, 12, null, on ? '#ffd23f' : '#6a5a9a', on ? 6 : 3);
    text(c, (i + 1) + '. ' + s.name, x + cw / 2, y + chh + 28, i === 2 ? 19 : 24, on ? '#ffd23f' : '#fff', 'center', '#2a0a3a', 5);
    fitText(c, s.desc, x + cw / 2, y + chh + 54, cw - 10, 15, '#d8ccff', 'center');
    c.restore();
  });
  previewFighter(c, ROSTER[sel.cur[0]], 100, 505, 0.42, 1, false); previewFighter(c, ROSTER[sel.cur[1]], W - 100, 505, 0.42, -1, sel.cur[0] === sel.cur[1]);
  text(c, '← → elegir (A/D o flechas) · ENTER / F / K confirmar · Esc: volver', W / 2, 500, 16, '#fff', 'center');
}
function hudBar(c, f, x, w, right) {
  const mx = f.ch.hpMax || 100, r = clamp(f.hp / mx, 0, 1), rs = clamp(f.shown / mx, 0, 1);
  rrect(c, x - 3, 24, w + 6, 30, 8, '#14061f', '#ffd23f', 3);
  const fill = (rat, col) => { const ww = w * rat; c.fillStyle = col; c.fillRect(right ? x + w - ww : x, 27, ww, 24); };
  fill(rs, '#fff'); const g = c.createLinearGradient(0, 27, 0, 51); const col = r > 0.5 ? ['#7dff6a', '#2fb52a'] : r > 0.25 ? ['#ffe14a', '#d9a400'] : ['#ff6a5a', '#c01818']; g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); fill(r, g);
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(right ? x + w - w * r : x, 27, w * r, 7);
  fitText(c, f.ch.name, right ? x + w : x, 14, 260, 17, '#fff', right ? 'right' : 'left', '#14061f');
  // medidor de especial
  const cr = 1 - f.cool / COOL; c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(right ? x + w - 150 : x, 60, 150, 8);
  c.fillStyle = cr >= 1 ? ((T >> 3) & 1 ? '#ffd23f' : '#fff27a') : '#a07a30'; c.fillRect(right ? x + w - 150 * cr : x, 60, 150 * cr, 8);
  text(c, cr >= 1 ? 'ESPECIAL LISTO' : 'ESPECIAL', right ? x + w - 156 : x + 156, 64, 10, cr >= 1 ? '#ffd23f' : '#b9a8d8', right ? 'right' : 'left');
  for (let i = 0; i < ROUNDS_TO_WIN; i++) { const px = right ? x + w - 18 - i * 30 : x + 18 + i * 30; ctxPine(c, px, 100, i < f.wins); }
}
function ctxPine(c, x, y, won) { c.save(); if (!won) c.globalAlpha = 0.35; pineapple(c, x, y, 0.3, won); c.restore(); }
function drawHUD(c) {
  const [a, b] = M.f;
  hudBar(c, a, 40, 370, false); hudBar(c, b, 550, 370, true);
  circ(c, W / 2, 42, 33, '#14061f', '#ffd23f', 4); text(c, String(Math.max(0, M.timer)), W / 2, 44, 36, M.timer <= 10 ? '#ff6a5a' : '#fff', 'center');
  carton(c, W / 2 - 11, 92, 22, 36, true, T); text(c, 'EL ÚLTIMO JUGO', W / 2, 142, 10, '#ffe66a', 'center');
}
function banner(c, s, y, size, col) {
  const k = M.pt; const pop = 1 + Math.max(0, (12 - k) / 12) * 0.6;
  c.save(); c.translate(W / 2, y); c.scale(pop, pop); text(c, s, 0, 0, size, col || '#fff', 'center', '#2a0a3a', size * 0.2); c.restore();
}
function drawFight(c) {
  c.save();
  if (FX.shake > 0) c.translate((Math.random() - 0.5) * FX.shake * 2, (Math.random() - 0.5) * FX.shake * 2);
  drawStage(c, STAGES[stageIdx], T);
  const [a, b] = M.f;
  for (const f of M.f) { const h = clamp((GROUND - f.y) / 160, 0, 1); ell(c, f.x, GROUND + 6, 62 * (1 - h * 0.4), 11 * (1 - h * 0.4), 'rgba(0,0,0,' + (0.35 - h * 0.15) + ')'); }
  drawTraps(c); for (const f of M.f) drawStatus(c, f);
  drawFighter(c, a); drawFighter(c, b);
  for (const p of M.proj) projectileDraw(c, p);
  drawBeams(c);
  drawFx(c);
  c.restore();
  drawHUD(c);
  if (M.phase === 'intro') {
    if (M.pt < 80) { const last = M.round > 1 && M.f[0].wins === 1 && M.f[1].wins === 1; banner(c, last ? '¡RONDA FINAL!' : 'RONDA ' + M.round, 240, 72, '#ffd23f'); }
    else { M.pt2 = M.pt - 80; const k = M.pt; c.save(); c.translate(W / 2, 240); const s = 1 + Math.max(0, (92 - k) / 12) * 0.6; c.scale(s, s); text(c, '¡PELEA!', 0, 0, 96, '#ff5a3a', 'center', '#2a0a3a', 18); c.restore(); }
  } else if (M.phase === 'ko') {
    const w = M.roundWinner;
    const msg = M.reason === 'time' ? (w ? '¡TIEMPO!' : '¡EMPATE!') : (w ? 'K.O.' : '¡K.O. DOBLE!');
    banner(c, msg, 230, M.reason === 'ko' && w ? 130 : 84, '#ff4a3a');
    if (M.pt > 70) text(c, w ? 'Gana la ronda: ' + w.ch.short : 'Se repite la ronda', W / 2, 310, 30, '#fff', 'center', '#2a0a3a', 7);
  }
}
function drawMatch(c) {
  const w = M.winner;
  stageBackdrop(c, STAGES[stageIdx], 0.6);
  const sp = c.createRadialGradient(W / 2, 330, 20, W / 2, 330, 330); sp.addColorStop(0, 'rgba(255,240,150,0.45)'); sp.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = sp; c.fillRect(0, 0, W, H);
  if (!M.conf.length) for (let i = 0; i < 40; i++) M.conf.push({ x: Math.random() * W, y: Math.random() * -H, v: 1 + Math.random() * 2, s: 0.18 + Math.random() * 0.15, ph: Math.random() * 6 });
  for (const k of M.conf) { k.y += k.v; if (k.y > H + 40) k.y = -40; c.save(); c.translate(k.x + Math.sin(T * 0.05 + k.ph) * 20, k.y); c.rotate(Math.sin(T * 0.04 + k.ph)); pineapple(c, 0, 0, k.s, k.ph > 3); c.restore(); }
  w.x = W / 2 - 30; w.y = GROUND; w.facing = 1;
  { const vs = (mode === 'arcade' && ARC.n >= 4) ? 1.6 : 1.3; c.save(); c.translate(W / 2, 520); c.scale(vs, vs); c.translate(-w.x, -GROUND); drawFighter(c, w); c.restore(); }
  const fin = mode !== 'arcade' || ARC.n >= 4;
  drawVictoryFx(c, M, fin); drawFx(c);
  text(c, mode === 'arcade' ? (fin ? '¡CAMPEÓN!' : '¡GANASTE LA PELEA!') : '¡GANADOR!', W / 2, 52, 30, '#fff', 'center', '#3a1260', 7);
  fitText(c, w.ch.name, W / 2, 104, 800, 62, '#ffd23f', 'center', '#3a1260');
  text(c, fin ? 'se toma el último jugo de piña 🍍' : 'Siguiente rival: ' + ROSTER[ARC.opp[ARC.n + 1]].short, W / 2, 152, 24, '#fff', 'center', '#3a1260', 6);
  if (mode === 'arcade' && fin) text(c, '¡FIN! Gracias por jugar', W / 2, 192, 24, '#ffe98a', 'center', '#3a1260', 6);
  text(c, 'Rondas: ' + M.f[0].wins + ' - ' + M.f[1].wins, 150, 480, 20, '#fff', 'center', '#3a1260', 5);
  if ((T >> 5) & 1) text(c, mode === 'arcade' ? (fin ? 'START / ENTER: volver al título' : 'START / ENTER: siguiente rival') : 'ENTER: revancha · ESC: elegir luchadores', W / 2, 515, 22, '#fff', 'center', '#3a1260', 6);
}

// ---------- Menús (lógica) ----------
function tickMenus() {
  if (tickModes()) return;
  if (scene === 'title') { if (confirmKey() || edge[0].punch || edge[1].punch || edgeCodes.has('Space')) { scene = 'chars'; sel.done = [false, false]; sel.timer = 0; } return; }
  if (scene === 'chars') {
    for (let p = 0; p < (mode === 'arcade' ? 1 : 2); p++) {
      const e = edge[p]; if (sel.done[p]) { if (e.kick) sel.done[p] = false; continue; }
      let i = sel.cur[p], n = ROSTER.length;
      if (e.left) i = (i + n - 1) % n; if (e.right) i = (i + 1) % n;
      if (e.up) i = i - COLS >= 0 ? i - COLS : (i + COLS * 2 < n ? i + COLS * 2 : i + COLS < n ? i + COLS : i); if (e.down) i = i + COLS < n ? i + COLS : i % COLS;
      sel.cur[p] = i;
      if (e.punch || (p === 0 && confirmKey()) || (p === 1 && confirmKey() && sel.done[0])) sel.done[p] = true;
    }
    if (edgeCodes.has('Escape')) { scene = 'title'; return; }
    if (sel.done[0] && (sel.done[1] || mode === 'arcade')) { if (++sel.timer > 40) { sel.timer = 0; if (mode === 'arcade') startArcade(); else scene = 'stages'; } } else sel.timer = 0;
    return;
  }
  if (scene === 'stages') {
    for (let p = 0; p < 2; p++) { const e = edge[p], n = STAGES.length; if (e.left) stageIdx = (stageIdx + n - 1) % n; if (e.right) stageIdx = (stageIdx + 1) % n; if (e.punch) { startMatch(); return; } if (e.kick) { scene = 'chars'; sel.done = [false, false]; return; } }
    if (confirmKey()) { startMatch(); return; }
    if (edgeCodes.has('Escape')) { scene = 'chars'; sel.done = [false, false]; }
    return;
  }
  if (scene === 'match') {
    M.winner.anim++; M.pt++; updateFx();
    if (mode === 'arcade' && M.winner.p === 1) { scene = 'continue'; CONT = { t: 600 }; return; }
    tickVictory(M);
    if (M.pt > 200) { if (confirmKey() || (mode === 'arcade' && (edge[0].punch || (ARC.n < 4 && M.pt > 420)))) matchNext(); else if (edgeCodes.has('Escape')) { scene = mode === 'arcade' ? 'title' : 'chars'; sel.done = [false, false]; } }
  }
}
function tick() {
  T++; pollPads();
  if (scene === 'fight') { tickMatch(); if (edgeCodes.has('Escape')) { scene = 'chars'; sel.done = [false, false]; } }
  else tickMenus();
  endTick();
}
function render() {
  const c = ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0b0610'; c.fillRect(0, 0, cv.width, cv.height);
  c.save(); c.setTransform(view.k, 0, 0, view.k, view.x, view.y); c.beginPath(); c.rect(0, 0, W, H); c.clip();
  if (scene === 'title') drawTitle(c); else if (scene === 'chars') drawChars(c); else if (scene === 'stages') drawStages(c);
  else if (scene === 'fight') drawFight(c); else if (scene === 'match') drawMatch(c);
  else if (scene === 'controls') drawControls(c); else if (scene === 'ladder') drawLadder(c); else if (scene === 'continue') drawContinue(c);
  c.restore();
  drawTouchUI();
}
let last = performance.now(), acc = 0; const STEP = 1000 / 60;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = now - last; last = now; if (dt > 250) dt = 250; acc += dt;
  while (acc >= STEP) { tick(); acc -= STEP; }
  render();
}
// Ayudas de depuración / pruebas
window.__game = { get scene() { return scene; }, get M() { return M; }, sel, get stageIdx() { return stageIdx; }, ROSTER, STAGES, get view() { return view; }, touchGeo, TOUCH, setStage(i) { stageIdx = i; }, get mode() { return mode; }, get ARC() { return ARC; }, get CONT() { return CONT; }, TITLE, startArcadeFight };
window.addEventListener('error', e => { (window.__errors = window.__errors || []).push(String(e.message)); });
requestAnimationFrame(frame);


// ---------- Secuencia de victoria: toma el jugo, tira el vaso, se rompe, pose ----------
const VIC = { drink: 110, smash: 132, pose: 150 };
function tickVictory(M) {
  const w = M.winner; if (!w) return;
  const t = M.pt;
  if (t < VIC.drink) w.state = 'drink';
  else if (t < VIC.pose) w.state = 'win';
  else w.state = 'vpose';
  w.x = W / 2 - 30; w.y = GROUND;
  if (t === VIC.drink) { M.glassThrow = { x: w.x + 40, y: GROUND - 170, vx: 5, vy: -6 }; }
  if (M.glassThrow) { const g = M.glassThrow; g.x += g.vx; g.y += g.vy; g.vy += 0.7; g.rot = (g.rot || 0) + 0.3;
    if (g.y >= GROUND - 6) { M.glassThrow = null; M.shatter = { x: g.x, y: GROUND - 4, t: 0 };
      const big = mode === 'arcade' && ARC.n >= 4, n = big ? 26 : 16;
      for (let i = 0; i < n; i++) FX.parts.push({ k: 'shard', x: g.x, y: GROUND - 8, vx: (Math.random() - 0.5) * (big ? 16 : 11), vy: -3 - Math.random() * (big ? 12 : 8), life: 70, max: 70, s: 4 + Math.random() * 7, rot: Math.random() * 6 });
      for (let i = 0; i < (big ? 30 : 18); i++) FX.parts.push({ k: 'puff', x: g.x, y: GROUND - 6, vx: (Math.random() - 0.5) * 10, vy: -2 - Math.random() * 7, life: 36, max: 36, s: 5 + Math.random() * 6, col: i % 3 ? '#ffc21a' : '#ffe27a' });
      FX.shake = big ? 14 : 8;
    } }
  if (M.shatter) M.shatter.t++;
}
function drawVictoryFx(c, M, fin) {
  if (M.glassThrow) { const g = M.glassThrow; c.save(); c.translate(g.x, g.y); c.rotate(g.rot || 0); glass(c, 0, 20, 0.9, 0.15, false, T); c.restore(); }
  if (M.shatter && M.shatter.t < 50) { const s = M.shatter; c.save(); c.globalAlpha = 1 - M.shatter.t / 50; c.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(s.x - 18 + i * 8, s.y); c.lineTo(s.x - 14 + i * 8, s.y - 8 - (i % 2) * 5); c.lineTo(s.x - 10 + i * 8, s.y); c.fill(); } c.restore(); }
}
