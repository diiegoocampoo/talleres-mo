import { srcsetDe, anchoMedio } from '../../data/fotos';

// Foto con versión WebP y respaldo. Sin foto → hueco "FOTO PENDIENTE".
// Si la foto es responsiva (src/data/fotos.js), ofrece AVIF, WebP y JPG en
// varias anchuras y `sizes` dice cuánto ocupa en pantalla, para que cada
// dispositivo descargue solo el tamaño que necesita.
// Las fotos son decorativas (alt=""): el título que las acompaña ya las describe.
export default function Foto({ foto, className = '', prioridad = false, sizes = '100vw' }) {
  if (!foto) {
    return (
      <div className={`sv-foto-pendiente ${className}`} aria-hidden="true">
        <span>Foto pendiente</span>
      </div>
    );
  }
  const responsiva = Array.isArray(foto.anchos);
  return (
    <picture className={className}>
      {responsiva ? (
        <>
          <source type="image/avif" srcSet={srcsetDe(foto, 'avif')} sizes={sizes} />
          <source type="image/webp" srcSet={srcsetDe(foto, 'webp')} sizes={sizes} />
        </>
      ) : (
        <source srcSet={foto.webp} type="image/webp" />
      )}
      <img
        sizes={responsiva ? sizes : undefined}
        srcSet={responsiva ? srcsetDe(foto, 'jpg') : undefined}
        src={responsiva ? `${foto.nombre}-${anchoMedio(foto)}.jpg` : foto.original}
        alt=""
        loading={prioridad ? 'eager' : 'lazy'}
        fetchPriority={prioridad ? 'high' : 'auto'}
        decoding="async"
        draggable="false"
      />
    </picture>
  );
}
