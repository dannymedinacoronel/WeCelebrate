# WeCelebrate — We Celebrate You / Te celebramos

Estudio global y multilingüe para crear tarjetas que viajan enteras dentro de un enlace, sin registro ni servidor.

- **Ramo virtual:** 7 flores con significado, hasta 12 tallos, envoltorio, lazo y marco, con recuerdos dentro de cada flor.
- **48 celebraciones** de todas las religiones y culturas, con plantilla, colores y efecto propios.
- **6 idiomas:** español, inglés, catalán, francés, portugués e italiano, con detección automática.
- **Modos:** felicitación, invitación (fecha, lugar, cuenta atrás, playlist, confirmar por WhatsApp) y pregunta Sí/No estilo BeMyV (el No huye, el Sí crece).
- **7 mini-juegos para revelar la tarjeta:** búsqueda del tesoro en regalos, rasca y descubre, memoria de flores, explota los globos, puzle de la tarjeta, atrapa los corazones y pregunta secreta.
- **Novedades:** sorpresa en cadena por días, cartas «Ábrelo cuando…», respuesta con canción / mensaje / audio de 10 s, y QR real con tarjeta imprimible.

## Verla en vivo (GitHub Pages)

Una vez activado GitHub Pages en este repositorio (Settings → Pages → Deploy from a branch → `main` → `/ (root)`), la web estará en:

https://dannymedinacoronel.github.io/WeCelebrate/

También se puede abrir `index.html` directamente en el navegador, sin servidor.

## Modelos 3D superrealistas (Meshy AI)

La app está preparada para cargar rosas en GLB generadas con Meshy AI
(`assets/rosa-meshy.glb`); si el archivo no está, usa el modelo
procedural de siempre. Guía completa, prompts exactos y precios en
[`assets/README-MESHY.md`](assets/README-MESHY.md). Resumen: la rosa con
textura de Meshy 7.1 necesita el plan Pro de Meshy (20 $/mes); el plan
gratis solo descarga GLB sin textura.

## Cómo se comparte una tarjeta

Se crea en el estudio, se copia el enlace (la tarjeta va entera dentro del enlace, en el parámetro `?c=`) y se envía por WhatsApp, correo o QR. Quien lo abre ve el sobre con sello, el ramo floreciendo pétalo a pétalo y la dedicatoria letra a letra, sin instalar nada.


## Estructura del código

| Carpeta / archivo | Qué contiene |
|---|---|
| `index.html` | Solo el HTML de la página |
| `css/app.css` | Todos los estilos |
| `js/01…17-*.js` | El código, en el orden en que se carga (textos, ocasiones, flores, 3D, estudio, música, experiencia, juegos…) |
| `assets/vendor/three/` | Three.js 0.160 servido desde la propia web (sin depender de CDN ni de import maps) |
| `assets/*.glb` | Modelos 3D |

Al cambiar CSS o JS, sube el número `?v=` en `index.html` para que los móviles no usen la versión vieja en caché.
