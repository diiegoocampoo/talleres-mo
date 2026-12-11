// Contenido de la portada (/). Aquí se cambian textos y fotos sin tocar el diseño.
// Las fotos son las versiones responsivas de src/data/fotos.js.
import { fotoTaller, fotoAbolladura, fotoExportar } from './fotos';

export const cabecera = {
  // Cada elemento es una línea del título
  titulo: ['Talleres', 'mecánicos', 'M.O.'],
  foto: fotoTaller,
  // Botones de la cabecera. `to` = página de la web.
  acciones: [
    { texto: 'Reservar cita', to: '/taller#cita', icono: 'cita' },
    { texto: 'Ver catálogo', to: '/catalogo', estilo: 'claro' },
  ],
};

// Datos rápidos bajo los botones de la cabecera
export const datos = {
  lugar: 'Maliaño, Cantabria',
  horario: 'L–V 7:00–17:00',
  telefono: { enlace: 'tel:669851778', visible: '669 85 17 78' },
};

export const seccionServicios = {
  titulo: 'Qué hacemos',
  intro: 'Elige un servicio para ver todo lo que hacemos.',
  // Fondo de la sección: se muestra muy oscurecido y desenfocado
  fondo: fotoTaller,
};

// Tarjetas de servicios: al pulsarlas se va a su página (`to`)
export const servicios = [
  {
    titulo: 'Taller mecánico',
    frase: 'Mantenimiento, reparación, neumáticos, frenos, diagnóstico, aire acondicionado e ITV.',
    foto: fotoTaller,
    to: '/taller',
  },
  {
    titulo: 'Chapa y pintura',
    frase: 'Golpes, arañazos, pintura y trabajos con seguros. Valoración sin compromiso.',
    foto: fotoAbolladura,
    to: '/chapa-y-pintura',
  },
  {
    titulo: 'Exportación de coches',
    frase: 'Venta y exportación internacional, con catálogo y búsqueda personalizada.',
    foto: fotoExportar,
    to: '/exportacion',
  },
];
