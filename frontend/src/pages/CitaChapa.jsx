// ============================================================
// pages/CitaChapa.jsx — Pedir cita de VALORACIÓN / PRESUPUESTO
// de chapa y pintura. Formulario en 3 pasos:
//   1) Datos del cliente y del vehículo
//   2) Daño, seguro, descripción y fotos (máx. 3)
//   3) Elegir día y hora entre los huecos libres
// ============================================================
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { getDisponibilidad, crearCita } from '../services/api';
import { IconCalendar, IconPhone } from '../components/Icons';
import { TIPOS_DANO, fechaLarga, fechaCorta } from '../utils/citas';
import '../citas.css';

const MAX_FOTOS = 3;
const MAX_MB = 5;
const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

const vacio = { nombre: '', telefono: '', email: '', matricula: '', marca: '', modelo: '', tipoDano: '', seguroUsa: 'false', seguroCompania: '', descripcion: '' };

// Mismas reglas que el servidor, para avisar antes de enviar
const validarPaso = (paso, d) => {
  const e = {};
  if (paso === 1) {
    if (d.nombre.trim().length < 2) e.nombre = 'Escribe tu nombre';
    if (!/^(?:\+34|0034)?[6789]\d{8}$/.test(d.telefono.replace(/\s+/g, ''))) e.telefono = 'Teléfono no válido (9 cifras)';
    if (d.email.trim() && !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(d.email.trim())) e.email = 'Email no válido';
    if (!/^[A-Z0-9]{4,12}$/.test(d.matricula.toUpperCase().replace(/[\s-]/g, ''))) e.matricula = 'Matrícula no válida';
    if (!d.marca.trim()) e.marca = 'Obligatorio';
    if (!d.modelo.trim()) e.modelo = 'Obligatorio';
  }
  if (paso === 2) {
    if (!d.tipoDano) e.tipoDano = 'Elige el tipo de daño';
    if (d.seguroUsa === 'true' && !d.seguroCompania.trim()) e.seguroCompania = 'Indica la compañía';
    if (d.descripcion.length > 1000) e.descripcion = 'Máximo 1000 caracteres';
  }
  return e;
};

