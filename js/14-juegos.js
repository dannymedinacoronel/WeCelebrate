    "use strict";
    /* ================= Mini-juegos para revelar la tarjeta =================
       Todos pintan dentro de #juego-area y al ganar llaman a ganarJuego(),
       que lanza confeti y abre la escena. Los bucles se paran solos si la
       vista del juego deja de estar visible. */
    (function () {
      var saltarTimer = null;
      function juegoVivo() { return !exp.hidden && !$("juego-vista").hidden; }
      function flores6() {
        var res = [], usados = {};
        (datosExp.flores || []).forEach(function (f) { var k = f.tipo + "|" + f.color; if (!usados[k] && res.length < 6) { usados[k] = 1; res.push({ tipo: f.tipo, color: f.color }); } });
        var tipos = Object.keys(TIPOS_FLOR), ronda = 0;
        while (res.length < 6 && ronda < 6) {
          tipos.forEach(function (tp) { var c = TIPOS_FLOR[tp].colores[ronda]; if (!c || res.length >= 6) return; var k = tp + "|" + c; if (!usados[k]) { usados[k] = 1; res.push({ tipo: tp, color: c }); } });
          ronda++;
        }
        return res;
      }
      function barajar(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
      function florUna() { var fl = datosExp.flores; return (fl && fl.length) ? fl[Math.floor(Math.random() * fl.length)] : { tipo: "rosa", color: "rojo" }; }
      function cabecera(tit, pista, prog) { $("juego-titulo").textContent = tit; $("juego-pista").textContent = pista || ""; $("juego-progreso").textContent = prog || ""; }
      function progreso(tx) { $("juego-progreso").textContent = tx; }
      function vibrar(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
      function confeti(x, y) {
        var capa = $("juego-area"), cols = ["#eec25e", "#f48fb1", "#e0344c", "#8e6cc8", "#7fd3a8", "#fff"];
        for (var i = 0; i < 14; i++) {
          var p = document.createElement("i"); p.className = "jg-chispa";
          var ang = Math.random() * Math.PI * 2, d = 30 + Math.random() * 50;
          p.style.left = x + "px"; p.style.top = y + "px"; p.style.background = cols[i % cols.length];
          p.style.setProperty("--dx", Math.cos(ang) * d + "px"); p.style.setProperty("--dy", Math.sin(ang) * d + "px");
          capa.appendChild(p); (function (el) { setTimeout(function () { el.remove(); }, 700); })(p);
        }
      }
      function puntoEn(el) { var a = $("juego-area").getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - a.left + r.width / 2, r.top - a.top + r.height / 2]; }
      function ganarJuego(texto) {
        if (saltarTimer) { clearTimeout(saltarTimer); saltarTimer = null; }
        var sb = $("juego-saltar"); if (sb) sb.hidden = true;
        $("juego-pista").textContent = texto || (datosExp.juego === "tesoro" ? t("juegoHecho") : t("gGanado"));
        $("juego-area").classList.add("jg-ganado");
        vibrar([30, 40, 60]);
        var a = $("juego-area"); confeti(a.clientWidth / 2, a.clientHeight / 2);
        despues(1300, function () { mostrarEscena(false); });
      }

      /* --- 1. Tesoro: 9 regalos, 3 esconden flor --- */
      function tesoro() {
        cabecera(t("gTesoroT"), datosExp.pistas[0] || t("dTesoro"), "0 / 3 · " + t("encontradas"));
        var area = $("juego-area"), premios = barajar([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3), hallados = 0;
        var tonos = [["#e0344c", "#eec25e"], ["#2f7d5b", "#f4e4b8"], ["#3d5aa8", "#f48fb1"], ["#8e6cc8", "#ffd76e"], ["#f68b2c", "#fff"], ["#1d6f7a", "#fb7f67"]];
        for (var i = 0; i < 9; i++) (function (i) {
          var c = tonos[i % tonos.length], b = document.createElement("button");
          b.type = "button"; b.className = "jg-regalo"; b.style.animationDelay = (i * 60) + "ms";
          b.setAttribute("aria-label", t("gTesoroT") + " " + (i + 1));
          b.innerHTML = '<span class="jg-dentro"></span><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="26" width="48" height="32" rx="4" fill="' + c[0] + '"/><rect x="28" y="26" width="8" height="32" fill="' + c[1] + '"/><g class="jg-tapa"><rect x="4" y="16" width="56" height="12" rx="3" fill="' + c[0] + '" style="filter:brightness(1.12)"/><rect x="28" y="16" width="8" height="12" fill="' + c[1] + '"/><path d="M32 16c-6-10-16-8-14-2 1 3 8 3 14 2Zm0 0c6-10 16-8 14-2-1 3-8 3-14 2Z" fill="' + c[1] + '"/></g></svg>';
          b.addEventListener("click", function () {
            if (b.classList.contains("abierto")) return;
            b.classList.add("abierto");
            var dentro = b.querySelector(".jg-dentro");
            if (premios.indexOf(i) >= 0) {
              var f = florUna(); dentro.innerHTML = cabezaSVG(f.tipo, f.color); b.classList.add("premio");
              hallados++; vibrar(25); var p = puntoEn(b); confeti(p[0], p[1]);
              progreso(hallados + " / 3 · " + t("encontradas"));
              if (hallados >= 3) { area.querySelectorAll(".jg-regalo").forEach(function (x) { x.disabled = true; }); ganarJuego(); }
              else $("juego-pista").textContent = datosExp.pistas[hallados] || t("juegoPistaDefecto");
            } else { dentro.textContent = "✦"; $("juego-pista").textContent = t("gVacio"); }
          });
          area.appendChild(b);
        })(i);
      }

      /* --- 2. Rasca y descubre --- */
      function rasca() {
        cabecera(t("gRascaT"), t("gRascaP"), "0%");
        var area = $("juego-area"), f = florUna();
        var carta = document.createElement("div"); carta.className = "jg-rasca";
        carta.innerHTML = '<div class="jg-rasca-fondo"><div class="jg-rasca-flor">' + florSueltaSVG(f.tipo, f.color, 110) + '</div><p class="jg-rasca-para"></p><p class="jg-rasca-de"></p></div><canvas aria-hidden="true"></canvas>';
        carta.querySelector(".jg-rasca-para").textContent = (datosExp.para || t("paraTi"));
        carta.querySelector(".jg-rasca-de").textContent = datosExp.de ? t("deParteDe") + " " + datosExp.de : L(OCAS[datosExp.ocasion].s);
        area.appendChild(carta);
        var cv = carta.querySelector("canvas"), dpr = Math.min(window.devicePixelRatio || 1, 2);
        var W = carta.clientWidth, H = carta.clientHeight;
        cv.width = W * dpr; cv.height = H * dpr;
        var cx = cv.getContext("2d", { willReadFrequently: true }); cx.scale(dpr, dpr);
        var g = cx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, "#b8892c"); g.addColorStop(.35, "#f3d68a"); g.addColorStop(.6, "#c99a3a"); g.addColorStop(1, "#f7e2a4");
        cx.fillStyle = g; cx.fillRect(0, 0, W, H);
        for (var k = 0; k < 260; k++) { cx.fillStyle = "rgba(255,255,255," + (Math.random() * .25) + ")"; cx.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
        cx.fillStyle = "rgba(70,45,5,.5)"; cx.font = "700 30px Georgia, serif"; cx.textAlign = "center";
        cx.fillText("✦   ✦   ✦", W / 2, H / 2 + 10);
        cx.globalCompositeOperation = "destination-out"; cx.lineCap = "round"; cx.lineJoin = "round"; cx.lineWidth = 42;
        var ant = null, hecho = false, cuenta = 0;
        function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
        function medir() {
          var d = cx.getImageData(0, 0, cv.width, cv.height).data, vacio = 0, n = 0;
          for (var i = 3; i < d.length; i += 4 * 37) { n++; if (d[i] < 40) vacio++; }
          var pct = Math.round(vacio / n * 100); progreso(Math.min(pct, 100) + "%");
          if (pct >= 55 && !hecho) { hecho = true; cv.classList.add("fuera"); ganarJuego(); }
        }
        cv.addEventListener("pointerdown", function (e) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {} ant = pos(e); cx.beginPath(); cx.arc(ant[0], ant[1], 21, 0, 7); cx.fill(); });
        cv.addEventListener("pointermove", function (e) {
          if (!ant || hecho) return; var p = pos(e);
          cx.beginPath(); cx.moveTo(ant[0], ant[1]); cx.lineTo(p[0], p[1]); cx.stroke(); ant = p;
          if (++cuenta % 6 === 0) medir();
        });
        ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { cv.addEventListener(ev, function () { if (ant) { ant = null; medir(); } }); });
      }

      /* --- 3. Memoria --- */
      function memoria() {
        var fl = flores6(), cartas = barajar(fl.concat(fl).map(function (f, i) { return { f: f, id: i % 6 }; }));
        var parejas = 0, movs = 0, abiertas = [], bloqueo = false;
        cabecera(t("gMemoriaT"), t("gMemoriaP"), "0 / 6 · " + t("gParejas"));
        var area = $("juego-area");
        cartas.forEach(function (c, i) {
          var b = document.createElement("button"); b.type = "button"; b.className = "jg-carta"; b.style.animationDelay = (i * 40) + "ms";
          b.setAttribute("aria-label", t("gMemoriaP"));
          b.innerHTML = '<span class="jg-cara jg-dorso"></span><span class="jg-cara jg-frente">' + cabezaSVG(c.f.tipo, c.f.color) + '</span>';
          b.addEventListener("click", function () {
            if (bloqueo || b.classList.contains("girada")) return;
            b.classList.add("girada"); abiertas.push({ b: b, c: c });
            if (abiertas.length < 2) return;
            movs++; var a1 = abiertas[0], a2 = abiertas[1]; abiertas = [];
            if (a1.c.id === a2.c.id) {
              parejas++; a1.b.classList.add("ok"); a2.b.classList.add("ok"); vibrar(20);
              var p = puntoEn(a2.b); confeti(p[0], p[1]);
              progreso(parejas + " / 6 · " + t("gParejas") + " · " + movs + " " + t("gMovs"));
              if (parejas >= 6) ganarJuego();
            } else {
              bloqueo = true; progreso(parejas + " / 6 · " + t("gParejas") + " · " + movs + " " + t("gMovs"));
              setTimeout(function () { a1.b.classList.remove("girada"); a2.b.classList.remove("girada"); bloqueo = false; }, 750);
            }
          });
          area.appendChild(b);
        });
      }

      /* --- 4 y 7. Globos que suben / corazones que caen --- */
      function flotantes(modo) {
        var meta = modo === "globos" ? 8 : 10, hechos = 0, area = $("juego-area"), objs = [], ult = performance.now();
        var etiqueta = modo === "globos" ? t("gGlobos") : t("gCorazones");
        cabecera(modo === "globos" ? t("gGlobosT") : t("gAtrapaT"), modo === "globos" ? t("gGlobosP") : t("gAtrapaP"), "0 / " + meta + " · " + etiqueta);
        var cols = ["#e0344c", "#f48fb1", "#eec25e", "#8e6cc8", "#4aa3df", "#fb7f67", "#7fd3a8"];
        function svg(col) {
          if (modo === "globos") return '<svg viewBox="0 0 50 80" aria-hidden="true"><path d="M25 52 C10 50 2 36 2 24 2 10 12 2 25 2s23 8 23 22c0 12-8 26-23 28Z" fill="' + col + '"/><ellipse cx="17" cy="16" rx="5" ry="8" fill="#fff" opacity=".35"/><path d="M22 52h6l-3 5Z" fill="' + col + '"/><path d="M25 57c-4 7 4 12 0 22" stroke="rgba(255,255,255,.7)" stroke-width="1.4" fill="none"/></svg>';
          return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.6-4.9-10.1-9.3C.4 8.5 2.4 4.5 6.1 4.5c2.2 0 3.7 1.2 5.9 3.4 2.2-2.2 3.7-3.4 5.9-3.4 3.7 0 5.7 4 4.2 7.2C19.6 16.1 12 21 12 21Z" fill="' + col + '"/><ellipse cx="7.5" cy="9" rx="2" ry="2.8" fill="#fff" opacity=".35"/></svg>';
        }
        function colocar(o, inicial) {
          var W = area.clientWidth, H = area.clientHeight;
          o.x = 8 + Math.random() * (W - 70); o.fase = Math.random() * 6;
          o.v = (modo === "globos" ? 55 : 70) + Math.random() * 45 + hechos * 4;
          if (modo === "globos") o.y = inicial ? H * .35 + Math.random() * H * .75 : H + 10; else o.y = inicial ? Math.random() * H * .5 - 60 : -70;
          var col = cols[Math.floor(Math.random() * cols.length)]; o.el.innerHTML = svg(col); o.el.className = "jg-flota jg-" + modo; o.vivo = true;
        }
        for (var i = 0; i < 5; i++) (function () {
          var o = { el: document.createElement("button") }; o.el.type = "button"; o.el.setAttribute("aria-label", etiqueta);
          o.el.addEventListener("pointerdown", function (e) {
            e.preventDefault(); if (!o.vivo || hechos >= meta) return;
            o.vivo = false; hechos++; o.el.classList.add("pum"); vibrar(18);
            var p = puntoEn(o.el); confeti(p[0], p[1]);
            progreso(hechos + " / " + meta + " · " + etiqueta);
            if (hechos >= meta) { objs.forEach(function (x) { x.vivo = false; x.el.classList.add("pum"); }); ganarJuego(); return; }
            setTimeout(function () { if (juegoVivo()) colocar(o, false); }, 380);
          });
          area.appendChild(o.el); colocar(o, true); objs.push(o);
        })();
        function bucle(ahora) {
          if (!juegoVivo() || hechos >= meta) return;
          var dt = Math.min((ahora - ult) / 1000, .05); ult = ahora;
          var H = area.clientHeight;
          objs.forEach(function (o) {
            if (!o.vivo) return;
            o.fase += dt * 2; o.y += (modo === "globos" ? -1 : 1) * o.v * dt;
            if ((modo === "globos" && o.y < -90) || (modo !== "globos" && o.y > H + 10)) colocar(o, false);
            o.el.style.transform = "translate(" + (o.x + Math.sin(o.fase) * 12).toFixed(1) + "px," + o.y.toFixed(1) + "px) rotate(" + (Math.sin(o.fase) * 8).toFixed(1) + "deg)";
          });
          requestAnimationFrame(bucle);
        }
        requestAnimationFrame(bucle);
      }

      /* --- 5. Puzle 3×3: tocar dos piezas para intercambiarlas --- */
      function puzzle() {
        cabecera(t("gPuzzleT"), t("gPuzzleP"), "0 " + t("gMovs"));
        var f = florUna(), pal = PALETA[f.color] || PALETA.rojo, nombre = (datosExp.para || t("paraTi")).slice(0, 18);
        var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
        var img = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><radialGradient id="g" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="' + pal.claro + '"/><stop offset=".6" stop-color="' + pal.base + '"/><stop offset="1" stop-color="' + pal.oscuro + '"/></radialGradient></defs><rect width="300" height="300" fill="url(#g)"/>' +
          '<g opacity=".25" fill="#fff"><circle cx="40" cy="50" r="18"/><circle cx="265" cy="70" r="26"/><circle cx="250" cy="250" r="14"/><circle cx="50" cy="240" r="22"/></g>' +
          '<g transform="translate(150 128) scale(1.9)">' + florSueltaSVG(f.tipo, f.color, 100).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") + '</g>' +
          '<text x="150" y="268" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="30" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="1">' + esc(nombre) + '</text></svg>';
        var url = "url(\"data:image/svg+xml;charset=utf-8," + encodeURIComponent(img) + "\")";
        var orden = [0, 1, 2, 3, 4, 5, 6, 7, 8];
        do { barajar(orden); } while (orden.every(function (v, i) { return v === i; }) || orden.filter(function (v, i) { return v === i; }).length > 2);
        var area = $("juego-area"), tablero = document.createElement("div"); tablero.className = "jg-puzle"; area.appendChild(tablero);
        var sel = -1, movs = 0;
        function pintar() {
          tablero.innerHTML = "";
          orden.forEach(function (pieza, pos) {
            var b = document.createElement("button"); b.type = "button"; b.className = "jg-pieza" + (pos === sel ? " sel" : "") + (pieza === pos ? " bien" : "");
            b.style.backgroundImage = url; b.style.backgroundPosition = (pieza % 3) * 50 + "% " + Math.floor(pieza / 3) * 50 + "%";
            b.setAttribute("aria-label", (pos + 1) + "");
            b.addEventListener("click", function () {
              if (sel < 0) { sel = pos; pintar(); return; }
              if (sel !== pos) { var x = orden[sel]; orden[sel] = orden[pos]; orden[pos] = x; movs++; vibrar(12); }
              sel = -1; pintar(); progreso(movs + " " + t("gMovs"));
              if (orden.every(function (v, i) { return v === i; })) { tablero.classList.add("completo"); tablero.querySelectorAll("button").forEach(function (x) { x.disabled = true; }); ganarJuego(); }
            });
            tablero.appendChild(b);
          });
        }
        pintar();
      }

      /* --- 6. Pregunta secreta --- */
      function normalizar(s) { return normalizarResp(s); }
      function adivina() {
        var ad = datosExp.adivina || { p: "", r: "" };
        if (!normalizar(ad.r) && !ad.h) { mostrarEscena(false); return; }
        cabecera(t("gAdivinaT"), "", "");
        var area = $("juego-area"), fallos = 0;
        var caja = document.createElement("form"); caja.className = "jg-adivina"; caja.setAttribute("autocomplete", "off");
        caja.innerHTML = '<p class="jg-preg"></p><input class="jg-resp" type="text" maxlength="60" enterkeyhint="done" /><button type="submit" class="jg-btn"></button><p class="jg-aviso" aria-live="polite"></p><button type="button" class="jg-btn jg-btn-sec" hidden></button>';
        caja.querySelector(".jg-preg").textContent = ad.p || t("adivinaPPh");
        var inp = caja.querySelector(".jg-resp"); inp.placeholder = t("gRespuestaPh"); inp.setAttribute("aria-label", t("gRespuestaPh"));
        caja.querySelector(".jg-btn").textContent = t("gComprobar");
        var igual = caja.querySelector(".jg-btn-sec"); igual.textContent = t("gAbrirIgual");
        igual.addEventListener("click", function () { ganarJuego(); });
        caja.addEventListener("submit", function (e) {
          e.preventDefault();
          var r = normalizar(ad.r), v = normalizar(inp.value); if (!v) return;
          var acierto = ad.h ? huellaResp(inp.value) === ad.h : (v === r || (r.length > 4 && v.indexOf(r) >= 0) || (r.replace(/ /g, "") === v.replace(/ /g, "")));
          if (acierto) {
            caja.querySelector(".jg-aviso").textContent = t("gBien"); inp.disabled = true; caja.classList.add("ok"); ganarJuego(t("gBien") + " " + t("gGanado"));
            return;
          }
          fallos++; caja.classList.remove("mal"); void caja.offsetWidth; caja.classList.add("mal"); vibrar([40, 30, 40]);
          var aviso = t("gFallo");
          if (fallos >= 3) aviso = t("gPista").replace("{l}", ad.l || ad.r.trim().charAt(0).toUpperCase()).replace("{n}", ad.n || ad.r.trim().replace(/\s/g, "").length);
          caja.querySelector(".jg-aviso").textContent = aviso;
          if (fallos >= 5) igual.hidden = false;
          inp.select();
        });
        area.appendChild(caja);
        setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 400);
      }

      var MOTORES = { tesoro: tesoro, rasca: rasca, memoria: memoria, globos: function () { flotantes("globos"); }, atrapa: function () { flotantes("atrapa"); }, puzzle: puzzle, adivina: adivina };
      window.mostrarJuego = function () {
        mostrarVista("juego-vista");
        var area = $("juego-area"); area.innerHTML = ""; area.className = "juego-area ja-" + datosExp.juego;
        var motor = MOTORES[datosExp.juego] || tesoro;
        var sb = $("juego-saltar");
        if (!sb) { sb = document.createElement("button"); sb.type = "button"; sb.id = "juego-saltar"; sb.className = "jg-saltar"; $("juego-vista").appendChild(sb); sb.addEventListener("click", function () { if (saltarTimer) clearTimeout(saltarTimer); sb.hidden = true; mostrarEscena(false); }); }
        sb.textContent = t("gSaltar"); sb.hidden = true;
        if (saltarTimer) clearTimeout(saltarTimer);
        if (datosExp.juego !== "adivina") saltarTimer = setTimeout(function () { if (juegoVivo()) sb.hidden = false; }, 35000);
        motor();
        FX.arrancar(datosExp.efecto, datosExp.efectoExtra);
      };
    })();
    
