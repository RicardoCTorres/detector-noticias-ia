const STORAGE_KEY = 'verinews_consultas_recientes';
const MAX_HISTORIAL = 10;

const StorageManager = {
  obtenerHistorial() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error al leer localStorage:', e);
      return [];
    }
  },

  guardarConsulta(consulta) {
    const historial = this.obtenerHistorial();
    // Insertar al inicio y recortar al límite
    historial.unshift({
      id: Date.now(),
      fecha: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...consulta
    });

    if (historial.length > MAX_HISTORIAL) {
      historial.pop();
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(historial));
    } catch (e) {
      console.error('Error al guardar en localStorage:', e);
    }
  },

  limpiarHistorial() {
    localStorage.removeItem(STORAGE_KEY);
  }
};