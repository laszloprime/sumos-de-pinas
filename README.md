# 🍍 SUMOS DE PIÑAS
**La batalla por el último jugo** — juego de peleas 2D estilo Street Fighter, para 2 jugadores en un mismo teclado, ahora en **pixel art de 16 bits** (estilo SNES / Street Fighter II).

▶ **Jugar:** https://laszloprime.github.io/sumos-de-pinas/

## Controles

| | Mover | Saltar | Agachar / Bloquear | Bofetada | Pisotón | Especial |
|---|---|---|---|---|---|---|
| **Jugador 1** | A / D | W | S | F | G | H |
| **Jugador 2** | ← / → | ↑ | ↓ | K | L | Ñ (tecla ;) o J |

- Bloquea manteniendo ↓/S o la tecla hacia atrás (reduce el daño).
- Gana quien gane 2 rondas. 99 segundos por ronda.
- Menús: elegir con las mismas teclas de movimiento, confirmar con Bofetada (F / K) o ENTER, Esc para volver.

## Luchadores
El Pesonator Terminator · El Peso Roca · The Baconator · El Toro Loco · El Budín Marmolado · Mostazo Mc King

## Escenarios
La Fiambrera · El Ultramercado · El Templo Final del Jugo

## Para modificarlo
Todo se dibuja en código y se pixela: el juego se renderiza a 480x270, se reduce la paleta con tramado y se escala sin suavizado (escala entera cuando es posible). Es un único `index.html` sin dependencias. Todo está dibujado en código (canvas). El plantel está en el array `ROSTER` y los escenarios en `STAGES`; para usar dibujos propios, un luchador puede llevar `sprite: {img, w, h}`.
