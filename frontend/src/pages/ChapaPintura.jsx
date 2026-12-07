// ============================================================
// pages/ChapaPintura.jsx — Sección "Chapa y Pintura"
// Presentación + tarjetas de servicios + botón "Pedir cita"
// ============================================================
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import ServiceCard from '../components/ServiceCard';
import { IconCalendar, IconPhone } from '../components/Icons';

// Adónde lleva el botón "Pedir cita" de esta página
const CITA_URL = '/chapa-y-pintura/cita';

// Para añadir fotos: guárdalas en frontend/public/img/ y pon image: '/img/nombre.jpg'
const servicios = [
  { icon: '🔨', image: '/img/abolladura.jpg', title: 'Golpes y abolladuras', description: 'Reparamos golpes y abolladuras de cualquier tamaño, devolviendo la forma original a la chapa.' },
  { icon: '🎨', image: '/img/pintadocoche.png', title: 'Pintura parcial y completa', description: 'Desde una pieza suelta hasta el coche entero, con el color exacto de fábrica.' },
  { icon: '✨', image: '/img/aranazos-coche.png', title: 'Arañazos', description: 'Eliminamos rayones y arañazos para que no se note dónde estaban.' },
  { icon: '💎', image: '/img/pulido.png', title: 'Pulido y abrillantado', description: 'Recuperamos el brillo de la pintura y quitamos marcas y manchas.' },
  { icon: '🚘', image: '/img/reparar-un-paragolpes.png', title: 'Reparación de paragolpes', description: 'Reparamos grietas, roturas y anclajes de paragolpes delanteros y traseros.' },
  { icon: '📄', image: '/img/seguro.png', title: 'Trabajos con seguros', description: 'Trabajamos con tu compañía de seguros y te ayudamos con el parte y la peritación.' },
];

const pasos = [
  { n: '1', title: 'Pide cita', text: 'Elige día y hora y, si quieres, envíanos fotos del daño.' },
  { n: '2', title: 'Valoramos el daño', text: 'Revisamos el vehículo en el taller y te damos un presupuesto sin compromiso.' },
  { n: '3', title: 'Lo dejamos como nuevo', text: 'Reparamos y te avisamos en cuanto esté listo para recoger.' },
];

function BotonCita({ className = 'btn btn-primary btn-lg' }) {
  if (CITA_URL.startsWith('/')) {
    return <Link to={CITA_URL} className={className}><IconCalendar size={18} />Pedir cita</Link>;
  }
  return <a href={CITA_URL} target="_blank" rel="noopener noreferrer" className={className}><IconCalendar size={18} />Pedir cita</a>;
}

export default function ChapaPintura() {
  return (
    <>
      <Helmet>
        <title>Chapa y Pintura — Talleres Mecánicos M.O.</title>
        <meta name="description" content="Chapa y pintura en Maliaño (Cantabria): golpes, abolladuras, arañazos, pintura, paragolpes, pulido y trabajos con seguros. Pide cita de valoración online." />
      </Helmet>

      <section className="page-hero">
        <div className="container">
          <div className="section-label animate-fadeInUp">Carrocería</div>
          <h1 className="section-title animate-fadeInUp delay-1">Chapa y Pintura</h1>
          <p className="section-desc animate-fadeInUp delay-2">
            Reparamos golpes, arañazos y daños de carrocería con acabado de fábrica.
            Pide una cita de valoración y te damos presupuesto sin compromiso.
          </p>
          <div className="hero-actions animate-fadeInUp delay-3">
            <BotonCita />
            <a href="tel:669851778" className="btn btn-ghost btn-lg"><IconPhone size={18} />669 85 17 78</a>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--bg-base)' }}>
        <div className="container">
          <div className="section-label">Servicios</div>
          <h2 className="section-title">Qué hacemos</h2>
          <div className="services-grid" style={{ marginTop: 32, gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))' }}>
            {servicios.map((s, i) => <ServiceCard key={s.title} {...s} index={i} />)}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-label">Cómo funciona</div>
          <h2 className="section-title">En 3 pasos</h2>
          <ol className="pasos-grid">
            {pasos.map(p => (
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
            <a href="tel:669851778" className="btn btn-outline-light btn-lg"><IconPhone size={18} />Llamar</a>
          </div>
        </div>
      </section>
    </>
  );
}
