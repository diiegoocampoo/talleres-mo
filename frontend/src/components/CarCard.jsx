import { useState } from 'react';
import { Link } from 'react-router-dom';
import LazyImage from './LazyImage';
import { API_BASE } from '../services/api';
import { IconGauge, IconCalendar, IconFuel, IconGearbox, IconCar } from './Icons';
const fuel = { gasolina:'Gasolina', diesel:'Diésel', hibrido:'Híbrido', electrico:'Eléctrico' };
// Etiqueta "Nuevo": coches añadidos al catálogo en los últimos 21 días
const DIAS_NUEVO = 21;
export default function CarCard({ car }) {
  const formatNum = (val) => {
    if (val === null || val === undefined) return '0';
    const num = Number(val);
    return isNaN(num) ? val.toString() : num.toLocaleString('es-ES');
  };
  const getImgUrl = (path) => {
    if (!path || typeof path !== 'string') return '';
    return path.startsWith('http') ? path : `${API_BASE}${path}`;
  };
  // Fecha de referencia fijada al montar la tarjeta
  const [ahora] = useState(() => Date.now());
  const esNuevo = car.createdAt && (ahora - new Date(car.createdAt).getTime()) < DIAS_NUEVO * 864e5;

  return (
    <Link to={`/catalogo/${car.slug || car._id}`} className="car-card-link">
      <article className={`car-card ${car.disponible ? '' : 'is-sold'}`}>
        <div className="car-card-image">
          {/* Silueta detrás de la foto: se ve si no hay foto o si no carga */}
          <div className="car-card-noimg" aria-hidden="true"><IconCar size={48} /></div>
          {car.fotos?.[0] && <LazyImage src={getImgUrl(car.fotos[0])} alt={`${car.marca} ${car.modelo}${car.año ? ` (${car.año})` : ''}`} style={{ width: '100%', height: '100%', background: 'transparent', position: 'relative' }} />}
          <div className="car-card-tags">
            {car.destacado && <span className="car-tag car-tag-featured">★ Destacado</span>}
            {esNuevo && <span className="car-tag car-tag-new">Nuevo</span>}
            <span className={`car-card-status ${car.disponible ? '' : 'is-sold'}`}>{car.disponible ? 'Disponible' : 'Vendido'}</span>
          </div>
          {/* Precio como pegatina de parabrisas */}
          <div className="car-card-price">{formatNum(car.precio)}<span> €</span></div>
        </div>
        <div className="car-card-body">
          <h3 className="car-card-title">{car.marca} {car.modelo}</h3>
          <ul className="car-card-specs">
            <li><IconCalendar size={16} /><span className="sr-only">Año: </span>{car.año}</li>
            <li><IconGauge /><span className="sr-only">Kilómetros: </span>{formatNum(car.kilometros)} km</li>
            <li><IconFuel /><span className="sr-only">Combustible: </span>{fuel[car.combustible] || car.combustible}</li>
            <li><IconGearbox /><span className="sr-only">Cambio: </span>{car.cambio === 'automatico' ? 'Automático' : 'Manual'}</li>
          </ul>
          <div className="car-card-more">
            <span className="car-card-power">{car.potencia ? `${car.potencia} CV` : ''}</span>
            <span className="car-card-cta">Ver ficha <span aria-hidden="true">→</span></span>
          </div>
        </div>
      </article>
    </Link>
  );
}
