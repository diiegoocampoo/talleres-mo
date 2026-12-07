// Contenido de la página "Taller Mecánico" (/taller).
// Aquí se cambian textos, servicios y fotos sin tocar el diseño.
//
// Fotos: cada una lleva su versión WebP (más ligera) y la original JPG/PNG
// como respaldo. Si un servicio no tiene foto, pon `foto: null` y se verá
// un hueco marcado "FOTO PENDIENTE".
//
// IMPORTANTE: el `titulo` de cada servicio es también la opción que se envía
// en el formulario de cita. Si lo cambias, cambia también lo que llega al taller.

export const telefono = { enlace: 'tel:669851778', visible: '669 85 17 78' };

export const cabecera = {
  // Cada elemento es una línea del título
  titulo: ['Taller', 'mecánico'],
  frase: 'Mantenimiento, averías y revisiones para coches de todas las marcas.',
  foto: { webp: '/img/taller-hero.webp', original: '/hero-bg.png' },
  // Botones de la cabecera. `href` = ancla, teléfono o web; `to` = página de la web.
  acciones: [
    { texto: 'Pedir cita', href: '#cita', icono: 'cita' },
    { texto: `Llamar al ${telefono.visible}`, href: telefono.enlace, icono: 'telefono', estilo: 'claro' },
  ],
};

// Botón de la vista ampliada de cada servicio
export const accionServicio = {
  texto: 'Pedir cita',
  nota: (servicio) => `Te llevamos al formulario con «${servicio.titulo}» ya elegido.`,
};

export const seccionServicios = {
  titulo: 'Qué hacemos',
  intro: 'Elige un servicio para ver qué incluye y cuánto tarda.',
  // Fondo de la sección: se muestra muy oscurecido y desenfocado
  fondo: { webp: '/img/otros.webp', original: '/img/otros.jpg' },
};

// Fondo casi imperceptible bajo el formulario de cita
export const fondoCita = { webp: '/img/neumaticos.webp', original: '/img/neumaticos.jpg' };

// REVISAR: los textos de "incluye" y los tiempos son una primera propuesta.
// Ajústalos a lo que de verdad hace el taller y a lo que suele tardar.
export const servicios = [
  {
    titulo: 'Mantenimiento',
    foto: { webp: '/img/mantenimiento.webp', original: '/img/mantenimiento.jpg' },
    resumen: 'Cambio de aceite, filtros y revisiones periódicas.',
    incluye: [
      'Cambio de aceite y filtro de aceite',
      'Filtros de aire, habitáculo y combustible',
      'Revisión y relleno de niveles',
      'Revisión según el plan del fabricante',
    ],
    tiempo: '1 a 2 horas',
  },
  {
    titulo: 'Reparación mecánica',
    foto: { webp: '/img/reparacion.webp', original: '/img/reparacion.jpg' },
    resumen: 'Diagnóstico y reparación de cualquier avería.',
    incluye: [
      'Localización de la avería',
      'Motor, embrague, distribución y suspensión',
      'Dirección y transmisión',
      'Prueba del coche tras la reparación',
    ],
    tiempo: 'Depende de la avería: te damos un plazo al revisar el coche',
  },
  {
    titulo: 'Neumáticos',
    foto: { webp: '/img/neumaticos.webp', original: '/img/neumaticos.jpg' },
    resumen: 'Montaje, equilibrado y alineación. Todas las marcas.',
    incluye: [
      'Montaje y equilibrado',
      'Alineación de la dirección',
      'Reparación de pinchazos',
      'Neumáticos de todas las marcas',
    ],
    tiempo: '30 a 60 minutos',
  },
  {
    titulo: 'Frenos',
    foto: { webp: '/img/frenos.webp', original: '/img/frenos.jpg' },
    resumen: 'Revisión y cambio de pastillas, discos y líquido.',
    incluye: [
      'Cambio de pastillas y discos',
      'Cambio de líquido de frenos',
      'Revisión de pinzas y latiguillos',
    ],
    tiempo: '1 a 2 horas',
  },
  {
    titulo: 'Diagnóstico electrónico',
    foto: { webp: '/img/diagnostico.webp', original: '/img/diagnostico.jpg' },
    resumen: 'Lectura de códigos y diagnóstico completo.',
    incluye: [
      'Lectura y borrado de códigos de avería',
      'Diagnóstico de testigos encendidos en el cuadro',
      'Comprobación de sensores',
    ],
    tiempo: '30 a 60 minutos',
  },
  {
    titulo: 'Aire acondicionado',
    foto: { webp: '/img/aire.webp', original: '/img/aire.jpg' },
    resumen: 'Recarga de gas y mantenimiento del sistema.',
    incluye: [
      'Recarga de gas',
      'Detección de fugas',
      'Cambio del filtro de habitáculo',
    ],
    tiempo: 'Unos 60 minutos',
  },
  {
    titulo: 'ITV / Revisión',
    foto: { webp: '/img/itv.webp', original: '/img/itv.jpg' },
    resumen: 'Revisión previa para pasar la ITV sin problemas.',
    incluye: [
      'Revisión de luces, frenos y neumáticos',
      'Comprobación de emisiones',
      'Arreglo de los defectos antes de ir a la ITV',
    ],
    tiempo: 'Unos 60 minutos',
  },
  {
    titulo: 'Otros servicios',
    foto: { webp: '/img/otros.webp', original: '/img/otros.jpg' },
    resumen: 'Servicios a petición del cliente.',
    incluye: ['Cuéntanos qué necesita tu coche y lo valoramos'],
    tiempo: 'Según el trabajo',
  },
];
