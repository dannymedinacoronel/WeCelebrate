    "use strict";
    /* ================= Reproductor de la canción elegida =================
       Antes la canción de Spotify/iTunes no sonaba sola: había un <audio>
       pequeño al final de la tarjeta, sin reproducir. Ahora:
       - En el estudio, al elegir una canción, suena al momento (30 s).
       - En la tarjeta recibida, empieza a sonar al tocar el sello (es un
         toque del usuario, así que el navegador lo permite) y hay un mini
         reproductor fijo y visible: abajo en el móvil, a la derecha en PC.
       - Si solo hay ID de Spotify (sin vista previa), el mini reproductor
         muestra el reproductor oficial de Spotify para darle al play. */
    var Cancion = (function () {
      var audio = null, meta = null, caja = null, rafId = null;
      function crearAudio() {
        if (!audio) {
          audio = new Audio();
          audio.preload = "auto";
          audio.loop = true;
          audio.addEventListener("play", pintar);
          audio.addEventListener("pause", pintar);
          audio.addEventListener("error", function () { pintar(); });
        }
        return audio;
      }
      function partes(titulo) { var p = String(titulo || "").split(" — "); return { t: p[0] || "Spotify", a: p.slice(1).join(" — ") }; }
      function enlaceSpotify(sp) {
        return sp.id ? "https://open.spotify.com/" + sp.tipo + "/" + sp.id : "https://open.spotify.com/search/" + encodeURIComponent(String(sp.titulo || "").replace(/ — /g, " "));
      }
      function tocar(url) {
        var a = crearAudio();
        if (a.src !== url) { a.src = url; a.currentTime = 0; }
        var p = a.play(); if (p && p.catch) p.catch(function () { pintar(); });
        pintar();
      }
      function pausar() { if (audio) audio.pause(); pintar(); }
      function parar() { if (audio) { audio.pause(); try { audio.currentTime = 0; } catch (e) {} } pintar(); }
      function sonando() { return !!(audio && !audio.paused); }
      /* --- Mini reproductor flotante de la tarjeta recibida --- */
      function montar(sp) {
        meta = sp;
        var exp = document.getElementById("experiencia"); if (!exp) return;
        if (!caja) {
          caja = document.createElement("div"); caja.className = "mini-repro"; caja.id = "mini-repro";
          caja.innerHTML = '<div class="mr-fila"><span class="mr-portada"></span><span class="mr-textos"><b class="mr-titulo"></b><small class="mr-artista"></small></span><button type="button" class="mr-play" aria-label="Play"></button><a class="mr-sp" target="_blank" rel="noopener" aria-label="Spotify"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1db954"/><path d="M6.5 9.4c3.6-1 7.6-.6 10.8 1.2M7.2 12.6c3-.8 6.2-.4 8.8 1M7.9 15.6c2.4-.6 4.8-.3 6.8.8" stroke="#000" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg></a></div><div class="mr-barra"><i></i></div><div class="mr-embed"></div>';
          exp.appendChild(caja);
          caja.querySelector(".mr-play").addEventListener("click", function () {
            if (meta && meta.preview) { if (sonando()) pausar(); else tocar(meta.preview); }
            else { var em = caja.querySelector(".mr-embed"); em.classList.toggle("abierto"); }
          });
        }
        var pt = partes(sp.titulo);
        caja.querySelector(".mr-titulo").textContent = pt.t;
        caja.querySelector(".mr-artista").textContent = pt.a || "Spotify";
        var por = caja.querySelector(".mr-portada"); por.innerHTML = "";
        var img = sp.img || (sp.id && window.__spPortadas ? window.__spPortadas[sp.id] : "");
        if (img) { var im = document.createElement("img"); im.src = img; im.alt = ""; im.onerror = function () { im.remove(); por.textContent = "♪"; }; por.appendChild(im); } else por.textContent = "♪";
        caja.querySelector(".mr-sp").href = enlaceSpotify(sp);
        var em = caja.querySelector(".mr-embed"); em.innerHTML = ""; em.classList.remove("abierto");
        if (!sp.preview && sp.id) {
          var ifr = document.createElement("iframe"); ifr.title = "Spotify"; ifr.loading = "lazy";
          ifr.src = "https://open.spotify.com/embed/" + sp.tipo + "/" + sp.id + "?utm_source=generator&theme=0";
          ifr.height = 80; ifr.setAttribute("allow", "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture");
          em.appendChild(ifr); em.classList.add("abierto");
        }
        caja.hidden = false;
        pintar();
      }
      function ocultar() { if (caja) caja.hidden = true; parar(); }
      function pintar() {
        if (caja) {
          var on = sonando();
          var b = caja.querySelector(".mr-play");
          b.innerHTML = (meta && !meta.preview) ? "♪" : (on ? '<svg viewBox="0 0 24 24" width="20" height="20"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>');
          b.setAttribute("aria-label", on ? "Pausa" : "Play");
          caja.classList.toggle("sonando", on);
        }
        var bm = document.getElementById("btn-musica-exp");
        if (bm && meta && !document.getElementById("experiencia").hidden && typeof ICONO_ON !== "undefined") bm.innerHTML = sonando() ? ICONO_ON : ICONO_OFF;
        if (!rafId && sonando()) rafId = requestAnimationFrame(progreso);
      }
      function progreso() {
        rafId = null;
        if (caja && audio && audio.duration) caja.querySelector(".mr-barra i").style.width = (audio.currentTime / audio.duration * 100).toFixed(1) + "%";
        if (sonando()) rafId = requestAnimationFrame(progreso);
      }
      return { tocar: tocar, pausar: pausar, parar: parar, sonando: sonando, montar: montar, ocultar: ocultar };
    })();
    window.Cancion = Cancion;

    /* ---- Enganches con la experiencia (tarjeta recibida y «Ver cómo se abre») ---- */
    (function () {
      var sello = document.getElementById("sello");
      function tieneCancion() { var d = window.datosExp; return !!(d && d.musica && d.fuente === "spotify" && d.spotify); }
      /* Se registra en fase de captura para que el play ocurra dentro del
         mismo toque del usuario (requisito de iPhone para sonar). */
      if (sello) sello.addEventListener("click", function () {
        if (!tieneCancion()) return;
        var sp = window.datosExp.spotify;
        Cancion.montar(sp);
        if (sp.preview) { try { if (window.Musica && Musica.tocando) Musica.parar(); } catch (e) {} Cancion.tocar(sp.preview); }
      }, true);
      var bm = document.getElementById("btn-musica-exp");
      if (bm) bm.addEventListener("click", function (e) {
        if (!tieneCancion() || !window.datosExp.spotify.preview) return;
        e.stopImmediatePropagation();
        if (Cancion.sonando()) Cancion.pausar(); else Cancion.tocar(window.datosExp.spotify.preview);
      }, true);
      ["btn-cerrar-exp", "btn-repetir", "btn-crear-tuya", "btn-editar-tarjeta"].forEach(function (id) {
        var b = document.getElementById(id); if (b) b.addEventListener("click", function () { Cancion.ocultar(); }, true);
      });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") Cancion.ocultar(); });
    })();
