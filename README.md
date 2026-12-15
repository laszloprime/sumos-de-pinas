# 🍍 SUMOS DE PIÑAS
**La batalla por el último jugo** — juego de peleas 2D estilo Street Fighter, con los diseños originales de dibujos animados.

▶ **Jugar:** https://laszloprime.github.io/sumos-de-pinas/

## Modos (en la pantalla principal: MODO ◄ ► y ¡JUGAR!)
- **NORMAL:** 1 jugador contra la CPU. 5 combates: La Fiambrera → El Ultramercado → El Templo Final del Jugo. El jefe final es **EL OBESINATOR TERMINATOR**.
- **MULTIJUGADOR:** 2 jugadores en el mismo equipo, escenario a elegir.

## Controles
| | Mover | Saltar | Agachar / Bloquear | Bofetada | Pisotón | Especial |
|---|---|---|---|---|---|---|
| **Jugador 1** | A / D | W | S | F | G | H |
| **Jugador 2** | ← / → | ↑ | ↓ | K | L | Ñ (tecla ;) o J |

- **Móvil / tablet:** joystick en pantalla + botones BOF / PIS / ESP.
- **Mando:** hasta 2 mandos (stick o cruceta, X bofetada, A pisotón, B/Y especial, START).
- Gana quien gane 2 rondas. 99 segundos por ronda.

## Luchadores
EL OBESINATOR TERMINATOR · El Peso Roca · The Baconator · El Toro Loco · El Budín Marmolado · Mostazo Mc King

## Para modificarlo
Código en `src/*.js`; `./build.sh` genera el único `index.html` (sin dependencias). Todo está dibujado en código (canvas).

## Versiones

- **Clásica (2D, dibujos originales)**: https://laszloprime.github.io/sumos-de-pinas/
- **3D estilo Smash (Three.js)**: https://laszloprime.github.io/sumos-de-pinas/3d/

## Luchadores (13)

EL OBESINATOR TERMINATOR (jefe final), El Peso Roca, The Baconator, El Toro Loco, El Budín Marmolado, Mostazo Mc King, El Carnicero de la Cuadra (cocinero de wagyu, cachetadas con cuchillo de plástico, shurikens de alga nori), El Combo Grasiento, El Matambre el que se mata de hambre, El Panzaliento, El Lanzador Borrachón (slam aplastador), El Pataleante Cascarrabias (niño con chupetines, muchas patadas) y El que Sudó el Último (con su ratón comequeso).

Abajo + Especial = movimiento secundario (botellazo, chupetín, ratón comequeso).

Creado por Hilario Cornejo y Bosco Jack.

## Golpes únicos
Cada luchador tiene su propia Bofetada, Pisotón y Especial (y algunos ↓ + Especial), definidos en src/02b-moves.js; build.sh lo copia a 3d/src/moves.js para que la 3D use los mismos.
