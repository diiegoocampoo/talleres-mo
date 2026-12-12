// ============================================================
// pages/ChapaPintura.jsx — Sección "Chapa y Pintura"
// Cabecera con foto + servicios (carrusel / cuadrícula) + pasos + "Pedir cita".
// Textos, servicios y fotos: src/data/chapaPintura.js
// ============================================================
import { useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import ServiciosHero from '../components/servicios/ServiciosHero';
import ServiciosCarrusel from '../components/servicios/ServiciosCarrusel';
import { useReveal, fondoCss } from '../components/servicios/hooks';
import { IconCalendar, IconPhone } from '../components/Icons';
import { CITA_URL, cabecera, seccionServicios, accionServicio, pasos, servicios } from '../data/chapaPintura';
import '../servicios.css';

function BotonCita({ className = 'btn btn-primary btn-lg' }) {
  if (CITA_URL.startsWith('/')) {
    return <Link to={CITA_URL} className={className}><IconCalendar size={18} />Pedir cita</Link>;
  }
  return <a href={CITA_URL} target="_blank" rel="noopener noreferrer" className={className}><IconCalendar size={18} />Pedir cita</a>;
}

export default function ChapaPintura() {
  const navigate = useNavigate();
  const serviciosRef = useRef(null);
  useReveal(serviciosRef);

  // "Pedir cita" desde la vista ampliada de un servicio: va a la reserva
  const pedirCita = () => {
    if (CITA_URL.startsWith('/')) navigate(CITA_URL);
    else window.open(CITA_URL, '_blank', 'noopener');
  };

  return (
    <>
      <Helmet>
        <title>Chapa y Pintura — Talleres Mecánicos M.O.</title>
        <meta name="description" content="Chapa y pintura en Maliaño (Cantabria): golpes, abolladuras, arañazos, pintura, paragolpes, pulido y trabajos con seguros. Pide cita de valoración online." />
      </Helmet>

      <ServiciosHero {...cabecera} />

      <section ref={serviciosRef} className="sv-servicios" style={{ '--sv-fondo': fondoCss(seccionServicios.fondo) }} aria-labelledby="servicios-titulo">
        <div className="container" data-reveal>
          <h2 id="servicios-titulo" className="sv-servicios-titulo">{seccionServicios.titulo}</h2>
          <p className="sv-servicios-intro">{seccionServicios.intro}</p>
        </div>
        <ServiciosCarrusel servicios={servicios} accion={accionServicio} onAccion={pedirCita} etiqueta="Servicios de chapa y pintura" />
      </section>

      <section className="section sv-fondo-suave" style={{ '--sv-fondo': fondoCss(pasos.fondo) }}>
        <div className="container">
          <div className="section-label">{pasos.etiqueta}</div>
          <h2 className="section-title">{pasos.titulo}</h2>
          <ol className="pasos-grid">
            {pasos.lista.map(p => (
              <li key={p.n} className="paso-card">
                <span className="paso-num" aria-hidden="true">{p.n}</span>
                <h3 className="paso-title">{p.title}</h3>
                <p className="paso-text">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-sm cta-band">
        <div className="container">
          <h2 className="cta-band-title">¿Tu coche tiene un golpe?</h2>
          <p>Pide cita de valoración y te decimos cuánto cuesta dejarlo perfecto.</p>
          <div className="cta-band-actions">
            <BotonCita className="btn btn-white btn-lg" />
            <a href="tel:+34669851778" className="btn btn-outline-light btn-lg"><IconPhone size={18} />Llamar</a>
          </div>
        </div>
      </section>
    </>
  );
}
