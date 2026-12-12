import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { getCarById, API_BASE, sendCarInterest } from '../services/api';
import { setCocheActual } from '../data/cocheActual';
import { telefono, enlaceWhatsApp, mensajeWhatsApp, formatoPrecio } from '../data/contacto';
import { IconCar, IconPhone, IconWhatsApp, IconMail } from '../components/Icons';
import '../catalogo.css';

const fuel = { gasolina: 'Gasolina', diesel: 'Diésel', hibrido: 'Híbrido', electrico: 'Eléctrico' };
const CAMBIOS = { manual: 'Manual', automatico: 'Automático' };
const TIPOS = { 'pequeño': 'Pequeño', berlina: 'Berlina', suv: 'SUV', furgoneta: 'Furgoneta', deportivo: 'Deportivo', otro: 'Otro' };
const mayuscula = (t) => (t && typeof t === 'string' ? t.charAt(0).toUpperCase() + t.slice(1) : null);

export default function CarDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  // 'no-existe' (404) o 'conexion' (servidor caído / sin red)
  const [fallo, setFallo] = useState(null);
  const [intento, setIntento] = useState(0);
  const [idx, setIdx] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nombre: '', telefono: '', email: '', mensaje: '' });
  const [sending, setSending] = useState(false);
  // Fotos que no han cargado (se muestra la silueta en su lugar)
  const [rotas, setRotas] = useState([]);
  const marcarRota = (i) => setRotas((r) => (r.includes(i) ? r : [...r, i]));

  const formatNum = (val) => {
    if (val === null || val === undefined) return '0';
    const num = Number(val);
    return isNaN(num) ? val.toString() : num.toLocaleString('es-ES');
  };

  const getImgUrl = (path) => {
    if (!path || typeof path !== 'string') return '';
    return path.startsWith('http') ? path : `${API_BASE}${path}`;
  };

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setFallo(null);
    setIdx(0);
    setRotas([]);

    getCarById(id)
      .then(res => {
        if (mounted) {
          setCar(res);
          setLoading(false);
        }
      })
      .catch(err => {
        if (mounted) {
          setCar(null);
          setFallo(err.status === 404 ? 'no-existe' : 'conexion');
          setLoading(false);
        }
      });

    return () => { mounted = false; };
  }, [id, intento]);

  // El botón de WhatsApp y la barra del móvil escriben "me interesa el …" con este coche
  useEffect(() => {
    setCocheActual(car);
    return () => setCocheActual(null);
  }, [car]);

  const send = async (e) => {
    e.preventDefault();
    if (!car) return;
    setSending(true);
    try {
      await sendCarInterest({
        ...form,
        cocheId: car._id,
        cocheMarca: car.marca,
        cocheModelo: car.modelo,
        cocheAño: car.año,
      });
      toast.success('¡Enviado! Te llamamos pronto.');
      setShowForm(false);
      setForm({ nombre: '', telefono: '', email: '', mensaje: '' });
    } catch (e) {
      toast.error(e.message || 'No se pudo enviar. Llámanos al 669 85 17 78.');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--red)', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: 20 }}></div>
        <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: 2 }}>CARGANDO VEHÍCULO...</div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!car) {
    const conexion = fallo === 'conexion';
    return (
      <div className="ficha-aviso">
        <IconCar size={56} />
        <h1 className="ficha-aviso-titulo">{conexion ? 'No hemos podido cargar el coche' : 'Este coche ya no está en el catálogo'}</h1>
        <p className="ficha-aviso-texto">
          {conexion
            ? 'Puede que el servidor esté arrancando. Inténtalo de nuevo en unos segundos.'
            : 'Puede que el enlace esté mal o que el coche ya se haya vendido.'}
        </p>
        <div className="ficha-aviso-acciones">
          {conexion
            ? <button type="button" className="btn btn-primary btn-lg" onClick={() => setIntento((n) => n + 1)}>Reintentar</button>
            : <Link to="/catalogo" className="btn btn-primary btn-lg">Ver coches disponibles</Link>}
          <a href={enlaceWhatsApp(mensajeWhatsApp('/catalogo'))} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-lg"><IconWhatsApp size={18} />Pregúntanos por WhatsApp</a>
        </div>
      </div>
    );
  }

  const fotos = Array.isArray(car.fotos) ? car.fotos : [];
  const extras = Array.isArray(car.extras) ? car.extras.filter(Boolean) : [];
  const nombre = `${car.marca} ${car.modelo}`;
  const disponible = car.disponible !== false;
  const fotoActualRota = rotas.includes(idx);
  // Solo se muestran los datos que existen (nada de 'N/D' ni valores inventados)
  const ficha = [
    ['Carrocería', TIPOS[car.tipo] || mayuscula(car.tipo)],
    ['Combustible', fuel[car.combustible]],
    ['Cambio', CAMBIOS[car.cambio]],
    ['Potencia', car.potencia ? `${car.potencia} CV` : null],
    ['Color', mayuscula(car.color)],
    ['Puertas', car.puertas || null],
  ].filter(([, v]) => v);
  const descripcionMeta = `${nombre} ${car.año || ''} · ${formatNum(car.kilometros)} km · ${formatoPrecio(car.precio)}. Coche en venta en Talleres M.O., Maliaño (Cantabria). Pregunta por WhatsApp o llama al 669 85 17 78.`.replace(/\s+/g, ' ');

  return (
    <>
      <Helmet>
        <title>{`${nombre} ${car.año || ''} — ${formatoPrecio(car.precio)} | Talleres M.O. Maliaño`.replace(/\s+/g, ' ')}</title>
        <meta name="description" content={descripcionMeta} />
        <meta property="og:title" content={`${nombre} ${car.año || ''} — Talleres M.O.`} />
        <meta property="og:description" content={descripcionMeta} />
        {fotos[0] && <meta property="og:image" content={getImgUrl(fotos[0])} />}
      </Helmet>

      {/* Navegación superior */}
      <div className="ficha-migas">
        <div className="container ficha-migas-inner">
          <nav aria-label="Ruta de navegación" className="ficha-migas-nav">
            <Link to="/" className="detail-crumb-hide">Inicio</Link>
            <span className="detail-crumb-hide" aria-hidden="true">/</span>
            <Link to="/catalogo">Catálogo</Link>
            <span aria-hidden="true">/</span>
            <span className="ficha-migas-actual" aria-current="page">{nombre}</span>
          </nav>
          <button type="button" onClick={() => navigate(-1)} className="btn btn-ghost btn-sm ficha-volver"><span aria-hidden="true">←</span> Volver</button>
        </div>
      </div>

      <div className="container section-sm ficha">
        <div className="detail-grid">

          {/* Galería */}
          <div className="gallery-section">
            <div className="car-detail-photo">
              {fotos[idx] && !fotoActualRota ? (
                <img key={fotos[idx]} src={getImgUrl(fotos[idx])} alt={`${nombre} — foto ${idx + 1} de ${fotos.length}`} onError={() => marcarRota(idx)} />
              ) : (
                <div className="ficha-sin-foto">
                  <IconCar size={56} />
                  <span>{fotos.length ? 'Foto no disponible' : 'Sin fotos todavía'}</span>
                </div>
              )}
              {!disponible && <span className="ficha-vendido">Vendido</span>}
            </div>

            {fotos.length > 1 && (
              <div className="ficha-miniaturas" role="group" aria-label="Fotos del coche">
                {fotos.map((f, i) => (
                  <button
                    key={f + i}
                    type="button"
                    onClick={() => setIdx(i)}
                    className={`ficha-miniatura${i === idx ? ' is-activa' : ''}`}
                    aria-label={`Ver foto ${i + 1} de ${fotos.length}`}
                    aria-pressed={i === idx}
                  >
                    {rotas.includes(i)
                      ? <IconCar size={22} />
                      : <img src={getImgUrl(f)} alt="" onError={() => marcarRota(i)} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Información principal */}
          <div className="specs-section">
            <div className="detail-card ficha-principal">
              <div className="ficha-badges">
                {!disponible && <span className="badge ficha-badge-vendido">Vendido</span>}
                {fuel[car.combustible] && <span className={`badge badge-${car.combustible}`}>{fuel[car.combustible]}</span>}
                {CAMBIOS[car.cambio] && <span className="badge badge-diesel">{CAMBIOS[car.cambio]}</span>}
              </div>
              <h1 className="ficha-titulo">{car.marca}<br />{car.modelo}</h1>
              <p className="ficha-sub">{[car.año && `Año ${car.año}`, car.kilometros != null && `${formatNum(car.kilometros)} km`].filter(Boolean).join(' · ')}</p>
              <p className="ficha-precio">{formatoPrecio(car.precio)}</p>
              {disponible ? (
                <div className="ficha-acciones">
                  <a href={enlaceWhatsApp(mensajeWhatsApp('/catalogo/', car))} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-lg"><IconWhatsApp size={20} />Me interesa este coche</a>
                  <a href={telefono.enlace} className="btn btn-ghost btn-lg"><IconPhone size={18} />Llamar</a>
                </div>
              ) : (
                <div className="ficha-acciones">
                  <p className="ficha-vendido-texto">Este coche ya está vendido.</p>
                  <Link to="/exportacion#pedido" className="btn btn-primary btn-lg"><IconCar size={20} />Te buscamos uno parecido</Link>
                </div>
              )}
            </div>

            {car.descripcion?.trim() && (
              <div className="detail-card">
                <h2 className="ficha-apartado">Descripción</h2>
                <p className="ficha-descripcion">{car.descripcion}</p>
              </div>
            )}

            {extras.length > 0 && (
              <div className="detail-card">
                <h2 className="ficha-apartado">Equipamiento destacado</h2>
                <ul className="ficha-extras">
                  {extras.map((ex) => <li key={ex} className="badge badge-diesel">{ex}</li>)}
                </ul>
              </div>
            )}

            {ficha.length > 0 && (
              <div className="detail-card">
                <h2 className="ficha-apartado">Ficha técnica</h2>
                <dl className="ficha-tecnica">
                  {ficha.map(([label, value]) => (
                    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                  ))}
                </dl>
              </div>
            )}

            {disponible && (
              <>
                <button type="button" className="btn btn-ghost btn-lg btn-block" onClick={() => setShowForm(!showForm)} aria-expanded={showForm}>
                  <IconMail size={18} />{showForm ? 'Cerrar formulario' : 'Prefiero que me llaméis'}
                </button>

                {showForm && (
                  <form onSubmit={send} className="detail-card ficha-form">
                    <p className="ficha-form-intro">Déjanos tu teléfono y te llamamos para hablar del {nombre}.</p>
                    <label className="form-label" htmlFor="int-nombre">Nombre</label>
                    <input id="int-nombre" className="form-input" autoComplete="name" placeholder="Tu nombre" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required />
                    <label className="form-label" htmlFor="int-telefono">Teléfono</label>
                    <input id="int-telefono" type="tel" className="form-input" autoComplete="tel" inputMode="tel" placeholder="666 000 000" value={form.telefono} onChange={e => setForm({ ...form, telefono: e.target.value })} required />
                    <label className="form-label" htmlFor="int-mensaje">Mensaje (opcional)</label>
                    <textarea id="int-mensaje" className="form-textarea" placeholder="¿Cuándo te viene bien que te llamemos?" value={form.mensaje} onChange={e => setForm({ ...form, mensaje: e.target.value })} />
                    <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={sending}>{sending ? 'Enviando...' : 'Enviar'}</button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
