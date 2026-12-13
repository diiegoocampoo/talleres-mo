// Contenido de la portada (/). Aquí se cambian textos y fotos sin tocar el diseño.
// Las fotos son las versiones responsivas de src/data/fotos.js.
import { fotoTaller, fotoAbolladura, fotoExportar } from './fotos';
import { telefono, enlaceWhatsApp, mensajeWhatsApp } from './contacto';

export const cabecera = {
  // Línea pequeña encima del título (nombre del taller)
  etiqueta: 'Talleres Mecánicos M.O. · Maliaño',
  // Cada elemento es una línea del título
  titulo: ['Tu taller', 'de confianza', 'en Maliaño'],
  frase: 'Mecánica, chapa y pintura y venta de coches. Presupuesto sin compromiso y te confirmamos la cita en menos de 24 h.',
  foto: fotoTaller,
  // En móvil la cabecera no ocupa toda la pantalla: se ve el principio de "Qué hacemos"
  compacta: true,
  // Botones de la cabecera. `to` = página de la web, `href` = enlace externo.
  // `solo: 'movil'` = solo en móvil y tableta; `solo: 'ordenador'` = solo desde 1024 px.
  // En móvil el WhatsApp ya está en el botón verde flotante, así que ahí se ofrece el catálogo.
  acciones: [
    { texto: 'Pedir cita', to: '/taller#cita', icono: 'cita' },
    { texto: 'Escríbenos por WhatsApp', href: enlaceWhatsApp(mensajeWhatsApp('/')), icono: 'whatsapp', estilo: 'claro', externo: true, solo: 'ordenador' },
    { texto: 'Ver catálogo de coches', to: '/catalogo', icono: 'coche', estilo: 'claro', solo: 'movil' },
  ],
};

// Datos rápidos bajo los botones de la cabecera
// (el enlace al catálogo solo se ve en ordenador: en móvil ya está el botón "Ver catálogo de coches")
export const datos = {
  lugar: 'Maliaño, Cantabria',
  horario: 'L–V 7:00–17:00',
  telefono,
  catalogo: { texto: 'Coches en venta', to: '/catalogo' },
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
