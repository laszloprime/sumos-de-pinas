// ===================== ESCENARIOS 3D =====================
import * as THREE from '../lib/three.module.min.js?v=3d6';
function ctex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; }
function rnd(s) { let x = s; return () => (x = (x * 16807) % 2147483647) / 2147483647; }
const std = (c, r = 0.6, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
const phys = (c, r, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, ...o });
function M(g, m, cast = true, recv = true) { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; return o; }
const P = (o, x, y, z) => { o.position.set(x, y, z); return o; };
function rbox(w, h, d, r, m) {
  r = Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01); const s = new THREE.Shape(), x = -w / 2 + r, y = -h / 2 + r, W = w - 2 * r, Hh = h - 2 * r, c = r * 0.001;
  s.moveTo(x, y); s.lineTo(x + W, y); s.lineTo(x + W, y + Hh); s.lineTo(x, y + Hh); s.lineTo(x, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 5, curveSegments: 8 }); g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return M(g, m);
}
function textTex(txt, w, h, bg, fg, font, stroke) { return ctex(w, h, (g) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.font = font; let fs = parseInt(font.match(/(\d+)px/)[1]); while (g.measureText(txt).width > w * 0.94 && fs > 8) { fs -= 4; g.font = font.replace(/\d+px/, fs + 'px'); } g.textAlign = 'center'; g.textBaseline = 'middle'; if (stroke) { g.lineWidth = 10; g.strokeStyle = stroke; g.strokeText(txt, w / 2, h / 2); } g.fillStyle = fg; g.fillText(txt, w / 2, h / 2); }); }
function skyTex(stops) { return ctex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }

export const STAGES = [
  { id: 'fiambrera', name: 'La Fiambrera', sub: 'Pelea sobre una fiambrera gigante en pleno picnic' },
  { id: 'ultra', name: 'El Ultramercado', sub: 'La caja registradora del súper más grande del mundo' },
  { id: 'templo', name: 'El Templo Final del Jugo', sub: 'Donde espera el último jugo' }
];
const MAIN = { x0: -24, x1: 24, y: 0, soft: false, depth: 9 };

