import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useState, useEffect, useRef } from 'react';
import { getFeaturedCars } from '../services/api';
import CarCard from '../components/CarCard';
import { IconPin, IconClock, IconPhone, IconCar } from '../components/Icons';
import ServiciosHero from '../components/servicios/ServiciosHero';
import ServiciosCarrusel from '../components/servicios/ServiciosCarrusel';
import { useReveal, fondoCss } from '../components/servicios/hooks';
import { cabecera, datos, seccionServicios, servicios } from '../data/inicio';
import { direccion, horario, telefono } from '../data/contacto';
import '../servicios.css';
export default function Home() {
  const [featured, setFeatured] = useState([]);
  useEffect(() => { getFeaturedCars().then(setFeatured).catch(() => { }); }, []);
  const navigate = useNavigate();
  const serviciosRef = useRef(null);
  useReveal(serviciosRef);
  return (
    <>
      <Helmet><title>Talleres Mecánicos M.O. — Maliaño, Cantabria</title><meta name="description" content="Taller mecánico, chapa y pintura y venta de coches en Maliaño (Cantabria). C. Alday 36. Pide cita online, llama al 669 85 17 78 o escríbenos por WhatsApp." /></Helmet>
      {/* Misma cabecera que Taller, Chapa y Pintura y Exportación (foto con prioridad, sin lazy) */}
      <ServiciosHero {...cabecera}>
        <ul className="sv-hero-datos" aria-label="Datos de contacto">
          <li><IconPin size={16} />{datos.lugar}</li>
          <li><IconClock size={16} />{datos.horario}</li>
          <li><a href={datos.telefono.enlace}><IconPhone size={16} />{datos.telefono.visible}</a></li>
          <li className="sv-solo-ordenador"><Link to={datos.catalogo.to}><IconCar size={16} />{datos.catalogo.texto}</Link></li>
        </ul>
      </ServiciosHero>

      {/* Mismas tarjetas y carrusel que el resto de la web; aquí cada tarjeta lleva a su página */}
      <section ref={serviciosRef} className="sv-servicios" style={{ '--sv-fondo': fondoCss(seccionServicios.fondo) }} aria-labelledby="servicios-titulo">
        <div className="container" data-reveal>
          <h2 id="servicios-titulo" className="sv-servicios-titulo">{seccionServicios.titulo}</h2>
          <p className="sv-servicios-intro">{seccionServicios.intro}</p>
        </div>
        <ServiciosCarrusel servicios={servicios} onElegir={(s) => navigate(s.to)} etiqueta="Servicios de Talleres M.O." />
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
      {/* Dónde estamos: dirección, horario y cómo llegar (mismos datos que el pie) */}
      <section className="donde" aria-labelledby="donde-titulo">
        <div className="container donde-inner">
          <div className="donde-cabeza">
            <h2 id="donde-titulo" className="section-title">Dónde estamos</h2>
            <p className="donde-calle">{direccion.calle}<span>{direccion.cp} {direccion.localidad}, {direccion.provincia}</span></p>
          </div>
          <dl className="donde-horario">
            {horario.map((h) => (
              <div key={h.dias}><dt>{h.dias}</dt><dd>{h.horas}</dd></div>
            ))}
          </dl>
          <div className="donde-acciones">
            <a href={direccion.mapa} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg"><IconPin size={18} />Cómo llegar</a>
            <a href={telefono.enlace} className="btn btn-ghost btn-lg"><IconPhone size={18} />{telefono.visible}</a>
          </div>
        </div>
      </section>

      <section className="section-sm cta-band">
        <div className="container">
          <h2 className="cta-band-title">¿Necesitas ayuda con tu vehículo?</h2>
          <p>Llámanos o rellena el formulario online.</p>
          <div className="cta-band-actions">
            <a href={telefono.enlace} className="btn btn-white btn-lg"><IconPhone size={18} />{telefono.visible}</a>
            <Link to="/taller#cita" className="btn btn-outline-light btn-lg">Pedir cita online</Link>
          </div>
        </div>
      </section>
    </>
  );
}
