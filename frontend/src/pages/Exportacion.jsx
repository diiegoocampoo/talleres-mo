import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { IconCar } from '../components/Icons';
import { sendOrder } from '../services/api';
import ServiciosHero from '../components/servicios/ServiciosHero';
import ServiciosCarrusel from '../components/servicios/ServiciosCarrusel';
import { useReveal, fondoCss } from '../components/servicios/hooks';
import { cabecera, seccionServicios, fondoPedido, accionServicio, servicios } from '../data/exportacion';
import '../servicios.css';
const PAISES = ['España', 'Portugal', 'Francia', 'Alemania', 'Italia', 'Marruecos', 'Senegal', 'Guinea', 'Costa de Marfil', 'Nigeria', 'Angola', 'Sudáfrica', 'Otro'];
// Solo son obligatorios nombre, teléfono y qué coche busca; el resto ayuda a afinar.
const schema = z.object({
  nombre: z.string().trim().min(2, 'Escribe tu nombre'),
  telefono: z.string().trim().refine((v) => v.replace(/\D/g, '').length >= 9, 'Escribe un teléfono válido (mínimo 9 cifras)'),
  email: z.union([z.literal(''), z.string().trim().email('Email no válido')]).optional(),
  paisDestino: z.string().optional(),
  descripcion: z.string().trim().min(5, 'Cuéntanos qué coche buscas'),
  marca: z.string().optional(),
  modelo: z.string().optional(),
  añoMin: z.string().optional(),
  presupuesto: z.string().optional(),
  combustible: z.string().optional(),
  tipo: z.string().optional(),
  cambio: z.string().optional(),
  kmMaximos: z.string().optional(),
  urgente: z.boolean().optional(),
  whatsapp: z.boolean().optional(),
});
const VALORES_INICIALES = { whatsapp: true };

// Props de error accesibles para un campo (borde rojo + mensaje enlazado)
const conError = (errors, campo) => (errors[campo]
  ? { 'aria-invalid': true, 'aria-describedby': `ped-${campo}-error` }
  : {});
function ErrorCampo({ errors, campo }) {
  return errors[campo] ? <span id={`ped-${campo}-error`} className="form-error" role="alert">{errors[campo].message}</span> : null;
}

