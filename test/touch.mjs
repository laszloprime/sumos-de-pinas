import { chromium, devices } from 'playwright-core';
const OUT = '/workspace/gordos-battle-classic-shots/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errs = [];
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, userAgent: devices['iPhone 13'].userAgent });
const pg = await ctx.newPage();
pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
const URL = process.env.URL || 'file:///workspace/gordos-battle-classic/index.html';
await pg.goto(URL); await pg.waitForTimeout(800);
const cdp = await ctx.newCDPSession(pg);
const G = fn => pg.evaluate(fn);
const tp = async (x, y) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] }); await pg.waitForTimeout(80); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await pg.waitForTimeout(150); };
// game coords -> css px
const gc = async (gx, gy) => G(() => { const v = window.__game.view, d = devicePixelRatio; return [0,0]; });
const toCss = async (gx, gy) => pg.evaluate(([gx, gy]) => { const v = window.__game.view, d = devicePixelRatio; return [(v.x + gx * v.k) / d, (v.y + gy * v.k) / d]; }, [gx, gy]);
await pg.screenshot({ path: OUT + '10-movil-titulo.png' });
let p = await toCss(480, 320); await tp(...p);      // toggle mode
console.log('mode after tap', await G(() => window.__game.mode));
await pg.screenshot({ path: OUT + '11-movil-modo-multi.png' });
p = await toCss(480, 320); await tp(...p);          // back to arcade
console.log('mode', await G(() => window.__game.mode));
p = await toCss(480, 400); await tp(...p);          // JUGAR
console.log('scene', await G(() => window.__game.scene));
await pg.screenshot({ path: OUT + '12-movil-seleccion.png' });
p = await toCss(150 * 1.5 + 330 - 75 - 75 , 170); // first card center: gx=330..480 -> card0 x=330
p = await toCss(330 + 75, 170); await tp(...p); await tp(...p);  // select + confirm
await pg.waitForTimeout(1200);
console.log('scene', await G(() => window.__game.scene));
await tp(...(await toCss(480, 300)));
await pg.waitForTimeout(3500);
console.log('scene', await G(() => window.__game.scene));
// joystick: find geo
const geo = await G(() => { const g = window.__game.touchGeo(); return { st: g[0].stick, btns: g[0].btns, dpr: devicePixelRatio }; });
const sx = geo.st.x / geo.dpr, sy = geo.st.y / geo.dpr, R = geo.st.R / geo.dpr;
const x0 = await G(() => window.__game.M.f[0].x);
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sx, y: sy, id: 1 }] });
await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: sx + R * 0.9, y: sy, id: 1 }] });
await pg.waitForTimeout(600);
await pg.screenshot({ path: OUT + '13-movil-pelea-joystick.png' });
await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
const x1 = await G(() => window.__game.M.f[0].x);
console.log('moved by stick', x0, '->', x1);
const bp = geo.btns[0]; const hp0 = await G(() => window.__game.M.f[1].hp);
for (let i = 0; i < 5; i++) { await tp(bp.x / geo.dpr, bp.y / geo.dpr); await pg.waitForTimeout(200); }
const st = await G(() => window.__game.M.f[0].state + ' ' + (window.__game.M.f[0].move && window.__game.M.f[0].move.id));
console.log('after buttons', st, 'virt tested');
await tp(geo.btns[2].x / geo.dpr, geo.btns[2].y / geo.dpr);
await pg.waitForTimeout(100);
console.log('special state', await G(() => window.__game.M.f[0].state + ' ' + (window.__game.M.f[0].move && window.__game.M.f[0].move.id)));
await pg.screenshot({ path: OUT + '14-movil-pelea-botones.png' });
// versus: two sticks
console.log('ERRS', JSON.stringify(errs));
await b.close();
