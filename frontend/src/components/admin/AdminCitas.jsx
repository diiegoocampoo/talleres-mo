// ============================================================
// components/admin/AdminCitas.jsx — Sección "Citas" del panel
//   · Agenda: citas de un día (o de los próximos 30), detalle,
//     fotos, cambio de estado y notas internas
//   · Horario: horario semanal, duración de cada cita y días bloqueados
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  getCitas, getCita, cambiarEstadoCita, guardarNotasCita,
  getCitasConfig, guardarCitasConfig, bloquearDia, desbloquearDia,
} from '../../services/api';
import { ESTADOS, estadoInfo, tipoDanoLabel, fechaLarga, hoyMadrid, sumarDias } from '../../utils/citas';
import '../../citas.css';

const DIAS_SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const ORDEN_SEMANA = [1, 2, 3, 4, 5, 6, 0]; // de lunes a domingo
// Opciones de un desplegable incluyendo siempre el valor guardado actual
const opciones = (lista, actual) => [...new Set([...lista, Number(actual)])].filter(n => Number.isFinite(n)).sort((a, b) => a - b);

function EstadoBadge({ estado }) {
  const e = estadoInfo(estado);
  return <span className="ac-estado" style={{ color: e.color, borderColor: `${e.color}66`, background: `${e.color}1a` }}>{e.label}</span>;
}

// ------------------------------------------------------------
// AGENDA
// ------------------------------------------------------------
function Agenda() {
  const hoy = hoyMadrid();
  const [modo, setModo] = useState('dia'); // 'dia' | 'proximas'
  const [fecha, setFecha] = useState(hoy);
  const [verCanceladas, setVerCanceladas] = useState(false);
  const [citas, setCitas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [abierta, setAbierta] = useState(null); // cita en detalle

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const params = modo === 'dia' ? { fecha } : { desde: hoy, hasta: sumarDias(hoy, 30) };
      const d = await getCitas(params);
      setCitas(d.citas || []);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setCargando(false);
    }
  }, [modo, fecha, hoy]);
  useEffect(() => { cargar(); }, [cargar]);

  const visibles = citas.filter(c => verCanceladas || c.estado !== 'cancelada');
  const porDia = visibles.reduce((acc, c) => { (acc[c.fecha] = acc[c.fecha] || []).push(c); return acc; }, {});
  const pendientes = citas.filter(c => c.estado === 'pendiente').length;

  const abrir = async (id) => {
    try { setAbierta(await getCita(id)); } catch (e) { toast.error(e.message); }
  };
  const actualizada = (cita) => {
    setAbierta(cita);
    setCitas(prev => prev.map(c => (c._id === cita._id ? cita : c)));
  };

  return (
    <div>
      <div className="ac-toolbar">
        <div className="ac-seg" role="tablist">
          <button type="button" role="tab" aria-selected={modo === 'dia'} className={modo === 'dia' ? 'is-activa' : ''} onClick={() => setModo('dia')}>Por día</button>
          <button type="button" role="tab" aria-selected={modo === 'proximas'} className={modo === 'proximas' ? 'is-activa' : ''} onClick={() => setModo('proximas')}>Próximos 30 días</button>
        </div>
        {modo === 'dia' && (
          <div className="ac-fecha-nav">
            <button type="button" className="ac-btn" onClick={() => setFecha(sumarDias(fecha, -1))} aria-label="Día anterior">‹</button>
            <input type="date" className="form-input ac-fecha" value={fecha} onChange={e => e.target.value && setFecha(e.target.value)} aria-label="Fecha" />
            <button type="button" className="ac-btn" onClick={() => setFecha(sumarDias(fecha, 1))} aria-label="Día siguiente">›</button>
            <button type="button" className={`ac-btn${fecha === hoy ? ' is-activa' : ''}`} onClick={() => setFecha(hoy)}>Hoy</button>
            <button type="button" className={`ac-btn${fecha === sumarDias(hoy, 1) ? ' is-activa' : ''}`} onClick={() => setFecha(sumarDias(hoy, 1))}>Mañana</button>
          </div>
        )}
        <label className="ac-check"><input type="checkbox" checked={verCanceladas} onChange={e => setVerCanceladas(e.target.checked)} /> Ver canceladas</label>
      </div>

      {modo === 'dia' && <div className="ac-dia-titulo">{fechaLarga(fecha)}{fecha === hoy ? ' · hoy' : ''}</div>}
      {modo === 'proximas' && pendientes > 0 && <div className="ac-aviso">Tienes {pendientes} cita{pendientes > 1 ? 's' : ''} pendiente{pendientes > 1 ? 's' : ''} de confirmar.</div>}

      {cargando ? <div className="ac-vacio">Cargando…</div>
        : visibles.length === 0 ? <div className="ac-vacio">No hay citas {modo === 'dia' ? 'este día' : 'en los próximos 30 días'}.</div>
          : Object.keys(porDia).sort().map(dia => (
            <div key={dia} className="ac-grupo">
              {modo === 'proximas' && <div className="ac-grupo-titulo">{fechaLarga(dia)}</div>}
              {porDia[dia].map(c => (
                <button key={c._id} type="button" className={`ac-fila${c.estado === 'cancelada' ? ' is-cancelada' : ''}`} onClick={() => abrir(c._id)}>
                  <span className="ac-hora">{c.hora}</span>
                  <span className="ac-info">
                    <span className="ac-nombre">{c.nombre}</span>
                    <span className="ac-sub">{c.marca} {c.modelo} · {c.matricula} · {tipoDanoLabel(c.tipoDano)}{c.seguro?.usa ? ' · Seguro' : ''}{c.fotos?.length ? ` · 📷${c.fotos.length}` : ''}</span>
                  </span>
                  <EstadoBadge estado={c.estado} />
                </button>
              ))}
            </div>
          ))}

      {abierta && <DetalleCita cita={abierta} onClose={() => setAbierta(null)} onChange={actualizada} />}
    </div>
  );
}

