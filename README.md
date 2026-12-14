# 🍍 SUMOS DE PIÑAS
**La batalla por el último jugo** — juego de peleas 2D estilo Street Fighter con sumos gordísimos en **pixel art hecho a mano, píxel a píxel** (estilo *Worlds*). Modo normal contra la CPU y modo multijugador para 2 personas. Funciona con teclado, pantalla táctil y mandos.

▶ **Jugar:** https://laszloprime.github.io/sumos-de-pinas/

## Modos
En la pantalla principal hay un **botón para cambiar de modo** (← → o tocándolo) y el botón **¡JUGAR!**:
- **MODO NORMAL:** 1 jugador contra 5 rivales de la CPU, en orden: La Fiambrera → El Ultramercado → El Templo Final del Jugo (jefe final). La CPU se vuelve más lista en cada pelea. Si pierdes, puedes continuar. Al final te tomas el último jugo.
- **MODO MULTIJUGADOR:** 2 jugadores en el mismo equipo, con escenario libre.

## Controles

| | Mover | Saltar | Agachar / Bloquear | Bofetada | Pisotón | Especial |
|---|---|---|---|---|---|---|
| **Jugador 1** | A / D | W | S | F | G | H |
| **Jugador 2** | ← / → | ↑ | ↓ | K | L | Ñ (tecla ;) o J |

- Bloquea manteniendo ↓/S o la tecla hacia atrás (reduce el daño).
- Gana quien gane 2 rondas. 99 segundos por ronda.
- Menús: elegir con las mismas teclas de movimiento, confirmar con Bofetada (F / K) o ENTER, Esc para volver.

## Táctil y mando
- **Pantalla táctil:** joystick virtual + botones BOF / PIS / ESP para cada jugador (J1 a la izquierda, J2 a la derecha). Los menús se manejan tocando.
- **Mando (Gamepad):** hasta 2 mandos. Stick o cruceta para moverte, botones de cara para las 3 ataques, START para confirmar.

## Luchadores
El Pesonator Terminator · El Peso Roca · The Baconator · El Toro Loco · El Budín Marmolado · Mostazo Mc King

## Escenarios
La Fiambrera · El Ultramercado · El Templo Final del Jugo

## Para modificarlo
Cada luchador está dibujado píxel a píxel en `src/03-draw.js`: cuerpo, cabeza, brazos y piernas son rejillas de texto (1 carácter = 1 píxel) con su propia paleta, sin trazos vectoriales. Los fotogramas (quieto, andar, salto, agachado, bofetada, pisotón, especial, golpe, K.O., victoria y beber jugo) se montan colocando esas piezas. Se compila con `sh build.sh` a un único `index.html` sin dependencias.
