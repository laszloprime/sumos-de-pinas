#!/bin/sh
# Une src/*.js en un único index.html autocontenido
cd "$(dirname "$0")"
{ cat src/head.html; cat src/0*.js; printf '</script>\n</body></html>\n'; } > index.html
echo built $(wc -c < index.html) bytes
# La 3D usa los mismos golpes únicos que la clásica
sed 's/^const MOVESET/export const MOVESET/' src/02b-moves.js > 3d/src/moves.js
