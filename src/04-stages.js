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
