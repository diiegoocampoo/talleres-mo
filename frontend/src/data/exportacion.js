// Contenido de la página "Exportación" (/exportacion).
// Aquí se cambian textos, servicios y fotos sin tocar el diseño.
//
// Fotos: cada una lleva su versión WebP (más ligera) y la original como
// respaldo. Si un servicio no tiene foto, pon `foto: null` y se verá un
// hueco marcado "FOTO PENDIENTE".

export const cabecera = {
  // Cada elemento es una línea del título
  titulo: ['Exportación', 'de vehículos'],
  frase: 'Venta y exportación internacional de vehículos desde Cantabria.',
  foto: { webp: '/img/aexportar.webp', original: '/img/aexportar-web.jpg' },
  // Foto muy clara (cielo y coches blancos): degradado más oscuro para que el texto se lea
  sombra: 'fuerte',
  // Botones de la cabecera. `to` = página de la web; `href` = ancla, teléfono o web.
  acciones: [
    { texto: 'Ver catálogo', to: '/catalogo' },
    { texto: 'Solicitar bajo pedido', to: '/exportacion/ruta', estilo: 'claro' },
  ],
};

export const seccionServicios = {
  titulo: 'Qué ofrecemos',
  intro: 'Elige un servicio para ver qué incluye.',
  // Fondo de la sección: se muestra muy oscurecido y desenfocado
  fondo: { webp: '/img/coches.webp', original: '/img/coches-web.jpg' },
};

// Fondo casi imperceptible bajo el formulario de pedido
export const fondoPedido = { webp: '/img/aexportar.webp', original: '/img/aexportar-web.jpg' };

// Botón de la vista ampliada: baja al formulario "Solicitar mi coche".
// Un servicio puede llevar a otra página con su propio `accion: { texto, to }`.
export const accionServicio = {
  texto: 'Solicitar mi coche',
  icono: null,
  nota: 'Te llevamos al formulario para contarnos qué buscas.',
};

// REVISAR: los textos de "incluye" y los tiempos son una primera propuesta.
// Ajústalos a lo que de verdad hace el taller. Si un servicio no tiene un
// tiempo claro, borra la línea `tiempo` y no se mostrará.
export const servicios = [
  {
    titulo: 'Coches para exportar',
    foto: { webp: '/img/coches.webp', original: '/img/coches-web.jpg' },
    resumen: 'Vehículos preparados y documentados para exportación inmediata.',
    incluye: [
      'Coches revisados en el taller',
      'Documentación preparada para la exportación',
      'Ficha de cada coche en el catálogo',
    ],
    tiempo: 'Listos para salir en cuanto se cierra la venta',
    accion: { texto: 'Ver catálogo', to: '/catalogo', nota: null },
  },
  {
    titulo: 'Búsqueda personalizada',
    foto: { webp: '/img/evaluacion.webp', original: '/img/evaluacion.jpg' },
    resumen: 'Dinos qué quieres y nosotros lo buscamos por ti.',
    incluye: [
      'Nos dices marca, modelo, año y presupuesto',
      'Buscamos el coche por ti',
      'Te enseñamos las opciones antes de comprar',
    ],
    tiempo: 'Depende del coche que busques',
  },
  {
    titulo: 'Transporte internacional',
    foto: { webp: '/img/aexportar.webp', original: '/img/aexportar-web.jpg' },
    resumen: 'Gestionamos el envío hasta el destino final.',
    incluye: [
      'Envío hasta el país de destino',
      'Coordinación del transporte por carretera y barco',
      'Seguimiento del envío',
    ],
    tiempo: 'Depende del país de destino',
    accion: { texto: 'Ver la ruta de tu coche', to: '/exportacion/ruta', nota: null },
  },
  {
    titulo: 'Gestión documentación',
    foto: { webp: '/img/asesoria.webp', original: '/img/asesoria.jpg' },
    resumen: 'Trámites de exportación y homologación sin complicaciones.',
    incluye: [
      'Trámites de exportación',
      'Homologación en el país de destino',
      'Te explicamos cada documento',
    ],
    tiempo: 'Depende del país de destino',
  },
];
