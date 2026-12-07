import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { sendOrder } from '../services/api';
import ServiceCard from '../components/ServiceCard';
const PAISES = ['España', 'Portugal', 'Francia', 'Alemania', 'Italia', 'Marruecos', 'Senegal', 'Guinea', 'Costa de Marfil', 'Nigeria', 'Angola', 'Sudáfrica', 'Otro'];
export default function Exportacion() {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();
  // Si se llega con /exportacion#pedido (p. ej. desde "La ruta de tu coche"), baja al formulario
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === '#pedido') {
      const el = document.getElementById('pedido');
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [hash]);
  const onSubmit = async (data) => { try { await sendOrder(data); toast.success('¡Pedido enviado!'); reset(); } catch (e) { toast.error(e.message || 'Error al enviar'); } };
  return (
    <>
      <Helmet><title>Exportación — Talleres Mecánicos M.O.</title></Helmet>
      <section className="page-hero">
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(ellipse 50% 80% at 80% 50%,rgba(247,183,49,0.07),transparent 60%)', pointerEvents: 'none' }} />
        <div className="container">
          <div className="section-label section-label-yellow">Internacional</div>
          <h1 className="section-title animate-fadeInUp">Exportación<br />de Vehículos</h1>
          <p className="section-desc animate-fadeInUp delay-1">Venta y exportación internacional desde Cantabria.</p>
          <div className="hero-actions animate-fadeInUp delay-2">
            <Link to="/catalogo" className="btn btn-primary">Ver catálogo</Link>
            <Link to="/exportacion/ruta" className="btn btn-ghost">Solicitar bajo pedido</Link>
          </div>
        </div>
      </section>
      <section className="section" style={{ background: 'var(--bg-base)' }}>
        <div className="container">
          <div className="section-label">Qué ofrecemos</div>
          <h2 className="section-title" style={{ marginBottom: 'clamp(24px, 4vw, 40px)' }}>Nuestros Servicios</h2>
          <div className="services-grid">
            {[
              { icon: '🚗', title: 'Coches para exportar', image: '/img/coches.jpg', desc: 'Vehículos preparados y documentados para exportación inmediata.' },
              { icon: '🔍', title: 'Búsqueda personalizada', image: '/img/evaluacion.jpg', desc: 'Dinos qué quieres y nosotros lo buscamos por ti.' },
              { icon: '🚢', title: 'Transporte internacional', image: '/img/aexportar.jpg', desc: 'Gestionamos el envío hasta el destino final.' },
              { icon: '📄', title: 'Gestión documentación', image: '/img/asesoria.jpg', desc: 'Trámites de exportación y homologación sin complicaciones.' },
            ].map((s, i) => (
              <ServiceCard key={s.title} icon={s.icon} title={s.title} description={s.desc} image={s.image} index={i} />
            ))}
          </div>
        </div>
      </section>
      <section id="pedido" className="section" style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border)' }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="section-label section-label-yellow">Bajo pedido</div>
          <h2 className="section-title">Solicitar mi Coche</h2>
          <p className="form-intro">Cuéntanos qué buscas y lo encontramos por ti.</p>
          <form onSubmit={handleSubmit(onSubmit)} className="form-card">
            <div className="form-section-title">— Datos del cliente</div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label" htmlFor="ped-nombre">Nombre *</label><input id="ped-nombre" autoComplete="name" className="form-input" placeholder="Tu nombre" {...register('nombre', { required: true })} /></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-telefono">Teléfono *</label><input id="ped-telefono" autoComplete="tel" inputMode="tel" className="form-input" placeholder="666 000 000" {...register('telefono', { required: true })} /></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-email">Email *</label><input id="ped-email" autoComplete="email" type="email" className="form-input" placeholder="correo@ejemplo.com" {...register('email', { required: true })} /></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-pais">País de destino *</label><select id="ped-pais" className="form-select" {...register('paisDestino', { required: true })}><option value="">— Selecciona —</option>{PAISES.map(p => <option key={p} value={p}>{p}</option>)}</select></div>
            </div>
            <div className="divider">Características del coche</div>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label" htmlFor="ped-marca">Marca</label><input id="ped-marca" className="form-input" placeholder="Ford, Toyota..." {...register('marca')} /></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-modelo">Modelo</label><input id="ped-modelo" className="form-input" placeholder="Focus, Corolla..." {...register('modelo')} /></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-anio">Año mínimo</label><input id="ped-anio" type="number" className="form-input" placeholder="2015" {...register('añoMin')} /></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-presupuesto">Presupuesto (€)</label><input id="ped-presupuesto" type="number" className="form-input" placeholder="15000" {...register('presupuesto')} /></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-combustible">Combustible</label><select id="ped-combustible" className="form-select" {...register('combustible')}><option value="">Indiferente</option><option value="gasolina">Gasolina</option><option value="diesel">Diésel</option><option value="hibrido">Híbrido</option><option value="electrico">Eléctrico</option></select></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-tipo">Tipo</label><select id="ped-tipo" className="form-select" {...register('tipo')}><option value="">Indiferente</option><option value="pequeño">Pequeño</option><option value="berlina">Berlina</option><option value="suv">SUV</option><option value="furgoneta">Furgoneta</option><option value="deportivo">Deportivo</option></select></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-cambio">Cambio</label><select id="ped-cambio" className="form-select" {...register('cambio')}><option value="">Indiferente</option><option value="manual">Manual</option><option value="automatico">Automático</option></select></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-km">Km máximos</label><input id="ped-km" type="number" className="form-input" placeholder="150000" {...register('kmMaximos')} /></div>
            </div>
            <div className="form-group"><label className="form-label" htmlFor="ped-descripcion">Describe exactamente lo que buscas</label><textarea id="ped-descripcion" className="form-textarea" rows={4} placeholder="Todos los detalles..." {...register('descripcion')} /></div>
            <div className="check-row">
              <label className="check-label"><input type="checkbox" {...register('urgente')} /><span>⚡ Es urgente</span></label>
              <label className="check-label"><input type="checkbox" {...register('whatsapp')} /><span>💬 Contactar por WhatsApp</span></label>
            </div>
            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={isSubmitting}>{isSubmitting ? 'Enviando...' : '🚗 Buscar mi Coche'}</button>
          </form>
        </div>
      </section>
    </>
  );
}
