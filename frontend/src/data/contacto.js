// Datos de contacto del taller en un solo sitio.
// Si cambia el teléfono, la dirección o el horario, se cambia aquí y se actualiza toda la web.

export const telefono = {
  visible: '669 85 17 78',
  // Con prefijo +34 para que la llamada funcione también desde fuera de España
  enlace: 'tel:+34669851778',
};

export const WHATSAPP_NUMERO = '34669851778';

// Enlace de WhatsApp con un mensaje ya escrito
export const enlaceWhatsApp = (mensaje) =>
  `https://wa.me/${WHATSAPP_NUMERO}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ''}`;

export const direccion = {
  calle: 'C. Alday, 36',
  cp: '39600',
  localidad: 'Maliaño',
  provincia: 'Cantabria',
  mapa: 'https://www.google.com/maps/search/?api=1&query=C.+Alday+36,+39600+Maliaño,+Cantabria',
};

// Mismo horario que el pie de la web
export const horario = [
  { dias: 'Lunes – Viernes', horas: '7:00 – 17:00' },
  { dias: 'Sábado', horas: 'Bajo cita previa' },
  { dias: 'Domingo', horas: 'Cerrado' },
];

// Precio con separador de miles siempre (es-ES no lo pone en números de 4 cifras: 6999 → 6.999 €)
export const formatoPrecio = (n) =>
  `${new Intl.NumberFormat('es-ES', { useGrouping: 'always', maximumFractionDigits: 0 }).format(Number(n))} €`;

// Mensajes de WhatsApp según la página desde la que escribe el cliente.
// `coche` (opcional) = coche de la ficha que está mirando.
export function mensajeWhatsApp(pathname = '/', coche) {
  if (coche) {
    const nombre = [coche.marca, coche.modelo, coche.año].filter(Boolean).join(' ');
    const precio = coche.precio ? ` (${formatoPrecio(coche.precio)})` : '';
    return `Hola, me interesa el ${nombre}${precio} del catálogo. ¿Sigue disponible?`;
  }
  if (pathname.startsWith('/chapa-y-pintura')) return 'Hola, tengo un golpe/arañazo en el coche. ¿Os mando unas fotos para que me deis precio?';
  if (pathname.startsWith('/exportacion') || pathname.startsWith('/catalogo')) return 'Hola, estoy buscando un coche. Os cuento qué necesito:';
  if (pathname.startsWith('/taller')) return 'Hola, quiero pedir cita en el taller. ¿Qué día tenéis libre?';
  return 'Hola, os escribo desde la web de Talleres M.O. Quería preguntaros:';
}
