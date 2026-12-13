import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { telefono } from '../data/contacto';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { IconInstagram, IconTikTok, IconPhone, IconMail, IconCalendar } from './Icons';
export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const fn = () => setScrolled(window.scrollY > 10); window.addEventListener('scroll', fn); return () => window.removeEventListener('scroll', fn); }, []);
  // El menú móvil se cierra con Escape y al cambiar de página (también al pulsar el logo)
  const { pathname } = useLocation();
  const [rutaAbierta, setRutaAbierta] = useState(pathname);
  if (open && rutaAbierta !== pathname) { setOpen(false); }
  if (rutaAbierta !== pathname) setRutaAbierta(pathname);
  useEffect(() => {
    if (!open) return;
    const fn = (e) => { if (e.key === 'Escape') { setOpen(false); document.querySelector('.nav-burger')?.focus(); } };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [open]);
  // Enlaces principales: se usan en escritorio y en el menú móvil.
  // Para añadir una sección nueva basta con añadir un objeto { to, label } aquí.
  const links = [{ to: '/', label: 'Inicio' }, { to: '/taller', label: <span translate="no">Taller</span> }, { to: '/chapa-y-pintura', label: 'Chapa y Pintura' },{ to: '/exportacion', label: 'Exportación' }, { to: '/catalogo', label: 'Catálogo' }];
  return (
    <nav className={`site-nav${scrolled ? ' is-scrolled' : ''}`} aria-label="Navegación principal">
      <div className="container nav-container">
        <Link to="/" className="nav-logo-link" aria-label="Talleres Mecánicos M.O. — Inicio" onClick={() => setOpen(false)}>
          <img src="/logo.png" alt="" className="nav-logo-img" width="46" height="46" />
          <div>
            <div className="nav-logo-text">TALLERES<br /><span>MECÁNICOS</span> M.O.</div>
            <div className="nav-logo-sub">Maliaño · Cantabria</div>
          </div>
        </Link>
        <div className="nav-links">
          {links.map(l => <NavLink key={l.to} to={l.to} end={l.to === '/'} className="nav-link">{l.label}</NavLink>)}
          <span className="nav-sep" aria-hidden="true" />
          <button type="button" onClick={toggleTheme} className="nav-icon-btn" aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}>{theme === 'dark' ? '☀' : '☾'}</button>
          <a href="https://www.instagram.com/mecanicosmoexport/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="nav-icon-btn">
            <IconInstagram size={16} />
          </a>
          <a href="https://www.tiktok.com/@mecanicosmoexport" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="nav-icon-btn">
            <IconTikTok size={16} />
          </a>
          {isAdmin && <><Link to="/admin/panel" className="btn btn-primary btn-sm nav-admin-btn">Panel</Link><button type="button" onClick={logout} className="nav-logout">Salir</button></>}
          <Link to="/taller#cita" className="btn btn-primary btn-sm nav-cta"><IconCalendar size={16} />Pedir cita</Link>
        </div>
        <div className="nav-mobile-actions">
          <a href={telefono.enlace} className="nav-icon-btn" aria-label={`Llamar al ${telefono.visible}`}><IconPhone size={18} /></a>
          <a href="mailto:mecanicosm.o.25@gmail.com" className="nav-icon-btn nav-email" aria-label="Enviar un email"><IconMail size={18} /></a>
        </div>
        <button type="button" className="nav-burger" onClick={() => setOpen(!open)} aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open} aria-controls="mobile-menu">
          <span className={`burger-icon${open ? ' is-open' : ''}`} aria-hidden="true"><span /><span /><span /></span>
        </button>
      </div>
      {open && (
        <div id="mobile-menu" className="mobile-menu">
          <div className="mobile-menu-inner">
            {links.map(l => <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setOpen(false)} className="mobile-menu-link">{l.label}</NavLink>)}
            <div className="mobile-menu-cta">
              <Link to="/taller#cita" onClick={() => setOpen(false)} className="btn btn-primary"><IconCalendar size={18} />Pedir cita</Link>
              <a href={telefono.enlace} className="btn btn-steel"><IconPhone size={18} />Llamar</a>
            </div>
            {isAdmin && (
              <div className="mobile-menu-section">
                <NavLink to="/admin/panel" onClick={() => setOpen(false)} className="mobile-menu-link">Panel</NavLink>
                <button type="button" onClick={logout} className="mobile-menu-theme" style={{ marginTop: 4 }}>Salir</button>
              </div>
            )}
            <div className="mobile-menu-section">
              <div className="mobile-menu-heading">Síguenos</div>
              <div className="mobile-menu-row">
                <a href="https://www.instagram.com/mecanicosmoexport/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="nav-icon-btn">
                  <IconInstagram size={18} />
                </a>
                <a href="https://www.tiktok.com/@mecanicosmoexport" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="nav-icon-btn">
                  <IconTikTok size={18} />
                </a>
              </div>
            </div>
            <button type="button" onClick={toggleTheme} className="mobile-menu-theme">{theme === 'dark' ? '☀ Modo claro' : '☾ Modo oscuro'}</button>
            {!isAdmin && <NavLink to="/admin" onClick={() => setOpen(false)} className="mobile-menu-link is-subtle">Panel Administrativo</NavLink>}
          </div>
        </div>
      )}
    </nav>
  );
}
