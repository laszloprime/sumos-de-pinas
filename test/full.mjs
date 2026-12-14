import { chromium, devices } from 'playwright-core';
const OUT = '/workspace/gordos-battle-classic-shots/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errs = [];
const hook = pg => { pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); pg.on('pageerror', e => errs.push('pageerror: ' + e.message)); };
const URL = process.env.URL || 'file:///workspace/gordos-battle-classic/index.html';
// ---------- desktop ----------
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); hook(pg);
await pg.goto(URL); await pg.waitForTimeout(800);
const G = fn => pg.evaluate(fn);
const key = async (k, ms = 60) => { await pg.keyboard.down(k); await pg.waitForTimeout(ms); await pg.keyboard.up(k); };
console.log('mode default', await G(() => window.__game.mode));
await key('ArrowRight'); await pg.waitForTimeout(150);
console.log('mode after toggle', await G(() => window.__game.mode));
await pg.screenshot({ path: OUT + '02-titulo-multijugador.png' });
await key('ArrowLeft'); await pg.waitForTimeout(100);
console.log('mode back', await G(() => window.__game.mode));
await key('Enter'); await pg.waitForTimeout(300);
console.log('scene', await G(() => window.__game.scene));
await pg.screenshot({ path: OUT + '03-seleccion-normal.png' });
// pick obesinator (index 0) and others
await key('KeyF'); await pg.waitForTimeout(1000);
console.log('scene after pick', await G(() => window.__game.scene));
await pg.screenshot({ path: OUT + '04-escalera.png' });
await key('Enter'); await pg.waitForTimeout(2500);
console.log('scene', await G(() => window.__game.scene), await G(() => window.__game.M.f.map(f => f.ch.short + ':' + f.cpu)));
await pg.waitForTimeout(1500);
// fight a bit
await pg.keyboard.down('KeyD'); await pg.waitForTimeout(700); await pg.keyboard.up('KeyD');
for (let i = 0; i < 8; i++) { await key('KeyF', 50); await pg.waitForTimeout(250); }
await key('KeyH', 50); await pg.waitForTimeout(300);
await pg.screenshot({ path: OUT + '05-pelea-cpu.png' });
await pg.waitForTimeout(3000);
console.log('hp', await G(() => JSON.stringify(window.__game.M.f.map(f => [f.ch.short, f.hp, f.state]))));
await pg.screenshot({ path: OUT + '06-pelea-cpu-2.png' });
// jump to final boss ladder
await G(() => { const g = window.__game; g.ARC.n = 4; });
// versus mode
await G(() => { location.reload(); }); await pg.waitForTimeout(800);
await key('ArrowRight'); await key('Enter'); await pg.waitForTimeout(300);
await key('KeyF'); await key('KeyK'); await pg.waitForTimeout(300);
await key('ArrowRight'); await key('ArrowRight'); await pg.waitForTimeout(100);
await pg.screenshot({ path: OUT + '07-seleccion-multi.png' });
await key('KeyF'); await key('KeyK'); await pg.waitForTimeout(1200);
console.log('scene', await G(() => window.__game.scene));
await pg.screenshot({ path: OUT + '08-escenarios.png' });
await key('Enter'); await pg.waitForTimeout(3500);
console.log('scene', await G(() => window.__game.scene));
await pg.screenshot({ path: OUT + '09-multi-pelea.png' });
console.log('ERRS', JSON.stringify(errs));
await b.close();
