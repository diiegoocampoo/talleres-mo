// Datos compartidos entre el formulario de cita y el panel de admin

export const TIPOS_DANO = [
  { value: 'golpe_abolladura', label: 'Golpe / abolladura' },
  { value: 'aranazos', label: 'Arañazos' },
  { value: 'paragolpes', label: 'Paragolpes' },
  { value: 'pintura_parcial', label: 'Pintura parcial' },
  { value: 'pintura_completa', label: 'Pintura completa' },
  { value: 'pulido_abrillantado', label: 'Pulido / abrillantado' },
  { value: 'otro', label: 'Otro' },
];
export const tipoDanoLabel = (v) => (TIPOS_DANO.find(t => t.value === v) || {}).label || v;

export const ESTADOS = [
  { value: 'pendiente', label: 'Pendiente', color: '#f7b731' },
  { value: 'confirmada', label: 'Confirmada', color: '#3b82f6' },
  { value: 'en_taller', label: 'En taller', color: '#a855f7' },
  { value: 'terminada', label: 'Terminada', color: '#22c55e' },
  { value: 'cancelada', label: 'Cancelada', color: '#8a9ab0' },
];
export const estadoInfo = (v) => ESTADOS.find(e => e.value === v) || { value: v, label: v, color: '#8a9ab0' };

// "2026-12-03" → "jueves 3 de diciembre" (sin problemas de zona horaria)
export const fechaLarga = (f) => new Date(`${f}T12:00:00Z`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

export const fechaCorta = (f) => {
  const d = new Date(`${f}T12:00:00Z`);
  return {
    semana: d.toLocaleDateString('es-ES', { weekday: 'short', timeZone: 'UTC' }).replace('.', ''),
    dia: d.getUTCDate(),
    mes: d.toLocaleDateString('es-ES', { month: 'short', timeZone: 'UTC' }).replace('.', ''),
  };
};

// Fecha de hoy en España como "YYYY-MM-DD"
export const hoyMadrid = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

export const sumarDias = (f, n) => {
  const d = new Date(`${f}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
