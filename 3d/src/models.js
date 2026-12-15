// ===================== MODELOS 3D DE LOS SUMOS (procedurales, materiales PBR) =====================
import * as THREE from '../lib/three.module.min.js?v=3d6';
const V2 = THREE.Vector2;
const H = 3.3; // altura del torso
const tex = {};
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 4; return t; }
function rnd(s) { let x = s; return () => (x = (x * 16807) % 2147483647) / 2147483647; }
export function textures() {
  if (tex.marble) return tex;
  tex.marble = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f2dfb6'; g.fillRect(0, 0, w, h); const r = rnd(7); g.lineCap = 'round';
    for (let i = 0; i < 26; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(110,62,28,0.85)' : 'rgba(150,92,44,0.6)'; g.lineWidth = 6 + r() * 16; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { g.bezierCurveTo(x + (r() - 0.5) * 220, y + (r() - 0.5) * 220, x + (r() - 0.5) * 220, y + (r() - 0.5) * 220, x += (r() - 0.5) * 200, y += (r() - 0.5) * 200); } g.stroke(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(120,80,40,' + r() * 0.25 + ')'; g.fillRect(r() * w, r() * h, 2, 2); } }, [2, 1]);
  tex.usa = canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4f4f4' : '#b3222f'; g.fillRect(0, i * h / 8, w, h / 8 + 1); }
    for (let b = 0; b < 4; b++) { const x0 = b * 128; g.fillStyle = '#1f2f7a'; g.fillRect(x0, 0, 46, h * 0.55); g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) g.fillRect(x0 + 6 + (i % 3) * 14, 5 + (i / 3 | 0) * 14, 4, 4); } }, [3, 1]);
  tex.bacon = canvasTex(64, 256, (g, w, h) => { const cols = ['#9c2f22', '#f3d2a6', '#b83a28', '#e9c093', '#8f2a1e', '#f6dcb6']; let y = 0; let i = 0; while (y < h) { const hh = 14 + (i * 7) % 18; g.fillStyle = cols[i % cols.length]; g.fillRect(0, y, w, hh); y += hh; i++; } });
  tex.skinNoise = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const r = rnd(3); for (let i = 0; i < 6000; i++) { const v = 110 + r() * 40 | 0; g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } }, [6, 6]);
  return tex;
}
export function matambreTex() { if (tex.matambre) return tex.matambre; tex.matambre = canvasTex(256, 512, (g, w, h) => { const cols = ['#8c2b1c', '#e9c9a0', '#b33a24', '#f2d23a', '#3f7d2a', '#e9c9a0', '#9a3220', '#f5e6c8']; let y = 0, i = 0; while (y < h + 60) { const hh = 22 + (i * 13) % 26; g.fillStyle = cols[i % cols.length]; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y - 40); g.lineTo(w, y - 40 + hh); g.lineTo(0, y + hh); g.fill(); y += hh; i++; } g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(0, 70 + k * 100); g.lineTo(w, 30 + k * 100); g.stroke(); } }, [3, 1]); return tex.matambre; }
export function bibTex() { if (tex.bib) return tex.bib; tex.bib = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#ffffff' : '#d32f2f'; g.fillRect(i * 16, j * 16, 16, 16); } }); return tex.bib; }
export function skinMat(hex) { return new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.5, roughnessMap: textures().skinNoise, sheen: 0.45, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffc9a8), clearcoat: 0.12, clearcoatRoughness: 0.55, vertexColors: true }); }
const cloth = (hex, r = 0.92, o = {}) => o.sheen ? new THREE.MeshPhysicalMaterial({ color: hex, roughness: r, metalness: 0, ...o }) : new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: 0, ...o });
const metal = (hex, r = 0.28) => new THREE.MeshStandardMaterial({ color: hex, metalness: 1, roughness: r });
const glossy = (hex, r = 0.25, o = {}) => new THREE.MeshPhysicalMaterial({ color: hex, roughness: r, clearcoat: 1, clearcoatRoughness: 0.08, ...o });
const hairMat = () => new THREE.MeshStandardMaterial({ color: 0x120d0b, roughness: 0.42, metalness: 0.05 });

// ---------- Torso: perfil de revolución deformado (barriga caída, rollos, pecho, cuello) ----------
const DEF_PROF = [[2.0, 0], [2.5, 0.08], [2.8, 0.22], [2.75, 0.38], [2.6, 0.52], [2.7, 0.64], [2.5, 0.78], [1.55, 0.91], [0.9, 1]];
const PRE_FAT_DEF = [[1.5, 0], [1.85, 0.08], [2.08, 0.22], [2.02, 0.38], [1.88, 0.52], [1.98, 0.64], [1.82, 0.78], [1.22, 0.91], [0.8, 1]];

