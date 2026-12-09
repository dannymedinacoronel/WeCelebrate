    "use strict";
    /* ================= Ramo 3D: render cinematográfico con Three.js =================
       Flores procedurales con pétalos curvados en 3D, textura con venas pintada por
       color, material físico con brillo sedoso (sheen), luz cinematográfica (clave
       cálida + contraluz fría + entorno), rocío, viento suave y cámaras de cine.
       Si Three.js o WebGL no están disponibles, pintarRamo usa el ramo SVG de siempre. */
    function mostrarMemoria3D(i) {
      var d = window.datosExp; if (!d) return;
      var f = (d.flores || [])[i]; if (!f || !f.memoria) return;
      var caja = document.getElementById("memoria-flotante"); if (!caja) return;
      document.getElementById("mf-flor").textContent = L(TIPOS_FLOR[f.tipo].n) + " " + nombreColor(f.color, f.tipo);
      document.getElementById("mf-texto").textContent = f.memoria;
      caja.hidden = false;
      setTimeout(function () { caja.hidden = true; }, 7000);
    }
    /* Respaldo para móviles sin WebGL: el mismo ramo (flores, colores y papel)
       dibujado en 2D animado. Antes se mostraba un mensaje de error. */
    function pintarRamoPlano(wrap, d) {
      var fl = (d.flores && d.flores.length) ? d.flores.slice(0, 12) : [{ tipo: "rosa", color: "rojo" }];
      var clave = JSON.stringify([fl, d.envoltorio, d.lazo]);
      if (wrap.dataset.plano === clave) return;
      wrap.dataset.plano = clave;
      var env = ENVOLTORIOS[d.envoltorio] || ENVOLTORIOS.kraft, lz = LAZOS[d.lazo] || LAZOS.rojo;
      var n = fl.length, html = '<div class="ramo3d ramo-plano"><div class="rp-flores">';
      fl.forEach(function (f, i) {
        var fila = n <= 4 ? 0 : (i < Math.ceil(n / 2) ? 0 : 1);
        var enFila = fila === 0 ? (n <= 4 ? n : Math.ceil(n / 2)) : n - Math.ceil(n / 2);
        var idx = fila === 0 ? i : i - Math.ceil(n / 2);
        var x = enFila > 1 ? (idx / (enFila - 1) - 0.5) * (fila === 0 ? 62 : 46) : 0;
        var y = fila === 0 ? 8 + Math.abs(x) * 0.25 : 30;
        var rot = x * 0.45;
        html += '<span class="rp-flor" style="left:calc(50% + ' + x.toFixed(1) + '%);top:' + y.toFixed(1) + '%;--r:' + rot.toFixed(1) + 'deg;animation-delay:' + (i * 90) + 'ms">' + florSueltaSVG(f.tipo, f.color, 92) + '</span>';
      });
      html += '</div><svg class="rp-tallos" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + fl.map(function (f, i) { var x = 20 + (n > 1 ? i / (n - 1) : 0.5) * 60; return '<path d="M' + x.toFixed(1) + ' 20 Q' + ((x + 50) / 2).toFixed(1) + ' 60 50 92" stroke="#3f7d3a" stroke-width="1.6" fill="none"/>'; }).join("") + '</svg><svg class="rp-papel" viewBox="0 0 200 150" aria-hidden="true"><path d="M20 10 L100 145 L180 10 Q100 40 20 10Z" fill="' + env.relleno + '" stroke="' + env.trazo + '" stroke-width="3"/><path d="M78 92 Q100 82 122 92 L118 104 Q100 96 82 104Z" fill="' + lz.base + '"/><circle cx="100" cy="96" r="7" fill="' + lz.oscuro + '"/></svg></div>';
      wrap.innerHTML = html;
      document.body.classList.add("sin3d");
    }
    function pintarRamo(raiz, d) {
      var wrap = raiz.querySelector(".ramo-wrap");
      if (!wrap) return;
      /* El ramo 3D es el único modelo de la app: nunca se dibuja un ramo plano. */
      if (window.Ramo3D) {
        if (Ramo3D.montar(wrap, d)) return;
        pintarRamoPlano(wrap, d);
        return;
      }
      if (window.__ramo3DFallo) {
        pintarRamoPlano(wrap, d);
        return;
      }
      wrap.innerHTML = '<div class="ramo3d"><div class="cargando3d">Cargando el ramo 3D…</div></div>';
      /* Primera carga: pintarRamo corre antes de que el import("three") se
         resuelva. Antes solo habia UN repintado en __repintarRamos3D() y si ese
         llegaba antes de existir refrescar()/estado, la vista previa se quedaba
         en "Cargando…" o sin cabezas. Ahora se reintenta al evento ramo3d-listo
         (y 400 ms despues) y tambien si el motor falla. */
      try { if (typeof __cargarRamo3D === "function" && !window.__ramo3DCargando) __cargarRamo3D(); } catch (e) {}
      try { if (typeof __asegurarPrimeraEscena === "function") __asegurarPrimeraEscena(); } catch (e) {}
      if (!window.__ramo3DPendiente && typeof __repintarRamos3D === "function") {
        window.__ramo3DPendiente = true;
        window.addEventListener("ramo3d-listo", function () {
          window.__ramo3DPendiente = false;
          __repintarRamos3D();
          setTimeout(__repintarRamos3D, 400);
        });
        window.addEventListener("ramo3d-fallo", function () {
          window.__ramo3DPendiente = false;
          __repintarRamos3D();
        });
      }
    }
    /* ================= Ramo 3D REAL (Three.js 0.160, motor de flores-3d.html) ================= */
    /* Único modelo de ramo de toda la app. El ramo plano SVG ya no se usa: si WebGL o la
       librería 3D fallan, pintarRamo muestra un mensaje claro, no un dibujo.
       Three.js se carga por import map (unpkg, 0.160.0) con import() dinámico, porque los
       scripts clásicos de esta página se ejecutan antes que los módulos. */
    var Ramo3D = null;
    window.__ramo3DFallo = false;
    window.__ramo3DListo = false;
    window.__ramo3DCargando = false;
    /* ---------- Paletas 3D (un solo motor; cambia la paleta, no el motor) ---------- */
    var PALETAS3D = {
      rojo: { base: "#c2182e", oscuro: "#5f0817", claro: "#ff7d8a", centro: "#ff5c6e" },
      rosa: { base: "#e87aa1", oscuro: "#8f2f52", claro: "#ffd3e2", centro: "#ff9ec4" },
      blanco: { base: "#f2ead8", oscuro: "#b9a986", claro: "#ffffff", centro: "#ffe9b0" },
      dorado: { base: "#e8a83e", oscuro: "#7a4a08", claro: "#ffe6a3", centro: "#ffcf5c" },
      sol: { base: "#f7b731", oscuro: "#b97a08", claro: "#ffe6a3", centro: "#ffcf5c" },
      coral: { base: "#fb7f67", oscuro: "#c24a28", claro: "#ffbda9", centro: "#ff9d7e" },
      otono: { base: "#f68b2c", oscuro: "#a34d05", claro: "#ffc285", centro: "#ff9d45" },
      lavanda: { base: "#9a7bd8", oscuro: "#5b3a9e", claro: "#e6dbfc", centro: "#c3aef0" },
      pastel: { base: "#f6b8c8", oscuro: "#d18a9e", claro: "#ffeef2", centro: "#ffb9c9" },
      luna: { base: "#eef2fb", oscuro: "#9fb2d8", claro: "#ffffff", centro: "#cfe0ff" },
      primavera: { base: "#ef5d8f", oscuro: "#a3224f", claro: "#ffc2d6", centro: "#ff7fae" }
    };
    /* Color de flor de la app -> paleta 3D (se respeta la flor elegida por el usuario). */
    var COLOR_FLOR_3D = { rojo: "rojo", rosa: "rosa", blanco: "blanco", amarillo: "sol", coral: "coral", naranja: "otono", morado: "lavanda", lila: "pastel" };
    /* ---------- Animación 3D por ocasión (mismo motor, distinta animación) ---------- */
    /* part: tipo de partículas 3D · mov: movimiento del ramo · cam: cámara inicial */
    var ANIM3D = {
      navidad: { part: "nieve", mov: "abrir", cam: "tour" },
      "sant-esteve": { part: "nieve", mov: "abrir", cam: "tour" },
      reyes: { part: "destellos", mov: "abrir", cam: "tour" },
      "sant-jordi": { part: "petalos", mov: "latido", cam: "rosa" },
      sanvalentin: { part: "corazones", mov: "latido", cam: "rosa" },
      cumpleanos: { part: "confeti", mov: "giro", cam: "orbita" },
      boda: { part: "petalos-blancos", mov: "abrir-lento", cam: "rosa" },
      aniversario: { part: "petalos", mov: "latido", cam: "rosa" },
      "dia-madre": { part: "petalos", mov: "abrir", cam: "rosa" },
      "dia-padre": { part: "petalos", mov: "abrir", cam: "general" },
      diwali: { part: "diyas", mov: "flotar", cam: "general" },
      hanukkah: { part: "velas", mov: "flotar", cam: "general" },
      ramadan: { part: "luna", mov: "flotar", cam: "general" },
      "eid-fitr": { part: "luna", mov: "flotar", cam: "general" },
      "eid-adha": { part: "luna", mov: "flotar", cam: "general" },
      mawlid: { part: "luna", mov: "flotar", cam: "general" },
      "ano-islamico": { part: "luna", mov: "flotar", cam: "general" },
      halloween: { part: "murcielagos", mov: "flotar", cam: "lateral" },
      "dia-muertos": { part: "petalos", mov: "flotar", cam: "tour" },
      "ano-nuevo": { part: "fuegos", mov: "giro", cam: "general" },
      anonuevo: { part: "fuegos", mov: "giro", cam: "general" },
      "ano-chino": { part: "fuegos", mov: "giro", cam: "general" },
      "ano-lunar": { part: "fuegos", mov: "giro", cam: "general" },
      holi: { part: "confeti", mov: "giro", cam: "orbita" },
      navratri: { part: "diyas", mov: "flotar", cam: "general" },
      "raksha-bandhan": { part: "destellos", mov: "latido", cam: "rosa" },
      vesak: { part: "luciernagas", mov: "flotar", cam: "general" },
      losar: { part: "destellos", mov: "abrir", cam: "tour" },
      "ano-budista": { part: "luciernagas", mov: "flotar", cam: "general" },
      vaisakhi: { part: "confeti", mov: "giro", cam: "orbita" },
      gurpurab: { part: "diyas", mov: "flotar", cam: "general" },
      "medio-otono": { part: "luna", mov: "flotar", cam: "general" },
      pascua: { part: "petalos", mov: "abrir", cam: "rosa" },
      pesaj: { part: "petalos", mov: "abrir", cam: "general" },
      "rosh-hashana": { part: "petalos", mov: "abrir", cam: "general" },
      "yom-kipur": { part: "velas", mov: "flotar", cam: "general" },
      sucot: { part: "petalos", mov: "abrir", cam: "general" },
      "semana-santa": { part: "velas", mov: "flotar", cam: "general" },
      "san-juan": { part: "fuegos", mov: "giro", cam: "general" },
      "todos-santos": { part: "velas", mov: "flotar", cam: "general" },
      bautizo: { part: "petalos-blancos", mov: "abrir-lento", cam: "rosa" },
      comunion: { part: "petalos-blancos", mov: "abrir-lento", cam: "rosa" },
      graduacion: { part: "confeti", mov: "giro", cam: "orbita" },
      "baby-shower": { part: "burbujas", mov: "flotar", cam: "general" },
      jubilacion: { part: "destellos", mov: "abrir", cam: "general" },
      gracias: { part: "petalos", mov: "abrir", cam: "rosa" },
      perdon: { part: "petalos-blancos", mov: "abrir-lento", cam: "rosa" },
      animo: { part: "luciernagas", mov: "flotar", cam: "general" },
      "dia-mujer": { part: "petalos", mov: "latido", cam: "rosa" },
      "dia-trabajo": { part: "confeti", mov: "giro", cam: "orbita" }
    };
    /* Si una ocasión no está en la lista, se usa su categoría o su ramo. */
    var ANIM_CAT = { cristiana: { part: "destellos", mov: "abrir", cam: "tour" }, judia: { part: "velas", mov: "flotar", cam: "general" }, musulmana: { part: "luna", mov: "flotar", cam: "general" }, hindu: { part: "diyas", mov: "flotar", cam: "general" }, budista: { part: "luciernagas", mov: "flotar", cam: "general" }, sikh: { part: "diyas", mov: "flotar", cam: "general" }, china: { part: "fuegos", mov: "giro", cam: "general" }, familiar: { part: "petalos", mov: "abrir", cam: "rosa" }, personal: { part: "confeti", mov: "giro", cam: "orbita" } };
    var ANIM_RAMO = { rojo: { part: "petalos", mov: "latido", cam: "rosa" }, rosa: { part: "petalos", mov: "latido", cam: "rosa" }, primavera: { part: "petalos", mov: "abrir", cam: "rosa" }, luz: { part: "destellos", mov: "abrir", cam: "general" }, lavanda: { part: "luciernagas", mov: "flotar", cam: "general" }, otono: { part: "petalos", mov: "flotar", cam: "lateral" }, luna: { part: "luna", mov: "flotar", cam: "general" }, blanco: { part: "petalos-blancos", mov: "abrir-lento", cam: "rosa" }, pastel: { part: "petalos", mov: "abrir", cam: "rosa" }, sol: { part: "confeti", mov: "giro", cam: "orbita" } };
    function animDe(datos) {
      if (datos && datos.ocasion && ANIM3D[datos.ocasion]) return ANIM3D[datos.ocasion];
      var oc = (typeof OCAS !== "undefined" && datos && OCAS[datos.ocasion]) ? OCAS[datos.ocasion] : null;
      if (oc && oc.cat && ANIM_CAT[oc.cat]) return ANIM_CAT[oc.cat];
      if (oc && oc.ramo && ANIM_RAMO[oc.ramo]) return ANIM_RAMO[oc.ramo];
      return { part: "polvo", mov: "abrir", cam: "general" };
    }
    /* Niebla / luz de la escena según el fondo elegido para la ocasión. */
    var NIEBLA_FONDO = { "": 0x1c1426, noche: 0x0a1226, dorado: 0x241a10, rosa: 0x2a1420, atardecer: 0x241028, jardin: 0x12241a, mar: 0x0e2233, bosque: 0x0f241a, aurora: 0x14202e };
    var LUZ_FONDO = {
      "": { clave: 0xffe0ae, rim: 0xf4c95d }, noche: { clave: 0xffe7c4, rim: 0x9fc4ff },
      dorado: { clave: 0xffe9b0, rim: 0xffd76e }, rosa: { clave: 0xffd9e8, rim: 0xff9ec4 },
      atardecer: { clave: 0xffc98a, rim: 0xff7a4d }, jardin: { clave: 0xfff3d0, rim: 0xb8f0c0 },
      mar: { clave: 0xd6ecff, rim: 0x7fb8ff }, bosque: { clave: 0xfff3d0, rim: 0xa8e6b0 },
      aurora: { clave: 0xd6f6ff, rim: 0x9ef0d0 }
    };
    function __repintarRamos3D() {
      setTimeout(function () {
        try { if (typeof refrescar === "function") refrescar(); } catch (e) {}
        try {
          var exp = document.getElementById("experiencia");
          if (exp && !exp.hidden && window.datosExp && typeof pintarEscena === "function") { pintarEscena(exp, window.datosExp); if (window.Ramo3D) { Ramo3D.florecerEn(exp); Ramo3D.cineEn(exp); } }
        } catch (e) {}
        try {
          var sh = document.getElementById("escaparate");
          if (sh && !sh.hidden && window.datosExp && typeof pintarEscena === "function") { pintarEscena(sh, window.datosExp); if (window.Ramo3D) { Ramo3D.florecerEn(sh); Ramo3D.cineEn(sh); } }
        } catch (e) {}
      }, 80);
    }
    /* Primera carga: el evento ramo3d-listo puede dispararse antes de que
       pintarRamo registre su listener, y los repintados temporizados pueden
       caer antes de existir refrescar()/estado. Este vigilante reintenta
       cada 250 ms hasta que la vista previa monta la escena de la ocasión
       actual (Navidad = Papá Noel, no el ramo) o pasan ~6 s. */
    function __asegurarPrimeraEscena() {
      if (window.__aseguraEscena) return;
      window.__aseguraEscena = true;
      var intentos = 0;
      (function tick() {
        intentos++;
        try {
          if (typeof refrescar === "function" && typeof estado !== "undefined" && estado) {
            if (window.__escena3DActual !== escenaDe(estado)) __repintarRamos3D();
            else return;
          }
        } catch (e) {}
        if (intentos < 12) setTimeout(tick, 400);
      })();
    }
    function __cargarRamo3D() {
      if (window.__ramo3DCargando) return;
      window.__ramo3DCargando = true;
      var promesa;
      var RUTA_THREE = "../assets/vendor/three/three.module.min.js";
      try { promesa = import(RUTA_THREE).catch(function () { return import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js"); }); } catch (e) { promesa = Promise.reject(e); }
      promesa.then(function (THREE) { __montarMotor3D(THREE); }).catch(function () {
        window.__ramo3DFallo = true;
        try { window.dispatchEvent(new Event("ramo3d-fallo")); } catch (e) {}
        __repintarRamos3D();
      });
    }
    function __montarMotor3D(THREE) {
      var REDUCIDO = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      /* Rendimiento: en móvil el coste de GPU es el cuello de botella. Se detecta
         una sola vez y se usa para antialias, pixelRatio, sombras y partículas. */
      var ES_MOVIL = (typeof window !== "undefined" && window.innerWidth < 640) || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
      /* Girar el móvil (o redimensionar) no debe dejar la detección
         obsoleta: el tope de GLB por ramo y las sombras se reevalúan. */
      if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("resize", function () { try { ES_MOVIL = (window.innerWidth < 640) || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches); } catch (e) {} });
      var DPR_CAP = ES_MOVIL ? 1.25 : 1.5;
      var instancias = [], fallo = false;
      var cacheGeo = {}, cacheMat = {}, cacheTex = {};
      /* ================= MODELOS GLB (Meshy AI) =================
         COMO ENCHUFAR LA ROSA DE MESHY (no hay modelo inventado aquí):
         1. En Meshy (meshy.ai, Text to 3D, modelo Meshy 7.1, estilo
            Realista, textura PBR 1024 px, topología ~20.000 triángulos)
            genera la rosa con este prompt EXACTO:
            "Single realistic red rose flower head, fully bloomed, layered
            curled petals with visible veins and soft colour gradient from
            deep red centre to lighter red edges, no stem, no leaves, no
            vase, no background, centred, Y-up, game-ready PBR textures"
            (sin tallo ni hojas: el tallo y las hojas los sigue poniendo
            la app; si el GLB trajera tallo, se vería doble).
         2. Exporta en GLB y optimízalo a <= 2 MB y <= 25.000 triángulos
            (en Meshy: Remesh / reducir; o gltf-transform). Los archivos
            de Meshy caducan a los 3 días en planes no Enterprise:
            descárgalo antes.
         3. Copia el archivo a assets/rosa-meshy.glb junto a index.html
            (en GitHub Pages: añade "assets/rosa-meshy.glb" al archivo
            WeCelebrate-paths.txt al publicar, si no el archivo no sube).
         4. Listo: las rosas ROJAS del ramo usan el GLB; si el archivo
            no existe, tarda demasiado o falla, cada rosa cae de forma
            automática al modelo procedural actual (crearRosa), así que
            la tarjeta nunca queda vacía ni se congela.
         Para otros colores, genera un GLB por color con el mismo prompt
         cambiando el color y añádelo a MODELOS_GLB (rosa, blanco,
         amarillo, coral...). Mientras solo exista la roja, solo las
         rosas rojas usan GLB; el resto sigue procedural.
         Límites de Meshy (web oficial, dic 2026): plan Gratis 0 € =
         100 créditos/mes, ~3 modelos con textura/mes (30 créditos cada
         uno) y solo descarga GLB SIN textura de Meshy 6 Lite; la rosa
         con textura de Meshy 7.1 necesita Pro 20 $/mes (1.000 créditos,
         descargas ilimitadas, licencia privada). La API (clave msy_…)
         también es solo Pro o superior. Plan Gratis: licencia CC BY 4.0
         (uso comercial con atribución a Meshy).
         Rendimiento: el GLB se carga UNA sola vez (caché), se clona por
         rosa, y en móvil se usa como máximo en 4 rosas por ramo (el
         resto procedural) para no multiplicar los triángulos. */
      var MODELOS_GLB = {
        rojo: "assets/rosa-meshy.glb"
        /* Futuros: rosa: "assets/rosa-rosa-meshy.glb",
           blanco: "assets/rosa-blanca-meshy.glb",
           amarillo: "assets/rosa-amarilla-meshy.glb",
           coral: "assets/rosa-coral-meshy.glb" */
      };
      var GLB_MAX_MOVIL = 4;
      var glbCache = {}; /* url -> { escena, triangulos } | { error } */
      var glbLoaderPromesa = null;
      window.__meshyGLB = { estado: "sin-archivo", url: MODELOS_GLB.rojo, triangulos: 0 };
      function cargarGLB(url) {
        if (glbCache[url]) {
          if (glbCache[url].error) return Promise.reject(new Error("GLB no disponible: " + url));
          return Promise.resolve(glbCache[url]);
        }
        if (!glbLoaderPromesa) {
          glbLoaderPromesa = import("../assets/vendor/three/GLTFLoader.js").then(function (m) { return m.GLTFLoader; }).catch(function () { return null; });
        }
        return glbLoaderPromesa.then(function (GLTFLoader) {
          if (!GLTFLoader) throw new Error("sin GLTFLoader");
          var loader = new GLTFLoader();
          return loader.loadAsync(url);
        }).then(function (gltf) {
          /* Normalizar: la rosa Meshy debe medir ~1,05 ud. de alto (como
             la cabeza procedural), centrada en X/Z y con la base en y=0,
             sea cual sea su tamaño en metros al exportar. */
          var caja = new THREE.Box3().setFromObject(gltf.scene);
          var tam = new THREE.Vector3(); caja.getSize(tam);
          var maxLado = Math.max(tam.x, tam.y, tam.z) || 1;
          var esc = 1.05 / maxLado;
          var centro = new THREE.Vector3(); caja.getCenter(centro);
          gltf.scene.position.set(-centro.x * esc, -caja.min.y * esc, -centro.z * esc);
          gltf.scene.scale.setScalar(esc);
          var tris = 0;
          gltf.scene.traverse(function (n) {
            if (n.isMesh) {
              tris += n.geometry && n.geometry.index ? n.geometry.index.count / 3 : (n.geometry && n.geometry.attributes.position ? n.geometry.attributes.position.count / 3 : 0);
              n.castShadow = !ES_MOVIL; n.receiveShadow = false;
              if (n.geometry) n.geometry.userData.cache = true; /* no liberar la plantilla al reconstruir */
            }
          });
          var rec = { escena: gltf.scene, triangulos: Math.round(tris) };
          glbCache[url] = rec;
          window.__meshyGLB = { estado: "ok", url: url, triangulos: rec.triangulos };
          return rec;
        }).catch(function (e) {
          glbCache[url] = { error: true };
          window.__meshyGLB = { estado: "sin-archivo", url: url, triangulos: 0 };
          throw e;
        });
      }
      /* Devuelve un grupo-cabeza que se rellena con el GLB cuando llega.
         Mientras carga, muestra un capullo barato; si falla, cae al modelo
         procedural completo. La animación (escala/flotación en pasoInstancia)
         actúa sobre este grupo, así que funciona igual con GLB o procedural. */
      var glbUsadasEnRamo = 0;
      /* Una carga GLB que llega tarde no debe pintarse en una escena ya
         descartada: se comprueba si el grupo sigue colgando de una Scene
         viva (al reconstruir, el grupo viejo se quita del pivot y su
         raíz queda sin padre y sin Scene). No vale un contador global:
         cada instancia (vista previa, experiencia, escaparate) se
         reconstruye por su cuenta y un contador global descartaría las
         cargas pendientes de las demás instancias. */
      function grupoEnEscena(g) { var p = g; while (p.parent) p = p.parent; return !!(p && p.isScene); }
      function crearRosaGLB(tipo, escala) {
        var grupo = new THREE.Group();
        var url = MODELOS_GLB.rojo;
        if (ES_MOVIL && glbUsadasEnRamo >= GLB_MAX_MOVIL) return crearRosa("rojo", tipo, escala); /* el resto del ramo ya es procedural en móvil */
        glbUsadasEnRamo++;
        var capullo = new THREE.Mesh(geoCapullo(), matCapullo("rojo"));
        capullo.scale.set(1, 0.82, 1); capullo.position.y = 0.42;
        grupo.add(capullo);
        grupo.userData.glbPlaceholder = capullo;
        cargarGLB(url).then(function (rec) {
          if (!grupoEnEscena(grupo) || !rec || !rec.escena) return;
          if (grupo.userData.glbPlaceholder) { grupo.remove(grupo.userData.glbPlaceholder); grupo.userData.glbPlaceholder = null; }
          var clon = rec.escena.clone(true);
          clon.position.y = 0.05;
          grupo.add(clon);
          grupo.userData.glb = true;
        }).catch(function () {
          if (!grupoEnEscena(grupo)) return;
          /* Fallback: la rosa procedural de siempre, con el mismo color. */
          if (grupo.userData.glbPlaceholder) { grupo.remove(grupo.userData.glbPlaceholder); grupo.userData.glbPlaceholder = null; }
          var proc = crearRosa("rojo", tipo, 1);
          proc.position.y = 0; grupo.add(proc);
          grupo.userData.glbFallback = true;
        });
        grupo.scale.setScalar(escala || 1);
        return grupo;
      }
      /* ---------- Héroes Meshy (GLB superrealistas) ----------
         Igual que la rosa: cada héroe procedural se envuelve en un grupo
         que muestra el GLB de Meshy cuando llega y, si el GLB falla o no
         existe, deja el modelo procedural (la tarjeta nunca queda vacía).
         El GLB se normaliza a `alto` unidades de alto, centrado en X/Z y
         con la base en y=0, sea cual sea su tamaño al exportar. La
         animación viva (latido / aleteo / balanceo) se marca en
         userData.meshyAnim y la aplica pasoInstancia a cada héroe. */
      var MODELOS_HEROES = {
        santa: { url: "assets/santa-meshy.glb", alto: 2.5, anim: "balanceo" },
        arbol: { url: "assets/arbol-meshy.glb", alto: 3.4, anim: "balanceo" },
        "dragon-sant-jordi": { url: "assets/dragon-sant-jordi-meshy.glb", alto: 2.6, anim: "aleteo" },
        corazon: { url: "assets/corazon-meshy.glb", alto: 1.9, anim: "latido" },
        calabaza: { url: "assets/calabaza-meshy.glb", alto: 1.9, anim: "balanceo" },
        menora: { url: "assets/menora-meshy.glb", alto: 2.4, anim: "balanceo" },
        diya: { url: "assets/diya-meshy.glb", alto: 1.5, anim: "balanceo" },
        buda: { url: "assets/buda-meshy.glb", alto: 2.2, anim: "balanceo" },
        mezquita: { url: "assets/mezquita-meshy.glb", alto: 2.6, anim: "balanceo" },
        graduacion: { url: "assets/graduacion-meshy.glb", alto: 2.0, anim: "balanceo" },
        "dragon-chino": { url: "assets/dragon-chino-meshy.glb", alto: 2.4, anim: "aleteo" },
        calavera: { url: "assets/calavera-meshy.glb", alto: 1.7, anim: "balanceo" }
      };
      var glbHeroeCache = {}; /* url -> { escena, triangulos } | { error } */
      function cargarHeroeGLB(url, alto) {
        if (glbHeroeCache[url]) {
          if (glbHeroeCache[url].error) return Promise.reject(new Error("GLB héroe no disponible: " + url));
          return Promise.resolve(glbHeroeCache[url]);
        }
        if (!glbLoaderPromesa) {
          glbLoaderPromesa = import("../assets/vendor/three/GLTFLoader.js").then(function (m) { return m.GLTFLoader; }).catch(function () { return null; });
        }
        return glbLoaderPromesa.then(function (GLTFLoader) {
          if (!GLTFLoader) throw new Error("sin GLTFLoader");
          return new GLTFLoader().loadAsync(url);
        }).then(function (gltf) {
          var caja = new THREE.Box3().setFromObject(gltf.scene);
          var tam = new THREE.Vector3(); caja.getSize(tam);
          var esc = (alto || 2) / (Math.max(tam.x, tam.y, tam.z) || 1);
          var centro = new THREE.Vector3(); caja.getCenter(centro);
          gltf.scene.position.set(-centro.x * esc, -caja.min.y * esc, -centro.z * esc);
          gltf.scene.scale.setScalar(esc);
          var tris = 0;
          gltf.scene.traverse(function (n) {
            if (n.isMesh) {
              tris += n.geometry && n.geometry.index ? n.geometry.index.count / 3 : (n.geometry && n.geometry.attributes.position ? n.geometry.attributes.position.count / 3 : 0);
              n.castShadow = !ES_MOVIL; n.receiveShadow = false;
              if (n.geometry) n.geometry.userData.cache = true;
            }
          });
          var rec = { escena: gltf.scene, triangulos: Math.round(tris) };
          glbHeroeCache[url] = rec;
          return rec;
        }).catch(function (e) {
          glbHeroeCache[url] = { error: true };
          throw e;
        });
      }
      /* Envuelve un héroe procedural en un grupo que lo sustituye por el
         GLB Meshy cuando llega. El procedural queda como placeholder (y
         como fallback si el GLB falla). La posición la pone heroe() sobre
         el grupo, así que el procedural se recentra a (0,0,0) dentro. */
      function crearHeroeGLB(clave, alto, proc) {
        var def = MODELOS_HEROES[clave];
        var grupo = new THREE.Group();
        /* Propiedad directa (no userData): heroe() reescribe userData. */
        grupo.meshyAnim = def ? def.anim : "balanceo";
        grupo.meshyClave = clave;
        if (proc) { proc.position.set(0, 0, 0); grupo.add(proc); grupo.userData.proc = proc; }
        if (!def) return grupo;
        cargarHeroeGLB(def.url, alto || def.alto).then(function (rec) {
          if (!grupoEnEscena(grupo) || !rec || !rec.escena) return;
          if (grupo.userData.proc) { grupo.remove(grupo.userData.proc); grupo.userData.proc = null; }
          var clon = rec.escena.clone(true);
          grupo.add(clon);
          grupo.userData.glb = true;
        }).catch(function () { /* queda el procedural */ });
        return grupo;
      }
      var reloj = new THREE.Clock();
      function V3(x, y, z) { return new THREE.Vector3(x, y, z); }
      function easeOutBack(x) { var c = 1.70158; x = Math.max(0, Math.min(1, x)); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
      function easeInOutCubic(x) { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
      function easeOutCubic(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
      function aleat(semilla) { var s = Math.sin(semilla * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
      /* ---------- Texturas procedurales (1024 px, venas, degradado) ---------- */
      function texPetalo(clave) {
        if (cacheTex["p" + clave]) return cacheTex["p" + clave];
        var pal = PALETAS3D[clave] || PALETAS3D.rosa;
        var cv = document.createElement("canvas"); cv.width = cv.height = 1024;
        var g = cv.getContext("2d");
        var grad = g.createRadialGradient(512, 880, 30, 512, 512, 720);
        grad.addColorStop(0, pal.oscuro); grad.addColorStop(0.38, pal.base); grad.addColorStop(0.78, pal.base); grad.addColorStop(1, pal.claro);
        g.fillStyle = grad; g.fillRect(0, 0, 1024, 1024);
        var i, r, yy, xx;
        for (i = -16; i <= 16; i++) {
          var a = 0.10 + Math.abs(i) * 0.006, dx = i * 46;
          g.strokeStyle = "rgba(70,8,26," + a + ")"; g.lineWidth = 1.1 + Math.abs(i) * 0.08;
          g.beginPath(); g.moveTo(512, 1024);
          g.bezierCurveTo(512 + dx * 0.35, 760, 512 + dx * 0.7, 460, 512 + dx, 60 + Math.abs(i) * 14); g.stroke();
          for (r = 0; r < 3; r++) {
            yy = 820 - r * 200; xx = 512 + dx * (0.4 + r * 0.2);
            g.strokeStyle = "rgba(70,8,26," + (a * 0.6) + ")"; g.lineWidth = 0.8;
            g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + (i >= 0 ? 34 : -34), yy - 52); g.stroke();
          }
        }
        g.strokeStyle = "rgba(255,255,255,0.10)"; g.lineWidth = 1;
        for (i = -10; i <= 10; i++) {
          g.beginPath(); g.moveTo(512, 1024);
          g.bezierCurveTo(512 + i * 30, 700, 512 + i * 55, 350, 512 + i * 78, 40); g.stroke();
        }
        for (i = 0; i < 5200; i++) {
          var v = Math.random();
          g.fillStyle = v < 0.5 ? "rgba(255,255,255," + (Math.random() * 0.055) + ")" : "rgba(60,0,20," + (Math.random() * 0.05) + ")";
          g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2);
        }
        for (i = 0; i < 90; i++) { /* vetas largas y suaves, como en flores-3d.html */
          g.strokeStyle = "rgba(255,255,255," + (0.02 + Math.random() * 0.03) + ")"; g.lineWidth = 2 + Math.random() * 4;
          var vx = Math.random() * 1024;
          g.beginPath(); g.moveTo(vx, 1024); g.quadraticCurveTo(vx + (Math.random() - 0.5) * 120, 500, vx + (Math.random() - 0.5) * 200, 0); g.stroke();
        }
        var tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 16;
        cacheTex["p" + clave] = tx; return tx;
      }
      function texRelieve() {
        if (cacheTex.relieve) return cacheTex.relieve;
        var cv = document.createElement("canvas"); cv.width = cv.height = 512;
        var g = cv.getContext("2d");
        g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
        g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 1.6;
        for (var i = -12; i <= 12; i++) {
          g.beginPath(); g.moveTo(256, 512);
          g.bezierCurveTo(256 + i * 14, 380, 256 + i * 26, 220, 256 + i * 40, 30); g.stroke();
        }
        for (var ri = 0; ri < 2600; ri++) { g.fillStyle = "rgba(255,255,255," + (Math.random() * 0.12) + ")"; g.fillRect(Math.random() * 512, Math.random() * 512, 1, 1); }
        var tx = new THREE.CanvasTexture(cv); tx.anisotropy = 8;
        cacheTex.relieve = tx; return tx;
      }
      function texHoja() {
        if (cacheTex.hoja) return cacheTex.hoja;
        var cv = document.createElement("canvas"); cv.width = cv.height = 1024;
        var g = cv.getContext("2d");
        /* Base: punta clara, centro verde vivo, base oscura, con moteado. */
        var grad = g.createLinearGradient(0, 0, 0, 1024);
        grad.addColorStop(0, "#5da84e"); grad.addColorStop(0.35, "#3d7f33");
        grad.addColorStop(0.7, "#2a5c22"); grad.addColorStop(1, "#173a14");
        g.fillStyle = grad; g.fillRect(0, 0, 1024, 1024);
        var m;
        for (m = 0; m < 2600; m++) {
          g.fillStyle = "rgba(" + (m % 2 ? "190,255,160" : "10,40,8") + "," + (0.03 + aleat(m * 3 + 1) * 0.06) + ")";
          g.fillRect(aleat(m * 7 + 2) * 1024, aleat(m * 11 + 5) * 1024, 2 + aleat(m * 13) * 5, 2 + aleat(m * 17) * 5);
        }
        /* Nervio central grueso y claro, con su sombra al lado. */
        g.strokeStyle = "rgba(20,50,16,0.45)"; g.lineWidth = 20;
        g.beginPath(); g.moveTo(520, 1010); g.lineTo(516, 10); g.stroke();
        g.strokeStyle = "rgba(228,255,205,0.62)"; g.lineWidth = 13;
        g.beginPath(); g.moveTo(512, 1010); g.lineTo(512, 8); g.stroke();
        g.strokeStyle = "rgba(228,255,205,0.35)"; g.lineWidth = 5;
        g.beginPath(); g.moveTo(512, 1010); g.lineTo(512, 8); g.stroke();
        /* Venas laterales: 26 pares curvados hacia la punta, con venillas. */
        var y, lado;
        for (y = 60; y < 990; y += 36) {
          for (lado = -1; lado <= 1; lado += 2) {
            var al = 0.34 - Math.abs(y - 512) / 2200;
            g.strokeStyle = "rgba(220,255,200," + al.toFixed(2) + ")"; g.lineWidth = 4.5;
            g.beginPath(); g.moveTo(512, y);
            g.bezierCurveTo(512 + lado * 130, y - 46, 512 + lado * 300, y - 92, 512 + lado * 470, y - 150);
            g.stroke();
            g.strokeStyle = "rgba(220,255,200," + (al * 0.55).toFixed(2) + ")"; g.lineWidth = 2;
            g.beginPath(); g.moveTo(512 + lado * 180, y - 62);
            g.quadraticCurveTo(512 + lado * 260, y - 110, 512 + lado * 330, y - 130); g.stroke();
          }
        }
        var tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 16;
        cacheTex.hoja = tx; return tx;
      }
      /* Relieve de hoja (gris): nervio y venas en blanco, para bump/roughness. */
      function texRelieveHoja() {
        if (cacheTex.relieveHoja) return cacheTex.relieveHoja;
        var cv = document.createElement("canvas"); cv.width = cv.height = 1024;
        var g = cv.getContext("2d");
        g.fillStyle = "#3a3a3a"; g.fillRect(0, 0, 1024, 1024);
        g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 16;
        g.beginPath(); g.moveTo(512, 1010); g.lineTo(512, 8); g.stroke();
        var y, lado;
        for (y = 60; y < 990; y += 36) {
          for (lado = -1; lado <= 1; lado += 2) {
            g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 5;
            g.beginPath(); g.moveTo(512, y);
            g.bezierCurveTo(512 + lado * 130, y - 46, 512 + lado * 300, y - 92, 512 + lado * 470, y - 150);
            g.stroke();
          }
        }
        for (var m = 0; m < 3000; m++) { g.fillStyle = "rgba(255,255,255," + (Math.random() * 0.10) + ")"; g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); }
        var tx = new THREE.CanvasTexture(cv); tx.anisotropy = 8;
        cacheTex.relieveHoja = tx; return tx;
      }
      /* Fibras verticales del tallo (mapa + relieve). */
      function texTallo() {
        if (cacheTex.tallo) return cacheTex.tallo;
        var cv = document.createElement("canvas"); cv.width = cv.height = 256;
        var g = cv.getContext("2d");
        g.fillStyle = "#2e5a24"; g.fillRect(0, 0, 256, 256);
        for (var i = 0; i < 90; i++) {
          var x = Math.random() * 256;
          g.strokeStyle = Math.random() < 0.5 ? "rgba(140,200,110,0.25)" : "rgba(12,40,10,0.35)";
          g.lineWidth = 1 + Math.random() * 2.5;
          g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (Math.random() - 0.5) * 14, 85, x + (Math.random() - 0.5) * 14, 170, x, 256); g.stroke();
        }
        var tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
        cacheTex.tallo = tx; return tx;
      }
      function texRadial(clave, paradas) {
        if (cacheTex[clave]) return cacheTex[clave];
        var cv = document.createElement("canvas"); cv.width = cv.height = 256;
        var g = cv.getContext("2d");
        var gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
        paradas.forEach(function (p) { gr.addColorStop(p[0], p[1]); });
        g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
        var tx = new THREE.CanvasTexture(cv); cacheTex[clave] = tx; return tx;
      }
      function texDibujo(clave, dibujar) {
        if (cacheTex[clave]) return cacheTex[clave];
        var cv = document.createElement("canvas"); cv.width = cv.height = 128;
        dibujar(cv.getContext("2d"));
        var tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
        cacheTex[clave] = tx; return tx;
      }
      function texSuave() { return texDibujo("suave", function (g) { var gr = g.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }); }
      function texCorazon() { return texDibujo("corazon", function (g) { g.fillStyle = "#ff5c8a"; g.beginPath(); g.moveTo(64, 112); g.bezierCurveTo(10, 66, 14, 22, 44, 22); g.bezierCurveTo(56, 22, 62, 32, 64, 40); g.bezierCurveTo(66, 32, 72, 22, 84, 22); g.bezierCurveTo(114, 22, 118, 66, 64, 112); g.fill(); g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.arc(44, 40, 10, 0, 6.29); g.fill(); }); }
      function texEstrella() { return texDibujo("estrella", function (g) { g.fillStyle = "#ffe9a8"; g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, r = i % 2 ? 14 : 52; var x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.closePath(); g.fill(); }); }
      function texLlama() { return texDibujo("llama", function (g) { var gr = g.createRadialGradient(64, 84, 4, 64, 64, 60); gr.addColorStop(0, "rgba(255,240,170,1)"); gr.addColorStop(0.45, "rgba(255,170,60,0.85)"); gr.addColorStop(1, "rgba(255,90,20,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(64, 8); g.bezierCurveTo(96, 52, 96, 84, 64, 118); g.bezierCurveTo(32, 84, 32, 52, 64, 8); g.fill(); }); }
      function texLuna() { return texDibujo("luna", function (g) { g.fillStyle = "#ffe9b0"; g.beginPath(); g.arc(64, 64, 46, 0, 6.29); g.fill(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(82, 52, 40, 0, 6.29); g.fill(); g.globalCompositeOperation = "source-over"; }); }
      function texMurcielago() { return texDibujo("murcielago", function (g) { g.fillStyle = "#241a2e"; g.beginPath(); g.moveTo(64, 58); g.quadraticCurveTo(40, 20, 14, 44); g.quadraticCurveTo(28, 44, 34, 60); g.quadraticCurveTo(44, 52, 52, 62); g.quadraticCurveTo(58, 54, 64, 58); g.quadraticCurveTo(70, 54, 76, 62); g.quadraticCurveTo(84, 52, 94, 60); g.quadraticCurveTo(100, 44, 114, 44); g.quadraticCurveTo(88, 20, 64, 58); g.fill(); g.fillStyle = "#ff5c6e"; g.beginPath(); g.arc(58, 54, 2.5, 0, 6.29); g.arc(70, 54, 2.5, 0, 6.29); g.fill(); }); }
      /* ---------- Materiales y geometrías (con caché, compartidas) ---------- */
      function matPetalo(clave, rugosidad) {
        var k = "p" + clave + "-" + rugosidad;
        if (!cacheMat[k]) cacheMat[k] = new THREE.MeshPhysicalMaterial({ map: texPetalo(clave), bumpMap: texRelieve(), bumpScale: 0.4, roughness: rugosidad, roughnessMap: texRelieve(), metalness: 0, clearcoat: 0.32, clearcoatRoughness: 0.5, sheen: 1.0, sheenColor: new THREE.Color("#ffd9de"), sheenRoughness: 0.45, thickness: 0.9, attenuationColor: new THREE.Color("#ff8a7a"), attenuationDistance: 1.4, ior: 1.38, side: THREE.DoubleSide });
        return cacheMat[k];
      }
      function matSimple(clave, params) { if (!cacheMat[clave]) cacheMat[clave] = new THREE.MeshStandardMaterial(params); return cacheMat[clave]; }
      function matHoja() { if (!cacheMat.hojaFis) cacheMat.hojaFis = new THREE.MeshPhysicalMaterial({ map: texHoja(), bumpMap: texRelieveHoja(), bumpScale: 0.9, roughness: 0.38, roughnessMap: texRelieveHoja(), clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.7, sheenColor: new THREE.Color("#bfff9e"), envMapIntensity: 0.7, side: THREE.DoubleSide }); return cacheMat.hojaFis; }
      function matTallo() { if (!cacheMat.talloFis) cacheMat.talloFis = new THREE.MeshStandardMaterial({ map: texTallo(), bumpMap: texTallo(), bumpScale: 0.5, roughness: 0.62 }); return cacheMat.talloFis; }
      function matJarron() { if (!cacheMat.jarron) cacheMat.jarron = new THREE.MeshPhysicalMaterial({ color: 0xd6eef2, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.32, envMapIntensity: 1.2 }); return cacheMat.jarron; }
      function matAgua() { if (!cacheMat.agua) cacheMat.agua = new THREE.MeshPhysicalMaterial({ color: 0x9fd4d8, roughness: 0.1, transparent: true, opacity: 0.55, envMapIntensity: 0.8 }); return cacheMat.agua; }
      function matCapullo(clavePaleta) { var k = "cap" + clavePaleta; if (!cacheMat[k]) { var pal = PALETAS3D[clavePaleta] || PALETAS3D.rosa; cacheMat[k] = new THREE.MeshPhysicalMaterial({ color: pal.centro, roughness: 0.35, clearcoat: 0.7, sheen: 0.8, sheenColor: new THREE.Color("#ffffff") }); } return cacheMat[k]; }
      function matRocio() {
        /* Sin transmission: el rocío se ve igual de brillante con un transparente
           barato; con transmission cada gota obligaba a re-renderizar la escena. */
        if (!cacheMat.rocio) cacheMat.rocio = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.72, envMapIntensity: 1.2 });
        return cacheMat.rocio;
      }
      function matPapel(hex) { return matSimple("pap" + hex, { color: hex, roughness: 0.88, side: THREE.DoubleSide, envMapIntensity: 0.25 }); }
      function matLazo(hex) {
        if (!cacheMat["lz" + hex]) cacheMat["lz" + hex] = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.38, sheen: 0.8, clearcoat: 0.3, side: THREE.DoubleSide, envMapIntensity: 0.6 });
        return cacheMat["lz" + hex];
      }
      function geoCache(clave, crear) { if (!cacheGeo[clave]) { var g = crear(); g.userData.cache = true; cacheGeo[clave] = g; } return cacheGeo[clave]; }
      function geoEsfera() { if (!cacheGeo.esf) { var g = new THREE.SphereGeometry(1, 16, 12); g.userData.cache = true; cacheGeo.esf = g; } return cacheGeo.esf; }
      function geoEsfera32() { return geoCache("esf32", function () { return new THREE.SphereGeometry(1, 32, 24); }); }
      function geoCapullo() { return geoCache("capullo", function () { return new THREE.SphereGeometry(0.34, 24, 18); }); }
      function geoRocio() { return geoCache("rocio", function () { return new THREE.SphereGeometry(1, 10, 8); }); }
      function geoEspina() { return geoCache("espina", function () { return new THREE.ConeGeometry(0.022, 0.09, 6); }); }
      function geoOcta() { return geoCache("octa", function () { return new THREE.OctahedronGeometry(0.32); }); }
      function geoTallo(hasta) { return geoCache("tallo" + hasta.toFixed(2), function () { var c = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.06, hasta * 0.4, 0.04), V3(-0.05, hasta * 0.75, -0.03), V3(0, hasta, 0)]); return new THREE.TubeGeometry(c, 12, 0.048, 8); }); }
      function geoCil() { if (!cacheGeo.cil) { var g = new THREE.CylinderGeometry(1, 0.7, 1, 6); g.userData.cache = true; cacheGeo.cil = g; } return cacheGeo.cil; }
      function geometriaPetalo(ancho, alto, copa, rizo, semilla) {
        var clave = "pet" + ancho + "-" + alto + "-" + copa + "-" + rizo + "-" + semilla;
        if (cacheGeo[clave]) return cacheGeo[clave];
        var geo = new THREE.PlaneGeometry(ancho, alto, 26, 30);
        var pos = geo.attributes.position;
        /* Ruido determinista POR PETALO (como en flores-3d.html). Antes se usaba
           aleat(semilla*3+i) por vertice: cada vertice con ruido distinto
           arrugaba el petalo de forma aleatoria. */
        var azarP = function (n) { var s2 = Math.sin(n * 127.1 + semilla * 311.7) * 43758.5453; return s2 - Math.floor(s2); };
        for (var i = 0; i < pos.count; i++) {
          var x = pos.getX(i), y = pos.getY(i);
          var u = x / (ancho / 2), v = Math.min(1, Math.max(0, (y + alto / 2) / alto));
          var z = (u * u) * copa + Math.pow(v, 2.2) * rizo * -1 + Math.sin(v * Math.PI) * 0.06;
          z += Math.sin(u * 5.2 + semilla * 2.1 + v * 2.4) * 0.045 * v * v;
          z += Math.sin(u * 11 + semilla * 5.0) * 0.018 * v;
          z += u * 0.05 * v * (azarP(3) - 0.5) * 2;
          var estrecho = 1 - Math.pow(Math.max(0, v - 0.55) / 0.45, 2) * (0.38 + azarP(7) * 0.14);
          pos.setX(i, x * estrecho); pos.setZ(i, z);
          pos.setY(i, y + Math.sin(u * 2.2 + v * 3 + semilla) * 0.025 + Math.sin(u * 7 + semilla * 3) * 0.012 * v);
        }
        geo.computeVertexNormals(); geo.userData.cache = true; cacheGeo[clave] = geo; return geo;
      }
      /* Hoja con borde dentado, pliegue central y punta: geometría propia, no
         un pétalo reutilizado. En macro se ven el nervio, las venas y el relieve. */
      function geometriaHoja(ancho, alto, semilla) {
        var clave = "hoja" + ancho + "-" + alto + "-" + semilla;
        if (cacheGeo[clave]) return cacheGeo[clave];
        var geo = new THREE.PlaneGeometry(ancho, alto, 26, 30);
        var pos = geo.attributes.position;
        for (var i = 0; i < pos.count; i++) {
          var x = pos.getX(i), y = pos.getY(i);
          var u = x / (ancho / 2), v = (y + alto / 2) / alto;
          var diente = 1 - Math.abs(Math.sin(v * Math.PI * 11 + semilla)) * 0.10 * u * u;
          var z = Math.abs(u) * 0.14 * (1 - v * 0.4) + Math.sin(v * Math.PI) * 0.05 + Math.sin(u * 6 + semilla * 2 + v * 3) * 0.02 * v;
          var estrecho = 0.45 + Math.sin(v * Math.PI) * 0.55;
          pos.setX(i, x * estrecho * diente); pos.setZ(i, z);
        }
        geo.computeVertexNormals(); geo.userData.cache = true; cacheGeo[clave] = geo; return geo;
      }
      /* ---------- Una rosa 3D: capullo + 3 capas de pétalos curvados ---------- */
      var APERTURA_TIPO = { rosa: 1, peonia: 1.25, tulipan: 0.7, girasol: 1.4, lirio: 0.85, margarita: 1.3, lavanda: 0.6 };
      function crearRosa(clavePaleta, tipo, escala) {
        var pal = PALETAS3D[clavePaleta] || PALETAS3D.rosa;
        var ap = APERTURA_TIPO[tipo] || 1;
        var rosa = new THREE.Group();
        var mat = matPetalo(clavePaleta, 0.38), matInt = matPetalo(clavePaleta, 0.30), matExt = matPetalo(clavePaleta, 0.52);
        /* Capullo EXACTO de flores-3d.html: radio 0.34, 24x18 segmentos.
           Antes usaba geoEsfera() (radio 1): una bola lisa de 2 unidades que
           tapaba los petalos (radio 0.30-0.58) y por eso solo se veia una bola. */
        var capullo = new THREE.Mesh(geoCapullo(), matCapullo(clavePaleta));
        capullo.scale.set(1, 0.82, 1); capullo.position.y = 0.42; capullo.castShadow = true; rosa.add(capullo);
        var matEst = matSimple("est", { color: 0xffd76a, roughness: 0.5 }), matPol = matSimple("pol", { color: 0xffb400, roughness: 0.7 });
        for (var i = 0; i < 9; i++) {
          var a = (i / 9) * Math.PI * 2;
          var fil = new THREE.Mesh(geoCil(), matEst);
          fil.scale.set(0.008, 0.16, 0.008); fil.position.set(Math.cos(a) * 0.09, 0.58, Math.sin(a) * 0.09);
          fil.rotation.set(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5); rosa.add(fil);
          var pol = new THREE.Mesh(geoEsfera(), matPol);
          pol.scale.setScalar(0.02); pol.position.set(Math.cos(a) * 0.13, 0.65, Math.sin(a) * 0.13); rosa.add(pol);
        }
        for (var j = 0; j < 3; j++) {
          var p0 = new THREE.Mesh(geometriaPetalo(0.42, 0.55, 0.16, 0.05, j + 1), matInt);
          var a0 = (j / 3) * Math.PI * 2 + 0.5;
          p0.position.set(Math.cos(a0) * 0.16, 0.52, Math.sin(a0) * 0.16);
          p0.rotation.set(-0.25, -a0 + Math.PI, 0.15); p0.castShadow = false; rosa.add(p0);
        }
        var capas = [
          { n: 5, radio: 0.30, y: 0.38, ancho: 0.55, alto: 0.72, incl: 0.45, copa: 0.20, rizo: 0.16 },
          { n: 7, radio: 0.44, y: 0.26, ancho: 0.68, alto: 0.85, incl: 0.85, copa: 0.24, rizo: 0.26 },
          { n: 9, radio: 0.58, y: 0.12, ancho: 0.80, alto: 0.95, incl: 1.25, copa: 0.28, rizo: 0.38 }
        ];
        capas.forEach(function (capa, ci) {
          for (var k = 0; k < capa.n; k++) {
            var aa = (k / capa.n) * Math.PI * 2 + ci * 0.45;
            var matCapa = ci === 0 ? matInt : (ci === 2 ? matExt : mat);
            var p = new THREE.Mesh(geometriaPetalo(capa.ancho * ap, capa.alto, capa.copa, capa.rizo, k * 7 + ci * 3 + 1), matCapa);
            p.position.set(Math.cos(aa) * capa.radio * ap, capa.y, Math.sin(aa) * capa.radio * ap);
            p.rotation.order = "YXZ"; p.rotation.y = -aa + Math.PI / 2; p.rotation.x = -capa.incl * ap; p.rotation.z = Math.sin(aa * 3 + ci) * 0.12;
            p.castShadow = false; p.receiveShadow = false; rosa.add(p);
          }
        });
        /* Rocio SOBRE los petalos: 16 gotas por rosa, como en flores-3d.html. */
        for (var d = 0; d < 16; d++) {
          var gota = new THREE.Mesh(geoRocio(), matRocio());
          var ag = aleat(d * 7 + 3) * Math.PI * 2;
          var rg = 0.45 + aleat(d * 3 + 5) * 0.35;
          var radioGota = 0.02 + aleat(d * 13 + 1) * 0.026;
          gota.position.set(Math.cos(ag) * rg, 0.22 + aleat(d * 5 + 9) * 0.42, Math.sin(ag) * rg);
          gota.scale.set(radioGota, radioGota * 0.55, radioGota); rosa.add(gota);
        }
        rosa.scale.setScalar(escala || 1);
        return rosa;
      }
      function crearHoja(escala) {
        var hoja = new THREE.Mesh(geometriaHoja(0.55, 0.85, 9), matHoja());
        hoja.scale.setScalar(escala || 1); hoja.castShadow = true; hoja.receiveShadow = true; return hoja;
      }
      function crearTallo(hasta) {
        var curva = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.06, hasta * 0.4, 0.04), V3(-0.05, hasta * 0.75, -0.03), V3(0, hasta, 0)]);
        var grupo = new THREE.Group();
        var tallo = new THREE.Mesh(geoTallo(hasta), matTallo());
        tallo.castShadow = true; grupo.add(tallo);
        var matEsp = matSimple("espina", { color: 0x4a6b2f, roughness: 0.6 });
        for (var i = 0; i < 3; i++) {
          var f = 0.2 + i * 0.3, pto = curva.getPoint(f);
          var espina = new THREE.Mesh(geoEspina(), matEsp);
          espina.position.copy(pto); espina.rotation.z = Math.PI / 2.4 + (i % 2 ? 0.5 : -0.4); espina.rotation.y = i * 1.3;
          grupo.add(espina);
        }
        return grupo;
      }
      /* Posiciones del ramo (las 7 de flores-3d.html + 5 más para ramos de hasta 12). */
      var POS3D = [
        { x: 0, z: 0, y: 3.15, s: 1.15 }, { x: -1.05, z: 0.35, y: 2.85, s: 1.0 }, { x: 1.05, z: 0.35, y: 2.85, s: 1.0 },
        { x: -0.65, z: -0.85, y: 2.75, s: 0.95 }, { x: 0.65, z: -0.85, y: 2.75, s: 0.95 },
        { x: -0.55, z: 0.95, y: 2.6, s: 0.9 }, { x: 0.55, z: 0.95, y: 2.6, s: 0.9 },
        { x: -1.45, z: -0.2, y: 2.6, s: 0.85 }, { x: 1.45, z: -0.2, y: 2.6, s: 0.85 },
        { x: -0.2, z: 1.35, y: 2.5, s: 0.82 }, { x: 0.2, z: -1.35, y: 2.5, s: 0.82 }, { x: 0, z: 0.4, y: 3.35, s: 0.9 }
      ];
      /* ---------- El ramo completo (papel, lazo, jarrón, bokeh, polvo) ---------- */
      function construirRamo(datos) {
        var grupo = new THREE.Group();
        var flores = (datos.flores || []).slice(0, 12);
        var cabezas = [];
        glbUsadasEnRamo = 0; /* contador por ramo: en móvil max 4 rosas GLB */
        flores.forEach(function (f, i) {
          var pos = POS3D[i] || POS3D[POS3D.length - 1];
          var flor = new THREE.Group();
          var clavePal = COLOR_FLOR_3D[f.color] || "rosa";
          /* Rosa Meshy (GLB) solo para las rojas: es el único GLB que
             existe por ahora (assets/rosa-meshy.glb). El resto de colores
             sigue con el modelo procedural; si el GLB falta o falla,
             crearRosaGLB cae solo al procedural. */
          var rosa = (f.color === "rojo" && MODELOS_GLB.rojo) ? crearRosaGLB(f.tipo, pos.s) : crearRosa(clavePal, f.tipo, pos.s);
          rosa.rotation.set((aleat(i + 1) - 0.5) * 0.25, aleat(i + 5) * Math.PI, (aleat(i + 9) - 0.5) * 0.25);
          flor.add(rosa);
          var tallo = crearTallo(pos.y); tallo.position.y = -pos.y; flor.add(tallo);
          for (var h = 0; h < 2; h++) {
            var hoja = crearHoja(0.9 + aleat(i * 2 + h) * 0.4);
            hoja.position.set(h ? 0.35 : -0.35, -pos.y * 0.45 + h * 0.5, 0.1);
            hoja.rotation.set(-0.9 + h * 0.4, h ? 0.9 : -0.9, h ? -0.7 : 0.7);
            flor.add(hoja);
          }
          flor.position.set(pos.x, pos.y, pos.z);
          /* La cabeza que se anima y se enfoca es la rosa en sí (posición del ramo). */
          var cabeza = rosa; cabeza.userData = { indice: i, fase: aleat(i + 2) * 6.28, rx: rosa.rotation.x, rz: rosa.rotation.z, esc: pos.s, tipo: f.tipo, posRamo: V3(pos.x, pos.y, pos.z) };
          grupo.add(flor); cabezas.push(cabeza);
          if (f.memoria) {
            var punto = new THREE.Mesh(geoEsfera(), matSimple("punto", { color: 0xe9c46a, emissive: 0x8a6d1f, emissiveIntensity: 0.7, roughness: 0.4 }));
            punto.scale.setScalar(0.045); punto.position.set(pos.x + 0.30, pos.y + 0.30, pos.z + 0.16);
            punto.userData.esPunto = true; punto.userData.indice = i;
            grupo.add(punto);
          }
        });
        var matPanic = matSimple("pani", { color: 0xfff6e8, roughness: 0.6 });
        var inst = new THREE.InstancedMesh(geoEsfera(), matPanic, 30);
        var dummy = new THREE.Object3D(), k = 0;
        for (var n = 0; n < 30; n++) {
          var a = aleat(n + 20) * Math.PI * 2, r = 0.4 + aleat(n + 40) * 1.3;
          dummy.position.set(Math.cos(a) * r, 2.5 + aleat(n + 60) * 0.9, Math.sin(a) * r);
          dummy.scale.setScalar(0.045 + aleat(n + 80) * 0.03); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
          inst.setMatrixAt(k++, dummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true; grupo.add(inst);
        /* Rocio flotante eliminado: antes era un InstancedMesh de 16 gotas
           colocadas en el aire delante de las cabezas (z + 0.5), no sobre los
           petalos. El rocio ahora va por rosa dentro de crearRosa(). */
        var env = (typeof ENVOLTORIOS !== "undefined" && ENVOLTORIOS[datos.envoltorio]) ? ENVOLTORIOS[datos.envoltorio] : { relleno: "#cfa96f", trazo: "#a97f42" };
        var lz = (typeof LAZOS !== "undefined" && LAZOS[datos.lazo]) ? LAZOS[datos.lazo] : { base: "#c22633", oscuro: "#8f1622" };
        var papel = new THREE.Mesh(geoCache("papel1", function () { return new THREE.CylinderGeometry(1.55, 0.35, 2.4, 24, 1, true); }), matPapel(env.relleno));
        papel.position.y = 1.15; papel.castShadow = true; papel.receiveShadow = true; grupo.add(papel);
        var papel2 = new THREE.Mesh(geoCache("papel2", function () { return new THREE.CylinderGeometry(1.48, 0.33, 2.3, 24, 1, true); }), matPapel(env.trazo));
        papel2.position.y = 1.18; papel2.rotation.y = 0.7; grupo.add(papel2);
        var lazo = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 10, 24), matLazo(lz.base));
        lazo.position.y = 0.55; lazo.rotation.x = Math.PI / 2; grupo.add(lazo);
        var jarron = new THREE.Mesh(geoCache("jarron", function () { return new THREE.CylinderGeometry(0.85, 0.65, 1.1, 32); }), matJarron());
        jarron.position.y = -0.55; grupo.add(jarron);
        var agua = new THREE.Mesh(geoCache("agua", function () { return new THREE.CylinderGeometry(0.78, 0.6, 0.55, 32); }), matAgua());
        agua.position.y = -0.75; grupo.add(agua);
        return { grupo: grupo, cabezas: cabezas };
      }
      /* ================= Escenas 3D EXCLUSIVAS por festividad =================
         El ramo de flores es SOLO para las festividades de flores/regalo
         romantico (Sant Jordi, Dia de la Madre, cumpleanos,
         boda, aniversario...). San Valentin tiene su propia escena con un
         corazon 3D grande. Cada una de las demas festividades tiene su
         propia escena 3D exclusiva, construida con el MISMO motor Three.js
         (mismas camaras, recorrido, luz cinematografica, profundidad de
         campo y particulas): nada de imagenes planas ni SVG. */
      var ESCENA_POR_OCASION = {
        navidad: "navidad", "sant-esteve": "navidad", reyes: "reyes",
        "semana-santa": "semana-santa", pascua: "pascua", "san-juan": "hoguera",
        "todos-santos": "velas-memoria", bautizo: "bautizo", comunion: "comunion",
        pesaj: "pesaj", "rosh-hashana": "rosh", "yom-kipur": "libro-velas",
        sucot: "sucot", hanukkah: "hanukkah", ramadan: "mezquita",
        "eid-fitr": "eid", "eid-adha": "eid", mawlid: "mezquita-verde",
        "ano-islamico": "luna-libro", diwali: "diwali", holi: "holi",
        navratri: "navratri", vesak: "vesak", losar: "losar",
        "ano-budista": "songkran", vaisakhi: "vaisakhi", gurpurab: "templo-dorado",
        "ano-chino": "dragon-chino", "ano-lunar": "farolillos",
        "medio-otono": "medio-otono", graduacion: "graduacion",
        jubilacion: "jubilacion", anonuevo: "ano-nuevo", "ano-nuevo": "ano-nuevo",
        halloween: "halloween", "dia-muertos": "altar-muertos",
        "dia-trabajo": "trabajo", "sant-jordi": "sant-jordi", "sanvalentin": "san-valentin"
      };
      /* Festividades que SI llevan el ramo de flores como protagonista. */
      var OCASIONES_RAMO = { "dia-madre": 1, "dia-padre": 1, cumpleanos: 1, boda: 1, aniversario: 1, gracias: 1, perdon: 1, animo: 1, "dia-mujer": 1, "baby-shower": 1, "raksha-bandhan": 1 };
      function escenaDe(datos) {
        if (!datos || !datos.ocasion) return "ramo";
        if (OCASIONES_RAMO[datos.ocasion]) return "ramo";
        if (datos.estilo3d === "ramo") return "ramo";
        return ESCENA_POR_OCASION[datos.ocasion] || "ramo";
      }
      /* ---------- Mini-ayudantes de construccion procedural ---------- */
      function malla(geo, mat, x, y, z, sx, sy, sz) {
        var m = new THREE.Mesh(geo, mat);
        m.position.set(x || 0, y || 0, z || 0);
        if (sx !== undefined) m.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz);
        m.castShadow = false; m.receiveShadow = false; return m;
      }
      function esfera(r, mat, x, y, z, sx, sy, sz) { return malla(geoEsfera32(), mat, x, y, z, sx === undefined ? r : r * sx, sy === undefined ? r : r * sy, sz === undefined ? r : r * sz); }
      function cilindro(rt, rb, h, mat, x, y, z, seg) { var s = seg || 28; return malla(geoCache("cil" + rt + "-" + rb + "-" + h + "-" + s, function () { return new THREE.CylinderGeometry(rt, rb, h, s); }), mat, x, y, z); }
      function caja(w, h, d, mat, x, y, z) { return malla(geoCache("caja" + w + "-" + h + "-" + d, function () { return new THREE.BoxGeometry(w, h, d); }), mat, x, y, z); }
      function cono(r, h, mat, x, y, z, seg) { var s = seg || 28; return malla(geoCache("cono" + r + "-" + h + "-" + s, function () { return new THREE.ConeGeometry(r, h, s); }), mat, x, y, z); }
      function toro(r, t, mat, x, y, z) { return malla(geoCache("toro" + r + "-" + t, function () { return new THREE.TorusGeometry(r, t, 12, 40); }), mat, x, y, z); }
      function matC(clave, color, rug, extra) {
        var p = { color: color, roughness: rug === undefined ? 0.55 : rug };
        if (extra) for (var k in extra) p[k] = extra[k];
        return matSimple(clave, p);
      }
      function matOro() { if (!cacheMat.oroPrem) cacheMat.oroPrem = new THREE.MeshPhysicalMaterial({ color: 0xd9a441, metalness: 0.85, roughness: 0.28, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 1.1 }); return cacheMat.oroPrem; }
      function matTerciopelo(hex) { var k = "terc" + hex; if (!cacheMat[k]) cacheMat[k] = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.92, sheen: 1, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.5, envMapIntensity: 0.35 }); return cacheMat[k]; }
      function texMadera() { if (cacheTex.madera) return cacheTex.madera; var cv = document.createElement("canvas"); cv.width = cv.height = 512; var g = cv.getContext("2d"); g.fillStyle = "#7a5230"; g.fillRect(0, 0, 512, 512); for (var i = 0; i < 46; i++) { g.strokeStyle = i % 2 ? "rgba(60,32,12,0.35)" : "rgba(200,150,90,0.22)"; g.lineWidth = 1.5 + Math.random() * 3; g.beginPath(); var x = Math.random() * 512; g.moveTo(x, 0); g.bezierCurveTo(x + (Math.random() - 0.5) * 30, 170, x + (Math.random() - 0.5) * 30, 340, x, 512); g.stroke(); } var tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cacheTex.madera = tx; return tx; }
      function llamaSprite(x, y, z, esc) {
        var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texLlama(), transparent: true, depthWrite: false }));
        s.position.set(x, y, z); s.scale.set(0.32 * (esc || 1), 0.5 * (esc || 1), 1); return s;
      }
      function vela3D(x, y, z, alto, colorCera) {
        var g = new THREE.Group();
        g.add(cilindro(0.09, 0.09, alto, matC("vela-" + (colorCera || "blanca"), colorCera || 0xfff6e8, 0.4), 0, alto / 2, 0));
        g.add(llamaSprite(0, alto + 0.22, 0, 1));
        g.position.set(x, y, z); return g;
      }
      function farolillo3D(color, x, y, z, esc) {
        var g = new THREE.Group();
        var rojo = matC("farol-" + color, color, 0.35, { emissive: color, emissiveIntensity: 0.35 });
        g.add(esfera(0.42, rojo, 0, 0, 0, 1, 1.15, 1));
        g.add(cilindro(0.12, 0.12, 0.08, matC("farol-oro", 0xf4c95d, 0.3, { metalness: 0.6 }), 0, 0.52, 0));
        g.add(cilindro(0.12, 0.12, 0.08, matC("farol-oro2", 0xf4c95d, 0.3, { metalness: 0.6 }), 0, -0.52, 0));
        g.add(llamaSprite(0, 0, 0, 0.7));
        g.position.set(x, y, z); g.scale.setScalar(esc || 1); return g;
      }
      function figuraHumana(ropa, piel, x, y, z, esc, sombrero) {
        var g = new THREE.Group();
        g.add(cono(0.55, 1.5, matC("fig-ropa-" + ropa, ropa, 0.6), 0, 0.75, 0));
        g.add(esfera(0.34, matC("fig-piel", piel, 0.5), 0, 1.85, 0));
        if (sombrero === "corona") g.add(cono(0.36, 0.4, matC("fig-corona", 0xf4c95d, 0.25, { metalness: 0.7 }), 0, 2.25, 0));
        else if (sombrero === "turbante") g.add(esfera(0.38, matC("fig-turb", 0xffffff, 0.6), 0, 2.1, 0, 1, 0.7, 1));
        else if (sombrero === "gorro") { g.add(esfera(0.36, matC("fig-gorro", 0xc2182e, 0.6), 0, 2.1, 0, 1, 0.75, 1)); g.add(esfera(0.1, matC("fig-pompon", 0xffffff, 0.7), 0, 2.32, 0.1)); }
        g.position.set(x, y, z); g.scale.setScalar(esc || 1); return g;
      }
      function diya3D(x, y, z, esc) {
        var g = new THREE.Group();
        var cuenco = esfera(0.2, matC("diya-cobre", 0xc47f2a, 0.35, { metalness: 0.5, emissive: 0x7a4a08, emissiveIntensity: 0.4 }), 0, 0, 0, 1, 0.55, 1);
        g.add(cuenco); var bordeD = toro(0.2, 0.03, matOro(), 0, 0.05, 0); bordeD.rotation.x = Math.PI / 2; g.add(bordeD); g.add(llamaSprite(0, 0.28, 0, 1));
        g.position.set(x, y, z); g.scale.setScalar(esc || 1); return g;
      }
      function luna3D(x, y, z, esc) {
        var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texLuna(), transparent: true, depthWrite: false }));
        s.position.set(x, y, z); s.scale.set(1.8 * (esc || 1), 1.8 * (esc || 1), 1); return s;
      }
      function estrella3D(x, y, z, esc, color) {
        var o = malla(geoOcta(), matC("estrella-" + (color || "oro"), color || 0xffd76e, 0.2, { emissive: color || 0xffd76e, emissiveIntensity: 0.9 }), x, y, z, esc || 1);
        return o;
      }
      /* ---------- Escenas exclusivas (cada una: grupo + heroes para camaras) ---------- */
      function construirEscenaExclusiva(datos) {
        var grupo = new THREE.Group(), cabezas = [];
        var tipo = escenaDe(datos);
        function heroe(obj, x, y, z, esc, t) {
          obj.position.set(x, y, z);
          obj.userData = { indice: cabezas.length, fase: aleat(cabezas.length + 2) * 6.28, rx: 0, rz: 0, esc: esc || 1, tipo: t || "rosa", posRamo: V3(x, y, z) };
          grupo.add(obj); cabezas.push(obj); return obj;
        }
        function base(y, color) {
          var b = cilindro(2.1, 2.3, 0.35, matC("base-" + tipo, color || 0x3a2f28, 0.8), 0, y, 0, 28);
          b.receiveShadow = true; grupo.add(b);
        }
        if (tipo === "navidad") {
          base(-1.1, 0x2a2118);
          var noel = figuraHumana(0xc2182e, 0xf2c9a0, -1.2, -0.9, 0.3, 1, "gorro");
          noel.add(esfera(0.42, matC("noel-barba", 0xffffff, 0.8), 0, 1.55, 0.28, 1, 0.8, 0.6));
          noel.add(toro(0.52, 0.07, matC("noel-cinto", 0x1a1a1a, 0.5), 0, 0.95, 0));
          noel.add(caja(0.2, 0.15, 0.06, matOro(), 0, 0.95, 0.52));
          var ribete = toro(0.37, 0.08, matC("noel-piel", 0xffffff, 0.95), 0, 2.08, 0); ribete.rotation.x = Math.PI / 2; noel.add(ribete);
          heroe(crearHeroeGLB("santa", 2.5, noel), -1.2, -0.9, 0.3, 1, "rosa");
          var arbol = new THREE.Group();
          arbol.add(cono(1.1, 1.4, matC("arbol1", 0x1d5c2e, 0.7), 0, 1.2, 0));
          arbol.add(cono(0.85, 1.2, matC("arbol2", 0x256b35, 0.7), 0, 2.0, 0));
          arbol.add(cono(0.6, 1.0, matC("arbol3", 0x2f7d46, 0.7), 0, 2.7, 0));
          arbol.add(estrella3D(0, 3.5, 0, 1.2));
          for (var ai = 0; ai < 8; ai++) arbol.add(esfera(0.09, matC("bola" + ai, [0xff5c6e, 0xf4c95d, 0x7fd4ff][ai % 3], 0.25, { emissive: [0xff5c6e, 0xf4c95d, 0x7fd4ff][ai % 3], emissiveIntensity: 0.4 }), (aleat(ai + 1) - 0.5) * 1.4, 0.9 + ai * 0.25, (aleat(ai + 9) - 0.5) * 1.4));
          arbol.add(cilindro(0.16, 0.22, 0.5, new THREE.MeshStandardMaterial({ map: texMadera(), roughness: 0.85 }), 0, 0.25, 0));
          heroe(crearHeroeGLB("arbol", 3.4, arbol), 1.1, -0.9, -0.4, 1, "rosa");
          grupo.add(caja(0.45, 0.35, 0.45, matC("regalo-arbol1", 0xc2182e, 0.5), 0.3, -0.72, 0.6));
          grupo.add(caja(0.35, 0.3, 0.35, matC("regalo-arbol2", 0x1d5c8c, 0.5), 1.9, -0.75, 0.2));
          var pesebre = new THREE.Group();
          pesebre.add(caja(1.1, 0.18, 0.6, matC("pesebre-mad", 0x8a6a42, 0.8), 0, 0.1, 0));
          pesebre.add(esfera(0.22, matC("nino", 0xf2c9a0, 0.5), 0, 0.35, 0));
          pesebre.add(esfera(0.16, matC("nino-manto", 0xffffff, 0.7), 0, 0.22, 0.12, 1, 0.6, 1));
          pesebre.add(estrella3D(0, 1.5, 0, 0.9));
          pesebre.add(figuraHumana(0x2a4a7a, 0xd9a066, -0.55, 0.18, 0.1, 0.32));
          pesebre.add(figuraHumana(0x3a5c2e, 0xc9a06a, 0.55, 0.18, -0.1, 0.32));
          for (var pi = 0; pi < 6; pi++) { var paja = cilindro(0.02, 0.02, 0.5, matC("paja" + pi, 0xe8c96a, 0.8), -0.4 + pi * 0.16, 0.22, 0.05); paja.rotation.z = 1.2 + pi * 0.2; pesebre.add(paja); }
          heroe(pesebre, 0.1, -0.9, 1.1, 0.9, "rosa");
          grupo.add(vela3D(-1.9, -0.9, -1.0, 0.7)); grupo.add(vela3D(1.9, -0.9, 1.0, 0.7));
        } else if (tipo === "reyes") {
          base(-1.1, 0x241a30);
          var colores = [0x6b2d8c, 0xc2182e, 0x1d5c8c];
          for (var ri = 0; ri < 3; ri++) {
            var rey = figuraHumana(colores[ri], 0xd9a066, -1.6 + ri * 1.6, -0.9, (ri - 1) * 0.4, 1, "corona");
            rey.add(caja(0.4, 0.3, 0.3, matC("regalo" + ri, [0xf4c95d, 0xff5c6e, 0x7fd4ff][ri], 0.4), 0.3, 0.9, 0.3));
            heroe(rey, -1.6 + ri * 1.6, -0.9, (ri - 1) * 0.4, 1, "rosa");
          }
          var camello = new THREE.Group();
          camello.add(esfera(0.7, matC("camello", 0xc9a06a, 0.8), 0, 1.2, 0, 1.5, 1, 0.9));
          camello.add(cono(0.4, 0.5, matC("camello-joroba", 0xb08a52, 0.8), 0, 1.85, 0));
          var cuello = cilindro(0.16, 0.2, 1.1, matC("camello2", 0xc9a06a, 0.8), 0.75, 1.9, 0); cuello.rotation.z = -0.6; camello.add(cuello);
          camello.add(caja(0.55, 0.3, 0.3, matC("camello-cab", 0xc9a06a, 0.8), 1.15, 2.45, 0));
          for (var ci = 0; ci < 4; ci++) camello.add(cilindro(0.09, 0.09, 1.0, matC("camello-pata", 0xa8824e, 0.8), -0.5 + (ci % 2) * 1.0, 0.5, -0.25 + Math.floor(ci / 2) * 0.5));
          heroe(camello, 0, -0.9, -1.6, 0.85, "rosa");
          grupo.add(estrella3D(0, 4.6, -1.5, 1.6));
        } else if (tipo === "semana-santa") {
          base(-1.1, 0x1e1430);
          var cruz = new THREE.Group();
          cruz.add(caja(0.22, 2.6, 0.22, matC("cruz-mad", 0x6b4a2a, 0.8), 0, 1.3, 0));
          cruz.add(caja(1.3, 0.22, 0.22, matC("cruz-mad2", 0x6b4a2a, 0.8), 0, 2.0, 0));
          cruz.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: texSuave(), color: 0xffe9b0, transparent: true, opacity: 0.7, depthWrite: false })));
          cruz.children[2].scale.set(3.2, 3.2, 1); cruz.children[2].position.set(0, 2.0, 0);
          heroe(cruz, 0, -0.9, 0, 1.1, "rosa");
          var corona = toro(0.55, 0.09, matC("corona-esp", 0x5c3a1a, 0.8), 0, 0.4, 0); corona.rotation.x = Math.PI / 2; grupo.add(corona);
          grupo.add(vela3D(-1.6, -0.9, 0.6, 1.1)); grupo.add(vela3D(1.6, -0.9, 0.6, 1.1)); grupo.add(vela3D(-1.6, -0.9, -0.8, 0.9)); grupo.add(vela3D(1.6, -0.9, -0.8, 0.9));
        } else if (tipo === "pascua") {
          base(-1.1, 0x1d3a24);
          var huevos = [0xff9ec4, 0x7fd4ff, 0xf4c95d, 0xc3aef0];
          for (var hi = 0; hi < 4; hi++) {
            var huevo = esfera(0.55, matC("huevo" + hi, huevos[hi], 0.3, { clearcoat: 0.6 }), -1.4 + hi * 0.95, -0.1, (hi % 2 ? 0.4 : -0.3), 1, 1.3, 1);
            heroe(huevo, -1.4 + hi * 0.95, -0.1, (hi % 2 ? 0.4 : -0.3), 1, "rosa");
          }
          var conejo = new THREE.Group();
          conejo.add(esfera(0.55, matC("conejo", 0xffffff, 0.7), 0, 0.6, 0));
          conejo.add(esfera(0.4, matC("conejo2", 0xffffff, 0.7), 0, 1.35, 0));
          conejo.add(cilindro(0.09, 0.12, 0.8, matC("conejo-oreja", 0xffffff, 0.7), -0.18, 1.95, 0));
          conejo.add(cilindro(0.09, 0.12, 0.8, matC("conejo-oreja2", 0xffffff, 0.7), 0.18, 1.95, 0));
          heroe(conejo, 0.2, -0.9, -1.3, 0.9, "rosa");
        } else if (tipo === "hoguera") {
          base(-1.1, 0x1a1210);
          var hoguera = new THREE.Group();
          for (var gi = 0; gi < 5; gi++) { var tronco = cilindro(0.12, 0.12, 1.6, matC("tronco" + gi, 0x5c3a1a, 0.85), 0, 0.35, 0); tronco.rotation.z = 0.9; tronco.rotation.y = gi * 1.26; hoguera.add(tronco); }
          hoguera.add(llamaSprite(0, 1.1, 0, 2.6)); hoguera.add(llamaSprite(0.2, 0.8, 0.2, 1.8));
          var luzF = new THREE.PointLight(0xff7a2a, 14, 12, 1.6); luzF.position.set(0, 1.5, 0); hoguera.add(luzF);
          heroe(hoguera, 0, -0.9, 0, 1.2, "rosa");
          grupo.add(vela3D(-1.8, -0.9, 0.8, 0.6)); grupo.add(vela3D(1.8, -0.9, -0.8, 0.6));
        } else if (tipo === "velas-memoria") {
          base(-1.1, 0x26221c);
          for (var vi = 0; vi < 5; vi++) grupo.add(vela3D(-1.6 + vi * 0.8, -0.9, (vi % 2 ? 0.5 : -0.5), 0.8 + (vi % 3) * 0.35));
          var cruzP = new THREE.Group();
          cruzP.add(caja(0.16, 1.6, 0.16, matC("cruzp", 0x8a8a8a, 0.5, { metalness: 0.5 }), 0, 0.8, 0));
          cruzP.add(caja(0.9, 0.16, 0.16, matC("cruzp2", 0x8a8a8a, 0.5, { metalness: 0.5 }), 0, 1.2, 0));
          heroe(cruzP, 0, -0.9, -0.9, 1, "rosa");
          var rosaB = crearRosa("blanco", "rosa", 1); heroe(rosaB, 0.9, 1.6, 0.7, 1, "rosa");
        } else if (tipo === "bautizo") {
          base(-1.1, 0x14324a);
          var pila = new THREE.Group();
          pila.add(cilindro(0.7, 0.45, 1.2, matC("pila-piedra", 0xd8d2c4, 0.7), 0, 0.6, 0));
          pila.add(cilindro(0.85, 0.85, 0.25, matC("pila-borde", 0xd8d2c4, 0.7), 0, 1.3, 0));
          pila.add(cilindro(0.75, 0.75, 0.08, matC("pila-agua", 0x7fb8ff, 0.1, { transparent: true, opacity: 0.9 }), 0, 1.42, 0));
          heroe(pila, 0, -0.9, 0, 1.1, "rosa");
          var paloma = new THREE.Group();
          paloma.add(esfera(0.4, matC("paloma", 0xffffff, 0.6), 0, 0, 0, 1.2, 0.9, 1));
          paloma.add(esfera(0.24, matC("paloma2", 0xffffff, 0.6), 0.45, 0.25, 0));
          var ala = esfera(0.35, matC("paloma-ala", 0xeef2fb, 0.6), -0.1, 0.25, 0.1, 1.4, 0.25, 0.8); paloma.add(ala);
          heroe(paloma, -1.3, 1.8, -0.6, 1, "rosa");
          grupo.add(vela3D(1.7, -0.9, 0.8, 0.8));
        } else if (tipo === "comunion") {
          base(-1.1, 0x2a2118);
          var caliz = new THREE.Group();
          caliz.add(cilindro(0.55, 0.3, 0.5, matC("caliz-oro", 0xf4c95d, 0.2, { metalness: 0.8 }), 0, 1.5, 0));
          caliz.add(cilindro(0.1, 0.1, 0.9, matC("caliz-tallo", 0xf4c95d, 0.2, { metalness: 0.8 }), 0, 0.8, 0));
          caliz.add(cilindro(0.45, 0.55, 0.15, matC("caliz-base", 0xf4c95d, 0.2, { metalness: 0.8 }), 0, 0.3, 0));
          caliz.add(cilindro(0.32, 0.32, 0.05, matC("hostia", 0xffffff, 0.5), 0, 2.15, 0));
          heroe(caliz, 0, -0.9, 0, 1.1, "rosa");
          for (var ti = 0; ti < 5; ti++) { var trigo = cono(0.09, 0.9, matC("trigo" + ti, 0xe8a83e, 0.6), -1.2 + ti * 0.6, 0.6, 0.9); grupo.add(trigo); }
          grupo.add(vela3D(-1.8, -0.9, -0.6, 0.8)); grupo.add(vela3D(1.8, -0.9, -0.6, 0.8));
        } else if (tipo === "pesaj") {
          base(-1.1, 0x123c2b);
          var copa = new THREE.Group();
          copa.add(cilindro(0.4, 0.25, 0.7, matC("copa-vino", 0x9d2246, 0.1, { transparent: true, opacity: 0.9 }), 0, 1.4, 0));
          copa.add(cilindro(0.08, 0.08, 0.8, matC("copa-tallo", 0xf4c95d, 0.2, { metalness: 0.7 }), 0, 0.7, 0));
          heroe(copa, -0.9, -0.9, 0.2, 1.1, "rosa");
          var matza = caja(1.0, 0.08, 0.7, matC("matza", 0xe8d9a8, 0.8), 0.9, -0.2, 0.4); heroe(matza, 0.9, -0.2, 0.4, 1, "rosa");
          var mar = cilindro(1.0, 1.0, 0.1, matC("mar-azul", 0x1d5f7a, 0.2), 0.6, -0.95, -1.2, 28); grupo.add(mar);
          grupo.add(vela3D(1.8, -0.9, -0.9, 0.7));
        } else if (tipo === "rosh") {
          base(-1.1, 0x3d2405);
          var manzana = esfera(0.65, matC("manzana", 0xc2182e, 0.25, { clearcoat: 0.8 }), -0.9, 0.2, 0.2, 1, 0.95, 1);
          heroe(manzana, -0.9, 0.2, 0.2, 1.1, "rosa");
          var miel = new THREE.Group();
          miel.add(cilindro(0.45, 0.45, 0.8, matC("miel", 0xe8a83e, 0.2, { transparent: true, opacity: 0.95 }), 0, 0.4, 0));
          miel.add(cilindro(0.5, 0.5, 0.12, matC("miel-tapa", 0xf4c95d, 0.3, { metalness: 0.6 }), 0, 0.85, 0));
          heroe(miel, 0.9, -0.9, 0.3, 1.1, "rosa");
          var shofar = toro(0.5, 0.14, matC("shofar", 0xe8d9a8, 0.6), 0, 2.2, -0.8); shofar.rotation.x = 0.6; heroe(shofar, 0, 2.2, -0.8, 1, "rosa");
        } else if (tipo === "libro-velas") {
          base(-1.1, 0x101826);
          var libro = new THREE.Group();
          var pag1 = caja(1.0, 0.12, 1.3, matC("libro-pag", 0xfff6e8, 0.8), -0.48, 0.15, 0); pag1.rotation.z = 0.18; libro.add(pag1);
          var pag2 = caja(1.0, 0.12, 1.3, matC("libro-pag2", 0xfff6e8, 0.8), 0.48, 0.15, 0); pag2.rotation.z = -0.18; libro.add(pag2);
          libro.add(caja(0.18, 0.1, 1.3, matC("libro-lomo", 0x7c2d12, 0.6), 0, 0.05, 0));
          heroe(libro, 0, -0.9, 0.2, 1.1, "rosa");
          grupo.add(vela3D(-1.7, -0.9, 0.7, 1.0)); grupo.add(vela3D(1.7, -0.9, 0.7, 1.0));
          grupo.add(estrella3D(0, 3.2, -1.0, 1.1, 0xd9e2ec));
        } else if (tipo === "sucot") {
          base(-1.1, 0x27331a);
          var suca = new THREE.Group();
          for (var si = 0; si < 4; si++) suca.add(cilindro(0.08, 0.08, 2.0, matC("suca-poste", 0x8a6a42, 0.8), -0.9 + (si % 2) * 1.8, 1.0, -0.7 + Math.floor(si / 2) * 1.4));
          suca.add(caja(2.2, 0.12, 1.8, matC("suca-techo", 0x2c5a24, 0.8), 0, 2.05, 0));
          for (var fi = 0; fi < 5; fi++) suca.add(esfera(0.18, matC("suca-fruta" + fi, [0xf68b2c, 0xc2182e, 0xf4c95d][fi % 3], 0.4), -0.8 + fi * 0.4, 1.85, 0.5));
          heroe(suca, 0, -0.9, 0, 1.1, "rosa");
        } else if (tipo === "hanukkah") {
          base(-1.1, 0x0a1e42);
          var menora = new THREE.Group();
          menora.add(cilindro(0.09, 0.09, 2.0, matC("menora-oro", 0xf4c95d, 0.25, { metalness: 0.8 }), 0, 1.0, 0));
          menora.add(cilindro(0.5, 0.6, 0.15, matC("menora-base", 0xf4c95d, 0.25, { metalness: 0.8 }), 0, 0.08, 0));
          menora.add(cilindro(1.5, 1.5, 0.08, matC("menora-barra", 0xf4c95d, 0.25, { metalness: 0.8 }), 0, 1.15, 0));
          for (var mi = 0; mi < 9; mi++) { menora.add(cilindro(0.07, 0.07, 0.55, matC("menora-vela", 0xffffff, 0.4), -1.4 + mi * 0.35, 1.45, 0)); menora.add(llamaSprite(-1.4 + mi * 0.35, 1.95, 0, 0.9)); }
          menora.add(cilindro(0.07, 0.07, 0.8, matC("menora-vela-c", 0xfff6e8, 0.4), 0, 1.6, 0)); menora.add(llamaSprite(0, 2.15, 0, 1.2));
          var aroMen = toro(0.55, 0.05, matOro(), 0, 0.16, 0); aroMen.rotation.x = Math.PI / 2; menora.add(aroMen);
          heroe(crearHeroeGLB("menora", 2.4, menora), 0, -0.9, 0, 1.15, "rosa");
          var dreidel = caja(0.5, 0.5, 0.5, matC("dreidel", 0x1d3f7c, 0.4), 1.6, -0.5, 0.8); dreidel.rotation.set(0.6, 0.7, 0); heroe(dreidel, 1.6, -0.5, 0.8, 1, "rosa");
        } else if (tipo === "mezquita" || tipo === "mezquita-verde") {
          base(-1.1, tipo === "mezquita-verde" ? 0x0e3a24 : 0x0d1440);
          var verde = tipo === "mezquita-verde";
          var mezq = new THREE.Group();
          mezq.add(caja(1.8, 1.2, 1.2, matC("mezq-cuerpo", verde ? 0x1d6a44 : 0xe8e2d2, 0.7), 0, 0.6, 0));
          mezq.add(esfera(0.75, matC("mezq-cupula", verde ? 0x2f9e5f : 0xf4c95d, 0.3, { metalness: 0.4 }), 0, 1.35, 0, 1, 0.75, 1));
          for (var mqi = 0; mqi < 2; mqi++) { mezq.add(cilindro(0.12, 0.14, 2.2, matC("mezq-min", verde ? 0x1d6a44 : 0xe8e2d2, 0.7), -1.2 + mqi * 2.4, 1.1, 0)); mezq.add(cono(0.18, 0.5, matC("mezq-punta", 0xf4c95d, 0.3, { metalness: 0.6 }), -1.2 + mqi * 2.4, 2.4, 0)); }
          heroe(crearHeroeGLB("mezquita", 2.6, mezq), 0, -0.9, -0.3, 1.1, "rosa");
          grupo.add(luna3D(-2.2, 3.4, -1.2, 1.1));
          grupo.add(farolillo3D(0xf4c95d, 1.9, 1.6, 0.7, 0.9));
        } else if (tipo === "eid") {
          base(-1.1, 0x0b3d2a);
          grupo.add(luna3D(0, 3.8, -1.2, 1.4));
          grupo.add(farolillo3D(0xf4c95d, -1.6, 1.8, 0.5, 1));
          grupo.add(farolillo3D(0xff9ec4, 1.6, 1.8, 0.5, 1));
          var dulces = caja(1.2, 0.5, 0.8, matC("dulces", 0x7c4a12, 0.6), 0, -0.6, 0.6); heroe(dulces, 0, -0.6, 0.6, 1, "rosa");
          for (var dui = 0; dui < 6; dui++) grupo.add(esfera(0.12, matC("datil" + dui, 0x5c3a1a, 0.5), -0.4 + dui * 0.16, -0.3, 0.6));
          grupo.add(estrella3D(-1.2, 3.0, -0.5, 0.9)); grupo.add(estrella3D(1.4, 3.2, -0.8, 0.7));
        } else if (tipo === "luna-libro") {
          base(-1.1, 0x0a1230);
          grupo.add(luna3D(0, 3.6, -1.2, 1.5));
          var lib2 = caja(1.2, 0.18, 1.5, matC("libro-luna", 0xfff6e8, 0.8), 0, -0.6, 0.4); heroe(lib2, 0, -0.6, 0.4, 1, "rosa");
          grupo.add(estrella3D(-1.8, 2.8, -0.5, 1)); grupo.add(estrella3D(1.8, 3.0, -0.5, 0.8));
        } else if (tipo === "diwali") {
          base(-1.1, 0x2b0a2e);
          var rangoli = new THREE.Group();
          rangoli.add(cilindro(1.3, 1.3, 0.08, matC("rangoli", 0xff5c8a, 0.6), 0, 0.04, 0, 28));
          rangoli.add(toro(0.9, 0.08, matC("rangoli-oro", 0xf4c95d, 0.3, { metalness: 0.6 }), 0, 0.1, 0));
          rangoli.rotation.x = 0; rangoli.position.y = -0.95;
          grupo.add(rangoli);
          for (var dii = 0; dii < 7; dii++) { var ang = (dii / 7) * Math.PI * 2; grupo.add(diya3D(Math.cos(ang) * 1.5, -0.85, Math.sin(ang) * 1.5, 1.1)); }
          heroe(crearHeroeGLB("diya", 1.5, diyaC), 0, 0.4, 0, 1.2, "rosa");
          grupo.add(estrella3D(0, 3.6, -1.0, 1.2));
        } else if (tipo === "holi") {
          base(-1.1, 0x3d0a3a);
          var colsH = [0xff5c8a, 0xf4c95d, 0x7fd4ff, 0x9ef0a0, 0xff9d45, 0xc3aef0];
          for (var hoi = 0; hoi < 6; hoi++) {
            var vasija = esfera(0.42, matC("holi" + hoi, colsH[hoi], 0.4), -1.5 + hoi * 0.6, -0.2, (hoi % 2 ? 0.5 : -0.4), 1, 0.85, 1);
            heroe(vasija, -1.5 + hoi * 0.6, -0.2, (hoi % 2 ? 0.5 : -0.4), 1, "rosa");
          }
          var pila = cono(0.8, 0.7, matC("holi-pila", 0xff5c8a, 0.6), 0, -0.5, -1.2); heroe(pila, 0, -0.5, -1.2, 1, "rosa");
        } else if (tipo === "navratri") {
          base(-1.1, 0x40060f);
          var diosa = figuraHumana(0xc2182e, 0xd9a066, 0, -0.9, 0, 1.1, null);
          diosa.add(toro(0.5, 0.06, matC("guirnalda", 0xf4c95d, 0.4), 0, 1.1, 0.2));
          heroe(diosa, 0, -0.9, 0, 1.1, "rosa");
          for (var nvi = 0; nvi < 6; nvi++) { var a2 = (nvi / 6) * Math.PI * 2; grupo.add(diya3D(Math.cos(a2) * 1.6, -0.85, Math.sin(a2) * 1.6, 1)); }
        } else if (tipo === "vesak") {
          base(-1.1, 0x0f2e2b);
          var buda = new THREE.Group();
          buda.add(cono(0.9, 1.0, matC("buda-manto", 0xe8a83e, 0.6), 0, 0.5, 0));
          buda.add(esfera(0.32, matC("buda-piel", 0xd9a066, 0.5), 0, 1.25, 0));
          buda.add(esfera(0.34, matC("buda-pelo", 0x1a1a1a, 0.6), 0, 1.38, 0, 1, 0.7, 1));
          heroe(crearHeroeGLB("buda", 2.2, buda), 0, -0.9, -0.3, 1.1, "rosa");
          var loto = new THREE.Group();
          for (var li = 0; li < 8; li++) { var pet = new THREE.Mesh(geometriaPetalo(0.5, 0.7, 0.18, 0.2, li + 1), matPetalo("blanco", 0.4)); var aa = (li / 8) * Math.PI * 2; pet.position.set(Math.cos(aa) * 0.35, 0.2, Math.sin(aa) * 0.35); pet.rotation.set(-0.9, -aa + Math.PI / 2, 0); loto.add(pet); }
          heroe(loto, 1.4, -0.9, 0.7, 1, "rosa");
          grupo.add(vela3D(-1.7, -0.9, 0.7, 0.8));
        } else if (tipo === "losar") {
          base(-1.1, 0x2a1a30);
          var mont = new THREE.Group();
          mont.add(cono(1.2, 2.2, matC("mont1", 0x5c6b7a, 0.8), -0.8, 1.1, 0));
          mont.add(cono(0.9, 1.6, matC("mont-nieve", 0xffffff, 0.7), -0.8, 2.3, 0));
          mont.add(cono(1.0, 1.9, matC("mont2", 0x4a5a6b, 0.8), 0.9, 0.95, -0.3));
          heroe(mont, 0, -0.9, -0.5, 1.1, "rosa");
          for (var bi = 0; bi < 5; bi++) grupo.add(caja(0.28, 0.2, 0.02, matC("bandera" + bi, [0xff5c6e, 0xf4c95d, 0x7fd4ff, 0x9ef0a0, 0xffffff][bi], 0.6), -1.0 + bi * 0.5, 2.6, 0.8));
        } else if (tipo === "songkran") {
          base(-1.1, 0x123c2b);
          var aguaD = cilindro(1.6, 1.6, 0.15, matC("agua-song", 0x7fd4ff, 0.1, { transparent: true, opacity: 0.85 }), 0, -0.85, 0, 28); grupo.add(aguaD);
          var loto2 = new THREE.Group();
          for (var l2i = 0; l2i < 8; l2i++) { var p2 = new THREE.Mesh(geometriaPetalo(0.45, 0.65, 0.18, 0.2, l2i + 1), matPetalo("rosa", 0.4)); var a3 = (l2i / 8) * Math.PI * 2; p2.position.set(Math.cos(a3) * 0.3, 0.15, Math.sin(a3) * 0.3); p2.rotation.set(-0.9, -a3 + Math.PI / 2, 0); loto2.add(p2); }
          heroe(loto2, 0, -0.7, 0, 1.1, "rosa");
          grupo.add(farolillo3D(0xff9d45, -1.6, 1.6, 0.5, 0.9));
        } else if (tipo === "vaisakhi") {
          base(-1.1, 0x3d2405);
          var trigoG = new THREE.Group();
          for (var tgi = 0; tgi < 7; tgi++) { var esp = cono(0.14, 1.2, matC("espiga" + tgi, 0xe8a83e, 0.55), -0.9 + tgi * 0.3, 0.7, (tgi % 2 ? 0.2 : -0.2)); trigoG.add(esp); }
          heroe(trigoG, 0, -0.9, 0, 1.1, "rosa");
          var tambor = cilindro(0.55, 0.55, 0.7, matC("tambor", 0xc2182e, 0.5), 1.5, -0.5, 0.6); tambor.rotation.z = Math.PI / 2; heroe(tambor, 1.5, -0.5, 0.6, 1, "rosa");
        } else if (tipo === "templo-dorado") {
          base(-1.1, 0x2a1a05);
          var templo = new THREE.Group();
          templo.add(caja(1.6, 1.0, 1.2, matC("templo-oro", 0xf4c95d, 0.25, { metalness: 0.7 }), 0, 0.5, 0));
          templo.add(esfera(0.65, matC("templo-cupula", 0xffd76e, 0.2, { metalness: 0.7 }), 0, 1.15, 0, 1, 0.7, 1));
          templo.add(cilindro(0.7, 0.7, 0.2, matC("templo-agua", 0x7fb8ff, 0.2), 0, -0.4, 1.4, 24));
          heroe(templo, 0, -0.9, -0.3, 1.1, "rosa");
          grupo.add(vela3D(-1.7, -0.9, 0.8, 0.7)); grupo.add(vela3D(1.7, -0.9, 0.8, 0.7));
        } else if (tipo === "dragon-chino") {
          base(-1.1, 0x2a0505);
          var dragon = new THREE.Group();
          for (var dri = 0; dri < 7; dri++) {
            var seg = esfera(0.42 - dri * 0.02, matC("dragon" + dri, dri % 2 ? 0xf4c95d : 0xc2182e, 0.35, { metalness: 0.3 }), -1.6 + dri * 0.55, 0.6 + Math.sin(dri * 1.1) * 0.5, Math.cos(dri * 0.9) * 0.3);
            dragon.add(seg);
          }
          var cabD = caja(0.6, 0.5, 0.7, matC("dragon-cab", 0xc2182e, 0.35), -1.95, 1.0, 0); dragon.add(cabD);
          dragon.add(cono(0.12, 0.5, matC("dragon-cuerno", 0xf4c95d, 0.3, { metalness: 0.6 }), -1.95, 1.45, 0.15));
          dragon.add(cono(0.12, 0.5, matC("dragon-cuerno2", 0xf4c95d, 0.3, { metalness: 0.6 }), -1.95, 1.45, -0.15));
          heroe(crearHeroeGLB("dragon-chino", 2.4, dragon), 0, -0.9, 0, 1, "rosa");
          grupo.add(farolillo3D(0xc2182e, 1.7, 1.8, 0.6, 1));
          grupo.add(farolillo3D(0xc2182e, -1.7, 1.5, -0.6, 0.9));
          var sobre = caja(0.7, 0.5, 0.08, matC("sobre-rojo", 0xc2182e, 0.5), 1.5, -0.6, 1.0); heroe(sobre, 1.5, -0.6, 1.0, 1, "rosa");
        } else if (tipo === "farolillos") {
          base(-1.1, 0x1a0a2a);
          grupo.add(farolillo3D(0xc2182e, -1.4, 1.8, 0.3, 1.2));
          grupo.add(farolillo3D(0xf4c95d, 0, 2.2, -0.3, 1.1));
          grupo.add(farolillo3D(0xc2182e, 1.4, 1.8, 0.3, 1.2));
          grupo.add(luna3D(0, 3.8, -1.2, 1.3));
          var pastel = cilindro(0.5, 0.5, 0.25, matC("pastel-luna", 0xb08a52, 0.6), 0, -0.6, 0.8); heroe(pastel, 0, -0.6, 0.8, 1, "rosa");
        } else if (tipo === "medio-otono") {
          base(-1.1, 0x101d42);
          grupo.add(luna3D(0, 3.6, -1.2, 1.6));
          var pastel2 = cilindro(0.55, 0.55, 0.28, matC("pastel2", 0xb08a52, 0.6), -0.8, -0.6, 0.5); heroe(pastel2, -0.8, -0.6, 0.5, 1, "rosa");
          grupo.add(farolillo3D(0xff9d45, 1.5, 1.7, 0.5, 1));
          var conejoL = new THREE.Group();
          conejoL.add(esfera(0.4, matC("conejo-luna", 0xffffff, 0.7), 0, 0.4, 0));
          conejoL.add(esfera(0.3, matC("conejo-luna2", 0xffffff, 0.7), 0, 0.95, 0));
          heroe(conejoL, 0.9, -0.9, -0.8, 0.9, "rosa");
        } else if (tipo === "graduacion") {
          base(-1.1, 0x0d2137);
          var birrete = new THREE.Group();
          birrete.add(caja(1.3, 0.12, 1.3, matC("birrete", 0x1a1a1a, 0.5), 0, 1.6, 0));
          birrete.add(cilindro(0.25, 0.3, 0.4, matC("birrete2", 0x1a1a1a, 0.5), 0, 1.35, 0));
          birrete.add(cilindro(0.03, 0.03, 0.7, matC("borla", 0xf4c95d, 0.4), 0.6, 1.3, 0));
          heroe(crearHeroeGLB("graduacion", 2.0, birrete), 0, -0.9, 0, 1.15, "rosa");
          var diploma = cilindro(0.16, 0.16, 1.1, matC("diploma", 0xfff6e8, 0.6), 1.5, -0.4, 0.6); diploma.rotation.z = Math.PI / 2; heroe(diploma, 1.5, -0.4, 0.6, 1, "rosa");
          for (var lbi = 0; lbi < 3; lbi++) grupo.add(caja(0.9, 0.18, 0.65, matC("libro-g" + lbi, [0xc2182e, 0x1d5c8c, 0x2c5a24][lbi], 0.6), -1.5, -0.75 + lbi * 0.2, 0.5));
        } else if (tipo === "jubilacion") {
          base(-1.1, 0x274435);
          var maleta = caja(1.3, 0.9, 0.4, matC("maleta", 0x8a6a42, 0.7), -0.7, -0.45, 0.2); heroe(maleta, -0.7, -0.45, 0.2, 1, "rosa");
          var reloj = new THREE.Group();
          reloj.add(cilindro(0.6, 0.6, 0.12, matC("reloj", 0xfff6e8, 0.4), 0, 0, 0, 28)); reloj.rotation.x = Math.PI / 2;
          reloj.add(caja(0.06, 0.45, 0.05, matC("reloj-ag", 0x1a1a1a, 0.5), 0, 0.15, 0.1));
          heroe(reloj, 1.2, 0.4, -0.4, 1, "rosa");
          grupo.add(estrella3D(0, 3.4, -1.0, 1.2, 0xffd76e));
        } else if (tipo === "ano-nuevo") {
          base(-1.1, 0x0a0f24);
          var relojN = new THREE.Group();
          relojN.add(cilindro(0.8, 0.8, 0.15, matC("relojN", 0xfff6e8, 0.4), 0, 0, 0, 28)); relojN.rotation.x = Math.PI / 2;
          relojN.add(caja(0.07, 0.6, 0.06, matC("relojN-ag", 0x1a1a1a, 0.5), 0, 0.1, 0.12));
          relojN.add(caja(0.07, 0.45, 0.06, matC("relojN-ag2", 0x1a1a1a, 0.5), 0.12, 0, 0.12));
          heroe(relojN, 0, 1.2, -0.8, 1.1, "rosa");
          for (var coi = 0; coi < 2; coi++) {
            var copa = cilindro(0.28, 0.12, 0.9, matC("copa-champ", 0xdff2ff, 0.1, { transparent: true, opacity: 0.9 }), -0.8 + coi * 1.6, -0.4, 0.7);
            heroe(copa, -0.8 + coi * 1.6, -0.4, 0.7, 1, "rosa");
          }
        } else if (tipo === "halloween") {
          base(-1.1, 0x170b26);
          var calabaza = esfera(0.85, matC("calabaza", 0xf68b2c, 0.55), 0, 0.1, 0, 1, 0.85, 1);
          calabaza.add(cilindro(0.09, 0.13, 0.35, matC("calab-tallo", 0x2f7a34, 0.7), 0, 0.95, 0));
          for (var ri2 = 0; ri2 < 6; ri2++) { var cost = toro(0.85, 0.025, matC("calab-costilla", 0xd96a1a, 0.6), 0, 0.1, 0); cost.rotation.y = ri2 * 0.52; cost.scale.set(1, 0.85, 1); calabaza.add(cost); }
          calabaza.add(esfera(0.12, matC("calab-ojo", 0xffa02a, 0.3, { emissive: 0xff7a00, emissiveIntensity: 0.9 }), -0.3, 0.3, 0.78));
          calabaza.add(esfera(0.12, matC("calab-ojo2", 0xffa02a, 0.3, { emissive: 0xff7a00, emissiveIntensity: 0.9 }), 0.3, 0.3, 0.78));
          calabaza.add(cono(0.2, 0.25, matC("calab-nariz", 0x1a1a1a, 0.4), 0, 0.05, 0.8));
          heroe(crearHeroeGLB("calabaza", 1.9, calabaza), 0, 0.1, 0, 1.2, "rosa");
          var fantasma = new THREE.Group();
          fantasma.add(esfera(0.4, matC("fantasma", 0xffffff, 0.7), 0, 1.2, 0));
          fantasma.add(cono(0.45, 0.9, matC("fantasma2", 0xffffff, 0.7), 0, 0.6, 0));
          fantasma.add(esfera(0.07, matC("fantasma-ojo", 0x1a1a1a, 0.4), -0.14, 1.25, 0.35));
          fantasma.add(esfera(0.07, matC("fantasma-ojo2", 0x1a1a1a, 0.4), 0.14, 1.25, 0.35));
          heroe(fantasma, 1.6, -0.9, -0.7, 0.9, "rosa");
          grupo.add(luna3D(-1.8, 3.4, -1.2, 1));
        } else if (tipo === "altar-muertos") {
          base(-1.1, 0x26122b);
          for (var ali = 0; ali < 3; ali++) grupo.add(caja(2.0 - ali * 0.4, 0.35, 1.2, matC("altar" + ali, [0x7c2d12, 0x9a3412, 0xb3541e][ali], 0.7), 0, -0.85 + ali * 0.38, -0.3));
          var calavera = new THREE.Group();
          calavera.add(esfera(0.5, matC("calavera", 0xfff6e8, 0.6), 0, 0.6, 0));
          calavera.add(esfera(0.14, matC("calavera-ojo", 0x1a1a1a, 0.4), -0.18, 0.65, 0.42));
          calavera.add(esfera(0.14, matC("calavera-ojo2", 0x1a1a1a, 0.4), 0.18, 0.65, 0.42));
          calavera.add(esfera(0.3, matC("calavera-flor", 0xf68b2c, 0.5), 0, 1.05, 0, 1.3, 0.4, 1));
          heroe(crearHeroeGLB("calavera", 1.7, calavera), 0, -0.2, 0.3, 1.1, "rosa");
          for (var cemi = 0; cemi < 5; cemi++) { var rC = crearRosa("otono", "rosa", 0.7); rC.position.set(-1.2 + cemi * 0.6, -0.1, 0.9); grupo.add(rC); }
          grupo.add(vela3D(-1.8, -0.9, 0.7, 0.8)); grupo.add(vela3D(1.8, -0.9, 0.7, 0.8));
        } else if (tipo === "trabajo") {
          base(-1.1, 0x1d3040);
          var engr = toro(0.7, 0.18, matC("engranaje", 0xf4c95d, 0.3, { metalness: 0.7 }), 0, 0.8, -0.5);
          heroe(engr, 0, 0.8, -0.5, 1.1, "rosa");
          for (var eni = 0; eni < 8; eni++) { var diente = caja(0.22, 0.3, 0.18, matC("diente", 0xf4c95d, 0.3, { metalness: 0.7 }), Math.cos(eni * 0.785) * 0.85, 0.8 + Math.sin(eni * 0.785) * 0.85, -0.5); grupo.add(diente); }
          var casco = esfera(0.55, matC("casco", 0xf4c95d, 0.4), -1.3, 0.1, 0.5, 1, 0.7, 1); heroe(casco, -1.3, 0.1, 0.5, 1, "rosa");
          var martillo = new THREE.Group();
          martillo.add(cilindro(0.07, 0.07, 1.1, matC("mart-mango", 0x8a6a42, 0.7), 0, 0, 0));
          martillo.add(caja(0.5, 0.2, 0.2, matC("mart-cab", 0x8a8a8a, 0.4, { metalness: 0.6 }), 0, 0.55, 0));
          martillo.rotation.z = 0.6; heroe(martillo, 1.4, -0.2, 0.6, 1, "rosa");
        } else if (tipo === "san-valentin") {
          /* Ramo + corazón 3D grande y brillante: San Valentín ya no es solo
             el ramo con corazones flotantes de ambiente. El corazón es un
             héroe de la escena, bien visible en la cámara General. */
          var rv = construirRamo(datos);
          rv.grupo.children.slice().forEach(function (c) { grupo.add(c); });
          rv.cabezas.forEach(function (c) { cabezas.push(c); });
          var corazon = new THREE.Group();
          var forma = new THREE.Shape();
          forma.moveTo(0, -0.75);
          forma.bezierCurveTo(-0.95, -0.05, -0.7, 0.65, 0, 0.3);
          forma.bezierCurveTo(0.7, 0.65, 0.95, -0.05, 0, -0.75);
          var geoCor = new THREE.ExtrudeGeometry(forma, { depth: 0.45, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.14, bevelSegments: 4, curveSegments: 24 });
          geoCor.center();
          var matCor = new THREE.MeshPhysicalMaterial({ color: 0xe01030, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.6, sheenColor: new THREE.Color("#ffb3c0"), emissive: 0x5f0817, emissiveIntensity: 0.35, envMapIntensity: 1.2 });
          var cor = new THREE.Mesh(geoCor, matCor);
          cor.castShadow = true; cor.receiveShadow = true; corazon.add(cor);
          var mini = new THREE.Mesh(geoCor, new THREE.MeshPhysicalMaterial({ color: 0xf4c95d, roughness: 0.2, metalness: 0.7, clearcoat: 0.6 }));
          mini.scale.setScalar(0.32); mini.position.set(0.5, 0.75, 0.35); corazon.add(mini);
          corazon.add(esfera(0.18, matC("cor-brillo", 0xffffff, 0.2, { emissive: 0xffffff, emissiveIntensity: 0.5 }), -0.45, 0.45, 0.35));
          var haloCor = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: texRadial("halo-cor", [[0, "rgba(255,120,150,0.55)"], [1, "rgba(255,120,150,0)"]]), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
          haloCor.position.set(0, 0, -0.4); corazon.add(haloCor);
          heroe(crearHeroeGLB("corazon", 1.9, corazon), -1.6, 1.7, 1.3, 1.05, "rosa");
          for (var ci2 = 0; ci2 < 2; ci2++) {
            var mini2 = new THREE.Mesh(geoCor, matCor);
            mini2.scale.setScalar(0.3 + ci2 * 0.08); mini2.position.set(1.9 + ci2 * 0.5, 2.6 + ci2 * 0.5, 0.6);
            grupo.add(mini2);
          }
          return { grupo: grupo, cabezas: cabezas };
        } else if (tipo === "sant-jordi") {
          /* Ramo + libro + dragon: el ramo sigue siendo el heroe, con libro y dragon. */
          var rj = construirRamo(datos);
          rj.grupo.children.slice().forEach(function (c) { grupo.add(c); });
          rj.cabezas.forEach(function (c) { cabezas.push(c); });
          var libroJ = new THREE.Group();
          var pJ1 = caja(0.9, 0.1, 1.2, matC("libroJ-pag", 0xfff6e8, 0.8), -0.42, 0.12, 0); pJ1.rotation.z = 0.15; libroJ.add(pJ1);
          var pJ2 = caja(0.9, 0.1, 1.2, matC("libroJ-pag2", 0xfff6e8, 0.8), 0.42, 0.12, 0); pJ2.rotation.z = -0.15; libroJ.add(pJ2);
          libroJ.add(caja(1.9, 0.12, 1.25, matC("libroJ-tapa", 0xc2182e, 0.5), 0, 0.02, 0));
          heroe(libroJ, 1.7, -0.9, 1.0, 1, "rosa");
          /* Dragón GRANDE y delante del ramo: antes eran 6 esferitas verdes
             (radio 0,3) en (-1,2, 0,6, -1,2), detrás del cono de papel
             (radio 1,55) y por debajo del ramo: desde General y Lateral
             quedaba tapado por el papel y el ramo. Ahora mide ~3 unidades,
             va a la derecha y delante, con cabeza, cuernos, ojos rojos,
             alas moradas grandes, cola y patas. */
          var dragonJ = new THREE.Group();
          var matDrag = matC("dragonJ-verde", 0x2f7a34, 0.45, { clearcoat: 0.4 });
          var matDragOsc = matC("dragonJ-oscuro", 0x1d4d22, 0.5);
          var matDragOro = matC("dragonJ-oro", 0xf4c95d, 0.25, { metalness: 0.6 });
          for (var dji = 0; dji < 6; dji++) {
            dragonJ.add(esfera(0.46 - dji * 0.03, dji % 2 ? matDragOsc : matDrag, -1.2 + dji * 0.48, 0.15 + Math.sin(dji * 1.1) * 0.18, 0));
            dragonJ.add(esfera(0.3, matDragOro, -1.2 + dji * 0.48, -0.14, 0.2, 1, 0.7, 1));
          }
          var cabJ = new THREE.Group();
          cabJ.add(esfera(0.55, matDrag, 0, 0, 0, 1.15, 0.95, 1));
          cabJ.add(esfera(0.34, matDragOsc, 0.55, -0.12, 0, 1, 0.7, 0.9));
          var cuerno1 = cono(0.12, 0.55, matDragOro, -0.25, 0.5, -0.15); cuerno1.rotation.z = 0.5; cabJ.add(cuerno1);
          var cuerno2 = cono(0.12, 0.55, matDragOro, -0.25, 0.5, 0.15); cuerno2.rotation.z = 0.5; cabJ.add(cuerno2);
          cabJ.add(esfera(0.09, matC("dragonJ-ojo", 0xff2a1a, 0.2, { emissive: 0xff2a1a, emissiveIntensity: 1.2 }), 0.42, 0.18, -0.22));
          cabJ.add(esfera(0.09, matC("dragonJ-ojo2", 0xff2a1a, 0.2, { emissive: 0xff2a1a, emissiveIntensity: 1.2 }), 0.42, 0.18, 0.22));
          cabJ.position.set(1.45, 0.35, 0); dragonJ.add(cabJ);
          var matAlaJ = new THREE.MeshPhysicalMaterial({ color: 0x9a7bd8, roughness: 0.5, clearcoat: 0.4, side: THREE.DoubleSide });
          for (var ali = 0; ali < 2; ali++) {
            var alaJ = new THREE.Mesh(geometriaHoja(1.5, 1.9, 4 + ali), matAlaJ);
            alaJ.position.set(-0.3, 0.85, ali ? 0.55 : -0.55);
            alaJ.rotation.set(ali ? -0.9 : 0.9, 0, ali ? -0.5 : 0.5);
            dragonJ.add(alaJ);
          }
          for (var coi = 0; coi < 3; coi++) dragonJ.add(esfera(0.3 - coi * 0.07, matDragOsc, -1.9 - coi * 0.45, -0.15 - coi * 0.12, 0));
          var pincho = cono(0.12, 0.5, matDragOro, -3.3, -0.5, 0); pincho.rotation.z = 1.2; dragonJ.add(pincho);
          for (var pai = 0; pai < 2; pai++) dragonJ.add(cilindro(0.09, 0.11, 0.55, matDragOsc, -0.9 + pai * 1.6, -0.45, 0.25));
          for (var spi = 0; spi < 5; spi++) { var pua = cono(0.09, 0.4, matDragOro, -1.0 + spi * 0.5, 0.62 + Math.sin(spi * 1.1) * 0.1, 0); pua.rotation.z = -0.3; dragonJ.add(pua); }
          dragonJ.rotation.y = -0.4;
          heroe(crearHeroeGLB("dragon-sant-jordi", 2.6, dragonJ), 1.0, 1.35, 1.3, 1.0, "rosa");
          return { grupo: grupo, cabezas: cabezas };
        } else {
          /* Por defecto: ramo (festividades de flores). */
          var rd = construirRamo(datos);
          return rd;
        }
        return { grupo: grupo, cabezas: cabezas };
      }
      /* Despachador: ramo solo para flores; escena exclusiva para el resto. */
      function construirEscena(datos) {
        if (escenaDe(datos) === "ramo") return construirRamo(datos);
        return construirEscenaExclusiva(datos);
      }

      function crearBokeh(scene) {
        var texB = texSuave();
        var geoB = new THREE.BufferGeometry();
        var nB = 46, posB = new Float32Array(nB * 3);
        for (var i = 0; i < nB; i++) {
          posB[i * 3] = (aleat(i + 1) - 0.5) * 16;
          posB[i * 3 + 1] = 0.5 + aleat(i + 30) * 7;
          posB[i * 3 + 2] = -3.5 - aleat(i + 60) * 6;
        }
        geoB.setAttribute("position", new THREE.BufferAttribute(posB, 3));
        var matB = new THREE.PointsMaterial({ map: texB, size: 1.1, transparent: true, opacity: 0.55, depthWrite: false, sizeAttenuation: true });
        var bokeh = new THREE.Points(geoB, matB); scene.add(bokeh);
        bokeh.userData.matB = matB; return bokeh;
        var halo = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshBasicMaterial({ map: texB, transparent: true, opacity: 0.22, depthWrite: false }));
        halo.position.set(0, 2.6, -4.5); scene.add(halo);
      }
      function crearPolvo(scene) {
        var geo = new THREE.BufferGeometry();
        var n = 150, pos = new Float32Array(n * 3);
        for (var i = 0; i < n; i++) { pos[i * 3] = (aleat(i + 2) - 0.5) * 14; pos[i * 3 + 1] = aleat(i + 50) * 8; pos[i * 3 + 2] = (aleat(i + 90) - 0.5) * 10; }
        geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        var mat = new THREE.PointsMaterial({ color: 0xf4c95d, size: 0.055, transparent: true, opacity: 0.85, depthWrite: false });
        var pts = new THREE.Points(geo, mat); scene.add(pts); return pts;
      }
      /* ---------- Animaciones 3D por ocasión (partículas dentro de la escena) ---------- */
      function construirAnimacion(inst, datos) {
        var anim = animDe(datos);
        var grupo = new THREE.Group(); inst.scene.add(grupo);
        var tipo = anim.part, actualizar = null, velasLuz = null;
        function puntos(n, tex, color, tam, op) {
          var geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), sem = [];
          for (var i = 0; i < n; i++) { pos[i * 3] = (aleat(i + 3) - 0.5) * 12; pos[i * 3 + 1] = aleat(i + 40) * 8; pos[i * 3 + 2] = (aleat(i + 80) - 0.5) * 8; sem.push({ v: 0.2 + aleat(i + 7) * 0.4, f: aleat(i + 11) * 6.28 }); }
          geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
          var mat = new THREE.PointsMaterial({ map: tex, color: color, size: tam, transparent: true, opacity: op, depthWrite: false });
          var pts = new THREE.Points(geo, mat); grupo.add(pts);
          return { pts: pts, sem: sem, geo: geo };
        }
        function sprites(n, tex, escala, color) {
          var arr = [];
          for (var i = 0; i < n; i++) {
            var m = new THREE.SpriteMaterial({ map: tex, color: color || 0xffffff, transparent: true, depthWrite: false });
            var s = new THREE.Sprite(m);
            s.position.set((aleat(i + 3) - 0.5) * 10, 0.5 + aleat(i + 40) * 6.5, (aleat(i + 80) - 0.5) * 6);
            var e = escala * (0.7 + aleat(i + 13) * 0.6); s.scale.set(e, e, 1);
            s.userData = { v: 0.25 + aleat(i + 7) * 0.45, f: aleat(i + 11) * 6.28, base: e };
            grupo.add(s); arr.push(s);
          }
          return arr;
        }
        /* ---------- Capas extra: cada animación combina varias capas ---------- */
        var extras = [];
        function capaPuntos(n, tex, color, tam, op) { return puntos(n, tex, color, tam, op); }
        function humo(n, x, y, z, color) {
          var arr = [];
          for (var i = 0; i < n; i++) {
            var m = new THREE.SpriteMaterial({ map: texSuave(), color: color || 0xd8d8d8, transparent: true, opacity: 0.10, depthWrite: false });
            var sp = new THREE.Sprite(m);
            sp.position.set(x + (aleat(i + 3) - 0.5) * 0.8, y + aleat(i + 40) * 1.2, z + (aleat(i + 80) - 0.5) * 0.8);
            var e = 0.5 + aleat(i + 13) * 0.5; sp.scale.set(e, e, 1);
            sp.userData = { f: aleat(i + 11) * 6.28, base: e, y0: sp.position.y };
            grupo.add(sp); arr.push(sp);
          }
          extras.push(function (dt, t) { arr.forEach(function (sp) { sp.position.y += 0.16 * dt; var cyc = (sp.position.y - sp.userData.y0) / 2.2; if (cyc > 1) { sp.position.y = sp.userData.y0; cyc = 0; } var e2 = sp.userData.base * (1 + cyc * 1.6); sp.scale.set(e2, e2, 1); sp.material.opacity = 0.13 * (1 - cyc) + 0.02; sp.position.x += Math.sin(t * 0.5 + sp.userData.f) * 0.002; }); });
          return arr;
        }
        function matGlobo(hex) { var k = "globo" + hex; if (!cacheMat[k]) cacheMat[k] = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.15, envMapIntensity: 0.9 }); return cacheMat[k]; }
        function globos(n) {
          var cols = [0xff5c8a, 0xf4c95d, 0x7fd4ff, 0x9ef0a0, 0xc3aef0];
          var arr = [];
          for (var i = 0; i < n; i++) {
            var g = new THREE.Group();
            var colG = cols[i % cols.length];
            var mat = matGlobo(colG);
            var cuerpo = new THREE.Mesh(geoEsfera32(), mat); cuerpo.scale.set(0.34, 0.41, 0.34); g.add(cuerpo);
            var nudo = new THREE.Mesh(geoCache("conoNudo", function () { return new THREE.ConeGeometry(0.07, 0.14, 8); }), mat); nudo.position.y = -0.45; nudo.rotation.x = Math.PI; g.add(nudo);
            var hilo = new THREE.Mesh(geoCache("hiloGlobo", function () { return new THREE.CylinderGeometry(0.006, 0.006, 0.9, 4); }), matSimple("hiloGlobo", { color: 0xdddddd })); hilo.position.y = -0.95; g.add(hilo);
            g.position.set((aleat(i + 3) - 0.5) * 7, 1.5 + aleat(i + 40) * 4, (aleat(i + 80) - 0.5) * 4);
            g.userData = { f: aleat(i + 11) * 6.28, y0: g.position.y };
            grupo.add(g); arr.push(g);
          }
          extras.push(function (dt, t) { arr.forEach(function (g) { g.position.y = g.userData.y0 + Math.sin(t * 0.7 + g.userData.f) * 0.45; g.position.x += Math.sin(t * 0.5 + g.userData.f) * 0.002; g.rotation.z = Math.sin(t * 0.6 + g.userData.f) * 0.08; }); });
          return arr;
        }
        function serpentinas(n) {
          var geoS = new THREE.PlaneGeometry(0.07, 0.42);
          var mesh = new THREE.InstancedMesh(geoS, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n);
          var colsS = [0xff5c8a, 0xf4c95d, 0x7fd4ff, 0x9ef0a0, 0xff9d45, 0xc3aef0];
          var dumS = new THREE.Object3D(), estS = [];
          for (var i = 0; i < n; i++) { mesh.setColorAt(i, new THREE.Color(colsS[i % colsS.length])); estS.push({ x: (aleat(i + 3) - 0.5) * 9, y: aleat(i + 40) * 8, z: (aleat(i + 80) - 0.5) * 6, v: 0.35 + aleat(i + 7) * 0.4, rx: aleat(i + 11) * 3, rz: aleat(i + 13) * 3 }); }
          mesh.instanceColor.needsUpdate = true; grupo.add(mesh);
          extras.push(function (dt, t) { for (var i = 0; i < n; i++) { var e = estS[i]; e.y -= e.v * dt; e.rx += dt * 3.2; e.rz += dt * 2.2; if (e.y < 0) { e.y = 8; e.x = (aleat(i + 3 + Math.floor(t)) - 0.5) * 9; } dumS.position.set(e.x + Math.sin(t * 1.2 + i) * 0.4, e.y, e.z); dumS.rotation.set(e.rx, 0, e.rz); dumS.updateMatrix(); mesh.setMatrixAt(i, dumS.matrix); } mesh.instanceMatrix.needsUpdate = true; });
          return mesh;
        }
        function luzRespira(color, intensidad, x, y, z) {
          var luz = new THREE.PointLight(color, intensidad, 12, 1.7);
          luz.position.set(x, y, z); grupo.add(luz);
          extras.push(function (dt, t) { luz.intensity = intensidad * (0.75 + 0.25 * Math.sin(t * 1.6) + 0.12 * Math.sin(t * 3.7)); });
          return luz;
        }
        function petalosCaen(n, claveColor) {
          var arr = [];
          for (var i = 0; i < n; i++) {
            var m = new THREE.Mesh(geometriaPetalo(0.22, 0.3, 0.08, 0.06, i + 21), matPetalo(claveColor, 0.45));
            m.position.set((aleat(i + 3) - 0.5) * 10, 1 + aleat(i + 40) * 6, (aleat(i + 80) - 0.5) * 8);
            m.rotation.set(aleat(i) * 3, aleat(i + 5) * 3, aleat(i + 9) * 3);
            m.userData = { v: 0.25 + aleat(i + 7) * 0.35, giro: 0.5 + aleat(i + 11) * 0.8, f: aleat(i + 13) * 6.28 };
            grupo.add(m); arr.push(m);
          }
          extras.push(function (dt, t) { arr.forEach(function (m) { m.position.y -= m.userData.v * dt; m.position.x += Math.sin(t + m.userData.f) * 0.004; m.rotation.x += m.userData.giro * dt; m.rotation.y += m.userData.giro * 0.6 * dt; if (m.position.y < 0.2) m.position.y = 7; }); });
          return arr;
        }
        if (tipo === "nieve") {
          var nv = puntos(60, texSuave(), 0xffffff, 0.22, 0.95);
          actualizar = function (dt, t) { var p = nv.geo.attributes.position, a = p.array; for (var i = 0; i < p.count; i++) { var y = a[i * 3 + 1] - nv.sem[i].v * dt; if (y < 0) y = 8; a[i * 3 + 1] = y; a[i * 3] += Math.sin(t * 0.8 + nv.sem[i].f) * 0.003; } p.needsUpdate = true; };
        } else if (tipo === "corazones") {
          var cz = sprites(22, texCorazon(), 0.55);
          actualizar = function (dt, t) { cz.forEach(function (s) { s.position.y += s.userData.v * dt * 0.7; s.position.x += Math.sin(t + s.userData.f) * 0.004; var pu = 1 + Math.sin(t * 2.2 + s.userData.f) * 0.14; s.scale.set(s.userData.base * pu, s.userData.base * pu, 1); if (s.position.y > 7.5) s.position.y = 0.3; }); };
        } else if (tipo === "confeti") {
          var geoC = new THREE.PlaneGeometry(0.09, 0.14);
          var cols = [0xff5c8a, 0xf4c95d, 0x7fd4ff, 0x9ef0a0, 0xff9d45, 0xc3aef0];
          var cf = new THREE.InstancedMesh(geoC, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 48);
          var dum = new THREE.Object3D(), est = [];
          for (var ci = 0; ci < 48; ci++) { cf.setColorAt(ci, new THREE.Color(cols[ci % cols.length])); est.push({ x: (aleat(ci + 3) - 0.5) * 10, y: aleat(ci + 40) * 8, z: (aleat(ci + 80) - 0.5) * 6, v: 0.5 + aleat(ci + 7) * 0.7, rx: aleat(ci + 11) * 3, rz: aleat(ci + 13) * 3 }); }
          cf.instanceColor.needsUpdate = true; grupo.add(cf);
          actualizar = function (dt, t) { for (var i = 0; i < 48; i++) { var e = est[i]; e.y -= e.v * dt; e.rx += dt * 2; e.rz += dt * 1.4; if (e.y < 0) { e.y = 8; e.x = (aleat(i + 3 + Math.floor(t)) - 0.5) * 10; } dum.position.set(e.x + Math.sin(t + i) * 0.3, e.y, e.z); dum.rotation.set(e.rx, 0, e.rz); dum.updateMatrix(); cf.setMatrixAt(i, dum.matrix); } cf.instanceMatrix.needsUpdate = true; };
        } else if (tipo === "petalos" || tipo === "petalos-blancos") {
          var colP = tipo === "petalos-blancos" ? "blanco" : (datos.ocasion === "sanvalentin" || datos.ocasion === "dia-muertos" ? "rojo" : "rosa");
          var pt = [];
          for (var pi = 0; pi < 18; pi++) {
            var m = new THREE.Mesh(geometriaPetalo(0.22, 0.3, 0.08, 0.06, pi + 1), matPetalo(colP, 0.45));
            m.position.set((aleat(pi + 3) - 0.5) * 10, 1 + aleat(pi + 40) * 6, (aleat(pi + 80) - 0.5) * 8);
            m.rotation.set(aleat(pi) * 3, aleat(pi + 5) * 3, aleat(pi + 9) * 3);
            m.userData = { v: 0.25 + aleat(pi + 7) * 0.35, giro: 0.5 + aleat(pi + 11) * 0.8, f: aleat(pi + 13) * 6.28 };
            grupo.add(m); pt.push(m);
          }
          actualizar = function (dt, t) { pt.forEach(function (m) { m.position.y -= m.userData.v * dt; m.position.x += Math.sin(t + m.userData.f) * 0.004; m.rotation.x += m.userData.giro * dt; m.rotation.y += m.userData.giro * 0.6 * dt; if (m.position.y < 0.2) m.position.y = 7; }); };
        } else if (tipo === "diyas") {
          var dy = [];
          for (var di = 0; di < 10; di++) {
            var gg = new THREE.Group();
            var cuenco = new THREE.Mesh(geoEsfera(), matSimple("diya" + di, { color: 0xc47f2a, roughness: 0.4, emissive: 0x7a4a08, emissiveIntensity: 0.5 }));
            cuenco.scale.set(0.16, 0.09, 0.16); gg.add(cuenco);
            var fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: texLlama(), transparent: true, depthWrite: false }));
            fl.scale.set(0.3, 0.45, 1); fl.position.y = 0.22; gg.add(fl);
            gg.position.set((aleat(di + 3) - 0.5) * 8, 0.6 + aleat(di + 40) * 3.5, (aleat(di + 80) - 0.5) * 5);
            gg.userData = { f: aleat(di + 11) * 6.28, y0: gg.position.y };
            grupo.add(gg); dy.push(gg);
          }
          var ds = sprites(0, texEstrella(), 0.3); /* sin uso, mantiene el grupo de destellos dorados */
          var dg = puntos(40, texEstrella(), 0xffd76e, 0.3, 0.9);
          actualizar = function (dt, t) { dy.forEach(function (g2) { g2.position.y = g2.userData.y0 + Math.sin(t * 0.9 + g2.userData.f) * 0.25; g2.rotation.y += dt * 0.4; }); dg.pts.material.opacity = 0.6 + Math.sin(t * 2) * 0.3; };
        } else if (tipo === "velas") {
          var vl = sprites(7, texLlama(), 0.6);
          vl.forEach(function (s, i) { s.position.set((i - 3) * 1.1, 1.2 + (i % 2) * 0.7, -1.5 - (i % 3) * 0.5); });
          velasLuz = new THREE.PointLight(0x8fb8ff, 6, 10, 1.8); velasLuz.position.set(0, 2.5, 2); grupo.add(velasLuz);
          actualizar = function (dt, t) { vl.forEach(function (s, i) { var pu = 1 + Math.sin(t * 9 + i * 2.1) * 0.18; s.scale.set(s.userData.base * pu, s.userData.base * pu * 1.15, 1); }); if (velasLuz) velasLuz.intensity = 5 + Math.sin(t * 9) * 1.2; };
        } else if (tipo === "luna") {
          var luna = new THREE.Sprite(new THREE.SpriteMaterial({ map: texLuna(), transparent: true, depthWrite: false }));
          luna.scale.set(1.6, 1.6, 1); luna.position.set(-3.4, 5.6, -3); grupo.add(luna);
          var st = puntos(50, texEstrella(), 0xffe9b0, 0.28, 0.9);
          actualizar = function (dt, t) { st.pts.material.opacity = 0.65 + Math.sin(t * 1.4) * 0.3; luna.position.y = 5.6 + Math.sin(t * 0.3) * 0.15; };
        } else if (tipo === "murcielagos") {
          var mc = sprites(8, texMurcielago(), 0.9);
          actualizar = function (dt, t) { mc.forEach(function (s, i) { var a = t * 0.35 + i * 0.8; s.position.set(Math.cos(a) * 4.2, 4.6 + Math.sin(t * 0.9 + i) * 0.9, Math.sin(a) * 3.2 - 0.5); var flap = 1 + Math.sin(t * 10 + i * 2) * 0.25; s.scale.set(s.userData.base * flap, s.userData.base, 1); }); };
        } else if (tipo === "fuegos") {
          var brotes = [];
          for (var bi = 0; bi < 3; bi++) {
            var bg = puntos(30, texSuave(), [0xffd76e, 0xff5c8a, 0x7fd4ff][bi], 0.2, 0.95);
            brotes.push({ pts: bg.pts, geo: bg.geo, sem: bg.sem, centro: V3((bi - 1) * 2.6, 4.6 + bi * 0.6, -1.5), fase: bi * 0.8, ciclo: 0 });
          }
          actualizar = function (dt, t) {
            brotes.forEach(function (b) {
              b.ciclo += dt;
              var cyc = (t + b.fase) % 2.4, p = b.geo.attributes.position;
              var arr = p.array;
              for (var i = 0; i < p.count; i++) {
                var s = b.sem[i];
                var r = cyc * (0.8 + s.v);
                arr[i * 3] = b.centro.x + Math.sin(s.f * 7) * r;
                arr[i * 3 + 1] = b.centro.y + Math.cos(s.f * 5) * r * 0.8 - cyc * cyc * 0.4;
                arr[i * 3 + 2] = b.centro.z + Math.cos(s.f * 9) * r;
              }
              p.needsUpdate = true;
              b.pts.material.opacity = Math.max(0, 1 - cyc / 2.4);
            });
          };
        } else if (tipo === "destellos") {
          var dl = sprites(24, texEstrella(), 0.4, 0xffd76e);
          actualizar = function (dt, t) { dl.forEach(function (s, i) { s.material.opacity = 0.35 + Math.abs(Math.sin(t * 2 + i * 1.3)) * 0.6; }); };
        } else if (tipo === "luciernagas") {
          var lc = puntos(26, texSuave(), 0xc8f79a, 0.16, 0.9);
          actualizar = function (dt, t) { var p = lc.geo.attributes.position, a = p.array; for (var i = 0; i < p.count; i++) { a[i * 3] += Math.sin(t * 0.6 + lc.sem[i].f) * 0.005; a[i * 3 + 1] += Math.cos(t * 0.5 + lc.sem[i].f) * 0.004; } p.needsUpdate = true; lc.pts.material.opacity = 0.55 + Math.sin(t * 2.2) * 0.3; };
        } else if (tipo === "burbujas") {
          var bb = [];
          for (var bi2 = 0; bi2 < 16; bi2++) {
            var b = new THREE.Mesh(geoEsfera(), matSimple("burbuja", { color: 0xdff2ff, roughness: 0.05, transparent: true, opacity: 0.4, clearcoat: 1 }));
            b.scale.setScalar(0.08 + aleat(bi2 + 5) * 0.12);
            b.position.set((aleat(bi2 + 3) - 0.5) * 9, aleat(bi2 + 40) * 7, (aleat(bi2 + 80) - 0.5) * 6);
            b.userData = { v: 0.3 + aleat(bi2 + 7) * 0.4 };
            grupo.add(b); bb.push(b);
          }
          actualizar = function (dt, t) { bb.forEach(function (m) { m.position.y += m.userData.v * dt; if (m.position.y > 7.5) m.position.y = 0.2; }); };
        }
        /* ---------- Capas secundarias: cada ocasión combina 2-4 capas ---------- */
        var movil = (typeof window !== "undefined" && window.innerWidth < 640);
        function cant(n) { return movil ? Math.max(4, Math.round(n * 0.65)) : n; }
        var actualizarBase = actualizar;
        if (tipo === "nieve") {
          var dNieve = capaPuntos(cant(26), texEstrella(), 0xffd76e, 0.30, 0.9);
          humo(cant(6), -1.2, 1.6, 0.2, 0xcfcfcf);
          luzRespira(0xffc98a, 5, 0, 3.2, 2.5);
          extras.push(function (dt, t) { dNieve.pts.material.opacity = 0.55 + Math.sin(t * 2.4) * 0.35; });
        } else if (tipo === "corazones") {
          petalosCaen(cant(10), "rojo");
          var dCor = capaPuntos(cant(30), texEstrella(), 0xffd76e, 0.26, 0.9);
          luzRespira(0xff7d9c, 5, -1.6, 2.4, 2.0);
          extras.push(function (dt, t) { dCor.pts.material.opacity = 0.6 + Math.sin(t * 2.0) * 0.3; });
        } else if (tipo === "confeti") {
          globos(cant(5));
          serpentinas(cant(24));
          var dConf = capaPuntos(cant(24), texEstrella(), 0xffffff, 0.22, 0.85);
          extras.push(function (dt, t) { dConf.pts.material.opacity = 0.55 + Math.sin(t * 3.1) * 0.3; });
        } else if (tipo === "petalos" || tipo === "petalos-blancos") {
          var dPet = capaPuntos(cant(28), texSuave(), 0xffd76e, 0.16, 0.85);
          var dPet2 = capaPuntos(cant(16), texEstrella(), 0xffffff, 0.24, 0.8);
          extras.push(function (dt, t) { dPet.pts.material.opacity = 0.6 + Math.sin(t * 1.8) * 0.25; dPet2.pts.material.opacity = 0.5 + Math.abs(Math.sin(t * 2.6)) * 0.45; });
        } else if (tipo === "fuegos") {
          var dFue = capaPuntos(cant(26), texEstrella(), 0xffffff, 0.24, 0.9);
          serpentinas(cant(16));
          luzRespira(0xffd76e, 6, 0, 4.5, 1.5);
          extras.push(function (dt, t) { dFue.pts.material.opacity = 0.5 + Math.abs(Math.sin(t * 2.2)) * 0.5; });
        } else if (tipo === "diyas") {
          humo(cant(5), 0, 1.4, 0, 0xd8d8d8);
          var dDiy = capaPuntos(cant(30), texEstrella(), 0xffd76e, 0.28, 0.9);
          luzRespira(0xffb45c, 6, 0, 2.0, 2.0);
          extras.push(function (dt, t) { dDiy.pts.material.opacity = 0.6 + Math.sin(t * 2.0) * 0.3; });
        } else if (tipo === "velas") {
          humo(cant(6), 0, 2.0, -1.0, 0xd8d8d8);
          var dVel = capaPuntos(cant(22), texEstrella(), 0xbfd4ff, 0.24, 0.85);
          extras.push(function (dt, t) { dVel.pts.material.opacity = 0.5 + Math.sin(t * 2.4) * 0.35; });
        } else if (tipo === "luna") {
          var dLun = capaPuntos(cant(30), texEstrella(), 0xffe9b0, 0.20, 0.9);
          var dLun2 = capaPuntos(cant(14), texEstrella(), 0x9fc4ff, 0.34, 0.9);
          luzRespira(0xffe9b0, 4, -3.4, 5.0, -2.0);
          extras.push(function (dt, t) { dLun.pts.material.opacity = 0.6 + Math.sin(t * 1.6) * 0.3; dLun2.pts.material.opacity = 0.5 + Math.abs(Math.sin(t * 2.8)) * 0.5; });
        } else if (tipo === "murcielagos") {
          humo(cant(8), 0, 0.5, -1.0, 0x8a8ab0);
          var dMur = capaPuntos(cant(22), texEstrella(), 0xff9d45, 0.26, 0.9);
          luzRespira(0xff7a2a, 5, 0, 3.0, 1.5);
          extras.push(function (dt, t) { dMur.pts.material.opacity = 0.5 + Math.abs(Math.sin(t * 2.0)) * 0.5; });
        } else if (tipo === "luciernagas") {
          var dLuc = capaPuntos(cant(22), texSuave(), 0xc8f79a, 0.20, 0.9);
          var dLuc2 = capaPuntos(cant(14), texEstrella(), 0x9ef0a0, 0.30, 0.85);
          extras.push(function (dt, t) { dLuc.pts.material.opacity = 0.55 + Math.sin(t * 2.2) * 0.35; dLuc2.pts.material.opacity = 0.5 + Math.abs(Math.sin(t * 3.0)) * 0.5; });
        } else if (tipo === "burbujas") {
          var dBur = capaPuntos(cant(24), texEstrella(), 0xffffff, 0.24, 0.85);
          petalosCaen(cant(6), "blanco");
          extras.push(function (dt, t) { dBur.pts.material.opacity = 0.55 + Math.sin(t * 2.6) * 0.3; });
        } else if (tipo === "destellos") {
          var dDes = capaPuntos(cant(26), texSuave(), 0xff9ec4, 0.18, 0.85);
          var dDes2 = capaPuntos(cant(16), texEstrella(), 0xffd76e, 0.30, 0.9);
          extras.push(function (dt, t) { dDes.pts.material.opacity = 0.55 + Math.sin(t * 2.0) * 0.3; dDes2.pts.material.opacity = 0.5 + Math.abs(Math.sin(t * 2.8)) * 0.5; });
        } else {
          var dDef = capaPuntos(cant(24), texEstrella(), 0xffd76e, 0.26, 0.85);
          extras.push(function (dt, t) { dDef.pts.material.opacity = 0.55 + Math.sin(t * 2.0) * 0.3; });
        }
        actualizar = function (dt, t) {
          if (actualizarBase) actualizarBase(dt, t);
          for (var ei = 0; ei < extras.length; ei++) extras[ei](dt, t);
        };
        return { grupo: grupo, tipo: tipo, actualizar: actualizar, velasLuz: velasLuz };
      }
      function liberarAnim(inst) {
        if (!inst.anim) return;
        inst.scene.remove(inst.anim.grupo);
        inst.anim.grupo.traverse(function (n) {
          if (n.geometry && !n.geometry.userData.cache) n.geometry.dispose();
          /* Los sprites y puntos crean un material propio por elemento en cada
             reconstrucción; si no se liberan, se acumulan programas en la GPU. */
          if ((n.isSprite || n.isPoints || n.isInstancedMesh) && n.material && n.material.dispose) { try { n.material.dispose(); } catch (e) {} }
        });
        inst.anim = null;
      }
      /* ---------- Entorno de luz (reflexiones) ---------- */
      var envRT = null;
      function entorno(renderer) {
        if (envRT) return envRT;
        var cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
        var g = cv.getContext("2d");
        var gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, "#fff6e2"); gr.addColorStop(0.45, "#93a7c4"); gr.addColorStop(0.75, "#3c4a3e"); gr.addColorStop(1, "#141a16");
        g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
        var sol = g.createRadialGradient(140, 52, 4, 140, 52, 120);
        sol.addColorStop(0, "rgba(255,255,244,0.95)"); sol.addColorStop(1, "rgba(255,255,244,0)");
        g.fillStyle = sol; g.fillRect(0, 0, 512, 256);
        var tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
        tx.mapping = THREE.EquirectangularReflectionMapping;
        var pm = new THREE.PMREMGenerator(renderer);
        envRT = pm.fromEquirectangular(tx).texture;
        return envRT;
      }
      /* ---------- Instancias (vista previa, experiencia, escaparate) ---------- */
      function crearInstancia(wrap) {
        var cont = document.createElement("div"); cont.className = "ramo3d";
        var foco = document.createElement("div"); foco.className = "foco";
        var carg = document.createElement("div"); carg.className = "cargando3d"; carg.textContent = "Cargando el ramo 3D…";
        var renderer;
        var opcionesGL = [
          { antialias: !ES_MOVIL, alpha: true, powerPreference: "low-power" },
          { antialias: false, alpha: true, powerPreference: "default", failIfMajorPerformanceCaveat: false },
          { antialias: false, alpha: true, powerPreference: "default", failIfMajorPerformanceCaveat: false, precision: "mediump", depth: true, stencil: false }
        ];
        for (var og = 0; og < opcionesGL.length && !renderer; og++) { try { renderer = new THREE.WebGLRenderer(opcionesGL[og]); } catch (e) { renderer = null; } }
        if (!renderer) { fallo = true; return null; }
        if (og > 1) window.__calidadBaja3D = true;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, DPR_CAP));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        /* Sombras: apagadas en móvil y con mapa de 512 en PC. El pase de sombras
           PCFSoft a 1024 con cientos de emisores era uno de los costes mayores. */
        renderer.shadowMap.enabled = !ES_MOVIL;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        cont.appendChild(renderer.domElement); cont.appendChild(foco); cont.appendChild(carg);
        wrap.innerHTML = ""; wrap.appendChild(cont);
        var scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x1c1426, 0.02);
        try { scene.environment = entorno(renderer); } catch (e) {}
        var camera = new THREE.PerspectiveCamera(42, 240 / 302, 0.1, 100);
        camera.position.set(0, 3.4, 9.5);
        scene.add(new THREE.HemisphereLight(0xfff3e0, 0x33402e, 0.5));
        var clave = new THREE.DirectionalLight(0xffe0ae, 3.6); clave.position.set(4, 7, 5);
        clave.castShadow = !ES_MOVIL; clave.shadow.mapSize.set(512, 512);
        clave.shadow.camera.left = -6; clave.shadow.camera.right = 6; clave.shadow.camera.top = 7; clave.shadow.camera.bottom = -4;
        clave.shadow.radius = 4; clave.shadow.bias = -0.0004; scene.add(clave);
        var borde = new THREE.DirectionalLight(0xf4c95d, 2.1); borde.position.set(-5, 4, -6); scene.add(borde);
        var relleno = new THREE.DirectionalLight(0xbfd4ff, 0.85); relleno.position.set(-4, 2.5, 6); scene.add(relleno);
        var rebote = new THREE.PointLight(0xffc98a, 6, 9, 1.9); rebote.position.set(0, 0.4, 2.5); scene.add(rebote);
        var halo = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 8.6), new THREE.MeshBasicMaterial({ map: texRadial("halo", [[0, "rgba(255,240,205,0.85)"], [0.4, "rgba(255,240,205,0.30)"], [1, "rgba(255,240,205,0)"]]), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
        halo.position.set(0, 2.6, -4.5); scene.add(halo);
        var sombra = new THREE.Mesh(new THREE.CircleGeometry(2.0, 26), new THREE.MeshBasicMaterial({ map: texRadial("sombra", [[0, "rgba(8,10,6,0.85)"], [0.6, "rgba(8,10,6,0.40)"], [1, "rgba(8,10,6,0)"]]), transparent: true, opacity: 0.5, depthWrite: false }));
        sombra.rotation.x = -Math.PI / 2; sombra.position.y = -1.12; scene.add(sombra);
        var suelo = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.35 }));
        suelo.rotation.x = -Math.PI / 2; suelo.position.y = -1.12; suelo.receiveShadow = true; scene.add(suelo);
        var pivot = new THREE.Group(); scene.add(pivot);
        var bokehPts = crearBokeh(scene);
        var polvo = crearPolvo(scene);
        var inst = { wrap: wrap, cont: cont, carg: carg, renderer: renderer, scene: scene, camera: camera, pivot: pivot, grupo: null, cabezas: [], sig: "", claveLuz: clave, luzBorde: borde, datos: null, heroPos: null, w: 0, h: 0, florT: -10, cine: null, cineIdx: -1, cineT: 0, anim: null, polvo: polvo, bokeh: bokehPts, heroesAnim: null, animDef: null,
          cam: { modo: "general", pos: V3(0, 3.4, 9.5), tgt: V3(0, 2.1, 0), dPos: V3(0, 3.4, 9.5), dTgt: V3(0, 2.1, 0), orbita: false, ang: 0.6, vel: 2.4 },
          drag: { y: 0, x: 0, dY: 0, dX: 0 } };
        instancias.push(inst);
        eventos(inst);
        return inst;
      }
      function eventos(inst) {
        var cv = inst.renderer.domElement;
        var sx = 0, sy = 0, movido = 0, activo = false;
        cv.addEventListener("pointerdown", function (e) { activo = true; movido = 0; sx = e.clientX; sy = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (err) {} });
        cv.addEventListener("pointermove", function (e) {
          if (!activo) return;
          var dx = e.clientX - sx, dy = e.clientY - sy;
          movido = Math.max(movido, Math.abs(dx) + Math.abs(dy));
          if (Math.abs(dx) > 2) { inst.drag.dY = Math.max(-1.0, Math.min(1.0, inst.drag.dY + dx * 0.005)); sx = e.clientX; }
          if (Math.abs(dy) > 2) { inst.drag.dX = Math.max(-0.12, Math.min(0.5, inst.drag.dX + dy * 0.003)); sy = e.clientY; }
          if (movido > 8 && inst.cine) inst.cine = null;
        });
        cv.addEventListener("pointerup", function (e) { if (activo && movido <= 7) clicEn(inst, e); activo = false; });
        cv.addEventListener("pointercancel", function () { activo = false; });
      }
      var raycaster = null, punteroV = null;
      function clicEn(inst, e) {
        if (!raycaster) { raycaster = new THREE.Raycaster(); punteroV = new THREE.Vector2(); }
        var r = inst.renderer.domElement.getBoundingClientRect();
        punteroV.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        punteroV.y = -((e.clientY - r.top) / r.height) * 2 + 1;
        raycaster.setFromCamera(punteroV, inst.camera);
        var hits = raycaster.intersectObjects(inst.pivot.children, true);
        for (var i = 0; i < hits.length; i++) {
          var n = hits[i].object;
          if (n.userData && n.userData.esPunto && window.datosExp && typeof mostrarMemoria3D === "function") { mostrarMemoria3D(n.userData.indice); return; }
        }
        /* Tocar un personaje o una flor: hace un truco (salto con giro o saludo). */
        for (var h = 0; h < hits.length; h++) {
          var o = hits[h].object;
          while (o && inst.cabezas.indexOf(o) < 0) o = o.parent;
          if (o) { o.userData.trucoT = reloj.elapsedTime; o.userData.trucoTipo = Math.floor(Math.random() * 3); try { if (navigator.vibrate) navigator.vibrate(15); } catch (er) {} return; }
        }
      }
      /* ---------- Cámaras y recorrido cinematográfico ---------- */
      function marcarBotones(inst, clave) {
        var id = inst.wrap.closest("#experiencia") ? "camaras-exp" : (inst.wrap.closest("#escaparate") ? "camaras-show" : "camaras-preview");
        var cont = document.getElementById(id); if (!cont) return;
        Array.prototype.forEach.call(cont.querySelectorAll("[data-cam]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-cam") === clave ? "true" : "false"); });
        /* El desplegable de la vista previa refleja la cámara activa: antes
           quedaba desincronizado cuando se tocaba un botón. */
        var sc = document.getElementById("sel-camara"); if (sc && id === "camaras-preview") sc.value = clave;
      }
      function destinoCamara(inst, clave) {
        var c = { pos: V3(0, 3.4, 9.5), tgt: V3(0, 2.1, 0) };
        if (clave === "lateral") { c.pos = V3(8.2, 2.6, 1.2); c.tgt = V3(0, 2.2, 0); }
        else if (clave === "cenital") { c.pos = V3(0.4, 10.5, 0.6); c.tgt = V3(0, 2.4, 0); }
        else if (clave === "rosa") {
          var hp = inst.heroPos || V3(0, 3.15, 0);
          c.tgt = hp.clone();
          c.pos = V3(hp.x + 0.7, hp.y + 0.75, hp.z + 2.6);
        } else if (clave === "orbita") c.pos = V3(Math.sin(inst.cam.ang) * 9.5, 3.4, Math.cos(inst.cam.ang) * 9.5);
        return c;
      }
      function fijarCamara(inst, clave, vel) {
        inst.cine = null;
        inst.cam.modo = clave; inst.cam.orbita = clave === "orbita";
        var d = destinoCamara(inst, clave);
        inst.cam.dPos.copy(d.pos); inst.cam.dTgt.copy(d.tgt);
        inst.cam.vel = vel || 4.6;
        inst.cam.fovTgt = clave === "rosa" ? 36 : (clave === "cenital" ? 46 : (clave === "lateral" ? 44 : 42));
        inst.cont.classList.toggle("enfocada", clave === "rosa");
        marcarBotones(inst, clave);
      }
      var RECORRIDO = [
        { pos: [0, 3.4, 9.5], mira: [0, 2.1, 0], t: 0 },
        { pos: [3.2, 3.0, 6.5], mira: [-0.6, 2.9, 0.3], t: 1.2 },
        { pos: [0.9, 3.9, 2.4], mira: [0, 3.15, 0], t: 2.6 },
        { pos: [-1.6, 3.6, 2.2], mira: [-1.05, 2.85, 0.35], t: 4.0 },
        { pos: [1.8, 3.4, 2.0], mira: [1.05, 2.85, 0.35], t: 5.4 },
        { pos: [-0.4, 4.6, 3.4], mira: [0, 2.7, -0.6], t: 6.8 },
        { pos: [0, 3.4, 9.5], mira: [0, 2.1, 0], t: 8.0 }
      ];
      function iniciarCine(inst) {
        if (REDUCIDO || !inst.cabezas.length) { fijarCamara(inst, "general"); return; }
        /* En pantallas verticales (móvil) hay menos primeros planos y más
           abiertos: los planos muy cerrados cortaban la escena por un lado. */
        var vertical = inst.camera.aspect < 1, maxPP = vertical ? 2 : 5;
        var orden = [], n = inst.cabezas.length, paso = Math.max(1, Math.floor(n / maxPP));
        for (var i = 0; i < n && orden.length < maxPP; i += paso) orden.push(i);
        var pasos = [{ cam: "general", dur: 1400 }];
        orden.forEach(function (idx) { pasos.push({ cam: "flor", idx: idx, dur: 1300 }); });
        pasos.push({ cam: "lateral", dur: 1200 });
        pasos.push({ cam: "cenital", dur: 1100 });
        pasos.push({ cam: "general", dur: 1000 });
        inst.cine = pasos; inst.cineIdx = -1; inst.cineT = 0;
        inst.cam.pos.set(0, 4.4, 12.8); inst.cam.tgt.set(0, 2.1, 0); inst.cam.fovTgt = 48;
        inst.cam.vel = 3.4; inst.cam.orbita = false;
        marcarBotones(inst, "tour");
        avanzarCine(inst);
      }
      function avanzarCine(inst) {
        inst.cineIdx++;
        if (!inst.cine || inst.cineIdx >= inst.cine.length) { inst.cine = null; fijarCamara(inst, "general"); return; }
        var p = inst.cine[inst.cineIdx];
        inst.cineT = 0;
        if (p.cam === "flor") {
          var hg = inst.cabezas[p.idx];
          inst.cam.modo = "flor";
          var hp = hg.userData.posRamo || V3(0, 3.15, 0);
          inst.cam.dTgt.copy(hp);
          var lejos = inst.camera.aspect < 1 ? 1.6 : 1;
          inst.cam.dTgt.set(hp.x * (inst.camera.aspect < 1 ? 0.5 : 1), hp.y, hp.z);
          inst.cam.dPos.set(hp.x * (inst.camera.aspect < 1 ? 0.5 : 1) + 0.7, hp.y + 0.75 * lejos, hp.z + 2.6 * lejos);
          inst.cam.fovTgt = inst.camera.aspect < 1 ? 44 : 36;
          inst.cont.classList.add("enfocada");
        } else {
          var d = destinoCamara(inst, p.cam);
          inst.cam.modo = p.cam;
          inst.cam.dPos.copy(d.pos); inst.cam.dTgt.copy(d.tgt);
          inst.cam.fovTgt = p.cam === "cenital" ? 46 : 42;
          inst.cont.classList.remove("enfocada");
        }
        inst.cam.vel = 3.4;
      }
      /* ---------- Bucle de animación ---------- */
      function pasoInstancia(inst, dt, t) {
        /* La visibilidad solo se recalcula cada 12 fotogramas: antes se pedía
           getBoundingClientRect() en cada frame y en cada instancia. */
        inst._visN = (inst._visN || 0) + 1;
        if (inst._visN % 12 === 1) {
          var rect = inst.cont.getBoundingClientRect();
          inst._visible = !!(rect.width && rect.bottom > -80 && rect.top < window.innerHeight + 80);
        }
        if (!inst._visible) return;
        var w = inst.cont.clientWidth, h = inst.cont.clientHeight;
        if (w && (w !== inst.w || h !== inst.h)) { inst.w = w; inst.h = h; inst.renderer.setSize(w, h, false); inst.camera.aspect = w / h; inst.camera.updateProjectionMatrix(); }
        if (inst.cine) {
          inst.cineT += dt * 1000;
          var p = inst.cine[inst.cineIdx];
          if (p && inst.cineT >= p.dur) avanzarCine(inst);
        }
        var cam = inst.cam;
        if (cam.orbita && !inst.cine) {
          cam.ang += dt * 0.5;
          cam.dPos.set(Math.sin(cam.ang) * 9.5, 3.4 + Math.sin(t * 0.3) * 0.25, Math.cos(cam.ang) * 9.5);
        }
        var k = easeInOutCubic(Math.min(1, (1 - Math.exp(-dt * cam.vel)) * 1.35));
        cam.pos.lerp(cam.dPos, k); cam.tgt.lerp(cam.dTgt, k);
        inst.camera.position.copy(cam.pos);
        inst.camera.lookAt(cam.tgt);
        var fovT = inst.cam.fovTgt || 42;
        /* Encaje por proporción: en marcos verticales (móvil, vista previa) el
           campo horizontal se quedaba en ~34° y el ramo salía cortado por los
           lados. Se garantiza un mínimo de ~40° horizontales en planos abiertos. */
        if (inst.cam.modo !== "rosa" && inst.cam.modo !== "flor" && inst.camera.aspect > 0) {
          /* Encuadre automático: se mide la escena (ramo + personajes 3D) y se
             abre el campo de visión lo justo para que quepa entera a lo ancho,
             en cualquier móvil. Se recalcula cada ~1,5 s (los modelos GLB
             llegan después). */
          inst._fitN = (inst._fitN || 0) + 1;
          if (inst.grupo && (inst._fitN % 90 === 1 || inst._radio === undefined)) {
            try { var esf = new THREE.Box3().setFromObject(inst.grupo).getBoundingSphere(new THREE.Sphere()); inst._radio = isFinite(esf.radius) ? Math.min(esf.radius, 6) : 0; inst._centroX = esf.center.x; } catch (e) { inst._radio = 0; }
          }
          var distF = inst.camera.position.distanceTo(cam.tgt);
          if (inst._radio && distF > 0.5) {
            var semiH = Math.asin(Math.min(0.92, (inst._radio * 0.82 + Math.abs(inst._centroX || 0) * 0.5) / distF));
            var fovNec = 2 * Math.atan(Math.tan(semiH) / inst.camera.aspect) * 180 / Math.PI;
            if (fovNec > fovT) fovT = Math.min(fovNec, 68);
          }
        }
        if (Math.abs(inst.camera.fov - fovT) > 0.05) { inst.camera.fov += (fovT - inst.camera.fov) * Math.min(1, dt * 2.2); inst.camera.updateProjectionMatrix(); }
        inst.camera.rotateZ(Math.sin(t * 0.25) * 0.006);
        var mov = inst.animDef ? inst.animDef.mov : "abrir";
        if (!REDUCIDO) {
          inst.claveLuz.intensity = 3.6 + Math.sin(t * 0.5) * 0.35 + (inst.cine ? Math.sin(t * 0.6) * 0.15 : 0);
          inst.luzBorde.intensity = 2.1 + Math.sin(t * 0.7 + 1.3) * 0.35;
          var dr = inst.drag;
          dr.y += (dr.dY - dr.y) * Math.min(1, dt * 6);
          dr.x += (dr.dX - dr.x) * Math.min(1, dt * 6);
          if (inst.grupo) {
            var giroExtra = mov === "giro" ? t * 0.9 : 0;
            inst.pivot.rotation.y = dr.y + giroExtra + Math.sin(t * 0.22) * 0.05;
            inst.pivot.rotation.x = dr.x;
            var latido = mov === "latido" ? 1 + Math.sin(t * 2.2) * 0.02 : 1;
            inst.pivot.scale.setScalar(latido);
            inst.grupo.position.y = mov === "flotar" ? Math.sin(t * 0.7) * 0.06 : 0;
            inst.grupo.rotation.z = Math.sin(t * 0.55) * 0.016;
            inst.grupo.rotation.x = Math.sin(t * 0.43 + 1.2) * 0.010;
          }
          inst.polvo.rotation.y = t * 0.06;
          inst.polvo.material.opacity = 0.65 + Math.sin(t * 0.9) * 0.2;
        }
        var ft = t - inst.florT;
        var durFlor = mov === "abrir-lento" ? 2.4 : 0.6;
        /* ================= Coreografía =================
           Todo baila a un pulso (BPM según la ocasión). Con música sonando la
           energía sube. Personajes: botan, se balancean, se estiran y cada 8
           tiempos hacen un truco (salto con giro, saludo, vuelta). Objetos
           (árbol, menorá…): se mecen al ritmo. Flores: se balancean y hacen
           «la ola». Tocar un personaje le hace hacer un truco al momento. */
        var bpm = inst.bpm || 112;
        var musica = (window.Musica && Musica.tocando) || (window.Cancion && Cancion.sonando && Cancion.sonando());
        var E = REDUCIDO ? 0 : (musica ? 1 : 0.7);
        var beat = t * bpm / 60;
        var golpe = Math.pow(Math.abs(Math.sin(beat * Math.PI)), 3);
        var nCab = inst.cabezas.length;
        inst.cabezas.forEach(function (hg, i) {
          var u = hg.userData, s = u.esc;
          if (u.y0 === undefined) { u.y0 = hg.position.y; u.ry0 = hg.rotation.y; }
          if (ft < 3) s = u.esc * easeOutBack((ft - i * 0.08) / durFlor);
          s = Math.max(0.001, s);
          if (REDUCIDO) { hg.scale.setScalar(s); return; }
          var clave = hg.meshyClave || "", esFlor = !hg.meshyClave && !inst.escenaPropia;
          var esObjeto = /^(arbol|mezquita|menora|diya)$/.test(clave);
          var off = (i % 2) * 0.5, ph = beat + off;
          var bote = Math.pow(Math.abs(Math.sin(ph * Math.PI)), 2);
          var balanceo = Math.sin(ph * Math.PI);
          /* truco: cada 8 tiempos (por turnos) o al tocarlo */
          var compas = Math.floor((beat + i * 2) / 8), enCompas = ((beat + i * 2) % 8) / 8;
          var trucoP = -1, tipoTruco = 0;
          if (u.trucoT !== undefined && t - u.trucoT < 1.1) { trucoP = (t - u.trucoT) / 1.1; tipoTruco = u.trucoTipo || 0; }
          else if (enCompas > 0.78 && !esObjeto && !esFlor) { trucoP = (enCompas - 0.78) / 0.22; tipoTruco = compas % 3; }
          var saltoY = 0, giroY = 0, inclina = 0;
          if (trucoP >= 0) {
            var arco = Math.sin(trucoP * Math.PI);
            if (tipoTruco === 0) { saltoY = arco * 0.75; giroY = easeInOutCubic(trucoP) * Math.PI * 2; }
            else if (tipoTruco === 1) { saltoY = arco * 0.35; inclina = Math.sin(trucoP * Math.PI * 4) * 0.22; }
            else { giroY = easeInOutCubic(trucoP) * Math.PI * 2; saltoY = arco * 0.2; }
          }
          if (esFlor) {
            /* flores: vaivén al ritmo + la ola que recorre el ramo */
            var ola = Math.sin(beat * Math.PI * 0.5 - i * 0.55);
            hg.rotation.z = u.rz + (Math.sin(t * 1.15 + u.fase) * 0.03 + balanceo * 0.09 * E);
            hg.rotation.x = u.rx + Math.sin(t * 0.9 + u.fase * 1.7) * 0.02 + Math.max(0, ola) * 0.12 * E;
            hg.position.y = u.y0 + Math.sin(t * 0.8 + u.fase) * 0.04 + Math.max(0, ola) * 0.08 * E;
            hg.scale.setScalar(s * (1 + golpe * 0.05 * E));
            if (u.trucoT !== undefined && t - u.trucoT < 1.1) { var tp = (t - u.trucoT) / 1.1; hg.rotation.y = (u.ry0 || 0) + easeInOutCubic(tp) * Math.PI * 2; hg.position.y += Math.sin(tp * Math.PI) * 0.4; }
            return;
          }
          if (esObjeto) {
            hg.rotation.z = u.rz + balanceo * 0.045 * E;
            hg.position.y = u.y0 + bote * 0.05 * E;
            var pulso = 1 + golpe * 0.04 * E;
            hg.scale.set(s * (1 - golpe * 0.015 * E), s * pulso, s * (1 - golpe * 0.015 * E));
            if (trucoP >= 0) { hg.rotation.y = (u.ry0 || 0) + Math.sin(trucoP * Math.PI * 2) * 0.3; }
            else hg.rotation.y = (u.ry0 || 0) + Math.sin(t * 0.5 + u.fase) * 0.06;
            return;
          }
          /* personajes: bote + estiramiento (squash & stretch) + vaivén */
          var estira = 1 + bote * 0.08 * E, aplasta = 1 - bote * 0.045 * E;
          if (hg.meshyAnim === "latido") { var lat = 1 + Math.sin(t * 2.2 + u.fase) * 0.05; estira *= lat; aplasta *= lat; }
          hg.scale.set(s * aplasta, s * estira, s * aplasta);
          hg.position.y = u.y0 + bote * 0.22 * E + saltoY;
          hg.rotation.z = u.rz + balanceo * 0.13 * E + inclina;
          hg.rotation.x = u.rx + Math.sin(ph * Math.PI * 2) * 0.03 * E;
          hg.rotation.y = (u.ry0 || 0) + Math.sin(beat * Math.PI * 0.25 + u.fase) * 0.35 * E + giroY;
          if (hg.meshyAnim === "aleteo") hg.rotation.x += Math.sin(t * 2.1 + u.fase) * 0.04;
        });
        if (!REDUCIDO && inst.pivot) {
          inst.pivot.position.y = golpe * 0.035 * E;
          if (inst.claveLuz) inst.claveLuz.intensity += golpe * 0.7 * E;
        }
        if (!REDUCIDO) {
          try { animarHeroes(inst, dt, t); } catch (e) {}
          if (inst.bokeh && inst.bokeh.userData && inst.bokeh.userData.matB) {
            inst.bokeh.userData.matB.opacity = 0.45 + Math.sin(t * 0.7) * 0.15;
            inst.bokeh.rotation.y = t * 0.02;
          }
        }
        if (inst.anim && inst.anim.actualizar && !REDUCIDO) {
          inst._animN = (inst._animN || 0) + 1;
          if (!ES_MOVIL || inst._animN % 2 === 1) inst.anim.actualizar(ES_MOVIL ? dt * 2 : dt, t);
        }
        var distCam = inst.camera.position.distanceTo(cam.tgt);
        var nieblaObj = THREE.MathUtils.clamp(THREE.MathUtils.mapLinear(distCam, 2, 10, 0.042, 0.014), 0.012, 0.045);
        inst.scene.fog.density += (nieblaObj - inst.scene.fog.density) * 0.03;
        inst.renderer.render(inst.scene, inst.camera);
      }
      var dtEMA = 0.016, dtAcum = 0, saltoEsc = 0, saltoLento = 0;
      (function bucle() {
        requestAnimationFrame(bucle);
        var dt = Math.min(reloj.getDelta(), 0.05);
        dtEMA = dtEMA * 0.95 + dt * 0.05;
        /* Calidad adaptativa: si el equipo no llega a ~22 fps sostenidos, se
           baja el pixelRatio a 1 una sola vez en vez de ir a tirones. */
        if (dtEMA > 0.045 && !window.__calidadBaja3D) {
          window.__calidadBaja3D = true;
          instancias.forEach(function (ins) { try { ins.renderer.setPixelRatio(1); } catch (e) {} });
        }
        /* 2º nivel: si sigue por debajo de ~16 fps, se quitan las sombras
           (apagar la luz que proyecta evita el pase de sombras entero). */
        if (dtEMA > 0.06 && !window.__calidadBaja2) {
          window.__calidadBaja2 = true;
          instancias.forEach(function (ins) { try { if (ins.claveLuz) ins.claveLuz.castShadow = false; } catch (e) {} });
        }
        /* 3er nivel: equipos muy justos (móviles antiguos) renderizan a menos
           resolución y a ~30 fps, pero el 3D se sigue viendo y moviendo. */
        if (dtEMA > 0.075 && !window.__calidadBaja3) {
          window.__calidadBaja3 = true;
          instancias.forEach(function (ins) { try { ins.renderer.setPixelRatio(0.75); ins.w = 0; } catch (e) {} });
        }
        if (document.hidden) return;
        if (window.__calidadBaja3 && (++saltoLento % 2) === 1) { dtAcum += dt; return; }
        /* Antes, al escribir se CONGELABA el 3D (parecía que la animación se
           cortaba). Ahora baja a ~20 fps acumulando el tiempo, así el
           movimiento sigue fluido y el teclado no compite con la GPU. */
        dtAcum += dt;
        if (window.__pausa3D && (++saltoEsc % 3) !== 0) return;
        var dtPaso = Math.min(dtAcum, 0.1); dtAcum = 0;
        var t = reloj.elapsedTime;
        for (var i = 0; i < instancias.length; i++) pasoInstancia(instancias[i], dtPaso, t);
      })();
      /* ---------- API ---------- */
      function liberar(obj) { obj.traverse(function (n) { if (n.geometry && !n.geometry.userData.cache) n.geometry.dispose(); }); }
      function aplicarAmbiente(inst, datos) {
        var fondo = "";
        try { if (typeof fondoDe === "function") fondo = fondoDe(datos) || ""; } catch (e) {}
        var niebla = NIEBLA_FONDO[fondo] !== undefined ? NIEBLA_FONDO[fondo] : 0x1c1426;
        if (datos.ocasion === "halloween") niebla = 0x0a0a12;
        inst.scene.fog.color.setHex(niebla);
        var luz = LUZ_FONDO[fondo] || LUZ_FONDO[""];
        inst.claveLuz.color.setHex(luz.clave);
        inst.luzBorde.color.setHex(luz.rim);
        if (datos.ocasion === "hanukkah" || datos.ocasion === "ramadan") { inst.claveLuz.color.setHex(0xffe9b0); inst.luzBorde.color.setHex(0x8fb8ff); }
        if (datos.ocasion === "halloween") { inst.claveLuz.color.setHex(0xff9d45); inst.claveLuz.intensity = 2.6; }
        inst.scene.fog.density = datos.ocasion === "halloween" ? 0.038 : 0.02;
      }
      /* ---------- Animación de los héroes: llamas, alas, corazón, luces ---------- */
      function colectarHeroesAnim(inst) {
        var h = { llamas: [], alas: [], corazon: null, luces: [], noel: null, dragon: null };
        var texLl = null; try { texLl = texLlama(); } catch (e) {}
        inst.grupo.traverse(function (n) {
          if (n.isSprite && n.material && n.material.map === texLl) {
            h.llamas.push({ s: n, base: n.scale.clone(), f: aleat(h.llamas.length * 7 + 3) * 6.28 });
          }
          if (n.isMesh && n.material && n.material.color && n.material.color.getHex && n.material.color.getHex() === 0x9a7bd8) {
            h.alas.push({ m: n, rz: n.rotation.z, rx: n.rotation.x });
          }
          if (n.isMesh && n.geometry && n.geometry.type === "ExtrudeGeometry") {
            if (!h.corazon) h.corazon = { g: n.parent, base: 1, f: aleat(5) * 6.28, y0: n.parent.position.y };
          }
          if (n.isMesh && n.material && n.material.emissive && n.material.emissive.getHex && n.material.emissive.getHex() !== 0 && n.material.emissiveIntensity !== undefined) {
            h.luces.push({ m: n, base: n.material.emissiveIntensity || 0.4, f: aleat(h.luces.length * 5 + 2) * 6.28 });
          }
        });
        /* Papá Noel y el dragón son héroes (grupos) de la escena: se mueven. */
        inst.cabezas.forEach(function (hg) {
          var p = hg.userData && hg.userData.posRamo;
          if (!p) return;
          if (Math.abs(p.x + 1.2) < 0.2 && Math.abs(p.z - 0.3) < 0.2 && p.y < 0) h.noel = hg;
        });
        inst.heroesAnim = h;
      }
      function animarHeroes(inst, dt, t) {
        var h = inst.heroesAnim; if (!h) return;
        var i;
        for (i = 0; i < h.llamas.length; i++) {
          var fl = h.llamas[i], pu = 1 + Math.sin(t * 11 + fl.f) * 0.12 + Math.sin(t * 23 + fl.f * 2) * 0.06;
          fl.s.scale.set(fl.base.x * pu, fl.base.y * (1 + Math.sin(t * 13 + fl.f) * 0.16), 1);
        }
        for (i = 0; i < h.alas.length; i++) {
          var al = h.alas[i];
          al.m.rotation.z = al.rz + Math.sin(t * 3.2 + i * 1.4) * 0.38;
          al.m.rotation.x = al.rx + Math.sin(t * 3.2 + i * 1.4 + 0.7) * 0.12;
        }
        if (h.corazon && h.corazon.g) {
          var cp = 1 + Math.sin(t * 2.2) * 0.06;
          h.corazon.g.scale.setScalar(cp);
          h.corazon.g.position.y = h.corazon.y0 + Math.sin(t * 1.4) * 0.06;
        }
        for (i = 0; i < h.luces.length; i++) {
          var lu = h.luces[i];
          lu.m.material.emissiveIntensity = lu.base * (0.7 + 0.3 * Math.sin(t * 3 + lu.f));
        }
        if (h.noel) {
          h.noel.rotation.z = Math.sin(t * 0.8) * 0.02;
        }
      }
      function montar(wrap, datos) {
        if (fallo) { window.__ramo3DFallo = true; return false; }
        try { return montarSeguro(wrap, datos); }
        catch (e) { fallo = true; window.__ramo3DFallo = true; return false; }
      }
      function montarSeguro(wrap, datos) {
        var inst = null, i;
        for (i = 0; i < instancias.length; i++) if (instancias[i].wrap === wrap) inst = instancias[i];
        if (!inst) { inst = crearInstancia(wrap); if (!inst) return false; }
        inst.datos = datos;
        var sig = JSON.stringify([escenaDe(datos), datos.flores, datos.envoltorio, datos.lazo, datos.ocasion, datos.fondo || "", datos.modelo || ""]);
        if (sig !== inst.sig) {
          /* Reconstrucción asíncrona y fusionada: cambiar de ocasión pedía
             reconstruir la escena 3D entera dentro del mismo evento de clic,
             y eso congelaba la página. Ahora se programa a 120 ms, se fusionan
             los cambios seguidos y la escena vieja sigue visible hasta que la
             nueva está lista. */
          if (inst.__rebuildTimer) clearTimeout(inst.__rebuildTimer);
          inst.__pendDatos = datos;
          /* Transición suave entre escenas: antes la escena cambiaba de golpe. */
          if (inst.cont && inst.grupo) inst.cont.classList.add("cambiando");
          else if (inst.carg) inst.carg.style.display = "";
          inst.__rebuildTimer = setTimeout(function () {
            inst.__rebuildTimer = null;
            var datos = inst.__pendDatos; if (!datos) return; inst.__pendDatos = null;
            inst.sig = sig;
          /* Cabezas visibles desde el primer fotograma tras montar: si florT
             conservaba un florecer anterior, las cabezas empezaban en escala
             ~0 y en la primera carga solo se veian tallos y hojas. El florecer
             real lo dispara florecerEn() al abrir la tarjeta. */
          inst.florT = reloj.elapsedTime - 10;
          if (inst.grupo) { inst.pivot.remove(inst.grupo); liberar(inst.grupo); }
          liberarAnim(inst);
          var r = construirEscena(datos);
          inst.grupo = r.grupo; inst.cabezas = r.cabezas;
          window.__escena3DActual = escenaDe(datos);
          inst.pivot.add(inst.grupo);
          var hero = null;
          r.cabezas.forEach(function (hg) { if (!hero && hg.userData.tipo === "rosa") hero = hg; });
          if (!hero) r.cabezas.forEach(function (hg) { if (!hero || hg.userData.esc > hero.userData.esc) hero = hg; });
          inst.heroPos = hero ? hero.userData.posRamo.clone() : null;
          inst.animDef = animDe(datos);
          var BPMS = { navidad: 118, "sant-esteve": 118, reyes: 110, halloween: 100, sanvalentin: 86, aniversario: 88, boda: 92, cumpleanos: 122, anonuevo: 126, "ano-nuevo": 126, graduacion: 120, holi: 128, diwali: 112, "ano-chino": 116 };
          inst.bpm = BPMS[datos.ocasion] || 110;
          inst.escenaPropia = escenaDe(datos) !== "ramo";
          inst.anim = construirAnimacion(inst, datos);
          try { colectarHeroesAnim(inst); } catch (e) { inst.heroesAnim = null; }
          aplicarAmbiente(inst, datos);
          if (inst.carg) inst.carg.style.display = "none";
          if (inst.cont) requestAnimationFrame(function () { requestAnimationFrame(function () { inst.cont.classList.remove("cambiando"); }); });
          var camIni = inst.animDef.cam;
          if (camIni === "tour") fijarCamara(inst, "general");
          else if (camIni === "orbita") fijarCamara(inst, "orbita");
          else if (camIni === "rosa") fijarCamara(inst, "rosa");
          else if (camIni === "lateral") fijarCamara(inst, "lateral");
          else fijarCamara(inst, "general");
          }, 120);
        }
        return true;
      }
      function instDe(raiz) {
        var wrap = raiz.querySelector(".ramo-wrap"); if (!wrap) return null;
        for (var i = 0; i < instancias.length; i++) if (instancias[i].wrap === wrap) return instancias[i];
        return null;
      }
      Ramo3D = {
        montar: montar,
        fijarCamaraEn: function (raiz, clave) { var i = instDe(raiz); if (i) fijarCamara(i, clave); },
        cineEn: function (raiz) { var i = instDe(raiz); if (i) iniciarCine(i); },
        florecerEn: function (raiz) { var i = instDe(raiz); if (i) i.florT = reloj.elapsedTime; }
      };
      window.Ramo3D = Ramo3D;
      window.__ramo3DListo = true;
      try { window.dispatchEvent(new Event("ramo3d-listo")); } catch (e) {}
      __repintarRamos3D();
      setTimeout(__repintarRamos3D, 400);
      setTimeout(__repintarRamos3D, 1200);
      __asegurarPrimeraEscena();
    }
    __cargarRamo3D();
    /* ================= Controles: cámaras, fondos y voces ================= */
    var CAMARAS_DEF = [["general", "camGeneral"], ["rosa", "camRosa"], ["lateral", "camLateral"], ["cenital", "camCenital"], ["orbita", "camOrbita"], ["tour", "camTour"]];
    function construirCamaras() {
      [["camaras-preview", "preview"], ["camaras-exp", "escena-vista"], ["camaras-show", "escaparate"]].forEach(function (par) {
        var cont = document.getElementById(par[0]); if (!cont) return;
        cont.innerHTML = "";
        var rot = document.createElement("span"); rot.className = "cam-rotulo"; rot.textContent = t("camaras"); cont.appendChild(rot);
        CAMARAS_DEF.forEach(function (def) {
          var b = document.createElement("button"); b.type = "button"; b.className = "chip";
          b.setAttribute("data-cam", def[0]);
          b.setAttribute("data-i18n3", def[1]);
          b.setAttribute("aria-pressed", def[0] === "general" ? "true" : "false");
          b.textContent = t(def[1]);
          b.addEventListener("click", function () {
            var raiz = document.getElementById(par[1]);
            if (!raiz || !window.Ramo3D) return;
            if (def[0] === "tour") Ramo3D.cineEn(raiz); else Ramo3D.fijarCamaraEn(raiz, def[0]);
            var sc2 = document.getElementById("sel-camara"); if (sc2) sc2.value = def[0];
          });
          cont.appendChild(b);
        });
      });
    }
    function construirSelCamara() {
      var sel = document.getElementById("sel-camara"); if (!sel || typeof CAMARAS_DEF === "undefined") return;
      var prev = sel.value || "general"; sel.innerHTML = "";
      CAMARAS_DEF.forEach(function (def) {
        var op = document.createElement("option"); op.value = def[0]; op.textContent = t(def[1]); sel.appendChild(op);
      });
      sel.value = prev;
    }
    function construirFondos() {
      var cont = document.getElementById("fondos");
      if (!cont || typeof estado === "undefined") return;
      cont.innerHTML = "";
      Object.keys(FONDOS_N).forEach(function (clave) {
        var b = document.createElement("button"); b.type = "button"; b.className = "opcion";
        b.setAttribute("aria-pressed", clave === (estado.fondo || "") ? "true" : "false");
        var bg = clave ? FONDOS[clave].bg : "linear-gradient(135deg,#7b2d5b,#e06a2c 55%,#128a7d)";
        b.innerHTML = '<span class="muestra muestra-fondo" style="background:' + bg + '"></span><span></span>';
        b.querySelector("span:last-child").textContent = L(FONDOS_N[clave]);
        b.addEventListener("click", function () { estado.fondo = clave; construirFondos(); refrescar(); });
        cont.appendChild(b);
      });
    }
    function construirVoces() {
      var cont = document.getElementById("voces");
      if (!cont || typeof estado === "undefined") return;
      cont.innerHTML = "";
      [["", "vozNinguna"], ["romantica", "vozRomantica"], ["calida", "vozCalida"], ["elegante", "vozElegante"]].forEach(function (def) {
        var b = document.createElement("button"); b.type = "button"; b.className = "chip";
        b.textContent = t(def[1]);
        b.setAttribute("aria-pressed", (estado.voz || "") === def[0] ? "true" : "false");
        b.addEventListener("click", function () { estado.voz = def[0]; construirVoces(); refrescar(); });
        cont.appendChild(b);
      });
    }
    /* ================= Narración: ElevenLabs o voz del navegador ================= */
    var EL_VOCES = { romantica: "EXAVITQu4vr4xnSDxMaL", calida: "21m00Tcm4TlvDq8ikWAM", elegante: "XB0fDUnXU5powFXDhCwa" };
    var narrandoAhora = false, audioEL = null;
    function claveEleven() { var i = document.getElementById("in-eleven"); return i ? i.value.trim() : ""; }
    function btnNarrarAct() {
      var b = document.getElementById("btn-narrar");
      if (b && window.datosExp && datosExp.voz) b.textContent = narrandoAhora ? t("pararVoz") : t("escucharDedicatoria");
      var bt = document.getElementById("btn-narrar-test");
      if (bt) bt.textContent = narrandoAhora ? t("pararVoz") : t("escucharDedicatoria");
    }
    window.detenerNarracion = function () {
      narrandoAhora = false;
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      if (audioEL) { try { audioEL.pause(); } catch (e) {} audioEL = null; }
      btnNarrarAct();
    };
    function narrarNavegador(texto, estilo, alFin) {
      if (!("speechSynthesis" in window)) { narrandoAhora = false; btnNarrarAct(); return; }
      var u = new SpeechSynthesisUtterance(texto);
      u.lang = LOCALES[idioma] || "es-ES";
      var p = estilo === "romantica" ? [1.12, 0.9] : estilo === "elegante" ? [0.88, 0.86] : [1.0, 0.95];
      u.pitch = p[0]; u.rate = p[1];
      var voces = speechSynthesis.getVoices();
      for (var i = 0; i < voces.length; i++) if (voces[i].lang && voces[i].lang.toLowerCase().indexOf(idioma) === 0) { u.voice = voces[i]; break; }
      u.onend = function () { if (narrandoAhora) { narrandoAhora = false; btnNarrarAct(); if (alFin) alFin(); } };
      u.onerror = u.onend;
      speechSynthesis.speak(u);
    }
    window.narrarTexto = function (texto, estilo, alFin) {
      if (!texto || !estilo) return;
      window.detenerNarracion();
      narrandoAhora = true; btnNarrarAct();
      var clave = claveEleven();
      if (!clave) { narrarNavegador(texto, estilo, alFin); return; }
      fetch("https://api.elevenlabs.io/v1/text-to-speech/" + (EL_VOCES[estilo] || EL_VOCES.calida) + "?output_format=mp3_44100_128", {
        method: "POST",
        headers: { "xi-api-key": clave, "Content-Type": "application/json" },
        body: JSON.stringify({ text: texto, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true } })
      }).then(function (r) { if (!r.ok) throw new Error("EL"); return r.blob(); }).then(function (b) {
        if (!narrandoAhora) return;
        audioEL = new Audio(URL.createObjectURL(b));
        audioEL.onended = function () { if (narrandoAhora) { narrandoAhora = false; btnNarrarAct(); if (alFin) alFin(); } };
        var pr = audioEL.play();
        if (pr && pr.catch) pr.catch(function () { if (narrandoAhora) narrarNavegador(texto, estilo, alFin); });
      }).catch(function () { if (narrandoAhora) narrarNavegador(texto, estilo, alFin); });
    };
    function textoDedicatoria(d) {
      var oc = OCAS[d.ocasion] || OCAS["navidad"];
      var partes = [L(oc.s)];
      if (d.para) partes.push(t("para") + " " + d.para);
      if (d.mensaje) partes.push(d.mensaje);
      if (d.de) partes.push(t("deParteDe") + " " + d.de);
      return partes.join(". ");
    }
    window.programarNarracion = function () {
      var d = window.datosExp;
      var btn = document.getElementById("btn-narrar");
      if (btn) { btn.hidden = !(d && d.voz); btn.textContent = t("escucharDedicatoria"); }
      if (!d || !d.voz) return;
      var copia = d;
      setTimeout(function () {
        if (window.datosExp !== copia || !copia.voz) return;
        window.narrarTexto(t("tourVoz"), copia.voz, function () {
          setTimeout(function () { if (window.datosExp === copia) window.narrarTexto(textoDedicatoria(copia), copia.voz); }, 350);
        });
      }, 1600);
    };
    /* ================= Efectos en vivo en la vista previa ================= */
    var fxp = null, fxpClave = "";
    window.FXPact = function (st) {
      var cv = document.getElementById("fx-preview");
      if (!cv || typeof FX === "undefined" || !st) return;
      var clave = st.efecto + "|" + (st.efectoExtra || []).join(",");
      if (!fxp) {
        fxp = Object.create(FX);
        fxp.ajustar = function () {
          if (!this.cv) return;
          var dpr = Math.min(window.devicePixelRatio || 1, 2);
          this.W = this.cv.clientWidth || 300; this.H = this.cv.clientHeight || 380;
          this.cv.width = this.W * dpr; this.cv.height = this.H * dpr;
          if (this.ctx) this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        fxp.iniciar(cv);
      }
      if (clave === fxpClave) return;
      fxpClave = clave;
      if (st.efecto === "ninguno" && !(st.efectoExtra || []).length) { fxp.parar(); return; }
      fxp.arrancar(st.efecto === "ninguno" ? "luces" : st.efecto, st.efectoExtra);
    };
    window.addEventListener("load", function () {
      construirCamaras(); construirSelCamara(); construirFondos(); construirVoces();
      var sc = document.getElementById("sel-camara");
      if (sc) sc.addEventListener("change", function () {
        if (!window.Ramo3D) return;
        if (sc.value === "tour") Ramo3D.cineEn(preview); else Ramo3D.fijarCamaraEn(preview, sc.value);
      });
      var bn = document.getElementById("btn-narrar");
      if (bn) bn.addEventListener("click", function () {
        if (narrandoAhora) { window.detenerNarracion(); return; }
        var d = window.datosExp;
        if (d && d.voz) window.narrarTexto(textoDedicatoria(d), d.voz);
      });
      var bt = document.getElementById("btn-narrar-test");
      if (bt) bt.addEventListener("click", function () {
        if (narrandoAhora) { window.detenerNarracion(); return; }
        if (typeof estado === "undefined") return;
        window.narrarTexto(textoDedicatoria({ ocasion: estado.ocasion, para: estado.para, mensaje: estado.mensaje, de: estado.de }), estado.voz || "calida");
      });
      if (typeof estado !== "undefined") window.FXPact(estado);
      if ("speechSynthesis" in window) speechSynthesis.getVoices();
    });
    
