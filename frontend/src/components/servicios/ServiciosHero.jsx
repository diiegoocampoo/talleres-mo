import Foto from './Foto';
import { IconCalendar, IconPhone } from '../Icons';

// Cabecera a pantalla completa con foto oscurecida.
// `citaHref` es el ancla o ruta del formulario de cita de la página.
export default function ServiciosHero({ titulo, frase, foto, telefono, citaHref }) {
  return (
    <section className="sv-hero">
      <Foto foto={foto} className="sv-hero-foto" prioridad />
      <div className="sv-hero-shade" aria-hidden="true" />
      <div className="container sv-hero-inner">
        <h1 className="sv-hero-title">
          {titulo.map((linea) => (
            <span key={linea}>{linea} </span>
          ))}
        </h1>
        <p className="sv-hero-frase">{frase}</p>
        <div className="sv-hero-actions">
          <a href={citaHref} className="btn btn-primary btn-lg"><IconCalendar size={18} />Pedir cita</a>
          <a href={telefono.enlace} className="btn btn-lg sv-btn-light"><IconPhone size={18} />Llamar al {telefono.visible}</a>
        </div>
      </div>
    </section>
  );
}
