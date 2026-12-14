import { chromium } from 'playwright-core';
const OUT = '/workspace/gordos-battle-classic-shots/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errs = [];
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
await pg.goto(process.env.URL || 'file:///workspace/gordos-battle-classic/index.html'); await pg.waitForTimeout(700);
const G = fn => pg.evaluate(fn);
const finish = async (i) => { for (let guard = 0; guard < 40; guard++) { const st = await G(() => [window.__game.scene, window.__game.M && window.__game.M.phase]); if (st[0] !== 'fight') break; if (st[1] === 'fight') await pg.evaluate((i) => { window.__game.M.f[i].hp = 0; }, i); await pg.waitForTimeout(400); } await pg.waitForTimeout(300); };
const key = async (k, ms = 60) => { await pg.keyboard.down(k); await pg.waitForTimeout(ms); await pg.keyboard.up(k); };
await key('Enter'); await pg.waitForTimeout(200);
await key('ArrowRight'); await key('KeyD'); await key('KeyD'); // pick Peso Roca? (P1 cursor A/D) 
await key('KeyF'); await pg.waitForTimeout(1000);
for (let n = 0; n < 5; n++) {
  console.log('ladder n', await G(() => window.__game.ARC && window.__game.ARC.n), await G(() => window.__game.scene));
  if (n === 4) await pg.screenshot({ path: OUT + '15-jefe-final-escalera.png' });
  await key('Enter'); await pg.waitForTimeout(5200);
  if (n === 4) await pg.screenshot({ path: OUT + '16-jefe-final-pelea.png' });
  const info = await G(() => window.__game.M.f.map(f => f.ch.short + ' hp' + f.hp + '/' + (f.ch.hpMax || 100) + ' armor' + f.armor + ' cpu' + f.cpu).join(' | '));
  console.log(info, 'stage', await G(() => window.__game.stageIdx));
  // win two rounds: kill the CPU
  await finish(1);
  console.log('after', await G(() => window.__game.scene));
  if (n === 4) await pg.screenshot({ path: OUT + '17-campeon.png' });
  await pg.waitForTimeout(500);
  if (n < 4) { await key('Enter'); await pg.waitForTimeout(400); }
}
await key('Enter'); await pg.waitForTimeout(500);
console.log('end scene', await G(() => window.__game.scene));
// lose test: start again
await key('Enter'); await pg.waitForTimeout(300); await key('KeyF'); await pg.waitForTimeout(1000); await key('Enter'); await pg.waitForTimeout(5000);
await finish(0);
console.log('lose scene', await G(() => window.__game.scene));
await pg.waitForTimeout(500);
await pg.screenshot({ path: OUT + '18-continuar.png' });
await key('Enter'); await pg.waitForTimeout(5000);
console.log('continue ->', await G(() => window.__game.scene), await G(() => window.__game.ARC.cont));
console.log('ERRS', JSON.stringify(errs));
await b.close();
