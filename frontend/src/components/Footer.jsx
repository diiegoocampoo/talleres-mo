import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { enlaceWhatsApp, mensajeWhatsApp, telefono, direccion, horario } from '../data/contacto';
import { useCocheActual } from '../data/cocheActual';
import { IconInstagram, IconTikTok, IconWhatsApp, IconPhone, IconPin, IconClock } from './Icons';
export default function Footer() {
  const { pathname } = useLocation();
  const coche = useCocheActual();
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const isOpen = day >= 1 && day <= 5 && mins >= 420 && mins < 1020;
  const isSaturday = day === 6;
  const dotColor = isOpen ? '#4ade80' : isSaturday ? '#fbbf24' : '#f87171';
  const badgeText = isOpen ? 'Abierto ahora' : isSaturday ? 'Sábado · solo con cita previa' : 'Ahora cerrado · Déjanos tu cita y te llamamos';
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo"><img src="/logo.png" alt="" width="32" height="32" loading="lazy" /> TALLERES M.O.</div>
            <p className="footer-text">Mecánica, chapa y pintura y venta de coches en Maliaño, Cantabria.</p>
            <div className="footer-actions">
              <a href={telefono.enlace} className="btn btn-primary btn-sm"><IconPhone size={15} />Llamar</a>
              <a href={enlaceWhatsApp(mensajeWhatsApp(pathname, pathname.startsWith('/catalogo/') ? coche : null))} target="_blank" rel="noopener noreferrer" className="btn btn-steel btn-sm"><IconWhatsApp size={15} />WhatsApp</a>
              <a href="https://www.instagram.com/mecanicosmoexport/" target="_blank" rel="noopener noreferrer" className="btn btn-steel btn-sm"><IconInstagram size={15} />Instagram</a>
              <a href="https://www.tiktok.com/@mecanicosmoexport" target="_blank" rel="noopener noreferrer" className="btn btn-steel btn-sm"><IconTikTok size={15} />TikTok</a>
            </div>
          </div>
          <nav aria-label="Enlaces del pie de página">
            <div className="footer-heading">Navegación</div>
            <ul className="footer-links">
              {[['/', 'Inicio'], ['/taller', 'Taller'], ['/chapa-y-pintura', 'Chapa y Pintura'],['/exportacion', 'Exportación'], ['/catalogo', 'Catálogo']].map(([to, label]) => <li key={to}><Link to={to} className="footer-link">{label}</Link></li>)}
            </ul>
          </nav>
          <div>
            <div className="footer-heading">Contacto</div>
            <a href={direccion.mapa} target="_blank" rel="noopener noreferrer" className="footer-contact"><IconPin size={16} />{direccion.calle}, {direccion.cp} {direccion.localidad}</a>
            <a href={telefono.enlace} className="footer-contact"><IconPhone size={16} />{telefono.visible}</a>
            <div className="footer-hours-title"><IconClock size={16} />Horario</div>
            <div className="footer-status" style={{ border: `1px solid ${dotColor}55`, color: dotColor }} role="status">
              <span className="footer-status-dot" style={{ background: dotColor }} />
              {badgeText}
            </div>
            <div className="footer-hours">
              {horario.map(({ dias: d, horas: h }) => (
                <div key={d} className="footer-hours-row">
                  <span>{d}</span>
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Talleres Mecánicos M.O.</span>
          <Link to="/admin" className="footer-admin">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