// ------------------------------------------------------------
// DETALLE DE UNA CITA (ventana)
// ------------------------------------------------------------
function DetalleCita({ cita, onClose, onChange }) {
  const [guardando, setGuardando] = useState(false);
  const [notas, setNotas] = useState(cita.notasAdmin || '');
  const [fotoGrande, setFotoGrande] = useState(null);

  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') (fotoGrande ? setFotoGrande(null) : onClose()); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [fotoGrande, onClose]);

  const cambiar = async (estado) => {
    if (estado === cita.estado) return;
    if (estado === 'cancelada' && !confirm('¿Cancelar esta cita? El hueco quedará libre para otros clientes.')) return;
    setGuardando(true);
    try {
      const d = await cambiarEstadoCita(cita._id, estado);
      onChange(d.cita);
      toast.success(`Cita: ${estadoInfo(estado).label}`);
    } catch (e) { toast.error(e.message); } finally { setGuardando(false); }
  };

  const guardarNotas = async () => {
    setGuardando(true);
    try { const d = await guardarNotasCita(cita._id, notas); onChange(d.cita); toast.success('Notas guardadas'); }
    catch (e) { toast.error(e.message); } finally { setGuardando(false); }
  };

  const tel = (cita.telefono || '').replace(/\s+/g, '');
  const telWa = tel.replace(/^(\+|00)/, '').replace(/^(?!34)(\d{9})$/, '34$1');

  return (
    <div className="ac-modal-fondo" onClick={onClose}>
      <div className="ac-modal" role="dialog" aria-modal="true" aria-label={`Cita de ${cita.nombre}`} onClick={e => e.stopPropagation()}>
        <div className="ac-modal-cab">
          <div>
            <div className="ac-modal-titulo">{cita.nombre}</div>
            <div className="ac-sub">{fechaLarga(cita.fecha)} · {cita.hora}</div>
          </div>
          <button type="button" className="ac-cerrar" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>

        <div className="ac-acciones">
          <a href={`tel:${tel}`} className="btn btn-primary btn-sm">📞 Llamar</a>
          <a href={`https://wa.me/${telWa}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">WhatsApp</a>
          {cita.email && <a href={`mailto:${cita.email}`} className="btn btn-ghost btn-sm">Email</a>}
        </div>

        <div className="ac-seccion-titulo">Estado</div>
        <div className="ac-estados">
          {ESTADOS.map(e => (
            <button key={e.value} type="button" disabled={guardando}
              className={`ac-estado-btn${cita.estado === e.value ? ' is-activa' : ''}`}
              style={cita.estado === e.value ? { background: e.color, borderColor: e.color, color: '#111' } : { borderColor: `${e.color}88` }}
              onClick={() => cambiar(e.value)}>{e.label}</button>
          ))}
        </div>

        <dl className="ac-datos">
          <dt>Teléfono</dt><dd>{cita.telefono}</dd>
          <dt>Email</dt><dd>{cita.email || '—'}</dd>
          <dt>Vehículo</dt><dd>{cita.marca} {cita.modelo}</dd>
          <dt>Matrícula</dt><dd>{cita.matricula}</dd>
          <dt>Daño</dt><dd>{tipoDanoLabel(cita.tipoDano)}</dd>
          <dt>Seguro</dt><dd>{cita.seguro?.usa ? `Sí — ${cita.seguro.compania || ''}` : 'No'}</dd>
          <dt>Descripción</dt><dd className="ac-desc">{cita.descripcion || '—'}</dd>
          <dt>Solicitada</dt><dd>{new Date(cita.createdAt).toLocaleString('es-ES', { timeZone: 'Europe/Madrid' })}</dd>
        </dl>

        {cita.fotos?.length > 0 && (
          <>
            <div className="ac-seccion-titulo">Fotos del daño</div>
            <div className="ac-fotos">
              {cita.fotos.map((f, i) => (
                <button key={f.url} type="button" className="ac-foto" onClick={() => setFotoGrande(f.url)} aria-label={`Ampliar foto ${i + 1}`}>
                  <img src={f.url} alt={`Foto ${i + 1} del daño`} loading="lazy" />
                </button>
              ))}
            </div>
          </>
        )}

        <div className="ac-seccion-titulo">Notas internas (solo las ve el taller)</div>
        <textarea className="form-textarea" rows={3} maxLength={2000} value={notas} onChange={e => setNotas(e.target.value)} placeholder="Ej: presupuesto 350 €, pendiente de perito…" />
        <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={guardarNotas} disabled={guardando || notas === (cita.notasAdmin || '')}>Guardar notas</button>

        {fotoGrande && (
          <div className="ac-foto-grande" onClick={() => setFotoGrande(null)}>
            <img src={fotoGrande} alt="Foto del daño ampliada" />
            <a href={fotoGrande} target="_blank" rel="noopener noreferrer" className="btn btn-white btn-sm" onClick={e => e.stopPropagation()}>Abrir original</a>
          </div>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// HORARIO, DURACIÓN Y DÍAS BLOQUEADOS
// ------------------------------------------------------------
function Horario() {
  const [config, setConfig] = useState(null);
  const [duracionOriginal, setDuracionOriginal] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [bloqueo, setBloqueo] = useState({ fecha: '', motivo: '' });
  const hoy = hoyMadrid();

  useEffect(() => {
    getCitasConfig().then(c => { setConfig(c); setDuracionOriginal(c.duracionMin); }).catch(e => toast.error(e.message));
  }, []);

  if (!config) return <div className="ac-vacio">Cargando…</div>;

  const dia = (n) => config.horario.find(h => h.dia === n) || { dia: n, abierto: false, tramos: [] };
  const setDia = (n, cambios) => setConfig({ ...config, horario: config.horario.map(h => (h.dia === n ? { ...h, ...cambios } : h)) });
  const setTramo = (n, i, k, v) => setDia(n, { tramos: dia(n).tramos.map((t, idx) => (idx === i ? { ...t, [k]: v } : t)) });

  const guardar = async () => {
    if (config.duracionMin !== duracionOriginal && !confirm('Has cambiado la duración de las citas. Las citas ya reservadas se mantienen, pero revisa que no se solapen con las nuevas. ¿Guardar?')) return;
    setGuardando(true);
    try {
      const horario = config.horario.map(h => ({ dia: h.dia, abierto: h.abierto, tramos: (h.tramos || []).map(t => ({ inicio: t.inicio, fin: t.fin })) }));
      const d = await guardarCitasConfig({
        horario,
        duracionMin: Number(config.duracionMin),
        antelacionMinHoras: Number(config.antelacionMinHoras),
        diasMaxAntelacion: Number(config.diasMaxAntelacion),
      });
      setConfig(d.config);
      setDuracionOriginal(d.config.duracionMin);
      toast.success('Horario guardado');
    } catch (e) { toast.error(e.message); } finally { setGuardando(false); }
  };

  const bloquear = async (e) => {
    e.preventDefault();
    if (!bloqueo.fecha) return;
    try {
      const d = await bloquearDia(bloqueo.fecha, bloqueo.motivo);
      setConfig({ ...config, diasBloqueados: d.diasBloqueados });
      setBloqueo({ fecha: '', motivo: '' });
      if (d.citasActivas > 0) toast(`Día bloqueado. OJO: ya hay ${d.citasActivas} cita(s) ese día; no se cancelan solas.`, { icon: '⚠️', duration: 7000 });
      else toast.success('Día bloqueado');
    } catch (err) { toast.error(err.message); }
  };
  const desbloquear = async (fecha) => {
    try { const d = await desbloquearDia(fecha); setConfig({ ...config, diasBloqueados: d.diasBloqueados }); toast.success('Día desbloqueado'); }
    catch (e) { toast.error(e.message); }
  };

  const bloqueados = [...(config.diasBloqueados || [])].filter(b => b.fecha >= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha));

  return (
    <div className="ac-config">
      <div className="ac-bloque">
        <div className="ac-seccion-titulo">Horario semanal para citas de valoración</div>
        {ORDEN_SEMANA.map(n => {
          const d = dia(n);
          return (
            <div key={n} className="ac-dia-horario">
              <label className="ac-check ac-dia-nombre">
                <input type="checkbox" checked={d.abierto} onChange={e => setDia(n, { abierto: e.target.checked, tramos: e.target.checked && !d.tramos.length ? [{ inicio: '09:00', fin: '13:00' }] : d.tramos })} />
                {DIAS_SEMANA[n]}
              </label>
              {d.abierto ? (
                <div className="ac-tramos">
                  {d.tramos.map((t, i) => (
                    <div key={i} className="ac-tramo">
                      <input type="time" className="form-input" value={t.inicio} onChange={e => setTramo(n, i, 'inicio', e.target.value)} aria-label={`${DIAS_SEMANA[n]} inicio tramo ${i + 1}`} />
                      <span>a</span>
                      <input type="time" className="form-input" value={t.fin} onChange={e => setTramo(n, i, 'fin', e.target.value)} aria-label={`${DIAS_SEMANA[n]} fin tramo ${i + 1}`} />
                      {d.tramos.length > 1 && <button type="button" className="ac-btn" onClick={() => setDia(n, { tramos: d.tramos.filter((_, idx) => idx !== i) })} aria-label="Quitar tramo">✕</button>}
                    </div>
                  ))}
                  {d.tramos.length < 4 && <button type="button" className="ac-link" onClick={() => setDia(n, { tramos: [...d.tramos, { inicio: '15:00', fin: '18:00' }] })}>+ Añadir tramo (ej. tarde)</button>}
                </div>
              ) : <span className="ac-sub">Cerrado</span>}
            </div>
          );
        })}

        <div className="form-grid-2" style={{ marginTop: 20 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="ac-dur">Duración de cada cita</label>
            <select id="ac-dur" className="form-select" value={config.duracionMin} onChange={e => setConfig({ ...config, duracionMin: Number(e.target.value) })}>
              {opciones([15, 20, 30, 45, 60, 90, 120], config.duracionMin).map(m => <option key={m} value={m}>{m} minutos</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ac-ant">Antelación mínima</label>
            <select id="ac-ant" className="form-select" value={config.antelacionMinHoras} onChange={e => setConfig({ ...config, antelacionMinHoras: Number(e.target.value) })}>
              {opciones([0, 1, 2, 4, 12, 24, 48], config.antelacionMinHoras).map(h => <option key={h} value={h}>{h === 0 ? 'Sin mínimo' : `${h} hora${h > 1 ? 's' : ''}`}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ac-max">Se puede reservar hasta</label>
            <select id="ac-max" className="form-select" value={Math.min(45, config.diasMaxAntelacion)} onChange={e => setConfig({ ...config, diasMaxAntelacion: Number(e.target.value) })}>
              {opciones([7, 14, 21, 30, 45], Math.min(45, config.diasMaxAntelacion)).map(d => <option key={d} value={d}>{d} días vista</option>)}
            </select>
          </div>
        </div>
        <button type="button" className="btn btn-primary" onClick={guardar} disabled={guardando}>{guardando ? 'Guardando…' : '✓ Guardar horario'}</button>
      </div>

      <div className="ac-bloque">
        <div className="ac-seccion-titulo">Días bloqueados (vacaciones, festivos…)</div>
        <form className="ac-bloqueo-form" onSubmit={bloquear}>
          <input type="date" className="form-input" min={hoy} value={bloqueo.fecha} onChange={e => setBloqueo({ ...bloqueo, fecha: e.target.value })} required aria-label="Día a bloquear" />
          <input className="form-input" placeholder="Motivo (opcional)" maxLength={100} value={bloqueo.motivo} onChange={e => setBloqueo({ ...bloqueo, motivo: e.target.value })} aria-label="Motivo" />
          <button type="submit" className="btn btn-primary">Bloquear día</button>
        </form>
        {bloqueados.length === 0 ? <div className="ac-sub" style={{ marginTop: 12 }}>No hay días bloqueados.</div> : (
          <ul className="ac-bloqueados">
            {bloqueados.map(b => (
              <li key={b.fecha}>
                <span><strong>{fechaLarga(b.fecha)}</strong>{b.motivo ? ` · ${b.motivo}` : ''}</span>
                <button type="button" className="ac-link" onClick={() => desbloquear(b.fecha)}>Desbloquear</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function AdminCitas() {
  const [vista, setVista] = useState('agenda');
  return (
    <div className="ac">
      <div className="ac-seg ac-seg-main" role="tablist">
        <button type="button" role="tab" aria-selected={vista === 'agenda'} className={vista === 'agenda' ? 'is-activa' : ''} onClick={() => setVista('agenda')}>📅 Agenda</button>
        <button type="button" role="tab" aria-selected={vista === 'horario'} className={vista === 'horario' ? 'is-activa' : ''} onClick={() => setVista('horario')}>⚙ Horario y bloqueos</button>
      </div>
      {vista === 'agenda' ? <Agenda /> : <Horario />}
    </div>
  );
}
