# tilin-web

Landing page de Tilín (avisador de mesa para bares y restaurantes).
Web estática: HTML, CSS y JavaScript, sin frameworks ni compilación. Publicada con GitHub Pages.

## Estructura

```
index.html          Página principal
privacidad.html     Política de privacidad y aviso legal
css/styles.css      Estilos (mobile first)
js/main.js          Lógica del formulario (pega aquí la URL del script)
img/                Imágenes optimizadas (WebP), icono y og-image.jpg
apps-script/Code.gs Script de Google Apps Script que guarda los envíos en la hoja
```

## Publicar en GitHub Pages

1. Repo > Settings > Pages.
2. Source: **Deploy from a branch**. Branch: **main**, carpeta **/ (root)**. Save.
3. En 1 o 2 minutos la web está en https://miguel-sergio.github.io/tilin-web/

## Conectar el formulario con una hoja de Google

1. Crea una hoja en https://sheets.new y llámala `Tilín - Lista de espera`.
2. En la hoja: Extensiones > Apps Script.
3. Borra lo que haya en `Code.gs` y pega el contenido de `apps-script/Code.gs`. Guarda.
4. Implementar > Nueva implementación > tipo **Aplicación web**.
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
5. Pulsa Implementar y autoriza el acceso con tu cuenta de Google
   (si sale "Google no ha verificado esta aplicación": Configuración avanzada > Ir a ...).
6. Copia la URL de la aplicación web (termina en `/exec`).
7. Pégala en `js/main.js`, en `SCRIPT_URL`, y sube el cambio (ya está puesta).
8. Prueba un envío desde la web. Debe aparecer una fila nueva en la pestaña `Envios`.

Si cambias el script más adelante: Implementar > Gestionar implementaciones > editar (lápiz) > Versión: Nueva versión. Así la URL no cambia.

## Pendiente

- Foto del prototipo (cuando se quiera enseñar): guardarla como `img/prototipo-800.webp` y descomentar el bloque en la sección "En desarrollo" de `index.html`.
- Dominio propio: cuando esté, actualizar `og:url` y `og:image` en `index.html`.
