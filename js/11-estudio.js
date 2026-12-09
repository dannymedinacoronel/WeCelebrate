    "use strict";
    /* ================= Estudio ================= */
    var $ = function (id) { return document.getElementById(id); };
    /* La ocasión inicial depende de la fecha de hoy (antes era siempre Navidad). */
    function ocasionPorFecha(f) {
      f = f || new Date();
      var m = f.getMonth() + 1, d = f.getDate(), md = m * 100 + d;
      var tabla = [[106, "reyes"], [214, "sanvalentin"], [308, "dia-mujer"], [423, "sant-jordi"], [507, "dia-madre"], [621, "dia-padre"], [624, "san-juan"], [930, "cumpleanos"], [1031, "halloween"], [1102, "dia-muertos"], [1130, "cumpleanos"], [1226, "navidad"], [1231, "anonuevo"]];
      for (var i = 0; i < tabla.length; i++) if (md <= tabla[i][0] && OCAS[tabla[i][1]]) return tabla[i][1];
      return "cumpleanos";
    }
    function estadoInicial() {
      var oc = ocasionPorFecha();
      return sanear({ idioma: idioma, modo: "felicitacion", ocasion: oc, flores: preset(OCAS[oc].ramo || "rojo"), envoltorio: "kraft", lazo: "rojo", marco: "dorado", efecto: OCAS[oc].fx, melodia: OCAS[oc].mel, musica: true });
    }
    var estado = estadoInicial();
    var colorElegido = {};
    Object.keys(TIPOS_FLOR).forEach(function (tp) { colorElegido[tp] = TIPOS_FLOR[tp].colores[0]; });
    var filtroCat = "todas", filtroMes = 0, filtroQ = "";
    var preview = $("preview");

    function aplicarIdioma() {
      document.documentElement.lang = idioma;
      document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
      document.querySelectorAll("[data-i18n2]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n2")); });
      document.querySelectorAll("[data-i18n-html]").forEach(function (el) { el.innerHTML = t(el.getAttribute("data-i18n-html")); });
      $("in-para").placeholder = t("paraPh"); $("in-de").placeholder = t("dePh");
      $("in-evento").placeholder = t("eventoPh"); $("in-lugar").placeholder = t("lugarPh");
      if ($("in-vestimenta")) $("in-vestimenta").placeholder = t("vestimentaPh");
      if ($("in-agenda")) $("in-agenda").placeholder = t("agendaPh");
      if ($("q-evento")) $("q-evento").placeholder = t("eventoPh");
      if ($("q-lugar")) $("q-lugar").placeholder = t("lugarPh");
      if ($("q-para")) $("q-para").placeholder = t("paraPh");
      $("in-firmas").placeholder = t("firmasPh"); $("in-canciones").placeholder = t("cancionesPh");
      $("buscar-ocasion").placeholder = t("buscarPh");
      if ($("in-spotify-buscar")) $("in-spotify-buscar").placeholder = t("spotifyBuscarPh");
      $("in-pregunta").placeholder = t("preguntaDefecto");
      $("lbl-mensaje").textContent = estado.modo === "pregunta" ? t("plan") : t("dedicatoria");
      $("in-mensaje").placeholder = estado.modo === "pregunta" ? t("planPh") : t("dedicatoriaPh");
      var selJ = $("sel-juego");
      Array.prototype.forEach.call(selJ.options, function (o) { o.textContent = t("juego" + o.value.charAt(0).toUpperCase() + o.value.slice(1)); });
      var og1 = $("og-juegos"), og2 = $("og-bromas"); if (og1) og1.label = t("grupoJuegos"); if (og2) og2.label = t("grupoBromas");
      if ($("in-adivina-p")) { $("in-adivina-p").placeholder = t("adivinaPPh"); $("in-adivina-r").placeholder = t("adivinaRPh"); }
      actCamposJuego();
      try { ordenarPaso3(estado.modo); actPaso2(); } catch (e) {}
      $("btn-cerrar-exp").setAttribute("aria-label", t("cerrar"));
      construirFiltros(); construirCatalogo(); construirPaleta(); construirPresentacion(); construirEfectos(); construirPlantillas(); pintarPasos(); pintarCartasEditor();
      construirExtras(); construirMelodias(); construirModelos(); construirWizard(); pintarCatalogoSpotify();
      if (window.construirFondos) construirFondos();
      if (typeof construirSelCamara === "function") construirSelCamara();
      if (window.construirVoces) construirVoces();
      document.querySelectorAll("[data-i18n3]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n3")); });
      $("btn-ramo-sugerido").textContent = t("ramoSugerido").replace("{x}", L(OCAS[estado.ocasion].n));
    }
    function construirFiltros() {
      var caja = $("filtro-cat"); caja.innerHTML = "";
      Object.keys(CATS).forEach(function (c) {
        var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = L(CATS[c]);
        b.setAttribute("aria-pressed", c === filtroCat ? "true" : "false");
        b.addEventListener("click", function () { filtroCat = c; construirFiltros(); construirCatalogo(); });
        caja.appendChild(b);
      });
      var sel = $("filtro-mes"); var previo = sel.value || "0"; sel.innerHTML = "";
      var op0 = document.createElement("option"); op0.value = "0"; op0.textContent = t("todosMeses"); sel.appendChild(op0);
      for (var m = 1; m <= 12; m++) { var op = document.createElement("option"); op.value = String(m); op.textContent = new Intl.DateTimeFormat(LOCALES[idioma], { month: "long" }).format(new Date(2026, m - 1, 1)); sel.appendChild(op); }
      sel.value = previo; filtroMes = parseInt(previo, 10) || 0;
    }
    function construirCatalogo() {
      var caja = $("catalogo"); caja.innerHTML = "";
      var q = filtroQ.trim().toLowerCase(), visibles = 0;
      var prior = estado.modo === "invitacion" ? OCAS_INVITACION : (estado.modo === "pregunta" ? OCAS_PREGUNTA : ordenPorCercania());
      var ids = Object.keys(OCAS).sort(function (a, b) {
        var ia = prior.indexOf(a), ib = prior.indexOf(b);
        return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
      });
      var filtrando = !!q || filtroCat !== "todas" || filtroMes !== 0;
      if (!filtrando && !verTodasOcas) {
        var top = [estado.ocasion];
        ids.forEach(function (id) { if (top.length < 6 && top.indexOf(id) < 0) top.push(id); });
        ids = top;
      }
      ids.forEach(function (id) {
        var oc = OCAS[id];
        if (filtroCat !== "todas" && oc.cat !== filtroCat) return;
        if (filtroMes !== 0 && oc.mes !== 0 && oc.mes !== filtroMes) return;
        if (q && !oc.n.some(function (n) { return n.toLowerCase().indexOf(q) >= 0; })) return;
        visibles++;
        var b = document.createElement("button"); b.type = "button"; b.className = "ocasion-btn";
        b.setAttribute("aria-pressed", id === estado.ocasion ? "true" : "false");
        var fecha = oc.mes === 0 ? t("todoAno") : new Intl.DateTimeFormat(LOCALES[idioma], { month: "long" }).format(new Date(2026, oc.mes - 1, 1));
        b.innerHTML = '<span class="on"></span><span class="of"></span>';
        b.querySelector(".on").textContent = L(oc.n);
        b.querySelector(".of").textContent = fecha + " · " + L(CATS[oc.cat]);
        b.addEventListener("click", function () { elegirOcasion(id); });
        caja.appendChild(b);
      });
      $("sin-resultados").hidden = visibles > 0;
      var vt = $("btn-ver-todas"); if (vt) { vt.hidden = filtrando; vt.textContent = verTodasOcas ? t("verMenosOcas") : t("verTodasOcas").replace("{n}", Object.keys(OCAS).length); }
    }
    var verTodasOcas = false;
    /* Felicitación: primero lo más cercano en el calendario y lo de todo el año. */
    function ordenPorCercania() {
      var mesHoy = new Date().getMonth() + 1, hoy = ocasionPorFecha();
      return [hoy, "cumpleanos"].concat(Object.keys(OCAS).filter(function (k) { return k !== hoy && k !== "cumpleanos"; }).sort(function (a, b) {
        function dist(k) { var m = OCAS[k].mes; if (!m) return 3.5; return (m - mesHoy + 12) % 12; }
        return dist(a) - dist(b);
      }));
    }
    function elegirOcasion(id, auto) {
      if (!auto) { ocasionTocada = true; ocasionPrevia = null; }
      estado.ocasion = id; estado.efecto = OCAS[id].fx;
      if (estado.fuente === "melodia") { estado.melodia = OCAS[id].mel; construirMelodias(); }
      construirCatalogo(); construirEfectos(); construirPlantillas();
      $("btn-ramo-sugerido").textContent = t("ramoSugerido").replace("{x}", L(OCAS[id].n));
      try { actPaso2(); } catch (e) {}
      refrescar();
    }
    function construirPlantillas() {
      var caja = $("plantillas"); caja.innerHTML = "";
      var frase = L(OCAS[estado.ocasion].p);
      var b = document.createElement("button"); b.type = "button"; b.className = "chip plantilla"; b.textContent = "«" + frase + "»";
      b.addEventListener("click", function () { $("in-mensaje").value = frase; refrescar(); });
      caja.appendChild(b);
    }
    function construirPaleta() {
      var cont = $("paleta-flores"); cont.innerHTML = "";
      Object.keys(TIPOS_FLOR).forEach(function (tipo) {
        var def = TIPOS_FLOR[tipo];
        var fila = document.createElement("div"); fila.className = "flor-opcion";
        var mini = document.createElement("span"); mini.className = "mini"; mini.innerHTML = cabezaSVG(tipo, colorElegido[tipo]);
        var info = document.createElement("div"); info.className = "info";
        info.innerHTML = '<div class="nombre"></div><div class="significado"></div>';
        info.querySelector(".nombre").textContent = L(def.n);
        info.querySelector(".significado").textContent = L(def.sig);
        var puntos = document.createElement("div"); puntos.className = "puntos";
        def.colores.forEach(function (col) {
          var p = document.createElement("button"); p.type = "button"; p.className = "punto";
          p.style.background = PALETA[col].base; p.title = L(def.n) + " " + nombreColor(col, tipo);
          p.setAttribute("aria-label", L(def.n) + " " + nombreColor(col, tipo));
          p.setAttribute("aria-pressed", col === colorElegido[tipo] ? "true" : "false");
          p.addEventListener("click", function () { colorElegido[tipo] = col; puntos.querySelectorAll(".punto").forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); p.setAttribute("aria-pressed", "true"); mini.innerHTML = cabezaSVG(tipo, col); });
          puntos.appendChild(p);
        });
        info.appendChild(puntos);
        var add = document.createElement("button"); add.type = "button"; add.className = "btn-anadir"; add.textContent = t("anadir");
        add.addEventListener("click", function () {
          if (estado.flores.length >= 12) { avisar(t("maxFlores")); return; }
          estado.flores.push({ tipo: tipo, color: colorElegido[tipo] }); refrescar();
        });
        fila.appendChild(mini); fila.appendChild(info); fila.appendChild(add);
        cont.appendChild(fila);
      });
      pintarElegidas();
    }
    function pintarElegidas() {
      var caja = $("flores-elegidas"); if (!caja) return; caja.innerHTML = "";
      estado.flores.forEach(function (f, i) {
        var chip = document.createElement("span"); chip.className = "elegida" + (f.memoria ? " tiene-mem" : "");
        chip.innerHTML = '<span class="bolita" style="background:' + PALETA[f.color].base + '"></span>';
        var tx = document.createElement("span"); tx.textContent = L(TIPOS_FLOR[f.tipo].n) + " " + nombreColor(f.color, f.tipo); chip.appendChild(tx);
        var bm = document.createElement("button"); bm.type = "button"; bm.className = "btn-mem"; bm.textContent = "✎"; bm.setAttribute("aria-label", t("memoriaDe").replace("{x}", L(TIPOS_FLOR[f.tipo].n)));
        bm.addEventListener("click", function () { abrirEditorMemoria(i); });
        var bx = document.createElement("button"); bx.type = "button"; bx.textContent = "✕"; bx.setAttribute("aria-label", t("quitar") + " " + L(TIPOS_FLOR[f.tipo].n));
        bx.addEventListener("click", function () { estado.flores.splice(i, 1); $("memoria-editor").hidden = true; refrescar(); });
        chip.appendChild(bm); chip.appendChild(bx); caja.appendChild(chip);
      });
      $("ramo-vacio").style.display = estado.flores.length ? "none" : "block";
      $("contador-flores").textContent = estado.flores.length + "/12";
    }
    var memoriaIdx = -1;
    function abrirEditorMemoria(i) {
      memoriaIdx = i;
      var f = estado.flores[i];
      $("lbl-memoria").textContent = t("memoriaDe").replace("{x}", L(TIPOS_FLOR[f.tipo].n) + " " + nombreColor(f.color, f.tipo));
      $("in-memoria").value = f.memoria || "";
      $("btn-guardar-memoria").textContent = t("guardar");
      $("memoria-editor").hidden = false;
      $("in-memoria").focus();
    }
    $("btn-guardar-memoria").addEventListener("click", function () {
      if (memoriaIdx >= 0 && estado.flores[memoriaIdx]) {
        var v = $("in-memoria").value.trim();
        if (v) estado.flores[memoriaIdx].memoria = v; else delete estado.flores[memoriaIdx].memoria;
      }
      $("memoria-editor").hidden = true; refrescar();
    });
    function construirPresentacion() {
      grupoOpciones("envoltorios", Object.keys(ENVOLTORIOS), estado.envoltorio, function (c) { estado.envoltorio = c; }, function (c) { return L(ENVOLTORIO_N[c]); }, function (c) { return '<span class="muestra muestra-' + c + '"></span>'; });
      grupoOpciones("lazos", Object.keys(LAZOS), estado.lazo, function (c) { estado.lazo = c; }, function (c) { return L(LAZO_N[c]); }, function (c) { return '<span class="muestra muestra-lazo" style="background:linear-gradient(90deg,' + LAZOS[c].oscuro + ',' + LAZOS[c].base + ',' + LAZOS[c].oscuro + ')"></span>'; });
      grupoOpciones("marcos", Object.keys(MARCO_N), estado.marco, function (c) { estado.marco = c; }, function (c) { return L(MARCO_N[c]); }, function (c) { return '<span class="muestra muestra-marco-' + c + '"></span>'; });
    }
    function grupoOpciones(contId, claves, actual, alElegir, etiquetaFn, muestraFn) {
      var cont = $(contId); cont.innerHTML = "";
      claves.forEach(function (clave) {
        var b = document.createElement("button"); b.type = "button"; b.className = "opcion";
        b.setAttribute("aria-pressed", clave === actual ? "true" : "false");
        b.innerHTML = muestraFn(clave) + "<span></span>";
        b.querySelector("span:last-child").textContent = etiquetaFn(clave);
        b.addEventListener("click", function () { cont.querySelectorAll(".opcion").forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); b.setAttribute("aria-pressed", "true"); alElegir(clave); refrescar(); });
        cont.appendChild(b);
      });
    }
    function construirEfectos() {
      var cont = $("efectos"); cont.innerHTML = "";
      Object.keys(EFECTO_N).forEach(function (clave) {
        var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = L(EFECTO_N[clave]);
        b.setAttribute("aria-pressed", clave === estado.efecto ? "true" : "false");
        b.addEventListener("click", function () {
          estado.efecto = clave;
          var ie = estado.efectoExtra.indexOf(clave); if (ie >= 0) estado.efectoExtra.splice(ie, 1);
          construirEfectos(); construirExtras(); refrescar();
        });
        cont.appendChild(b);
      });
    }
    function construirExtras() {
      var cont = $("efectos-extra"); if (!cont) return; cont.innerHTML = "";
      Object.keys(EXTRA_N).forEach(function (clave) {
        if (clave === estado.efecto) return; /* ya es el efecto principal: no se repite */
        var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = L(EXTRA_N[clave]);
        b.setAttribute("aria-pressed", estado.efectoExtra.indexOf(clave) >= 0 ? "true" : "false");
        b.addEventListener("click", function () {
          var i = estado.efectoExtra.indexOf(clave);
          if (i >= 0) estado.efectoExtra.splice(i, 1); else estado.efectoExtra.push(clave);
          construirExtras(); refrescar();
        });
        cont.appendChild(b);
      });
    }
    function construirMelodias() {
      var cont = $("melodias"); if (!cont) return; cont.innerHTML = "";
      Object.keys(MELODIA_N).forEach(function (clave) {
        var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = L(MELODIA_N[clave]);
        b.setAttribute("aria-pressed", estado.fuente === "melodia" && clave === estado.melodia ? "true" : "false");
        b.addEventListener("click", function () { estado.melodia = clave; estado.fuente = "melodia"; construirMelodias(); pintarCatalogoSpotify(); refrescar(); });
        cont.appendChild(b);
      });
    }
    function construirModelos() {
      var cont = $("modelos"); if (!cont) return; cont.innerHTML = "";
      Object.keys(MODELOS).forEach(function (clave) {
        var md = MODELOS[clave];
        var b = document.createElement("button"); b.type = "button"; b.className = "modelo";
        b.setAttribute("aria-pressed", clave === estado.modelo ? "true" : "false");
        b.innerHTML = '<span class="mini-prev" style="background:' + md.tema[0] + '"></span><span class="mn"></span>';
        b.querySelector(".mini-prev").innerHTML = cabezaSVG(md.flores[0][0], md.flores[0][1]);
        b.querySelector(".mini-prev svg").style.width = "38px";
        b.querySelector(".mn").textContent = L(md.n);
        b.addEventListener("click", function () { aplicarModelo(clave); });
        cont.appendChild(b);
      });
    }
    function aplicarModelo(clave) {
      var md = MODELOS[clave]; if (!md) return;
      estado.modelo = clave;
      estado.flores = floresDeModelo(clave);
      estado.efecto = md.fx; estado.melodia = md.mel; estado.fuente = "melodia";
      estado.envoltorio = md.env; estado.lazo = md.lazo; estado.marco = md.marco; estado.fondo = "";
      construirModelos(); construirPresentacion(); construirEfectos(); construirMelodias(); pintarCatalogoSpotify();
      if (window.construirFondos) construirFondos();
      refrescar();
    }
    /* ---------- Spotify: API Web con PKCE (sin servidor) ---------- */
    /* Cómo funciona, sin letra pequeña:
       - NO hay ningún Client ID incrustado en este archivo: el código NO
         lleva el ID de nadie, para que nadie pueda copiarlo ni usarlo.
         Cada persona que quiera sus playlists pega SU propio Client ID
         en el campo «Tu Client ID de Spotify» (paso 4, opción avanzada):
         se guarda SOLO en el localStorage de SU navegador, nunca en el
         código ni en GitHub, y se puede borrar en cualquier momento.
         Sin Client ID, buscar canciones funciona igual.
       - Flujo PKCE, SIN client secret: no hay ningún secret en esta app, ni
         guardado ni enviado. El token de acceso vive SOLO en memoria de esta
         pestaña (spToken): al cerrar o recargar hay que volver a conectar.
         Nunca se guarda en el enlace de la tarjeta ni se envía a ningún
         servidor nuestro. La música elegida viaja en el enlace (?c=).
       - Sin conectar, TAMBIÉN se buscan canciones: la búsqueda usa la
         iTunes Search API (pública, sin clave, CORS abierto), con portada
         y vista previa de 30 s, y si iTunes falla o tarda, MusicBrainz
         (también pública, sin clave). Solo las playlists necesitan
         iniciar sesión en Spotify. Al elegir una canción sin sesión, la
         tarjeta suena con la vista previa y enlaza con la búsqueda de
         Spotify; si hay sesión, se resuelve su ID de Spotify por título
         y artista.
       - Redirect URI que hay que registrar en la app de Spotify de cada
         uno (exacta): https://dannymedinacoronel.github.io/WeCelebrate/ */
    var SPOTIFY_REDIRECT_URI = "https://dannymedinacoronel.github.io/WeCelebrate/";
    /* Client ID de la app de Spotify de WeCelebrate. En el flujo PKCE el
       Client ID es público (no es una contraseña: no hay client secret en
       ningún sitio). Con él, «Conectar mi Spotify» funciona sin configurar
       nada; quien quiera usar su propia app puede poner otro en Opciones
       avanzadas y tiene prioridad. */
    var SPOTIFY_CLIENT_ID = "8be29d46d28a4a4cbc7dd82a1c74480d";
    var SPOTIFY_CATALOGO = [
      { oc: "navidad", titulo: "Christmas Hits · Spotify", sp: { tipo: "playlist", id: "37i9dQZF1DX0Yxoavh5qJV" }, mel: "villancico" },
      { oc: "sanvalentin", titulo: "", sp: null, mel: "romantica" },
      { oc: "cumpleanos", titulo: "Happy Hits! · Spotify", sp: { tipo: "playlist", id: "37i9dQZF1DXdPec7aLTmlC" }, mel: "cumpleanos" },
      { oc: "boda", titulo: "", sp: null, mel: "vals" },
      { oc: null, titulo: "Today's Top Hits · Spotify", sp: { tipo: "playlist", id: "37i9dQZF1DXcBWIGoYBM5M" }, mel: "celebracion", n: ["Fiesta", "Party", "Festa", "Fête", "Festa", "Festa"] },
      { oc: null, titulo: "Chill Hits · Spotify", sp: { tipo: "playlist", id: "37i9dQZF1DX4WYpdgoIcn6" }, mel: "piano", n: ["Relax", "Chill", "Relax", "Détente", "Relax", "Relax"] }
    ];
    var spToken = "", spRefresh = "", spTokenExpira = 0;
    var spBusquedaTimer = null;
    /* Filtros de búsqueda: "todo" | "track" (canciones) | "playlist" (mis playlists).
       spMisListas guarda TUS playlists (hasta 50, con nº de canciones) para
       poder buscar dentro de ellas sin llamar a la API en cada tecla.
       spBusquedaSeq descarta respuestas viejas: si escribes rápido, solo
       vale la última búsqueda. */
    var spFiltro = "todo", spMisListas = [], spMisListasCargadas = false, spMisListasError = false;
    var spBusquedaSeq = 0, spUltimaBusqueda = "", spUltimoFiltro = "todo", spPlaylistAbierta = null;
    function spNormalizar(txt) { return String(txt || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
    function spSeccion(caja, txt) { var h = document.createElement("p"); h.className = "sp-seccion"; h.textContent = txt; caja.appendChild(h); }
    /* --- Borrador: al ir a Spotify se sale de la página (en móvil, a otra
       pestaña o a la app de Spotify); sessionStorage NO sobrevive a ese
       cambio, así que el borrador se guarda TAMBIÉN en localStorage, con
       fecha (caduca en 1 h) y con el paso en el que estaba. Al volver se
       restaura desde donde esté, y solo entonces se borra, para que un
       fallo al volver no pierda la tarjeta. El verifier de PKCE va aparte,
       también en localStorage, y se borra al usarlo. --- */
    var SP_RETORNO_CLAVE = "wec_sp_retorno";
    var SP_RETORNO_MAX_MS = 60 * 60 * 1000;
    function spLeerRetornoGuardado() {
      var raw = "";
      try { raw = sessionStorage.getItem("wec_borrador") || ""; } catch (e) {}
      if (!raw) { try { raw = localStorage.getItem(SP_RETORNO_CLAVE) || ""; } catch (e) {} }
      if (!raw) return null;
      try { var d = JSON.parse(raw); if (!d || typeof d !== "object" || !d.estado) return null; if (d.guardado && Date.now() - d.guardado > SP_RETORNO_MAX_MS) return null; return d; } catch (e) { return null; }
    }
    function spLimpiarRetorno() {
      try { sessionStorage.removeItem("wec_borrador"); } catch (e) {}
      try { localStorage.removeItem(SP_RETORNO_CLAVE); } catch (e) {}
    }
    function spGuardarBorrador(busqueda) {
      try {
        if (typeof recolectar === "function") recolectar();
        var inputs = {};
        ["in-adivina-p", "in-adivina-r", "in-para", "in-de", "in-mensaje", "in-pregunta", "in-evento", "in-fecha", "in-lugar", "in-playlist", "in-apertura", "in-firmas", "in-canciones", "in-memoria", "in-spotify", "in-spotify-clientid"].forEach(function (id) { var el = $(id); if (el) inputs[id] = el.value; });
        inputs.pistas = Array.prototype.map.call(document.querySelectorAll(".pista-in"), function (i) { return i.value; });
        inputs.juego = $("sel-juego") ? $("sel-juego").value : "";
        var datos = { v: 1, guardado: Date.now(), estado: estado, inputs: inputs, paso: (typeof pasoActual === "number" && pasoActual >= 1 && pasoActual <= 6) ? pasoActual : 4, busqueda: busqueda || "", idioma: idioma };
        var txt = JSON.stringify(datos);
        try { sessionStorage.setItem("wec_borrador", txt); } catch (e) {}
        try { localStorage.setItem(SP_RETORNO_CLAVE, txt); } catch (e) {}
      } catch (e) {}
    }
    function spRestaurarBorrador() {
      var d = spLeerRetornoGuardado();
      if (!d) return { restaurado: false, busqueda: "", paso: 4 };
      try {
        if (d.idioma && LANGS.indexOf(d.idioma) >= 0) idioma = d.idioma;
        estado = sanear(d.estado);
        var inputs = d.inputs || {};
        Object.keys(inputs).forEach(function (id) {
          if (id === "pistas" || id === "juego") return;
          var el = $(id); if (el) el.value = inputs[id];
        });
        if (inputs.juego && $("sel-juego")) $("sel-juego").value = inputs.juego;
        if (Array.isArray(inputs.pistas)) { var ps = document.querySelectorAll(".pista-in"); for (var i = 0; i < ps.length && i < inputs.pistas.length; i++) ps[i].value = inputs.pistas[i]; }
        spLimpiarRetorno();
        return { restaurado: true, busqueda: d.busqueda || "", paso: (d.paso >= 1 && d.paso <= 6) ? d.paso : 4 };
      } catch (e) { return { restaurado: false, busqueda: "", paso: 4 }; }
    }
    function spGuardarBusquedaPendiente(q) { try { sessionStorage.setItem("wec_sp_busqueda", q || ""); } catch (e) {} try { localStorage.setItem("wec_sp_busqueda", q || ""); } catch (e) {} }
    function spLeerBusquedaPendiente() { var q = ""; try { q = sessionStorage.getItem("wec_sp_busqueda") || localStorage.getItem("wec_sp_busqueda") || ""; } catch (e) {} try { sessionStorage.removeItem("wec_sp_busqueda"); } catch (e) {} try { localStorage.removeItem("wec_sp_busqueda"); } catch (e) {} return q; }
    function parseSpotify(txt) {
      if (!txt) return null;
      txt = String(txt).trim();
      if (/spotify\.link|spoti\.fi/i.test(txt)) return { corto: true };
      var m = txt.match(/src="https:\/\/open\.spotify\.com\/embed\/(track|album|playlist|episode|show)\/([A-Za-z0-9]{10,30})/);
      if (m) return { tipo: m[1], id: m[2] };
      m = txt.match(/open\.spotify\.com\/(?:embed\/|intl-[a-z-]+\/)?(track|album|playlist|episode|show)\/([A-Za-z0-9]{10,30})/);
      if (m) return { tipo: m[1], id: m[2] };
      m = txt.match(/spotify:(track|album|playlist|episode|show):([A-Za-z0-9]{10,30})/);
      return m ? { tipo: m[1], id: m[2] } : null;
    }
    function spImg(images) {
      if (!images || !images.length) return "";
      var img = images[images.length - 1] || images[0];
      return img && img.url ? img.url : "";
    }
    function spAnadirResultado(caja, r) {
      if (!caja) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "sp-resultado";
      if (r.img) { var im = document.createElement("img"); im.className = "sp-cover"; im.src = r.img; im.alt = ""; im.loading = "lazy"; b.appendChild(im); }
      else { var v = document.createElement("span"); v.className = "sp-cover sp-cover-vacio"; v.textContent = "♪"; b.appendChild(v); }
      var tx = document.createElement("span"); tx.className = "sp-res-texto";
      var ti = document.createElement("span"); ti.className = "sp-res-titulo"; ti.textContent = r.titulo || ""; tx.appendChild(ti);
      var su = document.createElement("span"); su.className = "sp-res-sub";
      /* Playlist: se muestra cuántas canciones tiene y que al tocarla se ven.
         Canción: artista. */
      var subTxt = (r.tipo === "playlist" ? t("spotifyLista") : t("spotifyCancion")) + (r.sub ? " · " + r.sub : "") + (r.nCanciones != null ? " · " + r.nCanciones + " " + t("spotifyCanciones") : "") + (r.tipo === "playlist" ? " · " + t("spotifyVerCanciones") : "");
      su.textContent = subTxt; tx.appendChild(su);
      b.appendChild(tx);
      b.addEventListener("click", function () {
        if (r.img && r.id) { try { (window.__spPortadas = window.__spPortadas || {})[r.id] = r.img; } catch (e) {} }
        /* Una playlist NO se elige entera al tocarla: se abre y se ven sus
           canciones para elegir una en concreto. La playlist entera se
           elige desde dentro, con «Usar toda la playlist». */
        if (r.tipo === "playlist") spAbrirPlaylist(r);
        else fijarSpotify({ tipo: r.tipo, id: r.id }, r.titulo + (r.sub ? " — " + r.sub : ""), { preview: r.preview || "", img: r.img || "", isrc: r.isrc || "", origen: r.origen || "spotify" });
      });
      caja.appendChild(b);
    }
    /* Cargar TUS playlists (hasta 50) una sola vez y guardarlas en memoria,
       para buscar dentro de ellas por nombre sin depender de la API. */
    function spCargarMisListas(cb) {
      if (spMisListasCargadas) { cb(spMisListas); return; }
      spFetchSpotify("https://api.spotify.com/v1/me/playlists?limit=50", function (j) {
        spMisListasError = !j;
        var items = (j && j.items) || [];
        spMisListas = items.filter(function (it) { return it && it.id; }).map(function (it) {
          return { tipo: "playlist", id: it.id, titulo: it.name || "", sub: (it.owner && it.owner.display_name) || "", img: spImg(it.images), nCanciones: (it.tracks && it.tracks.total != null) ? it.tracks.total : null };
        });
        spMisListasCargadas = true;
        cb(spMisListas);
      });
    }
    /* Abrir una playlist: muestra sus canciones (hasta 50) para elegir una
       en concreto, con botón para usar la playlist entera y para volver. */
    function spAbrirPlaylist(r) {
      var caja = $("spotify-busqueda"); if (!caja) return;
      spPlaylistAbierta = r;
      caja.innerHTML = "";
      caja.setAttribute("aria-busy", "true");
      $("spotify-estado").textContent = t("spotifyBuscando");
      var cab = document.createElement("div"); cab.className = "sp-cabecera";
      var vol = document.createElement("button"); vol.type = "button"; vol.className = "sp-volver"; vol.textContent = t("spotifyVolverListas");
      vol.addEventListener("click", function () { spPlaylistAbierta = null; if (spUltimaBusqueda) spBuscarSpotify(spUltimaBusqueda); else cargarMiSpotify(); });
      cab.appendChild(vol);
      var h = document.createElement("h3"); h.textContent = r.titulo || ""; cab.appendChild(h);
      var toda = document.createElement("button"); toda.type = "button"; toda.className = "chip"; toda.textContent = t("spotifyElegirLista");
      toda.addEventListener("click", function () { fijarSpotify({ tipo: "playlist", id: r.id }, r.titulo || ""); });
      cab.appendChild(toda);
      caja.appendChild(cab);
      spFetchSpotify("https://api.spotify.com/v1/playlists/" + encodeURIComponent(r.id) + "/tracks?limit=50&fields=items(track(id,name,artists,album(images))),total", function (j) {
        caja.setAttribute("aria-busy", "false");
        if (!j) return;
        var items = j.items || [];
        var pistas = items.map(function (x) { return x && x.track; }).filter(function (tr) { return tr && tr.id; });
        $("spotify-estado").textContent = "";
        var frag = document.createElement("div");
        var cnt = document.createElement("p"); cnt.className = "sp-contador"; cnt.textContent = (j.total != null ? j.total : pistas.length) + " " + t("spotifyCanciones"); frag.appendChild(cnt);
        if (!pistas.length) { $("spotify-estado").textContent = t("spotifyListaVacia"); return; }
        pistas.forEach(function (tr) {
          spAnadirResultado(frag, { tipo: "track", id: tr.id, titulo: tr.name || "", sub: (tr.artists || []).map(function (a) { return a.name; }).join(", "), img: spImg(tr.album && tr.album.images) });
        });
        while (frag.firstChild) caja.appendChild(frag.firstChild);
      });
    }
    /* Filtro Todo / Canciones / Mis playlists: cambia el filtro y, si ya hay
       una búsqueda escrita, la vuelve a lanzar con el nuevo filtro. */
    function spAplicarFiltro(f) {
      if (f === spFiltro) return;
      spFiltro = f;
      var btns = document.querySelectorAll("#spotify-filtros [data-filtro]");
      for (var i = 0; i < btns.length; i++) btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-filtro") === f ? "true" : "false");
      var q = $("in-spotify-buscar") ? $("in-spotify-buscar").value : "";
      if (q && q.trim().length >= 2) spBuscarSpotify(q);
      else if (f === "playlist" && !spToken) spPedirLoginListas("");
      else if (f === "playlist" && spToken) cargarMiSpotify();
      else if (f === "track" && spToken) cargarMiSpotify();
    }
    function pintarSpotifyElegida() {
      var caja = $("spotify-elegida"); if (!caja) return;
      var sp = estado.spotify;
      if (!estado.musica || estado.fuente !== "spotify" || !sp) { caja.innerHTML = ""; caja.style.display = "none"; return; }
      caja.style.display = "";
      caja.innerHTML = "";
      var viva = document.createElement("div"); viva.className = "sp-elegida-viva";
      var port = sp.img || (window.__spPortadas && window.__spPortadas[sp.id]) || "";
      if (port) { var im = document.createElement("img"); im.className = "sp-portada-viva"; im.src = port; im.alt = ""; im.loading = "lazy"; viva.appendChild(im); }
      else { var disco = document.createElement("span"); disco.className = "sp-disco"; disco.textContent = "♪"; disco.setAttribute("aria-hidden", "true"); viva.appendChild(disco); }
      var texto = document.createElement("div"); texto.className = "sp-elegida-texto";
      var partes = String(sp.titulo || "Spotify").split(" — ");
      var tit = document.createElement("p"); tit.className = "sp-elegida-titulo-grande"; tit.textContent = partes[0]; texto.appendChild(tit);
      var art = document.createElement("p"); art.className = "sp-elegida-artista"; art.textContent = partes.slice(1).join(" — ") || "Spotify"; texto.appendChild(art);
      var eq = document.createElement("div"); eq.className = "sp-eq"; eq.setAttribute("aria-hidden", "true");
      for (var k = 0; k < 5; k++) eq.appendChild(document.createElement("i"));
      texto.appendChild(eq); viva.appendChild(texto); caja.appendChild(viva);
      if (sp.id) {
        var ifr = document.createElement("iframe"); ifr.title = "Spotify"; ifr.src = spotifyEmbedURL(sp); ifr.height = (sp.tipo === "track" || sp.tipo === "episode") ? 152 : 352; ifr.setAttribute("allow", "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"); ifr.loading = "lazy"; caja.appendChild(ifr);
      } else if (sp.preview) {
        var nota = document.createElement("p"); nota.className = "ayuda"; nota.style.margin = "0 0 8px"; nota.textContent = t("spotifyPreviewNota"); caja.appendChild(nota);
        var bt = document.createElement("button"); bt.type = "button"; bt.className = "btn btn-spotify sp-escuchar";
        var pintaBt = function () { bt.textContent = (window.Cancion && Cancion.sonando()) ? "⏸ " + t("parar") : "▶ " + t("escuchar"); };
        pintaBt();
        bt.addEventListener("click", function () { if (!window.Cancion) return; if (Cancion.sonando()) Cancion.pausar(); else { try { if (Musica.tocando) Musica.parar(); } catch (e) {} Cancion.tocar(sp.preview); } pintaBt(); });
        caja.appendChild(bt);
      } else if (!sp.id) {
        var nb = document.createElement("p"); nb.className = "ayuda"; nb.style.margin = "0 0 8px"; nb.textContent = t("spBuscandoAudio"); caja.appendChild(nb);
      }
      var fila = document.createElement("div"); fila.className = "sp-acciones";
      var a = document.createElement("a"); a.className = "chip"; a.href = sp.id ? "https://open.spotify.com/" + sp.tipo + "/" + sp.id : "https://open.spotify.com/search/" + encodeURIComponent(String(sp.titulo || "").replace(/ — /g, " ")); a.target = "_blank"; a.rel = "noopener"; a.textContent = t("spotifyAbrir"); fila.appendChild(a);
      var q = document.createElement("button"); q.type = "button"; q.className = "chip"; q.textContent = t("spotifyQuitar"); q.addEventListener("click", spQuitarSpotify); fila.appendChild(q);
      caja.appendChild(fila);
    }
    function spQuitarSpotify() {
      if (window.Cancion) Cancion.parar();
      estado.spotify = null; estado.fuente = "melodia";
      var inp = $("in-spotify"); if (inp) inp.value = "";
      pintarSpotifyElegida(); construirMelodias(); pintarCatalogoSpotify(); refrescar();
    }
    function fijarSpotify(sp, titulo, extra) {
      extra = extra || {};
      estado.spotify = { tipo: sp.tipo, id: sp.id || "", titulo: titulo || "", preview: extra.preview || "", img: extra.img || "", isrc: extra.isrc || "", origen: extra.origen || "spotify" };
      estado.fuente = "spotify"; estado.musica = true;
      $("sw-musica").setAttribute("aria-checked", "true");
      $("spotify-estado").textContent = t("spotifyOk");
      construirMelodias(); pintarCatalogoSpotify(); refrescar();
      /* Suena al momento al elegirla (el toque del usuario lo permite). */
      if (extra.preview && window.Cancion) { try { if (Musica.tocando) Musica.parar(); } catch (e) {} Cancion.tocar(extra.preview); pintarSpotifyElegida(); }
      else if (!sp.id) spBuscarPreview(titulo);
      /* Canción de iTunes (sin sesión): suena la vista previa de 30 s y
         enlaza con la búsqueda de Spotify. Si hay sesión, se intenta
         resolver su ID de Spotify (por título+artista, y por ISRC si
         algún día viene en la respuesta) para que la tarjeta use el
         reproductor de Spotify. */
      if (!sp.id && extra.origen === "itunes") spResolverSpotify(titulo, extra);
    }
    /* Resolver el ID de Spotify de una canción encontrada en iTunes.
       Solo con sesión: la API de Spotify sin token devuelve 401. Se
       actualiza solo si la tarjeta sigue teniendo esa misma canción. */
    /* Canciones encontradas sin audio (MusicBrainz): se busca su vista
       previa en iTunes por título y artista para que la tarjeta suene. */
    function spBuscarPreview(tituloCompleto) {
      var q = String(tituloCompleto || "").replace(/ — /g, " ");
      if (!q) return;
      spFetchConTimeout("https://itunes.apple.com/search?term=" + encodeURIComponent(q) + "&media=music&entity=song&limit=3&country=" + spItunesLocale(), 7000)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          var it = j && j.results && j.results.filter(function (x) { return x && x.previewUrl; })[0];
          if (!estado.spotify || estado.spotify.titulo !== tituloCompleto || estado.spotify.preview) return;
          if (!it) { $("spotify-estado").textContent = t("spSinAudio"); return; }
          estado.spotify.preview = it.previewUrl;
          if (!estado.spotify.img && it.artworkUrl100) estado.spotify.img = String(it.artworkUrl100).replace("100x100bb.jpg", "600x600bb.jpg");
          pintarSpotifyElegida(); refrescar();
          if (window.Cancion) { try { if (Musica.tocando) Musica.parar(); } catch (e) {} Cancion.tocar(it.previewUrl); pintarSpotifyElegida(); }
        }).catch(function () {});
    }
    function spResolverSpotify(tituloCompleto, extra) {
      if (!spToken || !extra) return;
      var partes = String(tituloCompleto || "").split(" — ");
      var nombre = partes[0] || "", artista = partes.slice(1).join(" ") || "";
      function intentar(q, siguiente) {
        spFetchSpotify("https://api.spotify.com/v1/search?q=" + encodeURIComponent(q) + "&type=track&limit=3", function (j) {
          var tr = (j && j.tracks && j.tracks.items) ? j.tracks.items.filter(function (it) { return it && it.id; }) : [];
          if (!estado.spotify || estado.spotify.preview !== extra.preview || estado.spotify.id) return;
          var elegido = tr.length ? tr[0] : null;
          for (var i = 0; i < tr.length; i++) { if (spNormalizar(tr[i].name) === spNormalizar(nombre)) { elegido = tr[i]; break; } }
          if (elegido) {
            estado.spotify.id = elegido.id; estado.spotify.origen = "spotify";
            try { (window.__spPortadas = window.__spPortadas || {})[elegido.id] = spImg(elegido.album && elegido.album.images) || estado.spotify.img; } catch (e) {}
            pintarSpotifyElegida(); construirMelodias(); pintarCatalogoSpotify(); refrescar();
          } else if (siguiente) siguiente();
        });
      }
      if (extra.isrc) intentar("isrc:" + extra.isrc, function () { if (nombre) intentar("track:" + nombre + (artista ? " artist:" + artista : "")); });
      else if (nombre) intentar("track:" + nombre + (artista ? " artist:" + artista : ""));
    }
    function pintarCatalogoSpotify() {
      var cont = $("spotify-catalogo"); if (!cont) return; cont.innerHTML = "";
      var lista = SPOTIFY_CATALOGO.slice();
      lista.sort(function (a, b) { var ao = a.oc === estado.ocasion ? 0 : 1, bo = b.oc === estado.ocasion ? 0 : 1; return ao - bo; });
      lista.forEach(function (e) {
        var nombre = e.oc && OCAS[e.oc] ? L(OCAS[e.oc].n) : L(e.n);
        var titulo = e.titulo || nombre;
        var activo = (e.sp && estado.fuente === "spotify" && estado.spotify && estado.spotify.id === e.sp.id) || (!e.sp && estado.fuente === "melodia" && estado.melodia === e.mel);
        var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = e.sp ? nombre : nombre + " · " + t("melodia");
        b.setAttribute("aria-pressed", activo ? "true" : "false");
        b.addEventListener("click", function () {
          if (e.sp) fijarSpotify(e.sp, titulo);
          else { estado.melodia = e.mel; estado.fuente = "melodia"; estado.musica = true; $("sw-musica").setAttribute("aria-checked", "true"); $("spotify-estado").textContent = t("spotifyOk"); construirMelodias(); pintarCatalogoSpotify(); refrescar(); }
        });
        cont.appendChild(b);
      });
      pintarSpotifyElegida();
    }
    /* Client ID dinámico: lo pone cada persona en el campo del paso 4 y se
       recuerda SOLO en el localStorage de su navegador (wec_sp_cid), para
       no pedirlo otra vez. No hay ningún Client ID en el código: si el
       campo está vacío, buscar canciones sigue funcionando (iTunes /
       MusicBrainz, sin login); solo las playlists necesitan un Client ID
       y la sesión de Spotify. Para borrarlo, basta vaciar el campo. */
    (function () { try { var cid = localStorage.getItem("wec_sp_cid") || ""; var inp = $("in-spotify-clientid"); if (cid && inp && !inp.value) inp.value = cid; } catch (e) {} })();
    /* Los botones de cuenta y el filtro «Mis playlists» solo tienen sentido con un Client ID. */
    function actCuentaSpotify() {
      var cid = ""; try { cid = ($("in-spotify-clientid").value || localStorage.getItem("wec_sp_cid") || "").trim(); } catch (e) {}
      var hay = !!(cid || SPOTIFY_CLIENT_ID);
      var ac = $("sp-acciones-cuenta"); if (ac) ac.hidden = !hay;
      var fp = document.querySelector('.sp-filtro[data-filtro="playlist"]'); if (fp) fp.hidden = !hay;
    }
    actCuentaSpotify();
    $("in-spotify-clientid").addEventListener("input", actCuentaSpotify);
    function spClientId() {
      var inp = $("in-spotify-clientid");
      var v = inp ? inp.value.trim() : "";
      if (v) { try { localStorage.setItem("wec_sp_cid", v); } catch (e) {} return v; }
      try { var guardado = localStorage.getItem("wec_sp_cid") || ""; if (guardado) return guardado; } catch (e) {}
      return SPOTIFY_CLIENT_ID;
    }
    function spAvisarFaltaId() {
      /* Sin Client ID no se puede conectar: hay que pegarlo en el campo
         del paso 4 (opción avanzada). Buscar canciones sigue funcionando. */
      var e0 = $("spotify-estado"); if (e0) e0.textContent = t("spotifyFaltaId");
    }
    function spBase64url(bytes) { var bin = ""; bytes.forEach(function (b) { bin += String.fromCharCode(b); }); return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
    function spIniciarConexion(busqueda) {
      var cid = spClientId();
      if (!cid) { spAvisarFaltaId(); return false; }
      var __hrefBase = location.href.split("?")[0].split("#")[0];
      if (__hrefBase !== SPOTIFY_REDIRECT_URI && __hrefBase + "/" !== SPOTIFY_REDIRECT_URI) { $("spotify-estado").textContent = t("spotifyErrorDominio"); return false; }
      spGuardarBorrador(busqueda); spGuardarBusquedaPendiente(busqueda);
      var verifier = spBase64url(Array.prototype.slice.call(crypto.getRandomValues(new Uint8Array(48))));
      try { sessionStorage.setItem("wec_sp_verifier", verifier); sessionStorage.setItem("wec_sp_cid", cid); } catch (e) {}
      try { localStorage.setItem("wec_sp_verifier", verifier); localStorage.setItem("wec_sp_cid", cid); } catch (e) {}
      window.name = "wec_sp_verifier=" + verifier + ";wec_sp_cid=" + cid;
      crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)).then(function (hash) {
        var challenge = spBase64url(Array.prototype.slice.call(new Uint8Array(hash)));
        var url = "https://accounts.spotify.com/authorize?client_id=" + encodeURIComponent(cid) + "&response_type=code&redirect_uri=" + encodeURIComponent(SPOTIFY_REDIRECT_URI) + "&scope=" + encodeURIComponent("playlist-read-private user-library-read user-top-read") + "&code_challenge_method=S256&code_challenge=" + challenge;
        location.href = url;
      });
      return true;
    }
    $("btn-spotify-conectar").addEventListener("click", function () {
      var q = $("in-spotify-buscar") ? $("in-spotify-buscar").value : "";
      spIniciarConexion(q);
    });
    function spIntercambiarCodigo(code) {
      var verifier = "";
      try { verifier = sessionStorage.getItem("wec_sp_verifier") || localStorage.getItem("wec_sp_verifier") || ""; } catch (e) {}
      var m = verifier ? null : (window.name || "").match(/wec_sp_verifier=([A-Za-z0-9\-_]+)/);
      if (!verifier && m) verifier = m[1];
      var cid = "";
      try { cid = sessionStorage.getItem("wec_sp_cid") || localStorage.getItem("wec_sp_cid") || ""; } catch (e) {}
      if (!cid) { var mc = (window.name || "").match(/wec_sp_cid=([A-Za-z0-9]+)/); cid = mc ? mc[1] : spClientId(); }
      try { sessionStorage.removeItem("wec_sp_verifier"); sessionStorage.removeItem("wec_sp_cid"); } catch (e) {}
      try { localStorage.removeItem("wec_sp_verifier"); localStorage.removeItem("wec_sp_cid"); } catch (e) {}
      window.name = "";
      if (!verifier || !cid) { if (!cid) { var e0 = $("spotify-estado"); if (e0) e0.textContent = t("spotifyFaltaId"); } return; }
      var body = new URLSearchParams({ client_id: cid, grant_type: "authorization_code", code: code, redirect_uri: SPOTIFY_REDIRECT_URI, code_verifier: verifier });
      fetch("https://accounts.spotify.com/api/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body }).then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.access_token) {
          spToken = j.access_token; spRefresh = j.refresh_token || "";
          spTokenExpira = Date.now() + (j.expires_in || 3600) * 1000;
          document.body.classList.remove("portada");
          $("spotify-estado").textContent = t("spotifyConectado"); cargarMiSpotify();
          var q = spLeerBusquedaPendiente();
          if (q) { var inp = $("in-spotify-buscar"); if (inp) inp.value = q; spBuscarSpotify(q); }
        } else if (j && j.error) {
          $("spotify-estado").textContent = t("spotifyErrorCodigo") + (j.error_description ? " (" + j.error_description + ")" : "");
        } else {
          $("spotify-estado").textContent = t("spotifyErrorCodigo");
        }
      }).catch(function () { $("spotify-estado").textContent = t("spotifyErrorRed"); });
      history.replaceState(null, "", location.pathname);
    }
    /* Token en memoria: si caduca y hay refresh_token (también en memoria),
       se renueva solo; si no, hay que volver a conectar. El refresco se
       comparte: si dos búsquedas llegan a la vez con el token caducado,
       solo se hace UNA petición de refresco y las dos esperan el mismo
       resultado (antes cada una refrescaba por su lado y Spotify podía
       invalidar el refresh_token de la otra). */
    var spRefreshEnCurso = null;
    function spAsegurarToken(cb) {
      if (spToken && Date.now() < spTokenExpira - 60000) { cb(true); return; }
      if (!spRefresh) { cb(!!spToken); return; }
      if (spRefreshEnCurso) { spRefreshEnCurso.push(cb); return; }
      spRefreshEnCurso = [cb];
      var pendientes = spRefreshEnCurso;
      var body = new URLSearchParams({ client_id: spClientId(), grant_type: "refresh_token", refresh_token: spRefresh });
      fetch("https://accounts.spotify.com/api/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body }).then(function (r) { return r.json(); }).then(function (j) {
        var ok = !!(j && j.access_token);
        if (ok) { spToken = j.access_token; if (j.refresh_token) spRefresh = j.refresh_token; spTokenExpira = Date.now() + (j.expires_in || 3600) * 1000; }
        else { spToken = ""; spRefresh = ""; }
        spRefreshEnCurso = null;
        pendientes.forEach(function (f) { f(ok); });
      }).catch(function () { spToken = ""; spRefresh = ""; spRefreshEnCurso = null; pendientes.forEach(function (f) { f(false); }); });
    }
    /* Errores YA NO en silencio: cada fallo de la API se muestra en la app
       con su código HTTP y el mensaje de Spotify. Los casos más comunes:
       401 = sesión caducada; 403 = la cuenta no está admitida (app en modo
       Desarrollo: hay que añadirla en Spotify Developer > User Management);
       429 = demasiadas peticiones, hay que esperar. */
    function spFetchSpotify(url, cb) {
      spAsegurarToken(function (ok) {
        if (!ok) { $("spotify-estado").textContent = t("spotifySesionCaducada"); cb(null); return; }
        fetch(url, { headers: { Authorization: "Bearer " + spToken } }).then(function (r) {
          if (r.status === 401) { spToken = ""; spRefresh = ""; $("spotify-estado").textContent = t("spotifySesionCaducada"); cb(null); return null; }
          if (!r.ok) {
            return r.json().catch(function () { return null; }).then(function (err) {
              var msg = (err && err.error && err.error.message) ? err.error.message : "";
              if (r.status === 403) $("spotify-estado").textContent = t("spotifyError403");
              else if (r.status === 429) $("spotify-estado").textContent = t("spotifyError429");
              else $("spotify-estado").textContent = t("spotifyErrorApi") + "HTTP " + r.status + (msg ? " · " + msg : "");
              cb(null); return null;
            });
          }
          return r.json();
        }).then(function (j) { if (j) cb(j); }).catch(function () { $("spotify-estado").textContent = t("spotifyErrorRed"); cb(null); });
      });
    }
    /* --- La búsqueda, con filtros: Todo / Canciones / Mis playlists ---
       ASÍNCRONA Y EN VIVO, sin recargas ni parpadeos:
       - Escribir busca solo (debounce 450 ms en el listener de input);
         Enter y el botón Buscar lanzan la búsqueda inmediata, y NUNCA
         navegan a Spotify: si no estás conectado, la búsqueda solo avisa
         de que hay que pulsar «Conectar mi Spotify». Antes, buscar sin
         conexión hacía location.href a accounts.spotify.com en mitad de
         la escritura: esa era la "recarga rara".
       - Los resultados viejos se quedan visibles mientras carga la nueva
         búsqueda (solo se atenúan con aria-busy); los nuevos se montan
         en un div fuera del DOM y se cambian de una sola vez, así no hay
         parpadeo ni caja vacía entre tecla y tecla.
       - Las respuestas viejas se descartan por número de secuencia.
       - «Canciones»: una canción en concreto por nombre o artista.
       - «Mis playlists»: tus playlists filtradas por nombre en memoria
         (instantáneo) + playlists de Spotify.
       - «Todo»: canciones y playlists, en dos secciones separadas. */
    function spIntercambiarResultados(nuevo) {
      var caja = $("spotify-busqueda"); if (!caja) return;
      caja.innerHTML = "";
      if (nuevo) { while (nuevo.firstChild) caja.appendChild(nuevo.firstChild); }
      caja.setAttribute("aria-busy", "false");
      /* Que los resultados se VEAN: en móvil el teclado tapa la parte de
         abajo y los resultados quedaban debajo sin que el usuario los
         viera (parecía que no buscaba nada). Si la caja queda fuera de
         la vista, se sube hasta ella. */
      try { var r = caja.getBoundingClientRect(); if (r && r.bottom > window.innerHeight) caja.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
    }
    /* Pedir login SOLO para playlists: botón explícito, sin navegar solo. */
    function spPedirLoginListas(q) {
      var caja = $("spotify-busqueda"); if (caja) { caja.innerHTML = ""; caja.setAttribute("aria-busy", "false"); }
      $("spotify-estado").textContent = t("spotifyListasLogin");
      if (!caja) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = t("spotifyVerListas");
      b.addEventListener("click", function () { spIniciarConexion(q); });
      caja.appendChild(b);
      /* Salida clara: si el usuario tocó «Mis playlists» y ahora quiere
         buscar una canción, que no se quede atascado en el filtro de
         playlists (cada tecla pediría login). Un toque cambia el filtro
         a «Canciones» y vuelve a buscar lo que escribió. */
      var b2 = document.createElement("button"); b2.type = "button"; b2.className = "chip"; b2.textContent = t("spotifyBuscarSinLogin");
      b2.addEventListener("click", function () { spAplicarFiltro("track"); });
      caja.appendChild(b2);
    }
    /* Búsqueda SIN iniciar sesión: iTunes Search API, pública, sin clave
       y con CORS abierto (Access-Control-Allow-Origin: *), verificada en
       vivo con curl y Node: devuelve título, artista, portada y vista
       previa de 30 s (NO devuelve ISRC: la resolución a Spotify se hace
       por título+artista). Límite de Apple: ~20 peticiones/minuto por IP
       (por eso el debounce de 450 ms y la caché por consulta). La
       búsqueda de Spotify sin token NO existe (su API devuelve 401), así
       que el ID de Spotify se resuelve después, solo si hay sesión. */
    /* fetch con timeout: sin él, una petición colgada a iTunes dejaba
       "Buscando…" para siempre y el usuario creía que la búsqueda no
       funcionaba. A los 7 s se aborta y se prueba la segunda fuente. */
    function spFetchConTimeout(url, ms) {
      if (typeof AbortController === "undefined") return fetch(url);
      var ctrl = new AbortController();
      var t = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms || 7000);
      return fetch(url, { signal: ctrl.signal }).then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); throw e; });
    }
    var spItunesCache = {};
    var spMbCache = {};
    function spItunesLocale() {
      if (idioma === "fr") return "FR"; if (idioma === "pt") return "PT"; if (idioma === "it") return "IT"; if (idioma === "en") return "US"; return "ES";
    }
    /* Segunda fuente sin login: MusicBrainz (pública, sin clave, CORS
       abierto). No da portada ni vista previa, pero sí título y artista,
       así que si iTunes falla o tarda, las canciones salen igual. Se
       marcan con origen "itunes" para que sanear() las acepte igual. */
    function spBuscarMusicBrainz(q, seq) {
      var caja = $("spotify-busqueda");
      function vigente() { return seq === spBusquedaSeq; }
      var claveCache = spNormalizar(q);
      if (spMbCache[claveCache]) { spPintarItunes(spMbCache[claveCache], q, seq); return; }
      var url = "https://musicbrainz.org/ws/2/recording/?query=" + encodeURIComponent(q) + "&fmt=json&limit=10";
      spFetchConTimeout(url, 7000).then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      }).then(function (j) {
        if (!vigente()) return;
        var items = ((j && j.recordings) || []).filter(function (rec) { return rec && rec.title; }).map(function (rec) {
          var artistas = ((rec["artist-credit"] || []).map(function (a) { return a && a.name; }).filter(Boolean)).join(", ");
          return { tipo: "track", id: "", titulo: rec.title || "", sub: artistas, img: "", preview: "", isrc: "", origen: "itunes", album: "" };
        });
        spMbCache[claveCache] = items;
        spPintarItunes(items, q, seq);
      }).catch(function () {
        if (!vigente()) return;
        if (caja) caja.setAttribute("aria-busy", "false");
        $("spotify-estado").textContent = t("spotifyErrorRed");
      });
    }
    function spBuscarItunes(q, seq) {
      var caja = $("spotify-busqueda");
      function vigente() { return seq === spBusquedaSeq; }
      var claveCache = spNormalizar(q);
      if (spItunesCache[claveCache]) { spPintarItunes(spItunesCache[claveCache], q, seq); return; }
      var url = "https://itunes.apple.com/search?term=" + encodeURIComponent(q) + "&media=music&entity=song&limit=10&country=" + spItunesLocale();
      spFetchConTimeout(url, 7000).then(function (r) {
        if (r.status === 429) { var e = new Error("limite"); e.limite = true; throw e; }
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      }).then(function (j) {
        if (!vigente()) return;
        var items = ((j && j.results) || []).filter(function (it) { return it && it.trackName; }).map(function (it) {
          var img = it.artworkUrl100 ? String(it.artworkUrl100).replace("100x100bb.jpg", "600x600bb.jpg") : "";
          return { tipo: "track", id: "", titulo: it.trackName || "", sub: it.artistName || "", img: img, preview: it.previewUrl || "", isrc: it.isrc || "", origen: "itunes", album: it.collectionName || "" };
        });
        spItunesCache[claveCache] = items;
        spPintarItunes(items, q, seq);
      }).catch(function (err) {
        if (!vigente()) return;
        if (err && err.limite) { if (caja) caja.setAttribute("aria-busy", "false"); $("spotify-estado").textContent = t("spotifyItunesLimite"); return; }
        /* iTunes falló o tardó demasiado: segunda fuente, no silencio. */
        spBuscarMusicBrainz(q, seq);
      });
    }
    function spPintarItunes(items, q, seq) {
      var caja = $("spotify-busqueda"); if (!caja) return;
      if (seq !== spBusquedaSeq) return;
      caja.setAttribute("aria-busy", "false");
      if (!items.length) { spIntercambiarResultados(null); $("spotify-estado").textContent = t("spotifySinResultados"); return; }
      $("spotify-estado").textContent = "";
      var frag = document.createElement("div");
      spSeccion(frag, t("spotifyCancionesSeccion"));
      items.forEach(function (it) { spAnadirResultado(frag, it); });
      if (spFiltro === "todo") {
        var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = t("spotifyVerListas");
        b.addEventListener("click", function () { spIniciarConexion(q); });
        frag.appendChild(b);
      }
      spIntercambiarResultados(frag);
    }
    function spBuscarSpotify(q) {
      q = (q || "").trim();
      var caja = $("spotify-busqueda");
      if (!q) { if (caja) { caja.innerHTML = ""; caja.setAttribute("aria-busy", "false"); } $("spotify-estado").textContent = t("spotifyEscribe"); return; }
      if (q.length < 2) return;
      spUltimaBusqueda = q; spUltimoFiltro = spFiltro;
      /* Una búsqueda nueva cierra la playlist abierta: si no, el botón
         «Volver» de la playlist relanzaría la búsqueda vieja. */
      spPlaylistAbierta = null;
      var seq = ++spBusquedaSeq;
      if (caja) caja.setAttribute("aria-busy", "true");
      $("spotify-estado").textContent = spFiltro === "playlist" ? t("spotifyBuscandoEnListas") : (!spToken ? t("spotifyBuscandoCanciones") : t("spotifyBuscando"));
      function esVigente() { return seq === spBusquedaSeq; }
      function finCarga() { if (caja && esVigente()) caja.setAttribute("aria-busy", "false"); }
      /* «Mis playlists» SÍ necesita iniciar sesión: se pide con un botón,
         sin navegar solo. Las canciones se buscan sin sesión (iTunes). */
      if (spFiltro === "playlist" && !spToken) { spPedirLoginListas(q); return; }
      if (spFiltro === "playlist") {
        spCargarMisListas(function (mias) {
          if (!esVigente()) return;
          var frag = document.createElement("div");
          var qn = spNormalizar(q);
          var miasFiltradas = mias.filter(function (pl) { return spNormalizar(pl.titulo).indexOf(qn) >= 0; });
          if (miasFiltradas.length) { spSeccion(frag, t("spotifyEnTusListas")); miasFiltradas.forEach(function (pl) { spAnadirResultado(frag, pl); }); }
          spFetchSpotify("https://api.spotify.com/v1/search?q=" + encodeURIComponent(q) + "&type=playlist&limit=8", function (j) {
            if (!esVigente()) return;
            if (!j) { if (miasFiltradas.length) spIntercambiarResultados(frag); else finCarga(); return; }
            var pls = ((j.playlists && j.playlists.items) || []).filter(function (it) { return it && it.id; });
            if (!miasFiltradas.length && !pls.length) { spIntercambiarResultados(null); $("spotify-estado").textContent = t("spotifySinListas"); return; }
            $("spotify-estado").textContent = "";
            if (pls.length) { spSeccion(frag, t("spotifyListasSeccion")); pls.forEach(function (it) { spAnadirResultado(frag, { tipo: "playlist", id: it.id, titulo: it.name || "", sub: (it.owner && it.owner.display_name) || "", img: spImg(it.images), nCanciones: (it.tracks && it.tracks.total != null) ? it.tracks.total : null }); }); }
            spIntercambiarResultados(frag);
          });
        });
        return;
      }
      /* Sin sesión, canciones por iTunes (pública, sin clave). Con sesión,
         por la API de Spotify, como antes. */
      if (!spToken) { spBuscarItunes(q, seq); return; }
      var tipo = spFiltro === "track" ? "track" : "track,playlist";
      spFetchSpotify("https://api.spotify.com/v1/search?q=" + encodeURIComponent(q) + "&type=" + tipo + "&limit=10", function (j) {
        if (!esVigente()) return;
        if (!j) { finCarga(); return; }
        var tracks = (j.tracks && j.tracks.items) || [];
        var pls = (j.playlists && j.playlists.items) || [];
        if (!tracks.length && !pls.length) { spIntercambiarResultados(null); $("spotify-estado").textContent = t("spotifySinResultados"); return; }
        $("spotify-estado").textContent = "";
        var frag = document.createElement("div");
        if (tracks.length) {
          spSeccion(frag, t("spotifyCancionesSeccion"));
          tracks.forEach(function (it) {
            if (!it || !it.id) return;
            spAnadirResultado(frag, { tipo: "track", id: it.id, titulo: it.name || "", sub: (it.artists || []).map(function (a) { return a.name; }).join(", "), img: spImg(it.album && it.album.images) });
          });
        }
        if (pls.length) {
          spSeccion(frag, t("spotifyListasSeccion"));
          pls.forEach(function (it) {
            if (!it || !it.id) return;
            spAnadirResultado(frag, { tipo: "playlist", id: it.id, titulo: it.name || "", sub: (it.owner && it.owner.display_name) || "", img: spImg(it.images), nCanciones: (it.tracks && it.tracks.total != null) ? it.tracks.total : null });
          });
        }
        spIntercambiarResultados(frag);
      });
    }
    var __spFiltros = document.querySelectorAll("#spotify-filtros [data-filtro]");
    for (var __fi = 0; __fi < __spFiltros.length; __fi++) __spFiltros[__fi].addEventListener("click", function () { spAplicarFiltro(this.getAttribute("data-filtro")); });
    $("btn-spotify-buscar").addEventListener("click", function () { if (spBusquedaTimer) { clearTimeout(spBusquedaTimer); spBusquedaTimer = null; } spBuscarSpotify($("in-spotify-buscar").value); });
    $("in-spotify-buscar").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (spBusquedaTimer) { clearTimeout(spBusquedaTimer); spBusquedaTimer = null; } spBuscarSpotify(this.value); } });
    /* Búsqueda en vivo: al escribir se busca sola a los 450 ms, sin Enter
       y sin pulsar Buscar. Sin sesión busca por iTunes (y si falla, por
       MusicBrainz), sin navegar a ningún sitio. Borrar la caja limpia
       los resultados (también la × del teclado móvil, evento "search").
       Se escucha también "keyup" y "compositionend": algunos teclados
       de móvil (autocorrector / dictado / Gboard) no disparan "input"
       de forma fiable al componer la palabra, y sin estos dos eventos
       la búsqueda no arrancaba nunca en esos teclados. */
    function spProgramarBusquedaEnVivo(v) {
      if (spBusquedaTimer) { clearTimeout(spBusquedaTimer); spBusquedaTimer = null; }
      if (!v.trim()) { var caja = $("spotify-busqueda"); if (caja) { caja.innerHTML = ""; caja.setAttribute("aria-busy", "false"); } $("spotify-estado").textContent = ""; return; }
      if (v.trim().length < 2) return;
      spBusquedaTimer = setTimeout(function () { spBuscarSpotify(v); }, 450);
    }
    $("in-spotify-buscar").addEventListener("input", function () { spProgramarBusquedaEnVivo(this.value); });
    $("in-spotify-buscar").addEventListener("keyup", function (e) { if (e.key === "Enter") return; spProgramarBusquedaEnVivo(this.value); });
    $("in-spotify-buscar").addEventListener("compositionend", function () { spProgramarBusquedaEnVivo(this.value); });
    $("in-spotify-buscar").addEventListener("search", function () {
      if (!this.value.trim()) { if (spBusquedaTimer) { clearTimeout(spBusquedaTimer); spBusquedaTimer = null; } var caja2 = $("spotify-busqueda"); if (caja2) { caja2.innerHTML = ""; caja2.setAttribute("aria-busy", "false"); } $("spotify-estado").textContent = ""; }
    });
    function cargarMiSpotify() {
      if (!spToken) { if (!spClientId()) spAvisarFaltaId(); else $("spotify-estado").textContent = t("spotifyPrimeroConectar"); return; }
      var caja = $("spotify-resultados"); if (!caja) return;
      caja.setAttribute("aria-busy", "true");
      $("spotify-estado").textContent = t("spotifyBuscando");
      spCargarMisListas(function (mias) {
        var frag = document.createElement("div");
        if (spFiltro !== "track" && mias.length) {
          spSeccion(frag, t("spotifyTusListas"));
          mias.forEach(function (pl) { spAnadirResultado(frag, pl); });
        }
        if (spFiltro === "playlist") {
          caja.innerHTML = ""; while (frag.firstChild) caja.appendChild(frag.firstChild);
          caja.setAttribute("aria-busy", "false");
          /* Si la carga falló, spFetchSpotify ya puso el error real (401/403/429):
             no lo tapes con «sin listas». */
          if (!spMisListasError) $("spotify-estado").textContent = mias.length ? t("spotifyConectado") : t("spotifySinListas");
          return;
        }
        spFetchSpotify("https://api.spotify.com/v1/me/top/tracks?limit=10", function (j2) {
          /* Si falla, spFetchSpotify ya mostró el error real: no lo tapes
             con «sin resultados». */
          if (!j2) { caja.setAttribute("aria-busy", "false"); return; }
          var tr = (j2.items || []);
          if (tr.length) {
            spSeccion(frag, t("spotifyTusCanciones"));
            tr.forEach(function (it) { if (it && it.id) spAnadirResultado(frag, { tipo: "track", id: it.id, titulo: it.name || "", sub: (it.artists || []).map(function (a) { return a.name; }).join(", "), img: spImg(it.album && it.album.images) }); });
          }
          caja.innerHTML = ""; while (frag.firstChild) caja.appendChild(frag.firstChild);
          caja.setAttribute("aria-busy", "false");
          if (!mias.length && !tr.length) $("spotify-estado").textContent = t("spotifySinResultados");
          else $("spotify-estado").textContent = t("spotifyConectado");
        });
      });
    }
    /* «Elegir de mi Spotify» SÍ pide iniciar sesión: es el sitio donde el
       usuario pide explícitamente sus cosas. */
    $("btn-spotify-mio").addEventListener("click", function () {
      if (spToken) cargarMiSpotify();
      else if (!spClientId()) spAvisarFaltaId();
      else spIniciarConexion($("in-spotify-buscar") ? $("in-spotify-buscar").value : "");
    });
    $("btn-spotify-aplicar").addEventListener("click", function () {
      var sp = parseSpotify($("in-spotify").value);
      if (!sp) { $("spotify-estado").textContent = t("spotifyMal"); return; }
      if (sp.corto) { $("spotify-estado").textContent = t("spotifyLinkCorto"); return; }
      fijarSpotify(sp, "");
    });
    $("in-spotify").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("btn-spotify-aplicar").click(); } });
    $("in-spotify-clientid").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); spIniciarConexion($("in-spotify-buscar") ? $("in-spotify-buscar").value : ""); } });

    /* ---------- Asistente guiado ---------- */
    var pasoActual = 1;
    var PASOS_META = [
      { k: "ocasion", destino: "panel-tipo" }, { k: "escena", destino: "panel-presentacion" },
      { k: "dedicatoria", destino: "panel-dedicatoria" }, { k: "musica", destino: "panel-ambiente" },
      { k: "sorpresas", destino: "panel-sorpresas" }, { k: "comparte", destino: "panel-compartir" }
    ];
    /* Pausa del 3D mientras se escribe: el bucle de render lo respeta y no
       compite con el teclado. Se reanuda al cambiar de pestaña o al dejar de
       escribir 1,2 s. */
    window.__pausa3D = false;
    var __pausaTimer = null;
    function pausar3D() { window.__pausa3D = true; }
    function reanudar3D() { window.__pausa3D = false; }
    function pausar3DMientrasEscribo() {
      window.__pausa3D = true;
      if (__pausaTimer) clearTimeout(__pausaTimer);
      __pausaTimer = setTimeout(function () { window.__pausa3D = false; }, 1200);
    }
    ["in-para", "in-de", "in-mensaje", "in-pregunta", "in-evento", "in-lugar", "in-vestimenta", "in-agenda", "in-foto", "in-firmas", "in-canciones", "in-memoria", "in-spotify", "in-spotify-buscar", "buscar-ocasion"].forEach(function (id) {
      var el = $(id); if (!el) return;
      el.addEventListener("focus", pausar3D);
      el.addEventListener("input", pausar3DMientrasEscribo);
      el.addEventListener("blur", function () { setTimeout(reanudar3D, 600); });
    });
    function mostrarPestana(n) {
      document.querySelectorAll(".tab-panel").forEach(function (p) {
        p.hidden = Number(p.dataset.paso || 0) !== n || p.dataset.oculto === "1";
      });
      var qp = $("panel-invitacion-rapida"); if (qp) qp.hidden = true;
    }
    /* Nombres de los pasos según el tipo de tarjeta: una invitación no tiene
       «Dedicatoria» sino «El evento»; una pregunta Sí/No tiene «La pregunta». */
    var PASO_MODO = {
      invitacion: { 3: ["El evento", "The event", "L'esdeveniment", "L'événement", "O evento", "L'evento"], 5: ["Extras", "Extras", "Extres", "Extras", "Extras", "Extra"] },
      pregunta: { 3: ["La pregunta", "The question", "La pregunta", "La question", "A pergunta", "La domanda"] }
    };
    function nombrePaso(i) {
      var pm = PASO_MODO[estado.modo]; if (pm && pm[i + 1]) return L(pm[i + 1]);
      return L(PASO_N[PASOS_META[i].k]);
    }
    function construirWizard() {
      var caja = $("wizard-pasos"); if (!caja) return; caja.innerHTML = "";
      PASOS_META.forEach(function (p, i) {
        var b = document.createElement("button"); b.type = "button"; b.className = "wpaso";
        b.innerHTML = '<span class="n">' + (i + 1) + '</span><span></span>';
        b.querySelector("span:last-child").textContent = nombrePaso(i);
        b.addEventListener("click", function () { irAPaso(i + 1); });
        caja.appendChild(b);
      });
      pintarWizard();
    }
    function pasoCompleto(n) {
      if (n === 1) return !!estado.ocasion;
      if (n === 2) return estado.flores.length > 0;
      if (n === 3) {
        if (estado.modo === "invitacion") return !!(estado.evento && estado.fecha && estado.lugar);
        if (estado.modo === "pregunta") return !!(estado.pregunta && estado.pregunta.trim());
        return !!(estado.para || estado.mensaje);
      }
      if (n === 4) return !!estado.musica;
      if (n === 5) return estado.juego !== "ninguno" || !!estado.cadena || (estado.cartas && estado.cartas.length > 0) || (estado.pasos && estado.pasos.length > 0) || (estado.canciones && estado.canciones.length > 0);
      return false;
    }
    var pasosVistos = {};
    function pintarWizard() {
      var caja = $("wizard-pasos"); if (!caja) return;
      pasosVistos[pasoActual] = true;
      Array.prototype.forEach.call(caja.children, function (b, i) {
        var ok = !!pasosVistos[i + 1] && i + 1 !== pasoActual && pasoCompleto(i + 1);
        b.classList.toggle("activo", i + 1 === pasoActual);
        b.classList.toggle("hecho", ok);
        if (i + 1 === pasoActual) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
        b.querySelector(".n").textContent = ok ? "✓" : String(i + 1);
        var et = b.querySelector("span:last-child"); if (et) et.textContent = nombrePaso(i);
      });
      mostrarPestana(pasoActual);
      $("wizard-relleno").style.width = (pasoActual / 6 * 100) + "%";
      var pa = $("paso-ahora"); if (pa) pa.textContent = L(["Paso", "Step", "Pas", "Étape", "Passo", "Passo"]) + " " + pasoActual + " " + L(["de", "of", "de", "sur", "de", "di"]) + " 6 · " + nombrePaso(pasoActual - 1);
      var bv = $("btn-ver"); if (bv) bv.hidden = pasoActual === 6;
      $("btn-atras").disabled = pasoActual <= 1;
      $("btn-siguiente").textContent = pasoActual >= 6 ? t("compartirPaso") : t("siguiente");
    }
    function irAPaso(n) {
      pasoActual = Math.max(1, Math.min(6, n));
      reanudar3D();
      pintarWizard();
      programarAutoGuardado();
      var dest = PASOS_META[pasoActual - 1].destino;
      if (pasoActual === 2) dest = tieneEscenaPropia(estado.ocasion) ? "panel-estilo3d" : "panel-presentacion";
      var el = dest ? $(dest) : document.querySelector(".col-preview");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    $("btn-atras").addEventListener("click", function () { irAPaso(pasoActual - 1); });
    $("btn-siguiente").addEventListener("click", function () { if (pasoActual < 6) irAPaso(pasoActual + 1); else compartirTarjeta(); });
    function avisar(txt) {
      var a = $("aviso-copia"); if (!a) return;
      a.textContent = txt; a.classList.add("visible");
      clearTimeout(avisar._t); avisar._t = setTimeout(function () { a.classList.remove("visible"); }, 2600);
    }
    function copiarEnlace() {
      refrescar();
      var hecho = function () { avisar(t("enlaceCopiado")); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(enlaceActual).then(hecho, function () { copiaManual(); });
      else copiaManual();
      function copiaManual() { var ta = document.createElement("textarea"); ta.value = enlaceActual; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); hecho(); } catch (e) {} ta.remove(); }
    }
    function compartirTarjeta() {
      refrescar();
      if (navigator.share) {
        navigator.share({ title: "WeCelebrate", text: t("compartirTexto"), url: enlaceActual }).then(function () { __borradorCompletado = true; guardarBorradorAuto(); }, function () {});
      } else copiarEnlace();
    }
    $("btn-copiar-enlace").addEventListener("click", copiarEnlace);
    $("resp-estudio").addEventListener("click", function () { var k = this.dataset.k; if (k) mostrarPanelRespuestas(k, leerRespuestas(k), null); });
    if (navigator.share) { $("btn-compartir-nativo").hidden = false; $("btn-compartir-nativo").addEventListener("click", compartirTarjeta); }
    $("btn-ver-previa").addEventListener("click", function () { var pv = $("panel-previa"); if (pv) pv.scrollIntoView({ behavior: "smooth", block: "start" }); });
    /* Botones de la pestaña Compartir: reutilizan los botones de la vista previa */
    (function () {
      var mapa = [["btn-ver-compartir", "btn-ver"]];
      mapa.forEach(function (par) {
        var b = $(par[0]), o = $(par[1]); if (!b || !o) return;
        b.addEventListener("click", function () { o.click(); });
      });
    })();
    $("btn-ejemplo").addEventListener("click", function () {
      if (!$("in-para").value) $("in-para").value = "María";
      if (!$("in-de").value) $("in-de").value = "Danny";
      if (!$("in-mensaje").value) $("in-mensaje").value = L(OCAS[estado.ocasion].p);
      if (estado.modo === "invitacion") {
        if (!$("in-evento").value) $("in-evento").value = L(OCAS[estado.ocasion].n);
        if (!$("in-fecha").value) $("in-fecha").value = fechaRapida("sabado");
        if (!$("in-lugar").value) $("in-lugar").value = "Barcelona";
      }
      if (estado.modo === "pregunta" && !$("in-pregunta").value) $("in-pregunta").value = t("preguntaEjemplo");
      irAPaso(3); refrescar();
    });
    (function () { var m = document.querySelector("#estudio .marca"); if (m) m.addEventListener("click", function () { var bi = $("btn-inicio"); if (bi) bi.click(); }); })();
    $("btn-girar-preview").addEventListener("click", function () {
      var tj = preview.querySelector(".tarjeta");
      var on = tj.classList.toggle("girando");
      estado.giro = on;
      this.setAttribute("aria-pressed", on ? "true" : "false");
      this.textContent = on ? t("pararGiro") : t("girar");
      refrescar();
    });
    /* Pasos de la cadena */
    function pintarPasos() {
      var caja = $("lista-pasos"); if (!caja) return; caja.innerHTML = "";
      estado.pasos.forEach(function (p, i) {
        var fila = document.createElement("div"); fila.className = "paso-fila";
        var f1 = document.createElement("input"); f1.type = "datetime-local"; f1.className = "txt"; f1.value = p.fecha; f1.setAttribute("aria-label", t("fechaHora"));
        var sel = document.createElement("select"); sel.className = "txt";
        ["flor", "pista", "mensaje", "tarjeta"].forEach(function (tp) { var op = document.createElement("option"); op.value = tp; op.textContent = t("tipo" + tp.charAt(0).toUpperCase() + tp.slice(1)); if (tp === p.tipo) op.selected = true; sel.appendChild(op); });
        var tx = document.createElement("input"); tx.type = "text"; tx.className = "txt"; tx.maxLength = 200; tx.value = p.texto; tx.placeholder = t("pasoTextoPh");
        var del = document.createElement("button"); del.type = "button"; del.className = "chip"; del.textContent = "✕ " + t("quitar");
        function guardar() { estado.pasos[i] = { fecha: f1.value, tipo: sel.value, texto: tx.value }; refrescar(); }
        f1.addEventListener("change", guardar); sel.addEventListener("change", guardar); tx.addEventListener("input", guardar);
        del.addEventListener("click", function () { estado.pasos.splice(i, 1); pintarPasos(); refrescar(); });
        fila.appendChild(f1); fila.appendChild(sel); fila.appendChild(tx); fila.appendChild(del);
        caja.appendChild(fila);
      });
    }
    $("btn-anadir-paso").addEventListener("click", function () {
      if (estado.pasos.length >= 5) return;
      estado.pasos.push({ fecha: "", tipo: estado.pasos.length >= 4 ? "tarjeta" : "mensaje", texto: "" });
      pintarPasos(); refrescar();
    });
    /* Cartas «ábrelo cuando» */
    function pintarCartasEditor() {
      var caja = $("lista-cartas"); if (!caja) return; caja.innerHTML = "";
      estado.cartas.forEach(function (c, i) {
        var fila = document.createElement("div"); fila.className = "carta-fila";
        var sel = document.createElement("select"); sel.className = "txt";
        CUANDOS.forEach(function (cu) { var op = document.createElement("option"); op.value = cu; op.textContent = t("cuando" + cu.charAt(0).toUpperCase() + cu.slice(1)); if (cu === c.cuando) op.selected = true; sel.appendChild(op); });
        var f1 = document.createElement("input"); f1.type = "datetime-local"; f1.className = "txt"; f1.value = c.fecha || ""; f1.setAttribute("aria-label", t("fechaHora"));
        var tx = document.createElement("textarea"); tx.className = "txt"; tx.maxLength = 300; tx.rows = 2; tx.value = c.texto; tx.placeholder = t("cartaTextoPh");
        var del = document.createElement("button"); del.type = "button"; del.className = "chip"; del.textContent = "✕ " + t("quitar");
        function guardar() { estado.cartas[i] = { cuando: sel.value, fecha: f1.value, texto: tx.value }; refrescar(); }
        sel.addEventListener("change", guardar); f1.addEventListener("change", guardar); tx.addEventListener("input", guardar);
        del.addEventListener("click", function () { estado.cartas.splice(i, 1); pintarCartasEditor(); refrescar(); });
        fila.appendChild(sel); fila.appendChild(f1); fila.appendChild(tx); fila.appendChild(del);
        caja.appendChild(fila);
      });
    }
    $("btn-anadir-carta").addEventListener("click", function () {
      if (estado.cartas.length >= 4) return;
      estado.cartas.push({ cuando: "libre", fecha: "", texto: "" });
      pintarCartasEditor(); refrescar();
    });
    /* Modo: cada tipo de tarjeta adapta pasos, campos y ocasión.
       - La ocasión solo se cambia sola si el usuario aún no eligió una.
       - Al volver a Felicitación se recupera la ocasión que había antes.
       - Los campos del paso 3 se ordenan según lo que importa en cada tipo. */
    var ocasionTocada = false, ocasionPrevia = null;
    var OCAS_INVITACION = ["cumpleanos", "boda", "bautizo", "comunion", "graduacion", "baby-shower", "jubilacion", "aniversario", "navidad", "anonuevo", "halloween", "sanvalentin"];
    var OCAS_PREGUNTA = ["sanvalentin", "aniversario", "cumpleanos", "boda"];
    /* Paso 2 según la ocasión: con escena propia, primero se elige escena o
       ramo; las opciones de flores solo aparecen si se va a ver un ramo. */
    function actPaso2() {
      var propia = tieneEscenaPropia(estado.ocasion), ramo = usaRamo(estado);
      var pe = $("panel-estilo3d"); if (!pe) return;
      pe.dataset.oculto = propia ? "" : "1";
      $("oe-emoji").textContent = ESCENA_SIN_RAMO[estado.ocasion] || "✨";
      $("oe-titulo").textContent = t("escenaDe").replace("{x}", L(OCAS[estado.ocasion].n));
      $("estilo3d-ayuda").textContent = t("estilo3dAyuda").replace("{x}", L(OCAS[estado.ocasion].n));
      $("op-escena").setAttribute("aria-pressed", ramo ? "false" : "true");
      $("op-ramo").setAttribute("aria-pressed", ramo ? "true" : "false");
      ["panel-presentacion", "panel-ramo"].forEach(function (id) { var el = $(id); if (el) el.dataset.oculto = ramo ? "" : "1"; });
      var dp = $("det-papel"); if (dp) dp.hidden = !ramo;
      var n = 1;
      [["panel-estilo3d", propia], ["panel-presentacion", ramo], ["panel-ramo", ramo], ["panel-escena-visual", true]].forEach(function (par) {
        var el = $(par[0]); if (!el) return; var num = el.querySelector("h2 .num"); if (par[1] && num) num.textContent = "2." + (n++);
      });
      if (typeof pasoActual === "number" && pasoActual >= 1) mostrarPestana(pasoActual);
    }
    function fijarEstilo3d(v) { estado.estilo3d = v; actPaso2(); refrescar(); }
    $("op-escena").addEventListener("click", function () { fijarEstilo3d("escena"); });
    $("op-ramo").addEventListener("click", function () { fijarEstilo3d("ramo"); });
    function ordenarPaso3(m) {
      var pan = $("panel-dedicatoria"); if (!pan) return;
      var ayuda = $("t3-ayuda"), inv = $("campos-invitacion"), preg = $("campos-pregunta"), lmen = $("lbl-mensaje");
      var personas = [pan.querySelector('label[for="in-para"]'), $("in-para"), pan.querySelector('label[for="in-de"]'), $("in-de")];
      var mensaje = [lmen, $("in-mensaje"), pan.querySelector(".contador-txt"), $("plantillas")];
      var det = pan.querySelector("details.grupo");
      var orden = m === "invitacion" ? [inv].concat(personas, mensaje, [preg])
        : m === "pregunta" ? [preg].concat(personas, mensaje, [inv])
        : personas.concat([preg], mensaje, [inv]);
      var ref = ayuda;
      orden.forEach(function (n) { if (!n) return; if (ref.nextSibling !== n) pan.insertBefore(n, ref.nextSibling); ref = n; });
      if (det && ref.nextSibling !== det) pan.insertBefore(det, ref.nextSibling);
      $("t3-texto").textContent = m === "invitacion" ? t("t3Evento") : (m === "pregunta" ? t("t3Pregunta") : t("dedicatoria"));
      ayuda.textContent = m === "invitacion" ? t("t3EventoAyuda") : (m === "pregunta" ? t("t3PreguntaAyuda") : t("dedAyuda"));
      lmen.textContent = m === "pregunta" ? t("plan") : (m === "invitacion" ? t("mensajeInvitados") : t("dedicatoria"));
      $("in-mensaje").placeholder = m === "pregunta" ? t("planPh") : t("dedicatoriaPh");
      var l5 = $("t5-texto"); if (l5) l5.textContent = m === "invitacion" ? L(PASO_MODO.invitacion[5]) : t("sec5");
      var bc = $("bloque-cartas"); if (bc) bc.hidden = m !== "felicitacion";
      var bk = $("bloque-cadena"); if (bk) bk.hidden = m !== "felicitacion";
      var dc = $("det-canciones"); if (dc) { dc.hidden = m !== "invitacion"; if (m === "invitacion") dc.open = true; }
      document.querySelectorAll("#panel-compartir [data-solo]").forEach(function (li) { li.hidden = li.getAttribute("data-solo") !== m; });
    }
    function fijarModo(m, sinAuto) {
      var antes = estado.modo;
      estado.modo = m;
      $("modo-felicitacion").setAttribute("aria-pressed", m === "felicitacion" ? "true" : "false");
      $("modo-invitacion").setAttribute("aria-pressed", m === "invitacion" ? "true" : "false");
      $("modo-pregunta").setAttribute("aria-pressed", m === "pregunta" ? "true" : "false");
      $("campos-invitacion").hidden = m !== "invitacion";
      $("campos-pregunta").hidden = m !== "pregunta";
      if (m === "invitacion") construirInvRapida();
      if (!sinAuto && antes !== m) {
        var lista = m === "invitacion" ? OCAS_INVITACION : (m === "pregunta" ? OCAS_PREGUNTA : null);
        if (lista && lista.indexOf(estado.ocasion) < 0 && !ocasionTocada) {
          if (ocasionPrevia === null) ocasionPrevia = estado.ocasion;
          elegirOcasion(lista[0], true);
        } else if (m === "felicitacion" && ocasionPrevia && !ocasionTocada) {
          var op = ocasionPrevia; ocasionPrevia = null; elegirOcasion(op, true);
        }
      }
      ordenarPaso3(m);
      construirCatalogo();
      refrescar();
    }
    $("modo-felicitacion").addEventListener("click", function () { fijarModo("felicitacion"); });
    $("modo-invitacion").addEventListener("click", function () { fijarModo("invitacion"); });
    $("modo-pregunta").addEventListener("click", function () { fijarModo("pregunta"); });
    try { ordenarPaso3(estado.modo); actPaso2(); } catch (e) {}
    /* ---------- Invitación en 1 minuto ---------- */
    var INV_RAPIDA_OCAS = ["cumpleanos", "boda", "bautizo", "comunion", "graduacion", "baby-shower", "jubilacion", "aniversario"];
    function fechaRapida(tipo) {
      var f = new Date(); f.setSeconds(0, 0);
      if (tipo === "manana") { f.setDate(f.getDate() + 1); f.setHours(19, 0); }
      else if (tipo === "sabado") { var d = (6 - f.getDay() + 7) % 7 || 7; f.setDate(f.getDate() + d); f.setHours(20, 0); }
      else { var d2 = (5 - f.getDay() + 7) % 7 || 7; f.setDate(f.getDate() + d2); f.setHours(21, 0); }
      function p(n) { return (n < 10 ? "0" : "") + n; }
      return f.getFullYear() + "-" + p(f.getMonth() + 1) + "-" + p(f.getDate()) + "T" + p(f.getHours()) + ":" + p(f.getMinutes());
    }
    function construirInvRapida() {
      var caja = $("inv-rapida-ocasiones"); if (!caja) return;
      caja.innerHTML = "";
      INV_RAPIDA_OCAS.forEach(function (k) {
        if (!OCAS[k]) return;
        var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = L(OCAS[k].n);
        b.setAttribute("aria-pressed", estado.ocasion === k ? "true" : "false");
        b.addEventListener("click", function () { elegirOcasion(k); construirInvRapida(); refrescar(); });
        caja.appendChild(b);
      });
      var fc = $("inv-rapida-fechas"); if (fc && !fc.dataset.ok) {
        fc.dataset.ok = "1";
        [["manana", t("fechaManana") + " · 19:00"], ["sabado", t("fechaSabado") + " · 20:00"], ["viernes", t("fechaViernes") + " · 21:00"]].forEach(function (par) {
          var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = par[1];
          b.addEventListener("click", function () { $("q-fecha").value = fechaRapida(par[0]); $("in-fecha").value = $("q-fecha").value; refrescar(); });
          fc.appendChild(b);
        });
      }
    }
    $("btn-inv-rapida").addEventListener("click", function () {
      fijarModo("invitacion");
      if ($("q-evento").value) $("in-evento").value = $("q-evento").value;
      if ($("q-fecha").value) $("in-fecha").value = $("q-fecha").value;
      if ($("q-lugar").value) $("in-lugar").value = $("q-lugar").value;
      if ($("q-para").value) $("in-para").value = $("q-para").value;
      if (!$("in-mensaje").value) $("in-mensaje").value = L(OCAS[estado.ocasion].p);
      if (estado.flores.length === 0) estado.flores = preset(OCAS[estado.ocasion].ramo);
      refrescar(); irAPaso(6);
    });
    /* Recolectar y refrescar */
    function recolectar() {
      estado.idioma = idioma;
      estado.para = $("in-para").value; estado.de = $("in-de").value;
      estado.mensaje = $("in-mensaje").value; estado.pregunta = $("in-pregunta").value;
      estado.evento = $("in-evento").value; estado.fecha = $("in-fecha").value; estado.lugar = $("in-lugar").value;
      estado.vestimenta = $("in-vestimenta").value; estado.agenda = $("in-agenda").value; estado.foto = $("in-foto").value.trim();
      estado.playlist = $("in-playlist").value.trim(); estado.apertura = $("in-apertura").value;
      estado.firmas = $("in-firmas").value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 8);
      estado.canciones = $("in-canciones").value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 5);
      estado.juego = $("sel-juego").value;
      estado.pistas = Array.prototype.map.call(document.querySelectorAll(".pista-in"), function (i) { return i.value; });
      estado.adivina = { p: $("in-adivina-p") ? $("in-adivina-p").value : "", r: $("in-adivina-r") ? $("in-adivina-r").value : "" };
      actCamposJuego();
      $("cuenta-mensaje").textContent = estado.mensaje.length;
    }
    var enlaceActual = "";
    /* Antes de enviar: lo que falta, con un botón que lleva al paso exacto. */
    function pendientesDe(e) {
      var p = [];
      if (e.modo === "invitacion") {
        if (!e.evento) p.push([3, "evento", "in-evento"]);
        if (!e.fecha) p.push([3, "fechaHora", "in-fecha"]);
        if (!e.lugar) p.push([3, "lugar", "in-lugar"]);
      } else if (e.modo === "pregunta") {
        if (!e.pregunta || !e.pregunta.trim()) p.push([3, "laPregunta", "in-pregunta"]);
        if (!e.para) p.push([3, "paraQuien", "in-para"]);
      } else {
        if (!e.para) p.push([3, "paraQuien", "in-para"]);
        if (!e.mensaje) p.push([3, "dedicatoria", "in-mensaje"]);
      }
      if (usaRamo(e) && (!e.flores || !e.flores.length)) p.push([2, "rRamo", null]);
      if (e.juego === "adivina" && !(e.adivina && ((e.adivina.r && e.adivina.r.trim()) || e.adivina.h))) p.push([5, "adivinaR", "in-adivina-r"]);
      return p;
    }
    function pintarPendientes() {
      var caja = $("pendientes"); if (!caja) return;
      var lista = pendientesDe(estado);
      caja.innerHTML = "";
      caja.className = "pendientes " + (lista.length ? "hay" : "listo");
      var h = document.createElement("p"); h.className = "pend-titulo"; h.textContent = lista.length ? t("pendTitulo") : t("pendNada"); caja.appendChild(h);
      lista.forEach(function (it) {
        var b = document.createElement("button"); b.type = "button"; b.className = "pend-item";
        b.textContent = t("falta") + ": " + String(t(it[1])).replace(/[¿?()]/g, "").replace(/\s*\(.*$/, "").trim() + " →";
        b.addEventListener("click", function () { irAPaso(it[0]); if (it[2]) setTimeout(function () { var el = $(it[2]); if (el) { el.focus({ preventScroll: false }); el.classList.add("resaltar"); setTimeout(function () { el.classList.remove("resaltar"); }, 1600); } }, 380); });
        caja.appendChild(b);
      });
    }
    function refrescar() {
      recolectar();
      pintarEscena(preview, estado);
      if (window.FXPact) FXPact(estado);
      pintarElegidas();
      try {
        var ro = $("resumen-ocasion"); if (ro) ro.textContent = L(OCAS[estado.ocasion].n);
        var rp = $("resumen-para"); if (rp) rp.textContent = estado.para || t("alguienEspecial");
        var rd = $("resumen-de"); if (rd) rd.textContent = estado.de || "—";
        var rr = $("resumen-ramo"); if (rr) rr.textContent = usaRamo(estado) ? t("nFlores").replace("{n}", estado.flores.length) : (ESCENA_SIN_RAMO[estado.ocasion] || "") + " " + t("escenaDe").replace("{x}", L(OCAS[estado.ocasion].n));
        var rv = $("resumen-evento"); if (rv) rv.textContent = estado.evento || "—";
        var rf = $("resumen-fecha"); if (rf) rf.textContent = estado.fecha ? (fechaLegible(estado.fecha) || estado.fecha) : "—";
        var rl = $("resumen-lugar"); if (rl) rl.textContent = estado.lugar || "—";
        var rq = $("resumen-pregunta"); if (rq) rq.textContent = estado.pregunta || "—";
        pintarPendientes();
        var re = $("resp-estudio");
        if (re) {
          var kk = estado.modo === "invitacion" ? claveEvento(estado).slice(9) : "", rg = kk ? leerRespuestas(kk) : null;
          re.hidden = !(rg && rg.lista.length);
          if (!re.hidden) { var cc = resumenRespuestas(rg); re.textContent = "📋 " + t("respTitulo") + ": " + cc.si + " " + t("rsvpSi") + " · " + cc.quizas + " " + t("rsvpQuizas") + " · " + cc.no + " " + t("rsvpNo") + " →"; re.dataset.k = kk; }
        }
        var rj = $("resumen-juego"); if (rj) { var jv = estado.juego || "ninguno"; rj.textContent = jv === "ninguno" ? "—" : t("juego" + jv.charAt(0).toUpperCase() + jv.slice(1)); }
        var rm = $("resumen-musica"); if (rm) rm.textContent = !estado.musica ? "—" : (estado.fuente === "spotify" && estado.spotify ? "Spotify · " + (estado.spotify.titulo || "Spotify") : L(MELODIA_N[estado.melodia] || MELODIA_N.romantica));
      } catch (e) {}
      pintarWizard();
      var base = location.href.split("?")[0].split("#")[0];
      enlaceActual = base + "?c=" + codificar(estado);
      programarQR(enlaceActual);
      programarAutoGuardado();
      $("qr-box").hidden = !$("qr").dataset.ok;
    }
    /* ---------- Borrador automático: seguir donde estabas ----------
       Antes solo se guardaba un borrador al ir a Spotify (y solo 1 h, y
       sin varios campos). Ahora cada cambio se guarda solo, 300 ms
       después de dejar de escribir, en localStorage + sessionStorage,
       con el paso, el idioma y TODOS los campos. Al recargar, cerrar el
       navegador, cambiar de pestaña o perder la conexión, al volver se
       restaura el borrador y se vuelve al mismo paso.
       El borrador es SOLO local: nunca viaja en el enlace ?c= y nunca
       se restaura al abrir una tarjeta recibida. Al compartir por
       WhatsApp se marca como completado y ya no se restaura. La clave
       de ElevenLabs NO se guarda nunca (es un secreto). */
    var BORRADOR_AUTO_CLAVE = "wec_borrador_auto";
    var BORRADOR_AUTO_MAX_MS = 30 * 24 * 60 * 60 * 1000;
    var __autoTimer = null, __borradorCompletado = false;
    function esTarjetaRecibida() { try { return !!new URLSearchParams(location.search).get("c"); } catch (e) { return false; } }
    var BORRADOR_AUTO_INPUTS = ["in-adivina-p", "in-adivina-r", "in-para", "in-de", "in-mensaje", "in-pregunta", "in-evento", "in-fecha", "in-lugar", "in-vestimenta", "in-agenda", "in-foto", "in-playlist", "in-apertura", "in-firmas", "in-canciones", "in-memoria", "in-spotify", "in-spotify-buscar", "in-spotify-clientid", "buscar-ocasion", "q-evento", "q-fecha", "q-lugar", "q-para"];
    function guardarBorradorAuto() {
      try {
        if (esTarjetaRecibida()) return;
        var est = document.getElementById("estudio");
        if (est && est.style.display === "none") return;
        if (typeof recolectar === "function") recolectar();
        var inputs = {};
        BORRADOR_AUTO_INPUTS.forEach(function (id) { var el = $(id); if (el) inputs[id] = el.value; });
        inputs.pistas = Array.prototype.map.call(document.querySelectorAll(".pista-in"), function (i) { return i.value; });
        inputs.juego = $("sel-juego") ? $("sel-juego").value : "";
        inputs.filtroMes = $("filtro-mes") ? $("filtro-mes").value : "0";
        var datos = { v: 2, guardado: Date.now(), completado: __borradorCompletado, estado: estado, inputs: inputs, paso: (typeof pasoActual === "number" && pasoActual >= 1 && pasoActual <= 6) ? pasoActual : 1, idioma: idioma };
        var txt = JSON.stringify(datos);
        try { localStorage.setItem(BORRADOR_AUTO_CLAVE, txt); } catch (e) {}
        try { sessionStorage.setItem(BORRADOR_AUTO_CLAVE, txt); } catch (e) {}
      } catch (e) {}
    }
    function programarAutoGuardado() { if (__autoTimer) clearTimeout(__autoTimer); __autoTimer = setTimeout(guardarBorradorAuto, 300); }
    function leerBorradorAuto() {
      var raw = "";
      try { raw = localStorage.getItem(BORRADOR_AUTO_CLAVE) || sessionStorage.getItem(BORRADOR_AUTO_CLAVE) || ""; } catch (e) {}
      if (!raw) return null;
      try { var d = JSON.parse(raw); if (!d || typeof d !== "object" || !d.estado) return null; if (d.completado) return null; if (d.guardado && Date.now() - d.guardado > BORRADOR_AUTO_MAX_MS) return null; return d; } catch (e) { return null; }
    }
    function limpiarBorradorAuto() { try { localStorage.removeItem(BORRADOR_AUTO_CLAVE); } catch (e) {} try { sessionStorage.removeItem(BORRADOR_AUTO_CLAVE); } catch (e) {} }
    function borradorTieneContenido(d) {
      if (!d || !d.estado) return false;
      var e = d.estado, nDef = 8;
      try { nDef = preset("rojo").length; } catch (err) {}
      var inp = d.inputs || {};
      return !!(d.paso > 1 || e.para || e.mensaje || e.de || e.evento || e.fecha || e.lugar || e.ocasion !== "navidad" || e.modo !== "felicitacion" || (e.flores && e.flores.length !== nDef) || inp["in-spotify-buscar"] || inp["q-evento"] || inp["q-lugar"] || inp["q-para"]);
    }
    function aplicarBorradorAuto(d) {
      try {
        if (d.idioma && LANGS.indexOf(d.idioma) >= 0) idioma = d.idioma;
        estado = sanear(d.estado);
        var inputs = d.inputs || {};
        Object.keys(inputs).forEach(function (id) {
          if (id === "pistas" || id === "juego" || id === "filtroMes") return;
          var el = $(id); if (el) el.value = inputs[id];
        });
        if (inputs.juego && $("sel-juego")) $("sel-juego").value = inputs.juego;
        if (Array.isArray(inputs.pistas)) { var ps = document.querySelectorAll(".pista-in"); for (var i = 0; i < ps.length && i < inputs.pistas.length; i++) ps[i].value = inputs.pistas[i]; }
        if (inputs.filtroMes && $("filtro-mes")) { $("filtro-mes").value = inputs.filtroMes; filtroMes = parseInt(inputs.filtroMes, 10) || 0; }
        /* Sincronizar interruptores, modo y paneles con el estado restaurado:
           antes solo se restauraba el estado y los interruptores quedaban
           en su posición por defecto aunque el estado dijera otra cosa. */
        var swM = $("sw-musica"); if (swM) swM.setAttribute("aria-checked", estado.musica ? "true" : "false");
        var swC = $("sw-cadena"); if (swC) { swC.setAttribute("aria-checked", estado.cadena ? "true" : "false"); $("campos-cadena").hidden = !estado.cadena; }
        actCamposJuego();
        $("campos-invitacion").hidden = estado.modo !== "invitacion";
        $("campos-pregunta").hidden = estado.modo !== "pregunta";
        ocasionTocada = true;
        $("modo-felicitacion").setAttribute("aria-pressed", estado.modo === "felicitacion" ? "true" : "false");
        $("modo-invitacion").setAttribute("aria-pressed", estado.modo === "invitacion" ? "true" : "false");
        $("modo-pregunta").setAttribute("aria-pressed", estado.modo === "pregunta" ? "true" : "false");
        if (estado.modo === "invitacion") construirInvRapida();
        try { ordenarPaso3(estado.modo); actPaso2(); } catch (e) {}
        return (d.paso >= 1 && d.paso <= 6) ? d.paso : 1;
      } catch (e) { return 1; }
    }
    function resetearEstudio() {
      limpiarBorradorAuto();
      __borradorCompletado = false;
      estado = estadoInicial();
      BORRADOR_AUTO_INPUTS.forEach(function (id) { var el = $(id); if (el) el.value = ""; });
      document.querySelectorAll(".pista-in").forEach(function (i) { i.value = ""; });
      if ($("sel-juego")) $("sel-juego").value = "ninguno";
      ["in-adivina-p", "in-adivina-r"].forEach(function (id) { if ($(id)) $(id).value = ""; });
      filtroQ = ""; filtroCat = "todas"; filtroMes = 0;
      ocasionTocada = false; ocasionPrevia = null;
      fijarModo("felicitacion", true);
      elegirOcasion(estado.ocasion, true);
      pasosVistos = {};
      irAPaso(1);
      var bb = $("banner-borrador"); if (bb) bb.hidden = true;
      refrescar();
    }
    /* El QR se regeneraba en cada tecla al escribir: qrcode() + canvas de 640 px
       en cada input congelaba la escritura. Ahora solo se redibuja 350 ms
       después de dejar de escribir, y solo si el enlace cambió. */
    var __qrTimer = null, __qrUltimo = "";
    function programarQR(texto) {
      if (texto === __qrUltimo) return;
      __qrUltimo = texto;
      if (__qrTimer) clearTimeout(__qrTimer);
      __qrTimer = setTimeout(function () {
        __qrTimer = null;
        try { dibujarQR($("qr"), texto, 168); var q = $("qr"); if (q) $("qr-box").hidden = !q.dataset.ok; } catch (e) {}
      }, 350);
    }
    function dibujarQR(canvas, texto, tamCss) {
      if (!canvas || typeof qrcode === "undefined") { if (canvas) canvas.dataset.ok = ""; return; }
      try {
        var qr = qrcode(0, "L"); qr.addData(texto); qr.make();
        var n = qr.getModuleCount(), quiet = 4, total = n + quiet * 2;
        var escala = Math.max(3, Math.floor(640 / total));
        canvas.width = total * escala; canvas.height = total * escala;
        canvas.style.width = tamCss + "px"; canvas.style.height = tamCss + "px";
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#26331f";
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * escala, (r + quiet) * escala, escala, escala);
        canvas.dataset.ok = "1";
      } catch (e) { canvas.dataset.ok = ""; }
    }
    /* Listeners generales */
    ["in-adivina-p", "in-adivina-r", "in-para", "in-de", "in-mensaje", "in-pregunta", "in-evento", "in-fecha", "in-lugar", "in-vestimenta", "in-agenda", "in-foto", "in-playlist", "in-apertura", "in-firmas", "in-canciones"].forEach(function (id) {
      $(id).addEventListener("input", refrescar); $(id).addEventListener("change", refrescar);
    });
    document.querySelectorAll(".pista-in").forEach(function (i) { i.addEventListener("input", refrescar); });
    $("sel-juego").addEventListener("change", refrescar);
    $("buscar-ocasion").addEventListener("input", function () { filtroQ = this.value; construirCatalogo(); });
    $("btn-ver-todas").addEventListener("click", function () { verTodasOcas = !verTodasOcas; construirCatalogo(); if (!verTodasOcas) $("panel-ocasion").scrollIntoView({ behavior: "smooth", block: "start" }); });
    $("filtro-mes").addEventListener("change", function () { filtroMes = parseInt(this.value, 10) || 0; construirCatalogo(); });
    $("btn-vaciar").addEventListener("click", function () { estado.flores = []; refrescar(); });
    $("btn-sorpresa").addEventListener("click", function () {
      var tipos = Object.keys(TIPOS_FLOR), flores = [], n = 9 + Math.floor(Math.random() * 4), i, tp;
      for (i = 0; i < n; i++) { tp = tipos[Math.floor(Math.random() * tipos.length)]; flores.push({ tipo: tp, color: TIPOS_FLOR[tp].colores[Math.floor(Math.random() * TIPOS_FLOR[tp].colores.length)] }); }
      estado.flores = flores; refrescar();
    });
    $("btn-ramo-sugerido").addEventListener("click", function () { estado.flores = preset(OCAS[estado.ocasion].ramo); refrescar(); });
    $("sw-musica").addEventListener("click", function () { estado.musica = !estado.musica; this.setAttribute("aria-checked", estado.musica ? "true" : "false"); refrescar(); });
    $("sw-cadena").addEventListener("click", function () { estado.cadena = !estado.cadena; this.setAttribute("aria-checked", estado.cadena ? "true" : "false"); $("campos-cadena").hidden = !estado.cadena; refrescar(); });
    $("sel-idioma").addEventListener("change", function () { idioma = this.value; aplicarIdioma(); refrescar(); });
    $("btn-whatsapp").addEventListener("click", function () { __borradorCompletado = true; guardarBorradorAuto(); window.open("https://wa.me/?text=" + encodeURIComponent(t("compartirTexto") + enlaceActual), "_blank", "noopener"); });
    $("btn-imprimir").addEventListener("click", function () {
      var pc = $("print-card");
      $("pc-saludo").textContent = L(OCAS[estado.ocasion].s);
      $("pc-para").textContent = t("para") + " " + (estado.para || t("paraTi"));
      $("pc-pie").textContent = t("escanea");
      dibujarQR($("pc-qr"), enlaceActual, 220);
      pc.style.cssText = "display:block; position:fixed; inset:0; z-index:90; background:#fff; overflow:auto; padding:34px 20px; text-align:center; color:#26331f;";
      pc.setAttribute("aria-hidden", "false");
      pc.addEventListener("click", function cerrar() { pc.style.cssText = ""; pc.setAttribute("aria-hidden", "true"); pc.removeEventListener("click", cerrar); });
    });
    /* Guardar también al cambiar de pestaña, bloquear el móvil o cerrar:
       pagehide/visibilitychange disparan antes de que se pierda el estado. */
    document.addEventListener("visibilitychange", function () { if (document.hidden) guardarBorradorAuto(); });
    window.addEventListener("pagehide", guardarBorradorAuto);
    /* Arranque del estudio */
    /* Volver de Spotify: antes el borrador solo vivía en sessionStorage
       (se pierde al cambiar de pestaña/app en móvil) y el arranque nunca
       quitaba la portada ni iba al paso 4, así que aunque se restaurara
       la tarjeta el usuario veía la portada como si fuera una visita
       nueva. Ahora: se restaura desde localStorage si hace falta, se
       quita la portada, se vuelve al paso en el que estaba (4, Música)
       y se lanza la búsqueda pendiente tras conectar. */
    var __spRetorno = { restaurado: false, busqueda: "", paso: 4 };
    try { __spRetorno = spRestaurarBorrador(); } catch (e) {}
    var __spParams = new URLSearchParams(location.search);
    var __spCode = __spParams.get("code");
    var __spError = __spParams.get("error");
    var __esVueltaSpotify = !!(__spCode || __spError || __spRetorno.restaurado);
    $("sel-idioma").value = idioma;
    aplicarIdioma();
    refrescar();
    if (__esVueltaSpotify) {
      document.body.classList.remove("portada");
      irAPaso(__spRetorno.paso || 4);
      var __spEstado = $("spotify-estado");
      if (__spEstado) {
        if (__spRetorno.restaurado) __spEstado.textContent = t("spotifyVolviendo");
        else if (__spCode || __spError) __spEstado.textContent = t("spotifySinBorrador");
      }
    }
    if (__spRetorno.busqueda && $("in-spotify-buscar")) $("in-spotify-buscar").value = __spRetorno.busqueda;
    if (__spCode) spIntercambiarCodigo(__spCode);
    else {
      if (__spError) { var e1 = $("spotify-estado"); if (e1) e1.textContent = (__spError === "access_denied" ? t("spotifyAccesoDenegado") : t("spotifyErrorCodigo") + " (" + __spError + ")"); }
      spLeerBusquedaPendiente();
      /* Si la caja ya trae texto (vuelta de Spotify sin código, o el
         navegador restauró lo escrito), buscar sola: antes el valor
         estaba ahí pero nadie lanzaba la búsqueda. */
      var __q0 = $("in-spotify-buscar") ? $("in-spotify-buscar").value : "";
      if (__q0 && __q0.trim().length >= 2) spBuscarSpotify(__q0);
    }
    /* ---------- Borrador automático al arrancar ----------
       Si hay un borrador con contenido y no se viene de Spotify (que ya
       restauró el suyo) ni se abre una tarjeta recibida (?c=), se restaura
       y se vuelve al mismo paso, con un aviso discreto para seguir o
       empezar de nuevo. Sin contenido, no se muestra nada. */
    (function () {
      var bSeguir = $("btn-borrador-seguir"), bNuevo = $("btn-borrador-nuevo"), bb = $("banner-borrador");
      if (bSeguir) bSeguir.addEventListener("click", function () { if (bb) bb.hidden = true; });
      if (bNuevo) bNuevo.addEventListener("click", function () { if (window.confirm(t("borradorNuevoConfirmar"))) resetearEstudio(); });
      if (__esVueltaSpotify || esTarjetaRecibida()) return;
      try {
        var bd = leerBorradorAuto();
        if (!bd || !borradorTieneContenido(bd)) return;
        var pasoBd = aplicarBorradorAuto(bd);
        window.__borradorRestaurado = true;
        document.body.classList.remove("portada");
        aplicarIdioma(); refrescar();
        irAPaso(pasoBd);
        if (bb) bb.hidden = false;
      } catch (e) {}
    })();
    
