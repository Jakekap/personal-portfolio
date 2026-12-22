# Jakekap · Portafolio de Christian Andrade

Web estática en español e inglés con React, Vite, Canvas 2D, Web Animations y Web Audio. La portada permite cambiar de escena con las flechas, deslizando el dedo o manteniendo pulsado el paisaje. El sonido se activa bajo demanda.

## Editar en Windows

Abre **Abrir estudio.cmd** con doble clic. En una instalación nueva necesitas Node.js 22.12 o posterior con npm. El lanzador instala las dependencias si faltan. Si inicia el servidor, deja esa ventana abierta mientras trabajas.

- [Portafolio local](http://127.0.0.1:5173/)
- [Estudio local](http://127.0.0.1:5173/studio.html)

1. Elige **Portada**, **Proyectos**, **Perfil** o **Contacto**. Cambia entre ES y EN para editar los textos traducibles. El idioma inicial de los visitantes se elige en Portada.
2. En Proyectos, pulsa la miniatura para abrir una ficha. Las flechas ordenan los proyectos o sus archivos. El ojo permite ocultar un proyecto. El primer archivo de cada ficha se usa como portada.
3. Arrastra imágenes, GIF, MP4 o WebM de hasta 48 MB. Para YouTube usa el campo de enlace del proyecto. Para los fondos elige paisajes con espacio para el nombre a la izquierda y el motivo principal a la derecha.
4. **Vista previa** abre una copia del borrador en otra pestaña. **Guardar** escribe en `content.json`. El estado anterior queda en `.studio/previous.json` hasta el siguiente guardado. Para restaurarlo, copia el archivo sobre `content.json` y recarga.
5. **Preparar Pages** compila y actualiza la carpeta local `../jakekap.github.io`. Revisa el resultado antes de publicar. El botón no hace commit ni push.

Los archivos se cargan en `public/uploads` en cuanto se seleccionan. Retirarlos de una ficha conserva el original en el proyecto. La compilación solo incluye los archivos locales referenciados por contenido visible. Si compartes el repositorio fuente, sus borradores y archivos también serán accesibles según la visibilidad del repositorio.

## Desarrollo

Con los repositorios en carpetas hermanas, ejecuta estos comandos desde `personal-portfolio`.

| Comando | Resultado |
| --- | --- |
| `npm ci` | Reproduce las dependencias del archivo de bloqueo. |
| `npm run dev` | Sirve la web y el editor en la interfaz local. |
| `npm run studio` | Inicia Vite y abre el panel. |
| `npm test` | Comprueba el contenido y las validaciones. |
| `npm run build` | Crea el sitio estático en `dist`. |
| `npm run preview` | Sirve la última compilación estática. |
| `npm run pages` | Compila y sincroniza la copia local de GitHub Pages. |

El repositorio de publicación conserva `.portfolio-files.json`, que identifica los archivos generados y sus huellas. El sincronizador se detiene si alguien editó uno de esos archivos a mano. Conserva el manifiesto y `.gitattributes` al versionar. No copies el contenido de `personal-portfolio` directamente a Pages. La publicación se hace desde la rama que tengas configurada en GitHub Pages en `Jakekap/jakekap.github.io`.

El panel y sus rutas de escritura solo existen en desarrollo y aceptan solicitudes locales. Evita exponer el servidor de desarrollo mediante túneles. En producción los visitantes pueden contactar por correo o copiar la dirección, sin formularios de terceros.

Las escenas de portada se documentan en [Dirección de arte](docs/arte.md). Las fuentes Geist e IBM Plex Mono se sirven localmente con sus licencias.
