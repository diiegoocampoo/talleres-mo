// ============================================================
// utils/fechas.js — Ayudas para trabajar con fechas y horas
//
// MUY IMPORTANTE: el servidor (Render) funciona en hora UTC,
// pero el taller está en España. Por eso aquí SIEMPRE calculamos
// "hoy" y "ahora" con la zona horaria de Madrid.
//
// Las fechas se guardan como texto "YYYY-MM-DD" (ej: "2026-03-15")
// y las horas como texto "HH:mm" (ej: "09:30").
// Así no hay líos de zonas horarias en la base de datos.
//
// Son funciones "puras": no tocan la base de datos.
// ============================================================

const ZONA = 'Europe/Madrid';
const MS_DIA = 24 * 60 * 60 * 1000;

// ------------------------------------------------------------
// VALIDADORES DE FORMATO
// ------------------------------------------------------------

// ¿Es una fecha real con formato "YYYY-MM-DD"? (rechaza "2026-02-30")
const esFechaValida = (texto) => {
  if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const [a, m, d] = texto.split('-').map(Number);
  const fecha = new Date(Date.UTC(a, m - 1, d));
  return fecha.getUTCFullYear() === a && fecha.getUTCMonth() === m - 1 && fecha.getUTCDate() === d;
};

// ¿Es una hora válida con formato "HH:mm"? (00:00 a 23:59)
const esHoraValida = (texto) =>
  typeof texto === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(texto);

// ------------------------------------------------------------
// CONVERSIONES
// ------------------------------------------------------------

// "09:30" → 570 (minutos desde medianoche)
const horaAMinutos = (hora) => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};

// 570 → "09:30"
const minutosAHora = (min) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

// "2026-03-15" → número de día (días desde 1970). Sirve para comparar y restar fechas.
const numeroDia = (fecha) => {
  const [a, m, d] = fecha.split('-').map(Number);
  return Math.round(Date.UTC(a, m - 1, d) / MS_DIA);
};

// Número de día → "2026-03-15"
const fechaDesdeNumero = (n) => new Date(n * MS_DIA).toISOString().slice(0, 10);

// Suma (o resta, si es negativo) días a una fecha: sumarDias("2026-03-30", 3) → "2026-04-02"
const sumarDias = (fecha, dias) => fechaDesdeNumero(numeroDia(fecha) + dias);

// Días entre dos fechas: diasEntre("2026-03-01", "2026-03-04") → 3
const diasEntre = (desde, hasta) => numeroDia(hasta) - numeroDia(desde);

// Día de la semana de una fecha: 0 = domingo, 1 = lunes ... 6 = sábado
// Se calcula a partir del propio texto, así da igual la zona horaria del servidor.
const diaSemana = (fecha) => {
  const [a, m, d] = fecha.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d)).getUTCDay();
};

// ------------------------------------------------------------
// "HOY" Y "AHORA" EN MADRID
// ------------------------------------------------------------

// Devuelve las partes de la fecha/hora de Madrid para un instante dado
const partesMadrid = (instante = new Date()) => {
  const formato = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const p = {};
  for (const { type, value } of formato.formatToParts(instante)) p[type] = value;
  return {
    fecha: `${p.year}-${p.month}-${p.day}`,
    minutos: (Number(p.hour) % 24) * 60 + Number(p.minute),
  };
};

// Fecha de hoy en Madrid: "2026-03-15"
const hoyMadrid = (instante) => partesMadrid(instante).fecha;

// Minutos transcurridos hoy en Madrid (ej: a las 09:30 → 570)
const ahoraMadridMinutos = (instante) => partesMadrid(instante).minutos;

// "Momento absoluto" en minutos (fecha + hora) para comparar huecos de días distintos.
// Ej: momento("2026-03-15", "09:30")
const momento = (fecha, hora) => numeroDia(fecha) * 1440 + horaAMinutos(hora);

// Primer momento en el que se puede reservar: ahora (Madrid) + horas de antelación
const momentoMinimoReserva = (antelacionHoras, instante) => {
  const { fecha, minutos } = partesMadrid(instante);
  return numeroDia(fecha) * 1440 + minutos + Math.round(Number(antelacionHoras || 0) * 60);
};

// ------------------------------------------------------------
// HUECOS (horas de inicio de cita) DE UN DÍA
// ------------------------------------------------------------

// ¿Está este día bloqueado por el taller (vacaciones, festivo...)?
const esDiaBloqueado = (config, fecha) =>
  (config.diasBloqueados || []).some((b) => b.fecha === fecha);

// Devuelve las horas de inicio posibles de un día según el horario.
// Ej: horario 07:00–17:00 y citas de 30 min → ["07:00", "07:30", ..., "16:30"]
// Una cita solo cabe si termina antes (o justo) del cierre del tramo.
// No mira citas ya reservadas ni la hora actual: eso se hace en la ruta.
const generarHuecos = (config, fecha) => {
  if (!esFechaValida(fecha)) return [];
  if (esDiaBloqueado(config, fecha)) return [];

  const dia = (config.horario || []).find((h) => h.dia === diaSemana(fecha));
  if (!dia || !dia.abierto) return [];

  const duracion = Number(config.duracionMin) || 30;
  const huecos = new Set();

  for (const tramo of dia.tramos || []) {
    if (!esHoraValida(tramo.inicio) || !esHoraValida(tramo.fin)) continue;
    const fin = horaAMinutos(tramo.fin);
    for (let t = horaAMinutos(tramo.inicio); t + duracion <= fin; t += duracion) {
      huecos.add(minutosAHora(t));
    }
  }

  return [...huecos].sort();
};

module.exports = {
  ZONA,
  esFechaValida,
  esHoraValida,
  horaAMinutos,
  minutosAHora,
  numeroDia,
  sumarDias,
  diasEntre,
  diaSemana,
  hoyMadrid,
  ahoraMadridMinutos,
  momento,
  momentoMinimoReserva,
  esDiaBloqueado,
  generarHuecos,
};
