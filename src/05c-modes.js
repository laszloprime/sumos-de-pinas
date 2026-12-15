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
  if (gx > W - 200 && gy > 504) { location.href = '3d/'; return; }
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
  if (scene === 'title' && edgeCodes.has('Digit3')) { location.href = '3d/'; return true; }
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
