    "use strict";
    /* ================= Música: caja de música con WebAudio ================= */
    var MELODIAS = {
      villancico: { tempo: 0.30, notas: [[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,0.5],[64,4],[65,1],[65,1],[65,1.5],[65,0.5],[65,1],[64,1],[64,1],[64,0.5],[64,0.5],[64,1],[62,1],[62,1],[64,1],[62,2],[67,2],[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,0.5],[64,4],[65,1],[65,1],[65,1.5],[65,0.5],[65,1],[64,1],[64,1],[64,0.5],[64,0.5],[64,1],[62,1],[62,1],[64,1],[67,2],[67,2]] },
      vals: { tempo: 0.34, notas: [[60,1],[65,1.5],[65,0.5],[65,1],[69,1],[67,1.5],[65,0.5],[67,1],[69,1],[65,1.5],[65,0.5],[65,1],[69,1],[72,2],[74,1],[74,1.5],[72,0.5],[69,1],[65,1],[67,1.5],[65,0.5],[62,1],[62,1.5],[60,0.5],[62,1],[67,1],[60,3]] },
      romantica: { tempo: 0.40, notas: [[72,0.5],[76,0.5],[79,0.5],[76,0.5],[81,1],[79,0.5],[76,0.5],[74,0.5],[72,0.5],[74,1],[71,1],[72,2],[72,0.5],[76,0.5],[79,0.5],[76,0.5],[84,1],[79,0.5],[81,0.5],[79,0.5],[76,0.5],[77,0.5],[76,0.5],[74,0.5],[74,1],[67,1],[72,2]] },
      caja: { tempo: 0.34, notas: [[84,0.5],[88,0.5],[91,0.5],[88,0.5],[93,1],[91,0.5],[88,0.5],[86,0.5],[84,0.5],[86,1],[83,1],[84,2],[84,0.5],[88,0.5],[91,0.5],[88,0.5],[96,1],[91,0.5],[93,0.5],[91,0.5],[88,0.5],[89,0.5],[88,0.5],[86,0.5],[86,1],[79,1],[84,2]] },
      piano: { tempo: 0.46, notas: [[60,1],[64,1],[67,1],[72,2],[71,1],[67,1],[69,1],[64,1],[62,1],[65,1],[69,1],[72,2],[71,1],[67,1],[64,1],[62,1],[60,3],[59,1],[62,1],[67,1],[71,2],[69,1],[65,1],[67,1],[64,1],[60,4]] },
      celebracion: { tempo: 0.26, notas: [[60,1],[64,1],[67,1],[72,1],[76,1],[72,1],[79,2],[76,1],[74,1],[72,1],[74,1],[76,2],[72,1],[74,1],[76,1],[79,1],[81,1],[79,1],[84,2],[79,1],[76,1],[79,1],[76,1],[74,1],[72,3]] },
      cumpleanos: { tempo: 0.34, notas: [[67,0.75],[67,0.25],[69,1],[67,1],[72,1],[71,2],[67,0.75],[67,0.25],[69,1],[67,1],[74,1],[72,2],[67,0.75],[67,0.25],[79,1],[76,1],[72,1],[71,1],[69,2],[77,0.75],[77,0.25],[76,1],[72,1],[74,1],[72,2]] }
    };
    var Musica = {
      ctx: null, master: null, tocando: false, timer: null, idx: 0, siguiente: 0, clave: "romantica",
      asegurar: function () {
        if (!this.ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ctx.destination); }
        if (this.ctx.state === "suspended") this.ctx.resume();
        return true;
      },
      nota: function (midi, tm, dur) {
        var f = 440 * Math.pow(2, (midi - 69) / 12), yo = this;
        [[1, 0.16], [2, 0.05], [3, 0.018]].forEach(function (par) {
          var o = yo.ctx.createOscillator(), g = yo.ctx.createGain();
          o.type = "sine"; o.frequency.value = f * par[0];
          g.gain.setValueAtTime(0, tm); g.gain.linearRampToValueAtTime(par[1], tm + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, tm + Math.max(dur, 1.1));
          o.connect(g); g.connect(yo.master); o.start(tm); o.stop(tm + Math.max(dur, 1.1) + 0.1);
        });
      },
      programar: function () { var mel = MELODIAS[this.clave] || MELODIAS.romantica; while (this.siguiente < this.ctx.currentTime + 0.3) { var n = mel.notas[this.idx % mel.notas.length]; this.nota(n[0], this.siguiente, n[1] * mel.tempo); this.siguiente += n[1] * mel.tempo; this.idx++; } },
      iniciar: function (clave) { if (!this.asegurar()) return; this.clave = clave || this.clave; if (this.tocando) return; this.tocando = true; this.idx = 0; this.siguiente = this.ctx.currentTime + 0.06; var yo = this; this.timer = setInterval(function () { yo.programar(); }, 110); this.programar(); },
      parar: function () { this.tocando = false; if (this.timer) { clearInterval(this.timer); this.timer = null; } }
    };
    var ICONO_ON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.6 5.4a9 9 0 0 1 0 13.2"/></svg>';
    var ICONO_OFF = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z" fill="currentColor" stroke="none"/><line x1="16" y1="9" x2="22" y2="15"/><line x1="22" y1="9" x2="16" y2="15"/></svg>';

    /* ================= Efectos en canvas ================= */
    var FX = {
      cv: null, ctx: null, tipo: "ninguno", partes: [], mariposas: [], cohetes: [], fijos: [],
      raf: null, ultimo: 0, ultimoCohete: 0, W: 0, H: 0,
      COLORES: ["#e0344c", "#f7b731", "#f48fb1", "#7fb069", "#f6f3ec", "#8e6cc8", "#fb7f67"],
      iniciar: function (canvas) { this.cv = canvas; this.ctx = canvas.getContext("2d"); this.ajustar(); var yo = this; window.addEventListener("resize", function () { yo.ajustar(); }); },
      ajustar: function () { if (!this.cv) return; var dpr = Math.min(window.devicePixelRatio || 1, 2); this.W = window.innerWidth; this.H = window.innerHeight; this.cv.width = this.W * dpr; this.cv.height = this.H * dpr; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); },
      arrancar: function (tipo, extras) {
        this.parar(); this.tipo = tipo; this.extras = extras || [];
        if (!tipo || tipo === "ninguno" || !this.ctx) return;
        var i;
        /* Polvo dorado flotante: da profundidad y brillo a cualquier efecto */
        this.polvo = [];
        for (i = 0; i < 34; i++) this.polvo.push({ x: Math.random() * this.W, y: Math.random() * this.H, r: 0.8 + Math.random() * 2.1, fase: Math.random() * 6.28, vel: 0.14 + Math.random() * 0.3, deriva: (Math.random() - 0.5) * 0.22 });
        /* Capa combinable: efectos extra simultáneos */
        this.capa = [];
        var yo2 = this;
        (this.extras || []).forEach(function (k) {
          var n = k === "brillo" ? 16 : k === "corazones" ? 9 : k === "burbujas" ? 15 : k === "luciernagas" ? 13 : 0, j;
          for (j = 0; j < n; j++) yo2.capa.push({ kind: k, x: Math.random() * yo2.W, y: Math.random() * yo2.H, r: 2 + Math.random() * 6, fase: Math.random() * 6.28, vel: 0.3 + Math.random() * 0.6, deriva: (Math.random() - 0.5) * 0.4 });
        });
        this.mariposasExtra = (this.extras || []).indexOf("mariposas") >= 0 && tipo !== "mariposas";
        if (this.mariposasExtra) for (i = 0; i < 3; i++) this.mariposas.push({ x: Math.random() * this.W, y: this.H * 0.3 + Math.random() * this.H * 0.45, fase: Math.random() * 6.28, vel: 0.25 + Math.random() * 0.3, color: this.COLORES[i % this.COLORES.length], tm: Math.random() * 100 });
        if (tipo === "luciernagas") for (i = 0; i < 26; i++) this.fijos.push({ x: Math.random() * this.W, y: Math.random() * this.H, r: 1.6 + Math.random() * 2.4, fase: Math.random() * 6.28, vel: 0.5 + Math.random() * 1.2, color: "#d8f79a" });
        if (tipo === "aurora") for (i = 0; i < 70; i++) this.fijos.push({ x: Math.random() * this.W, y: Math.random() * this.H * 0.7, r: 0.7 + Math.random() * 1.6, fase: Math.random() * 6.28, vel: 0.3 + Math.random() * 0.9, color: "#ffffff" });
        if (tipo === "mariposas") for (i = 0; i < 5; i++) this.mariposas.push({ x: Math.random() * this.W, y: this.H * 0.25 + Math.random() * this.H * 0.5, fase: Math.random() * 6.28, vel: 0.25 + Math.random() * 0.3, color: this.COLORES[i % this.COLORES.length], tm: Math.random() * 100 });
        if (tipo === "confeti") for (i = 0; i < 70; i++) this.nuevaParte(true);
        if (tipo === "luces" || tipo === "luna") for (i = 0; i < (tipo === "luces" ? 42 : 60); i++) this.fijos.push({ x: Math.random() * this.W, y: Math.random() * this.H, r: tipo === "luces" ? 2 + Math.random() * 5 : 0.8 + Math.random() * 1.8, fase: Math.random() * 6.28, vel: 0.4 + Math.random() * 1.1, color: tipo === "luces" ? ["#ffd76e", "#ffb35c", "#fff3c4", "#f48fb1"][i % 4] : "#ffffff" });
        if (tipo === "velas") for (i = 0; i < 14; i++) this.fijos.push({ x: (i + 0.5) * this.W / 14 + (Math.random() * 14 - 7), y: this.H - 14 - Math.random() * 26, fase: Math.random() * 6.28, vel: 2 + Math.random() * 2.4 });
        this.ultimo = performance.now();
        var yo = this, bucle = function (tm) { yo.paso(tm); if (yo.tipo !== "ninguno") yo.raf = requestAnimationFrame(bucle); };
        this.raf = requestAnimationFrame(bucle);
      },
      parar: function () { this.tipo = "ninguno"; if (this.raf) cancelAnimationFrame(this.raf); this.raf = null; this.partes = []; this.mariposas = []; this.cohetes = []; this.fijos = []; this.polvo = []; this.capa = []; this.extras = []; if (this.ctx) this.ctx.clearRect(0, 0, this.W, this.H); },
      nuevaParte: function (arriba) {
        var tp = this.tipo, W = this.W;
        if (tp === "nieve") this.partes.push({ x: Math.random() * W, y: arriba ? Math.random() * -this.H : -12, r: 1.4 + Math.random() * 2.8, v: 0.35 + Math.random() * 0.8, fase: Math.random() * 6.28, a: 0.35 + Math.random() * 0.5 });
        else if (tp === "petalos") this.partes.push({ x: Math.random() * W, y: arriba ? Math.random() * -this.H : -16, tam: 8 + Math.random() * 9, v: 0.5 + Math.random() * 0.7, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.03, fase: Math.random() * 6.28, giro: Math.random() * 6.28, vg: 0.02 + Math.random() * 0.035, color: ["#f8a9c0", "#f48fb1", "#e87fa2", "#fbc9da", "#e0344c", "#ffffff"][Math.floor(Math.random() * 6)] });
        else if (tp === "corazones") this.partes.push({ x: Math.random() * W, y: this.H + 18, tam: 7 + Math.random() * 9, v: 0.55 + Math.random() * 0.75, fase: Math.random() * 6.28, a: 0.5 + Math.random() * 0.4, color: ["#ff5d7e", "#e0344c", "#f48fb1"][Math.floor(Math.random() * 3)] });
        else if (tp === "confeti") this.partes.push({ x: Math.random() * W, y: arriba ? Math.random() * -this.H : -12, w: 5 + Math.random() * 5, h: 3 + Math.random() * 4, v: 0.9 + Math.random() * 1.3, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.12, fase: Math.random() * 6.28, color: this.COLORES[Math.floor(Math.random() * this.COLORES.length)] });
        else if (tp === "colores") this.partes.push({ x: Math.random() * W, y: this.H * (0.25 + Math.random() * 0.7), r: 14 + Math.random() * 30, vx: (Math.random() - 0.5) * 0.5, vy: -(0.15 + Math.random() * 0.4), vida: 1, color: ["#e0348c", "#f7b731", "#2ea84c", "#2c7be0", "#8e2cc8", "#fb5e2c"][Math.floor(Math.random() * 6)] });
        else if (tp === "burbujas") this.partes.push({ x: Math.random() * W, y: arriba ? Math.random() * this.H : this.H + 18, tam: 5 + Math.random() * 13, v: -(0.5 + Math.random() * 0.9), rot: 0, vr: 0, fase: Math.random() * 6.28 });
        else if (tp === "estrellas") this.partes.push({ x: Math.random() * W * 1.2, y: arriba ? Math.random() * -this.H : -14, tam: 1.4 + Math.random() * 2, v: 2.6 + Math.random() * 2.6, rot: 0, vr: 0, fase: Math.random() * 6.28 });
      },
      paso: function (tm) {
        var ctx = this.ctx, W = this.W, H = this.H, dt = Math.min((tm - this.ultimo) / 16.7, 3);
        this.ultimo = tm; ctx.clearRect(0, 0, W, H);
        var tipo = this.tipo, i, p;
        /* Capa de fondo: polvo dorado con brillo suave, detrás de todo */
        if (this.polvo) for (i = 0; i < this.polvo.length; i++) {
          p = this.polvo[i]; p.fase += 0.015 * dt; p.y -= p.vel * dt; p.x += p.deriva * dt + Math.sin(p.fase) * 0.25;
          if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W; }
          if (p.x < -8) p.x = W + 8; if (p.x > W + 8) p.x = -8;
          ctx.save(); ctx.globalAlpha = 0.22 + 0.4 * Math.abs(Math.sin(p.fase * 1.7)); ctx.fillStyle = "#ffe9a8"; ctx.shadowColor = "#ffd76e"; ctx.shadowBlur = 9;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill(); ctx.restore();
        }
        if (tipo === "nieve" || tipo === "petalos" || tipo === "confeti" || tipo === "colores" || tipo === "burbujas" || tipo === "estrellas") {
          var max = tipo === "nieve" ? 110 : tipo === "petalos" ? 38 : tipo === "confeti" ? 120 : tipo === "burbujas" ? 30 : tipo === "estrellas" ? 42 : 26;
          if (this.partes.length < max && Math.random() < (tipo === "colores" ? 0.2 : 0.35)) this.nuevaParte(false);
          for (i = this.partes.length - 1; i >= 0; i--) {
            p = this.partes[i];
            if (tipo === "colores") {
              p.x += p.vx * dt; p.y += p.vy * dt; p.r += 0.22 * dt; p.vida -= 0.006 * dt;
              if (p.vida <= 0) { this.partes.splice(i, 1); continue; }
              ctx.save(); ctx.globalAlpha = 0.16 * p.vida; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill(); ctx.restore(); continue;
            }
            p.y += p.v * dt; p.fase += 0.012 * dt; p.x += Math.sin(p.fase) * (tipo === "nieve" ? 0.5 : 0.9);
            if (tipo === "estrellas") p.x -= p.v * 0.45 * dt;
            if (p.rot !== undefined) p.rot += p.vr * dt;
            if (p.y > H + 24 || p.y < -34 || p.x < -30) { this.partes.splice(i, 1); continue; }
            if (tipo === "burbujas") {
              ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = 0.75;
              ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.4; ctx.shadowColor = "rgba(160,220,255,0.8)"; ctx.shadowBlur = 7;
              ctx.beginPath(); ctx.arc(0, 0, p.tam, 0, 6.29); ctx.stroke();
              ctx.shadowBlur = 0; ctx.fillStyle = "rgba(255,255,255,0.9)";
              ctx.beginPath(); ctx.arc(-p.tam * 0.35, -p.tam * 0.4, p.tam * 0.2, 0, 6.29); ctx.fill(); ctx.restore(); continue;
            }
            if (tipo === "estrellas") {
              ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = 0.9; ctx.strokeStyle = "#ffeec2"; ctx.lineWidth = p.tam; ctx.lineCap = "round"; ctx.shadowColor = "#ffd76e"; ctx.shadowBlur = 8;
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, -15); ctx.stroke();
              ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, 0, p.tam, 0, 6.29); ctx.fill(); ctx.restore(); continue;
            }
            ctx.save(); ctx.translate(p.x, p.y);
            if (tipo === "nieve") {
              ctx.globalAlpha = p.a; ctx.fillStyle = "#ffffff"; ctx.shadowColor = "#ffffff"; ctx.shadowBlur = 6;
              ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 6.29); ctx.fill();
              if (p.r > 2.6) { ctx.globalAlpha = p.a * (0.35 + 0.4 * Math.abs(Math.sin(p.fase * 2.4))); ctx.fillRect(-0.7, -p.r * 2.1, 1.4, p.r * 4.2); ctx.fillRect(-p.r * 2.1, -0.7, p.r * 4.2, 1.4); }
            }
            else if (tipo === "petalos") {
              p.giro += p.vg * dt;
              ctx.rotate(p.rot); ctx.scale(0.35 + 0.65 * Math.abs(Math.sin(p.giro)), 1);
              ctx.globalAlpha = 0.94; ctx.shadowColor = "rgba(0,0,0,0.25)"; ctx.shadowBlur = 4; ctx.shadowOffsetY = 3;
              var gradP = ctx.createLinearGradient(0, -p.tam, 0, p.tam);
              gradP.addColorStop(0, "#ffffff"); gradP.addColorStop(0.35, p.color); gradP.addColorStop(1, p.color);
              ctx.fillStyle = gradP;
              ctx.beginPath(); ctx.moveTo(0, -p.tam); ctx.bezierCurveTo(p.tam * 0.8, -p.tam * 0.4, p.tam * 0.7, p.tam * 0.6, 0, p.tam); ctx.bezierCurveTo(-p.tam * 0.7, p.tam * 0.6, -p.tam * 0.8, -p.tam * 0.4, 0, -p.tam); ctx.fill();
              ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.globalAlpha = 0.35; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 0.8;
              ctx.beginPath(); ctx.moveTo(0, -p.tam * 0.8); ctx.quadraticCurveTo(p.tam * 0.16, 0, 0, p.tam * 0.8); ctx.stroke();
            }
            else { ctx.rotate(p.rot); ctx.globalAlpha = 0.94; ctx.fillStyle = p.color; ctx.shadowColor = "rgba(0,0,0,0.2)"; ctx.shadowBlur = 3; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * (0.25 + Math.abs(Math.sin(p.fase * 2.2)) * 0.75)); }
            ctx.restore();
          }
        } else if (tipo === "corazones") {
          if (this.partes.length < 18 && Math.random() < 0.06) this.nuevaParte(false);
          for (i = this.partes.length - 1; i >= 0; i--) {
            p = this.partes[i]; p.y -= p.v * dt; p.fase += 0.02 * dt; p.x += Math.sin(p.fase) * 0.7;
            if (p.y < -26) { this.partes.splice(i, 1); continue; }
            ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.tam / 12, p.tam / 12); ctx.globalAlpha = p.a * Math.min(1, (p.y + 26) / 90); ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.moveTo(0, 4); ctx.bezierCurveTo(-7, -3, -3.4, -9, 0, -4.6); ctx.bezierCurveTo(3.4, -9, 7, -3, 0, 4); ctx.fill(); ctx.restore();
          }
        } else if (tipo === "mariposas") {
          this.mariposas.forEach(function (m) {
            m.tm += 0.008 * dt; m.x += Math.sin(m.tm * 0.9 + m.fase) * 0.9 + m.vel; m.y += Math.cos(m.tm * 1.3 + m.fase) * 0.55 - 0.08;
            if (m.x > W + 40) m.x = -40; if (m.y < 30) m.y = 30; if (m.y > H - 30) m.y = H - 30;
            var ala = Math.abs(Math.sin(m.tm * 14)) * 0.75 + 0.25, dir = Math.cos(m.tm * 0.9 + m.fase) >= 0 ? 1 : -1;
            ctx.save(); ctx.translate(m.x, m.y); ctx.scale(dir, 1); ctx.fillStyle = m.color; ctx.globalAlpha = 0.92;
            ctx.save(); ctx.scale(ala, 1); ctx.beginPath(); ctx.ellipse(-8, -3, 9, 6, -0.5, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.ellipse(-6, 5, 6.5, 4.4, 0.5, 0, 6.29); ctx.fill(); ctx.restore();
            ctx.save(); ctx.scale(-ala, 1); ctx.beginPath(); ctx.ellipse(8, -3, 9, 6, 0.5, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.ellipse(6, 5, 6.5, 4.4, -0.5, 0, 6.29); ctx.fill(); ctx.restore();
            ctx.fillStyle = "#3a2c20"; ctx.beginPath(); ctx.ellipse(0, 0, 2, 6.5, 0, 0, 6.29); ctx.fill(); ctx.restore();
          });
        } else if (tipo === "fuegos") {
          if (tm - this.ultimoCohete > 950 && this.cohetes.length < 3) { this.ultimoCohete = tm; this.cohetes.push({ x: W * (0.15 + Math.random() * 0.7), y: H + 6, vy: -(8.5 + Math.random() * 3), destino: H * (0.16 + Math.random() * 0.3), color: this.COLORES[Math.floor(Math.random() * this.COLORES.length)] }); }
          for (i = this.cohetes.length - 1; i >= 0; i--) {
            var c = this.cohetes[i]; c.y += c.vy * dt;
            ctx.save(); ctx.globalAlpha = 0.95; ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(c.x, c.y, 2.4, 0, 6.29); ctx.fill(); ctx.restore();
            if (c.y <= c.destino) { this.cohetes.splice(i, 1); for (var k = 0; k < 46; k++) { var ang = k / 46 * 6.283, vel = 1.4 + Math.random() * 2.6; this.partes.push({ x: c.x, y: c.y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, vida: 1, color: c.color, r: 1.6 + Math.random() * 1.5 }); } }
          }
          for (i = this.partes.length - 1; i >= 0; i--) {
            p = this.partes[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.028 * dt; p.vx *= 0.985; p.vida -= 0.011 * dt;
            if (p.vida <= 0) { this.partes.splice(i, 1); continue; }
            ctx.save(); ctx.globalAlpha = Math.max(p.vida, 0) * (Math.random() < 0.25 ? 0.4 : 1); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill(); ctx.restore();
          }
        } else if (tipo === "luces" || tipo === "luna" || tipo === "luciernagas" || tipo === "aurora") {
          if (tipo === "luna") {
            ctx.save(); ctx.translate(W - 64, 74);
            ctx.fillStyle = "#ffeec2"; ctx.beginPath(); ctx.arc(0, 0, 27, 0, 6.29); ctx.fill();
            ctx.globalCompositeOperation = "destination-out"; ctx.beginPath(); ctx.arc(11, -8, 23, 0, 6.29); ctx.fill();
            ctx.restore();
          }
          this.fijos.forEach(function (f) {
            f.fase += 0.02 * f.vel * dt;
            if (tipo === "luciernagas") { f.x += Math.sin(f.fase * 0.9) * 0.45; f.y += Math.cos(f.fase * 0.7) * 0.3; }
            var a = 0.35 + 0.65 * Math.abs(Math.sin(f.fase));
            ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = f.color;
            if (tipo === "luces" || tipo === "luciernagas") { ctx.shadowColor = f.color; ctx.shadowBlur = 16; }
            ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.29); ctx.fill(); ctx.restore();
          });
        } else if (tipo === "velas") {
          this.fijos.forEach(function (f) {
            f.fase += 0.05 * f.vel * dt;
            var fl = 0.75 + Math.sin(f.fase) * 0.25;
            ctx.save(); ctx.translate(f.x, f.y);
            ctx.fillStyle = "rgba(255,150,50,0.16)"; ctx.beginPath(); ctx.arc(0, 0, 26 * fl, 0, 6.29); ctx.fill();
            ctx.fillStyle = "#ffb35c"; ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 8.5 * fl, 0, 0, 6.29); ctx.fill();
            ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.ellipse(0, 1.5, 2.2, 4.4 * fl, 0, 0, 6.29); ctx.fill();
            ctx.fillStyle = "rgba(240,240,240,0.85)"; ctx.fillRect(-3.4, 7, 6.8, 12);
            ctx.restore();
          });
        }
        /* Mariposas como efecto extra combinado */
        if (this.mariposasExtra && tipo !== "mariposas") {
          this.mariposas.forEach(function (m) {
            m.tm += 0.008 * dt; m.x += Math.sin(m.tm * 0.9 + m.fase) * 0.9 + m.vel; m.y += Math.cos(m.tm * 1.3 + m.fase) * 0.55 - 0.08;
            if (m.x > W + 40) m.x = -40; if (m.y < 30) m.y = 30; if (m.y > H - 30) m.y = H - 30;
            var ala = Math.abs(Math.sin(m.tm * 14)) * 0.75 + 0.25, dir = Math.cos(m.tm * 0.9 + m.fase) >= 0 ? 1 : -1;
            ctx.save(); ctx.translate(m.x, m.y); ctx.scale(dir, 1); ctx.fillStyle = m.color; ctx.globalAlpha = 0.92;
            ctx.save(); ctx.scale(ala, 1); ctx.beginPath(); ctx.ellipse(-8, -3, 9, 6, -0.5, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.ellipse(-6, 5, 6.5, 4.4, 0.5, 0, 6.29); ctx.fill(); ctx.restore();
            ctx.save(); ctx.scale(-ala, 1); ctx.beginPath(); ctx.ellipse(8, -3, 9, 6, 0.5, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.ellipse(6, 5, 6.5, 4.4, -0.5, 0, 6.29); ctx.fill(); ctx.restore();
            ctx.fillStyle = "#3a2c20"; ctx.beginPath(); ctx.ellipse(0, 0, 2, 6.5, 0, 0, 6.29); ctx.fill(); ctx.restore();
          });
        }
        /* Capa combinable: efectos extra a la vez que el principal */
        if (this.capa) for (i = 0; i < this.capa.length; i++) {
          p = this.capa[i]; p.fase += 0.02 * dt;
          if (p.kind === "corazones") { p.y -= p.vel * dt; p.x += Math.sin(p.fase) * 0.6; if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; } }
          else if (p.kind === "burbujas") { p.y -= p.vel * dt; p.x += Math.sin(p.fase) * 0.5; if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; } }
          else { p.x += p.deriva * dt + Math.sin(p.fase) * 0.3; p.y += Math.cos(p.fase * 0.8) * 0.22; if (p.x > W + 14) p.x = -14; if (p.x < -14) p.x = W + 14; }
          ctx.save(); ctx.translate(p.x, p.y);
          if (p.kind === "brillo") {
            var es = 0.4 + 0.6 * Math.abs(Math.sin(p.fase * 1.6));
            ctx.scale(es, es); ctx.rotate(p.fase * 0.4); ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(p.fase * 1.6));
            ctx.fillStyle = "#ffe9a8"; ctx.shadowColor = "#ffd76e"; ctx.shadowBlur = 10;
            ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(1.5, -1.5, 9, 0); ctx.quadraticCurveTo(1.5, 1.5, 0, 9); ctx.quadraticCurveTo(-1.5, 1.5, -9, 0); ctx.quadraticCurveTo(-1.5, -1.5, 0, -9); ctx.fill();
          } else if (p.kind === "corazones") {
            ctx.scale(p.r / 6, p.r / 6); ctx.globalAlpha = 0.55 + 0.3 * Math.sin(p.fase); ctx.fillStyle = "#ff5d7e";
            ctx.beginPath(); ctx.moveTo(0, 4); ctx.bezierCurveTo(-7, -3, -3.4, -9, 0, -4.6); ctx.bezierCurveTo(3.4, -9, 7, -3, 0, 4); ctx.fill();
          } else if (p.kind === "burbujas") {
            ctx.globalAlpha = 0.7; ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.arc(0, 0, p.r + 3, 0, 6.29); ctx.stroke();
            ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.arc(-(p.r + 3) * 0.35, -(p.r + 3) * 0.4, 1.8, 0, 6.29); ctx.fill();
          } else if (p.kind === "luciernagas") {
            ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(p.fase * 1.8)); ctx.fillStyle = "#d8f79a"; ctx.shadowColor = "#b8f060"; ctx.shadowBlur = 14;
            ctx.beginPath(); ctx.arc(0, 0, p.r * 0.45, 0, 6.29); ctx.fill();
          }
          ctx.restore();
        }
        if (this.extras && this.extras.indexOf("rayos") >= 0) {
          ctx.save(); ctx.globalCompositeOperation = "lighter";
          for (i = 0; i < 3; i++) {
            var bx = W * (0.22 + i * 0.28) + Math.sin(tm * 0.0004 + i * 2.1) * 26;
            var gradR = ctx.createLinearGradient(bx, 0, bx + 60, H);
            gradR.addColorStop(0, "rgba(255,240,190,0.20)"); gradR.addColorStop(1, "rgba(255,240,190,0)");
            ctx.fillStyle = gradR;
            ctx.beginPath(); ctx.moveTo(bx - 12, 0); ctx.lineTo(bx + 34, 0); ctx.lineTo(bx + 110, H); ctx.lineTo(bx - 40, H); ctx.closePath(); ctx.fill();
          }
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
    };
    
