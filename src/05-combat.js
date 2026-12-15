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
