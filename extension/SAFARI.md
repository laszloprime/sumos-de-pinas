# Convertir Sumos de Piñas en extensión de Safari (macOS)

Necesitás una Mac con Xcode instalado (gratis desde la Mac App Store). Después de instalar Xcode, abrilo una vez y aceptá la licencia, o ejecutá `xcode-select --install`.

1. Descargá `sumos-de-pinas-chrome.zip` y descomprimilo, por ejemplo en `~/SumosExtension/sumos-de-pinas`.
2. Abrí la app **Terminal** y ejecutá (cambiá la ruta si la pusiste en otro lado):

   ```
   xcrun safari-web-extension-converter ~/SumosExtension/sumos-de-pinas \
     --macos-only --app-name "Sumos de Piñas" --bundle-identifier com.sumosdepinas.extension
   ```

   Esto crea un proyecto de Xcode con una app contenedora y la extensión de Safari adentro.
3. Xcode se abre solo con el proyecto. Si no, abrí el archivo `.xcodeproj` que se creó.
4. En Xcode elegí el esquema de la app (macOS) y apretá **Run** (▶) para compilarla. Se abre la app "Sumos de Piñas"; podés cerrarla.
5. En Safari andá a **Safari → Configuración → Extensiones**. (Para ver opciones de desarrollo: Safari → Configuración → Avanzado → "Mostrar funciones para desarrolladores web", y después en el menú **Desarrollo → Permitir extensiones sin firmar**. Esto último se desactiva al reiniciar Safari.)
6. Activá **Sumos de Piñas** en la lista de extensiones y aceptá los permisos.
7. Si no ves el icono, andá a **Visualización → Personalizar barra de herramientas** y arrastrá el icono de Sumos de Piñas a la barra.
8. Hacé clic en el icono: el juego se abre en una pestaña nueva.

Para distribuirla a otras personas (o publicarla en la App Store) hace falta firmarla con una cuenta de Apple Developer. Eso no está hecho.
