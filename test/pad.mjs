import { chromium } from 'playwright-core';
const OUT = '/workspace/gordos-battle-classic-shots/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errs = [];
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
await pg.addInitScript(() => {
  window.__pads = [null, null];
  const mk = (ax, btn) => ({ connected: true, axes: ax, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: btn.includes(i), value: btn.includes(i) ? 1 : 0 })) });
  window.__setPad = (i, ax, btn) => { window.__pads[i] = mk(ax, btn); };
  navigator.getGamepads = () => window.__pads;
});
await pg.goto(process.env.URL || 'file:///workspace/gordos-battle-classic/index.html'); await pg.waitForTimeout(700);
const G = fn => pg.evaluate(fn);
const pad = async (i, ax, btn, ms = 120) => { await pg.evaluate(([i, ax, btn]) => window.__setPad(i, ax, btn), [i, ax, btn]); await pg.waitForTimeout(ms); };
await pad(0, [0, 0], [9]); await pad(0, [0, 0], []);          // START en el título
console.log('scene', await G(() => window.__game.scene));
await pad(0, [0, 0], [2]); await pad(0, [0, 0], []);          // X = confirmar luchador
await pg.waitForTimeout(1000);
console.log('scene', await G(() => window.__game.scene));
await pad(0, [0, 0], [9]); await pad(0, [0, 0], []);
await pg.waitForTimeout(6000);
console.log('scene', await G(() => window.__game.scene));
const x0 = await G(() => window.__game.M.f[0].x);
await pad(0, [0.9, 0], [], 700);
const x1 = await G(() => window.__game.M.f[0].x);
await pad(0, [0, 0], [2], 60); await pad(0, [0, 0], [], 100);
console.log('pad moved', x0, x1, await G(() => window.__game.M.f[0].state));
await pad(0, [0, 0], [1], 60);
console.log('pad special', await G(() => window.__game.M.f[0].state + ' ' + window.__game.M.f[0].move?.id));
console.log('ERRS', JSON.stringify(errs));
await b.close();
