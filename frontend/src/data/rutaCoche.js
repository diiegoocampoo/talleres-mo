// ============================================================
// data/rutaCoche.js — TEXTOS DE LA PÁGINA "LA RUTA DE TU COCHE"
// (dirección web: /exportacion/ruta)
// ============================================================
//
// Este es el ÚNICO archivo que hay que tocar para cambiar los textos
// de esa página. No hace falta saber programar. Solo hay que respetar
// estas reglas:
//
//  1. Cambia SOLO lo que está entre comillas '...'.
//     Ejemplo:  titulo: 'TÚ ELIGES',   →   titulo: 'TÚ DECIDES',
//  2. No borres las comillas, los dos puntos (:) ni las comas (,) del final.
//  3. Si dentro de un texto necesitas un apóstrofo ('), escribe \' en su lugar.
//  4. Guarda el archivo: la web se actualiza sola al volver a publicarla.
//
// NÚMEROS DE PASO (01, 02, 03...): NO se escriben en ningún sitio.
// Se calculan solos según el orden de la lista RUTA_PASOS de abajo.
//
//  - Para CAMBIAR EL ORDEN de los pasos: corta un bloque completo
//    (desde su "{" hasta su "},") y pégalo en la nueva posición.
//  - Para QUITAR un paso: borra su bloque completo, de "{" a "},".
//  - Para AÑADIR un paso: copia un bloque existente, pégalo donde
//    quieras y cambia sus textos. Pon un "id" nuevo que no se repita
//    (una palabra sin espacios ni tildes, por ejemplo 'seguro').
//
// La carretera dibujada de la página se adapta sola al número de pasos.
// ============================================================


// ---------- Cabecera (lo primero que se ve al entrar) ----------
export const RUTA_CABECERA = {
  etiqueta: 'La ruta de tu coche', // texto pequeño encima del título
  titulo: 'DESDE EUROPA HASTA TU CASA',
  subtitulo: 'Así funciona tu compra paso a paso, con el respaldo de nuestro taller en Cantabria.',
};


