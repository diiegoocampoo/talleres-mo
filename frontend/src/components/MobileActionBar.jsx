import { Link, useLocation } from 'react-router-dom';
import { IconPhone, IconCalendar, IconCar } from './Icons';
import { telefono } from '../data/contacto';

// Barra fija inferior solo en móvil (≤768px, ver index.css): Llamar + acción principal.
// La acción principal depende de la página:
//   Chapa y pintura → Pedir cita (de valoración, /chapa-y-pintura/cita)
//   Exportación     → Buscar mi coche (formulario de Exportación)
//   Taller          → Pedir cita (baja al formulario de la página)
//   Resto (Inicio…) → Pedir cita (taller)
// En el catálogo y en la ficha de un coche no hay barra: solo el botón flotante de WhatsApp.
// El botón flotante de WhatsApp queda a la derecha de la barra.
function AccionPrincipal({ pathname }) {
  if (pathname.startsWith('/chapa-y-pintura')) {
    return <Link to="/chapa-y-pintura/cita" className="mobile-bar-btn mobile-bar-cita"><IconCalendar size={18} />Pedir cita</Link>;
  }
  if (pathname === '/exportacion') {
    return <a href="#pedido" className="mobile-bar-btn mobile-bar-cita"><IconCar size={18} />Buscar mi coche</a>;
  }
  if (pathname.startsWith('/exportacion')) {
    return <Link to="/exportacion#pedido" className="mobile-bar-btn mobile-bar-cita"><IconCar size={18} />Buscar mi coche</Link>;
  }
  if (pathname === '/taller') {
    return <a href="#cita" className="mobile-bar-btn mobile-bar-cita"><IconCalendar size={18} />Pedir cita</a>;
  }
  return <Link to="/taller#cita" className="mobile-bar-btn mobile-bar-cita"><IconCalendar size={18} />Pedir cita</Link>;
}

export default function MobileActionBar() {
  const { pathname } = useLocation();
  // En /admin y en el propio formulario de cita de chapa no se muestra
  if (pathname.startsWith('/admin') || pathname === '/chapa-y-pintura/cita') return null;
  // "La ruta de tu coche" tiene su propia barra fija (ver pages/RutaCoche.jsx)
  if (pathname === '/exportacion/ruta') return null;
  // Catálogo y ficha de coche: sin barra (queda el botón flotante de WhatsApp)
  if (pathname === '/catalogo' || pathname.startsWith('/catalogo/')) return null;
  return (
    <>
      <div className="mobile-bar-spacer" aria-hidden="true" />
      <div className="mobile-bar" role="region" aria-label="Contacto rápido">
        <a href={telefono.enlace} className="mobile-bar-btn mobile-bar-call"><IconPhone size={18} />Llamar</a>
        <AccionPrincipal pathname={pathname} />
      </div>
    </>
  );
}
