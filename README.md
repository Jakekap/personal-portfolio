# Jakekap · Portafolio de Christian Andrade

Portafolio bilingüe construido con React, Vite, Three.js, GSAP ScrollTrigger y Web Audio. Arrastra la consola para girarla y toca la pantalla para avanzar por los proyectos. También puedes usar las teclas A y B o las flechas del teclado. Al hacer scroll se separan la placa, la carcasa y los mandos. Cada categoría abre la galería filtrada. La pausa y las preferencias de movimiento reducido permiten saltar directamente al contenido.

La consola acompaña el recorrido en un único lienzo WebGL 2. El sonido se activa bajo demanda.

- **Proyectos** carga un cartucho al desplazarte, pasar el puntero sobre una ficha o usar las flechas laterales. Las teclas A y B y las flechas del teclado también cambian el proyecto. Pulsa la consola o la tarjeta para acercarte a su pantalla y entrar en el proyecto. Dentro, pulsa una imagen para ampliarla y usa las flechas para ver las demás. La X y Escape devuelven la cámara al cartucho. En una imagen ampliada, el primer Escape cierra la imagen. La pausa y el movimiento reducido omiten el viaje de cámara. La pantalla utiliza la portada local o, si falta o es externa, el título y el número del proyecto.
- **Sobre mí** muestra una credencial con la foto y el nombre guardados en el editor. Pulsa la credencial para ampliarla y elige una tecnología para verla en la consola.
- **Contacto** abre el programa de correo al pulsar la consola. El botón para copiar la dirección muestra una marca de confirmación en pantalla cuando se completa la copia.

El modelo vive en `src/console.js`. La cámara y la interacción se gestionan en `src/machine.js` y `src/journey.js`. Los accesorios se generan en `src/props.js`. Cada proyecto tiene su propia escena, con su estilo y su narrativa (ver **Escenas**). Las fichas nuevas sin escena usan el visor sencillo, con un tema según su categoría en `src/Worlds.jsx`. Si el sistema no dispone de WebGL 2, se muestran vistas estáticas de la consola y la foto. La galería, el CV y los enlaces de contacto siguen disponibles.

## Escenas

Las escenas están en `src/scenes` y se cargan solo al abrir un proyecto. `scenes.js` une cada identificador de `content.json` con su componente, y `scenes.css` guarda los colores, las letras y la composición de cada una.

- Una escena pide sus archivos por nombre (`m('portada')`). Si quitas uno en el estudio, desaparece de la escena. Si agregas uno que la escena no conoce, sale al final de la página.
- Los textos de cada escena se editan en su archivo. El estudio edita el título, la descripción para buscadores, las herramientas, los enlaces y los archivos.
- Los personajes de Evolución giran con hojas de 24 ángulos ya renderizados. Los modelos originales de Teolote no se publican.
- `aliases`, en `content.json`, mantiene los enlaces antiguos de un proyecto unificado. `/projects/motion/` lleva a `/projects/machine/`.

## Destacados y archivo

La galería abre con los proyectos destacados. Los que tienen `archived` en `content.json` salen en **Archivo** y en su categoría, y conservan su dirección. En el estudio se cambia con **Lugar**.

- `credit` cuenta quién hizo qué, incluidos el equipo y la IA. `study` guarda el problema, la decisión y el resultado. Los dos salen al final de cada proyecto.
- La experiencia se agrupa por `group`: `work`, `other` o `study`.
- El CV está en `public/cv` y no lleva teléfono. Si lo reemplazas, quítalo antes: el sitio y el repositorio son públicos.

## Rendimiento en móvil

`src/device.js` decide con `lite()` si es una pantalla táctil o pequeña. En ese caso:

