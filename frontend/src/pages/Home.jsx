import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
import { getFeaturedCars } from '../services/api';
import CarCard from '../components/CarCard';
import { IconPin, IconClock, IconPhone, IconCalendar } from '../components/Icons';
import { fotoTaller, srcsetDe, anchoMedio } from '../data/fotos';
export default function Home() {
  const [featured, setFeatured] = useState([]);
  useEffect(() => { getFeaturedCars().then(setFeatured).catch(() => { }); }, []);
  return (
    <>
      <Helmet><title>Talleres Mecánicos M.O. — Maliaño, Cantabria</title><meta name="description" content="Taller mecánico en Maliaño. Reparación, mantenimiento y exportación. C. Alday 36." /></Helmet>
      <section className="home-hero">
        <div className="home-hero-bg" aria-hidden="true">
          {/* Foto de portada: carga con prioridad (sin lazy). Cada pantalla descarga solo la anchura que necesita. */}
          <picture>
            <source type="image/avif" srcSet={srcsetDe(fotoTaller, 'avif')} sizes="100vw" />
            <source type="image/webp" srcSet={srcsetDe(fotoTaller, 'webp')} sizes="100vw" />
            <img sizes="100vw" srcSet={srcsetDe(fotoTaller, 'jpg')} src={`${fotoTaller.nombre}-${anchoMedio(fotoTaller)}.jpg`} alt="" className="animate-fadeIn" fetchPriority="high" loading="eager" />
          </picture>
        </div>
        <div className="container" style={{ position: 'relative', zIndex: 1, width: '100%' }}>
          <div className="home-hero-content">
            <div className="section-label animate-fadeInUp" style={{ fontWeight: 800 }}>Tu taller en Maliaño</div>
            <h1 className="home-hero-title animate-fadeInUp delay-1">
              TALLERES<br /><span>MECÁNICOS</span><br />M.O.
            </h1>
            <p className="home-hero-text animate-fadeInUp delay-2">Reparación especializada, mantenimiento preventivo y exportación internacional de vehículos con más de 20 años de trayectoria en Cantabria.</p>
            <div className="hero-actions animate-fadeInUp delay-3" style={{ marginTop: 0 }}>
              <Link to="/taller#cita" className="btn btn-primary btn-lg"><IconCalendar size={18} />Reservar cita</Link>
              <Link to="/catalogo" className="btn btn-ghost btn-lg">Ver catálogo</Link>
            </div>
            <div className="info-chips animate-fadeInUp delay-4">
              <span className="info-chip"><IconPin size={15} />Maliaño · Cantabria</span>
              <span className="info-chip"><IconClock size={15} />L–V 7:00–17:00</span>
              <a href="tel:669851778" className="info-chip"><IconPhone size={15} />669 85 17 78</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--bg-base)' }}>
        <div className="container">
          <div className="home-grid">
            <div className="card card-accent home-feature">
              <div className="home-feature-icon" aria-hidden="true">🔧</div>
              <div className="section-label">Servicio</div>
              <h2 className="home-feature-title">Taller<br />Mecánico</h2>
              <p className="home-feature-text">Mantenimiento, reparación, neumáticos, frenos, diagnóstico, aire acondicionado e ITV.</p>
              <Link to="/taller#cita" className="btn btn-primary">Pedir cita <span aria-hidden="true">→</span></Link>
            </div>
            <div className="card home-feature" style={{ background: 'var(--bg-raised)', border: '1px solid var(--border-steel)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(ellipse at 80% 20%,rgba(247,183,49,0.06),transparent 60%)', pointerEvents: 'none' }} />
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div className="home-feature-icon is-yellow" aria-hidden="true">🚢</div>
                <div className="section-label section-label-yellow">Internacional</div>
                <h2 className="home-feature-title">Exportación<br />de Coches</h2>
                <p className="home-feature-text">Venta y exportación internacional. Catálogo disponible y búsqueda personalizada.</p>
                <Link to="/exportacion" className="btn btn-ghost">Ver exportación <span aria-hidden="true">→</span></Link>
              </div>
            </div>
            <div className="card card-accent home-feature home-feature-wide">
              <div className="home-feature-icon" aria-hidden="true">🎨</div>
              <div className="section-label">Nuevo</div>
              <h2 className="home-feature-title">Chapa y Pintura</h2>
              <p className="home-feature-text">Golpes, abolladuras, arañazos, pintura, paragolpes, pulido y trabajos con seguros. Valoración sin compromiso.</p>
              <Link to="/chapa-y-pintura" className="btn btn-primary">Ver chapa y pintura <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
      </section>
      {featured.length > 0 && (
        <section className="section" style={{ background: 'var(--bg-surface)' }}>
          <div className="container">
            <div className="section-label">Catálogo</div>
            <div className="section-head">
              <h2 className="section-title">Coches Destacados</h2>
              <Link to="/catalogo" className="btn btn-ghost" style={{ flexShrink: 0 }}>Ver todo <span aria-hidden="true">→</span></Link>
            </div>
            <div className="cars-grid">{featured.slice(0, 3).map(car => <CarCard key={car._id} car={car} />)}</div>
          </div>
        </section>
      )}
      <section className="section-sm cta-band">
        <div className="container">
          <h2 className="cta-band-title">¿Necesitas ayuda con tu vehículo?</h2>
          <p>Llámanos o rellena el formulario online.</p>
          <div className="cta-band-actions">
            <a href="tel:669851778" className="btn btn-white btn-lg"><IconPhone size={18} />669 85 17 78</a>
            <Link to="/taller#cita" className="btn btn-outline-light btn-lg">Pedir cita online</Link>
          </div>
        </div>
      </section>
    </>
  );
}
