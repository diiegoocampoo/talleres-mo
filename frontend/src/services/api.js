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
export const getCars = async (p={}) => { const q = new URLSearchParams(p).toString(); const r = await fetch(`${BASE}/cars?${q}`); if(!r.ok) throw new Error('Error'); return r.json(); };
export const getCarById = async (id) => { const r = await fetch(`${BASE}/cars/${id}`); if(!r.ok) throw new Error('No encontrado'); return r.json(); };
export const getFeaturedCars = async () => { const r = await fetch(`${BASE}/cars/featured`); if(!r.ok) throw new Error('Error'); return r.json(); };
export const createCar = async (fd) => { const r = await authFetch('/cars',{method:'POST',body:fd}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };
export const updateCar = async (id, fd) => { const r = await authFetch(`/cars/${id}`,{method:'PUT',body:fd}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };
export const deleteCar = async (id) => { const r = await authFetch(`/cars/${id}`,{method:'DELETE'}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };
export const sendAppointment = async (data) => { const r = await fetch(`${BASE}/appointments`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };
export const sendOrder = async (data) => { const r = await fetch(`${BASE}/orders`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };
export const sendCarInterest = async (data) => { const r = await fetch(`${BASE}/orders/interest`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };
export const loginAdmin = async (u,p) => { const r = await fetch(`${BASE}/auth/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:u,password:p})}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };
export const updateAdmin = async (data) => { const r = await authFetch('/auth/update',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}); const d = await r.json(); if(!r.ok) throw new Error(d.error); return d; };

// ============================================================
// CITAS DE CHAPA Y PINTURA (nuevo)
// ============================================================
const jsonOrThrow = async (r) => {
  let d = {};
  try { d = await r.json(); } catch { /* respuesta sin JSON */ }
  if (!r.ok) { const e = new Error(d.error || 'Error de conexión. Inténtalo de nuevo.'); e.status = r.status; throw e; }
  return d;
};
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