- La consola se arma por partes unos segundos después de cargar, antes del primer deslizamiento. En escritorio espera a la primera interacción.
- Dibuja a 60 cuadros mientras algo se mueve y a unos 30 en reposo. Si el equipo no alcanza, baja la resolución de la consola.
- Las tarjetas se desplazan sin animaciones atadas al scroll. La portada tiene dos paradas y cada sección tiene una (`scroll-snap-stop`), así un deslizamiento fuerte no se salta capítulos. La pausa y el movimiento reducido las quitan.

## Snake

La pantalla de la portada cambia cada cuatro segundos. También puedes tocarla o pulsar A para avanzar y B para retroceder. Snake se desbloquea únicamente en la portada con ↑ ↑ ↓ ↓ ← → ← → B A en la consola o el teclado. Una melodía confirma el código. Pulsa A para jugar. Si sales, tendrás que repetir la secuencia.

- A o START inicia, pausa, reanuda o reinicia tras perder. Usa la cruceta de la consola o las flechas del teclado para girar.
- SELECT o M activa y silencia los efectos, independientes de la música. B pausa y una segunda pulsación sale. Escape sale directamente.
- El récord queda en el navegador. La partida se pausa al salir de la portada o cambiar de pestaña. Con movimiento reducido, avanza manualmente. El juego requiere WebGL 2.

## Editar en Windows

Abre **Abrir estudio.cmd** con doble clic. En una instalación nueva necesitas Node.js 22.12 o posterior con npm. El lanzador instala las dependencias si faltan. Si inicia el servidor, deja esa ventana abierta mientras trabajas.

- [Portafolio local](http://127.0.0.1:5173/)
- [Estudio local](http://127.0.0.1:5173/studio.html)

1. Elige **Portada**, **Proyectos**, **Perfil** o **Contacto**. Cambia entre ES y EN para editar los textos traducibles. El idioma inicial de los visitantes se elige en Portada.
2. En Proyectos, pulsa la miniatura para abrir una ficha. Las flechas ordenan los proyectos o sus archivos. El ojo permite ocultar un proyecto. El primer archivo de cada ficha se usa como portada.
3. Arrastra imágenes, GIF, MP4 o WebM de hasta 48 MB. Para YouTube usa el campo de enlace del proyecto. La pantalla toma una imagen de cada proyecto visible siguiendo el orden del editor. Si solo tiene vídeo, se usa un fotograma. Los enlaces externos necesitan permiso CORS para verse en la consola.
4. **Vista previa** abre una copia del borrador en otra pestaña. **Guardar** escribe en `content.json`. El estado anterior queda en `.studio/previous.json` hasta el siguiente guardado. Para restaurarlo, copia el archivo sobre `content.json` y recarga.
5. **Preparar Pages** compila y actualiza la carpeta local `../jakekap.github.io`. Revisa el resultado antes de publicar. El botón no hace commit ni push.

Los archivos se cargan en `public/uploads` en cuanto se seleccionan. Retirarlos de una ficha conserva el original en el proyecto. La compilación solo incluye los archivos locales referenciados por contenido visible. Si compartes el repositorio fuente, sus borradores y archivos también serán accesibles según la visibilidad del repositorio.

## Buscadores y contratación

En Portada → Buscadores y contratación puedes editar el título profesional y el texto de servicios en ES y EN. El texto se muestra en el perfil. Cada ficha incluye un enlace de contacto con el nombre del proyecto en el asunto.

Al preparar Pages, el proceso genera HTML para ambos idiomas, las fichas visibles, los datos estructurados, robots.txt y sitemap.xml. El idioma inicial usa la raíz del sitio y el secundario lleva un prefijo. Cambiar el idioma inicial cambia las direcciones de las traducciones. Conserva los identificadores de los proyectos para mantener los enlaces compartidos. Las direcciones antiguas con #/project/ siguen funcionando con JavaScript.

En Google Search Console utiliza https://jakekap.com/sitemap.xml y revisa las consultas, impresiones y clics por página. El dominio de referencia se configura en src/seo.js.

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

Todas las fuentes se sirven localmente con sus licencias.
