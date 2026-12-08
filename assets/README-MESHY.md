# Modelos 3D superrealistas con Meshy AI — cómo enchufarlos

La app ya está preparada para GLB de Meshy. **No hay ningún GLB en el
repo todavía**: hasta que se ponga el archivo, las rosas usan el modelo
procedural de siempre (fallback automático, la tarjeta nunca queda vacía).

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

## 5. Alternativa de prueba (sin Meshy)

Rosa realista libre con licencia clara, para probar el cargador GLB sin
gastar créditos: "Red Rose Flower" de Mint (mint.gg, CC0 1.0, 1,6 MB,
19.172 triángulos, GLB con texturas). Ojo: es una rosa de tallo largo
completa (1,89 m con tallo y hojas), así que en la app se vería con tallo
doble; sirve solo para comprobar que el cargador funciona, no como
modelo final. No se ha descargado ni incluido en el repo.
