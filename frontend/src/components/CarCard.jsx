import { Link } from 'react-router-dom';
import LazyImage from './LazyImage';
import { API_BASE } from '../services/api';
import { IconGauge, IconBolt } from './Icons';
const fuel = { gasolina:'Gasolina', diesel:'Diésel', hibrido:'Híbrido', electrico:'Eléctrico' };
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

  return (
    <Link to={`/catalogo/${car.slug || car._id}`} className="car-card-link">
      <article className="card car-card">
        <div className="car-card-image">
          {car.fotos?.[0] ? <LazyImage src={getImgUrl(car.fotos[0])} alt={`${car.marca} ${car.modelo}${car.año ? ` (${car.año})` : ''}`} style={{ width: '100%', height: '100%' }} /> : <div className="car-card-noimg" aria-hidden="true">🚗</div>}
          <span className={`badge car-card-status ${car.disponible ? 'badge-hibrido' : 'badge-gasolina'}`}>{car.disponible ? 'Disponible' : 'Vendido'}</span>
          {car.destacado && <span className="badge badge-gasolina car-card-featured">★ Destacado</span>}
        </div>
        <div className="car-card-body">
          <div className="car-card-head">
            <div className="car-card-titles">
              <h3 className="car-card-title">{car.marca} {car.modelo}</h3>
              <div className="car-card-year">{car.año}</div>
            </div>
            <div className="car-card-price">{formatNum(car.precio)} €</div>
          </div>
          <div className="car-card-badges">
            <span className={`badge badge-${car.combustible}`}>{fuel[car.combustible] || car.combustible}</span>
            <span className="badge badge-diesel">{car.cambio === 'automatico' ? 'Auto' : 'Manual'}</span>
          </div>
          <div className="car-card-specs">
            <span><IconGauge />{formatNum(car.kilometros)} km</span>
            {car.potencia && <span><IconBolt />{car.potencia} CV</span>}
          </div>
          <div className="car-card-more">Ver detalles <span aria-hidden="true">→</span></div>
        </div>
      </article>
    </Link>
  );
}
