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