export function buildStage(id) {
  const g = new THREE.Group(); const upd = [];
  const S = { id, group: g, main: { ...MAIN }, plats: [], blast: { l: -66, r: 66, t: 54, b: -34 }, spawns: [-12, 12], update: (t, dt) => upd.forEach(f => f(t, dt)) };
  const breadPlat = (x, y) => { const p = new THREE.Group(); const crust = phys(0xb8742e, 0.7, { sheen: 0.4, sheenColor: new THREE.Color(0xffd29a) }); const crumb = std(0xf3dfb4, 0.95);
    p.add(P(rbox(11, 1.6, 8, 0.6, crust), 0, -0.8, 0)); p.add(P(rbox(10.2, 0.25, 7.2, 0.1, crumb), 0, -0.02, 0)); p.position.set(x, y, 0); g.add(p); S.plats.push({ x0: x - 5.5, x1: x + 5.5, y, soft: true }); return p; };
  if (id === 'fiambrera') {
    S.sky = skyTex([[0, '#8fd0ff'], [0.55, '#d8f0ff'], [1, '#fff4dc']]); S.fog = [0xe8f2ff, 140, 420];
    S.light = { sun: 0xfff0d8, sunI: 3.0, sunPos: [40, 80, 60], hemiS: 0xdff2ff, hemiG: 0x8a5a3a, hemiI: 0.75, rim: 0xffffff, rimI: 1.0, exp: 1.0 };
    const cloth = ctex(256, 256, (c, w, h) => { const n = 8; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? '#f6f1ea' : '#cf2a2a'; c.fillRect(i * w / n, j * h / n, w / n, h / n); } c.globalAlpha = 0.18; c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { c.fillRect(i * w / n, 0, w / n / 2, h); } const r = rnd(5); c.globalAlpha = 0.08; for (let i = 0; i < 3000; i++) { c.fillStyle = r() < 0.5 ? '#000' : '#fff'; c.fillRect(r() * w, r() * h, 1, 1); } }, [40, 20]);
    const table = M(new THREE.BoxGeometry(700, 2, 360), std(0xffffff, 0.92, 0, { map: cloth })); table.position.set(0, -10, -60); g.add(table);
    const plastic = phys(0x23b5c4, 0.28, { clearcoat: 0.8, clearcoatRoughness: 0.15, sheen: 0.2 });
    const lidM = phys(0x1a8f9e, 0.3, { clearcoat: 1, clearcoatRoughness: 0.1 });
    g.add(P(rbox(50, 9.4, 22, 1.6, plastic), 0, -4.7 - 0.6, 0));
    g.add(P(rbox(51, 1.4, 23, 0.6, lidM), 0, -0.7, 0));
    const clipM = phys(0xffe14a, 0.35, { clearcoat: 1 });
    for (const x of [-16, 0, 16]) g.add(P(rbox(6, 4, 1.2, 0.4, clipM), x, -2.6, 11.6));
    const lbl = M(new THREE.PlaneGeometry(14, 3.4), std(0xffffff, 0.6, 0, { map: textTex('SUMOS', 512, 128, '#ffffff', '#d81e2a', '900 92px Arial Black', null), transparent: true }));
    lbl.position.set(0, -6.2, 11.05); g.add(lbl);
    breadPlat(-12, 9); breadPlat(12, 9);
    const cheese = phys(0xffc22a, 0.38, { clearcoat: 0.4, sheen: 0.4, sheenColor: new THREE.Color(0xfff0a0) });
    const ch = P(rbox(11, 1.0, 8, 0.25, cheese), 0, 16.5, 0); g.add(ch); S.plats.push({ x0: -5.5, x1: 5.5, y: 17, soft: true });
    const hole = std(0xd99a12, 0.6); for (const [x, z] of [[-3, 1.5], [2.5, -1], [0, 2.6], [3.6, 2.2]]) g.add(P(M(new THREE.CylinderGeometry(0.7, 0.7, 0.05, 20), hole), x, 17.01, z));
    // fondo: manzana, brik de jugo, sandwich, uvas
    const apple = phys(0xc81d25, 0.22, { clearcoat: 1, clearcoatRoughness: 0.06 }); const ap = M(new THREE.SphereGeometry(14, 48, 32), apple); ap.scale.set(1, 0.92, 1); ap.position.set(-62, 3.6, -48); g.add(ap);
    g.add(P(M(new THREE.CylinderGeometry(0.6, 0.9, 6, 10), std(0x5a3a1a, 0.8)), -62, 18.5, -48));
    const leaf = M(new THREE.SphereGeometry(3, 16, 8), std(0x4c9a2a, 0.5)); leaf.scale.set(1.6, 0.25, 0.8); leaf.position.set(-59, 19, -48); leaf.rotation.z = 0.5; g.add(leaf);
    const boxTex = ctex(512, 512, (c, w, h) => { c.fillStyle = '#ff9a1c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(w / 2, h * 0.58, 150, 0, 7); c.fill(); c.fillStyle = '#2a8a2a'; c.beginPath(); c.ellipse(w / 2, h * 0.3, 40, 80, 0, 0, 7); c.fill(); c.font = '900 110px Arial Black'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = '#a03a00'; c.lineWidth = 12; c.strokeText('JUGO', w / 2, h * 0.62); c.fillText('JUGO', w / 2, h * 0.62); c.font = '900 44px Arial'; c.fillText('DE PIÑA', w / 2, h * 0.78); });
    const brik = rbox(18, 30, 11, 0.8, phys(0xffffff, 0.45, { map: boxTex, clearcoat: 0.3 })); brik.position.set(52, 5.5, -56); brik.rotation.y = -0.35; g.add(brik);
    const straw = M(new THREE.CylinderGeometry(0.6, 0.6, 14, 12), phys(0xff4fa0, 0.3, { clearcoat: 1 })); straw.position.set(49, 26, -57); straw.rotation.z = 0.3; g.add(straw);
    const sand = new THREE.Group(); const br = phys(0xd9a35a, 0.7), lt = std(0x5bbf3a, 0.5), hm = std(0xf08c8c, 0.6);
    sand.add(P(rbox(26, 3, 20, 1.2, br), 0, 0, 0), P(rbox(27, 0.8, 21, 0.3, lt), 0, 1.9, 0), P(rbox(25, 1.2, 19, 0.4, hm), 0, 2.8, 0), P(rbox(26, 3, 20, 1.2, br), 0, 4.8, 0));
    sand.position.set(-10, -7.4, -70); sand.rotation.y = 0.4; g.add(sand);
    const grape = phys(0x6a2a8a, 0.18, { clearcoat: 1 }); for (let i = 0; i < 16; i++) { const a = i * 2.39, rr = 1 + (i % 4); g.add(P(M(new THREE.SphereGeometry(2.4, 20, 14), grape), 28 + Math.cos(a) * rr * 1.5, -6.6 + (i / 5 | 0) * 3.2, -32 + Math.sin(a) * rr * 1.2)); }
    const wall = M(new THREE.PlaneGeometry(900, 300), std(0xf3e6cf, 0.95), false, true); wall.position.set(0, 100, -240); g.add(wall);
    const win = M(new THREE.PlaneGeometry(160, 90), std(0xffffff, 1, 0, { emissive: 0xdff4ff, emissiveIntensity: 1.3 }), false, false); win.position.set(60, 80, -238); g.add(win);
  } else if (id === 'ultra') {
    S.sky = skyTex([[0, '#0d1220'], [0.6, '#1e2a40'], [1, '#2b3550']]); S.fog = [0x1c2438, 120, 360];
    S.light = { sun: 0xf4f8ff, sunI: 2.6, sunPos: [10, 90, 50], hemiS: 0xd8e6ff, hemiG: 0x30343c, hemiI: 0.7, rim: 0x6fb6ff, rimI: 1.6, exp: 1.05 };
    const tiles = ctex(256, 256, (c, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#e9ecef' : '#9aa3ad'; c.fillRect(i * 64, j * 64, 64, 64); } c.strokeStyle = '#6a737c'; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }, [60, 30]);
    g.add(P(M(new THREE.BoxGeometry(800, 2, 400), phys(0xffffff, 0.18, { map: tiles, clearcoat: 0.6, clearcoatRoughness: 0.1 })), 0, -10, -80));
    const steel = std(0xb9c0c7, 0.3, 1);
    g.add(P(rbox(48, 9, 14, 0.5, steel), 0, -4.9, 0));
    const belt = ctex(64, 64, (c) => { c.fillStyle = '#1b1b1d'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#2c2c30'; for (let i = 0; i < 64; i += 8) c.fillRect(i, 0, 3, 64); }, [40, 6]);
    const beltM = std(0xffffff, 0.75, 0, { map: belt }); const bm = M(new THREE.BoxGeometry(46, 0.5, 12.4), beltM); bm.position.y = -0.25; g.add(bm);
    upd.push((t, dt) => { belt.offset.x -= dt * 0.6; });
    const front = M(new THREE.PlaneGeometry(30, 4.2), std(0xffffff, 0.5, 0, { map: textTex('CAJA 1 · ¡OFERTAS EN JUGO!', 1024, 140, '#d32f2f', '#fff', '900 80px Arial Black'), emissive: 0x330000 }));
    front.position.set(0, -4.5, 7.03); g.add(front);
    const reg = rbox(6, 5, 4, 0.4, std(0x2a2d33, 0.4, 0.4)); reg.position.set(20, -3, -9.5); g.add(reg);
    const scr = M(new THREE.PlaneGeometry(4.5, 2.5), std(0x000000, 0.3, 0, { emissive: 0x33ff88, emissiveIntensity: 1.6 })); scr.position.set(20, -2.5, -7.48); g.add(scr);
    const shelfM = phys(0xd32f2f, 0.3, { metalness: 0.5, clearcoat: 0.6 });
    for (const x of [-12, 12]) { const p = P(rbox(11, 1.0, 6.5, 0.2, shelfM), x, 8.5, 0); g.add(p); S.plats.push({ x0: x - 5.5, x1: x + 5.5, y: 9, soft: true }); for (const sx of [-5, 5]) g.add(P(M(new THREE.CylinderGeometry(0.12, 0.12, 40, 6), steel, false), x + sx, 29, -2.5)); }
    const sign = rbox(11, 1.2, 4, 0.3, std(0xffe14a, 0.4, 0.2)); sign.position.set(0, 16.4, 0); g.add(sign); S.plats.push({ x0: -5.5, x1: 5.5, y: 17, soft: true });
    const signF = M(new THREE.PlaneGeometry(10.5, 1.1), std(0xffffff, 0.5, 0, { map: textTex('¡2x1 EN SUMOS!', 512, 56, '#ffe14a', '#c62828', '900 40px Arial Black') })); signF.position.set(0, 16.4, 2.02); g.add(signF);
    for (const sx of [-4.5, 4.5]) g.add(P(M(new THREE.CylinderGeometry(0.1, 0.1, 30, 6), steel, false), sx, 32, 0));
    // estanterías de fondo con productos (instanciados)
    const cols = [0xe53935, 0xffb300, 0x43a047, 0x1e88e5, 0x8e24aa, 0xff7043, 0xfdd835, 0x00acc1, 0xf06292, 0x6d4c41];
    const boxG = new THREE.BoxGeometry(1, 1, 1); const prodM = phys(0xffffff, 0.45, { clearcoat: 0.4 });
    const N = 1500; const inst = new THREE.InstancedMesh(boxG, prodM, N); inst.castShadow = false; inst.receiveShadow = true; const mtx = new THREE.Matrix4(), col = new THREE.Color(); const r = rnd(11); let n = 0;
    const shelfBodyM = std(0xdfe3e8, 0.5, 0.6);
    for (const [z, x0, x1] of [[-34, -120, 120], [-62, -150, 150], [-92, -190, 190]]) {
      g.add(P(M(new THREE.BoxGeometry(x1 - x0, 34, 6), shelfBodyM, false, true), (x0 + x1) / 2, 7, z - 2));
      for (let lv = 0; lv < 4; lv++) { const y = -9 + lv * 8; g.add(P(M(new THREE.BoxGeometry(x1 - x0, 0.6, 9), shelfBodyM, false, true), (x0 + x1) / 2, y + 0.3, z + 1));
        let x = x0 + 1; while (x < x1 - 3 && n < N) { const w = 2 + r() * 3, hh = 3 + r() * 3.8, d = 3 + r() * 2.5; mtx.makeScale(w, hh, d); mtx.setPosition(x + w / 2, y + 0.6 + hh / 2, z + 1.5); inst.setMatrixAt(n, mtx); col.setHex(cols[(r() * cols.length) | 0]); inst.setColorAt(n, col); n++; x += w + 0.3; } }
    }
    inst.count = n; g.add(inst);
    for (let i = -3; i <= 3; i++) { const lamp = M(new THREE.BoxGeometry(30, 0.6, 3), std(0xffffff, 0.4, 0, { emissive: 0xf2f8ff, emissiveIntensity: 2.4 }), false, false); lamp.position.set(i * 45, 55, -40); g.add(lamp); }
    const bigSign = M(new THREE.PlaneGeometry(160, 26), std(0x000000, 0.5, 0, { map: textTex('ULTRAMERCADO', 1024, 168, null, '#ff3b3b', '900 140px Arial Black', '#ffffff'), transparent: true, emissive: 0xff2a2a, emissiveIntensity: 0.9, emissiveMap: null }), false, false);
    bigSign.position.set(0, 42, -110); g.add(bigSign);
    const cartM = std(0xc9ced4, 0.25, 1); const cart = new THREE.Group(); const bx = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 7), new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 1, roughness: 0.3, wireframe: true })); bx.position.y = 6; cart.add(bx);
    for (const [x, z] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) cart.add(P(M(new THREE.CylinderGeometry(0.9, 0.9, 0.6, 16), std(0x111111, 0.6)), x, 0.9, z));
    cart.children.slice(1).forEach(w => w.rotation.x = Math.PI / 2); cart.add(P(M(new THREE.BoxGeometry(10, 0.3, 7), cartM), 0, 3, 0)); cart.position.set(46, -9, -18); cart.rotation.y = -0.5; g.add(cart);
  } else {
    S.sky = skyTex([[0, '#2a1450'], [0.35, '#a8326e'], [0.65, '#ff8a3c'], [1, '#ffd27a']]); S.fog = [0xff9a5c, 120, 380];
    S.light = { sun: 0xffc48a, sunI: 3.2, sunPos: [-50, 60, 50], hemiS: 0xffd6b0, hemiG: 0x5a2a40, hemiI: 0.7, rim: 0xff7a3a, rimI: 2.4, exp: 1.0 };
    const stone = ctex(512, 512, (c, w, h) => { c.fillStyle = '#c9b08a'; c.fillRect(0, 0, w, h); const r = rnd(9); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const o = (y % 2) * 64; const v = 170 + r() * 50 | 0; c.fillStyle = 'rgb(' + v + ',' + (v - 22) + ',' + (v - 55) + ')'; c.fillRect(x * 128 + o + 3, y * 64 + 3, 122, 58); } for (let i = 0; i < 9000; i++) { c.fillStyle = 'rgba(60,40,20,' + r() * 0.2 + ')'; c.fillRect(r() * w, r() * h, 2, 2); } c.fillStyle = 'rgba(70,50,30,.6)'; for (let y = 0; y < 8; y++) c.fillRect(0, y * 64, w, 3); }, [6, 1.2]);
    const stoneM = std(0xffffff, 0.85, 0, { map: stone, bumpMap: stone, bumpScale: 0.4 });
    const gold = phys(0xf2b234, 0.22, { metalness: 1, clearcoat: 0.5 });
    g.add(P(rbox(48, 9, 16, 0.4, stoneM), 0, -4.6, 0));
    g.add(P(rbox(49, 0.8, 17, 0.2, gold), 0, -0.4, 0));
    const under = M(new THREE.CylinderGeometry(20, 4, 26, 8), stoneM); under.position.set(0, -22, 0); under.scale.z = 0.45; g.add(under);
    for (const x of [-12, 12]) { g.add(P(rbox(11, 1.6, 7, 0.3, stoneM), x, 8.2, 0)); g.add(P(rbox(11.3, 0.4, 7.3, 0.1, gold), x, 8.85, 0)); S.plats.push({ x0: x - 5.5, x1: x + 5.5, y: 9, soft: true }); }
    g.add(P(rbox(11, 1.4, 7, 0.3, gold), 0, 16.3, 0)); S.plats.push({ x0: -5.5, x1: 5.5, y: 17, soft: true });
    const colM = std(0xe8d6b8, 0.75, 0, { map: stone });
    for (let i = -4; i <= 4; i++) { if (i === 0) continue; const x = i * 17, z = -30 - Math.abs(i) * 3; const c = M(new THREE.CylinderGeometry(2.6, 3, 46, 24), colM); c.position.set(x, 13, z); g.add(c); g.add(P(rbox(8, 2.4, 8, 0.3, colM), x, 37, z)); g.add(P(rbox(8, 2, 8, 0.3, colM), x, -9, z)); }
    g.add(P(rbox(160, 5, 10, 0.5, colM), 0, 40.5, -38));
    const ped = M(new THREE.CylinderGeometry(9, 11, 16, 8), stoneM); ped.position.set(0, -2, -60); g.add(ped);
    const pine = new THREE.Group(); const pineTex = ctex(256, 256, (c, w, h) => { c.fillStyle = '#f2b234'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a86a10'; c.lineWidth = 6; for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 256, 256); c.stroke(); c.beginPath(); c.moveTo(i * 32 + 256, 0); c.lineTo(i * 32, 256); c.stroke(); } }, [3, 2]);
    const pg = phys(0xffffff, 0.35, { metalness: 0.45, map: pineTex, bumpMap: pineTex, bumpScale: 1.5, clearcoat: 0.6 });
    const body = M(new THREE.SphereGeometry(10, 48, 32), pg); body.scale.set(1, 1.4, 1); pine.add(body);
    const leafM = phys(0x3aa64a, 0.35, { metalness: 0.3, clearcoat: 0.6 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, l = M(new THREE.ConeGeometry(2.2, 16 - (i % 3) * 3, 6), leafM); l.position.set(Math.cos(a) * 2.5, 18, Math.sin(a) * 2.5); l.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); pine.add(l); }
    pine.position.set(0, 20, -60); g.add(pine); upd.push(t => { pine.rotation.y = t * 0.25; });
    const glass = new THREE.Group(); glass.add(M(new THREE.CylinderGeometry(4.5, 3.6, 11, 32, 1, true), phys(0xffffff, 0.04, { transparent: true, opacity: 0.3, side: THREE.DoubleSide, clearcoat: 1 }), false, false));
    const juice = M(new THREE.CylinderGeometry(4.2, 3.4, 9, 32), std(0xffb21a, 0.15, 0, { emissive: 0xff8a00, emissiveIntensity: 1.4 }), false, false); juice.position.y = -0.8; glass.add(juice);
    glass.position.set(0, 50, -60); g.add(glass); const jl = new THREE.PointLight(0xffa020, 400, 80, 1.6); jl.position.set(0, 50, -52); g.add(jl);
    upd.push(t => { glass.position.y = 50 + Math.sin(t * 1.3) * 1.2; glass.rotation.y = t * 0.5; jl.intensity = 380 + Math.sin(t * 5) * 60; });
    const sun = M(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: 0xffe2a0, fog: false })); sun.position.set(-120, 30, -330); g.add(sun);
    const sand = M(new THREE.PlaneGeometry(1400, 800), std(0xd8945a, 0.95), false, true); sand.rotation.x = -Math.PI / 2; sand.position.set(0, -40, -200); g.add(sand);
    for (let i = 0; i < 4; i++) { const py = M(new THREE.ConeGeometry(60 + i * 10, 70 + i * 12, 4), std(0xc98a50, 0.9), false, true); py.position.set(-220 + i * 150, -10, -300 - (i % 2) * 60); g.add(py); }
    const pts = new THREE.BufferGeometry(); const arr = new Float32Array(300 * 3); const rr = rnd(4); for (let i = 0; i < 300; i++) { arr[i * 3] = (rr() - 0.5) * 140; arr[i * 3 + 1] = rr() * 60 - 5; arr[i * 3 + 2] = -10 - rr() * 60; }
    pts.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const pm = new THREE.Points(pts, new THREE.PointsMaterial({ color: 0xffd060, size: 0.5, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(pm);
    upd.push((t, dt) => { const a = pts.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) + dt * 2; if (y > 55) y = -5; a.setY(i, y); } a.needsUpdate = true; });
  }
  S.allPlats = [S.main, ...S.plats];
  g.traverse(o => { if (o.material && o.material.envMapIntensity !== undefined) o.material.envMapIntensity = 0.7; });
  return S;
}