export default function Exportacion() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: VALORES_INICIALES });
  // Si se llega con /exportacion#pedido (p. ej. desde "La ruta de tu coche"), baja al formulario
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === '#pedido') {
      const el = document.getElementById('pedido');
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [hash]);
  const navigate = useNavigate();
  const serviciosRef = useRef(null);
  useReveal(serviciosRef);

  // Botón de la vista ampliada: otra página si el servicio la indica;
  // si no, baja al formulario "Solicitar mi coche" (que no cambia)
  const accion = (servicio) => {
    if (servicio.accion?.to) { navigate(servicio.accion.to); return; }
    document.getElementById('ped-nombre')?.focus({ preventScroll: true });
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('pedido')?.scrollIntoView({ behavior: suave ? 'smooth' : 'auto' });
  };

  const onSubmit = async (data) => { try { await sendOrder(data); toast.success('¡Solicitud enviada! Te escribimos con opciones.'); reset(VALORES_INICIALES); } catch (e) { toast.error(e.message || 'No se pudo enviar. Llámanos al 669 85 17 78.'); } };
  const onInvalido = () => toast.error('Revisa los campos marcados');
  return (
    <>
      <Helmet>
        <title>Exportación de coches — Talleres Mecánicos M.O.</title>
        <meta name="description" content="Venta y exportación internacional de vehículos desde Cantabria, con catálogo y búsqueda personalizada. Cuéntanos qué coche buscas y lo encontramos por ti." />
      </Helmet>
      <ServiciosHero {...cabecera} />
      <section ref={serviciosRef} className="sv-servicios" style={{ '--sv-fondo': fondoCss(seccionServicios.fondo) }} aria-labelledby="servicios-titulo">
        <div className="container" data-reveal>
          <h2 id="servicios-titulo" className="sv-servicios-titulo">{seccionServicios.titulo}</h2>
          <p className="sv-servicios-intro">{seccionServicios.intro}</p>
        </div>
        <ServiciosCarrusel servicios={servicios} accion={accionServicio} onAccion={accion} etiqueta="Servicios de exportación" />
      </section>
      <section id="pedido" className="section sv-fondo-suave" style={{ '--sv-fondo': fondoCss(fondoPedido) }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="section-label section-label-yellow">Bajo pedido</div>
          <h2 className="section-title">Solicitar mi Coche</h2>
          <p className="form-intro">Cuéntanos qué buscas y lo encontramos por ti. Solo necesitamos tu nombre, tu teléfono y qué coche quieres.</p>
          <form onSubmit={handleSubmit(onSubmit, onInvalido)} className="form-card" noValidate>
            <div className="form-grid-2">
              <div className="form-group"><label className="form-label" htmlFor="ped-nombre">Nombre *</label><input id="ped-nombre" autoComplete="name" className={`form-input${errors.nombre ? ' error' : ''}`} placeholder="Tu nombre" {...conError(errors, 'nombre')} {...register('nombre')} /><ErrorCampo errors={errors} campo="nombre" /></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-telefono">Teléfono o WhatsApp *</label><input id="ped-telefono" type="tel" autoComplete="tel" inputMode="tel" className={`form-input${errors.telefono ? ' error' : ''}`} placeholder="666 000 000" {...conError(errors, 'telefono')} {...register('telefono')} /><ErrorCampo errors={errors} campo="telefono" /></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-email">Email (opcional)</label><input id="ped-email" autoComplete="email" type="email" inputMode="email" className={`form-input${errors.email ? ' error' : ''}`} placeholder="correo@ejemplo.com" {...conError(errors, 'email')} {...register('email')} /><ErrorCampo errors={errors} campo="email" /></div>
              <div className="form-group"><label className="form-label" htmlFor="ped-pais">País de destino (opcional)</label><select id="ped-pais" className="form-select" {...register('paisDestino')}><option value="">— Selecciona —</option>{PAISES.map(p => <option key={p} value={p}>{p}</option>)}</select></div>
            </div>
            <div className="form-group"><label className="form-label" htmlFor="ped-descripcion">¿Qué coche buscas? *</label><textarea id="ped-descripcion" className={`form-textarea${errors.descripcion ? ' error' : ''}`} rows={4} placeholder="Ej.: Toyota Corolla híbrido, de 2018 en adelante, hasta 15.000 €" {...conError(errors, 'descripcion')} {...register('descripcion')} /><ErrorCampo errors={errors} campo="descripcion" /></div>
            <details className="form-mas">
              <summary>Afinar búsqueda (opcional)</summary>
              <div className="form-grid-2">
                <div className="form-group"><label className="form-label" htmlFor="ped-marca">Marca</label><input id="ped-marca" className="form-input" placeholder="Ford, Toyota..." {...register('marca')} /></div>
                <div className="form-group"><label className="form-label" htmlFor="ped-modelo">Modelo</label><input id="ped-modelo" className="form-input" placeholder="Focus, Corolla..." {...register('modelo')} /></div>
                <div className="form-group"><label className="form-label" htmlFor="ped-anio">Año mínimo</label><input id="ped-anio" type="number" inputMode="numeric" className="form-input" placeholder="2015" {...register('añoMin')} /></div>
                <div className="form-group"><label className="form-label" htmlFor="ped-presupuesto">Presupuesto (€)</label><input id="ped-presupuesto" type="number" inputMode="numeric" className="form-input" placeholder="15000" {...register('presupuesto')} /></div>
                <div className="form-group"><label className="form-label" htmlFor="ped-combustible">Combustible</label><select id="ped-combustible" className="form-select" {...register('combustible')}><option value="">Indiferente</option><option value="gasolina">Gasolina</option><option value="diesel">Diésel</option><option value="hibrido">Híbrido</option><option value="electrico">Eléctrico</option></select></div>
                <div className="form-group"><label className="form-label" htmlFor="ped-tipo">Tipo</label><select id="ped-tipo" className="form-select" {...register('tipo')}><option value="">Indiferente</option><option value="pequeño">Pequeño</option><option value="berlina">Berlina</option><option value="suv">SUV</option><option value="furgoneta">Furgoneta</option><option value="deportivo">Deportivo</option></select></div>
                <div className="form-group"><label className="form-label" htmlFor="ped-cambio">Cambio</label><select id="ped-cambio" className="form-select" {...register('cambio')}><option value="">Indiferente</option><option value="manual">Manual</option><option value="automatico">Automático</option></select></div>
                <div className="form-group"><label className="form-label" htmlFor="ped-km">Km máximos</label><input id="ped-km" type="number" inputMode="numeric" className="form-input" placeholder="150000" {...register('kmMaximos')} /></div>
              </div>
            </details>
            <div className="check-row">
              <label className="check-label"><input type="checkbox" {...register('whatsapp')} /><span>Prefiero que me escribáis por WhatsApp</span></label>
              <label className="check-label"><input type="checkbox" {...register('urgente')} /><span>Lo necesito con urgencia</span></label>
            </div>
            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={isSubmitting}><IconCar size={20} />{isSubmitting ? 'Enviando...' : 'Buscar mi coche'}</button>
            <p className="form-nota">Te escribimos con opciones. ¿Prefieres hablar? <a href="tel:+34669851778">669 85 17 78</a></p>
          </form>
        </div>
      </section>
    </>
  );
}
