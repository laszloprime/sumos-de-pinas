# 🍍 SUMOS DE PIÑAS
**La batalla por el último jugo** — juego de peleas 2D estilo Street Fighter, para 2 jugadores en un mismo teclado, ahora con **sprites de pixel art nítido, colores planos y contorno negro, al estilo de *Worlds***. Funciona con teclado, pantalla táctil y mandos.

▶ **Jugar:** https://laszloprime.github.io/sumos-de-pinas/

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
Todo se dibuja en código: cada luchador se convierte en un sprite de píxeles con paleta fija (sin tramado) y contorno de 1 píxel, a 480x270 escalado sin suavizado. Es un único `index.html` sin dependencias. Todo está dibujado en código (canvas). El plantel está en el array `ROSTER` y los escenarios en `STAGES`; para usar dibujos propios, un luchador puede llevar `sprite: {img, w, h}`.
