import { Link, useLocation } from 'react-router-dom';
import { IconPhone, IconCalendar, IconCar, IconWhatsApp } from './Icons';
import { telefono, enlaceWhatsApp, mensajeWhatsApp } from '../data/contacto';
import { useCocheActual } from '../data/cocheActual';

// Barra fija inferior solo en móvil (≤768px, ver index.css): Llamar + acción principal.
// La acción principal depende de la página:
//   Chapa y pintura → Pedir cita (de valoración)
//   Exportación y Catálogo → Buscar mi coche (formulario de Exportación)
//   Ficha de un coche → Me interesa (WhatsApp con el coche ya escrito)
//   Resto → Pedir cita (taller)
// El botón flotante de WhatsApp queda a su derecha.
function AccionPrincipal({ pathname, coche }) {
  if (pathname.startsWith('/chapa-y-pintura')) {
    return <Link to="/chapa-y-pintura/cita" className="mobile-bar-btn mobile-bar-cita"><IconCalendar size={18} />Pedir cita</Link>;
  }
  // Coche vendido (o que no ha cargado): en vez de 'Me interesa', se ofrece buscar uno parecido
  if (pathname.startsWith('/catalogo/') && (!coche || coche.disponible === false)) {
    return <Link to="/exportacion#pedido" className="mobile-bar-btn mobile-bar-cita"><IconCar size={18} />Buscar uno parecido</Link>;
  }
  if (pathname.startsWith('/catalogo/')) {
    return (
      <a href={enlaceWhatsApp(mensajeWhatsApp(pathname, coche))} target="_blank" rel="noopener noreferrer" className="mobile-bar-btn mobile-bar-cita">
        <IconWhatsApp size={18} />Me interesa
      </a>
    );
  }
  if (pathname === '/exportacion') {
    return <a href="#pedido" className="mobile-bar-btn mobile-bar-cita"><IconCar size={18} />Buscar mi coche</a>;
  }
  if (pathname === '/catalogo') {
    return <Link to="/exportacion#pedido" className="mobile-bar-btn mobile-bar-cita"><IconCar size={18} />Buscar mi coche</Link>;
  }
  if (pathname === '/taller') {
    return <a href="#cita" className="mobile-bar-btn mobile-bar-cita"><IconCalendar size={18} />Pedir cita</a>;
  }
  return <Link to="/taller#cita" className="mobile-bar-btn mobile-bar-cita"><IconCalendar size={18} />Pedir cita</Link>;
}

export default function MobileActionBar() {
  const { pathname } = useLocation();
  const coche = useCocheActual();
  // En /admin y en el propio formulario de cita de chapa no se muestra
  if (pathname.startsWith('/admin') || pathname === '/chapa-y-pintura/cita') return null;
  // "La ruta de tu coche" tiene su propia barra fija (ver pages/RutaCoche.jsx)
  if (pathname === '/exportacion/ruta') return null;
  return (
    <>
      <div className="mobile-bar-spacer" aria-hidden="true" />
      <div className="mobile-bar" role="region" aria-label="Contacto rápido">
        <a href={telefono.enlace} className="mobile-bar-btn mobile-bar-call"><IconPhone size={18} />Llamar</a>
        <AccionPrincipal pathname={pathname} coche={coche} />
      </div>
    </>
  );
}
