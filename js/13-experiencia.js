    "use strict";
    /* ================= Experiencia ================= */
    var exp = $("experiencia"), escenaVista = $("escena-vista"), sobreVista = $("sobre-vista"), sobre = $("sobre");
    var datosExp = null, esReceptorExp = false, temporizadores = [], intervaloGen = null, tipeoActivo = null, aperturaBloqueada = false;
    var SELLOS = {
      corazon: '<svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.6-4.9-10.1-9.3C.4 8.5 2.4 4.5 6.1 4.5c2.2 0 3.7 1.2 5.9 3.4 2.2-2.2 3.7-3.4 5.9-3.4 3.7 0 5.7 4 4.2 7.2C19.6 16.1 12 21 12 21Z"/></svg>',
      estrella: '<svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8Z"/></svg>',
      flor: '<svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="6.4" r="3.4"/><circle cx="17" cy="10.6" r="3.4"/><circle cx="15.4" cy="16.4" r="3.4"/><circle cx="8.6" cy="16.4" r="3.4"/><circle cx="7" cy="10.6" r="3.4"/><circle cx="12" cy="11.6" r="2.6" fill="#a31630"/></svg>',
      luna: '<svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
      sol: '<svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M19.8 4.2l-2.1 2.1M6.3 17.7l-2.1 2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
    };
    function limpiarTiempos() { temporizadores.forEach(clearTimeout); temporizadores = []; if (intervaloGen) { clearInterval(intervaloGen); intervaloGen = null; } if (tipeoActivo) { clearInterval(tipeoActivo); tipeoActivo = null; } }
    function despues(ms, fn) { temporizadores.push(setTimeout(fn, ms)); }
    function mostrarVista(nombre) {
      ["sobre-vista", "pregunta-vista", "juego-vista", "cadena-vista", "paso-vista", "escena-vista"].forEach(function (id) { $(id).hidden = id !== nombre; });
      if (nombre !== "sobre-vista") sobreVista.style.display = "none"; else sobreVista.style.display = "";
    }
    function abrirExperiencia(datos, esReceptor) {
      limpiarTiempos();
      datosExp = sanear(datos); esReceptorExp = !!esReceptor;
      aplicarTema(exp, datosExp);
      exp.hidden = false; document.body.style.overflow = "hidden";
      $("btn-cerrar-exp").hidden = !!esReceptor;
      $("btn-cerrar-exp").textContent = "✕ " + t("cerrar");
      $("pie-crear").hidden = !esReceptor;
      $("pie-crear-txt").textContent = t("teHaGustado");
      $("btn-crear-tuya").textContent = t("creaTuya");
      $("btn-editar-tarjeta").textContent = "✏️ " + t("editarTarjeta");
      $("pie-editar").hidden = !esReceptor;
      $("btn-repetir").textContent = t("verDeNuevo");
      var btnMus = $("btn-musica-exp"); btnMus.hidden = !datosExp.musica; btnMus.innerHTML = ICONO_ON; btnMus.setAttribute("aria-label", t("musica"));
      var btnGiro = $("btn-girar-exp"); btnGiro.textContent = datosExp.giro ? t("pararGiro") : t("girar"); btnGiro.setAttribute("aria-pressed", datosExp.giro ? "true" : "false");
      sobre.classList.remove("abierto"); sobreVista.classList.remove("saliendo"); escenaVista.classList.remove("revelado");
      mostrarVista("sobre-vista");
      if (datosExp.para) { $("sobre-para-txt").textContent = t("para"); $("sobre-nombre").textContent = datosExp.para; }
      else { $("sobre-para-txt").textContent = ""; $("sobre-nombre").textContent = t("paraTi"); }
      $("carta-nombre").textContent = datosExp.para || t("paraTi");
      $("carta-saludo").textContent = datosExp.modo === "invitacion" ? t("tienesInvitacion") : L(OCAS[datosExp.ocasion].s);
      var cf3 = $("carta-fecha"); if (cf3) cf3.textContent = (datosExp.modo === "invitacion" && datosExp.fecha) ? fechaLegible(datosExp.fecha) : "";
      $("sello").innerHTML = SELLOS[OCAS[datosExp.ocasion].sello] || SELLOS.estrella;
      $("sello").setAttribute("aria-label", t("toca"));
      $("avisar-box").hidden = true; $("memoria-flotante").hidden = true;
      comprobarApertura();
      FX.iniciar($("fx")); FX.parar();
      exp.scrollTop = 0;
    }
    function comprobarApertura() {
      var sello = $("sello"), cuenta = $("apertura-cuenta");
      aperturaBloqueada = false; sello.classList.remove("bloqueado"); cuenta.hidden = true;
      $("toca-txt").textContent = t("toca");
      if (!datosExp.apertura) return;
      var destino = new Date(datosExp.apertura).getTime();
      if (isNaN(destino) || destino <= Date.now()) return;
      aperturaBloqueada = true; sello.classList.add("bloqueado");
      $("toca-txt").textContent = t("seAbreEl") + " " + fechaLegible(datosExp.apertura);
      cuenta.hidden = false;
      function act() {
        if (new Date(datosExp.apertura).getTime() <= Date.now()) { clearInterval(intervaloGen); intervaloGen = null; comprobarApertura(); return; }
        cuenta.textContent = t("aunNo") + " " + textoRestante(datosExp.apertura);
      }
      act(); intervaloGen = setInterval(act, 1000);
    }
    function cerrarExperiencia() { limpiarTiempos(); Musica.parar(); FX.parar(); if (window.detenerNarracion) detenerNarracion(); exp.hidden = true; document.body.style.overflow = ""; exp.classList.remove("fx-aurora"); var sl = exp.querySelector(".spotify-slot"); if (sl) { sl.dataset.k = ""; sl.innerHTML = ""; } }
    $("sello").addEventListener("click", function () {
      if (aperturaBloqueada || sobre.classList.contains("abierto")) return;
      sobre.classList.add("abierto");
      if (datosExp.musica && datosExp.fuente !== "spotify") Musica.iniciar(datosExp.melodia);
      despues(950, function () {
        sobreVista.classList.add("saliendo");
        despues(420, function () {
          if (intervaloGen) { clearInterval(intervaloGen); intervaloGen = null; }
          if (datosExp.cadena && datosExp.pasos.length) mostrarCadena();
          else rutaNormal();
        });
      });
    });
    function rutaNormal() {
      if (datosExp.modo === "pregunta") mostrarPregunta();
      else if (datosExp.juego && datosExp.juego !== "ninguno" && !(datosExp.juego === "adivina" && !datosExp.adivina.r.trim() && !datosExp.adivina.h)) mostrarJuego();
      else mostrarEscena(false);
    }
    /* --- Cadena --- */
    function mostrarCadena() {
      mostrarVista("cadena-vista");
      $("cadena-titulo").textContent = t("cadenaTitulo");
      pintarCadena();
      if (intervaloGen) clearInterval(intervaloGen);
      intervaloGen = setInterval(pintarCadena, 1000);
    }
    function pintarCadena() {
      var caja = $("cadena-lista"); caja.innerHTML = "";
      datosExp.pasos.forEach(function (p, i) {
        var desbloqueado = !p.fecha || new Date(p.fecha).getTime() <= Date.now();
        var b = document.createElement(desbloqueado ? "button" : "div");
        b.className = "paso-tarjeta" + (desbloqueado ? "" : " bloqueado");
        var tipoTx = t("tipo" + p.tipo.charAt(0).toUpperCase() + p.tipo.slice(1));
        b.innerHTML = '<span class="pt-tipo"></span> · <span class="pt-fecha"></span>' + (desbloqueado && p.texto && p.tipo !== "tarjeta" ? '<div class="pt-texto"></div>' : '');
        b.querySelector(".pt-tipo").textContent = t("pasoDe") + " " + (i + 1) + " · " + tipoTx;
        b.querySelector(".pt-fecha").textContent = desbloqueado ? (p.fecha ? fechaLegible(p.fecha) : "") : t("aunNo") + " " + textoRestante(p.fecha);
        if (b.querySelector(".pt-texto")) b.querySelector(".pt-texto").textContent = p.texto;
        if (desbloqueado) b.addEventListener("click", function () {
          if (p.tipo === "tarjeta") { if (intervaloGen) { clearInterval(intervaloGen); intervaloGen = null; } rutaNormal(); }
          else mostrarPaso(p);
        });
        caja.appendChild(b);
      });
    }
    function mostrarPaso(p) {
      mostrarVista("paso-vista");
      var cont = $("paso-contenido");
      if (p.tipo === "flor") {
        var f = datosExp.flores[0] || { tipo: "rosa", color: "rojo" };
        cont.innerHTML = '<div class="florecer" style="display:inline-block">' + florSueltaSVG(f.tipo, f.color, 170) + '</div>' + (p.texto ? '<p class="paso-grande"></p>' : '');
        if (cont.querySelector(".paso-grande")) cont.querySelector(".paso-grande").textContent = p.texto;
        FX.arrancar(datosExp.efecto, datosExp.efectoExtra);
      } else {
        cont.innerHTML = '<p class="paso-grande"></p>';
        cont.querySelector(".paso-grande").textContent = p.texto || "";
      }
      $("btn-paso-volver").textContent = t("volver");
    }
    $("btn-paso-volver").addEventListener("click", function () { FX.parar(); mostrarCadena(); });
    /* --- Pregunta Sí/No --- */
    var intentosNo = 0;
    function mostrarPregunta() {
      mostrarVista("pregunta-vista");
      intentosNo = 0;
      $("preg-de").textContent = t("para") + " " + (datosExp.para || t("paraTi")) + (datosExp.de ? " · " + t("deParteDe") + " " + datosExp.de : "");
      $("preg-texto").textContent = datosExp.pregunta || t("preguntaDefecto");
      $("preg-frase").textContent = "";
      $("barra-amor").hidden = true;
      $("barra-rotulo").textContent = t("barraAmor");
      var si = $("btn-si"), no = $("btn-no"), cont = $("preg-botones");
      si.textContent = t("si"); no.textContent = t("no");
      si.style.setProperty("--escala-si", 1); no.style.setProperty("--escala-no", 1);
      no.style.left = ""; no.style.top = ""; no.style.background = "";
      cont.classList.remove("huyendo");
      FX.arrancar("corazones");
    }
    function intentarNo(e) {
      if (e) e.preventDefault();
      intentosNo++;
      var frases = t("frasesNo");
      if (intentosNo >= 8) { $("btn-no").textContent = t("si"); celebrarSi(); return; }
      $("preg-frase").textContent = frases[(intentosNo - 1) % frases.length];
      $("btn-si").style.setProperty("--escala-si", Math.min(1 + intentosNo * 0.14, 2.1).toFixed(2));
      $("btn-no").style.setProperty("--escala-no", Math.max(1 - intentosNo * 0.09, 0.5).toFixed(2));
      $("barra-amor").hidden = false;
      var pct = Math.min(intentosNo * 13, 100);
      $("barra-relleno").style.width = pct + "%"; $("barra-pct").textContent = pct + "%";
      var cont = $("preg-botones"), no = $("btn-no");
      cont.classList.add("huyendo");
      var w = cont.clientWidth, h = cont.clientHeight;
      no.style.left = Math.max(0, Math.random() * (w - 120)) + "px";
      no.style.top = Math.random() * (h - 70) + "px";
      no.style.transform = "scale(" + Math.max(1 - intentosNo * 0.09, 0.5).toFixed(2) + ")";
      if (intentosNo % 2 === 0) no.style.background = ["#ffe9a8", "#cdeac0", "#fbc9da", "#d5e8fb"][Math.floor(Math.random() * 4)];
    }
    $("btn-no").addEventListener("pointerdown", intentarNo);
    $("btn-no").addEventListener("click", function (e) { e.preventDefault(); });
    $("btn-si").addEventListener("click", celebrarSi);
    function celebrarSi() {
      mostrarEscena(true);
      var av = $("avisar-box"); av.hidden = false;
      var btn = $("btn-avisar");
      btn.textContent = t("enviarWa");
      btn.href = "https://wa.me/?text=" + encodeURIComponent(t("avisarSi") + "«" + (datosExp.pregunta || t("preguntaDefecto")) + "»");
      FX.arrancar("confeti", datosExp.efectoExtra);
      despues(2600, function () { if (!escenaVista.hidden) FX.arrancar("corazones", datosExp.efectoExtra); });
    }
    /* --- Título épico al abrir: TODAS las ocasiones y los 3 modos --- */
    function dispararTituloEpico(raiz, texto) {
      if (!raiz) return;
      if (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var el = raiz.querySelector(".epica-titulo"); if (!el) return;
      el.textContent = texto || "";
      el.classList.remove("animar"); void el.offsetWidth; el.classList.add("animar");
    }
    function saludoEpico(d, esCelebracion) {
      if (esCelebracion) return t("haDichoSi");
      if (d.modo === "invitacion") return t("tienesInvitacion");
      return L(OCAS[d.ocasion].s);
    }
    /* --- Escena final --- */
    function mostrarEscena(esCelebracion) {
      mostrarVista("escena-vista");
      escenaVista.classList.add("revelado");
      exp.dataset.ocasion = datosExp.ocasion; exp.dataset.modo = datosExp.modo;
      pintarEscena(exp, datosExp);
      exp.classList.toggle("fx-aurora", datosExp.efecto === "aurora");
      if (esCelebracion) exp.querySelector(".esc-saludo").textContent = t("haDichoSi");
      /* El héroe Meshy / escena exclusiva de ESTA ocasión es el protagonista:
         título épico con su saludo, y el efecto + la luz propios de la ocasión. */
      dispararTituloEpico(escenaVista, saludoEpico(datosExp, esCelebracion));
      var msg = exp.querySelector(".esc-mensaje");
      msg.dataset.completo = datosExp.mensaje || "";
      var wrap = exp.querySelector(".ramo-wrap");
      wrap.classList.remove("florecer");
      void wrap.offsetWidth;
      wrap.classList.add("florecer");
      if (window.Ramo3D) { Ramo3D.florecerEn(exp); Ramo3D.cineEn(exp); }
      if (window.programarNarracion) programarNarracion();
      var tjExp = exp.querySelector(".tarjeta");
      tjExp.classList.remove("entrada"); void tjExp.offsetWidth; tjExp.classList.add("entrada");
      tjExp.classList.toggle("girando", !!datosExp.giro);
      if (!esCelebracion) FX.arrancar(datosExp.efecto, datosExp.efectoExtra);
      despues(500, tipearMensaje);
      pintarCartas();
      pintarResponder(esCelebracion);
      try { var tjg = document.querySelector("#escena-vista .tarjeta"); if (tjg) tjg.style.setProperty("--giro", (datosExp.modo === "invitacion" ? 4 : 10) + "deg"); } catch (e) {}
      if (datosExp.modo === "invitacion" && datosExp.fecha) {
        if (intervaloGen) clearInterval(intervaloGen);
        var caja = exp.querySelector(".cuenta");
        intervaloGen = setInterval(function () { pintarCuenta(caja, datosExp.fecha); }, 1000);
      }
    }
    function tipearMensaje() {
      var msg = exp.querySelector(".esc-mensaje");
      var completo = msg.dataset.completo || "";
      msg.textContent = "";
      if (!completo) return;
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { msg.textContent = completo; return; }
      msg.classList.add("cursor-tipeo");
      var i = 0;
      tipeoActivo = setInterval(function () {
        i++; msg.textContent = completo.slice(0, i);
        if (i >= completo.length) { clearInterval(tipeoActivo); tipeoActivo = null; despues(1600, function () { msg.classList.remove("cursor-tipeo"); }); }
      }, 42);
    }
    /* --- Cartas «ábrelo cuando» --- */
    function pintarCartas() {
      var caja = $("cartas-vista"); caja.innerHTML = "";
      if (!datosExp.cartas.length) return;
      var h = document.createElement("h3"); h.style.textAlign = "center"; h.textContent = t("cartasParaTi"); caja.appendChild(h);
      datosExp.cartas.forEach(function (c) {
        var titulo = t("cuando" + c.cuando.charAt(0).toUpperCase() + c.cuando.slice(1));
        var bloqueada = c.fecha && new Date(c.fecha).getTime() > Date.now();
        if (bloqueada) {
          var d = document.createElement("div"); d.className = "carta-sobre";
          d.innerHTML = '<span class="cs-titulo"></span><span class="cs-estado"></span>';
          d.querySelector(".cs-titulo").textContent = titulo;
          d.querySelector(".cs-estado").textContent = t("aunBloqueada") + " " + fechaLegible(c.fecha);
          caja.appendChild(d);
        } else {
          var b = document.createElement("button"); b.type = "button"; b.className = "carta-sobre";
          b.innerHTML = '<span class="cs-titulo"></span><span class="cs-estado"></span>';
          b.querySelector(".cs-titulo").textContent = titulo;
          b.querySelector(".cs-estado").textContent = t("abrir");
          b.addEventListener("click", function () {
            var abierta = document.createElement("div"); abierta.className = "carta-abierta";
            abierta.innerHTML = '<span class="cs-titulo"></span><p class="cs-texto"></p>';
            abierta.querySelector(".cs-titulo").textContent = titulo;
            abierta.querySelector(".cs-texto").textContent = c.texto;
            b.replaceWith(abierta);
          });
          caja.appendChild(b);
        }
      });
    }
    /* --- Responder con algo --- */
    var cancionElegida = "";
    function pintarResponder(esCelebracion) {
      var caja = $("responder-vista"); caja.innerHTML = "";
      /* En invitaciones ya está el RSVP (Sí / Quizás / No): no se duplica con «Responde algo». */
      if (datosExp.modo === "invitacion" || !esCelebracion) return;
      cancionElegida = "";
      var h = document.createElement("h3"); h.textContent = t("responde"); caja.appendChild(h);
      var p = document.createElement("p"); p.className = "ayuda-exp"; p.textContent = t("respondeAyuda"); caja.appendChild(p);
      if (datosExp.canciones.length) {
        var fila = document.createElement("div"); fila.className = "resp-canciones";
        datosExp.canciones.forEach(function (c) {
          var b = document.createElement("button"); b.type = "button"; b.className = "resp-cancion"; b.textContent = c;
          b.addEventListener("click", function () { cancionElegida = c; fila.querySelectorAll(".resp-cancion").forEach(function (x) { x.classList.remove("elegida"); }); b.classList.add("elegida"); });
          fila.appendChild(b);
        });
        caja.appendChild(fila);
      }
      var ta = document.createElement("textarea"); ta.id = "resp-texto"; ta.placeholder = t("tuMensajePh"); ta.maxLength = 300; caja.appendChild(ta);
      var filaBtns = document.createElement("div"); filaBtns.className = "resp-audio";
      var enviar = document.createElement("a"); enviar.className = "btn btn-wa"; enviar.target = "_blank"; enviar.rel = "noopener"; enviar.textContent = t("enviarRespuesta");
      enviar.addEventListener("click", function () {
        var partes = [];
        if (cancionElegida) partes.push(t("miCancion") + ": " + cancionElegida + ".");
        if (ta.value.trim()) partes.push(ta.value.trim());
        enviar.href = "https://wa.me/?text=" + encodeURIComponent(t("teRespondo") + partes.join(" "));
      });
      filaBtns.appendChild(enviar);
      if (navigator.mediaDevices && window.MediaRecorder) {
        var grabar = document.createElement("button"); grabar.type = "button"; grabar.className = "btn btn-suave"; grabar.textContent = t("grabar");
        grabar.addEventListener("click", function () { grabarAudio(grabar, filaBtns); });
        filaBtns.appendChild(grabar);
      }
      caja.appendChild(filaBtns);
    }
    function grabarAudio(boton, fila) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var rec = new MediaRecorder(stream), trozos = [];
        rec.ondataavailable = function (e) { trozos.push(e.data); };
        rec.onstop = function () {
          stream.getTracks().forEach(function (tr) { tr.stop(); });
          var blob = new Blob(trozos, { type: rec.mimeType || "audio/webm" });
          var url = URL.createObjectURL(blob);
          var audio = document.createElement("audio"); audio.controls = true; audio.src = url;
          var desc = document.createElement("a"); desc.className = "btn btn-suave"; desc.textContent = t("descargar"); desc.href = url; desc.download = "respuesta-wecelebrate.webm";
          fila.appendChild(audio); fila.appendChild(desc);
          boton.textContent = t("grabar");
        };
        boton.textContent = t("grabando");
        rec.start();
        setTimeout(function () { if (rec.state !== "inactive") rec.stop(); }, 10000);
      }).catch(function () { boton.textContent = t("grabar"); });
    }
    /* --- Recuerdos en flores --- */
    escenaVista.addEventListener("click", function (e) {
      var g = e.target.closest ? e.target.closest("[data-flor]") : null;
      if (!g) return;
      var f = datosExp.flores[parseInt(g.getAttribute("data-flor"), 10)];
      if (!f || !f.memoria) return;
      $("mf-flor").textContent = L(TIPOS_FLOR[f.tipo].n) + " " + nombreColor(f.color, f.tipo);
      $("mf-texto").textContent = f.memoria;
      $("memoria-flotante").hidden = false;
      despues(7000, function () { $("memoria-flotante").hidden = true; });
    });
    $("mf-cerrar").addEventListener("click", function () { $("memoria-flotante").hidden = true; });
    /* --- Botones de la experiencia y del estudio --- */
    $("btn-musica-exp").addEventListener("click", function () {
      if (datosExp.fuente === "spotify" && datosExp.spotify) {
        var slot = exp.querySelector(".spotify-slot"), ifr = slot.querySelector("iframe");
        if (ifr) { slot.dataset.src = ifr.src; ifr.remove(); this.innerHTML = ICONO_OFF; }
        else if (slot.dataset.src) { var nf = document.createElement("iframe"); nf.title = "Spotify"; nf.src = slot.dataset.src; nf.height = datosExp.spotify.tipo === "track" || datosExp.spotify.tipo === "episode" ? 152 : 352; nf.setAttribute("allow", "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"); slot.appendChild(nf); this.innerHTML = ICONO_ON; }
        return;
      }
      if (Musica.tocando) { Musica.parar(); this.innerHTML = ICONO_OFF; }
      else { Musica.iniciar(datosExp.melodia); this.innerHTML = ICONO_ON; }
    });
    $("btn-girar-exp").addEventListener("click", function () {
      var tj = exp.querySelector(".tarjeta");
      var on = tj.classList.toggle("girando");
      datosExp.giro = on;
      this.textContent = on ? t("pararGiro") : t("girar");
      this.setAttribute("aria-pressed", on ? "true" : "false");
    });
    $("btn-repetir").addEventListener("click", function () { Musica.parar(); abrirExperiencia(datosExp, esReceptorExp); });
    $("btn-cerrar-exp").addEventListener("click", cerrarExperiencia);
    $("btn-crear-tuya").addEventListener("click", function () { cerrarExperiencia(); location.href = location.pathname; });
    /* Editar esta tarjeta: se convierte en borrador del estudio y se abre allí
       en el paso de compartir, para cambiar lo que haga falta y reenviarla. */
    $("btn-editar-tarjeta").addEventListener("click", function () {
      var d = datosExp; if (!d) return;
      var inputs = { "in-para": d.para || "", "in-de": d.de || "", "in-mensaje": d.mensaje || "", "in-pregunta": d.pregunta || "", "in-evento": d.evento || "", "in-fecha": d.fecha || "", "in-lugar": d.lugar || "",
        "in-vestimenta": d.vestimenta || "", "in-agenda": d.agenda || "", "in-foto": d.foto || "", "in-playlist": d.playlist || "", "in-apertura": d.apertura || "",
        "in-firmas": (d.firmas || []).join("\n"), "in-canciones": (d.canciones || []).join("\n"), "in-adivina-p": (d.adivina && d.adivina.p) || "", "in-adivina-r": (d.adivina && d.adivina.r) || "",
        juego: d.juego || "ninguno", pistas: d.pistas || [] };
      try { localStorage.setItem(BORRADOR_AUTO_CLAVE, JSON.stringify({ v: 2, guardado: Date.now(), completado: false, estado: d, inputs: inputs, paso: 6, idioma: d.idioma })); } catch (e) {}
      location.href = location.pathname;
    });
    $("btn-ver").addEventListener("click", function () { abrirExperiencia(estado, false); });
    var btnEscuchar = $("btn-escuchar");
    btnEscuchar.addEventListener("click", function () {
      if (Musica.tocando) { Musica.parar(); btnEscuchar.textContent = t("escuchar"); }
      else { Musica.iniciar(estado.melodia); btnEscuchar.textContent = t("parar"); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !exp.hidden && !esReceptorExp) cerrarExperiencia(); });
    /* ================= Arranque: ¿viene una tarjeta en el enlace? ================= */
    (function arranqueRespuesta() {
      var rp = new URLSearchParams(location.search).get("rsvp");
      if (!rp) return;
      try {
        var dato = JSON.parse(LZURL.descomprimir(rp.replace(/^~/, "")));
        if (!dato || !dato.k || ["si", "no", "quizas"].indexOf(dato.r) < 0) return;
        var reg = guardarRespuesta(dato);
        mostrarPanelRespuestas(dato.k, reg, dato);
      } catch (e) {}
    })();
    function mostrarPanelRespuestas(k, reg, nueva) {
      $("estudio").style.display = "none";
      document.body.classList.remove("portada");
      var c = resumenRespuestas(reg);
      var caja = document.createElement("div"); caja.className = "panel-respuestas"; caja.id = "panel-respuestas";
      var et = { si: t("rsvpSi"), no: t("rsvpNo"), quizas: t("rsvpQuizas") };
      var h = '<div class="pr-tarjeta"><p class="pr-eyebrow"></p><h1 class="pr-titulo"></h1><p class="pr-fecha"></p>' +
        '<p class="pr-nueva"></p><div class="pr-totales"><div><b>' + c.si + '</b><span></span></div><div><b>' + c.quizas + '</b><span></span></div><div><b>' + c.no + '</b><span></span></div></div>' +
        '<p class="pr-personas"></p><ul class="pr-lista"></ul><button type="button" class="btn btn-primario pr-volver"></button></div>';
      caja.innerHTML = h;
      caja.querySelector(".pr-eyebrow").textContent = t("respTitulo");
      caja.querySelector(".pr-titulo").textContent = reg.e || t("eventoDefecto");
      caja.querySelector(".pr-fecha").textContent = reg.f ? (fechaLegible(reg.f) || "") : "";
      if (nueva) caja.querySelector(".pr-nueva").textContent = "✓ " + (nueva.n || t("respAnonimo")) + ": " + et[nueva.r] + (nueva.a ? " (+" + nueva.a + ")" : "");
      var sp = caja.querySelectorAll(".pr-totales span"); sp[0].textContent = et.si; sp[1].textContent = et.quizas; sp[2].textContent = et.no;
      caja.querySelector(".pr-personas").textContent = t("respPersonas").replace("{n}", c.personas);
      var ul = caja.querySelector(".pr-lista");
      reg.lista.slice().sort(function (a, b) { return b.t - a.t; }).forEach(function (x) {
        var li = document.createElement("li"); li.className = "pr-" + x.r;
        var b1 = document.createElement("b"); b1.textContent = x.n || t("respAnonimo");
        var s1 = document.createElement("span"); s1.textContent = et[x.r] + (x.a ? " · +" + x.a : "");
        li.appendChild(b1); li.appendChild(s1); ul.appendChild(li);
      });
      var bv = caja.querySelector(".pr-volver"); bv.textContent = t("respVolver");
      bv.addEventListener("click", function () { location.href = location.pathname; });
      document.body.appendChild(caja);
    }
    (function arranque() {
      var c = new URLSearchParams(location.search).get("c");
      if (!c) return;
      try {
        var datos = sanear(decodificar(c));
        idioma = datos.idioma;
        document.documentElement.lang = idioma;
        $("estudio").style.display = "none";
        abrirExperiencia(datos, true);
      } catch (e) { /* Enlace dañado: se muestra el estudio. */ }
    })();
    
