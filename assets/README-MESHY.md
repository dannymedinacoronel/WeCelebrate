# Modelos 3D superrealistas con Meshy AI — cómo enchufarlos

La app ya está preparada para GLB de Meshy. **Ya hay un GLB en el
repo**: `assets/rosa-meshy.glb`, una cabeza de rosa roja generada con
la API de Meshy (modelo meshy-t2.5, 20.000 triángulos, textura PBR),
con el tallo cortado y las texturas comprimidas a 1024 px
(5,37 MB → 1,55 MB). Las rosas rojas del ramo usan ese GLB; si el
archivo fallara, las rosas usan el modelo procedural de siempre
(fallback automático, la tarjeta nunca queda vacía).

## 1. Generar la rosa en Meshy (meshy.ai)

- Módulo **Text to 3D**, modelo **Meshy 7.1**, estilo **Realista**,
  textura PBR **1024 px**, topología ~20.000 triángulos.
- Prompt exacto (cabeza de rosa sola, sin tallo ni hojas: el tallo y las
  hojas los pone la app; si el GLB trajera tallo, se vería doble):

> Single realistic red rose flower head, fully bloomed, layered curled
> petals with visible veins and soft colour gradient from deep red centre
> to lighter red edges, no stem, no leaves, no vase, no background,
> centred, Y-up, game-ready PBR textures

- Para otros colores, mismo prompt cambiando el color
  (pink rose / white rose / yellow rose / coral rose) y un archivo por color.
- Generación: ~1-2 minutos en la web; por API, crear tarea y esperar a
  `SUCCEEDED` (2 min aprox.).

## 2. Exportar y optimizar

- Exportar en **GLB** (GLB es el formato web; también hay FBX/OBJ/USDZ).
- Optimizar a **<= 2 MB y <= 25.000 triángulos** (Remesh en Meshy, o
  gltf-transform). Los archivos de Meshy caducan a los **3 días** en
  planes no Enterprise: descargar antes.
- Guardar como `assets/rosa-meshy.glb` junto a `index.html`.

## 3. Publicar

- Añadir `assets/rosa-meshy.glb` al archivo `WeCelebrate-paths.txt`
  (si no, el archivo no sube a GitHub Pages y la app seguirá con el
  modelo procedural sin avisar de error).
- La app lo detecta sola: las rosas **rojas** del ramo usan el GLB;
  en móvil, como máximo 4 rosas GLB por ramo (el resto, procedural).
- Diagnóstico en consola: `window.__meshyGLB`
  (`{ estado: "ok" | "sin-archivo", url, triangulos }`).

## 4. Qué necesita Meshy (precios web oficial, dic 2026)

- **Gratis 0 €**: 100 créditos/mes (~3 modelos con textura/mes, 30 créditos
  cada uno: 20 malla + 10 textura). Solo descarga GLB **sin textura** de
  Meshy 6 Lite (10/mes). Licencia **CC BY 4.0** (uso comercial con
  atribución a Meshy). Sin API.
- **Pro 20 $/mes** (primer mes 10 $): 1.000 créditos/mes, descargas
  ilimitadas **con textura** (Meshy 7.1), licencia privada, **API**
  (clave `msy_…`, solo Pro o superior).
- Por tanto, la rosa realista con textura necesita **Pro** (o generar en
  la web con Pro y descargar el GLB). Sin cuenta Pro ni archivo GLB,
  la app sigue funcionando igual que antes.

## 6. Héroes Meshy (diciembre 2026): TODAS las escenas exclusivas

Además de la rosa, los 12 héroes de las escenas exclusivas ya son GLB
de Meshy (modelo meshy-t2.5, 15 créditos cada uno, 180 en total;
saldo 1085 → 905). Cada uno sustituye al modelo procedural de su
escena, con fallback procedural si el GLB falla, y con animación viva
en la app (latido / aleteo / balanceo + flotación). Todos validados
con gltf-transform (sin errores) y comprobados con GLTFLoader de
Three.js 0.160.0. Las miniaturas de Meshy se revisaron una a una: sin
peanas, sin fondos, objeto único y centrado.

| Héroe | Archivo | Escena | Triángulos | Tamaño | Animación |
|---|---|---|---|---|---|
| Papá Noel | assets/santa-meshy.glb | navidad | 21.028 | 1,9 MB | balanceo |
| Árbol de Navidad | assets/arbol-meshy.glb | navidad | 19.297 | 1,9 MB | balanceo |
| Dragón Sant Jordi | assets/dragon-sant-jordi-meshy.glb | sant-jordi | 20.274 | 1,4 MB | aleteo |
| Corazón rojo | assets/corazon-meshy.glb | san-valentin | 20.741 | 0,9 MB | latido |
| Calabaza Halloween | assets/calabaza-meshy.glb | halloween | 21.090 | 1,3 MB | balanceo |
| Menorá | assets/menora-meshy.glb | hanukkah | 20.287 | 1,8 MB | balanceo |
| Diya | assets/diya-meshy.glb | diwali | 20.163 | 1,3 MB | balanceo |
| Buda dorado | assets/buda-meshy.glb | vesak | 20.934 | 1,4 MB | balanceo |
| Mezquita | assets/mezquita-meshy.glb | ramadan / eid | 19.668 | 1,3 MB | balanceo |
| Birrete + diploma | assets/graduacion-meshy.glb | graduacion | 19.260 | 1,8 MB | balanceo |
| Dragón chino | assets/dragon-chino-meshy.glb | ano-chino | 20.141 | 1,6 MB | aleteo |
| Calavera de azúcar | assets/calavera-meshy.glb | dia-muertos | 20.513 | 1,5 MB | balanceo |

La integración está en `index.html`: mapa `MODELOS_HEROES`, cargador
`cargarHeroeGLB(url, alto)` (normaliza cada modelo a su altura de
escena, centrado, base en y=0) y `crearHeroeGLB(clave, alto, proc)`,
que envuelve el héroe procedural y lo sustituye por el GLB cuando
llega. Para publicar hay que añadir los 12 GLB a
`WeCelebrate-paths.txt` (ya están) y subirlos a GitHub Pages — la
herramienta de push solo acepta texto, así que los GLB binarios se
suben por el navegador. La API key de Meshy NO está en ningún archivo
del repo.

Rosa realista libre con licencia clara, para probar el cargador GLB sin
gastar créditos: "Red Rose Flower" de Mint (mint.gg, CC0 1.0, 1,6 MB,
19.172 triángulos, GLB con texturas). Ojo: es una rosa de tallo largo
completa (1,89 m con tallo y hojas), así que en la app se vería con tallo
doble; sirve solo para comprobar que el cargador funciona, no como
modelo final. No se ha descargado ni incluido en el repo.
