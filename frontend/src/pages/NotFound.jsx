import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { IconCar, IconPhone } from '../components/Icons';
import { telefono } from '../data/contacto';
import '../catalogo.css';

// Página para direcciones que no existen (enlace mal copiado, coche retirado...)
export default function NotFound() {
  return (
    <>
      <Helmet>
        <title>Página no encontrada — Talleres M.O.</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <section className="ficha-aviso no-encontrada">
        <p className="no-encontrada-codigo" aria-hidden="true">404</p>
        <h1 className="ficha-aviso-titulo">Esta página no existe</h1>
        <p className="ficha-aviso-texto">Puede que el enlace esté mal o que el coche ya se haya vendido.</p>
        <div className="ficha-aviso-acciones">
          <Link to="/" className="btn btn-primary btn-lg">Ir al inicio</Link>
          <Link to="/catalogo" className="btn btn-ghost btn-lg"><IconCar size={18} />Ver catálogo</Link>
          <a href={telefono.enlace} className="btn btn-ghost btn-lg"><IconPhone size={18} />Llamar al {telefono.visible}</a>
        </div>
      </section>
    </>
  );
}
