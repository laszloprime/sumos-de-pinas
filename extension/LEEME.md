# Sumos de Piñas — extensión del navegador (versión clásica 2D)

Extensión Manifest V3 con el juego clásico incluido (no carga código remoto).
Al hacer clic en el icono de la barra de herramientas, el juego se abre en una pestaña nueva.

Creado por Hilario Cornejo y Bosco Jack.

## Instalar en Google Chrome (sin descomprimir desde la tienda)

1. Descargá `sumos-de-pinas-chrome.zip` y descomprimilo en una carpeta (clic derecho → "Extraer aquí").
2. Abrí `chrome://extensions` en Chrome.
3. Activá el **Modo de desarrollador** (arriba a la derecha).
4. Hacé clic en **Cargar descomprimida** y elegí la carpeta descomprimida (la que tiene `manifest.json` adentro).
5. Fijá la extensión en la barra (icono del rompecabezas) y hacé clic en el icono de Sumos de Piñas para jugar.

No borres ni muevas esa carpeta después, porque Chrome la usa para cargar la extensión.
Para publicarla en la Chrome Web Store hace falta una cuenta de desarrollador de Google (pago único); eso no está hecho.

## Safari (macOS)

Safari no instala zips de extensiones directamente: hay que convertirla en una app con Xcode en una Mac.
Ver `SAFARI.md`.

## Archivos

- `manifest.json`: manifiesto MV3 (compatible con Chrome y Safari).
- `background.js`: abre `game.html` al hacer clic en el icono.
- `game.html` + `game.js`: el juego clásico (el script se movió a un archivo aparte porque MV3 no permite scripts inline).
- `icons/`: iconos de 16, 32, 48 y 128 px con El Obesinator Terminator.

Nota: el botón "VERSIÓN 3D" y la tecla 3 abren la versión 3D online (https://laszloprime.github.io/sumos-de-pinas/3d/), porque la 3D no viene incluida en la extensión.
