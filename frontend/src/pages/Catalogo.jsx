import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { getCars } from '../services/api';
import CarCard from '../components/CarCard';
import Foto from '../components/servicios/Foto';
import { fotoCoches } from '../data/fotos';
import { useReveal } from '../components/servicios/hooks';
import { IconFilter, IconWhatsApp, IconCar } from '../components/Icons';
import { enlaceWhatsApp, mensajeWhatsApp } from '../data/contacto';
import '../servicios.css';
import '../catalogo.css';

const fotoCabecera = fotoCoches;

export default function Catalogo() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  // Mensaje si no se han podido cargar los coches (servidor caído o sin conexión)
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ marca: '', combustible: '', tipo: '', cambio: '', precioMax: '', kmMax: '' });

  const timeoutRef = useRef(null);
  // Solo visual: aparición suave de las tarjetas al hacer scroll
  const galeriaRef = useRef(null);
  useReveal(galeriaRef);

  const fetch = async (pg = 1, flt = filters) => {
    setLoading(true);
    setError('');
    try {
      const p = { page: pg, limit: 12 };
      Object.entries(flt).forEach(([k, v]) => { if (v) p[k] = v; });
      const d = await getCars(p);
      setCars(d.cars);
      setPagination(d.pagination);
    } catch (e) {
      setError(e.message || 'No hemos podido cargar los coches.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  const hf = (k, v) => {
    const n = { ...filters, [k]: v };
    setFilters(n);
    setPage(1);

    // Si es búsqueda de texto (marca), metemos un mini delay para no saturar al servidor
    if (k === 'marca') {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => fetch(1, n), 400);
    } else {
      fetch(1, n);
    }
  };

  const clear = () => {
    const e = { marca: '', combustible: '', tipo: '', cambio: '', precioMax: '', kmMax: '' };
    setFilters(e);
    setPage(1);
    fetch(1, e);
  };

  const [showFilters, setShowFilters] = useState(false);
  const hasF = Object.values(filters).some(Boolean);
  const total = pagination.total || 0;
  // Con pocos coches y sin filtros puestos, en el móvil el botón de filtros no aporta nada
  const pocos = !hasF && !error && !loading && total <= 3;
  // Clave de la cuadrícula: cambia con los resultados para que las tarjetas nuevas entren con animación
  const claveResultados = cars.map(c => c._id).join('|');

  return (
    <>
      <Helmet>
        <title>Coches en venta — Catálogo de Talleres Mecánicos M.O.</title>
        <meta name="description" content="Coches disponibles en Talleres M.O., Maliaño (Cantabria). Consulta precio y disponibilidad por WhatsApp o llama al 669 85 17 78." />
      </Helmet>

      {/* Cabecera con foto, mismo sistema que Taller y Chapa y Pintura (más baja) */}
      <section className="cat-hero">
        <Foto foto={fotoCabecera} className="sv-hero-foto" prioridad />
        <div className="cat-hero-shade" aria-hidden="true" />
        <div className="container">
          <h1 className="cat-hero-title"><span>Catálogo</span></h1>
          <p className="cat-hero-frase">Todos nuestros coches disponibles para compra y exportación.</p>
        </div>
      </section>

      <section className="section cat-section">
        <div className="container">

          {/* Botón de Filtros para Móvil */}
          <button
            className={`mobile-only btn btn-ghost cat-toggle${pocos ? ' cat-toggle--oculto' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
          >
            <IconFilter />{showFilters ? 'Ocultar filtros' : 'Filtrar resultados'}
          </button>

          <div className="cat-layout">

            {/* Panel de Filtros */}
            <div className={`filters-panel ${showFilters ? 'show' : ''}`}>
              <div className="cat-filters">
                <div className="cat-filters-head">
                  <span className="cat-filters-title">Filtros</span>
                  {hasF && <button onClick={clear} className="cat-clear">Limpiar</button>}
                </div>

                <div className="filters-grid-mobile">
                  {/* Filtro Marca con Buscador */}
                  <div className="cat-field">
                    <label className="form-label" htmlFor="f-marca">Marca</label>
                    <input id="f-marca" type="text" className="form-input" value={filters.marca} onChange={e => hf('marca', e.target.value)} placeholder="Escribe..." />
                  </div>

                  {[
                    { label: 'Combustible', k: 'combustible', opts: ['', 'gasolina', 'diesel', 'hibrido', 'electrico'], lbs: ['Todos', 'Gasolina', 'Diésel', 'Híbrido', 'Eléctrico'] },
                    { label: 'Tipo', k: 'tipo', opts: ['', 'pequeño', 'berlina', 'suv', 'furgoneta', 'deportivo'], lbs: ['Todos', 'Pequeño', 'Berlina', 'SUV', 'Furgoneta', 'Deportivo'] },
                    { label: 'Cambio', k: 'cambio', opts: ['', 'manual', 'automatico'], lbs: ['Todos', 'Manual', 'Automático'] }
                  ].map(f => (
                    <div key={f.k} className="cat-field">
                      <label className="form-label" htmlFor={`f-${f.k}`}>{f.label}</label>
                      <select id={`f-${f.k}`} className="form-select" value={filters[f.k]} onChange={e => hf(f.k, e.target.value)}>
                        {f.opts.map((o, i) => <option key={o} value={o}>{f.lbs ? f.lbs[i] : (o || 'Todos')}</option>)}
                      </select>
                    </div>
                  ))}

                  <div className="cat-field">
                    <label className="form-label" htmlFor="f-precio">Precio máx</label>
                    <input id="f-precio" type="number" className="form-input" value={filters.precioMax} onChange={e => hf('precioMax', e.target.value)} placeholder="Sin límite" />
                  </div>
                  <div className="cat-field">
                    <label className="form-label" htmlFor="f-km">Km máx</label>
                    <input id="f-km" type="number" className="form-input" value={filters.kmMax} onChange={e => hf('kmMax', e.target.value)} placeholder="Sin límite" />
                  </div>
                </div>
              </div>
            </div>

            {/* Galería de Coches */}
            <div className="cat-results" ref={galeriaRef}>
              <div className="cat-count" aria-live="polite">
                {error ? '' : `${total} ${total === 1 ? 'coche' : 'coches'}${hasF ? (total === 1 ? ' encontrado' : ' encontrados') : ' en el catálogo'}`}
              </div>

              {error && !loading ? (
                <div className="cat-empty" role="alert">
                  <div className="cat-empty-title">No hemos podido cargar los coches</div>
                  <p className="cat-empty-text">{error}</p>
                  <div className="cat-empty-acciones">
                    <button type="button" className="btn btn-primary" onClick={() => fetch(page)}>Reintentar</button>
                    <a href={enlaceWhatsApp(mensajeWhatsApp('/catalogo'))} target="_blank" rel="noopener noreferrer" className="btn btn-ghost"><IconWhatsApp size={18} />Pregúntanos por WhatsApp</a>
                  </div>
                </div>
              ) : loading && cars.length === 0 ? (
                <div className="cars-grid">
                  {[...Array(6)].map((_, i) => <div key={i} className="skeleton cat-skeleton" aria-hidden="true" />)}
                </div>
              ) : cars.length === 0 ? (
                <div className="cat-empty">
                  <IconFilter size={40} />
                  <div className="cat-empty-title">Sin resultados</div>
                  {hasF && <p className="cat-empty-text">Prueba a quitar algún filtro para ver más coches.</p>}
                </div>
              ) : (
                <div key={claveResultados} className={`cars-grid ${loading ? 'is-loading' : ''}`}>
                  {cars.map((car, i) => (
                    <div key={car._id} data-reveal style={{ '--reveal-i': i % 3 }}>
                      <CarCard car={car} />
                    </div>
                  ))}
                  {/* Tarjeta final: si no está el coche que busca, se lo buscamos (formulario de Exportación) */}
                  <div className="cat-pedido">
                    <IconCar size={40} />
                    <h2 className="cat-pedido-titulo">¿No está el que buscas?</h2>
                    <p className="cat-pedido-texto">Te lo buscamos en Holanda, Alemania y toda Europa.</p>
                    <Link to="/exportacion#pedido" className="btn btn-primary btn-lg">Solicitar bajo pedido</Link>
                  </div>
                </div>
              )}

              {pagination.pages > 1 && (
                <div className="cat-pages">
                  {[...Array(pagination.pages)].map((_, i) => (
                    <button key={i} onClick={() => { setPage(i + 1); fetch(i + 1); }} aria-label={`Página ${i + 1}`} aria-current={page === i + 1 ? 'page' : undefined} className={`cat-page ${page === i + 1 ? 'is-active' : ''}`}>
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
