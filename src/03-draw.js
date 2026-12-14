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
      const a = m.startup, b = a + m.active, e = e3(k, a, b), pe = Math.max(0, e);
      if (m.id === 'punch') { P.hF = [e < 0 ? lerp(56, -10, -e) : lerp(56, 28 + m.reach, pe), lerp(-98, e < 0 ? -158 : -148, e < 0 ? -e : pe)]; P.lean = e < 0 ? -0.06 : 0.14 * pe; P.hB = [-30, -120]; }
      else { P.fF = [e < 0 ? 30 : lerp(32, 28 + m.reach * 0.6, pe), e < 0 ? lerp(0, -70, -e) : lerp(0, -58, pe)]; P.lean = e < 0 ? -0.1 : -0.06 + 0.16 * pe; P.hF = [30, -120]; P.hB = [-50, -130]; }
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
