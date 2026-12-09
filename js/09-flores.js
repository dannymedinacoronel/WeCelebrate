    "use strict";
    /* Ocasiones con escena 3D propia (personajes y decoración) en la que
       NO aparece el ramo. En ellas configurar rosas no tenía sentido: ahora
       se elige entre «Escena de la ocasión» o «Ramo de flores». */
    var ESCENA_SIN_RAMO = { navidad: "🎄", "sant-esteve": "🎄", reyes: "👑", "semana-santa": "✝️", pascua: "🐣", "san-juan": "🔥", "todos-santos": "🕯️", bautizo: "🕊️", comunion: "🕊️",
      pesaj: "🍷", "rosh-hashana": "🍎", "yom-kipur": "📖", sucot: "🌿", hanukkah: "🕎", ramadan: "🌙", "eid-fitr": "🌙", "eid-adha": "🌙", mawlid: "🕌", "ano-islamico": "🌙",
      diwali: "🪔", holi: "🎨", navratri: "💃", vesak: "🪷", losar: "🏔️", "ano-budista": "💦", vaisakhi: "🌾", gurpurab: "🛕", "ano-chino": "🐉", "ano-lunar": "🏮",
      "medio-otono": "🥮", graduacion: "🎓", jubilacion: "🏖️", anonuevo: "🥂", halloween: "🎃", "dia-muertos": "💀", "dia-trabajo": "🛠️" };
    function tieneEscenaPropia(oc) { return !!ESCENA_SIN_RAMO[oc]; }
    function usaRamo(d) { return !d || !tieneEscenaPropia(d.ocasion) || d.estilo3d === "ramo"; }
    /* ================= Flores ================= */
    var PALETA = {
      "rojo": { base: "#e0344c", oscuro: "#ae1f33", claro: "#f4828f" }, "rosa": { base: "#f48fb1", oscuro: "#dd648c", claro: "#fbc9da" },
      "blanco": { base: "#faf5ec", oscuro: "#ddd0b8", claro: "#ffffff" }, "amarillo": { base: "#f7b731", oscuro: "#d9930d", claro: "#ffd76e" },
      "coral": { base: "#fb7f67", oscuro: "#e0522f", claro: "#ffbda9" }, "naranja": { base: "#f68b2c", oscuro: "#cf6607", claro: "#ffc285" },
      "morado": { base: "#8e6cc8", oscuro: "#68469e", claro: "#bda6e6" }, "lila": { base: "#c3aef0", oscuro: "#9a7bd8", claro: "#e6dbfc" }
    };
    var TIPOS_FLOR = {
      rosa: { colores: ["rojo", "rosa", "blanco", "amarillo", "coral"], fem: [1,0,1,1,1,1],
        n: ["Rosa", "Rose", "Rosa", "Rose", "Rosa", "Rosa"],
        sig: ["Amor, admiración y gratitud", "Love, admiration and gratitude", "Amor, admiració i gratitud", "Amour, admiration et gratitude", "Amor, admiração e gratidão", "Amore, ammirazione e gratitudine"] },
      tulipan: { colores: ["rojo", "rosa", "amarillo", "blanco", "naranja"], fem: [0,0,0,1,0,0],
        n: ["Tulipán", "Tulip", "Tulipa", "Tulipe", "Tulipa", "Tulipano"],
        sig: ["Un amor perfecto y sincero", "A perfect, sincere love", "Un amor perfecte i sincer", "Un amour parfait et sincère", "Um amor perfeito e sincero", "Un amore perfetto e sincero"] },
      girasol: { colores: ["amarillo", "naranja"], fem: [0,0,0,0,0,0],
        n: ["Girasol", "Sunflower", "Gira-sol", "Tournesol", "Girassol", "Girasole"],
        sig: ["Lealtad, energía y días de sol", "Loyalty, energy and sunny days", "Lleialtat, energia i dies de sol", "Loyauté, énergie et jours ensoleillés", "Lealdade, energia e dias de sol", "Lealtà, energia e giorni di sole"] },
      peonia: { colores: ["rosa", "coral", "blanco", "rojo"], fem: [1,0,1,1,1,1],
        n: ["Peonía", "Peony", "Peònia", "Pivoine", "Peónia", "Peonia"],
        sig: ["Prosperidad y buena fortuna", "Prosperity and good fortune", "Prosperitat i bona fortuna", "Prospérité et bonne fortune", "Prosperidade e boa fortuna", "Prosperità e buona fortuna"] },
      lirio: { colores: ["blanco", "rosa", "amarillo", "naranja"], fem: [0,0,0,0,0,0],
        n: ["Lirio", "Lily", "Lliri", "Lys", "Lírio", "Giglio"],
        sig: ["Pureza y renovación", "Purity and renewal", "Puresa i renovació", "Pureté et renouveau", "Pureza e renovação", "Purezza e rinnovamento"] },
      margarita: { colores: ["blanco", "amarillo", "rosa", "lila"], fem: [1,0,1,1,1,1],
        n: ["Margarita", "Daisy", "Margarida", "Marguerite", "Margarida", "Margherita"],
        sig: ["Inocencia y nuevos comienzos", "Innocence and new beginnings", "Innocència i nous començaments", "Innocence et nouveaux départs", "Inocência e novos começos", "Innocenza e nuovi inizi"] },
      lavanda: { colores: ["morado", "lila", "rosa"], fem: [1,0,1,1,1,1],
        n: ["Lavanda", "Lavender", "Espígol", "Lavande", "Lavanda", "Lavanda"],
        sig: ["Calma, devoción y serenidad", "Calm, devotion and serenity", "Calma, devoció i serenitat", "Calme, dévotion et sérénité", "Calma, devoção e serenidade", "Calma, devozione e serenità"] }
    };
    function nombreColor(color, tipoFlor) {
      var fem = tipoFlor && TIPOS_FLOR[tipoFlor] ? TIPOS_FLOR[tipoFlor].fem[LIDX[idioma]] : 0;
      return L(fem ? COLORES_NF[color] : COLORES_N[color]);
    }
    function circulos(n, radio, r, relleno, desfase) {
      var s = "", i, a;
      for (i = 0; i < n; i++) { a = (i * 360 / n + (desfase || 0)) * Math.PI / 180; s += '<circle cx="' + (radio * Math.sin(a)).toFixed(1) + '" cy="' + (-radio * Math.cos(a)).toFixed(1) + '" r="' + r + '" fill="' + relleno + '"/>'; }
      return s;
    }
    function elipses(n, dist, rx, ry, relleno, trazo) {
      var s = "", i;
      for (i = 0; i < n; i++) s += '<g transform="rotate(' + (i * 360 / n) + ')"><ellipse cx="0" cy="' + (-dist) + '" rx="' + rx + '" ry="' + ry + '" fill="' + relleno + '"' + (trazo ? ' stroke="' + trazo + '" stroke-width="0.7"' : '') + '/></g>';
      return s;
    }
    /* Pétalo con volumen: forma de gota curvada, luz en una cara y sombra en la otra */
    function petalo(len, wid, relleno, borde) {
      return '<path d="M0 0 C ' + (-wid) + ' ' + (-len * 0.30) + ', ' + (-wid * 0.72) + ' ' + (-len * 0.78) + ', 0 ' + (-len) + ' C ' + (wid * 0.72) + ' ' + (-len * 0.78) + ', ' + wid + ' ' + (-len * 0.30) + ', 0 0 Z" fill="' + relleno + '"' + (borde ? ' stroke="' + borde + '" stroke-width="0.55"' : '') + '/>' +
        '<path d="M0 ' + (-len * 0.12) + ' C ' + (-wid * 0.42) + ' ' + (-len * 0.38) + ', ' + (-wid * 0.30) + ' ' + (-len * 0.70) + ', 0 ' + (-len * 0.88) + ' C ' + (-wid * 0.05) + ' ' + (-len * 0.62) + ', ' + (-wid * 0.08) + ' ' + (-len * 0.34) + ', 0 ' + (-len * 0.12) + ' Z" fill="#ffffff" opacity="0.20"/>';
    }
    function anillo(n, len, wid, relleno, desfase, borde, escalaY) {
      var s = "", i;
      for (i = 0; i < n; i++) s += '<g transform="rotate(' + (i * 360 / n + (desfase || 0)) + ') scale(1 ' + (escalaY || 1) + ')">' + petalo(len, wid, relleno, borde) + '</g>';
      return s;
    }
    function brillo(cx, cy, r, op) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + (r * 0.62) + '" fill="#ffffff" opacity="' + (op || 0.28) + '" transform="rotate(-24 ' + cx + ' ' + cy + ')"/>'; }
    var CABEZAS = {
      rosa: function (c) {
        return '<circle r="20.5" fill="' + c.oscuro + '" opacity="0.45"/>' +
          anillo(7, 23, 11.5, c.oscuro, 0, c.oscuro) +
          anillo(7, 19.5, 10.5, c.base, 26, c.oscuro) +
          anillo(6, 15, 8.6, c.base, 8, c.oscuro) +
          anillo(5, 11, 6.8, c.claro, 40, c.base) +
          '<circle r="6.8" fill="' + c.base + '"/>' +
          '<path d="M-5.6 0.6 a5.7 5.7 0 1 1 5.7 5.2" fill="none" stroke="' + c.oscuro + '" stroke-width="2.1" stroke-linecap="round"/>' +
          '<path d="M-2.9 0.5 a3 3 0 1 1 3 2.7" fill="none" stroke="' + c.oscuro + '" stroke-width="1.9" stroke-linecap="round"/>' +
          brillo(-7, -9, 5.5, 0.30);
      },
      tulipan: function (c) {
        var p = 'M0 19 C-10 11 -13.5 -5 -8 -18 L0 -10.5 L8 -18 C13.5 -5 10 11 0 19 Z';
        var luz = 'M-1.5 15.5 C-5.5 8 -6.5 -2 -1.8 -12.5 C1 -6 0.5 6 -1.5 15.5 Z';
        return '<g transform="rotate(-30)"><path d="' + p + '" fill="' + c.oscuro + '"/></g>' +
          '<g transform="rotate(30)"><path d="' + p + '" fill="' + c.oscuro + '"/></g>' +
          '<g transform="rotate(-15)"><path d="' + p + '" fill="' + c.base + '" opacity="0.85"/></g>' +
          '<g transform="rotate(15)"><path d="' + p + '" fill="' + c.base + '" opacity="0.85"/></g>' +
          '<path d="' + p + '" fill="' + c.base + '" stroke="' + c.oscuro + '" stroke-width="0.7"/>' +
          '<path d="' + luz + '" fill="' + c.claro + '" opacity="0.75"/>' +
          '<path d="M3.5 16 C6.5 8 6.8 -2 3.8 -11 C7.5 -3 7.6 8 3.5 16 Z" fill="' + c.oscuro + '" opacity="0.28"/>' +
          brillo(-4.5, -6, 3.6, 0.35);
      },
      girasol: function (c) {
        var semillas = "", i, a, rr;
        for (i = 0; i < 19; i++) { a = i * 137.5 * Math.PI / 180; rr = 2.2 + (i % 5) * 1.65; semillas += '<circle cx="' + (rr * Math.sin(a)).toFixed(1) + '" cy="' + (rr * Math.cos(a)).toFixed(1) + '" r="' + (i % 3 ? 1.05 : 1.35) + '" fill="' + (i % 2 ? '#4a2b12' : '#7a4d20') + '"/>'; }
        return anillo(16, 27, 5.6, c.oscuro, 0, c.oscuro) +
          anillo(16, 24, 5.2, c.base, 11, c.oscuro) +
          anillo(12, 18.5, 4.6, c.claro, 5, c.oscuro) +
          '<circle r="11.6" fill="#5d3a1a"/><circle r="9.8" fill="#6e4420"/><circle r="7.4" fill="#8a5a28"/>' + semillas + brillo(-4, -5, 3.4, 0.22);
      },
      peonia: function (c) {
        var est = "", i;
        for (i = 0; i < 7; i++) est += '<circle cx="' + (Math.sin(i * 51.4 * Math.PI / 180) * 3.4).toFixed(1) + '" cy="' + (Math.cos(i * 51.4 * Math.PI / 180) * 3.4).toFixed(1) + '" r="1.15" fill="#f2b63c"/>';
        return '<circle r="20" fill="' + c.oscuro + '" opacity="0.35"/>' +
          anillo(9, 24, 13, c.claro, 0, c.base) +
          anillo(9, 20, 12, c.base, 20, c.oscuro) +
          anillo(7, 15.5, 9.5, c.claro, 10, c.base) +
          anillo(6, 11, 7.4, c.base, 34, c.oscuro) +
          '<circle r="5.2" fill="' + c.oscuro + '"/>' + est + brillo(-8, -10, 6, 0.26);
      },
      lirio: function (c) {
        var p = 'M0 4 C-8.5 -5 -9.5 -21 0 -30 C9.5 -21 8.5 -5 0 4 Z', s = "", i;
        for (i = 0; i < 6; i++) s += '<g transform="rotate(' + (i * 60) + ')"><path d="' + p + '" fill="' + c.base + '" stroke="' + c.oscuro + '" stroke-width="0.7"/><path d="M0 -3 C-1.8 -10 -1.8 -19 0 -26 C1.8 -19 1.8 -10 0 -3 Z" fill="' + c.claro + '" opacity="0.65"/><circle cx="-2.6" cy="-14" r="0.85" fill="' + c.oscuro + '" opacity="0.7"/><circle cx="2.7" cy="-18" r="0.85" fill="' + c.oscuro + '" opacity="0.7"/><circle cx="0.4" cy="-21" r="0.8" fill="' + c.oscuro + '" opacity="0.6"/></g>';
        s += '<g stroke="#7a4d20" stroke-width="1.25" stroke-linecap="round"><line x1="0" y1="0" x2="-7" y2="-12"/><line x1="0" y1="0" x2="0" y2="-14.5"/><line x1="0" y1="0" x2="7" y2="-12"/></g>' +
          '<ellipse cx="-7" cy="-12.6" rx="2.6" ry="1.6" fill="#8a4b16" transform="rotate(-38 -7 -12.6)"/><ellipse cx="0" cy="-15.2" rx="2.6" ry="1.6" fill="#8a4b16"/><ellipse cx="7" cy="-12.6" rx="2.6" ry="1.6" fill="#8a4b16" transform="rotate(38 7 -12.6)"/>' +
          '<circle r="3.1" fill="' + c.oscuro + '"/>' + brillo(-5, -8, 4, 0.25);
        return s;
      },
      margarita: function (c) {
        var puntos = "", i;
        for (i = 0; i < 9; i++) puntos += '<circle cx="' + (Math.sin(i * 137.5 * Math.PI / 180) * (2 + (i % 3) * 1.7)).toFixed(1) + '" cy="' + (Math.cos(i * 137.5 * Math.PI / 180) * (2 + (i % 3) * 1.7)).toFixed(1) + '" r="1" fill="#d9930d"/>';
        return anillo(14, 24, 5, c.oscuro === '#ddd0b8' ? '#efe6d2' : c.base, 0, 'rgba(90,70,20,0.20)') +
          anillo(14, 20.5, 4.6, c.base, 13, 'rgba(90,70,20,0.16)') +
          '<circle r="8.2" fill="#e89b1c"/><circle r="6.6" fill="#f6b73c"/>' + puntos + brillo(-2.8, -3.2, 2.8, 0.4);
      },
      lavanda: function (c) {
        var s = '<path d="M0 10 C-0.8 2 -0.6 -4 0 -8" fill="none" stroke="#4a7d46" stroke-width="2.6" stroke-linecap="round"/>', f, y;
        for (f = 0; f < 6; f++) {
          y = -4 - f * 5.2;
          s += '<g transform="translate(-4.4 ' + y + ') rotate(-16)">' + petalo(10.5, 4.6, f % 2 ? c.base : c.oscuro, c.oscuro) + '</g>';
          s += '<g transform="translate(4.4 ' + (y + 1.4) + ') rotate(16) scale(-1 1)">' + petalo(10.5, 4.6, f % 2 ? c.oscuro : c.base, c.oscuro) + '</g>';
        }
        return s + '<g transform="translate(0 -32)">' + petalo(11.5, 4.8, c.base, c.oscuro) + '</g>' + brillo(-3, -18, 2.6, 0.25);
      }
    };
    function cabezaSVG(tipo, color) { return '<svg viewBox="-36 -40 72 76" width="52" height="54" aria-hidden="true" style="filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))"><g class="petalos">' + CABEZAS[tipo](PALETA[color]) + '</g></svg>'; }
    function florSueltaSVG(tipo, color, ancho) { return '<svg viewBox="-38 -42 76 80" width="' + (ancho || 120) + '" aria-hidden="true" style="filter:drop-shadow(0 8px 12px rgba(0,0,0,.35))"><g class="petalos">' + CABEZAS[tipo](PALETA[color]) + '</g></svg>'; }

    var ENVOLTORIOS = { kraft: { relleno: "#cfa96f", trazo: "#a97f42" }, rosa: { relleno: "#f6c3d6", trazo: "#dd8cae" }, vellum: { relleno: "#f4eee0", trazo: "#c9b992" } };
    var LAZOS = { rojo: { base: "#c22633", oscuro: "#8f1622" }, dorado: { base: "#d9a62e", oscuro: "#a97a14" }, rosa: { base: "#ef7fa8", oscuro: "#cf5583" }, blanco: { base: "#f3ead9", oscuro: "#d3bf96" } };
    var SLOTS = [[52,66,1],[96,52,1.12],[140,52,1.12],[184,66,1],[34,106,1.05],[78,94,1.18],[120,86,1.3],[162,94,1.18],[202,106,1.05],[64,142,1.15],[120,152,1.32],[176,142,1.15]];
    /* ================= Modelos completos (flores + tema + efecto + música) ================= */
    var MODELOS = {
      "jardin-rosas": { n: ["Jardín de rosas", "Rose garden", "Jardí de roses", "Jardin de roses", "Jardim de rosas", "Giardino di rose"], tema: ["linear-gradient(165deg,#274d1e,#4a7d3a 55%,#8e3b52 140%)", "#ffd9e2"], fx: "petalos", mel: "romantica", env: "rosa", lazo: "rosa", marco: "floral", flores: [["rosa","rojo"],["rosa","rosa"],["peonia","rosa"],["rosa","blanco"],["peonia","coral"],["margarita","blanco"],["rosa","rojo"],["rosa","rosa"]] },
      "romantico": { n: ["Romántico", "Romantic", "Romàntic", "Romantique", "Romântico", "Romantico"], tema: ["linear-gradient(165deg,#4a1030,#7d1d4e 55%,#b3541e 145%)", "#ffb3c8"], fx: "corazones", mel: "romantica", env: "rosa", lazo: "rojo", marco: "dorado", flores: [["rosa","rojo"],["rosa","rojo"],["rosa","rosa"],["peonia","rosa"],["rosa","rojo"],["rosa","coral"],["rosa","rojo"]] },
      "navideno": { n: ["Navideño", "Christmas", "Nadalenc", "Noël", "Natal", "Natalizio"], tema: ["linear-gradient(165deg,#0c3828,#14532d 55%,#671818 135%)", "#eec25e"], fx: "nieve", mel: "villancico", env: "kraft", lazo: "rojo", marco: "dorado", flores: [["rosa","rojo"],["rosa","rojo"],["rosa","blanco"],["peonia","rosa"],["rosa","coral"],["margarita","blanco"],["rosa","rojo"],["rosa","blanco"]] },
      "dorado": { n: ["Elegante dorado", "Golden elegant", "Elegant daurat", "Élégant doré", "Elegante dourado", "Elegante dorato"], tema: ["linear-gradient(165deg,#241a08,#4a3510 55%,#7d5a16 140%)", "#ffd76e"], fx: "luces", mel: "vals", env: "vellum", lazo: "dorado", marco: "dorado", flores: [["rosa","blanco"],["peonia","blanco"],["rosa","amarillo"],["lirio","blanco"],["peonia","coral"],["rosa","blanco"],["rosa","amarillo"]] },
      "bosque": { n: ["Bosque encantado", "Enchanted forest", "Bosc encantat", "Forêt enchantée", "Floresta encantada", "Bosco incantato"], tema: ["linear-gradient(165deg,#0d2818,#1d4d2e 55%,#0f3d3a 140%)", "#b8f0c0"], fx: "luciernagas", mel: "piano", env: "kraft", lazo: "blanco", marco: "floral", flores: [["margarita","blanco"],["lavanda","lila"],["margarita","amarillo"],["lirio","blanco"],["lavanda","morado"],["margarita","blanco"],["peonia","blanco"]] },
      "atardecer": { n: ["Atardecer", "Sunset", "Capvespre", "Coucher de soleil", "Pôr do sol", "Tramonto"], tema: ["linear-gradient(165deg,#3d1440,#8e2d5a 50%,#e06a2c 130%)", "#ffc285"], fx: "luces", mel: "piano", env: "rosa", lazo: "dorado", marco: "clasico", flores: [["girasol","amarillo"],["rosa","coral"],["tulipan","naranja"],["rosa","rosa"],["girasol","naranja"],["peonia","coral"],["tulipan","amarillo"]] },
      "estrellas": { n: ["Noche de estrellas", "Starry night", "Nit d'estrelles", "Nuit étoilée", "Noite de estrelas", "Notte di stelle"], tema: ["linear-gradient(165deg,#070d2b,#16265e 55%,#3d2a6e 140%)", "#cfe0ff"], fx: "estrellas", mel: "caja", env: "vellum", lazo: "blanco", marco: "clasico", flores: [["lirio","blanco"],["rosa","blanco"],["margarita","blanco"],["lavanda","lila"],["peonia","blanco"],["rosa","blanco"],["margarita","lila"]] },
      "mar": { n: ["Mar", "Sea", "Mar", "Mer", "Mar", "Mare"], tema: ["linear-gradient(165deg,#07304a,#0f5e7d 55%,#128a7d 140%)", "#a8ecff"], fx: "burbujas", mel: "piano", env: "vellum", lazo: "blanco", marco: "clasico", flores: [["lirio","blanco"],["margarita","blanco"],["rosa","blanco"],["lavanda","lila"],["peonia","blanco"],["margarita","amarillo"],["lirio","rosa"]] },
      "fiesta": { n: ["Fiesta", "Party", "Festa", "Fête", "Festa", "Festa"], tema: ["linear-gradient(165deg,#3a1052,#7d1d7d 50%,#e0344c 140%)", "#ffd76e"], fx: "confeti", mel: "celebracion", env: "rosa", lazo: "dorado", marco: "floral", flores: [["tulipan","rojo"],["rosa","amarillo"],["girasol","amarillo"],["peonia","coral"],["margarita","rosa"],["rosa","coral"],["tulipan","naranja"],["lavanda","morado"]] },
      "boda": { n: ["Boda", "Wedding", "Casament", "Mariage", "Casamento", "Matrimonio"], tema: ["linear-gradient(165deg,#4a4438,#7d7460 55%,#a08c5a 140%)", "#fff3d6"], fx: "petalos", mel: "vals", env: "vellum", lazo: "blanco", marco: "dorado", flores: [["rosa","blanco"],["peonia","blanco"],["lirio","blanco"],["rosa","blanco"],["peonia","rosa"],["rosa","blanco"],["margarita","blanco"]] },
      "cumpleanos": { n: ["Cumpleaños", "Birthday", "Aniversari", "Anniversaire", "Aniversário", "Compleanno"], tema: ["linear-gradient(165deg,#14335e,#1d5c8e 50%,#e08e2c 145%)", "#ffe9a8"], fx: "confeti", mel: "cumpleanos", env: "kraft", lazo: "dorado", marco: "floral", flores: [["girasol","amarillo"],["rosa","rosa"],["tulipan","amarillo"],["margarita","amarillo"],["peonia","coral"],["rosa","amarillo"],["girasol","naranja"]] },
      "valentin": { n: ["San Valentín", "Valentine's", "Sant Valentí", "Saint-Valentin", "São Valentim", "San Valentino"], tema: ["linear-gradient(165deg,#570f24,#93183a 55%,#e0522f 145%)", "#ffc2d1"], fx: "corazones", mel: "romantica", env: "rosa", lazo: "rojo", marco: "dorado", flores: [["rosa","rojo"],["rosa","rojo"],["rosa","rojo"],["peonia","rosa"],["rosa","rojo"],["rosa","rosa"],["rosa","rojo"],["peonia","rojo"]] }
    };
    function floresDeModelo(clave) { return (MODELOS[clave] ? MODELOS[clave].flores : []).map(function (p) { return { tipo: p[0], color: p[1] }; }); }

    /* ================= Fondos: paisajes de arte digital ================= */
    var FONDOS_N = {
      "": ["Automático", "Automatic", "Automàtic", "Automatique", "Automático", "Automatico"],
      atardecer: ["Atardecer", "Sunset", "Capvespre", "Coucher de soleil", "Pôr do sol", "Tramonto"],
      noche: ["Noche estrellada", "Starry night", "Nit estrellada", "Nuit étoilée", "Noite estrelada", "Notte stellata"],
      jardin: ["Jardín al sol", "Sunny garden", "Jardí al sol", "Jardin ensoleillé", "Jardim ao sol", "Giardino al sole"],
      dorado: ["Dorado", "Golden", "Daurat", "Doré", "Dourado", "Dorato"],
      rosa: ["Rosa suave", "Soft pink", "Rosa suau", "Rose doux", "Rosa suave", "Rosa morbido"],
      mar: ["Mar", "Sea", "Mar", "Mer", "Mar", "Mare"],
      bosque: ["Bosque", "Forest", "Bosc", "Forêt", "Floresta", "Bosco"],
      aurora: ["Aurora", "Aurora", "Aurora", "Aurore", "Aurora", "Aurora"]
    };
    var FONDOS = {
      atardecer: { bg: "linear-gradient(178deg,#1d1440 0%,#5c2150 34%,#a03a54 58%,#e06a2c 82%,#f7a83c 100%)", accent: "#ffd9a0" },
      noche: { bg: "linear-gradient(170deg,#04060f 0%,#0a1730 45%,#1b2f57 78%,#274069 100%)", accent: "#cfe0ff" },
      jardin: { bg: "linear-gradient(168deg,#0d2b16 0%,#1d4d2e 48%,#3f7d3a 82%,#6da34a 100%)", accent: "#ffe9a8" },
      dorado: { bg: "linear-gradient(168deg,#171006 0%,#3a2a0c 48%,#7d5a16 85%,#a87e22 100%)", accent: "#ffd76e" },
      rosa: { bg: "linear-gradient(168deg,#33102a 0%,#7d2450 46%,#c65d8a 82%,#e88bb0 100%)", accent: "#ffd9e2" },
      mar: { bg: "linear-gradient(172deg,#032338 0%,#0a4a68 42%,#0f7d8c 78%,#12a58d 100%)", accent: "#a8ecff" },
      bosque: { bg: "linear-gradient(168deg,#061a0d 0%,#0d3320 50%,#14532d 82%,#1d5c3a 100%)", accent: "#b8f0c0" },
      aurora: { bg: "linear-gradient(170deg,#020a14 0%,#082238 46%,#0d3a4a 80%,#12584f 100%)", accent: "#a8ffd9" }
    };
    var FONDO_MODELO = { "jardin-rosas": "jardin", "romantico": "rosa", "navideno": "noche", "dorado": "dorado", "bosque": "bosque", "atardecer": "atardecer", "estrellas": "noche", "mar": "mar", "fiesta": "dorado", "boda": "dorado", "cumpleanos": "atardecer", "valentin": "rosa" };
    var FONDO_OCASION = { "navidad": "noche", "reyes": "noche", "ano-nuevo": "dorado", "sanvalentin": "rosa", "halloween": "noche", "boda": "dorado", "aniversario": "rosa", "cumpleanos": "atardecer", "dia-madre": "jardin", "primavera": "jardin" };
    function fondoDe(d) {
      if (d.fondo && FONDOS[d.fondo]) return d.fondo;
      if (d.modelo && FONDO_MODELO[d.modelo]) return FONDO_MODELO[d.modelo];
      if (d.ocasion && FONDO_OCASION[d.ocasion]) return FONDO_OCASION[d.ocasion];
      return "";
    }

    /* ================= Datos de la tarjeta (v2) ================= */
    /* LZ compacto (algoritmo de lz-string, MIT) con alfabeto de 64 caracteres seguro para URL: A-Z a-z 0-9 - _ */
    var LZURL = (function () {
      var AB = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
      var REV = {}; for (var q = 0; q < AB.length; q++) REV[AB.charAt(q)] = q;
      function comprimir(texto) {
        if (texto == null) return "";
        var bits = 6, i, valor, dic = {}, crear = {}, c = "", wc = "", w = "", ampliar = 2, tamDic = 3, numBits = 2, datos = [], dVal = 0, dPos = 0;
        function escribe(v, n) { for (var k = 0; k < n; k++) { dVal = (dVal << 1) | (v & 1); if (dPos === bits - 1) { dPos = 0; datos.push(AB.charAt(dVal)); dVal = 0; } else dPos++; v = v >> 1; } }
        function emite() {
          if (Object.prototype.hasOwnProperty.call(crear, w)) {
            var cc = w.charCodeAt(0);
            if (cc < 256) { escribe(0, numBits); escribe(cc, 8); } else { escribe(1, numBits); escribe(cc, 16); }
            ampliar--; if (ampliar === 0) { ampliar = Math.pow(2, numBits); numBits++; }
            delete crear[w];
          } else escribe(dic[w], numBits);
          ampliar--; if (ampliar === 0) { ampliar = Math.pow(2, numBits); numBits++; }
        }
        for (i = 0; i < texto.length; i++) {
          c = texto.charAt(i);
          if (!Object.prototype.hasOwnProperty.call(dic, c)) { dic[c] = tamDic++; crear[c] = true; }
          wc = w + c;
          if (Object.prototype.hasOwnProperty.call(dic, wc)) w = wc;
          else { emite(); dic[wc] = tamDic++; w = String(c); }
        }
        if (w !== "") emite();
        escribe(2, numBits);
        while (true) { dVal = (dVal << 1); if (dPos === bits - 1) { datos.push(AB.charAt(dVal)); break; } else dPos++; }
        return datos.join("");
      }
      function descomprimir(cad) {
        if (!cad) return "";
        var bits = 6, reset = 32, longitud = cad.length;
        var dic = [], sig, ampliar = 4, tamDic = 4, numBits = 3, entrada = "", res = [], i, w, c, dato = { val: REV[cad.charAt(0)], pos: reset, idx: 1 };
        function lee(n) {
          var b = 0, pot = 1, max = Math.pow(2, n);
          while (pot !== max) {
            var r = dato.val & dato.pos; dato.pos >>= 1;
            if (dato.pos === 0) { dato.pos = reset; dato.val = REV[cad.charAt(dato.idx++)]; }
            b |= (r > 0 ? 1 : 0) * pot; pot <<= 1;
          }
          return b;
        }
        for (i = 0; i < 3; i++) dic[i] = i;
        switch (lee(2)) { case 0: c = String.fromCharCode(lee(8)); break; case 1: c = String.fromCharCode(lee(16)); break; case 2: return ""; }
        dic[3] = c; w = c; res.push(c);
        while (true) {
          if (dato.idx > longitud) return "";
          switch (c = lee(numBits)) {
            case 0: dic[tamDic++] = String.fromCharCode(lee(8)); c = tamDic - 1; ampliar--; break;
            case 1: dic[tamDic++] = String.fromCharCode(lee(16)); c = tamDic - 1; ampliar--; break;
            case 2: return res.join("");
          }
          if (ampliar === 0) { ampliar = Math.pow(2, numBits); numBits++; }
          if (dic[c]) entrada = dic[c];
          else if (c === tamDic) entrada = w + w.charAt(0);
          else return null;
          res.push(entrada);
          dic[tamDic++] = w + entrada.charAt(0);
          ampliar--; w = entrada;
          if (ampliar === 0) { ampliar = Math.pow(2, numBits); numBits++; }
        }
      }
      return { comprimir: comprimir, descomprimir: descomprimir };
    })();
    /* Enlace corto: se quitan los valores que ya son los de por defecto y se
       comprime con LZ (alfabeto seguro para URL). Prefijo «~». Los enlaces
       antiguos (base64 sin prefijo) se siguen abriendo igual. */
    function compactar(d) {
      try {
        var base = sanear({}), c = {}, k;
        for (k in d) if (Object.prototype.hasOwnProperty.call(d, k) && JSON.stringify(d[k]) !== JSON.stringify(base[k])) c[k] = d[k];
        c.v = d.v;
        if (JSON.stringify(sanear(c)) === JSON.stringify(sanear(d))) return c;
      } catch (e) {}
      return d;
    }
    function codificarB64(d) { var bytes = new TextEncoder().encode(JSON.stringify(d)), bin = "", i; for (i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]); return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
    function codificar(d) {
      if (d && d.adivina && d.adivina.r && String(d.adivina.r).trim()) {
        var r0 = String(d.adivina.r).trim();
        d = JSON.parse(JSON.stringify(d));
        d.adivina = { p: d.adivina.p, h: huellaResp(r0), l: r0.charAt(0).toUpperCase(), n: r0.replace(/\s/g, "").length };
      }
      try { var z = "~" + LZURL.comprimir(JSON.stringify(compactar(d))); if (decodificar(z)) return z; } catch (e) {}
      return codificarB64(d);
    }
    function decodificarB64(tx) { tx = tx.replace(/-/g, "+").replace(/_/g, "/"); while (tx.length % 4) tx += "="; var bin = atob(tx), bytes = new Uint8Array(bin.length), i; for (i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return JSON.parse(new TextDecoder().decode(bytes)); }
    function decodificar(tx) {
      tx = String(tx || "");
      if (tx.charAt(0) === "~") { var js = LZURL.descomprimir(tx.slice(1)); if (!js) throw new Error("enlace dañado"); return JSON.parse(js); }
      return decodificarB64(tx);
    }
    var CUANDOS = ["triste", "llegada", "evento", "ano", "libre"];
    function sanear(d) {
      d = d || {};
      var ok = { v: 2,
        idioma: LANGS.indexOf(d.idioma) >= 0 ? d.idioma : "es",
        modo: ["felicitacion", "invitacion", "pregunta"].indexOf(d.modo) >= 0 ? d.modo : "felicitacion",
        ocasion: OCAS[d.ocasion] ? d.ocasion : "navidad",
        para: String(d.para || "").slice(0, 40), de: String(d.de || "").slice(0, 40),
        mensaje: String(d.mensaje || "").slice(0, 220), pregunta: String(d.pregunta || "").slice(0, 120),
        flores: [], envoltorio: ENVOLTORIOS[d.envoltorio] ? d.envoltorio : "kraft",
        lazo: LAZOS[d.lazo] ? d.lazo : "rojo", marco: MARCO_N[d.marco] ? d.marco : "clasico",
        efecto: EFECTO_N[d.efecto] ? d.efecto : "nieve", musica: d.musica !== false,
        melodia: MELODIA_N[d.melodia] ? d.melodia : (OCAS[d.ocasion] ? OCAS[d.ocasion].mel : "romantica"),
        fuente: d.fuente === "spotify" ? "spotify" : "melodia",
        spotify: (d.spotify && /^(track|album|playlist|episode|show)$/.test(d.spotify.tipo || "") && (/^[A-Za-z0-9]{10,30}$/.test(d.spotify.id || "") || (d.spotify.origen === "itunes" && d.spotify.tipo === "track" && /^https:\/\//.test(d.spotify.preview || "")))) ? { tipo: d.spotify.tipo, id: d.spotify.id || "", titulo: String(d.spotify.titulo || "").slice(0, 80), preview: /^https:\/\//.test(d.spotify.preview || "") ? String(d.spotify.preview).slice(0, 500) : "", img: /^https:\/\//.test(d.spotify.img || "") ? String(d.spotify.img).slice(0, 500) : "", isrc: /^[A-Z0-9]{12}$/.test(d.spotify.isrc || "") ? d.spotify.isrc : "", origen: d.spotify.origen === "itunes" ? "itunes" : "spotify" } : null,
        modelo: MODELOS[d.modelo] ? d.modelo : "",
        fondo: FONDOS[d.fondo] ? d.fondo : "",
        voz: ["romantica", "calida", "elegante"].indexOf(d.voz) >= 0 ? d.voz : "",
        efectoExtra: (Array.isArray(d.efectoExtra) ? d.efectoExtra : []).filter(function (x) { return !!EXTRA_N[x]; }).slice(0, 6),
        giro: d.giro !== false,
        estilo3d: d.estilo3d === "ramo" ? "ramo" : "escena",
        evento: String(d.evento || "").slice(0, 60), fecha: String(d.fecha || "").slice(0, 25), lugar: String(d.lugar || "").slice(0, 80),
        vestimenta: String(d.vestimenta || "").slice(0, 80), agenda: String(d.agenda || "").slice(0, 500),
        foto: /^https?:\/\//i.test(d.foto || "") ? String(d.foto).slice(0, 500) : "", rsvp: d.rsvp !== false,
        playlist: /^https?:\/\//i.test(d.playlist || "") ? String(d.playlist).slice(0, 200) : "",
        apertura: String(d.apertura || "").slice(0, 25),
        firmas: (Array.isArray(d.firmas) ? d.firmas : []).map(function (x) { return String(x).slice(0, 30); }).filter(Boolean).slice(0, 8),
        juego: (typeof JUEGOS !== "undefined" && JUEGOS.indexOf(d.juego) >= 0) ? d.juego : (d.juego === "tesoro" ? "tesoro" : "ninguno"),
        adivina: { p: String((d.adivina && d.adivina.p) || "").slice(0, 120), r: String((d.adivina && d.adivina.r) || "").slice(0, 60), h: String((d.adivina && d.adivina.h) || "").slice(0, 16), l: String((d.adivina && d.adivina.l) || "").slice(0, 1), n: Math.max(0, Math.min(60, parseInt(d.adivina && d.adivina.n, 10) || 0)) },
        pistas: (Array.isArray(d.pistas) ? d.pistas : []).map(function (x) { return String(x).slice(0, 90); }).slice(0, 3),
        cadena: !!d.cadena,
        pasos: (Array.isArray(d.pasos) ? d.pasos : []).slice(0, 5).map(function (p) { return { fecha: String((p && p.fecha) || "").slice(0, 25), tipo: ["flor", "pista", "mensaje", "tarjeta"].indexOf(p && p.tipo) >= 0 ? p.tipo : "mensaje", texto: String((p && p.texto) || "").slice(0, 200) }; }),
        cartas: (Array.isArray(d.cartas) ? d.cartas : []).slice(0, 4).map(function (c) { return { cuando: CUANDOS.indexOf(c && c.cuando) >= 0 ? c.cuando : "libre", texto: String((c && c.texto) || "").slice(0, 300), fecha: String((c && c.fecha) || "").slice(0, 25) }; }).filter(function (c) { return c.texto; }),
        canciones: (Array.isArray(d.canciones) ? d.canciones : []).map(function (x) { return String(x).slice(0, 60); }).filter(Boolean).slice(0, 5)
      };
      (Array.isArray(d.flores) ? d.flores : []).slice(0, 12).forEach(function (f) {
        if (f && TIPOS_FLOR[f.tipo] && PALETA[f.color]) { var nf = { tipo: f.tipo, color: f.color }; if (f.memoria) nf.memoria = String(f.memoria).slice(0, 90); ok.flores.push(nf); }
      });
      return ok;
    }
    function fechaLegible(iso, conHora) {
      if (!iso) return "";
      var f = new Date(iso);
      if (isNaN(f.getTime())) return "";
      var op = { weekday: "long", day: "numeric", month: "long" };
      if (conHora !== false) { op.hour = "2-digit"; op.minute = "2-digit"; }
      return new Intl.DateTimeFormat(LOCALES[idioma], op).format(f);
    }
    function enlaceConfirmar(d) {
      var tx = t("confHola");
      if (d.evento) tx += " · " + d.evento;
      var fl = fechaLegible(d.fecha); if (fl) tx += " (" + fl + ")";
      tx += ". " + t("confGracias");
      return "https://wa.me/?text=" + encodeURIComponent(tx);
    }

    /* ================= Invitación: calendario ICS + RSVP ================= */
    function icsFecha(iso, masHoras) { var f = new Date(iso); if (isNaN(f.getTime())) return ""; if (masHoras) f = new Date(f.getTime() + masHoras * 36e5); function p(n) { return (n < 10 ? "0" : "") + n; } return f.getFullYear() + p(f.getMonth() + 1) + p(f.getDate()) + "T" + p(f.getHours()) + p(f.getMinutes()) + "00"; }
    function icsURL(d) {
      var ini = icsFecha(d.fecha, 0), fin = icsFecha(d.fecha, 2);
      var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//WeCelebrate//ES", "BEGIN:VEVENT", "UID:" + Date.now() + "@wecelebrate", "DTSTAMP:" + icsFecha(new Date().toISOString(), 0), ini ? "DTSTART:" + ini : "", fin ? "DTEND:" + fin : "", "SUMMARY:" + (d.evento || t("eventoDefecto")).replace(/\n/g, " "), d.lugar ? "LOCATION:" + d.lugar.replace(/\n/g, " ") : "", d.mensaje ? "DESCRIPTION:" + d.mensaje.replace(/\n/g, " ") : "", "END:VEVENT", "END:VCALENDAR"].filter(Boolean).join("\r\n");
      return "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
    }
    function rsvpClave(d) { return "wec_rsvp_" + (d.evento + "|" + d.fecha + "|" + d.lugar + "|" + d.para).replace(/[^A-Za-z0-9]+/g, "-").slice(0, 60); }
    function leerRSVP(d) { try { var v = JSON.parse(localStorage.getItem(rsvpClave(d)) || "null"); return v && v.r ? v : null; } catch (e) { return null; } }
    function guardarRSVP(d, r, sel) { try { var prev = leerRSVP(d) || {}; var inN = document.querySelector(".rsvp-nombre"); localStorage.setItem(rsvpClave(d), JSON.stringify({ r: r, a: sel ? parseInt(sel.value, 10) || 0 : 0, n: inN ? inN.value.trim().slice(0, 40) : (prev.n || ""), f: Date.now() })); } catch (e) {} }
    /* Respuestas acumuladas en el móvil de quien invita: cada invitado envía
       por WhatsApp un enlace ?rsvp=…; al abrirlo, la respuesta se guarda en
       la lista de esa invitación. Sin servidor y sin registros. */
    function claveEvento(d) { return "wec_resp_" + huellaResp((d.evento || "") + "|" + (d.fecha || "") + "|" + (d.lugar || "")); }
    function enlaceRespuesta(d, g) {
      var base = location.href.split("?")[0].split("#")[0];
      var dato = { k: claveEvento(d).slice(9), e: String(d.evento || "").slice(0, 60), f: d.fecha || "", n: g.n || "", r: g.r, a: g.a || 0 };
      return base + "?rsvp=~" + LZURL.comprimir(JSON.stringify(dato));
    }
    function leerRespuestas(k) { try { return JSON.parse(localStorage.getItem("wec_resp_" + k) || "null") || { e: "", f: "", lista: [] }; } catch (e) { return { e: "", f: "", lista: [] }; } }
    function guardarRespuesta(dato) {
      var reg = leerRespuestas(dato.k);
      reg.e = dato.e || reg.e; reg.f = dato.f || reg.f;
      var nombre = (dato.n || "").trim().toLowerCase();
      var i = nombre ? reg.lista.findIndex(function (x) { return (x.n || "").trim().toLowerCase() === nombre; }) : -1;
      var fila = { n: dato.n || "", r: dato.r, a: dato.a || 0, t: Date.now() };
      if (i >= 0) reg.lista[i] = fila; else reg.lista.push(fila);
      try { localStorage.setItem("wec_resp_" + dato.k, JSON.stringify(reg)); } catch (e) {}
      return reg;
    }
    function resumenRespuestas(reg) {
      var c = { si: 0, no: 0, quizas: 0, personas: 0 };
      reg.lista.forEach(function (x) { if (c[x.r] !== undefined) c[x.r]++; if (x.r === "si") c.personas += 1 + (x.a || 0); });
      return c;
    }
    function enlaceRSVP(d) {
      var g = leerRSVP(d), tx = t("rsvpMiRespuesta") + ": ";
      if (g) tx += (g.r === "si" ? t("rsvpSi") : g.r === "no" ? t("rsvpNo") : t("rsvpQuizas")) + (g.a ? " · " + t("rsvpAcompanantes") + ": " + g.a : "");
      else tx += t("rsvpTitulo");
      if (g && g.n) tx = g.n + " · " + tx;
      if (d.evento) tx += " · " + d.evento;
      var fl = fechaLegible(d.fecha); if (fl) tx += " (" + fl + ")";
      if (g) tx += "\n" + t("rsvpApuntar") + " " + enlaceRespuesta(d, g);
      return "https://wa.me/?text=" + encodeURIComponent(tx);
    }

    /* ================= Pintar escena ================= */
    function aplicarTema(raiz, d) {
      var oc = OCAS[d.ocasion] || OCAS["navidad"];
      var md = d.modelo && MODELOS[d.modelo] ? MODELOS[d.modelo] : null;
      var fk = fondoDe(d), fd = fk ? FONDOS[fk] : null;
      raiz.style.setProperty("--e-bg", fd ? fd.bg : (md ? md.tema[0] : oc.tema[0]));
      raiz.style.setProperty("--e-accent", fd ? fd.accent : (md ? md.tema[1] : oc.tema[1]));
      raiz.classList.toggle("extra-aurora", (d.efectoExtra || []).indexOf("aurora") >= 0);
      ["atardecer", "noche", "jardin", "dorado", "rosa", "mar", "bosque", "aurora"].forEach(function (k) { raiz.classList.toggle("fondo-" + k, fk === k); });
    }
    function spotifyEmbedURL(sp) { return "https://open.spotify.com/embed/" + sp.tipo + "/" + sp.id + "?utm_source=generator"; }
    function pintarMusica(raiz, d) {
      var slot = raiz.querySelector(".spotify-slot");
      if (slot) {
        /* Con ID de Spotify: reproductor de Spotify. Sin ID (canción de
           iTunes, sin sesión): vista previa de 30 s + enlace a la
           búsqueda de Spotify, para que la tarjeta suene sin login. */
        var clave = d.spotify && d.fuente === "spotify" && d.musica ? (d.spotify.id ? d.spotify.tipo + "/" + d.spotify.id : "itunes:" + (d.spotify.preview || d.spotify.titulo || "")) : "";
        slot.classList.toggle("sp-vivo", !!clave);
        if (slot.dataset.k !== clave) {
          slot.dataset.k = clave;
          slot.innerHTML = "";
          if (d.spotify && d.spotify.id) {
            slot.innerHTML = '<iframe title="Spotify" src="' + spotifyEmbedURL(d.spotify) + '" height="' + (d.spotify.tipo === "track" || d.spotify.tipo === "episode" ? 152 : 352) + '" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>';
          } else if (d.spotify && d.spotify.preview) {
            var au = document.createElement("audio"); au.className = "sp-preview"; au.controls = true; au.preload = "none"; au.src = d.spotify.preview; slot.appendChild(au);
            var lk = document.createElement("a"); lk.className = "sp-preview-link"; lk.href = "https://open.spotify.com/search/" + encodeURIComponent(String(d.spotify.titulo || "").replace(/ — /g, " ")); lk.target = "_blank"; lk.rel = "noopener"; lk.textContent = t("spotifyAbrir"); slot.appendChild(lk);
          }
        }
      }
      var info = raiz.querySelector(".esc-musica-info");
      if (info) {
        if (!d.musica) info.textContent = "";
        else if (d.fuente === "spotify" && d.spotify) info.textContent = "♪ Spotify · " + (d.spotify.titulo || "Spotify");
        else info.textContent = "♪ " + t("melodiaDe") + ": " + L(MELODIA_N[d.melodia] || MELODIA_N.romantica);
      }
    }
    function pintarEscena(raiz, d) {
      aplicarTema(raiz, d);
      var oc = OCAS[d.ocasion] || OCAS["navidad"];
      raiz.querySelector(".esc-saludo").textContent = d.modo === "invitacion" ? t("tienesInvitacion") : L(oc.s);
      raiz.querySelector(".esc-para").textContent = t("para");
      raiz.querySelector(".esc-nombre").textContent = d.para || t("alguienEspecial");
      pintarRamo(raiz, d);
      var tj = raiz.querySelector(".tarjeta");
      tj.className = "tarjeta marco-" + d.marco + (tj.classList.contains("girando") ? " girando" : "") + (tj.classList.contains("entrada") ? " entrada" : "");
      raiz.querySelector(".esc-mensaje").textContent = d.mensaje || "";
      raiz.querySelector(".esc-de").textContent = d.de ? t("deParteDe") + " " + d.de : "";
      var tarj = raiz.querySelector(".tarjeta");
      var firm = tarj.querySelector(".esc-firmas");
      if (d.firmas && d.firmas.length) {
        if (!firm) { firm = document.createElement("div"); firm.className = "esc-firmas"; tarj.appendChild(firm); }
        firm.innerHTML = '<p class="rotulo"></p><div class="nombres"></div>';
        firm.querySelector(".rotulo").textContent = t("firmadoPor");
        var nn = firm.querySelector(".nombres");
        d.firmas.forEach(function (n, i) { var sp = document.createElement("span"); sp.className = "firma"; sp.textContent = n; sp.style.transform = "rotate(" + (i % 2 ? -2.5 : 2) + "deg)"; nn.appendChild(sp); });
        firm.style.display = "";
      } else if (firm) firm.style.display = "none";
      var inv = raiz.querySelector(".esc-invitacion");
      if (d.modo === "invitacion") {
        inv.hidden = false;
        inv.classList.add("inv-premium");
        inv.querySelector(".esc-evento").textContent = d.evento || t("eventoDefecto");
        var fl = fechaLegible(d.fecha);
        inv.querySelector(".esc-cuando").textContent = fl || "";
        inv.querySelector(".esc-cuando").className = "esc-cuando inv-fecha-grande";
        inv.querySelector(".esc-donde").textContent = d.lugar || "";
        inv.querySelector(".esc-donde").className = "esc-donde inv-lugar-grande";
        /* Foto, vestimenta y programa: se reconstruyen solo si cambia el contenido,
           para no perder el estado del RSVP en cada tecla al escribir. */
        var claveInv = [d.evento, d.fecha, d.lugar, d.vestimenta, d.agenda, d.foto, d.playlist].join("|");
        if (inv.dataset.k !== claveInv) {
          inv.dataset.k = claveInv;
          var extra = inv.querySelector(".esc-extra");
          if (!extra) { extra = document.createElement("div"); extra.className = "esc-extra"; inv.appendChild(extra); }
          extra.innerHTML = "";
          if (d.foto) { var im = document.createElement("img"); im.className = "inv-foto"; im.src = d.foto; im.alt = ""; im.loading = "lazy"; im.onerror = function () { im.remove(); }; extra.appendChild(im); }
          if (d.vestimenta) { var dr = document.createElement("p"); dr.className = "inv-dress"; dr.textContent = t("dressCode") + ": " + d.vestimenta; extra.appendChild(dr); }
          if (d.agenda) {
            var ag = document.createElement("div"); ag.className = "inv-agenda";
            var hh = document.createElement("h4"); hh.textContent = t("programa"); ag.appendChild(hh);
            var ul = document.createElement("ul");
            d.agenda.split("\n").map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (linea) {
              var li = document.createElement("li");
              var m = linea.match(/^(\d{1,2}:\d{2})\s*[·\-–]?\s*(.*)$/);
              var b = document.createElement("b"); b.textContent = m ? m[1] : "•";
              var sp = document.createElement("span"); sp.textContent = m ? (m[2] || linea) : linea;
              li.appendChild(b); li.appendChild(sp); ul.appendChild(li);
            });
            ag.appendChild(ul); extra.appendChild(ag);
          }
          var acc = document.createElement("div"); acc.className = "inv-acciones";
          if (d.fecha) { var cal = document.createElement("a"); cal.className = "btn inv-btn-cal"; cal.href = icsURL(d); cal.download = "invitacion.ics"; cal.textContent = "📅 " + t("anadirCalendario"); acc.appendChild(cal); }
          if (d.lugar) { var mp = document.createElement("a"); mp.className = "btn inv-btn-mapa"; mp.target = "_blank"; mp.rel = "noopener"; mp.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(d.lugar); mp.textContent = "📍 " + t("comoLlegar"); acc.appendChild(mp); }
          if (d.playlist) { var pl = document.createElement("a"); pl.className = "btn-mini"; pl.target = "_blank"; pl.rel = "noopener"; pl.href = d.playlist; pl.textContent = t("escucharLista"); acc.appendChild(pl); }
          var cf = document.createElement("a"); cf.className = "btn btn-confirmar"; cf.target = "_blank"; cf.rel = "noopener"; cf.textContent = t("confirmar"); cf.href = enlaceConfirmar(d); acc.appendChild(cf);
          extra.appendChild(acc);
          /* RSVP Sí / No / Quizás: se guarda en este navegador y viaja por WhatsApp. */
          if (d.rsvp !== false) {
            var rv = document.createElement("div"); rv.className = "inv-rsvp";
            var rt = document.createElement("h4"); rt.textContent = t("rsvpTitulo"); rv.appendChild(rt);
            var btns = document.createElement("div"); btns.className = "rsvp-btns";
            var guardado = leerRSVP(d);
            var inNom = document.createElement("input"); inNom.type = "text"; inNom.className = "rsvp-nombre"; inNom.maxLength = 40; inNom.placeholder = t("rsvpTuNombre"); inNom.setAttribute("aria-label", t("rsvpTuNombre")); inNom.autocomplete = "name";
            if (guardado && guardado.n) inNom.value = guardado.n;
            inNom.addEventListener("input", function () { var g3 = leerRSVP(d); if (g3) { guardarRSVP(d, g3.r, rv.querySelector(".rsvp-acomp select")); var env3 = rv.querySelector(".rsvp-enviar"); if (env3) env3.href = enlaceRSVP(d); } });
            rv.appendChild(inNom);
            [["si", t("rsvpSi")], ["no", t("rsvpNo")], ["quizas", t("rsvpQuizas")]].forEach(function (par) {
              var b = document.createElement("button"); b.type = "button"; b.textContent = par[1];
              if (guardado && guardado.r === par[0]) b.classList.add("elegido");
              b.addEventListener("click", function () {
                guardarRSVP(d, par[0], rv.querySelector(".rsvp-acomp select"));
                btns.querySelectorAll("button").forEach(function (x) { x.classList.remove("elegido"); });
                b.classList.add("elegido");
                var g = rv.querySelector(".rsvp-gracias"); if (g) g.textContent = t("rsvpGracias");
                var env = rv.querySelector(".rsvp-enviar"); if (env) env.href = enlaceRSVP(d);
              });
              btns.appendChild(b);
            });
            rv.appendChild(btns);
            var ac = document.createElement("div"); ac.className = "rsvp-acomp";
            var lb = document.createElement("span"); lb.textContent = t("rsvpAcompanantes") + ":"; ac.appendChild(lb);
            var sel = document.createElement("select");
            [0, 1, 2, 3, 4].forEach(function (n) { var op = document.createElement("option"); op.value = String(n); op.textContent = String(n); if (guardado && guardado.a === n) op.selected = true; sel.appendChild(op); });
            sel.addEventListener("change", function () { var g2 = leerRSVP(d); if (g2) guardarRSVP(d, g2.r, sel); });
            ac.appendChild(sel); rv.appendChild(ac);
            var gr = document.createElement("p"); gr.className = "rsvp-gracias"; gr.textContent = guardado ? t("rsvpGracias") : ""; rv.appendChild(gr);
            var env2 = document.createElement("a"); env2.className = "btn btn-wa rsvp-enviar"; env2.target = "_blank"; env2.rel = "noopener"; env2.textContent = t("rsvpEnviar"); env2.href = enlaceRSVP(d); rv.appendChild(env2);
            extra.appendChild(rv);
          }
        } else {
          /* Sin cambios de contenido: solo refrescar el enlace de confirmar. */
          var cf2 = inv.querySelector(".btn-confirmar"); if (cf2) cf2.href = enlaceConfirmar(d);
        }
        pintarCuenta(inv.querySelector(".cuenta"), d.fecha);
      } else inv.hidden = true;
      pintarMusica(raiz, d);
    }
    function pintarCuenta(caja, iso) {
      if (!caja) return;
      var destino = iso ? new Date(iso).getTime() : NaN;
      if (isNaN(destino)) { caja.innerHTML = ""; return; }
      var diff = destino - Date.now();
      function unidad(n, rot) { return '<span class="unidad"><span class="cifra">' + n + '</span><span class="rotulo">' + rot + "</span></span>"; }
      if (diff <= 0) { caja.innerHTML = '<span class="unidad" style="min-width:170px"><span class="cifra" style="font-size:1.15rem">' + t("celebrando") + "</span></span>"; return; }
      caja.innerHTML = unidad(Math.floor(diff / 864e5), t("dias")) + unidad(Math.floor(diff / 36e5) % 24, t("horas")) + unidad(Math.floor(diff / 6e4) % 60, t("minutos")) + unidad(Math.floor(diff / 1e3) % 60, t("segundos"));
    }
    function textoRestante(iso) {
      var diff = new Date(iso).getTime() - Date.now();
      if (diff <= 0) return "";
      var dias = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
      return (dias > 0 ? dias + " " + t("dias") + " " : "") + h + " " + t("horas") + " " + m + " " + t("minutos") + " " + s + " " + t("segundos");
    }
    
