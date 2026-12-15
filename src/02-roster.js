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
