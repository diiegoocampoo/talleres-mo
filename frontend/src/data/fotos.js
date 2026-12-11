// Fotos grandes en varias anchuras (AVIF, WebP y JPG), creadas con
// frontend/scripts/optimizar-fotos.cjs a partir de assets-originales/.
// El navegador descarga solo la anchura que necesita su pantalla.
// Las anchuras tienen que coincidir con los archivos de public/img.
const responsiva = (nombre, anchos) => ({ nombre: `/img/${nombre}`, anchos });

// Foto del taller (portada y cabecera de Taller). Original 2880 px.
export const fotoTaller = responsiva('hero', [640, 960, 1280, 1920, 2560]);
// Chapista reparando una abolladura. Original 1254 px.
export const fotoAbolladura = responsiva('abolladura', [640, 960, 1254]);
// Coches listos para exportar. Original 1544 px.
export const fotoExportar = responsiva('aexportar', [640, 960, 1280, 1544]);
// Coches del catálogo. Original 1547 px.
export const fotoCoches = responsiva('coches', [640, 960, 1280, 1547]);

// srcset de una foto responsiva en un formato: "/img/hero-640.avif 640w, ..."
export const srcsetDe = (foto, formato) =>
  foto.anchos.map((ancho) => `${foto.nombre}-${ancho}.${formato} ${ancho}w`).join(', ');

// Anchura de reserva (navegadores sin srcset y fondos CSS): la más cercana a 1280 px
export const anchoMedio = (foto) =>
  foto.anchos.reduce((mejor, a) => (Math.abs(a - 1280) < Math.abs(mejor - 1280) ? a : mejor));
