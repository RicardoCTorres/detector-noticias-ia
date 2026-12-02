const ModelClassifier = {
  model: null,
  cargando: false,

  referencias: {
    confiable: "Boletín de prensa oficial verificado, investigación periodística con metodología clara, citas institucionales, fuentes gubernamentales o científicas comprobables.",
    falsa: "Afirmación falsa, fechas inventadas, meses ficticios, objetos o alimentos demandados, anécdota personal informal inventada, conspiración desacreditada, leyes imposibles.",
    verificacion: "Afirmación en redes sociales sin confirmar, testimonio informal sin sustento documental directo, especulación no contrastada, falta de fuentes precisas."
  },

  vectoresReferencia: null,

  // 1. DETECTOR EXHAUSTIVO DE SUJETOS INVÁLIDOS (Alimentos, Animales, Objetos, Familiares)
  detectarSujetosIncompatibles(textoMin) {
    const todasLasEntidades = [
      ...KnowledgeBase.entidadesIncompatibles.comidaYFrutas,
      ...KnowledgeBase.entidadesIncompatibles.animales,
      ...KnowledgeBase.entidadesIncompatibles.objetosInanimados,
      ...KnowledgeBase.entidadesIncompatibles.sujetosInformales
    ];

    // Construir expresión regular que evalúe si alguna acción institucional afecta a una entidad incompatible
    for (const accion of KnowledgeBase.accionesInstitucionales) {
      if (textoMin.includes(accion)) {
        for (const entidad of todasLasEntidades) {
          // Patrones como: "demanda a mi sandia", "demanda a la sandia", "demando a un perro"
          const regexDirecta = new RegExp(`\\b${accion}\\s+(?:a\\s+)?(?:mi|tu|su|un|una|el|la)?\\s*${entidad}\\b`, 'i');
          const regexInversa = new RegExp(`\\b(?:mi|tu|su|el|la)?\\s*${entidad}\\s+${accion}\\b`, 'i');

          if (regexDirecta.test(textoMin) || regexInversa.test(textoMin)) {
            return {
              esFalsa: true,
              confianza: 99,
              explicacion: `Incongruencia semántica y jurídica absoluta: se describe una acción formal o institucional ("${accion}") vinculada a "${entidad}", una entidad que carece de personalidad jurídica o sentido fáctico para este suceso.`
            };
          }
        }
      }
    }
    return { esFalsa: false };
  },

  // 2. VERIFICADOR TEMPORAL Y CRONOLÓGICO
  evaluarCronologia(textoMin) {
    const hoy = new Date();
    const regexFecha = /\b(\d{1,2})\s+de\s+([a-záéíóúñ]+)(?:\s+(?:del?|de)\s+(\d{4}))?\b/i;
    const match = textoMin.match(regexFecha);

    if (match) {
      const dia = parseInt(match[1], 10);
      const palabraMes = match[2].toLowerCase();
      const anio = match[3] ? parseInt(match[3], 10) : hoy.getFullYear();

      // Mes no válido
      if (!KnowledgeBase.mesesCalendario.includes(palabraMes)) {
        return {
          esFalsa: true,
          confianza: 99,
          explicacion: `Incoherencia temporal: "${palabraMes}" no corresponde a ningún mes del calendario gregoriano.`
        };
      }

      // Días inválidos por mes
      const meses30 = ['abril', 'junio', 'septiembre', 'noviembre'];
      if (dia === 31 && meses30.includes(palabraMes)) {
        return { esFalsa: true, confianza: 99, explicacion: `Inconsistencia: ${palabraMes} solo tiene 30 días.` };
      }
      if (palabraMes === 'febrero' && dia > 29) {
        return { esFalsa: true, confianza: 99, explicacion: `Inconsistencia: febrero no tiene ${dia} días.` };
      }

      // Verbo en pasado con fecha futura
      const verbosPasado = /\b(?:tembl[oó]|ocurri[oó]|sucedi[oó]|aconteci[oó]|falleci[oó]|muri[oó]|gan[oó]|renunci[oó]|destruy[oó]|choc[oó])\b/i;
      const mesIndex = KnowledgeBase.mesesCalendario.indexOf(palabraMes);
      const fechaDetectada = new Date(anio, mesIndex, dia, 23, 59, 59);

      if (verbosPasado.test(textoMin) && fechaDetectada > hoy) {
        return {
          esFalsa: true,
          confianza: 98,
          explicacion: `Paradoja temporal: se reporta un hecho en tiempo pasado pero fechado para el futuro (${dia} de ${palabraMes} de ${anio}).`
        };
      }
    }
    return { esFalsa: false };
  },

  // 3. ANOMALÍAS CIENTÍFICAS
  evaluarAbsurdos(textoMin) {
    for (const regex of KnowledgeBase.afirmacionesAbsurdas) {
      if (regex.test(textoMin)) {
        return {
          esFalsa: true,
          confianza: 98,
          explicacion: 'El contenido afirma hechos contrarios a derechos fundamentales, consensos científicos universales o leyes vigentes.'
        };
      }
    }

    // Magnitud de sismos imposible
    const matchMag = textoMin.match(/\b(?:magnitud|de)\s+(-?\d+(?:\.\d+)?)\b.*?(?:sismo|temblor|terremoto)/i);
    if (matchMag) {
      const val = parseFloat(matchMag[1]);
      if (val > 10.0 || val <= 0) {
        return {
          esFalsa: true,
          confianza: 98,
          explicacion: `Imposibilidad física: la magnitud (${val}) se sale de los límites de la geofísica terrestre.`
        };
      }
    }
    return { esFalsa: false };
  },

  async cargarModelo(onProgreso = null) {
    if (this.model) return;
    this.cargando = true;

    try {
      this.model = await use.load();

      const refTexts = [
        this.referencias.confiable,
        this.referencias.falsa,
        this.referencias.verificacion
      ];

      const embRefs = await this.model.embed(refTexts);
      this.vectoresReferencia = await embRefs.array();
      embRefs.dispose();

      const warmTensor = await this.model.embed(["Prueba de inicio"]);
      warmTensor.dispose();

      if (onProgreso) onProgreso("Modelo listo");
    } finally {
      this.cargando = false;
    }
  },

  calcularCoseno(vecA, vecB) {
    let dot = 0, normA = 0, normB = 0;
    for (let i = 0; i < vecA.length; i++) {
      dot += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
  },

  sanitizarYTruncar(texto, maxPalabras = 180) {
    const palabras = texto.trim().replace(/[\r\n]+/g, " ").split(/\s+/);
    return palabras.slice(0, maxPalabras).join(" ");
  },

  async analizarTexto(textoEntrada) {
    const textoMin = textoEntrada.toLowerCase();

    // FILTRO 1: Sujetos incompatibles (Alimentos, Animales, Objetos, Familiares)
    const checkSujetos = this.detectarSujetosIncompatibles(textoMin);
    if (checkSujetos.esFalsa) {
      return {
        etiqueta: 'Posiblemente falsa',
        claseCss: 'res-falsa',
        confianza: checkSujetos.confianza,
        explicacion: checkSujetos.explicacion
      };
    }

    // FILTRO 2: Cronología y fechas
    const checkCronologia = this.evaluarCronologia(textoMin);
    if (checkCronologia.esFalsa) {
      return {
        etiqueta: 'Posiblemente falsa',
        claseCss: 'res-falsa',
        confianza: checkCronologia.confianza,
        explicacion: checkCronologia.explicacion
      };
    }

    // FILTRO 3: Absurdos científicos
    const checkAbsurdos = this.evaluarAbsurdos(textoMin);
    if (checkAbsurdos.esFalsa) {
      return {
        etiqueta: 'Posiblemente falsa',
        claseCss: 'res-falsa',
        confianza: checkAbsurdos.confianza,
        explicacion: checkAbsurdos.explicacion
      };
    }

    if (!this.model) {
      await this.cargarModelo();
    }

    const textoProcesado = this.sanitizarYTruncar(textoEntrada);

    // FILTRO 4: Scoring de Atribución, Clickbait y Ambigüedad
    let scoreFormalidad = 0;
    let scoreClickbait = 0;
    let scoreAmbiguedad = 0;

    KnowledgeBase.fuentesValidas.forEach(rx => {
      if (rx.test(textoEntrada)) scoreFormalidad += 1.5;
    });

    KnowledgeBase.patronesClickbait.forEach(rx => {
      if (rx.test(textoEntrada)) scoreClickbait += 1.8;
    });

    KnowledgeBase.patronesAmbiguedad.forEach(rx => {
      if (rx.test(textoEntrada)) scoreAmbiguedad += 1.5;
    });

    // FILTRO 5: Inferencia Vectorial con Universal Sentence Encoder (TF.js)
    const tensorInput = await this.model.embed([textoProcesado]);
    const arrayInput = await tensorInput.array();
    tensorInput.dispose(); // Liberar memoria GPU

    const vecInput = arrayInput[0];
    let simConfiable = this.calcularCoseno(vecInput, this.vectoresReferencia[0]) + (scoreFormalidad * 0.08);
    let simFalsa = this.calcularCoseno(vecInput, this.vectoresReferencia[1]) + (scoreClickbait * 0.09);
    let simVerif = this.calcularCoseno(vecInput, this.vectoresReferencia[2]) + (scoreAmbiguedad * 0.08);

    // DECISIÓN FINAL
    if (simFalsa > simConfiable && simFalsa > simVerif) {
      return {
        etiqueta: 'Posiblemente falsa',
        claseCss: 'res-falsa',
        confianza: Math.min(97, Math.max(76, Math.round(simFalsa * 100))),
        explicacion: 'El análisis léxico y sintáctico detecta marcadores de desinformación, lenguaje sensacionalista o afirmaciones contrarias a fuentes factuales.'
      };
    }

    if (simConfiable > simFalsa && (scoreFormalidad > 0 || simConfiable > simVerif)) {
      return {
        etiqueta: 'Posiblemente confiable',
        claseCss: 'res-confiable',
        confianza: Math.min(96, Math.max(78, Math.round(simConfiable * 100))),
        explicacion: 'El texto documenta un hecho informativo coherente con la cobertura de medios especializados, citas de la industria o referencias a partes involucradas.'
      };
    }

    return {
      etiqueta: 'Información que requiere verificación',
      claseCss: 'res-verificacion',
      confianza: Math.min(88, Math.max(65, Math.round(simVerif * 100))),
      explicacion: 'La declaración contiene afirmaciones en condicional o carece de citas directas que permitan comprobar los datos de forma concluyente.'
    };
  }
};