function curvePts(prof, t0 = 0, t1 = 1, grow = 0) {
  const c = new THREE.SplineCurve(prof.map(([r, t]) => new V2(r, t * H)));
  return c.getPoints(90).filter(p => p.y >= t0 * H - 1e-6 && p.y <= t1 * H + 1e-6).map(p => new V2(p.x + grow, p.y));
}
function deform(g, O, shade) {
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = y / H, r = Math.hypot(x, z) || 1e-4, front = Math.max(0, z / r);
    let cr = 0; for (const c of O.creases) cr += Math.exp(-(((t - c) / 0.024) ** 2)); cr *= (0.3 + 0.7 * front);
    const s = 1 - 0.035 * cr * (shade ? 1 : 0.6);
    const bb = Math.exp(-(((t - 0.22) / 0.2) ** 2)), cb = Math.exp(-(((t - 0.65) / 0.07) ** 2));
    let nz = z * s + front * front * 0.75 * bb * O.belly + front * 0.24 * cb * O.chest;
    let ny = y - front * 0.62 * bb * O.belly - front * 0.14 * cb * O.chest;
    p.setXYZ(i, x * s * O.wx, ny, nz * O.wz);
    const v = shade ? 1 - 0.28 * Math.min(1, cr) - 0.08 * front * cb : 1; col[i * 3] = v; col[i * 3 + 1] = v * 0.97; col[i * 3 + 2] = v * 0.96;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
function torso(O, mat) { const pts = curvePts(O.prof); pts.unshift(new V2(0.001, pts[0].y)); pts.push(new V2(0.001, pts[pts.length - 1].y)); return mesh(deform(new THREE.LatheGeometry(pts, 72), O, true), mat); }
function shell(O, mat, t0, t1, grow, phiStart = 0, phiLen = Math.PI * 2) { const g = new THREE.LatheGeometry(curvePts(O.prof, t0, t1, grow), 72, phiStart, phiLen); deform(g, O, false); g.deleteAttribute('color'); return mesh(g, mat); }
function mesh(g, m) { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; }
const sph = (r, m, ws = 32, hs = 24) => mesh(new THREE.SphereGeometry(r, ws, hs), m);
const box = (w, h, d, m) => mesh(new THREE.BoxGeometry(w, h, d), m);
const cap = (r, l, m) => mesh(new THREE.CapsuleGeometry(r, l, 10, 20), m);
const at = (o, x, y, z, sx, sy, sz) => { o.position.set(x, y, z); if (sx) o.scale.set(sx, sy ?? sx, sz ?? sx); return o; };

// ---------- Cabeza ----------
function makeHead(sk, O) {
  const h = new THREE.Group(), face = {};
  h.add(at(sph(0.62, sk), 0, 0, 0, 0.96, 1.04, 1));
  h.add(at(sph(0.34, sk), 0.34, -0.24, 0.24), at(sph(0.34, sk), -0.34, -0.24, 0.24));
  h.add(at(sph(0.46, sk), 0, -0.52, 0.16, 1.15, 0.62, 0.95)); // papada
  h.add(at(sph(0.11, sk), 0, -0.04, 0.6, 1, 0.9, 1.1));     // nariz
  h.add(at(sph(0.15, sk), 0.6, 0, -0.02, 0.5, 1, 0.8), at(sph(0.15, sk), -0.6, 0, -0.02, 0.5, 1, 0.8));
  const white = glossy(0xf4f0ea, 0.2), iris = glossy(0x1a120c, 0.15), dark = cloth(0x3a1a14, 0.6);
  face.eyes = [];
  for (const sx of [-1, 1]) { const e = new THREE.Group(); e.add(sph(0.08, white, 16, 12)); e.add(at(sph(0.048, iris, 12, 10), 0, 0, 0.05)); at(e, sx * 0.21, 0.12, 0.54); h.add(e); face.eyes.push(e);
    const br = box(0.2, 0.045, 0.06, hairMat()); at(br, sx * 0.21, 0.25, 0.56); br.rotation.z = -sx * 0.12; h.add(br); }
  face.mouth = at(box(0.2, 0.05, 0.05, dark), 0, -0.3, 0.55); h.add(face.mouth);
  if (O.hair !== false) {
    const hm = hairMat(); const cap0 = mesh(new THREE.SphereGeometry(0.645, 32, 16, 0, Math.PI * 2, 0, 1.2), hm); cap0.rotation.x = -0.35; cap0.scale.set(0.97, 1.04, 1.01); h.add(cap0);
    const knot = mesh(new THREE.TorusGeometry(0.22, 0.085, 10, 20, Math.PI), hm); knot.rotation.set(0, Math.PI / 2, 0); at(knot, 0, 0.6, 0.02); h.add(knot);
    h.add(at(sph(0.12, hm), 0, 0.72, 0.2, 1, 0.8, 1.3));
  }
  h.userData.face = face; return h;
}
// ---------- Brazos (masa enorme del hombro que cuelga) y piernas cortas ----------
function makeArm(sk, side, O, handMat) {
  const a = new THREE.Group();
  a.add(at(sph(1.0, sk), 0, -0.55, 0, 1.25, 1.3, 1.3));
  a.add(at(sph(0.95, sk), 0.02 * side, -1.3, 0.05, 1.15, 0.9, 1.2)); // roll del brazo
  const fa = cap(0.78, 0.7, sk); at(fa, 0.05 * side, -1.8, 0.15); fa.rotation.z = 0.08 * side; a.add(fa);
  const hand = at(sph(0.6, handMat || sk), 0.05 * side, -2.5, 0.22, 1, 0.9, 1.05); a.add(hand);
  a.userData.hand = hand; a.rotation.z = side * 0.42; return a;
}
function makeLeg(mat, footMat) { const l = new THREE.Group(); l.add(at(sph(0.85, mat), 0, 0.72, 0, 1.5, 0.78, 1.5)); l.add(at(cap(0.85, 0.15, mat), 0, 0.36, 0, 1.15, 1, 1.15)); l.add(at(sph(0.62, footMat || mat), 0, 0.12, 0.3, 1.25, 0.45, 1.55)); return l; }

// ---------- Los seis luchadores ----------
export const CHARS = {
  obesinator: { name: 'EL OBESINATOR TERMINATOR', short: 'OBESINATOR', tag: 'Sumo cíborg del futuro', ui: '#e53935', scale: 1.2, weight: 1.3, power: 1.25, strongest: true,
    skin: 0xc68b69, prof: [[2.05, 0], [2.55, 0.08], [2.85, 0.22], [2.8, 0.38], [2.65, 0.52], [2.85, 0.64], [2.7, 0.78], [1.6, 0.91], [0.95, 1]], belly: 1, chest: 1.1, wx: 1.25, wz: 0.95,
    special: { name: 'Panzazo Cohete', kind: 'dash', dmg: 19, base: 9, growth: 0.2, speed: 26, frames: 24, fx: 0xff6a1a }, shout: '¡VOLVERÉ… A APLASTARTE!' },
  roca: { name: 'El Peso Roca', short: 'PESO ROCA', tag: 'Sumo luchador mexicano', ui: '#e91e8c', scale: 1.05, weight: 1.05, power: 1,
    skin: 0xa86f48, belly: 1.05, chest: 1, wx: 1.18, wz: 0.98,
    special: { name: 'Plancha Voladora', kind: 'leap', dmg: 15, base: 8, growth: 0.17, vx: 16, vy: 22, fx: 0xffd400 }, shout: '¡LUCHA LIBRE!' },
  bacon: { name: 'The Baconator', short: 'BACONATOR', tag: 'Sumo americano de tocino', ui: '#d9423a', scale: 1.08, weight: 1.1, power: 1,
    skin: 0xefb39b, prof: [[2.1, 0], [2.7, 0.08], [3.0, 0.2], [2.85, 0.36], [2.55, 0.52], [2.45, 0.64], [2.2, 0.78], [1.45, 0.91], [0.88, 1]], belly: 1.35, chest: 0.8, wx: 1.2, wz: 1,
    special: { name: 'Tocino Resbaloso', kind: 'dash', slide: true, dmg: 13, base: 8, growth: 0.16, speed: 20, frames: 30, fx: 0xffd7a8 }, shout: '¡USA! ¡USA!' },
  toro: { name: 'El Toro Loco', short: 'TORO LOCO', tag: 'Sumo torero español', ui: '#d4a017', scale: 1.06, weight: 1.05, power: 1,
    skin: 0xcf9870, prof: [[1.95, 0], [2.4, 0.08], [2.7, 0.22], [2.65, 0.38], [2.55, 0.52], [2.65, 0.64], [2.45, 0.78], [1.5, 0.91], [0.88, 1]], belly: 0.95, chest: 1, wx: 1.12, wz: 0.95, tall: 1.12,
    special: { name: 'Embestida ¡Olé!', kind: 'dash', dmg: 15, base: 9, growth: 0.17, speed: 24, frames: 24, fx: 0xff3b3b }, shout: '¡OLÉ!' },
  budin: { name: 'El Budín Marmolado', short: 'BUDÍN', tag: 'Sumo de budín blandito', ui: '#9a6a3a', scale: 1.05, weight: 1.15, power: 1, cake: true,
    prof: [[2.7, 0], [3.0, 0.1], [2.95, 0.3], [2.75, 0.5], [2.45, 0.66], [2.05, 0.8], [1.35, 0.92], [0.8, 1]], belly: 0.7, chest: 0.3, wx: 1.15, wz: 1.0,
    special: { name: 'Rebote Gelatinoso', kind: 'leap', slam: true, dmg: 16, base: 9, growth: 0.18, vx: 6, vy: 28, fx: 0xc89a64 }, shout: '¡BOING!' },
  mostazo: { name: 'Mostazo Mc King', short: 'MOSTAZO', tag: 'Sumo hamburguesa con cheddar', ui: '#f2a900', scale: 1.04, weight: 1.1, power: 1,
    skin: 0xd59b68, prof: [[2.1, 0], [2.75, 0.1], [3.0, 0.26], [2.95, 0.42], [2.7, 0.56], [2.7, 0.66], [2.5, 0.78], [1.5, 0.9], [0.9, 1]], belly: 0.9, chest: 0.9, wx: 1.3, wz: 0.95, tall: 0.92,
    special: { name: 'Hamburguesa Voladora', kind: 'proj', proj: 'burger', dmg: 9, base: 5, growth: 0.1, speed: 26, fx: 0xff9f1c }, shout: '¡A COMER!' },
  carnicero: { name: 'El Carnicero de la Cuadra', short: 'CARNICERO', tag: 'Cocinero de wagyu en Japón · cachetadas con cuchillo de plástico', ui: '#f5f5f5', scale: 1.12, weight: 1.22, power: 1.1,
    skin: 0xd99a7e, prof: [[2.1, 0], [2.6, 0.08], [2.9, 0.22], [2.85, 0.38], [2.7, 0.52], [2.8, 0.64], [2.6, 0.78], [1.55, 0.91], [0.95, 1]], belly: 1.05, chest: 1, wx: 1.26, wz: 0.98,
    special: { name: 'Shurikens de Alga Nori', kind: 'proj', proj: 'nori', dmg: 8, base: 5, growth: 0.11, speed: 30, fx: 0x1e3a1e }, shout: '¡ITADAKIMASU!' },
  combo: { name: 'El Combo Grasiento', short: 'COMBO', tag: 'Menú de comida rápida con mucha grasa', ui: '#ff3d2e', scale: 1.06, weight: 1.08, power: 1, greasy: true,
    skin: 0xf0b07c, prof: [[2.05, 0], [2.6, 0.1], [2.95, 0.26], [2.85, 0.42], [2.6, 0.56], [2.6, 0.66], [2.4, 0.78], [1.5, 0.9], [0.9, 1]], belly: 1.2, chest: 0.85, wx: 1.2, wz: 1.0,
    special: { name: 'Ráfaga de Papas Fritas', kind: 'proj', proj: 'fries', dmg: 8, base: 5, growth: 0.11, speed: 28, fx: 0xffd23f }, shout: '¿LO QUIERES AGRANDADO?' },
  matambre: { name: 'El Matambre, el que se mata de hambre', short: 'MATAMBRE', tag: 'Siempre muerto de hambre · rápido y ligero', ui: '#c0392b', scale: 1.0, weight: 0.9, power: 1, hungry: true,
    skin: 0xc98a6a, prof: [[1.95, 0], [2.45, 0.1], [2.7, 0.26], [2.68, 0.42], [2.55, 0.56], [2.5, 0.66], [2.3, 0.78], [1.45, 0.9], [0.88, 1]], belly: 1.0, chest: 0.8, wx: 1.12, wz: 0.98,
    special: { name: 'Mordisco Hambriento', kind: 'dash', bite: true, heal: 6, dmg: 11, base: 7, growth: 0.13, speed: 30, frames: 18, fx: 0xc0392b }, shout: '¡TENGO HAMBREEE!' },
  panzaliento: { name: 'El Panzaliento', short: 'PANZALIENTO', tag: 'La panza más salida del mundo · rueda', ui: '#ff8c42', scale: 1.1, weight: 1.25, power: 1.12, roller: true,
    skin: 0xe0a47c, prof: [[2.2, 0], [2.85, 0.08], [3.15, 0.2], [3.1, 0.34], [2.75, 0.48], [2.35, 0.62], [2.2, 0.76], [1.45, 0.9], [0.9, 1]], belly: 3.2, chest: 0.4, wx: 1.22, wz: 1.18, armS: 0.62, bellyMul: 1.25,
    special: { name: 'Cañonazo de Panza', kind: 'cannon', dmg: 17, base: 10, growth: 0.18, speed: 24, frames: 30, fx: 0xff8c42 }, shout: '¡PANZAZO!' },
  borrachon: { name: 'El Lanzador Borrachón', short: 'BORRACHÓN', tag: 'Tambaleante · aplasta con un SLAM brutal', ui: '#8e44ad', scale: 1.08, weight: 1.15, power: 1.05, drunk: true,
    skin: 0xe8a68a, prof: [[2.05, 0], [2.6, 0.1], [2.9, 0.25], [2.85, 0.4], [2.65, 0.54], [2.65, 0.66], [2.45, 0.78], [1.5, 0.9], [0.92, 1]], belly: 1.15, chest: 0.9, wx: 1.2, wz: 1.0,
    special: { name: 'Slam Aplastador', kind: 'leap', slam: true, wave: 13, dmg: 20, base: 10, growth: 0.19, vx: 9, vy: 34, fx: 0x8e44ad }, bottle: { name: 'Botellazo', dmg: 8, base: 5, growth: 0.1, speed: 18 }, shout: '¡HIC! ¡TE APLASTO!' },
  pataleante: { name: 'El Pataleante Cascarrabias', short: 'PATALEANTE', tag: 'Niño muy gordo con chupetines · ¡muchas patadas!', ui: '#ff4fa0', scale: 0.86, weight: 0.95, power: 1, kid: true, rage: true, multiKick: true,
    skin: 0xf0a088, prof: [[2.05, 0], [2.6, 0.1], [2.9, 0.28], [2.85, 0.45], [2.65, 0.6], [2.45, 0.74], [2.05, 0.86], [1.3, 0.95], [0.85, 1]], belly: 1.2, chest: 0.4, wx: 1.15, wz: 1.0,
    special: { name: 'Pataleta Frenética', kind: 'frenzy', frames: 48, dmg: 3, base: 3, growth: 0.04, fx: 0xff4fa0 }, bottle: { proj: 'lolli', name: 'Chupetín Volador', dmg: 7, base: 5, growth: 0.1, speed: 22 }, shout: '¡NO ES JUSTOOO!' },
  sudor: { name: 'El Que Sudó', short: 'EL QUE SUDÓ', tag: 'Empapado en sudor · con su ratón comequeso', ui: '#29b6f6', scale: 1.06, weight: 1.1, power: 1, sweaty: true, slippery: true,
    skin: 0xe8a07a, prof: [[2.05, 0], [2.6, 0.1], [2.92, 0.25], [2.85, 0.4], [2.65, 0.54], [2.65, 0.66], [2.45, 0.78], [1.5, 0.9], [0.92, 1]], belly: 1.2, chest: 0.95, wx: 1.22, wz: 1.0,
    special: { name: 'Charco de Sudor', kind: 'proj', proj: 'sweat', trip: true, dmg: 7, base: 6, growth: 0.06, speed: 20, fx: 0x8fd8ff }, bottle: { proj: 'cheese', name: 'Ratón Comequeso', dmg: 6, base: 5, growth: 0.09, speed: 24 }, shout: '¡UF… QUÉ CALOR!' }
};
export const ROSTER_IDS = ['obesinator', 'roca', 'bacon', 'toro', 'budin', 'mostazo', 'carnicero', 'combo', 'matambre', 'panzaliento', 'borrachon', 'pataleante', 'sudor'];

function profR(prof, t) { let r = prof[0][0]; for (let i = 1; i < prof.length; i++) { if (t <= prof[i][1]) { const a = prof[i - 1], b = prof[i]; const k = (t - a[1]) / Math.max(1e-6, b[1] - a[1]); return a[0] + (b[0] - a[0]) * k; } r = prof[i][0]; } return r; }
export function makeSumo(id) {
  const C = CHARS[id], O = { prof: C.prof || DEF_PROF, creases: C.cake ? [0.5, 0.8] : [0.33, 0.585, 0.88], belly: C.belly, chest: C.chest, wx: C.wx, wz: C.wz };
  const root = new THREE.Group(), body = new THREE.Group(), inner = new THREE.Group();
  body.position.y = 2.6; inner.position.y = -2.6; root.add(body); body.add(inner);
  const T = textures();
  const FX = t => profR(O.prof, t) * O.wx, FZ = t => profR(O.prof, t) * O.wz + (t < 0.45 ? 0.75 * O.belly * Math.exp(-(((t - 0.22) / 0.2) ** 2)) : 0);
  const sk = C.cake ? new THREE.MeshPhysicalMaterial({ map: T.marble, roughness: 0.75, sheen: 0.3, sheenColor: new THREE.Color(0xfff0d0), vertexColors: true }) : skinMat(C.skin);
  if (C.sweaty) { sk.roughness = 0.12; sk.clearcoat = 1; sk.clearcoatRoughness = 0.02; sk.roughnessMap = null; }
  if (C.greasy) { sk.roughness = 0.22; sk.clearcoat = 1; sk.clearcoatRoughness = 0.04; sk.roughnessMap = null; }
  if (C.hungry) { sk.map = matambreTex(); sk.color.set(0xffffff); }
  const skL = sk.clone(); skL.vertexColors = false; if (C.cake) skL.map = T.marble; if (C.hungry) { skL.map = null; skL.color.set(C.skin); }
  const parts = { root, body, inner, sk };
  const tor = torso(O, sk); tor.position.y = 0.6; if (C.tall) tor.scale.y = C.tall; inner.add(tor); parts.torso = tor;
  const topY = 0.6 + H * (C.tall || 1), shY = 0.6 + H * 0.78 * (C.tall || 1);
  // mawashi
  const beltMat = cloth({ sudor: 0x1565c0, pataleante: 0x3fa9f5, panzaliento: 0xff8c42, borrachon: 0x5b2c83, carnicero: 0x26324f, combo: 0xffc400, matambre: 0x5a2a12, obesinator: 0x1b1b1f, roca: 0x16a457, bacon: 0xb3222f, toro: 0xe0457b, budin: 0x4a2a17, mostazo: 0xc62828 }[id], 0.88);
  if (id === 'bacon') { beltMat.map = T.usa; beltMat.color.set(0xffffff); }
  const belt = shell(O, beltMat, 0, 0.13, 0.05); belt.material.side = THREE.DoubleSide; belt.position.y = 0.6; belt.scale.y = C.tall || 1; inner.add(belt);
  inner.add(at(box(1.2, 1.1, 0.16, beltMat), 0, 0.3, FZ(0.02) + 0.05), at(box(1.0, 0.7, 4.2, beltMat), 0, 0.45, 0), at(box(0.9, 0.55, 0.3, beltMat), 0, 0.9, -FZ(1) - 0.05));
  const skF = sk.clone(); skF.vertexColors = false;
  // ---------- grasa extra: cuello grueso, papada, tetillas, rollos laterales y de espalda, panza colgante ----------
  {
    const neck = sph(1.15, skL, 32, 20); neck.scale.set(1.35 * C.wx, 0.75, 1.2 * C.wz); neck.position.set(0, topY - 0.15, 0.05); inner.add(neck);
    const chin = sph(0.75, skL, 28, 18); chin.scale.set(1.35, 0.62, 1.05); chin.position.set(0, topY - 0.05, 0.75); inner.add(chin);
    const chin2 = sph(0.6, skL, 24, 16); chin2.scale.set(1.3, 0.55, 1); chin2.position.set(0, topY - 0.45, 0.95); inner.add(chin2);
    if (!C.cake) for (const s of [-1, 1]) { const pec = sph(1.0, skF, 32, 22); pec.scale.set(1.15 * C.wx * 0.85, 0.72, 0.8); pec.position.set(s * 1.05 * C.wx, 0.6 + H * 0.66 * (C.tall || 1), FZ(0.64) * 0.72); inner.add(pec);
      const nip = sph(0.12, skL, 10, 8); nip.position.set(s * 1.1 * C.wx, pec.position.y - 0.2, pec.position.z + 0.78); inner.add(nip); }
    // rollos laterales (michelines) apilados
    for (const [t, rr, sag] of [[0.3, 1.05, 0.1], [0.45, 1.0, 0.05], [0.58, 0.9, 0]]) for (const s of [-1, 1]) { const roll = sph(rr, skF, 28, 18); roll.scale.set(0.62, 0.55, 1.55 * C.wz); roll.position.set(s * (FX(t) + 0.05), 0.6 + H * t * (C.tall || 1) - sag, -0.15); roll.rotation.x = 0.08; inner.add(roll); }
    // rollos de espalda apilados
    for (const [t, w] of [[0.36, 1], [0.5, 0.95], [0.64, 0.85], [0.77, 0.7]]) { const bk = sph(1.0, skF, 32, 18); bk.scale.set(2.35 * C.wx * w, 0.5, 0.95); bk.position.set(0, 0.6 + H * t * (C.tall || 1), -FZ(t) * 0.78); inner.add(bk); }
    // panza colgante hasta las rodillas
    const hang = sph(1.0, skF, 48, 32); const hb = C.bellyMul || 1; hang.scale.set(2.25 * C.wx * hb, 1.25 + 0.25 * (hb - 1), 1.55 * C.wz * hb); hang.position.set(0, 1.35 - 0.25 * (hb - 1), FZ(0.2) * 0.62); inner.add(hang);
    const under = sph(1.0, skF, 32, 20); under.scale.set(2.0 * C.wx, 0.7, 1.6 * C.wz); under.position.set(0, 1.05, 0.2); inner.add(under);
  }
  // cabeza
  const head = makeHead(skL, { hair: !C.cake && id !== 'roca' }); head.scale.setScalar(C.kid ? 1.55 : 0.98); head.position.set(0, topY + (C.kid ? 0.75 : 0.18), 0.2); inner.add(head); parts.head = head; parts.face = head.userData.face;
  // brazos y piernas
  const legMat = id === 'roca' ? cloth(0x16a457, 0.4, { sheen: 1 }) : id === 'toro' ? metal(0xd6aa2a, 0.45) : id === 'obesinator' ? cloth(0x1d1d22, 0.7) : skL;
  const footMat = id === 'obesinator' ? glossy(0x111111, 0.3) : id === 'roca' ? glossy(0xe91e8c, 0.35) : id === 'toro' ? glossy(0x0d0d0d, 0.2) : null;
  const legB = makeLeg(legMat, footMat), legF = makeLeg(legMat, footMat); legB.position.set(1.25, 0, 0); legF.position.set(-1.25, 0, 0); inner.add(legB, legF);
  const armMatF = id === 'obesinator' ? metal(0xaeb8bf, 0.22) : id === 'toro' ? metal(0xd9ad2c, 0.35) : skL;
  const armMatB = id === 'toro' ? armMatF : skL;
  const sx = 1.92 * C.wx;
  const armB0 = 0; const armB = makeArm(armMatB, 1, O, id === 'toro' ? skL : null), armF = makeArm(armMatF, -1, O, id === 'toro' || id === 'obesinator' ? (id === 'toro' ? skL : armMatF) : null);
  armB.position.set(sx, shY, -0.1); armF.position.set(-sx, shY, -0.1); inner.add(armB, armF);
  if (C.armS) { for (const a of [armB, armF]) { a.scale.setScalar(C.armS); a.position.x *= 0.92; a.position.y += 0.3; } }
  Object.assign(parts, { armB, armF, legB, legF });
  // ---------- disfraces ----------
  if (id === 'obesinator') {
    const vest = shell(O, cloth(0x3b2418, 0.55, { metalness: 0.05 }), 0.5, 0.94, 0.07, 0.75, Math.PI * 2 - 1.5); vest.material.side = THREE.DoubleSide; vest.position.y = 0.6; inner.add(vest);
    const gl = glossy(0x050505, 0.08); const gg = at(box(0.9, 0.17, 0.12, gl), 0, 0.13, 0.58); head.add(gg);
    const eye = at(sph(0.07, new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff1010, emissiveIntensity: 3 }), 12, 10), -0.21, 0.13, 0.65); head.add(eye);
    head.add(at(sph(0.63, metal(0x9aa6ae, 0.3), 24, 16), 0.12, 0.02, -0.05, 0.75, 0.8, 0.85));
    for (const s of [-1, 1]) inner.add(at(sph(0.75, metal(0x8c979e, 0.32)), s * sx * 0.92, shY + 0.55, -0.1, 1, 0.55, 1)); // hombreras
    inner.add(at(box(0.7, 0.45, 0.12, metal(0xb5bec4, 0.2)), -0.75, shY - 0.3, 1.95));
    inner.add(at(sph(0.09, new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff2020, emissiveIntensity: 2.5 }), 10, 8), -0.6, shY - 0.3, 2.03));
    head.userData.face.eyes.forEach(e => e.visible = false);
  } else if (id === 'roca') {
    const mask = new THREE.MeshPhysicalMaterial({ color: 0xe91e8c, roughness: 0.35, sheen: 1, sheenColor: new THREE.Color(0xff9ad0) });
    head.add(at(sph(0.655, mask), 0, 0.02, 0, 0.97, 1.05, 1.01));
    const wm = glossy(0xffffff, 0.3); for (const s of [-1, 1]) head.add(at(sph(0.17, wm, 20, 14), s * 0.21, 0.13, 0.5, 1.2, 0.85, 0.5));
    const tr = mesh(new THREE.TorusGeometry(0.66, 0.035, 8, 40, Math.PI), glossy(0xffd400, 0.3)); tr.rotation.set(0, Math.PI / 2, 0); at(tr, 0, 0.05, 0); head.add(tr);
    head.add(at(box(0.08, 0.5, 0.05, glossy(0xffd400, 0.3)), 0, 0.42, 0.52));
    const capeG = new THREE.PlaneGeometry(4.6, 4.8, 14, 14); capeG.translate(0, -2.4, 0);
    const cape = new THREE.Mesh(capeG, new THREE.MeshPhysicalMaterial({ color: 0xd8146f, roughness: 0.45, sheen: 1, sheenColor: new THREE.Color(0xff80c0), side: THREE.DoubleSide }));
    cape.castShadow = true; cape.position.set(0, shY + 0.6, -2.0); cape.rotation.x = 0.15; inner.add(cape); parts.cape = cape; cape.userData.base = capeG.attributes.position.array.slice();
    for (const a of [armB, armF]) a.add(at(cap(0.55, 0.25, glossy(0xffffff, 0.4)), 0.05 * (a === armB ? 1 : -1), -2.0, 0.17));
  } else if (id === 'bacon') {
    const capM = cloth(0xc62828, 0.75), wM = cloth(0xf2f2f2, 0.8), nM = cloth(0x1f2f7a, 0.7);
    const capTop = mesh(new THREE.SphereGeometry(0.66, 32, 16, 0, Math.PI * 2, 0, 1.45), capM); capTop.position.y = 0.12; head.add(capTop);
    head.add(at(mesh(new THREE.SphereGeometry(0.67, 32, 16, -0.8, 1.6, 0.2, 1.1), wM), 0, 0.12, 0));
    const brim = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 32, 1, false, -1.3, 2.6), nM); brim.position.set(0, 0.2, 0.42); brim.scale.set(1, 1, 1.15); head.add(brim);
    head.add(at(sph(0.06, wM, 8, 6), 0, 0.78, 0));
    const bm = new THREE.MeshStandardMaterial({ map: T.bacon, roughness: 0.55 });
    for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push(new THREE.Vector3(s * (1.1 + Math.sin(k * 9) * 0.12), shY + 0.75 - k * 2.6, -0.4 + k * 2.4 - k * k * 0.3)); }
      const strip = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.16, 6), bm); strip.scale.set(1.1, 1, 1); inner.add(strip); }
    inner.add(at(box(0.95, 1.05, 0.17, nM), 0, 0.35, 1.74));
    for (let i = 0; i < 3; i++) inner.add(at(sph(0.07, wM, 8, 6), -0.25 + i * 0.25, 0.55, 1.83));
  } else if (id === 'toro') {
    const vel = cloth(0x141418, 0.6, { sheen: 1, sheenColor: new THREE.Color(0x555566) });
    head.add(at(box(1.15, 0.28, 0.75, vel), 0, 0.55, 0)); for (const s of [-1, 1]) head.add(at(sph(0.27, vel), s * 0.42, 0.75, 0));
    head.add(at(cap(0.06, 0.32, hairMat()), 0, -0.17, 0.6)); head.children[head.children.length - 1].rotation.z = Math.PI / 2;
    const gold = new THREE.MeshPhysicalMaterial({ color: 0xd9ad2c, metalness: 0.85, roughness: 0.32, clearcoat: 0.4 });
    const jacket = shell(O, gold, 0.55, 0.93, 0.08, 0.85, Math.PI * 2 - 1.7); jacket.material.side = THREE.DoubleSide; jacket.position.y = 0.6; jacket.scale.y = C.tall; inner.add(jacket);
    for (const s of [-1, 1]) inner.add(at(sph(0.62, gold), s * sx * 0.9, shY + 0.5, 0, 1.1, 0.55, 1.1));
    const mul = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.6, 6, 6).translate(0, -1.3, 0), new THREE.MeshPhysicalMaterial({ color: 0xd01616, roughness: 0.5, sheen: 1, sheenColor: new THREE.Color(0xff6060), side: THREE.DoubleSide }));
    mul.castShadow = true; mul.position.set(0, -0.2, 0.5); mul.rotation.y = Math.PI / 2; armF.userData.hand.add(mul); parts.muleta = mul;
  } else if (id === 'budin') {
    const glaze = new THREE.MeshPhysicalMaterial({ color: 0x5a2c10, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
    const top = mesh(new THREE.SphereGeometry(1.2, 40, 20, 0, Math.PI * 2, 0, 1.3), glaze); top.position.y = topY - 0.45; top.scale.set(1.0 * C.wx, 0.75, 1.0); inner.add(top);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, l = 0.35 + (i * 37 % 10) / 14; const d = cap(0.14, l, glaze); d.position.set(Math.sin(a) * 1.2 * C.wx, topY - 0.55 - l / 2, Math.cos(a) * 1.2); inner.add(d); }
    const cherry = glossy(0xc8101a, 0.1); inner.add(at(sph(0.32, cherry), 0, topY + 0.5, 0));
    const stem = cap(0.04, 0.5, cloth(0x3b5a1a, 0.6)); stem.position.set(0.1, topY + 0.95, 0); stem.rotation.z = -0.4; inner.add(stem);
    head.position.set(0, topY - 0.05, 0.9); head.scale.setScalar(1.0);
  } else if (id === 'mostazo') {
    const bun = new THREE.MeshPhysicalMaterial({ color: 0xc9853c, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 });
    const bunTop = mesh(new THREE.SphereGeometry(0.78, 32, 16, 0, Math.PI * 2, 0, 1.5), bun); bunTop.position.y = 0.25; bunTop.scale.set(1, 0.75, 1); head.add(bunTop);
    const ses = glossy(0xfff3d6, 0.4); for (let i = 0; i < 14; i++) { const a = i * 2.4, b = 0.35 + (i % 4) * 0.18; const s0 = sph(0.045, ses, 8, 6); s0.scale.set(1, 0.5, 1.6); s0.position.set(Math.sin(a) * Math.sin(b) * 0.78, 0.25 + Math.cos(b) * 0.58, Math.cos(a) * Math.sin(b) * 0.78); head.add(s0); }
    const gold = metal(0xf0c040, 0.25); const ring = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 24, 1, true), gold); ring.material.side = THREE.DoubleSide; ring.position.y = 0.88; head.add(ring);
    for (let i = 0; i < 6; i++) { const c = mesh(new THREE.ConeGeometry(0.07, 0.22, 8), gold); const a = i / 6 * Math.PI * 2; c.position.set(Math.sin(a) * 0.34, 1.05, Math.cos(a) * 0.34); head.add(c); }
    const ch = new THREE.MeshPhysicalMaterial({ color: 0xff9a1c, roughness: 0.3, clearcoat: 0.5, sheen: 0.3 });
    const cheese = shell(O, ch, 0.72, 0.9, 0.09); cheese.material.side = THREE.DoubleSide; cheese.position.y = 0.6; cheese.scale.y = C.tall; inner.add(cheese);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.2, l = 0.3 + (i * 53 % 10) / 12; const d = cap(0.11, l, ch); d.position.set(Math.sin(a) * 2.0 * C.wx * 0.95, shY - 0.25 - l / 2, Math.cos(a) * 1.95); inner.add(d); }
    const mus = glossy(0xffe11a, 0.25); const pts = []; for (let i = 0; i <= 30; i++) { const k = i / 30; pts.push(new THREE.Vector3((k - 0.5) * 3.2, 0.6 + 2.0 * (C.tall || 1) + Math.sin(k * 18) * 0.18, 2.2)); }
    inner.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.07, 6), mus));
    const dirt = cloth(0x3b2a12, 0.95); for (let i = 0; i < 8; i++) { const d = sph(0.12 + (i % 3) * 0.05, dirt, 8, 6); d.scale.set(1, 1, 0.3); d.position.set(-1.4 + (i * 0.43) % 2.8, 1.1 + (i * 0.71) % 1.4, 2.25 - (i % 3) * 0.12); inner.add(d); }
    const let0 = mesh(new THREE.TorusGeometry(0.75, 0.14, 8, 40), cloth(0x4caf2a, 0.6)); let0.rotation.x = Math.PI / 2; let0.position.set(0, topY + 0.05, 0.12); let0.scale.set(1, 1.1, 0.6); inner.add(let0);
  }
  else if (id === 'carnicero') {
    const white = cloth(0xfafafa, 0.8);
    const apron = shell(O, white, 0.02, 0.7, 0.12, -1.25, 2.5); apron.material.side = THREE.DoubleSide; apron.position.y = 0.6; inner.add(apron);
    const strap = mesh(new THREE.TorusGeometry(1.25, 0.09, 8, 40, Math.PI), white); strap.position.set(0, shY + 0.15, 0.6); strap.rotation.x = -0.35; inner.add(strap);
    const band = mesh(new THREE.TorusGeometry(0.66, 0.09, 10, 40), cloth(0xffffff, 0.75)); band.rotation.x = Math.PI / 2 - 0.25; band.position.set(0, 0.28, 0.02); head.add(band);
    const dot = mesh(new THREE.CircleGeometry(0.13, 20), cloth(0xd81e2a, 0.7)); dot.position.set(0, 0.36, 0.665); head.add(dot);
    for (const s of [-1, 1]) { const tail = box(0.1, 0.42, 0.04, cloth(0xffffff, 0.75)); tail.position.set(s * 0.12, 0.08, -0.66); tail.rotation.z = s * 0.4; head.add(tail); }
    const mus = cap(0.06, 0.34, hairMat()); mus.rotation.z = Math.PI / 2; mus.position.set(0, -0.17, 0.6); head.add(mus);
    const knife = new THREE.Group(); const plast = new THREE.MeshPhysicalMaterial({ color: 0xf8f8f8, roughness: 0.35, clearcoat: 0.6, transparent: true, opacity: 0.92 });
    const blade = box(0.14, 1.9, 0.5, plast); blade.position.y = 1.35; knife.add(blade); const tip = mesh(new THREE.ConeGeometry(0.28, 0.5, 3), plast); tip.scale.set(0.5, 1, 1); tip.position.y = 2.5; knife.add(tip);
    const hdl = box(0.2, 0.75, 0.3, new THREE.MeshPhysicalMaterial({ color: 0xff7ab8, roughness: 0.3, clearcoat: 0.8 })); hdl.position.y = 0.15; knife.add(hdl);
    knife.rotation.x = Math.PI / 2; knife.position.set(0, -0.1, 0.2); armF.userData.hand.add(knife); parts.knife = knife;
  } else if (id === 'combo') {
    const red = new THREE.MeshPhysicalMaterial({ color: 0xe02a1e, roughness: 0.4, clearcoat: 0.4 });
    const boxH = mesh(new THREE.CylinderGeometry(0.62, 0.48, 0.7, 4, 1, true), red); boxH.material.side = THREE.DoubleSide; boxH.rotation.y = Math.PI / 4; boxH.position.y = 0.72; head.add(boxH);
    const m2 = mesh(new THREE.CircleGeometry(0.16, 20), cloth(0xffd23f, 0.6)); m2.position.set(0, 0.72, 0.38); head.add(m2);
    const fry = new THREE.MeshStandardMaterial({ color: 0xf6c445, roughness: 0.55 });
    for (let i = 0; i < 14; i++) { const f = box(0.09, 0.75 + (i % 3) * 0.12, 0.09, fry); f.position.set(-0.32 + (i % 5) * 0.16, 1.15 + (i % 3) * 0.05, -0.25 + Math.floor(i / 5) * 0.22); f.rotation.z = (i % 4 - 1.5) * 0.12; head.add(f); }
    const cup = new THREE.Group(); cup.add(mesh(new THREE.CylinderGeometry(0.42, 0.32, 1.1, 20), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.4, clearcoat: 0.5 })));
    cup.add(at(mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.3, 20), red), 0, 0.1, 0)); cup.add(at(mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 20), cloth(0xdddddd, 0.5)), 0, 0.58, 0));
    const st = cap(0.04, 0.8, cloth(0xff3d2e, 0.4)); st.position.set(0.08, 1.0, 0); st.rotation.z = 0.25; cup.add(st); cup.position.set(0, -0.2, 0.35); armB.userData.hand.add(cup);
    const ket = new THREE.MeshPhysicalMaterial({ color: 0xc8101a, roughness: 0.15, clearcoat: 1 }), mus = new THREE.MeshPhysicalMaterial({ color: 0xf2c200, roughness: 0.15, clearcoat: 1 });
    [[-0.9, 1.6, ket], [0.6, 2.1, mus], [0.2, 1.2, ket], [-0.3, 2.6, mus], [1.1, 1.4, mus], [-1.2, 2.3, ket]].forEach(([x, y, mt]) => { const d = sph(0.28, mt, 14, 10); d.scale.set(1.2, 0.8, 0.3); d.position.set(x * C.wx, 0.6 + y, 2.1 + (y < 1.7 ? 0.35 : 0)); inner.add(d); });
    for (let i = 0; i < 5; i++) { const d = sph(0.09, new THREE.MeshPhysicalMaterial({ color: 0xfff6c0, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.7 }), 10, 8); d.position.set(-1 + i * 0.5, 3.2 + (i % 2) * 0.4, 1.9); inner.add(d); }
  } else if (id === 'matambre') {
    const bib = new THREE.Mesh(new THREE.CircleGeometry(1.25, 3), new THREE.MeshStandardMaterial({ map: bibTex(), roughness: 0.85, side: THREE.DoubleSide }));
    bib.rotation.z = -Math.PI / 2; bib.position.set(0, topY - 0.6, 1.25); bib.rotation.x = -0.25; inner.add(bib);
    const drool = cap(0.05, 0.35, new THREE.MeshPhysicalMaterial({ color: 0xcfefff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.7 })); drool.position.set(0.12, -0.5, 0.58); head.add(drool); parts.drool = drool;
    const tongue = sph(0.08, cloth(0xd9506a, 0.5), 10, 8); tongue.scale.set(1.2, 0.5, 1); tongue.position.set(0, -0.36, 0.56); head.add(tongue);
    const steel = metal(0xd5dadf, 0.2);
    const fork = new THREE.Group(); fork.add(at(box(0.08, 1.4, 0.08, steel), 0, 0.7, 0)); for (let i = 0; i < 3; i++) fork.add(at(box(0.04, 0.4, 0.04, steel), -0.1 + i * 0.1, 1.55, 0)); fork.rotation.x = Math.PI / 2; fork.position.set(0, -0.1, 0.2); armF.userData.hand.add(fork);
    const knife = new THREE.Group(); knife.add(at(box(0.08, 0.6, 0.12, cloth(0x5a3a1a, 0.6)), 0, 0.2, 0)); knife.add(at(box(0.03, 1.1, 0.22, steel), 0, 1.05, 0)); knife.rotation.x = Math.PI / 2; knife.position.set(0, -0.1, 0.2); armB.userData.hand.add(knife);
    for (const e of head.userData.face.eyes) e.scale.set(1.1, 1.25, 1);
  }
  else if (id === 'panzaliento') {
    const nav = sph(0.2, cloth(0x6a3420, 0.8), 16, 12); nav.scale.set(1, 1.3, 0.5); nav.position.set(0, 0.6 + H * 0.2, 0); inner.add(nav); parts.navel = nav;
    // coloca el ombligo sobre la superficie frontal de la barriga
    const ray = new THREE.Raycaster(new THREE.Vector3(0, nav.position.y, 10), new THREE.Vector3(0, 0, -1)); tor.updateMatrixWorld(true); const hitp = ray.intersectObject(tor)[0]; if (hitp) nav.position.z = hitp.point.z - 0.06; else nav.position.z = 3;
    const hb = mesh(new THREE.TorusGeometry(0.66, 0.07, 8, 40), cloth(0xff8c42, 0.7)); hb.rotation.x = Math.PI / 2 - 0.2; hb.position.y = 0.2; head.add(hb);
  } else if (id === 'borrachon') {
    const red = new THREE.MeshPhysicalMaterial({ color: 0xff3b4a, roughness: 0.45, sheen: 0.5, transparent: true, opacity: 0.7 });
    for (const s of [-1, 1]) { const ch = sph(0.2, red, 16, 12); ch.scale.set(1.2, 0.8, 0.4); ch.position.set(s * 0.34, -0.12, 0.5); head.add(ch); }
    const nose = sph(0.15, new THREE.MeshPhysicalMaterial({ color: 0xff2a3a, roughness: 0.3, clearcoat: 0.6 }), 16, 12); nose.position.set(0, -0.04, 0.66); head.add(nose);
    for (const e of head.userData.face.eyes) e.scale.y = 0.55;
    const bottle = new THREE.Group(); const glass = new THREE.MeshPhysicalMaterial({ color: 0x2e8b3a, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.8 });
    bottle.add(mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 16), glass)); bottle.add(at(mesh(new THREE.CylinderGeometry(0.1, 0.26, 0.5, 16), glass), 0, 0.68, 0));
    bottle.add(at(mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.35, 16), cloth(0xf3e2b0, 0.6)), 0, 0, 0)); bottle.position.set(0, 0.2, 0.3); armB.userData.hand.add(bottle); parts.bottle = bottle;
    const tie = mesh(new THREE.TorusGeometry(0.66, 0.06, 8, 40), cloth(0xd32f2f, 0.7)); tie.rotation.x = Math.PI / 2 + 0.35; tie.rotation.z = 0.3; tie.position.y = 0.3; head.add(tie);
  }
  else if (id === 'pataleante') {
    head.scale.setScalar(1.75); head.position.y = topY + 0.85;
    for (const s of [-1, 1]) { const ch = sph(0.3, skL, 20, 14); ch.position.set(s * 0.36, -0.2, 0.36); head.add(ch); const blush = sph(0.17, new THREE.MeshPhysicalMaterial({ color: 0xff3b5a, roughness: 0.5, transparent: true, opacity: 0.75 }), 14, 10); blush.scale.set(1.2, 0.8, 0.4); blush.position.set(s * 0.4, -0.15, 0.62); head.add(blush); }
    head.children.filter(o => o.geometry && o.geometry.type === 'BoxGeometry' && Math.abs(o.position.y - 0.25) < 0.01).forEach(br => { br.scale.set(1.2, 2.2, 1.2); br.rotation.z *= -3.5; br.position.y = 0.2; });
    const swirl = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); const cols = ['#ff4fa0', '#ffd23f', '#3fa9f5', '#7dff7a']; for (let i = 0; i < 400; i++) { const a = i * 0.12, r = i * 0.32; g.fillStyle = cols[Math.floor(i / 25) % 4]; g.beginPath(); g.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 9, 0, 7); g.fill(); } });
    const lol = new THREE.Group(); const disc = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.22, 40), new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: swirl, roughness: 0.15, clearcoat: 1 })); disc.rotation.x = Math.PI / 2; disc.position.y = 2.2; lol.add(disc);
    lol.add(at(cap(0.07, 2.0, cloth(0xffffff, 0.5)), 0, 1.0, 0)); lol.rotation.x = Math.PI / 2 - 0.4; lol.position.set(0, -0.1, 0.2); armB.userData.hand.add(lol); parts.lolli = lol;
    const cap0 = mesh(new THREE.SphereGeometry(0.66, 24, 12, 0, Math.PI * 2, 0, 1.3), cloth(0x3fa9f5, 0.6)); cap0.position.y = 0.06; head.add(cap0);
    const prop = box(0.9, 0.04, 0.12, cloth(0xffd23f, 0.5)); prop.position.y = 0.72; head.add(prop); parts.prop = prop; head.add(at(cap(0.03, 0.12, cloth(0xff4fa0, 0.5)), 0, 0.66, 0));
  }
  else if (id === 'sudor') {
    const towel = mesh(new THREE.TorusGeometry(1.0, 0.28, 12, 40), cloth(0xffffff, 0.95)); towel.rotation.x = Math.PI / 2; towel.position.set(0, topY + 0.05, 0.1); towel.scale.set(1.15, 1, 0.9); inner.add(towel);
    for (const s of [-1, 1]) { const end = box(0.5, 1.2, 0.12, cloth(0xffffff, 0.95)); end.position.set(s * 0.55, topY - 0.6, 1.2); end.rotation.x = -0.3; inner.add(end); const stripe = box(0.52, 0.12, 0.13, cloth(0x29b6f6, 0.8)); stripe.position.set(s * 0.55, topY - 1.0, 1.32); stripe.rotation.x = -0.3; inner.add(stripe); }
    const drop = new THREE.MeshPhysicalMaterial({ color: 0xbfe9ff, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.75 });
    for (const [x, y, z] of [[0.45, 0.2, 0.5], [-0.5, 0.3, 0.45], [0.3, 0.45, 0.48], [-0.2, 0.5, 0.52]]) { const d = sph(0.06, drop, 10, 8); d.scale.set(0.8, 1.4, 0.6); d.position.set(x, y, z); head.add(d); }
    for (let i = 0; i < 10; i++) { const d = sph(0.12, drop, 10, 8); d.scale.set(0.7, 1.3, 0.4); const a = (i / 10) * 2.2 - 1.1; d.position.set(Math.sin(a) * 2.1 * C.wx, 1.2 + (i * 0.37) % 2.4, Math.cos(a) * 2.15); inner.add(d); }
    for (const e of head.userData.face.eyes) e.scale.y = 0.6;
    // ratón comequeso en el hombro
    const mouse = new THREE.Group(); const fur = cloth(0x9e9e9e, 0.85), pink = cloth(0xff9db0, 0.6);
    mouse.add(at(sph(0.32, fur, 16, 12), 0, 0.3, 0, 1, 0.9, 1.3)); mouse.add(at(sph(0.2, fur, 14, 10), 0, 0.5, 0.35));
    for (const s of [-1, 1]) { mouse.add(at(sph(0.13, pink, 12, 8), s * 0.15, 0.7, 0.3, 1, 1, 0.3)); mouse.add(at(sph(0.035, glossy(0x111111, 0.1), 8, 6), s * 0.08, 0.55, 0.53)); }
    mouse.add(at(sph(0.04, pink, 8, 6), 0, 0.48, 0.56));
    const tail = cap(0.025, 0.6, pink); tail.position.set(0, 0.25, -0.5); tail.rotation.x = 1.2; mouse.add(tail);
    const cheese = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 3), new THREE.MeshPhysicalMaterial({ color: 0xffc22a, roughness: 0.4, clearcoat: 0.3 })); cheese.rotation.x = Math.PI / 2; cheese.position.set(0.05, 0.4, 0.55); mouse.add(cheese);
    mouse.position.set(-sx * 0.9, shY + 0.55, 0.2); mouse.scale.setScalar(1.3); inner.add(mouse); parts.mouse = mouse;
  }
  // cabeza bien visible: más grande y apoyada arriba del cuerpo, por encima de la papada
  {
    const hs = C.kid ? 2.05 : 1.85; head.scale.setScalar(hs);
    head.position.y = topY + (C.kid ? 1.25 : 1.05);
    head.position.z = id === 'budin' ? 0.75 : 0.35;
    const fc = head.userData.face;
    // rasgos más marcados para que se lean a distancia
    if (fc) { for (const e of fc.eyes) e.scale.setScalar(1.35); if (fc.mouth) { fc.mouth.scale.set(1.5, 1.6, 1.2); } }
  }
  // vaso de jugo (para beber al ganar)
  const glass = new THREE.Group();
  glass.add(mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.7, 20, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.35, side: THREE.DoubleSide })));
  glass.add(mesh(new THREE.CylinderGeometry(0.27, 0.23, 0.55, 20), new THREE.MeshStandardMaterial({ color: 0xffc21a, emissive: 0xff9a00, emissiveIntensity: 0.5, roughness: 0.2 })));
  glass.position.set(0, -0.2, 0.5); glass.visible = false; armF.userData.hand.add(glass); parts.glass = glass;
  // escudo
  const shield = new THREE.Mesh(new THREE.SphereGeometry(3.4, 32, 20), new THREE.MeshStandardMaterial({ color: 0x66ccff, transparent: true, opacity: 0.3, emissive: 0x3399ff, emissiveIntensity: 0.6, depthWrite: false }));
  shield.position.y = 2.6; shield.visible = false; root.add(shield); parts.shield = shield;
  root.scale.setScalar(C.scale); root.userData.scale = C.scale;
  const mats = new Set(); root.traverse(o => { if (o.material && o !== shield) mats.add(o.material); }); parts.mats = [...mats]; for (const mt of parts.mats) { if (mt.envMapIntensity !== undefined) mt.envMapIntensity = 0.75; if (mt.emissive && !(mt.emissiveIntensity > 1.5)) { mt.userData.e0 = mt.emissive.getHex(); mt.userData.ei0 = mt.emissiveIntensity; } }
  parts.C = C; parts.id = id; parts.jig = 0;
  return parts;
}

