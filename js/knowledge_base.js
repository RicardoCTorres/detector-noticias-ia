/**
 * BASE DE CONOCIMIENTO (KNOWLEDGE BASE) - VERINEWS IA
 * Almacena entidades, categorías léxicas, anomalías y reglas heurísticas.
 */
const KnowledgeBase = {
  // 1. DICCIONARIO DE ENTIDADES INCOMPATIBLES CON ACCIONES JURÍDICAS / CORPORATIVAS / POLÍTICAS
  // Si una demanda, ley, compra corporativa o cargo involucra a uno de estos: es falso/absurdo.
  entidadesIncompatibles: {
    // Alimentos y frutas
    comidaYFrutas: [
      'sandia', 'sandía', 'manzana', 'platano', 'plátano', 'pizza', 'taco', 'tacos',
      'hamburguesa', 'aguacate', 'jitomate', 'tomate', 'lechuga', 'pan', 'torta',
      'cebolla', 'papa', 'fresa', 'naranja', 'limon', 'limón', 'queso', 'huevo'
    ],
    // Animales y mascotas
    animales: [
      'perro', 'perra', 'perrito', 'gato', 'gata', 'gatito', 'loro', 'canario', 'pez',
      'conejo', 'hamster', 'hámster', 'caballo', 'vaca', 'cerdo', 'burro', 'mascota',
      'animal', 'iguana', 'tortuga', 'chivo', 'pollo', 'gallina', 'pato', 'rata', 'raton', 'ratón'
    ],
    // Objetos inanimados y tecnología cotidiana
    objetosInanimados: [
      'mesa', 'silla', 'computadora', 'laptop', 'celular', 'telefono', 'teléfono',
      'auto', 'coche', 'carro', 'bicicleta', 'moto', 'motocicleta', 'cama', 'puerta',
      'ventana', 'zapato', 'zapatos', 'pantalon', 'pantalón', 'camisa', 'peluche',
      'reloj', 'planta', 'arbol', 'árbol', 'piedra', 'mochila'
    ],
    // Vínculos informales/familiares sin personería jurídica en demandas corporativas
    sujetosInformales: [
      'papa', 'papá', 'mama', 'mamá', 'tio', 'tío', 'tia', 'tía', 'primo', 'prima',
      'hermano', 'hermana', 'abuelo', 'abuela', 'sobrino', 'sobrina', 'suegro', 'suegra',
      'novio', 'novia', 'amigo', 'amiga', 'compa', 'vecino', 'vecina', 'crush'
    ]
  },

  // 2. ACCIONES CORPORATIVAS / JUDICIALES / POLÍTICAS FORMALES
  accionesInstitucionales: [
    'demanda', 'demando', 'demandó', 'demandado', 'demandada', 'denuncia', 'denuncio',
    'denunció', 'litigio', 'lleva a juicio', 'acusa penalmente', 'multa millonaria a',
    'ordena arresto de', 'nombra ministro a', 'nombra secretario a', 'cede presidencia a'
  ],

  // 3. ANOMALÍAS CIENTÍFICAS, CONSPIRACIONES Y LEYES IMPOSIBLES
  afirmacionesAbsurdas: [
    /\b(?:derecho\s+a\s+(?:tener\s+)?esclavos|legaliza(?:r|[oó]|n)?\s+(?:la\s+)?esclavitud)\b/i,
    /\b(?:vende(?:r|[oó]|n)?\s+(?:a\s+)?(?:m[eé]xico|el\s+pa[ií]s|territorio\s+nacional))\b/i,
    /\btierra\s+plana\b/i,
    /\bmicrochip\s+(?:5g|en\s+la\s+vacuna)\b/i,
    /\bcura\s+milagrosa\s+(?:definitiva|secreta|del\s+c[aá]ncer)\b/i,
    /\breptilianos?\b/i,
    /\bpredecir\s+(?:el\s+)?(?:sismo|terremoto|temblor)\b/i,
    /\balien[ií]genas\s+(?:controlan|gobiernan|viven\s+entre)\b/i
  ],

  // 4. CALENDARIO Y CRONOLOGÍA
  mesesCalendario: [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
  ],

  // 5. CLICKBAIT, HIPÉRBOLES Y TRAMPAS DE REDES (Restan confiabilidad)
  patronesClickbait: [
    /\b(?:lo\s+que\s+no\s+quieren\s+que\s+sepas|lo\s+censurar?on|nadie\s+te\s+dice)\b/i,
    /\b(?:urgente\s+difundan|difunde\s+antes\s+de\s+que\s+lo\s+borren|viral)\b/i,
    /\b(?:100%\s*(?:real|comprobado|garantizado)|no\s+fake)\b/i,
    /\b(?:revelaci[oó]n\s+secreta|secreto\s+revelado|bomba\s+informativa)\b/i,
    /\b(?:no\s+vas\s+a\s+creer|impactante\s+noticia|quedar[aá]s\s+en\s+shock)\b/i,
    /\b(?:secreto\s+mundial|el\s+fin\s+del\s+mundo|apocalipsis\s+inminente)\b/i,
    /!{2,}|\?{2,}/ // Signos múltiples: !! o ??
  ],

  // 6. AMBIGÜEDAD Y ESPECULACIÓN (Envían a "Requiere verificación")
  patronesAmbiguedad: [
    /\b(?:se\s+rumora|trasciende\s+en\s+redes|fuentes\s+an[oó]nimas|supuestamente)\b/i,
    /\b(?:estar[ií]a\s+por|habr[ií]a\s+sido|podr[ií]a\s+tratarse)\b/i,
    /\b(?:circula\s+en\s+(?:facebook|twitter|x|tiktok|whatsapp))\b/i,
    /\b(?:sin\s+confirmar\s+a[uú]n|pendiente\s+de\s+confirmaci[oó]n)\b/i,
    /\b(?:parece\s+un\s+chiste|da\s+la\s+impresi[oó]n|a\s+ojos\s+vista)\b/i
  ],

  // 7. ATRIBUCIÓN PERIODÍSTICA FORMAL (Suman confiabilidad)
  fuentesValidas: [
    /\b(?:seg[uú]n\s+(?:inform[oó]|declar[oó]|report[oó]|comunic[oó]|indic[oó]))\b/i,
    /\b(?:de\s+acuerdo\s+con\s+(?:el\s+reporte|la\s+secretar[ií]a|el\s+informe|las\s+cifras))\b/i,
    /\b(?:en\s+conferencia\s+de\s+prensa|bolet[ií]n\s+oficial|comunicado\s+institucional)\b/i,
    /\b(?:diario\s+oficial\s+de\s+la\s+federaci[oó]n|dof|suprema\s+corte|sismol[oó]gico\s+nacional)\b/i,
    /\b(?:reuters|afp|ap\s+news|efe|el\s+universal|el\s+pa[ií]s|reforma|milenio|la\s+jornada|esp[ií]ritu\s+racer)\b/i,
    /https?:\/\/[^\s]+/i,
    /["«][^"»]{5,}["»]/
  ]
};