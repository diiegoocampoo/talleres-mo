// Contenido de la página "Chapa y Pintura" (/chapa-y-pintura).
// Aquí se cambian textos, servicios y fotos sin tocar el diseño.
//
// Fotos: cada una lleva su versión WebP (más ligera) y la original como
// respaldo. Si un servicio no tiene foto, pon `foto: null` y se verá un
// hueco marcado "FOTO PENDIENTE".

import { telefono } from './taller';

// Página de reserva de cita de chapa y pintura
export const CITA_URL = '/chapa-y-pintura/cita';

export const cabecera = {
  // Cada elemento es una línea del título
  titulo: ['Chapa y', 'pintura'],
  frase: 'Reparamos golpes, arañazos y daños de carrocería con acabado de fábrica. Te damos presupuesto sin compromiso.',
  foto: { webp: '/img/abolladura.webp', original: '/img/abolladura-web.jpg' },
  // La cara del chapista está arriba en la foto: encuadre hacia arriba para no cortarla
  encuadre: '50% 8%',
  // Botones de la cabecera. `to` = página de la web; `href` = teléfono o web.
  acciones: [
    { texto: 'Pedir cita', to: CITA_URL, icono: 'cita' },
    { texto: `Llamar al ${telefono.visible}`, href: telefono.enlace, icono: 'telefono', estilo: 'claro' },
  ],
};

export const seccionServicios = {
  titulo: 'Qué hacemos',
  intro: 'Elige un servicio para ver qué incluye y cuánto tarda.',
  // Fondo de la sección: se muestra muy oscurecido y desenfocado
  fondo: { webp: '/img/pintadocoche.webp', original: '/img/pintadocoche.png' },
};

// Botón de la vista ampliada de cada servicio
export const accionServicio = {
  texto: 'Pedir cita',
  nota: 'Te llevamos a la reserva para elegir día y hora.',
};

// Sección "Cómo funciona": son pasos en orden, por eso van numerados
export const pasos = {
  etiqueta: 'Cómo funciona',
  titulo: 'En 3 pasos',
  // Fondo casi imperceptible
  fondo: { webp: '/img/pulido.webp', original: '/img/pulido.png' },
  lista: [
    { n: '1', title: 'Pide cita', text: 'Elige día y hora y, si quieres, envíanos fotos del daño.' },
    { n: '2', title: 'Valoramos el daño', text: 'Revisamos el vehículo en el taller y te damos un presupuesto sin compromiso.' },
    { n: '3', title: 'Lo dejamos como nuevo', text: 'Reparamos y te avisamos en cuanto esté listo para recoger.' },
  ],
};

// REVISAR: los textos de "incluye" y los tiempos son una primera propuesta.
// Ajústalos a lo que de verdad hace el taller y a lo que suele tardar.
export const servicios = [
  {
    titulo: 'Golpes y abolladuras',
    foto: { webp: '/img/abolladura.webp', original: '/img/abolladura-web.jpg' },
    resumen: 'Reparamos golpes y abolladuras de cualquier tamaño, devolviendo la forma original a la chapa.',
    incluye: [
      'Valoración del golpe en el taller',
      'Desabollado y reparación de la chapa',
      'Pintura de la zona si hace falta',
    ],
    tiempo: '1 a 3 días, según el golpe',
  },
  {
    titulo: 'Pintura parcial y completa',
    foto: { webp: '/img/pintadocoche.webp', original: '/img/pintadocoche.png' },
    resumen: 'Desde una pieza suelta hasta el coche entero, con el color exacto de fábrica.',
    incluye: [
      'Pintura de piezas sueltas o del coche entero',
      'Color igualado al de fábrica',
      'Preparación, imprimación y barniz',
    ],
    tiempo: 'Una pieza, 1 a 2 días; el coche entero, según el trabajo',
  },
  {
    titulo: 'Arañazos',
    foto: { webp: '/img/aranazos-coche.webp', original: '/img/aranazos-coche.png' },
    resumen: 'Eliminamos rayones y arañazos para que no se note dónde estaban.',
    incluye: [
      'Valoración de la profundidad del arañazo',
      'Pulido de arañazos superficiales',
      'Repintado de la zona si el arañazo es profundo',
    ],
    tiempo: 'De unas horas a 2 días',
  },
  {
    titulo: 'Pulido y abrillantado',
    foto: { webp: '/img/pulido.webp', original: '/img/pulido.png' },
    resumen: 'Recuperamos el brillo de la pintura y quitamos marcas y manchas.',
    incluye: [
      'Pulido de la pintura',
      'Eliminación de marcas, hologramas y manchas',
      'Abrillantado final',
    ],
    tiempo: 'Unas 1 a 2 jornadas',
  },
  {
    titulo: 'Reparación de paragolpes',
    foto: { webp: '/img/reparar-un-paragolpes.webp', original: '/img/reparar-un-paragolpes.png' },
    resumen: 'Reparamos grietas, roturas y anclajes de paragolpes delanteros y traseros.',
    incluye: [
      'Reparación de grietas y roturas',
      'Arreglo de anclajes',
      'Pintura del paragolpes',
    ],
    tiempo: '1 a 2 días',
  },
  {
    titulo: 'Trabajos con seguros',
    foto: { webp: '/img/seguro.webp', original: '/img/seguro.png' },
    resumen: 'Trabajamos con tu compañía de seguros y te ayudamos con el parte y la peritación.',
    incluye: [
      'Ayuda con el parte',
      'Peritación en el taller',
      'Reparación según lo acordado con la compañía',
    ],
    tiempo: 'Depende de la peritación del seguro',
  },
];
