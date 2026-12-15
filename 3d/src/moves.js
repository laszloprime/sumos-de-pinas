// ===================== 02b · MOVIMIENTOS ÚNICOS DE CADA LUCHADOR =====================
// Fuente única para la clásica y la 3D: build.sh copia este archivo a 3d/src/moves.js.
// Unidades de la clásica (px y frames a 60 fps); la 3D las convierte. Cada luchador tiene su propia
// BOFETADA (punch), PISOTÓN (kick) y ESPECIAL (special); algunos además ↓+ESPECIAL (special2).
// Campos: startup/active/recovery, dmg, kb, stun, near/far (alcance desde el centro, px), back (golpea también detrás),
// y0/y1 (altura relativa a los pies), multi (golpes repetidos), lunge (avance), hop (salto), low (bloquear agachado),
// overhead (no se bloquea agachado), grab (no se bloquea), pull (atrae), launch (lanza hacia arriba), trip (derriba),
// slow (frames lento), root (frames pegado), dizzy (frames mareado), throwBack (suplex: lo tira detrás), heal, trap, proj.
export const MOVESET = {
  obesinator: {
    punch: { name: 'Puño Taladro', anim: 'drill', prop: 'drill', startup: 7, active: 15, recovery: 12, multi: 5, dmg: 3.5, far: 120, y0: -172, y1: -100, kb: 3, stun: 14, hs: 3, shake: 3, hitCol: '#c0c8cf' },
    kick: { name: 'Pisotón Hidráulico', anim: 'stomp', startup: 12, active: 4, recovery: 18, dmg: 9, back: 125, far: 125, y0: -45, y1: 0, low: true, kb: 8, stun: 20, hs: 5, shake: 8, wave: '#c0c8cf' },
    special: { name: 'Rayo Láser Ocular', kind: 'beam', startup: 16, active: 26, recovery: 18, multi: 6, dmg: 4, kb: 3, stun: 16, hs: 3, shake: 4, len: 640, y0: -200, y1: -150, fx: '#ff2a2a' },
    special2: { name: 'Puño Cohete', kind: 'proj', proj: 'rocket', startup: 10, recovery: 20, speed: 13, dmg: 11, kb: 12, stun: 22, hs: 7, shake: 7, fx: '#ff7a1a' }
  },
  roca: {
    punch: { name: 'Chop de Lucha', anim: 'chop', startup: 6, active: 4, recovery: 12, dmg: 8, far: 100, y0: -210, y1: -90, overhead: true, kb: 5, stun: 20, hs: 5, shake: 4, text: '¡CHOP!' },
    kick: { name: 'Suplex', anim: 'grab', startup: 7, active: 4, recovery: 26, dmg: 13, far: 85, y0: -170, y1: -30, grab: true, throwBack: true, kb: 6, stun: 34, hs: 9, shake: 12, text: '¡SUPLEX!' },
    special: { name: 'Plancha Voladora', kind: 'leap', startup: 12, vx: 8, vy: 14, dive: 0.95, recovery: 20, dmg: 16, kb: 11, stun: 26, hs: 8, shake: 8, fx: '#ffd400' }
  },
  bacon: {
    punch: { name: 'Lazo de Tocino', anim: 'lasso', prop: 'lasso', startup: 8, active: 5, recovery: 14, dmg: 6, near: 40, far: 185, y0: -160, y1: -105, pull: true, kb: 7, stun: 24, hs: 4, shake: 3, text: '¡VEN PA´CÁ!' },
    kick: { name: 'Pisotón Texano', anim: 'hopstomp', startup: 6, hop: 9, lunge: 4, active: 16, recovery: 10, dmg: 11, near: 0, far: 85, y0: -70, y1: 10, overhead: true, kb: 8, stun: 20, hs: 6, shake: 7 },
    special: { name: 'Tocino Bumerán', kind: 'proj', proj: 'bacon', ret: true, startup: 10, recovery: 22, speed: 11, dmg: 8, kb: 7, stun: 18, hs: 5, shake: 4, fx: '#ffd7a8' }
  },
  toro: {
    punch: { name: 'Estocada', anim: 'thrust', prop: 'sword', startup: 4, active: 3, recovery: 12, dmg: 7, near: 30, far: 165, y0: -152, y1: -118, kb: 5, stun: 16, hs: 4, shake: 3 },
    kick: { name: 'Capotazo', anim: 'counter', prop: 'cape', startup: 2, active: 24, recovery: 14, counter: true, dmg: 4, far: 105, y0: -170, y1: -20, kb: 4, stun: 14, hs: 3, shake: 2, cdmg: 10, text: '¡OLÉ!' },
    special: { name: 'Embestida con Cuernos', kind: 'dash', horns: true, startup: 11, active: 26, recovery: 24, speed: 10.5, dmg: 13, kb: 6, launch: 15, stun: 30, hs: 8, shake: 8, fx: '#ff3b3b' }
  },
  budin: {
    punch: { name: 'Panzazo Gelatina', anim: 'belly', startup: 7, active: 5, recovery: 14, dmg: 6, near: 10, far: 95, y0: -150, y1: -30, kb: 17, stun: 16, hs: 4, shake: 5, text: '¡BOING!' },
    kick: { name: 'Glaseado Pegajoso', anim: 'pour', prop: 'frosting', startup: 10, active: 6, recovery: 16, dmg: 4, near: 40, far: 160, y0: -40, y1: 0, low: true, slow: 150, kb: 1, stun: 12, hs: 3, shake: 2, trap: 'frost', trapX: 120, trapW: 70, trapLife: 320 },
    special: { name: 'Rebote Gelatinoso', kind: 'leap', slam: true, bounces: 3, startup: 10, vx: 6, vy: 12, dive: 0.1, recovery: 20, dmg: 8, kb: 9, stun: 22, hs: 6, shake: 8, fx: '#c89a64' }
  },
  mostazo: {
    punch: { name: 'Chorro de Mostaza', anim: 'squirt', prop: 'mustard', startup: 6, active: 1, recovery: 14, proj: 'mustard', speed: 14, life: 18, dmg: 5, kb: 2, stun: 26, hs: 4, shake: 2, text: '¡EN LOS OJOS!' },
    kick: { name: 'Pisotón de Cheddar', anim: 'stomp', startup: 9, active: 4, recovery: 16, dmg: 8, far: 120, y0: -45, y1: 0, low: true, root: 70, kb: 2, stun: 18, hs: 5, shake: 5, wave: '#ffb300', text: '¡PEGADO!' },
    special: { name: 'Hamburguesa Rebotona', kind: 'proj', proj: 'burger', arc: true, bounce: 2, startup: 14, recovery: 22, speed: 7, dmg: 10, kb: 8, stun: 20, hs: 5, shake: 5, fx: '#ff9f1c' }
  },
  carnicero: {
    punch: { name: 'Cachetada de Cuchillo', anim: 'slash2', prop: 'knife', startup: 3, active: 10, recovery: 10, multi: 5, dmg: 4, far: 110, y0: -175, y1: -100, kb: 4, stun: 14, hs: 3, shake: 2, hitCol: '#ffffff' },
    kick: { name: 'Ablandador de Carne', anim: 'mallet', prop: 'mallet', startup: 15, active: 4, recovery: 18, dmg: 14, far: 120, y0: -210, y1: 0, overhead: true, dizzy: 30, kb: 5, stun: 30, hs: 9, shake: 10, text: '¡TIERNITO!' },
    special: { name: 'Abanico de Nori', kind: 'proj', proj: 'nori', fan: [-2.4, 0, 1.6], startup: 12, recovery: 18, speed: 11, dmg: 5, kb: 6, stun: 16, hs: 4, shake: 3, fx: '#2e5a2e' }
  },
  combo: {
    punch: { name: 'Bandejazo', anim: 'tray', prop: 'tray', startup: 6, active: 6, recovery: 14, dmg: 7, back: 55, far: 125, y0: -190, y1: -80, kb: 10, stun: 17, hs: 5, shake: 5, text: '¡CLONC!' },
    kick: { name: 'Géiser de Gaseosa', anim: 'shake', prop: 'soda', startup: 12, active: 10, recovery: 12, dmg: 9, near: 60, far: 150, y0: -280, y1: 0, launch: 13, kb: 3, stun: 22, hs: 6, shake: 5, geyser: '#7a3a1a' },
    special: { name: 'Ráfaga de Papas Fritas', kind: 'proj', proj: 'fries', spray: 5, life: 30, startup: 12, recovery: 20, speed: 10, dmg: 3, kb: 3, stun: 12, hs: 2, shake: 2, fx: '#ffd23f' }
  },
  matambre: {
    punch: { name: 'Tenedorazo', anim: 'fork', prop: 'fork', startup: 2, active: 3, recovery: 7, dmg: 5, far: 105, y0: -155, y1: -110, kb: 3, stun: 12, hs: 3, shake: 2 },
    kick: { name: 'Barrida Hambrienta', anim: 'sweep', startup: 7, active: 5, recovery: 16, dmg: 8, far: 135, y0: -32, y1: 0, low: true, trip: true, kb: 4, stun: 32, hs: 5, shake: 5, text: '¡AL SUELO!' },
    special: { name: 'Mordisco Hambriento', kind: 'bite', heal: 4, bites: 3, startup: 8, vx: 10, vy: 8, recovery: 18, dmg: 4, kb: 3, stun: 18, hs: 5, shake: 4, fx: '#c0392b' }
  },
  panzaliento: {
    punch: { name: 'Rodada de Panza', kind: 'rollfwd', startup: 5, active: 12, recovery: 12, dmg: 8, kb: 8, stun: 17, hs: 4, shake: 4, speed: 7 },
    kick: { name: 'Rodada Giratoria', kind: 'rollspin', startup: 6, active: 26, recovery: 14, dmg: 4, kb: 5, stun: 14, hs: 3, shake: 3, multi: 9 },
    special: { name: 'Cañonazo de Panza', kind: 'cannon', startup: 12, active: 110, recovery: 20, speed: 13, dmg: 18, kb: 15, stun: 28, hs: 9, shake: 10, fx: '#ff8c42' }
  },
  borrachon: {
    punch: { name: 'Manotazo Mareado', anim: 'lurch', startup: 9, active: 6, recovery: 14, lunge: [3, 9], dmg: 9, far: 115, y0: -175, y1: -90, kb: 8, stun: 18, hs: 5, shake: 5 },
    kick: { name: 'Eructo ¡Hic!', anim: 'burp', startup: 10, active: 12, recovery: 14, dmg: 3, near: 30, far: 160, y0: -230, y1: -125, dizzy: 45, kb: 1, stun: 20, hs: 3, shake: 2, cloud: '#9be36b', text: '¡MAREADO!' },
    special: { name: 'Slam Aplastador', kind: 'leap', slam: true, startup: 10, vx: 5, vy: 21, dive: 0.15, recovery: 22, dmg: 20, kb: 14, stun: 30, hs: 10, shake: 15, fx: '#9b59b6' },
    special2: { name: 'Botellazo', kind: 'proj', proj: 'bottle', arc: true, startup: 10, recovery: 18, speed: 7, dmg: 9, kb: 6, stun: 16, hs: 5, shake: 4, fx: '#2e8b3a' }
  },
  pataleante: {
    punch: { name: 'Chupetinazo', anim: 'uppercut', prop: 'lolli', startup: 5, active: 5, recovery: 12, dmg: 7, far: 100, y0: -270, y1: -110, launch: 9, kb: 4, stun: 18, hs: 4, shake: 4 },
    kick: { name: 'Lluvia de Patadas', anim: 'kicks', startup: 8, active: 20, recovery: 12, multi: 5, dmg: 4, far: 116, y0: -70, y1: 0, kb: 4, stun: 14, hs: 3, shake: 3 },
    special: { name: 'Pataleta Frenética', kind: 'frenzy', startup: 6, active: 42, recovery: 14, multi: 6, dmg: 4, kb: 4, stun: 14, hs: 2, shake: 3, fx: '#ff4fa0' },
    special2: { name: 'Chupetín Volador', kind: 'proj', proj: 'lolli', arc: true, startup: 10, recovery: 18, speed: 8, dmg: 8, kb: 6, stun: 16, hs: 5, shake: 4, fx: '#ff4fa0' }
  },
  sudor: {
    punch: { name: 'Toallazo', anim: 'towel', prop: 'towel', startup: 8, active: 3, recovery: 12, dmg: 9, near: 95, far: 175, y0: -168, y1: -122, kb: 9, stun: 18, hs: 6, shake: 5, text: '¡CHASQUIDO!' },
    kick: { name: 'Panzazo Mojado', anim: 'flop', startup: 8, active: 14, recovery: 20, lunge: 7, dmg: 9, near: 0, far: 100, y0: -75, y1: 0, low: true, kb: 7, stun: 20, hs: 5, shake: 6, splash: '#8fd8ff' },
    special: { name: 'Charco de Sudor', kind: 'proj', proj: 'sweat', trip: true, toTrap: 45, trapW: 60, trapLife: 300, startup: 10, recovery: 18, speed: 8, dmg: 7, kb: 3, stun: 40, hs: 5, shake: 4, fx: '#8fd8ff' },
    special2: { name: 'Ratón Comequeso', kind: 'proj', proj: 'mouse', arc: true, startup: 8, recovery: 16, speed: 9, dmg: 7, kb: 5, stun: 18, hs: 4, shake: 3, fx: '#ffc22a' }
  }
};
