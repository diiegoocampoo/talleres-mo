// En producción (build de Vercel) SIEMPRE se usa el backend de Render.
// Solo en local (`npm run dev`) se usa el backend local, para no tocar datos reales al probar.
const PROD_BASE = 'https://talleres-mo-backend.onrender.com/api';
const BASE = import.meta.env.DEV ? (import.meta.env.VITE_DEV_API_URL || 'http://localhost:5000/api') : PROD_BASE;
export const API_URL = BASE;
export const API_BASE = BASE.replace('/api', '');
const authFetch = (url, opts={}) => {
  const t = sessionStorage.getItem('adminToken');
  return fetch(`${BASE}${url}`, { ...opts, headers: { ...opts.headers, ...(t?{Authorization:`Bearer ${t}`}:{}) } });
};
// Mensajes de error claros para el cliente:
// - sin conexión o servidor dormido → aviso con el teléfono
// - error de validación del servidor ({ errors: [...] }) → el primer motivo concreto
const SIN_CONEXION = 'No hemos podido conectar con el servidor. Inténtalo en un momento o llámanos al 669 85 17 78.';
const pedir = async (url, opts) => {
  try { return await fetch(url, opts); }
  catch { const e = new Error(SIN_CONEXION); e.status = 0; throw e; }
};
const jsonOrThrow = async (r) => {
  let d = {};
  try { d = await r.json(); } catch { /* respuesta sin JSON (p. ej. página de error de Render) */ }
  if (!r.ok) {
    // Los fallos internos (5xx) nunca enseñan el mensaje técnico al cliente
    const motivo = r.status >= 500 ? SIN_CONEXION : (d.error || d.errors?.[0]?.msg || 'Error de conexión. Inténtalo de nuevo.');
    const e = new Error(motivo); e.status = r.status; throw e;
  }
  return d;
};
export const getCars = async (p={}) => { const q = new URLSearchParams(p).toString(); return jsonOrThrow(await pedir(`${BASE}/cars?${q}`)); };
export const getCarById = async (id) => jsonOrThrow(await pedir(`${BASE}/cars/${id}`));
export const getFeaturedCars = async () => jsonOrThrow(await pedir(`${BASE}/cars/featured`));
export const createCar = async (fd) => { const r = await authFetch('/cars',{method:'POST',body:fd}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };
export const updateCar = async (id, fd) => { const r = await authFetch(`/cars/${id}`,{method:'PUT',body:fd}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };
export const deleteCar = async (id) => { const r = await authFetch(`/cars/${id}`,{method:'DELETE'}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };
export const sendAppointment = async (data) => jsonOrThrow(await pedir(`${BASE}/appointments`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}));
export const sendOrder = async (data) => jsonOrThrow(await pedir(`${BASE}/orders`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}));
export const sendCarInterest = async (data) => jsonOrThrow(await pedir(`${BASE}/orders/interest`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}));
export const loginAdmin = async (u,p) => { const r = await fetch(`${BASE}/auth/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:u,password:p})}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };
export const updateAdmin = async (data) => { const r = await authFetch('/auth/update',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };

// ============================================================
// CITAS DE CHAPA Y PINTURA (nuevo)
// ============================================================
const jsonHeaders = { 'Content-Type': 'application/json' };
// Público
export const getDisponibilidad = async (desde, hasta) => { const q = new URLSearchParams({ ...(desde ? { desde } : {}), ...(hasta ? { hasta } : {}) }).toString(); return jsonOrThrow(await fetch(`${BASE}/citas/disponibilidad?${q}`)); };
export const crearCita = async (fd) => jsonOrThrow(await fetch(`${BASE}/citas`, { method: 'POST', body: fd }));
// Admin
export const getCitas = async (params = {}) => jsonOrThrow(await authFetch(`/citas?${new URLSearchParams(params).toString()}`));
export const getCita = async (id) => jsonOrThrow(await authFetch(`/citas/${id}`));
export const cambiarEstadoCita = async (id, estado) => jsonOrThrow(await authFetch(`/citas/${id}/estado`, { method: 'PATCH', headers: jsonHeaders, body: JSON.stringify({ estado }) }));
export const guardarNotasCita = async (id, notasAdmin) => jsonOrThrow(await authFetch(`/citas/${id}`, { method: 'PATCH', headers: jsonHeaders, body: JSON.stringify({ notasAdmin }) }));
export const getCitasConfig = async () => jsonOrThrow(await authFetch('/citas/config'));
export const guardarCitasConfig = async (data) => jsonOrThrow(await authFetch('/citas/config', { method: 'PUT', headers: jsonHeaders, body: JSON.stringify(data) }));
export const bloquearDia = async (fecha, motivo) => jsonOrThrow(await authFetch('/citas/bloqueos', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ fecha, motivo }) }));
export const desbloquearDia = async (fecha) => jsonOrThrow(await authFetch(`/citas/bloqueos/${fecha}`, { method: 'DELETE' }));
