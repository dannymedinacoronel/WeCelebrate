    "use strict";
    /* ============ Inclinación 3D: la tarjeta sigue el dedo o el ratón ============ */
    (function () {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      function inclinar(zona, tarjeta) {
        if (!zona || !tarjeta) return;
        var objetivoX = 0, objetivoY = 0, actualX = 0, actualY = 0, raf = null;
        function bucle() {
          actualX += (objetivoX - actualX) * 0.09;
          actualY += (objetivoY - actualY) * 0.09;
          tarjeta.style.transform = "rotateX(" + actualX.toFixed(2) + "deg) rotateY(" + actualY.toFixed(2) + "deg)";
          if (Math.abs(objetivoX - actualX) > 0.02 || Math.abs(objetivoY - actualY) > 0.02 || objetivoX !== 0 || objetivoY !== 0) raf = requestAnimationFrame(bucle);
          else { raf = null; tarjeta.style.transform = ""; }
        }
        function mover(clientX, clientY) {
          var r = zona.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var nx = (clientX - r.left) / r.width - 0.5, ny = (clientY - r.top) / r.height - 0.5;
          var amp = Math.max(0.25, Math.min(1, 560 / (tarjeta.offsetHeight || 560)));
          objetivoY = Math.max(-9, Math.min(9, nx * 14)) * amp;
          objetivoX = Math.max(-7, Math.min(7, -ny * 11)) * amp;
          if (!raf) raf = requestAnimationFrame(bucle);
        }
        function salir() { objetivoX = 0; objetivoY = 0; if (!raf) raf = requestAnimationFrame(bucle); }
        zona.addEventListener("pointermove", function (e) { mover(e.clientX, e.clientY); });
        zona.addEventListener("pointerleave", salir);
        zona.addEventListener("touchend", salir);
      }
      inclinar(document.getElementById("preview"), document.querySelector("#preview .tarjeta"));
      inclinar(document.getElementById("escena-vista"), document.querySelector("#escena-vista .tarjeta"));
      /* Al mover el móvil, la tarjeta del receptor se inclina con el giroscopio */
      window.addEventListener("deviceorientation", function (e) {
        var expEl = document.getElementById("experiencia");
        if (!expEl || expEl.hidden || e.gamma === null || e.beta === null) return;
        var tj = document.querySelector("#escena-vista .tarjeta");
        if (!tj || tj.classList.contains("girando") || tj.classList.contains("entrada")) return;
        /* Tarjetas altas (invitaciones) se inclinan menos: con 16° se salían por un lado. */
        var amp = Math.max(0.25, Math.min(1, 560 / (tj.offsetHeight || 560)));
        var ry = Math.max(-14, Math.min(14, e.gamma * 0.5)) * amp;
        var rx = Math.max(-10, Math.min(10, (45 - e.beta) * 0.3)) * amp;
        tj.style.transform = "rotateY(" + ry.toFixed(1) + "deg) rotateX(" + rx.toFixed(1) + "deg)";
      });
    })();
    
