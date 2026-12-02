// ============================================================
// utils/citasMailer.js — Emails de aviso de las citas
//
// ⚠️ Está APAGADO por defecto. Solo envía correos si en las
// variables de entorno pones CITAS_EMAIL_ENABLED=true
//
// Usa el servicio Resend (https://resend.com). Variables:
//   RESEND_API_KEY      → clave de Resend
//   CITAS_EMAIL_FROM    → remitente, ej: "Talleres M.O. <citas@tudominio.com>"
//   CITAS_EMAIL_TALLER  → a quién avisar en el taller (si falta, usa EMAIL_TO)
//
// Si algo falla, solo se apunta en el registro (console.error):
// NUNCA rompe la reserva del cliente.
// ============================================================

const TEXTO_DANO = {
  golpe_abolladura: 'Golpe / abolladura',
  pintura_parcial: 'Pintura parcial',
  pintura_completa: 'Pintura completa',
  aranazos: 'Arañazos',
  pulido_abrillantado: 'Pulido y abrillantado',
  paragolpes: 'Paragolpes',
  otro: 'Otro',
};

const TEXTO_ESTADO = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  en_taller: 'En el taller',
  terminada: 'Terminada',
  cancelada: 'Cancelada',
};

// Convierte texto del cliente en texto seguro para meterlo en un email HTML
const esc = (valor) =>
  String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// "2026-03-15" → "15/03/2026"
const fechaBonita = (f) => (typeof f === 'string' ? f.split('-').reverse().join('/') : '');

const activado = () => process.env.CITAS_EMAIL_ENABLED === 'true';

// Envía un email con la API de Resend (espera como mucho 10 segundos)
const enviar = async ({ to, subject, html, replyTo }) => {
  if (!process.env.RESEND_API_KEY || !process.env.CITAS_EMAIL_FROM) {
    console.error('Emails de citas: faltan RESEND_API_KEY o CITAS_EMAIL_FROM');
    return;
  }
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), 10000);
  try {
    const cuerpo = { from: process.env.CITAS_EMAIL_FROM, to: [to], subject, html };
    if (replyTo) cuerpo.reply_to = replyTo;
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cuerpo),
      signal: controlador.signal,
    });
    if (!res.ok) {
      const texto = await res.text().catch(() => '');
      console.error(`Emails de citas: Resend respondió ${res.status}: ${texto.slice(0, 300)}`);
    }
  } finally {
    clearTimeout(temporizador);
  }
};

const fila = (etiqueta, valor) =>
  `<tr><td style="padding:6px 10px;color:#666;white-space:nowrap;vertical-align:top">${etiqueta}</td>` +
  `<td style="padding:6px 10px;font-weight:bold">${valor}</td></tr>`;

// ------------------------------------------------------------
// NUEVA CITA: un email al taller y otro al cliente (si dejó email)
// ------------------------------------------------------------
const sendCitaEmails = async (cita) => {
  if (!activado()) return;
  try {
    const fotos = (cita.fotos || [])
      .map((f, i) => `<a href="${esc(f.url)}">Foto ${i + 1}</a>`)
      .join(' · ') || 'Sin fotos';
    const seguro = cita.seguro && cita.seguro.usa
      ? `Sí — ${esc(cita.seguro.compania)}`
      : 'No';

    const htmlTaller = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#c0392b">Nueva cita de chapa y pintura</h2>
        <table style="border-collapse:collapse">
          ${fila('Día', esc(fechaBonita(cita.fecha)))}
          ${fila('Hora', esc(cita.hora))}
          ${fila('Nombre', esc(cita.nombre))}
          ${fila('Teléfono', esc(cita.telefono))}
          ${fila('Email', esc(cita.email || '—'))}
          ${fila('Coche', `${esc(cita.marca)} ${esc(cita.modelo)}`)}
          ${fila('Matrícula', esc(cita.matricula))}
          ${fila('Daño', esc(TEXTO_DANO[cita.tipoDano] || cita.tipoDano))}
          ${fila('Seguro', seguro)}
          ${fila('Descripción', esc(cita.descripcion || '—').replace(/\n/g, '<br>'))}
          ${fila('Fotos', fotos)}
        </table>
        <p style="color:#666">La cita está <b>pendiente</b>. Confírmala desde el panel de administración.</p>
      </div>`;

    const envios = [
      enviar({
        to: process.env.CITAS_EMAIL_TALLER || process.env.EMAIL_TO,
        subject: `Nueva cita ${fechaBonita(cita.fecha)} ${cita.hora} — ${cita.nombre}`,
        html: htmlTaller,
        replyTo: cita.email || undefined,
      }),
    ];

    if (cita.email) {
      const htmlCliente = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
          <h2>Hemos recibido tu solicitud de cita</h2>
          <p>Hola ${esc(cita.nombre)},</p>
          <p>Hemos recibido tu solicitud para el <b>${esc(fechaBonita(cita.fecha))}</b>
             a las <b>${esc(cita.hora)}</b> (${esc(cita.marca)} ${esc(cita.modelo)}, ${esc(cita.matricula)}).</p>
          <p>Te avisaremos cuando la confirmemos. Si necesitas cambiar algo, llámanos al 669 85 17 78.</p>
          <p>Talleres M.O.</p>
        </div>`;
      envios.push(enviar({ to: cita.email, subject: 'Hemos recibido tu solicitud de cita — Talleres M.O.', html: htmlCliente }));
    }

    await Promise.allSettled(envios);
  } catch (error) {
    console.error('Error enviando emails de cita:', error.message);
  }
};

// ------------------------------------------------------------
// CAMBIO DE ESTADO (confirmada / cancelada): aviso al cliente
// ------------------------------------------------------------
const sendCambioEstadoEmail = async (cita) => {
  if (!activado()) return;
  try {
    if (!cita.email) return;
    if (!['confirmada', 'cancelada'].includes(cita.estado)) return;

    const confirmada = cita.estado === 'confirmada';
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <h2>Tu cita está ${esc(TEXTO_ESTADO[cita.estado].toLowerCase())}</h2>
        <p>Hola ${esc(cita.nombre)},</p>
        ${confirmada
          ? `<p>Te esperamos el <b>${esc(fechaBonita(cita.fecha))}</b> a las <b>${esc(cita.hora)}</b>
             con tu ${esc(cita.marca)} ${esc(cita.modelo)} (${esc(cita.matricula)}).</p>`
          : `<p>Tu cita del <b>${esc(fechaBonita(cita.fecha))}</b> a las <b>${esc(cita.hora)}</b> ha sido cancelada.
             Si quieres, puedes pedir otra desde nuestra web o llamarnos.</p>`}
        <p>Para cualquier duda: 669 85 17 78.</p>
        <p>Talleres M.O.</p>
      </div>`;

    await enviar({
      to: cita.email,
      subject: confirmada ? 'Cita confirmada — Talleres M.O.' : 'Cita cancelada — Talleres M.O.',
      html,
    });
  } catch (error) {
    console.error('Error enviando email de cambio de estado:', error.message);
  }
};

module.exports = { sendCitaEmails, sendCambioEstadoEmail };
