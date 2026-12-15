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