export default function CitaChapa() {
  const [paso, setPaso] = useState(1);
  const [datos, setDatos] = useState(vacio);
  const [errores, setErrores] = useState({});
  const [fotos, setFotos] = useState([]); // [{ file, url }]
  const [web, setWeb] = useState(''); // campo trampa anti-robots
  const [abiertoEn] = useState(() => Date.now()); // anti-robots: cuándo se abrió el formulario

  const [dias, setDias] = useState(null); // null = cargando
  const [errorDias, setErrorDias] = useState('');
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [confirmada, setConfirmada] = useState(null);

  const cargarDias = async () => {
    setErrorDias('');
    try {
      const d = await getDisponibilidad();
      setDias(d.dias.filter(x => x.abierto && x.huecos.length > 0));
    } catch (e) {
      setDias([]);
      setErrorDias(e.message);
    }
  };
  useEffect(() => { cargarDias(); }, []);

  // Libera la memoria de las vistas previas de fotos al salir de la página
  const fotosRef = useRef(fotos);
  useEffect(() => { fotosRef.current = fotos; }, [fotos]);
  useEffect(() => () => fotosRef.current.forEach(f => URL.revokeObjectURL(f.url)), []);

  const diaElegido = useMemo(() => (dias || []).find(d => d.fecha === fecha), [dias, fecha]);

  const set = (k) => (e) => { setDatos({ ...datos, [k]: e.target.value }); if (errores[k]) setErrores({ ...errores, [k]: undefined }); };

  const irA = (n) => { setPaso(n); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const siguiente = () => {
    const e = validarPaso(paso, datos);
    setErrores(e);
    if (Object.keys(e).length) { toast.error('Revisa los campos marcados'); return; }
    irA(paso + 1);
  };

  const añadirFotos = (e) => {
    const nuevas = Array.from(e.target.files || []);
    e.target.value = '';
    const validas = [];
    for (const f of nuevas) {
      if (fotos.length + validas.length >= MAX_FOTOS) { toast.error(`Máximo ${MAX_FOTOS} fotos`); break; }
      if (f.type && !TIPOS_FOTO.includes(f.type)) { toast.error(`${f.name}: formato no admitido`); continue; }
      if (f.size > MAX_MB * 1024 * 1024) { toast.error(`${f.name}: pesa más de ${MAX_MB} MB`); continue; }
      validas.push({ file: f, url: URL.createObjectURL(f) });
    }
    if (validas.length) setFotos([...fotos, ...validas]);
  };
  const quitarFoto = (i) => { URL.revokeObjectURL(fotos[i].url); setFotos(fotos.filter((_, idx) => idx !== i)); };

  const enviar = async () => {
    if (!fecha || !hora) { toast.error('Elige día y hora'); return; }
    setEnviando(true);
    try {
      const fd = new FormData();
      Object.entries(datos).forEach(([k, v]) => fd.append(k, v));
      fd.append('fecha', fecha);
      fd.append('hora', hora);
      fd.append('web', web);
      fd.append('t', String(abiertoEn));
      fotos.forEach(f => fd.append('fotos', f.file));
      await crearCita(fd);
      setConfirmada({ fecha, hora });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      toast.error(e.message);
      if (e.status === 409 || (e.status === 400 && /hora|hueco/i.test(e.message))) { setHora(''); cargarDias(); }
    } finally {
      setEnviando(false);
    }
  };

  // ---------- Pantalla final ----------
  if (confirmada) {
    return (
      <>
        <Helmet><title>Cita solicitada — Talleres Mecánicos M.O.</title></Helmet>
        <section className="section">
          <div className="container cita-container">
            <div className="form-card cita-ok">
              <div className="cita-ok-icon" aria-hidden="true">✓</div>
              <h1 className="section-title">¡Cita solicitada!</h1>
              <p className="cita-ok-text">Te esperamos el <strong>{fechaLarga(confirmada.fecha)}</strong> a las <strong>{confirmada.hora}</strong> para valorar el daño.</p>
              <p className="cita-ok-sub">Te llamaremos para confirmarla. Si necesitas cambiarla, llámanos al <a href="tel:+34669851778">669 85 17 78</a>.</p>
              <div className="hero-actions" style={{ justifyContent: 'center' }}>
                <Link to="/" className="btn btn-primary">Volver al inicio</Link>
                <Link to="/chapa-y-pintura" className="btn btn-ghost">Chapa y Pintura</Link>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  const campo = (k, label, props = {}) => (
    <div className="form-group">
      <label className="form-label" htmlFor={`cc-${k}`}>{label}</label>
      <input id={`cc-${k}`} className={`form-input${errores[k] ? ' error' : ''}`} value={datos[k]} onChange={set(k)} aria-invalid={!!errores[k]} {...props} />
      {errores[k] && <span className="form-error">{errores[k]}</span>}
    </div>
  );

  return (
    <>
      <Helmet>
        <title>Pedir cita de valoración — Chapa y Pintura — Talleres M.O.</title>
        <meta name="description" content="Pide cita online para valorar y presupuestar daños de chapa y pintura en Talleres M.O. (Maliaño, Cantabria)." />
      </Helmet>
      <section className="page-hero page-hero-sm">
        <div className="container cita-container">
          <div className="section-label">Chapa y Pintura</div>
          <h1 className="section-title">Cita de valoración</h1>
          <p className="section-desc">Revisamos el daño y te damos presupuesto sin compromiso. Tardas 2 minutos.</p>
        </div>
      </section>

      <section className="section cita-section">
        <div className="container cita-container">
          <ol className="cita-pasos" aria-label="Pasos">
            {['Tus datos', 'El daño', 'Día y hora'].map((t, i) => (
              <li key={t} className={`cita-paso${paso === i + 1 ? ' is-actual' : ''}${paso > i + 1 ? ' is-hecho' : ''}`} aria-current={paso === i + 1 ? 'step' : undefined}>
                <span className="cita-paso-num">{paso > i + 1 ? '✓' : i + 1}</span><span className="cita-paso-txt">{t}</span>
              </li>
            ))}
          </ol>

          <div className="form-card">
            {/* Campo trampa: invisible para personas; si un robot lo rellena, la cita se descarta */}
            <div className="cita-trampa" aria-hidden="true">
              <label htmlFor="cc-web">No rellenar</label>
              <input id="cc-web" name="web" tabIndex={-1} autoComplete="off" value={web} onChange={e => setWeb(e.target.value)} />
            </div>

            {paso === 1 && (
              <>
                <div className="form-section-title">— Tus datos</div>
                {campo('nombre', 'Nombre *', { autoComplete: 'name', placeholder: 'Tu nombre' })}
                <div className="form-grid-2">
                  {campo('telefono', 'Teléfono *', { autoComplete: 'tel', inputMode: 'tel', type: 'tel', placeholder: '612 345 678' })}
                  {campo('email', 'Email (opcional)', { autoComplete: 'email', type: 'email', inputMode: 'email', placeholder: 'correo@ejemplo.com' })}
                </div>
                <div className="form-section-title">— Tu vehículo</div>
                {campo('matricula', 'Matrícula *', { autoCapitalize: 'characters', placeholder: '1234 ABC' })}
                <div className="form-grid-2">
                  {campo('marca', 'Marca *', { placeholder: 'Seat, Ford...' })}
                  {campo('modelo', 'Modelo *', { placeholder: 'Ibiza, Focus...' })}
                </div>
                <button type="button" className="btn btn-primary btn-lg btn-block" onClick={siguiente}>Siguiente →</button>
              </>
            )}

            {paso === 2 && (
              <>
                <div className="form-section-title">— ¿Qué le ha pasado?</div>
                <div className="form-group">
                  <span className="form-label" id="cc-tipo-label">Tipo de daño *</span>
                  <div className="cita-opciones" role="radiogroup" aria-labelledby="cc-tipo-label">
                    {TIPOS_DANO.map(t => (
                      <button key={t.value} type="button" role="radio" aria-checked={datos.tipoDano === t.value}
                        className={`cita-opcion${datos.tipoDano === t.value ? ' is-activa' : ''}`}
                        onClick={() => { setDatos({ ...datos, tipoDano: t.value }); setErrores({ ...errores, tipoDano: undefined }); }}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                  {errores.tipoDano && <span className="form-error">{errores.tipoDano}</span>}
                </div>

                <div className="form-group">
                  <span className="form-label" id="cc-seguro-label">¿Va por el seguro?</span>
                  <div className="cita-opciones" role="radiogroup" aria-labelledby="cc-seguro-label">
                    {[['false', 'No'], ['true', 'Sí']].map(([v, l]) => (
                      <button key={v} type="button" role="radio" aria-checked={datos.seguroUsa === v}
                        className={`cita-opcion${datos.seguroUsa === v ? ' is-activa' : ''}`}
                        onClick={() => setDatos({ ...datos, seguroUsa: v })}>{l}</button>
                    ))}
                  </div>
                </div>
                {datos.seguroUsa === 'true' && campo('seguroCompania', 'Compañía de seguros *', { placeholder: 'Mapfre, Allianz...', maxLength: 60 })}

                <div className="form-group">
                  <label className="form-label" htmlFor="cc-descripcion">Cuéntanos brevemente (opcional)</label>
                  <textarea id="cc-descripcion" className={`form-textarea${errores.descripcion ? ' error' : ''}`} rows={3} maxLength={1000} placeholder="Ej: golpe en la puerta trasera derecha al aparcar" value={datos.descripcion} onChange={set('descripcion')} />
                  {errores.descripcion && <span className="form-error">{errores.descripcion}</span>}
                </div>

                <div className="form-group">
                  <span className="form-label">Fotos del daño (opcional, máx. {MAX_FOTOS})</span>
                  <div className="cita-fotos">
                    {fotos.map((f, i) => (
                      <div key={f.url} className="cita-foto">
                        <img src={f.url} alt={`Foto ${i + 1} del daño`} />
                        <button type="button" className="cita-foto-quitar" onClick={() => quitarFoto(i)} aria-label={`Quitar foto ${i + 1}`}>✕</button>
                      </div>
                    ))}
                    {fotos.length < MAX_FOTOS && (
                      <label className="cita-foto-añadir">
                        <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple onChange={añadirFotos} />
                        <span aria-hidden="true">📷</span>
                        <span>Añadir foto</span>
                      </label>
                    )}
                  </div>
                  <span className="cita-ayuda">Ayudan a darte un presupuesto más preciso. Máx. {MAX_MB} MB cada una.</span>
                </div>

                <div className="cita-nav">
                  <button type="button" className="btn btn-ghost btn-lg" onClick={() => irA(1)}>← Atrás</button>
                  <button type="button" className="btn btn-primary btn-lg" onClick={siguiente}>Siguiente →</button>
                </div>
              </>
            )}

            {paso === 3 && (
              <>
                <div className="form-section-title">— Elige día</div>
                {dias === null && <div className="cita-cargando">Cargando días disponibles…</div>}
                {dias !== null && dias.length === 0 && (
                  <div className="cita-vacio">
                    <p>{errorDias || 'Ahora mismo no hay huecos libres online.'}</p>
                    <p>Llámanos y te buscamos un hueco: <a href="tel:+34669851778">669 85 17 78</a></p>
                    {errorDias && <button type="button" className="btn btn-ghost btn-sm" onClick={cargarDias}>Reintentar</button>}
                  </div>
                )}
                {dias && dias.length > 0 && (
                  <div className="cita-dias" role="radiogroup" aria-label="Día">
                    {dias.map(d => {
                      const c = fechaCorta(d.fecha);
                      return (
                        <button key={d.fecha} type="button" role="radio" aria-checked={fecha === d.fecha} aria-label={fechaLarga(d.fecha)}
                          className={`cita-dia${fecha === d.fecha ? ' is-activa' : ''}`}
                          onClick={() => { setFecha(d.fecha); setHora(''); }}>
                          <span className="cita-dia-sem">{c.semana}</span>
                          <span className="cita-dia-num">{c.dia}</span>
                          <span className="cita-dia-mes">{c.mes}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {diaElegido && (
                  <>
                    <div className="form-section-title" style={{ marginTop: 24 }}>— Elige hora · <span className="cita-fecha-txt">{fechaLarga(diaElegido.fecha)}</span></div>
                    <div className="cita-horas" role="radiogroup" aria-label="Hora">
                      {diaElegido.huecos.map(h => (
                        <button key={h} type="button" role="radio" aria-checked={hora === h}
                          className={`cita-hora${hora === h ? ' is-activa' : ''}`} onClick={() => setHora(h)}>{h}</button>
                      ))}
                    </div>
                  </>
                )}

                {fecha && hora && (
                  <div className="cita-resumen">
                    <IconCalendar size={18} />
                    <span><strong>{fechaLarga(fecha)}</strong> a las <strong>{hora}</strong> · {datos.marca} {datos.modelo} ({datos.matricula.toUpperCase()})</span>
                  </div>
                )}

                <div className="cita-nav">
                  <button type="button" className="btn btn-ghost btn-lg" onClick={() => irA(2)} disabled={enviando}>← Atrás</button>
                  <button type="button" className="btn btn-primary btn-lg" onClick={enviar} disabled={enviando || !fecha || !hora}>
                    {enviando ? 'Enviando…' : '✓ Confirmar cita'}
                  </button>
                </div>
              </>
            )}
          </div>

          <p className="cita-pie">¿Prefieres llamar? <a href="tel:+34669851778"><IconPhone size={14} /> 669 85 17 78</a> · Tus datos solo se usan para gestionar la cita.</p>
        </div>
      </section>
    </>
  );
}
