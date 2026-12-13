import { forwardRef } from 'react';
import Foto from './Foto';

// Tarjeta cerrada: solo la foto y el título. Al pulsarla se abre ServicioAbierto.
// `clon` = copia del carrusel infinito: se puede tocar, pero no se anuncia ni recibe foco.
// `enlace` = la tarjeta lleva a otra página en vez de abrirse (Inicio). Muestra también
// `servicio.frase` debajo del título y una flecha en lugar del "+".
const ServicioCard = forwardRef(function ServicioCard({ servicio, clon = false, enlace = false, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={`sv-card${enlace ? ' sv-card--enlace' : ''}`}
      role={enlace ? 'link' : undefined}
      aria-haspopup={enlace ? undefined : 'dialog'}
      aria-hidden={clon || undefined}
      tabIndex={clon ? -1 : undefined}
      {...props}
    >
      <Foto foto={servicio.foto} className="sv-card-foto" sizes="(min-width: 1024px) 400px, 70vw" />
      <span className="sv-card-shade" aria-hidden="true" />
      <span className="sv-card-dim" aria-hidden="true" />
      {enlace ? (
        <span className="sv-card-texto">
          <span className="sv-card-title">{servicio.titulo}</span>
          {servicio.frase && <span className="sv-card-frase">{servicio.frase}</span>}
        </span>
      ) : (
        <span className="sv-card-title">{servicio.titulo}</span>
      )}
      <span className="sv-card-mas" aria-hidden="true">
        {enlace
          ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
          : <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 3v10M3 8h10" /></svg>}
      </span>
    </button>
  );
});

export default ServicioCard;
