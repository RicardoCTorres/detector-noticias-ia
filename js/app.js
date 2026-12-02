document.addEventListener('DOMContentLoaded', () => {
  // Elementos DOM
  const form = document.getElementById('form-analisis');
  const txtInput = document.getElementById('texto-noticia');
  const charCounter = document.getElementById('char-counter');
  const btnAnalizar = document.getElementById('btn-analizar');
  const btnLimpiar = document.getElementById('btn-limpiar');
  const btnEjemplo = document.getElementById('btn-ejemplo');
  const loader = document.getElementById('loader');
  
  // Elementos Resultado
  const contenedorResultado = document.getElementById('contenedor-resultado');
  const etiquetaVeredicto = document.getElementById('etiqueta-veredicto');
  const confianzaScore = document.getElementById('confianza-score');
  const explicacionTexto = document.getElementById('explicacion-texto');
  const tiempoProceso = document.getElementById('tiempo-proceso');
  
  // Historial
  const listaHistorial = document.getElementById('lista-historial');
  const btnBorrarHistorial = document.getElementById('btn-borrar-historial');

  // Cache en memoria para evitar llamadas redundantes inmediatas
  let ultimoTextoProcesado = '';
  let ultimoResultado = null;

  // Función de sanitización para prevenir inyecciones XSS en el historial
  function escaparHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag));
  }

  // Actualizar contador de caracteres
  txtInput.addEventListener('input', () => {
    charCounter.textContent = `${txtInput.value.length} caracteres`;
  });

  // Limpiar formulario
  btnLimpiar.addEventListener('click', () => {
    txtInput.value = '';
    charCounter.textContent = '0 caracteres';
    contenedorResultado.classList.add('hidden');
    txtInput.focus();
  });

  // Cargar noticia de ejemplo para agilizar pruebas
  btnEjemplo.addEventListener('click', () => {
    txtInput.value = 'URGENTE: Científicos descubren cura milagrosa que las farmacéuticas no quieren que sepas. Revelación secreta confirmada.';
    charCounter.textContent = `${txtInput.value.length} caracteres`;
  });

  // Renderizar historial con texto sanitizado
  function renderHistorial() {
    const items = StorageManager.obtenerHistorial();
    if (items.length === 0) {
      listaHistorial.innerHTML = '<p class="empty-state">No hay consultas registradas aún.</p>';
      return;
    }

    listaHistorial.innerHTML = items.map(item => {
      const textoSeguro = escaparHTML(item.texto);
      const etiquetaSegura = escaparHTML(item.etiqueta);
      const fechaSegura = escaparHTML(item.fecha);

      return `
        <div class="history-item">
          <span class="history-text" title="${textoSeguro}">${textoSeguro}</span>
          <div class="history-meta">
            <strong>${etiquetaSegura}</strong>
            <span>${fechaSegura}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // Enviar análisis
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const texto = txtInput.value.trim();

    // 1. Validación de campo vacío
    if (!texto) {
      alert('Ingresa el texto de una noticia para continuar.');
      return;
    }

    // 2. Validación de longitud mínima (evita ejecuciones innecesarias en el modelo)
    const palabras = texto.split(/\s+/).filter(Boolean);
    if (palabras.length < 5) {
      alert('Ingresa una noticia o fragmento de al menos 5 palabras para poder analizarla.');
      return;
    }

    // 3. Optimización: si es idéntico al último analizado, se reutiliza resultado
    if (texto === ultimoTextoProcesado && ultimoResultado) {
      mostrarResultado(ultimoResultado, 0, true);
      return;
    }

    // Bloqueo de UI y estado de carga
    btnAnalizar.disabled = true;
    loader.classList.remove('hidden');
    contenedorResultado.classList.add('hidden');

    // Medición de rendimiento (t0)
    const t0 = performance.now();
    
    try {
      const resultado = await ModelClassifier.analizarTexto(texto);
      
      // Fin de medición (t1)
      const t1 = performance.now();
      const tiempoMs = Math.round(t1 - t0);

      ultimoTextoProcesado = texto;
      ultimoResultado = resultado;

      mostrarResultado(resultado, tiempoMs);

      // Guardar en historial
      StorageManager.guardarConsulta({
        texto: texto.slice(0, 70) + (texto.length > 70 ? '...' : ''),
        etiqueta: resultado.etiqueta
      });
      renderHistorial();

    } catch (err) {
      console.error('Error al clasificar:', err);
      alert('Ocurrió un error al procesar el texto con el modelo inteligente.');
    } finally {
      btnAnalizar.disabled = false;
      loader.classList.add('hidden');
    }
  });

  function mostrarResultado(res, tiempo, desdeCache = false) {
    // Remover clases previas
    contenedorResultado.className = 'result-box';
    contenedorResultado.classList.add(res.claseCss);

    etiquetaVeredicto.textContent = res.etiqueta;
    confianzaScore.textContent = `${res.confianza}%`;
    explicacionTexto.textContent = res.explicacion;
    tiempoProceso.textContent = desdeCache ? 'Caché (0 ms)' : `${tiempo} ms`;

    contenedorResultado.classList.remove('hidden');
  }

  // Limpiar historial
  btnBorrarHistorial.addEventListener('click', () => {
    StorageManager.limpiarHistorial();
    renderHistorial();
  });

  // Inicializar vista de historial al cargar
  renderHistorial();

  // Iniciar precarga del modelo en segundo plano (Warm-up)
  ModelClassifier.cargarModelo().catch(err => {
    console.warn("La carga automática del modelo falló o fue diferida:", err);
  });
});