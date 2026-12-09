    "use strict";
    /* ================= Todo en una: ramo 3D a pantalla completa + minitutorial guiado ================= */
    (function () {
      var $ = function (id) { return document.getElementById(id); };
      function L6(arr) { return (typeof L === "function") ? L(arr) : arr[0]; }
      var TXT = {
        comoSeHace: ["¿Cómo se hace?", "How does it work?", "Com es fa?", "Comment ça marche ?", "Como se faz?", "Come si fa?"],
        verGrande: ["Ver el ramo 3D en grande", "See the 3D bouquet full-screen", "Veure el ram 3D en gran", "Voir le bouquet 3D en grand", "Ver o ramo 3D em grande", "Vedi il bouquet 3D a tutto schermo"],
        saltar: ["Saltar", "Skip", "Salta", "Passer", "Saltar", "Salta"],
        atras: ["Atrás", "Back", "Enrere", "Retour", "Atrás", "Indietro"],
        siguiente: ["Siguiente", "Next", "Següent", "Suivant", "Seguinte", "Avanti"],
        empezar: ["Empezar a crear", "Start creating", "Començar a crear", "Commencer à créer", "Começar a criar", "Inizia a creare"],
        paso: ["Paso", "Step", "Pas", "Étape", "Passo", "Passo"],
        de: ["de", "of", "de", "sur", "de", "di"],
        listo: ["¡Listo!", "Done!", "Fet!", "Terminé !", "Pronto!", "Fatto!"]
      };
      var PASOS_TUT = [
        { foco: "catalogo", ir: 1,
          titulo: ["Elige la ocasión", "Pick the occasion", "Tria l'ocasió", "Choisissez l'occasion", "Escolhe a ocasião", "Scegli l'occasione"],
          texto: ["Hay 48 celebraciones de todo el año y de muchas culturas. Toca una y la tarjeta adopta su saludo, su sello y su ramo típico. Todo se ve al momento en la vista previa en vivo.",
                  "There are 48 celebrations from all year round and many cultures. Tap one and the card takes its greeting, its seal and its typical bouquet. Everything updates live in the preview.",
                  "Hi ha 48 celebracions de tot l'any i de moltes cultures. Toca'n una i la targeta adopta la seva salutació, el seu segell i el seu ram típic. Tot es veu a l'instant a la vista prèvia en directe.",
                  "Il y a 48 fêtes de toute l'année et de nombreuses cultures. Touchez-en une et la carte adopte son message, son sceau et son bouquet typique. Tout se voit aussitôt dans l'aperçu en direct.",
                  "Há 48 celebrações de todo o ano e de muitas culturas. Toca numa e o cartão adota a sua saudação, o seu selo e o seu ramo típico. Tudo se vê no momento na pré-visualização ao vivo.",
                  "Ci sono 48 celebrazioni da tutto l'anno e da molte culture. Toccane una e la cartolina adotta il suo saluto, il suo sigillo e il suo bouquet tipico. Tutto si vede subito nell'anteprima dal vivo."] },
        { foco: "panel-presentacion", ir: 2,
          titulo: ["Elige el modelo y el fondo", "Pick a look and a background", "Tria el model i el fons", "Choisissez le modèle et le fond", "Escolhe o modelo e o fundo", "Scegli modello e sfondo"],
          texto: ["Cada modelo lo deja todo bonito en 1 clic: flores, colores, luz, efecto y música. Y en «Ambiente», justo debajo, eliges el fondo de la escena: atardecer, noche de estrellas, jardín, mar, aurora… Después puedes cambiar lo que quieras, pieza a pieza.",
                  "Each look makes everything beautiful in 1 click: flowers, colours, light, effect and music. And under “Atmosphere”, right below, you pick the scene background: sunset, starry night, garden, sea, aurora… Afterwards you can change anything, piece by piece.",
                  "Cada model ho deixa tot bonic en 1 clic: flors, colors, llum, efecte i música. I a «Ambient», just a sota, tries el fons de l'escena: capvespre, nit d'estrelles, jardí, mar, aurora… Després pots canviar el que vulguis, peça a peça.",
                  "Chaque modèle rend tout joli en 1 clic : fleurs, couleurs, lumière, effet et musique. Et dans « Ambiance », juste en dessous, vous choisissez le fond de la scène : coucher de soleil, nuit étoilée, jardin, mer, aurore… Ensuite, vous pouvez tout modifier, pièce par pièce.",
                  "Cada modelo deixa tudo bonito em 1 clique: flores, cores, luz, efeito e música. E em «Ambiente», logo abaixo, escolhes o fundo da cena: pôr do sol, noite de estrelas, jardim, mar, aurora… Depois podes mudar o que quiseres, peça a peça.",
                  "Ogni modello rende tutto bello in 1 clic: fiori, colori, luce, effetto e musica. E in «Atmosfera», subito sotto, scegli lo sfondo della scena: tramonto, notte stellata, giardino, mare, aurora… Poi puoi cambiare tutto, pezzo per pezzo."] },
        { foco: "panel-ramo", ir: 2,
          titulo: ["Monta tu ramo 3D", "Build your 3D bouquet", "Munta el teu ram 3D", "Composez votre bouquet 3D", "Monta o teu ramo 3D", "Crea il tuo bouquet 3D"],
          texto: ["Toca «+ Añadir» para poner flores (hasta 12) y el color de cada una; cada flor esconde un significado y puede guardar un recuerdo dentro. El ramo es 3D de verdad: gíralo con el dedo en la vista previa y prueba las cámaras —macro, lateral, desde arriba o el recorrido cine— con los botones bajo la tarjeta.",
                  "Tap “+ Add” to add flowers (up to 12) and pick each one's colour; every flower hides a meaning and can keep a memory inside. The bouquet is real 3D: spin it with your finger in the preview and try the cameras —macro, side, from above or the cinematic tour— with the buttons under the card.",
                  "Toca «+ Afegeix» per posar flors (fins a 12) i el color de cadascuna; cada flor amaga un significat i pot guardar un record dins. El ram és 3D de debò: gira'l amb el dit a la vista prèvia i prova les càmeres —macro, lateral, des de dalt o el recorregut de cinema— amb els botons sota la targeta.",
                  "Touchez « + Ajouter » pour ajouter des fleurs (jusqu'à 12) et choisir la couleur de chacune ; chaque fleur cache une signification et peut garder un souvenir. Le bouquet est en vraie 3D : faites-le tourner du doigt dans l'aperçu et essayez les caméras —macro, côté, du dessus ou la visite cinéma— avec les boutons sous la carte.",
                  "Toca em «+ Adicionar» para pôr flores (até 12) e a cor de cada uma; cada flor esconde um significado e pode guardar uma memória. O ramo é 3D a sério: gira-o com o dedo na pré-visualização e experimenta as câmaras —macro, lateral, de cima ou o percurso de cinema— com os botões sob o cartão.",
                  "Tocca «+ Aggiungi» per aggiungere fiori (fino a 12) e il colore di ciascuno; ogni fiore nasconde un significato e può custodire un ricordo. Il bouquet è vero 3D: ruotalo con il dito nell'anteprima e prova le fotocamere —macro, laterale, dall'alto o il tour cinematografico— con i pulsanti sotto la cartolina."] },
        { foco: "in-mensaje", ir: 3,
          titulo: ["Escribe la dedicatoria", "Write the dedication", "Escriu la dedicatòria", "Écrivez la dédicace", "Escreve a dedicatória", "Scrivi la dedica"],
          texto: ["Para quién, de parte de quién y tu mensaje. Si te quedas en blanco, toca una frase de ejemplo y adáptala a tu gusto. Al abrir la tarjeta, el mensaje aparece escrito a mano, letra a letra.",
                  "Who it is for, who it is from, and your message. If you get stuck, tap an example phrase and make it yours. When the card opens, the message appears handwritten, letter by letter.",
                  "Per a qui, de part de qui i el teu missatge. Si et quedes en blanc, toca una frase d'exemple i adapta-la al teu gust. En obrir la targeta, el missatge apareix escrit a mà, lletra a lletra.",
                  "Pour qui, de la part de qui, et votre message. Si vous séchez, touchez une phrase d'exemple et adaptez-la. À l'ouverture, le message apparaît écrit à la main, lettre par lettre.",
                  "Para quem, de quem, e a tua mensagem. Se ficares em branco, toca numa frase de exemplo e adapta-a ao teu gosto. Ao abrir o cartão, a mensagem aparece escrita à mão, letra a letra.",
                  "Per chi, da parte di chi, e il tuo messaggio. Se resti senza parole, tocca una frase di esempio e adattala. All'apertura, il messaggio appare scritto a mano, lettera per lettera."] },
        { foco: "panel-ambiente", ir: 4,
          titulo: ["Elige música y narración", "Choose music and narration", "Tria música i narració", "Choisissez musique et narration", "Escolhe música e narração", "Scegli musica e narrazione"],
          texto: ["Una melodía de caja de música, tu canción de Spotify pegando el enlace, o las populares de 1 clic. Y si eliges una voz, la tarjeta leerá la dedicatoria en voz alta mientras la cámara recorre el ramo.",
                  "A music-box melody, your Spotify song by pasting the link, or the one-click popular picks. And if you choose a voice, the card will read the dedication aloud while the camera tours the bouquet.",
                  "Una melodia de capsa de música, la teva cançó de Spotify enganxant l'enllaç, o les populars d'1 clic. I si tries una veu, la targeta llegirà la dedicatòria en veu alta mentre la càmera recorre el ram.",
                  "Une mélodie de boîte à musique, votre chanson Spotify en collant le lien, ou les populaires en 1 clic. Et si vous choisissez une voix, la carte lira la dédicace à voix haute pendant que la caméra parcourt le bouquet.",
                  "Uma melodia de caixa de música, a tua canção do Spotify colando a ligação, ou as populares de 1 clique. E se escolheres uma voz, o cartão lerá a dedicatória em voz alta enquanto a câmara percorre o ramo.",
                  "Una melodia da carillon, la tua canzone Spotify incollando il link, o le popolari in 1 clic. E se scegli una voce, la cartolina leggerà la dedica ad alta voce mentre la fotocamera attraversa il bouquet."] },
        { foco: "btn-wa-compartir", ir: 6,
          titulo: ["Compártela", "Share it", "Comparteix-la", "Partagez-la", "Partilha-a", "Condividila"],
          texto: ["Pulsa «Ver cómo se abre» para verla tal como la verá esa persona: sobre, sello y ramo floreciendo. Después envíala por WhatsApp o con el código QR para imprimir. Todo viaja dentro del enlace: sin registros y gratis.",
                  "Press “See how it opens” to watch it exactly as they will: envelope, seal and bouquet blooming. Then send it via WhatsApp or with the printable QR code. Everything travels inside the link: no sign-up, free.",
                  "Prem «Veure com s'obre» per veure-la tal com la veurà aquella persona: sobre, segell i ram florint. Després envia-la per WhatsApp o amb el codi QR per imprimir. Tot viatja dins de l'enllaç: sense registres i gratis.",
                  "Appuyez sur « Voir comment elle s'ouvre » pour la voir comme la verra son destinataire : enveloppe, sceau et bouquet qui s'épanouit. Puis envoyez-la par WhatsApp ou avec le QR code à imprimer. Tout voyage dans le lien : sans inscription, gratuit.",
                  "Prime «Ver como se abre» para a veres tal como a outra pessoa a verá: envelope, selo e ramo a florescer. Depois envia-a por WhatsApp ou com o código QR para imprimir. Tudo viaja dentro da ligação: sem registos e grátis.",
                  "Premi «Guarda come si apre» per vederla come la vedrà quella persona: busta, sigillo e bouquet che sboccia. Poi inviala via WhatsApp o con il QR code da stampare. Tutto viaggia dentro il link: senza registrazione, gratis."] },
        { foco: null, ir: 0,
          titulo: ["¡Ya está lista para compartir!", "It's ready to share!", "Ja està llesta per compartir!", "Elle est prête à être partagée !", "Já está pronta para partilhar!", "È pronta da condividere!"],
          texto: ["Y recuerda: la vista previa muestra en vivo cada cambio que haces, y con el botón «Ver el ramo 3D en grande» lo ves a pantalla completa, con sus cámaras y su recorrido de cine. ¡A crear!",
                  "And remember: the preview shows every change live, and with the “See the 3D bouquet full-screen” button you can watch it big, with its cameras and cinematic tour. Let's create!",
                  "I recorda: la vista prèvia mostra en directe cada canvi que fas, i amb el botó «Veure el ram 3D en gran» el veus a pantalla completa, amb les seves càmeres i el seu recorregut de cinema. A crear!",
                  "Et n'oubliez pas : l'aperçu montre chaque changement en direct, et le bouton « Voir le bouquet 3D en grand » l'affiche en plein écran, avec ses caméras et sa visite cinéma. À vous de créer !",
                  "E lembra-te: a pré-visualização mostra ao vivo cada mudança que fazes, e com o botão «Ver o ramo 3D em grande» vês tudo em ecrã inteiro, com as suas câmaras e o percurso de cinema. Vamos criar!",
                  "E ricorda: l'anteprima mostra in diretta ogni modifica, e con il pulsante «Vedi il bouquet 3D a tutto schermo» lo vedi grande, con le sue fotocamere e il tour cinematografico. Buona creazione!"] }
      ];

      /* ---------- Ramo 3D a pantalla completa ---------- */
      var show = $("escaparate");
      function abrirShow() {
        if (!show || typeof estado === "undefined" || typeof pintarEscena !== "function") return;
        pintarEscena(show, estado);
        show.classList.add("revelado");
        show.dataset.ocasion = estado.ocasion; show.dataset.modo = estado.modo;
        dispararTituloEpico(show, saludoEpico(estado, false));
        show.hidden = false;
        document.body.style.overflow = "hidden";
        if (window.Ramo3D) {
          Ramo3D.florecerEn(show);
          setTimeout(function () { if (!show.hidden && window.Ramo3D) Ramo3D.cineEn(show); }, 650);
        }
        var bc = $("btn-cerrar-show"); if (bc) bc.focus({ preventScroll: true });
      }
      function cerrarShow() {
        if (!show || show.hidden) return;
        show.classList.remove("revelado");
        show.hidden = true;
        document.body.style.overflow = "";
        if (window.detenerNarracion) window.detenerNarracion();
        var sl = show.querySelector(".spotify-slot");
        if (sl) { sl.dataset.k = ""; sl.innerHTML = ""; }
        var bs = $("btn-show"); if (bs) bs.focus({ preventScroll: true });
      }

      /* ---------- Minitutorial guiado ---------- */
      var tut = $("tutorial"), tutFoco = $("tut-foco"), tutCard = $("tut-tarjeta");
      var tutIdx = -1, tutObjetivo = null, tutRaf = null, tutVisto = false;
      function colocarTut() {
        if (!tutObjetivo) {
          tutFoco.style.left = "50%"; tutFoco.style.top = "38%";
          tutFoco.style.width = "0px"; tutFoco.style.height = "0px"; tutFoco.style.opacity = "1";
          return;
        }
        var r = tutObjetivo.getBoundingClientRect();
        if (!r.width && !r.height) { tutFoco.style.opacity = "0"; return; }
        tutFoco.style.opacity = "1";
        tutFoco.style.left = (r.left - 8) + "px";
        tutFoco.style.top = (r.top - 8) + "px";
        tutFoco.style.width = (r.width + 16) + "px";
        tutFoco.style.height = (r.height + 16) + "px";
        if (tutCard.classList.contains("centrada")) return;
        var cw = tutCard.offsetWidth, ch = tutCard.offsetHeight;
        var left = Math.min(Math.max(12, r.left + r.width / 2 - cw / 2), Math.max(12, window.innerWidth - cw - 12));
        var top;
        if (r.height > window.innerHeight * 0.45) top = window.innerHeight - ch - 14;
        else if (r.bottom + 16 + ch <= window.innerHeight - 8) top = r.bottom + 16;
        else if (r.top - 16 - ch >= 8) top = r.top - 16 - ch;
        else top = window.innerHeight - ch - 14;
        tutCard.style.left = left + "px";
        tutCard.style.top = top + "px";
      }
      function bucleTut() {
        if (tutIdx < 0) return;
        colocarTut();
        tutRaf = requestAnimationFrame(bucleTut);
      }
      function irTut(i) {
        tutIdx = i;
        var p = PASOS_TUT[i];
        if (p.ir && typeof irAPaso === "function") irAPaso(p.ir);
        var masP = $("mas-personalizar"); if (masP && (p.foco === "panel-presentacion" || p.foco === "panel-escena-visual")) masP.open = true;
        tutObjetivo = p.foco ? $(p.foco) : null;
        if (tutObjetivo) tutObjetivo.scrollIntoView({ behavior: "smooth", block: "center" });
        $("tut-titulo").textContent = L6(p.titulo);
        $("tut-texto").textContent = L6(p.texto);
        var esFinal = i === PASOS_TUT.length - 1;
        $("tut-paso").textContent = esFinal ? L6(TXT.listo) : L6(TXT.paso) + " " + (i + 1) + " " + L6(TXT.de) + " " + (PASOS_TUT.length - 1);
        var pts = $("tut-puntos"); pts.innerHTML = "";
        for (var k = 0; k < PASOS_TUT.length - 1; k++) { var s = document.createElement("span"); if (k <= i) s.className = "on"; pts.appendChild(s); }
        $("tut-saltar").textContent = L6(TXT.saltar);
        $("tut-saltar").style.visibility = esFinal ? "hidden" : "visible";
        $("tut-atras").textContent = L6(TXT.atras);
        $("tut-atras").style.visibility = (i === 0 || esFinal) ? "hidden" : "visible";
        $("tut-siguiente").textContent = esFinal ? L6(TXT.empezar) : L6(TXT.siguiente);
        tutCard.classList.toggle("centrada", !tutObjetivo);
        colocarTut();
        var b = $("tut-siguiente"); if (b) b.focus({ preventScroll: true });
      }
      function abrirTut() {
        if (!tut) return;
        tut.hidden = false; tutVisto = true;
        irTut(0);
        if (tutRaf) cancelAnimationFrame(tutRaf);
        tutRaf = requestAnimationFrame(bucleTut);
      }
      function cerrarTut() {
        tutIdx = -1; tutObjetivo = null;
        if (tutRaf) cancelAnimationFrame(tutRaf); tutRaf = null;
        if (tut) tut.hidden = true;
        var b = $("btn-tutorial"); if (b) b.focus({ preventScroll: true });
      }

      /* ---------- Textos según idioma ---------- */
      function textosUI() {
        var bt = $("btn-tutorial"); if (bt) bt.textContent = L6(TXT.comoSeHace);
        var bs = $("btn-show"); if (bs) bs.textContent = L6(TXT.verGrande);
        var bc = $("btn-cerrar-show"); if (bc && typeof t === "function") bc.textContent = "✕ " + t("cerrar");
        var bn = $("btn-narrar-show"); if (bn && typeof t === "function") bn.textContent = t("escucharDedicatoria");
        if (tut && !tut.hidden && tutIdx >= 0) irTut(tutIdx);
      }
      textosUI();
      var sel = $("sel-idioma");
      if (sel) sel.addEventListener("change", function () { setTimeout(textosUI, 0); });

      /* ---------- Botones ---------- */
      var bShow = $("btn-show"); if (bShow) bShow.addEventListener("click", abrirShow);
      var bCerrarShow = $("btn-cerrar-show"); if (bCerrarShow) bCerrarShow.addEventListener("click", cerrarShow);
      var bNarrar = $("btn-narrar-show");
      if (bNarrar) bNarrar.addEventListener("click", function () {
        if (typeof estado === "undefined" || !window.narrarTexto || typeof textoDedicatoria !== "function") return;
        window.narrarTexto(textoDedicatoria(estado), estado.voz || "calida");
      });
      var bTut = $("btn-tutorial"); if (bTut) bTut.addEventListener("click", abrirTut);
      var bSaltar = $("tut-saltar"); if (bSaltar) bSaltar.addEventListener("click", cerrarTut);
      var bAtras = $("tut-atras"); if (bAtras) bAtras.addEventListener("click", function () { if (tutIdx > 0) irTut(tutIdx - 1); });
      var bSig = $("tut-siguiente"); if (bSig) bSig.addEventListener("click", function () {
        if (tutIdx >= PASOS_TUT.length - 1) cerrarTut();
        else irTut(tutIdx + 1);
      });
      document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        if (tut && !tut.hidden) cerrarTut();
        else cerrarShow();
      });

      /* ---------- Arranque: tutorial al entrar (solo en el estudio, no en una tarjeta recibida) ---------- */
      window.addEventListener("load", function () {
        setTimeout(function () {
          if (tutVisto) return;
          /* No auto-abrir el tutorial si se acaba de restaurar un borrador:
             su primer paso llama a irAPaso(1) y devolvería al usuario al
             paso 1 aunque estuviera en el 3, 4 o 5. */
          if (window.__borradorRestaurado) return;
          var c = null;
          try { c = new URLSearchParams(location.search).get("c"); } catch (e) { c = null; }
          var est = $("estudio");
          if (c || document.body.classList.contains("portada") || (est && est.style.display === "none")) return;
          var ex = $("experiencia");
          if (ex && !ex.hidden) return;
          abrirTut();
        }, 900);
      });
    })();
    