// ---------- Los pasos ----------
// Qué significa cada línea de un paso:
//   id      → nombre interno. No se ve en la web. No lo repitas en dos pasos.
//   titulo  → el título grande del paso (se muestra en mayúsculas).
//   texto   → la frase que explica el paso.
//   plazo   → aparece como "Plazo: ..." en la tarjeta.
//   quien   → aparece como "Quién se encarga: ..." en la tarjeta.
//   maqueta → el dibujo animado de la tarjeta. Valores posibles:
//             'formulario', 'mapa', 'revision', 'negociacion',
//             'transporte', 'tramites', 'taller', 'entrega'.
//             (Si pones uno que no existe, la tarjeta sale sin dibujo.)
//   ejemplo → (solo algunos pasos) textos de muestra que salen DENTRO
//             del dibujo. Se pueden cambiar igual que los demás.
//
// IMPORTANTE: los "plazo" y "quien" de abajo son EJEMPLOS orientativos.
// Revísalos y ajústalos a los plazos reales del negocio antes de publicar.
export const RUTA_PASOS = [
  {
    id: 'eliges',
    titulo: 'TÚ ELIGES',
    texto: 'Nos cuentas qué coche estás buscando y tu presupuesto.',
    plazo: '2 minutos',
    quien: 'Tú',
    maqueta: 'formulario',
    ejemplo: {
      marca: 'Volkswagen',
      modelo: 'Golf',
      presupuestos: ['Hasta 15.000 €', '15.000 – 25.000 €', 'Más de 25.000 €'],
      elegido: 1, // cuál de los presupuestos sale marcado: 0 = el primero, 1 = el segundo...
    },
  },
  {
    id: 'buscamos',
    titulo: 'BUSCAMOS',
    texto: 'Localizamos tu coche en Holanda, Alemania y toda Europa.',
    plazo: '24-48 h',
    quien: 'Mecánicos M.O.',
    maqueta: 'mapa',
    ejemplo: {
      // Las tres fichitas de coches del dibujo. La que tiene elegido: true sale marcada con "Esta".
      coches: [
        { nombre: 'Opción A', origen: 'Holanda' },
        { nombre: 'Opción B', origen: 'Alemania', elegido: true },
        { nombre: 'Opción C', origen: 'Bélgica' },
      ],
    },
  },
  {
    id: 'revisamos',
    titulo: 'REVISAMOS',
    texto: 'Comprobamos el estado, kilómetros, historial y mantenimiento.',
    plazo: '2-3 días',
    quien: 'Mecánicos M.O.',
    maqueta: 'revision',
    ejemplo: {
      puntos: ['Estado', 'Kilómetros', 'Historial', 'Mantenimiento'],
    },
  },
  {
    id: 'negociamos',
    titulo: 'NEGOCIAMOS',
    texto: 'Hablamos con el vendedor y buscamos las mejores condiciones para ti.',
    plazo: '1-3 días',
    quien: 'Mecánicos M.O.',
    maqueta: 'negociacion',
    ejemplo: {
      mensajes: [
        { de: 'nosotros', texto: 'Hemos revisado el coche. ¿Hablamos del precio?' },
        { de: 'vendedor', texto: 'Claro, ¿qué propones?' },
        { de: 'nosotros', texto: 'Cerramos con revisión y papeles incluidos.' },
      ],
      // Precios de EJEMPLO: en la web salen marcados con la palabra "Ejemplo".
      // No son precios reales. Para QUITAR el precio del dibujo, cambia
      // la línea "precio: { ... }," por:   precio: null,
      precio: { inicial: '20.000 €', final: '19.000 €' },
    },
  },
  {
    id: 'transporte',
    titulo: 'TRANSPORTE',
    texto: 'Organizamos el traslado asegurado hasta España.',
    plazo: '5-10 días',
    quien: 'Mecánicos M.O.',
    maqueta: 'transporte',
    ejemplo: { desde: 'Europa', hasta: 'España' },
  },
  {
    id: 'tramitacion',
    titulo: 'TRAMITACIÓN',
    texto: 'Nos encargamos de la ITV, documentación y matriculación.',
    plazo: '1-2 semanas',
    quien: 'Mecánicos M.O.',
    maqueta: 'tramites',
    ejemplo: { puntos: ['ITV', 'Papeles', 'Matrícula'] },
  },
  {
    id: 'respaldo',
    titulo: 'RESPALDO DE TALLER',
    texto: 'La tranquilidad de contar con un taller propio: mecánica, mantenimiento y postventa.',
    plazo: 'Siempre',
    quien: 'Nuestro taller',
    maqueta: 'taller',
  },
  {
    id: 'entrega',
    titulo: 'ENTREGA',
    texto: 'Tu próximo coche, listo para disfrutar.',
    plazo: 'El día acordado',
    quien: 'Tú y nosotros',
    maqueta: 'entrega',
  },
];


// ---------- Bloque final (al terminar la carretera) ----------
export const RUTA_FINAL = {
  titulo: '¿Empezamos?',
  texto: 'El primer paso es una videollamada gratuita',
  boton: 'Reservar videollamada',
};


// ---------- Adónde lleva el botón "Reservar videollamada" ----------
// Ahora mismo abre WhatsApp con un mensaje ya escrito.
// Se puede cambiar por:
//   - un enlace de reservas (Calendly, Google Calendar...):
//       export const VIDEOLLAMADA_URL = 'https://calendly.com/tu-usuario/videollamada';
//   - una página de esta misma web (empieza por "/"):
//       export const VIDEOLLAMADA_URL = '/exportacion#pedido';
// Los enlaces de fuera se abren en una pestaña nueva; los de la web, en la misma.
const MENSAJE_WHATSAPP = 'Hola, quiero reservar una videollamada gratuita para importar un coche.';
export const VIDEOLLAMADA_URL = 'https://wa.me/34669851778?text=' + encodeURIComponent(MENSAJE_WHATSAPP);
