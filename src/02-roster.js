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
    special: { name: 'Hamburguesa Voladora', kind: 'proj', startup: 14, recovery: 22, speed: 8, dmg: 11, kb: 8, stun: 20, hs: 5, shake: 5, fx: '#ff9f1c' } }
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
  }
};
function projectileDraw(c, p) { // hamburguesa voladora
  c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
  ell(c, 0, 9, 21, 8, '#dc9440', '#7a4410', 2.5); ell(c, 0, 1, 20, 6, '#6a3a1a', '#2a1408', 2); poly(c, [[-22, -4], [22, -4], [14, 4], [0, 10], [-14, 4]], '#ff9f1c', '#a85a00', 2);
  c.beginPath(); for (let x = -22; x <= 22; x += 6) c[x === -22 ? 'moveTo' : 'lineTo'](x, -5 + (x % 12 ? 3 : -1)); c.strokeStyle = '#5aa832'; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(-22, -9); c.quadraticCurveTo(-22, -26, 0, -26); c.quadraticCurveTo(22, -26, 22, -9); c.closePath(); fillStroke(c, '#dc9440', '#7a4410', 2.5);
  for (const [x, y] of [[-9, -17], [0, -21], [9, -17], [-2, -14]]) ell(c, x, y, 2.4, 1.4, '#fff2c6', null, 0, 0.5);
  c.restore();
}
