import { Link, useLocation } from 'react-router-dom';
import { IconPhone, IconCalendar } from './Icons';

// Barra fija inferior solo en móvil (≤768px, ver index.css): Llamar + Pedir cita.
// El botón flotante de WhatsApp queda a su derecha. No se muestra en /admin.
export default function MobileActionBar() {
  const { pathname } = useLocation();
  // En /admin y en el propio formulario de cita de chapa no se muestra
  if (pathname.startsWith('/admin') || pathname === '/chapa-y-pintura/cita') return null;
  // "La ruta de tu coche" tiene su propia barra fija (ver pages/RutaCoche.jsx)
  if (pathname === '/exportacion/ruta') return null;
  if (pathname.startsWith('/chapa-y-pintura')) {
    return (
      <>
        <div className="mobile-bar-spacer" aria-hidden="true" />
        <div className="mobile-bar" role="region" aria-label="Contacto rápido">
          <a href="tel:669851778" className="mobile-bar-btn mobile-bar-call"><IconPhone size={18} />Llamar</a>
          <Link to="/chapa-y-pintura/cita" className="mobile-bar-btn mobile-bar-cita"><IconCalendar size={18} />Pedir cita</Link>
        </div>
      </>
    );
  }
  return (
    <>
      <div className="mobile-bar-spacer" aria-hidden="true" />
      <div className="mobile-bar" role="region" aria-label="Contacto rápido">
        <a href="tel:669851778" className="mobile-bar-btn mobile-bar-call"><IconPhone size={18} />Llamar</a>
        {pathname === '/taller'
          ? <a href="#cita" className="mobile-bar-btn mobile-bar-cita"><IconCalendar size={18} />Pedir cita</a>
          : <Link to="/taller#cita" className="mobile-bar-btn mobile-bar-cita"><IconCalendar size={18} />Pedir cita</Link>}
      </div>
    </>
  );
}
