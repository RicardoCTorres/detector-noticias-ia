# Detector Inteligente de Noticias (VeriNews IA)

**Materia:** Desarrollo de Aplicaciones Web Inteligentes  
**Carrera:** Ingeniería en Tecnologías de la Información y Comunicaciones (TICS)  
**Institución:** Instituto Tecnológico de Gustavo A. Madero (ITGAM)  
**Práctica:** Práctica 1 – Web Inteligente  

---

## 🌐 Enlace Público del Despliegue
> **URL:** https://<tu-usuario-de-github>.github.io/<nombre-del-repositorio>/

---

## Descripción del Proyecto
Aplicación web capaz de analizar fragmentos o notas completas de noticias para clasificarlas en tres categorías:
* **Posiblemente confiable** (estructura descriptiva, neutral y coherente).
* **Posiblemente falsa** (indicadores discursivos de sensacionalismo, conspiración o clickbait).
* **Información que requiere verificación** (afirmaciones sin fuentes comprobables o datos preliminares).

La inferencia se ejecuta del lado del cliente utilizando **TensorFlow.js** y representaciones vectoriales semánticas, acompañando cada veredicto de un porcentaje de confianza y una explicación detallada del resultado.

---

## Tecnologías y Arquitectura

* **Frontend:** HTML5 semántico, CSS3 responsivo y JavaScript moderno (ES6+ modular).
* **Motor IA:** TensorFlow.js + modelo *Universal Sentence Encoder (USE)* cargado vía CDN.
* **Procesamiento de Lenguaje Natural:** Cálculo de similitud coseno sobre embeddings vectoriales de 512 dimensiones.
* **Persistencia Local:** `localStorage` para almacenamiento persistente del módulo de Historial.
* **Hosting:** GitHub Pages.

---

## Estructura del Repositorio

```text
├── index.html              # Estructura principal y carga de módulos
├── css/
│   └── styles.css          # Estilos de interfaz y estados visuales
├── js/
│   ├── app.js              # Controlador principal, validaciones y métricas
│   ├── model.js            # Lógica de inferencia semántica y warm-up
│   └── storage.js          # Manejo de persistencia del historial
├── docs/
│   └── bitacora_pruebas.md # Matriz de casos de prueba y depuración
└── README.md               # Documentación general del proyecto