// ---------- Animación procedural ----------
const lerp = (a, b, k) => a + (b - a) * k;
export function poseSumo(m, P, dt) {
  const t = P.t, C = m.C, s = m.root.userData.scale;
  m.root.scale.set(P.facing < 0 ? -s : s, s, s); m.root.rotation.y = (P.facing < 0 ? -1 : 1) * (Math.PI / 2 - 0.5);
  if (P.state === 'vpose') m.root.rotation.y = (P.facing < 0 ? -1 : 1) * 0.42; // pose de victoria: casi de frente a la cámara
  m.jig = m.jig * Math.pow(0.02, dt) + (P.impact || 0);
  const j = Math.sin(t * 7) * (0.012 + m.jig * 0.08) + Math.sin(t * 2.2) * 0.008;
  m.torso.scale.set(1 + j, (C.tall || 1) * (1 - j * 0.9), 1 + j * 1.2);
  let bodyY = 2.6, lean = 0, roll = 0, spin = 0, aF = [0.0, 0, -0.42], aB = [0.0, 0, 0.42], lF = 0, lB = 0, lFz = 0;
  const st = P.state, k = P.k || 0;
  if (st === 'walk') { const ph = t * 5.2; roll = Math.sin(ph) * 0.09; bodyY += Math.abs(Math.sin(ph)) * 0.18; lF = Math.max(0, Math.sin(ph)) * 0.55; lB = Math.max(0, -Math.sin(ph)) * 0.55; aF[0] = Math.sin(ph) * 0.25; aB[0] = -Math.sin(ph) * 0.25; }
  else if (st === 'idle') { bodyY += Math.sin(t * 2.4) * 0.05; aF[2] = -0.42 - Math.sin(t * 2.4) * 0.03; }
  else if (st === 'air') { lF = 0.6; lB = 0.4; aF = [-0.6, 0, -1.0]; aB = [-0.4, 0, 1.0]; lean = P.vy > 0 ? -0.1 : 0.12; }
  else if (st === 'shield') { bodyY -= 0.25; aF = [-1.2, 0, -0.2]; aB = [-1.1, 0, 0.2]; lean = 0.08; }
  else if (st === 'punch') { const e = k < 0.3 ? k / 0.3 : 1 - (k - 0.3) / 0.7; aF = [lerp(0.3, -1.55, e), 0, lerp(-0.42, -0.05, e)]; lean = 0.18 * e; roll = -0.05 * e; }
  else if (st === 'kick') { const up = k < 0.45 ? k / 0.45 : Math.max(0, 1 - (k - 0.45) * 6); lF = up * 1.9; lFz = up * 0.6; roll = up * 0.22; aF = [-0.5 * up, 0, -0.9 * up - 0.42]; aB = [-0.4 * up, 0, 0.9 * up + 0.42]; bodyY += up * 0.2; }
  else if (st === 'airkick') { lF = 0.2; lB = 0.2; aF = [-2.6, 0, -0.3]; aB = [-2.6, 0, 0.3]; lean = 0.25; }
  else if (st === 'dash') { lean = 0.55; aF = [-1.5, 0, -0.2]; aB = [-1.5, 0, 0.2]; const ph = t * 14; lF = Math.max(0, Math.sin(ph)) * 0.5; lB = Math.max(0, -Math.sin(ph)) * 0.5; }
  else if (st === 'slide') { lean = 1.35; bodyY -= 1.2; aF = [-2.9, 0, -0.2]; aB = [-2.9, 0, 0.2]; }
  else if (st === 'leap') { lean = P.vy > 0 ? -0.2 : 0.7; aF = [-2.8, 0, -0.3]; aB = [-2.8, 0, 0.3]; lF = 0.5; lB = 0.5; }
  else if (st === 'throw') { const e = k < 0.45 ? k / 0.45 : 1; aF = [lerp(-2.6, -1.4, Math.max(0, (k - 0.45) / 0.3)), 0, -0.3]; lean = k < 0.45 ? -0.15 : 0.2; if (k < 0.45) aF[0] = lerp(0, -2.8, e); }
  else if (st === 'up') { spin = t * 16; aF = [-3.0, 0, -0.2]; aB = [-3.0, 0, 0.2]; lF = 0.3; lB = 0.3; }
  else if (st === 'helpless') { roll = Math.sin(t * 9) * 0.2; aF = [-2.4, 0, -0.9]; aB = [-2.4, 0, 0.9]; }
  else if (st === 'hit') { lean = -0.35; aF = [-1.5, 0, -1.2]; aB = [-1.5, 0, 1.2]; roll = Math.sin(t * 30) * 0.08; }
  else if (st === 'tumble') { spin = 0; roll = t * 9; aF = [-2.2, 0, -1.4]; aB = [-2.2, 0, 1.4]; lF = 0.8; lB = 0.8; }
  else if (st === 'land') { bodyY -= 0.45 * (1 - k); aF[2] = -0.9; aB[2] = 0.9; }
  else if (st === 'win') { const b = Math.abs(Math.sin(t * 4)); bodyY += b * 0.6; aF = [-2.9, 0, -0.5]; aB = [-2.9, 0, 0.5]; }
  else if (st === 'throwglass') { const e = Math.min(1, (P.vt || 0)); aF = [-1.2 - 0.6 * Math.sin(t * 3), 0, -0.2]; lean = 0.25; }
  else if (st === 'vpose') {
    const id = m.id, b = Math.abs(Math.sin(t * 4)), w = Math.sin(t * 5);
    if (id === 'carnicero') { const sw = Math.sin(t * 9); aF = [-1.6 + sw * 1.1, 0, -0.9 - sw * 0.6]; aB = [-0.4, 0, 1.1]; lean = sw * 0.1; roll = sw * 0.06; }
    else if (id === 'roca') { aF = [-0.5, 0, -2.5]; aB = [-0.5, 0, 2.5]; lean = -0.22; bodyY += b * 0.25; m.inner.scale.x *= 1.06; m.inner.scale.z *= 1.06; }
    else if (id === 'panzaliento') { const sl = Math.abs(Math.sin(t * 11)); aF = [-1.25, 0, 0.55 - sl * 0.25]; aB = [-1.25, 0, -0.55 + sl * 0.25]; m.inner.scale.z *= 1 + 0.16 * sl; m.inner.scale.x *= 1 + 0.06 * sl; bodyY -= sl * 0.12; lean = 0.08; }
    else if (id === 'borrachon') { roll += Math.sin(t * 2.2) * 0.38; lean += Math.sin(t * 1.6) * 0.18; aF = [-2.6, 0, -0.9]; aB = [-0.2, 0, 1.6 + Math.sin(t * 3) * 0.4]; bodyY += Math.sin(t * 2.2) * 0.1; }
    else if (id === 'pataleante') { bodyY += b * 1.1; aF = [-3.1, 0, -0.6]; aB = [-3.1, 0, 0.6]; roll += Math.sin(t * 16) * 0.1; lF = b * 0.5; lB = (1 - b) * 0.5; if (m.prop) m.prop.rotation.y = 0; }
    else if (id === 'sudor') { const wp = Math.sin(t * 12); aF = [-2.7, 0, 1.25 + wp * 0.45]; aB = [-0.3, 0, 1.3]; lean = 0.05; if (m.mouse) { m.mouse.position.y += Math.abs(Math.sin(t * 10)) * 0.9; m.mouse.rotation.z = Math.sin(t * 10) * 0.45; } }
    else if (id === 'obesinator') { aF = [-1.6, 0, -1.35]; aB = [-3.0, 0, 0.15]; lean = 0.05; bodyY += b * 0.12; }
    else if (id === 'bacon') { aF = [-1.6, 0, -1.3]; aB = [-3.0, 0, 0.9]; bodyY += b * 0.4; roll = Math.sin(t * 6) * 0.08; }
    else if (id === 'toro') { aF = [-2.4, 0, -1.9 + w * 0.6]; aB = [-1.2, 0, 1.4]; lean = -0.18; bodyY += b * 0.3; }
    else if (id === 'budin') { aF = [-2.9, 0, -1.3]; aB = [-2.9, 0, 1.3]; m.inner.scale.x *= 1 + 0.08 * w; bodyY += b * 0.2; }
    else if (id === 'mostazo') { aF = [-2.8, 0, -1.2]; aB = [-2.8, 0, 1.2]; bodyY += b * 0.8; }
    else if (id === 'combo') { roll += w * 0.2; aF = [-2.2, 0, -1.6]; aB = [-2.2, 0, 1.6]; bodyY += b * 0.4; }
    else if (id === 'matambre') { aF = [-1.3, 0, 0.9]; aB = [-1.3, 0, -0.9]; lean = 0.2; bodyY -= 0.2 + b * 0.15; }
    else { bodyY += b * 0.6; aF = [-2.9, 0, -1.2]; aB = [-2.9, 0, 1.2]; }
  }

  else if (st === 'beam') { lean = 0.06; aF = [-0.2, 0, -0.7]; aB = [-0.2, 0, 0.7]; roll = Math.sin(t * 30) * 0.02; }
  else if (st === 'drink') { aF = [-2.3, 0, 0.35]; lean = -0.25 + Math.sin(t * 2) * 0.04; aB[2] = 0.7; }
  if (C.roller && (st === 'rollfwd' || st === 'rollspin' || st === 'cannon' || st === 'rollend')) {
    const dir = P.rolldir || 1;
    if (st === 'rollend') { bodyY -= 0.9 * (1 - k); lean = 0.3 * (1 - k); }
    else { bodyY = 2.2; lean = 0; roll = 0; spin = 0; m.body.rotation.z = -(P.rt ?? t) * (st === 'rollspin' ? 22 : 15) * dir; aF = [0.2, 0, -0.15]; aB = [0.2, 0, 0.15]; lF = 0.9; lB = 0.9; m.inner.scale.set(0.95, 0.95, 0.95); }
  } else if (m.body.rotation.z && st !== 'tumble') { m.body.rotation.z = lerp(m.body.rotation.z, roll, 0.3); }
  if (C.bellyBump && (st === 'punch' || st === 'kick')) { const e = st === 'punch' ? (k < 0.3 ? k / 0.3 : 1 - (k - 0.3) / 0.7) : (k < 0.45 ? k / 0.45 : Math.max(0, 1 - (k - 0.45) * 3)); lean = -0.35 * e; aF = [0.4 * e, 0, -0.9]; aB = [0.4 * e, 0, 0.9]; bodyY += st === 'kick' ? e * 0.8 : 0; m.torso.scale.z *= 1 + 0.18 * e; lF = 0; lFz = 0; }
  if (C.multiKick && (st === 'kick' || st === 'frenzy' || st === 'airkick')) { const ph = t * 38; lF = Math.max(0, Math.sin(ph)) * 1.5; lB = Math.max(0, -Math.sin(ph)) * 1.5; lFz = Math.abs(Math.sin(ph)) * 0.6; roll = Math.sin(ph) * 0.12; bodyY += Math.abs(Math.sin(t * 19)) * 0.5; aF = [-1.2, 0, -1.3]; aB = [-1.2, 0, 1.3]; }
  const an = P.anim;
  if (an && (st === 'punch' || st === 'kick')) {
    const ks = P.ks || 0.3, ka = P.ka || 0.5, we = k < ks ? k / ks : 0, pe = k < ks ? 0 : k <= ka ? 1 : Math.max(0, 1 - (k - ka) / Math.max(0.01, 1 - ka)), W = k < ks;
    switch (an) {
      case 'drill': aF = [W ? lerp(-0.4, 0.5, we) : lerp(-0.42, -1.55, pe), 0, -0.05]; if (pe > 0.9) roll = Math.sin(t * 60) * 0.05; lean = 0.15 * pe; break;
      case 'stomp': lF = W ? 1.8 * we : 0; bodyY -= 0.4 * pe; aF = [-1.8 * Math.max(we, pe * 0.5), 0, -0.9]; aB = [-1.8 * Math.max(we, pe * 0.5), 0, 0.9]; break;
      case 'chop': aF = [W ? -3.0 * we : lerp(-0.4, -1.1, pe), 0, -0.2]; lean = W ? -0.15 * we : 0.25 * pe; break;
      case 'grab': aF = [-1.5 * Math.max(we, pe), 0, -0.15]; aB = [-1.5 * Math.max(we, pe), 0, 0.15]; if (k > ka) { lean = -0.7 * pe; aF = [-3.0 * pe, 0, -0.2]; aB = [-3.0 * pe, 0, 0.2]; } break;
      case 'lasso': aF = W ? [-2.9, 0, -0.4 + Math.sin(t * 20) * 0.4] : [lerp(-0.4, -1.6, pe), 0, -0.1]; break;
      case 'hopstomp': aF = [-2.6, 0, -0.6]; aB = [-2.6, 0, 0.6]; lF = 0.9; lFz = 0.5; break;
      case 'thrust': aF = [W ? 0.6 * we : lerp(-0.4, -1.57, pe), 0, 0.05]; lean = 0.32 * pe; bodyY -= 0.3 * pe; break;
      case 'counter': aF = [-1.35, 0, -0.25]; aB = [-1.35, 0, 0.25]; lean = 0.05; roll = Math.sin(t * 6) * 0.06; break;
      case 'belly': lean = W ? 0.15 * we : -0.45 * pe; aF = [0.6, 0, -0.9]; aB = [0.6, 0, 0.9]; m.torso.scale.z *= 1 + 0.3 * pe; m.torso.scale.x *= 1 + 0.1 * pe; break;
      case 'pour': aF = [W ? -2.0 * we : -1.0, 0, -0.2]; lean = 0.2 * pe; break;
      case 'squirt': aF = [-1.5 * Math.max(we, pe) - 0.2, 0, -0.15]; break;
      case 'slash2': aF = [W ? -2.6 * we : lerp(-0.4, (Math.floor(t * 12) % 2 ? -2.2 : -0.9), pe), 0, -0.3]; break;
      case 'mallet': aF = [W ? -3.1 * we : lerp(-0.4, -0.9, pe), 0, -0.15]; aB = [aF[0], 0, 0.15]; lean = W ? -0.25 * we : 0.4 * pe; break;
      case 'tray': aF = [-1.5, 0, W ? 0.9 * we : lerp(-0.42, -1.5, pe)]; roll = 0.1 * pe; break;
      case 'shake': if (W) { aF = [-1.2 + Math.sin(t * 40) * 0.3, 0, -0.4]; aB = [-1.2 + Math.cos(t * 40) * 0.3, 0, 0.4]; } else aF = [-2.0 * pe - 0.4, 0, -0.2]; break;
      case 'fork': aF = [W ? 0.4 * we : lerp(-0.3, -1.55, pe), 0, -0.05]; lean = 0.12 * pe; break;
      case 'sweep': bodyY -= 0.9 * Math.max(we, pe); lFz = 1.6 * pe; lF = 0.25 * pe; lean = -0.25 * pe; aF = [-0.6, 0, -0.9]; aB = [-0.6, 0, 0.9]; break;
      case 'lurch': lean = W ? -0.2 * we : 0.6 * pe; roll = Math.sin(t * 3) * 0.2; aF = [W ? -2.6 * we : -1.5 * pe, 0, -0.5]; break;
      case 'burp': { const q = Math.max(we, pe); lean = W ? -0.3 * we : 0.2 * pe; m.torso.scale.x *= 1 + 0.12 * q; m.torso.scale.z *= 1 + 0.12 * q; aF = [-0.3, 0, -0.8]; aB = [-0.3, 0, 0.8]; break; }
      case 'uppercut': aF = [W ? 0.5 * we : -3.0 * pe, 0, -0.2]; bodyY += 0.5 * pe; lean = -0.12 * pe; break;
      case 'towel': aF = [W ? -2.6 * we : -1.5 * pe, 0, W ? 0.6 : -0.1]; lean = W ? -0.15 * we : 0.15 * pe; break;
      case 'flop': lean = W ? -0.15 * we : 1.35 * pe; bodyY -= 1.2 * pe; aF = [-2.9 * pe, 0, -0.2]; aB = [-2.9 * pe, 0, 0.2]; break;
    }
  }
  if (m.prop) m.prop.rotation.y = t * 14;
  if (m.mouse) { m.mouse.visible = !P.mouseOut; m.mouse.rotation.x = Math.sin(t * 12) * 0.08; m.mouse.position.y = m.mouse.userData.y0 ?? (m.mouse.userData.y0 = m.mouse.position.y); m.mouse.position.y += Math.abs(Math.sin(t * 6)) * 0.08; }
  if (C.drunk && (st === 'idle' || st === 'walk')) { roll += Math.sin(t * 1.7) * 0.14; lean += Math.sin(t * 1.1) * 0.08; }
  if (st === 'dash' && C.special.roll) { lean = 0.4; }
  const sm = Math.min(1, dt * 18);
  // ---------- animación extra: resorte de la grasa, respiración, contoneo, anticipación y squash & stretch ----------
  if (!m.spr) { m.spr = { y: 0, v: 0, by: bodyY, st: st, ph: 0 }; }
  const sp = m.spr; const dtc = Math.min(dt, 1 / 30);
  let imp = (sp.by - bodyY) * 0.9;
  if (sp.st !== st) { if (st === 'land') imp += 0.55; if (st === 'hit' || st === 'tumble') imp += 0.7; if (st === 'punch' || st === 'kick' || st === 'dash' || st === 'leap') imp += 0.25; if (sp.st === 'air' && st !== 'air') imp += 0.3; }
  sp.by = bodyY; sp.st = st;
  sp.v += (-imp * 40 - sp.y * 70 - sp.v * 7.5) * dtc; sp.y += sp.v * dtc; sp.y = Math.max(-0.35, Math.min(0.35, sp.y));
  const breathe = st === 'idle' ? Math.sin(t * 2.4) : 0;
  let sq = sp.y;
  if (st === 'air') sq += P.vy > 2 ? 0.07 : P.vy < -8 ? 0.05 : 0;
  if (st === 'land') sq -= 0.16 * (1 - k);
  if (st === 'jumpprep') sq -= 0.1;
  const ix = 1 - sq * 0.55 + breathe * 0.018, iy = 1 + sq + breathe * 0.025;
  m.inner.scale.set(ix, iy, 1 - sq * 0.55 + breathe * 0.018);
  // rollos y panza: balanceo desfasado
  m.inner.rotation.z = lerp(m.inner.rotation.z || 0, st === 'walk' ? Math.sin(t * 5.2) * 0.05 : sp.y * 0.25, sm);
  if (st === 'walk') { roll += Math.sin(t * 5.2) * 0.05; bodyY += 0; m.body.position.x = Math.sin(t * 5.2) * 0.12; } else m.body.position.x = lerp(m.body.position.x, 0, sm);
  // anticipación (wind-up) y seguimiento en golpes
  if (st === 'punch' && !C.bellyBump && !P.anim) { if (k < 0.22) { const w = k / 0.22; aF = [lerp(0, 0.7, w), 0, lerp(-0.42, -0.7, w)]; lean = -0.12 * w; } else if (k < 0.45) { const w = (k - 0.22) / 0.23; aF = [lerp(0.7, -1.6, w), 0, lerp(-0.7, -0.05, w)]; lean = lerp(-0.12, 0.24, w); } else { const w = (k - 0.45) / 0.55; aF = [lerp(-1.6, -0.2, w * w), 0, lerp(-0.05, -0.42, w)]; lean = lerp(0.24, 0, w); } }
  if (st === 'kick' && !C.multiKick && !C.bellyBump && !P.anim) { if (k < 0.2) { const w = k / 0.2; lF = -0.0; lean = -0.14 * w; roll = -0.08 * w; bodyY -= 0.15 * w; } }
  if (st === 'throw') { lean += k < 0.45 ? -0.08 : 0.06; }
  if (st === 'win') { roll += Math.sin(t * 4) * 0.06; }
  if (st === 'hit') { m.inner.rotation.x = Math.sin(t * 26) * 0.05 * Math.min(1, (P.impact || 0) + 0.3); } else m.inner.rotation.x = lerp(m.inner.rotation.x || 0, 0, sm);
  m.body.position.y = lerp(m.body.position.y, bodyY, sm);
  m.body.rotation.x = lerp(m.body.rotation.x, lean, sm); m.body.rotation.z = st === 'tumble' ? roll : (C.roller && (st === 'rollfwd' || st === 'rollspin' || st === 'cannon')) ? m.body.rotation.z : lerp(m.body.rotation.z, roll, sm);
  m.body.rotation.y = st === 'up' ? spin : lerp(m.body.rotation.y, 0, sm);
  if (st === 'dash' && C.special.roll) m.body.rotation.x = t * 18;
  for (const [a, v] of [[m.armF, aF], [m.armB, aB]]) { a.rotation.x = lerp(a.rotation.x, v[0], sm); a.rotation.z = lerp(a.rotation.z, v[2], sm); }
  m.legF.position.y = lerp(m.legF.position.y, lF, sm); m.legB.position.y = lerp(m.legB.position.y, lB, sm); m.legF.position.z = lerp(m.legF.position.z, lFz, sm);
  m.glass.visible = st === 'drink'; if (m.muleta) m.muleta.visible = st !== 'drink';
  const f = m.face; if (f) { if (C.hungry && P.face !== 'hurt') P = { ...P, face: 'shout' }; if (m.drool) m.drool.scale.y = 1 + Math.sin(t * 3) * 0.3; const ey = P.face === 'hurt' ? 0.25 : P.face === 'happy' ? 0.5 : 1; f.eyes.forEach(e => e.scale.y = ey); f.mouth.scale.set(P.face === 'shout' ? 1.3 : 1, P.face === 'shout' ? 4 : P.face === 'hurt' ? 2 : 1, 1); }
  if (m.cape) { const a = m.cape.geometry.attributes.position, b = m.cape.userData.base; for (let i = 0; i < a.count; i++) { const y = b[i * 3 + 1], x = b[i * 3]; a.setZ(i, b[i * 3 + 2] - Math.sin(t * 4 + x * 0.8 - y * 0.6) * 0.18 * (-y / 4.8) - (P.vx ? Math.min(1, Math.abs(P.vx) / 10) : 0) * (-y) * 0.25); } a.needsUpdate = true; m.cape.geometry.computeVertexNormals(); }
  const fl = P.flash > 0 ? 0.6 : 0;
  for (const mt of m.mats) if (mt.emissive && mt.userData.e0 !== undefined) { if (fl) { mt.emissive.setHex(0xffffff); mt.emissiveIntensity = fl; } else { mt.emissive.setHex(mt.userData.e0); mt.emissiveIntensity = mt.userData.ei0; } }
  if (m.head) { const hb = Math.sin(t * (st === 'walk' ? 5.2 : 2.4)) * (st === 'walk' ? 0.12 : 0.05); m.head.position.y += (hb - (m.headBob || 0)); m.headBob = hb;
    let tilt = 0; if (st === 'hit' || st === 'tumble') tilt = -0.35; else if (st === 'punch' || st === 'kick' || st === 'throw' || st === 'rollfwd' || st === 'cannon') tilt = 0.18 * Math.sin(Math.min(1, k) * Math.PI); else if (st === 'win') tilt = -0.15;
    m.head.rotation.x = lerp(m.head.rotation.x, tilt, sm); m.head.rotation.z = lerp(m.head.rotation.z, st === 'walk' ? Math.sin(t * 5.2) * 0.08 : st === 'idle' ? Math.sin(t * 1.2) * 0.04 : 0, sm);
    if (st === 'punch' || st === 'kick' || st === 'throw' || st === 'dash' || st === 'leap' || st === 'frenzy' || st === 'rollfwd' || st === 'rollspin' || st === 'cannon') { const ff = m.face; if (ff && P.face !== 'hurt') { ff.mouth.scale.y = Math.max(ff.mouth.scale.y, 3); } }
  }
  m.shield.visible = !!P.shield; if (P.shield) { const sc = 0.55 + 0.45 * P.shield; m.shield.scale.setScalar(sc); m.shield.material.color.set(P.color || 0x66ccff); m.shield.material.emissive.set(P.color || 0x3399ff); }
}
