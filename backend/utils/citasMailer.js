// ============================================================
// utils/citasMailer.js — Emails de las citas de chapa y pintura
//
// Usa el MISMO sistema que el formulario del taller (nodemailer,
// utils/mailer.js) y las mismas variables de entorno:
//   EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS → servidor de correo
//   EMAIL_TO                                       → a quién avisar en el taller
//
// Si un email falla, solo se apunta en el registro (console.error):
// la cita ya está guardada y el cliente ya ha visto la confirmación.
// ============================================================

const { createTransporter, escaparHtml } = require('./mailer');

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

const TELEFONO = '669 85 17 78';
const DIRECCION = 'C. Alday, 36, 39600 Maliaño, Cantabria';

// Texto del cliente → texto seguro dentro del HTML del email
const esc = (valor) => escaparHtml(valor ?? '');

// "2026-03-15" → "15/03/2026"
const fechaBonita = (f) => (typeof f === 'string' ? f.split('-').reverse().join('/') : '');

// Misma cabecera y caja que los emails del taller (utils/mailer.js)
const plantilla = (titulo, cuerpo, pie = '') => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="background: #1a1a2e; color: #e94560; padding: 20px; margin: 0;">
          ${titulo}
        </h2>
        <div style="padding: 20px; background: #f9f9f9;">
          ${cuerpo}
        </div>
        ${pie ? `<div style="padding: 10px 20px; background: #eee; font-size: 12px; color: #666;">${pie}</div>` : ''}
      </div>`;

// Envía varios correos a la vez; los que fallen solo se apuntan en el log
const enviarTodos = async (correos) => {
  const transporter = createTransporter();
  const resultados = await Promise.allSettled(correos.map((c) => transporter.sendMail(c)));
  resultados.forEach((r, i) => {
    if (r.status === 'rejected') {
      console.error(`Error enviando email de cita (${correos[i].subject}):`, r.reason && r.reason.message);
    }
  });
};

// ------------------------------------------------------------
// NUEVA CITA: un email al taller y otro al cliente (si dejó email)
// ------------------------------------------------------------
const sendCitaEmails = async (cita) => {
  try {
    const dia = esc(fechaBonita(cita.fecha));
    const hora = esc(cita.hora);
    const numFotos = (cita.fotos || []).length;
    const seguro = cita.seguro && cita.seguro.usa
      ? `Sí${cita.seguro.compania ? ` — ${esc(cita.seguro.compania)}` : ''}`
      : 'No';
    const textoFotos = numFotos === 0
      ? 'El cliente no ha subido fotos.'
      : numFotos === 1
        ? 'El cliente ha subido 1 foto, mírala en el panel.'
        : `El cliente ha subido ${numFotos} fotos, míralas en el panel.`;

    const correos = [{
      from: `"Web Talleres M.O." <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_TO,
      replyTo: cita.email || undefined,
      subject: `Nueva cita de chapa y pintura — ${cita.nombre} — ${fechaBonita(cita.fecha)} ${cita.hora}`,
      html: plantilla('Nueva Cita de Chapa y Pintura', `
          <h3>Día y hora</h3>
          <p><strong>Día:</strong> ${dia}</p>
          <p><strong>Hora:</strong> ${hora}</p>

          <h3>Datos del cliente</h3>
          <p><strong>Nombre:</strong> ${esc(cita.nombre)}</p>
          <p><strong>Teléfono:</strong> ${esc(cita.telefono)}</p>
          <p><strong>Email:</strong> ${esc(cita.email || 'No indicado')}</p>

          <h3>Datos del vehículo</h3>
          <p><strong>Coche:</strong> ${esc(cita.marca)} ${esc(cita.modelo)}</p>
          <p><strong>Matrícula:</strong> ${esc(cita.matricula)}</p>

          <h3>Daño</h3>
          <p><strong>Tipo de daño:</strong> ${esc(TEXTO_DANO[cita.tipoDano] || cita.tipoDano)}</p>
          <p><strong>Va por el seguro:</strong> ${seguro}</p>
          <p><strong>Descripción:</strong> ${esc(cita.descripcion || 'No especificada').replace(/\n/g, '<br>')}</p>

          <h3>Fotos</h3>
          <p>${textoFotos}</p>`,
      'La cita está pendiente. Confírmala desde el panel de administración.'),
    }];

    if (cita.email) {
      correos.push({
        from: `"Talleres M.O." <${process.env.EMAIL_USER}>`,
        to: cita.email,
        subject: 'Hemos reservado tu cita de chapa y pintura — Talleres M.O.',
        html: plantilla('¡Cita reservada!', `
          <p>Hola <strong>${esc(cita.nombre)}</strong>,</p>
          <p>Hemos reservado tu cita de chapa y pintura para tu ${esc(cita.marca)} ${esc(cita.modelo)}.</p>
          <p>📅 <strong>Día:</strong> ${dia}</p>
          <p>🕘 <strong>Hora:</strong> ${hora}</p>
          <p>📍 <strong>Dirección:</strong> ${DIRECCION}</p>
          <p>📞 <strong>Teléfono:</strong> ${TELEFONO}</p>
          <p>Te llamaremos para confirmar la cita. Si necesitas cambiar algo, llámanos al ${TELEFONO}.</p>
          <br>
          <p>Talleres Mecánicos M.O.</p>`),
      });
    }

    await enviarTodos(correos);
  } catch (error) {
    console.error('Error enviando emails de cita:', error.message);
  }
};

// ------------------------------------------------------------
// CAMBIO DE ESTADO (confirmada / cancelada): aviso al cliente.
// Sigue APAGADO salvo que pongas CITAS_EMAIL_ENABLED=true (como antes).
// ------------------------------------------------------------
const sendCambioEstadoEmail = async (cita) => {
  if (process.env.CITAS_EMAIL_ENABLED !== 'true') return;
  try {
    if (!cita.email) return;
    if (!['confirmada', 'cancelada'].includes(cita.estado)) return;

    const confirmada = cita.estado === 'confirmada';
    const cuerpo = `
          <p>Hola <strong>${esc(cita.nombre)}</strong>,</p>
          ${confirmada
            ? `<p>Te esperamos el <strong>${esc(fechaBonita(cita.fecha))}</strong> a las <strong>${esc(cita.hora)}</strong>
               con tu ${esc(cita.marca)} ${esc(cita.modelo)} (${esc(cita.matricula)}).</p>
               <p>📍 ${DIRECCION}</p>`
            : `<p>Tu cita del <strong>${esc(fechaBonita(cita.fecha))}</strong> a las <strong>${esc(cita.hora)}</strong> ha sido cancelada.
               Si quieres, puedes pedir otra desde nuestra web o llamarnos.</p>`}
          <p>Para cualquier duda: ${TELEFONO}.</p>
          <br>
          <p>Talleres Mecánicos M.O.</p>`;

    await enviarTodos([{
      from: `"Talleres M.O." <${process.env.EMAIL_USER}>`,
      to: cita.email,
      subject: confirmada ? 'Cita confirmada — Talleres M.O.' : 'Cita cancelada — Talleres M.O.',
      html: plantilla(`Tu cita está ${TEXTO_ESTADO[cita.estado].toLowerCase()}`, cuerpo),
    }]);
  } catch (error) {
    console.error('Error enviando email de cambio de estado:', error.message);
  }
};

module.exports = { sendCitaEmails, sendCambioEstadoEmail };
