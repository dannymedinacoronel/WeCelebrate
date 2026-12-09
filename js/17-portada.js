      /* Portada estilo Apple: la portada es la entrada; el asistente queda detrás. */
      (function () {
        function entrar() {
          document.body.classList.remove("portada");
          var w = document.getElementById("wizard");
          if (w) w.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        function aPortada() {
          document.body.classList.add("portada");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        var crear = document.getElementById("btn-crear");
        if (crear) crear.addEventListener("click", entrar);
        var ver = document.getElementById("btn-ver-hero");
        if (ver) ver.addEventListener("click", function () { var b = document.getElementById("btn-ver"); if (b) b.click(); });
        var inicio = document.getElementById("btn-inicio");
        if (inicio) inicio.addEventListener("click", aPortada);
      })();
    
