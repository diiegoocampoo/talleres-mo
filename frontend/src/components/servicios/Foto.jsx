// Foto con versión WebP y respaldo. Sin foto → hueco "FOTO PENDIENTE".
// Las fotos son decorativas (alt=""): el título que las acompaña ya las describe.
export default function Foto({ foto, className = '', prioridad = false }) {
  if (!foto) {
    return (
      <div className={`sv-foto-pendiente ${className}`} aria-hidden="true">
        <span>Foto pendiente</span>
      </div>
    );
  }
  return (
    <picture className={className}>
      <source srcSet={foto.webp} type="image/webp" />
      <img
        src={foto.original}
        alt=""
        loading={prioridad ? 'eager' : 'lazy'}
        fetchPriority={prioridad ? 'high' : 'auto'}
        decoding="async"
        draggable="false"
      />
    </picture>
  );
}
