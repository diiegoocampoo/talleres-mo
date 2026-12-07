// ============================================================
// routes/citas.js — Citas de chapa y pintura con agenda
//
// RUTAS PÚBLICAS (cualquier visitante):
//   GET  /api/citas/disponibilidad  → qué días y horas están libres
//   POST /api/citas                 → pedir una cita (con hasta 3 fotos)
//
// RUTAS DEL ADMIN (necesitan haber iniciado sesión):
//   GET/PUT        /api/citas/config          → horario, duración, márgenes
//   POST           /api/citas/bloqueos        → cerrar un día (vacaciones, festivo)
//   DELETE         /api/citas/bloqueos/:fecha → volver a abrir ese día
//   GET            /api/citas                 → listado de citas
//   GET            /api/citas/:id             → detalle de una cita
//   PATCH          /api/citas/:id/estado      → confirmar, cancelar, etc.
//   PATCH          /api/citas/:id             → guardar notas internas
// ============================================================

const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const cloudinary = require('cloudinary').v2;

const Cita = require('../models/Cita');
const CitaConfig = require('../models/CitaConfig');
const { protect } = require('../middleware/authMiddleware');
const { sendCitaEmails, sendCambioEstadoEmail } = require('../utils/citasMailer');
const {
  esFechaValida, esHoraValida, horaAMinutos, sumarDias, diasEntre,
  hoyMadrid, momento, momentoMinimoReserva, esDiaBloqueado, generarHuecos,
} = require('../utils/fechas');

const { TIPOS_DANO, ESTADOS } = Cita;

// Configuración de Cloudinary (las mismas claves que el catálogo de coches)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ============================================================
// FUNCIÓN COMPARTIDA: calcula los huecos libres entre dos fechas
// La usan tanto el calendario público como la reserva (para
// comprobar justo antes de guardar que el hueco sigue libre).
// ============================================================
const calcularDisponibilidad = async (desde, hasta) => {
  const config = await CitaConfig.getConfig();
  const hoy = hoyMadrid();
  const ultimoDia = sumarDias(hoy, config.diasMaxAntelacion);
  const minimo = momentoMinimoReserva(config.antelacionMinHoras);

  // Huecos ya ocupados (citas no canceladas) en ese rango
  const ocupadas = await Cita.find({
    fecha: { $gte: desde, $lte: hasta },
    slotActivo: { $exists: true },
  }).select('fecha hora duracionMin').lean();

  // Agrupamos por día los tramos ocupados [inicio, fin) en minutos.
  // Así, aunque el taller cambie la duración de las citas, no se ofrece
  // ningún hueco que se solape con una cita ya reservada.
  const ocupadosPorDia = {};
  for (const c of ocupadas) {
    const ini = horaAMinutos(c.hora);
    const dur = Number(c.duracionMin) || Number(config.duracionMin) || 30;
    (ocupadosPorDia[c.fecha] = ocupadosPorDia[c.fecha] || []).push([ini, ini + dur]);
  }
  const duracion = Number(config.duracionMin) || 30;
  const seSolapa = (fecha, hora) => {
    const ini = horaAMinutos(hora);
    const fin = ini + duracion;
    return (ocupadosPorDia[fecha] || []).some(([a, b]) => ini < b && a < fin);
  };

  const dias = [];
  for (let fecha = desde; fecha <= hasta; fecha = sumarDias(fecha, 1)) {
    // Fuera del periodo reservable (pasado o demasiado lejos) → cerrado
    if (fecha < hoy || fecha > ultimoDia) {
      dias.push({ fecha, abierto: false, huecos: [] });
      continue;
    }
    const posibles = generarHuecos(config, fecha);
    const abierto = posibles.length > 0 && !esDiaBloqueado(config, fecha);
    const huecos = posibles.filter(
      (hora) => momento(fecha, hora) >= minimo && !seSolapa(fecha, hora)
    );
    dias.push({ fecha, abierto, huecos });
  }

  return { config, dias };
};

// ============================================================
// SUBIDA DE FOTOS (se guardan en memoria y luego van a Cloudinary)
// ============================================================
const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 3 }, // 5 MB por foto, máximo 3
  fileFilter: (req, file, cb) => {
    if (TIPOS_FOTO.includes(file.mimetype)) return cb(null, true);
    const error = new Error('Formato de foto no permitido');
    error.code = 'TIPO_NO_PERMITIDO';
    cb(error);
  },
});

// Envuelve multer para responder errores claros en español (y no un error 500)
const recibirFotos = (req, res, next) => {
  upload.array('fotos', 3)(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'TIPO_NO_PERMITIDO') {
      return res.status(400).json({ error: 'Solo se admiten fotos JPG, PNG, WEBP o HEIC.' });
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Cada foto puede pesar como máximo 5 MB.' });
    }
    if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ error: 'Puedes adjuntar como máximo 3 fotos.' });
    }
    return res.status(400).json({ error: 'No se ha podido leer el formulario. Inténtalo de nuevo.' });
  });
};

// Sube una foto a Cloudinary (carpeta "citas") y devuelve { url, publicId }
const subirFoto = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'citas',
        resource_type: 'image',
        format: 'jpg', // Convierte HEIC (iPhone) y demás a JPG para que se vea en cualquier navegador
        transformation: [{ width: 1600, crop: 'limit', quality: 'auto' }],
      },
      (error, resultado) => {
        if (error) return reject(error);
        resolve({ url: resultado.secure_url, publicId: resultado.public_id });
      }
    );
    stream.end(buffer);
  });

// Borra fotos de Cloudinary (si una falla, sigue con las demás)
const borrarFotos = async (fotos) => {
  await Promise.allSettled(fotos.map((f) => cloudinary.uploader.destroy(f.publicId)));
};

// ============================================================
// LÍMITE DE PETICIONES: máximo 5 citas por IP cada hora
// Render está detrás de un proxy, así que la IP real del
// visitante viene en la cabecera "x-forwarded-for".
// ============================================================
const ipCliente = (req) => {
  // Render está detrás de Cloudflare, que pone aquí la IP real (el visitante no puede falsearla)
  const cloudflare = req.headers['cf-connecting-ip'];
  if (cloudflare) return String(cloudflare).trim();
  const reenviada = req.headers['x-forwarded-for'];
  if (reenviada) {
    const primera = String(reenviada).split(',')[0].trim();
    if (primera) return primera;
  }
  return req.ip || 'desconocida';
};

// Las pruebas hechas en el propio ordenador (localhost, sin proxy) no cuentan para el límite.
// En Render esto nunca se cumple porque todas las peticiones llegan a través del proxy.
const esPruebaLocal = (req) =>
  !req.headers['x-forwarded-for'] &&
  ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket && req.socket.remoteAddress);

const citasLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 5,
  keyGenerator: ipCliente,
  skip: esPruebaLocal,
  // Solo cuentan los envíos que salen bien: un cliente que se equivoca
  // al rellenar o que pilla un hueco recién ocupado no se queda bloqueado
  skipFailedRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Has enviado demasiadas solicitudes. Inténtalo dentro de una hora o llámanos al 669 85 17 78.' },
  // No queremos avisos por leer la cabecera del proxy nosotros mismos
  validate: { xForwardedForHeader: false },
});

// ============================================================
// VALIDACIONES DEL FORMULARIO DE CITA
// ============================================================
const CAMPOS_TEXTO = [
  'nombre', 'telefono', 'email', 'matricula', 'marca', 'modelo', 'tipoDano',
  'seguroUsa', 'seguroCompania', 'descripcion', 'fecha', 'hora', 'web', 't',
];

const validarCita = [
  body('nombre').trim().isLength({ min: 2, max: 80 })
    .withMessage('El nombre debe tener entre 2 y 80 caracteres'),
  body('telefono')
    .customSanitizer((v) => String(v || '').replace(/\s+/g, ''))
    .matches(/^(?:\+34|0034)?[6789]\d{8}$/)
    .withMessage('Teléfono no válido (9 cifras, ej: 612 345 678)'),
  body('email').optional({ values: 'falsy' }).trim().isEmail()
    .withMessage('Email no válido').toLowerCase(),
  body('matricula')
    .customSanitizer((v) => String(v || '').toUpperCase().replace(/[\s-]/g, ''))
    .matches(/^[A-Z0-9]{4,12}$/)
    .withMessage('Matrícula no válida'),
  body('marca').trim().isLength({ min: 1, max: 40 }).withMessage('La marca es obligatoria (máx. 40 caracteres)'),
  body('modelo').trim().isLength({ min: 1, max: 40 }).withMessage('El modelo es obligatorio (máx. 40 caracteres)'),
  body('tipoDano').isIn(TIPOS_DANO).withMessage('Tipo de daño no válido'),
  body('seguroUsa').optional({ values: 'falsy' }).isIn(['true', 'false']).withMessage('Valor de seguro no válido'),
  body('seguroCompania')
    .if(body('seguroUsa').equals('true'))
    .trim().isLength({ min: 1, max: 60 })
    .withMessage('Indica la compañía de seguros (máx. 60 caracteres)'),
  body('descripcion').optional({ values: 'falsy' }).trim().isLength({ max: 1000 })
    .withMessage('La descripción puede tener como máximo 1000 caracteres'),
  body('fecha').custom(esFechaValida).withMessage('Fecha no válida'),
  body('hora').custom(esHoraValida).withMessage('Hora no válida'),
];

// Comprobaciones antispam (se hacen antes que el resto)
const antispam = (req, res, next) => {
  // Si un campo llega repetido (lista en vez de texto), es un envío manipulado
  if (CAMPOS_TEXTO.some((c) => Array.isArray(req.body[c]))) {
    return res.status(400).json({ error: 'Formulario no válido.' });
  }

  // Campo trampa "web": está oculto, una persona nunca lo rellena. Un robot sí.
  // Respondemos como si todo fuera bien, pero no guardamos nada.
  if (req.body.web) {
    console.warn('Cita descartada por campo trampa (posible robot). IP:', ipCliente(req));
    return res.status(200).json({
      message: '¡Cita solicitada! Te confirmaremos la cita lo antes posible.',
      cita: { _id: new mongoose.Types.ObjectId(), fecha: req.body.fecha, hora: req.body.hora },
    });
  }

  // Campo "t": momento en el que se abrió el formulario (milisegundos).
  // Menos de 3 segundos = demasiado rápido para una persona. Más de 12 horas = formulario caducado.
  const t = Number(req.body.t);
  const transcurrido = Date.now() - t;
  if (!req.body.t || !Number.isFinite(t) || transcurrido < 3000) {
    return res.status(400).json({ error: 'Envío demasiado rápido. Revisa los datos y vuelve a intentarlo.' });
  }
  if (transcurrido > 12 * 60 * 60 * 1000) {
    return res.status(400).json({ error: 'El formulario ha caducado. Recarga la página y vuelve a intentarlo.' });
  }
  next();
};

// Devuelve los errores de validación (si los hay) con un mensaje principal
const revisarErrores = (req, res, next) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    const lista = errores.array();
    return res.status(400).json({ error: lista[0].msg, errors: lista });
  }
  next();
};

// ============================================================
// GET /api/citas/disponibilidad?desde=YYYY-MM-DD&hasta=YYYY-MM-DD
// PÚBLICA. Solo devuelve días y horas libres, nunca datos de clientes.
// ============================================================
router.get('/disponibilidad', async (req, res) => {
  try {
    const hoy = hoyMadrid();
    const { desde, hasta } = req.query;

    if (desde !== undefined && !esFechaValida(desde)) {
      return res.status(400).json({ error: 'Fecha "desde" no válida (formato AAAA-MM-DD)' });
    }
    if (hasta !== undefined && !esFechaValida(hasta)) {
      return res.status(400).json({ error: 'Fecha "hasta" no válida (formato AAAA-MM-DD)' });
    }

    let inicio = desde || hoy;
    let fin = hasta;
    if (!fin) {
      const config = await CitaConfig.getConfig();
      fin = sumarDias(inicio < hoy ? hoy : inicio, config.diasMaxAntelacion);
      if (diasEntre(inicio, fin) > 44) fin = sumarDias(inicio, 44);
    }

    if (fin < inicio) return res.status(400).json({ error: '"hasta" no puede ser anterior a "desde"' });
    if (diasEntre(inicio, fin) > 44) {
      return res.status(400).json({ error: 'El rango máximo es de 45 días' });
    }

    const { config, dias } = await calcularDisponibilidad(inicio, fin);
    res.json({ duracionMin: config.duracionMin, dias });
  } catch (error) {
    console.error('Error calculando disponibilidad:', error.message);
    res.status(500).json({ error: 'No se ha podido cargar la disponibilidad.' });
  }
});

// ============================================================
// POST /api/citas — Pedir cita (formulario multipart con fotos)
// PÚBLICA. Orden: límite → fotos en memoria → antispam →
// validación → ¿hueco libre? → subir fotos → guardar.
// ============================================================
router.post('/', citasLimiter, recibirFotos, antispam, validarCita, revisarErrores, async (req, res) => {
  const { nombre, telefono, email, matricula, marca, modelo, tipoDano,
    seguroUsa, seguroCompania, descripcion, fecha, hora } = req.body;
  let fotos = [];

  try {
    // 1) ¿El hueco sigue libre ahora mismo?
    const { config, dias } = await calcularDisponibilidad(fecha, fecha);
    if (!dias[0] || !dias[0].huecos.includes(hora)) {
      const ocupado = await Cita.exists({ slotActivo: `${fecha} ${hora}` });
      if (ocupado) {
        return res.status(409).json({ error: 'Ese hueco acaba de ocuparse. Elige otra hora.' });
      }
      return res.status(400).json({ error: 'Esa hora no está disponible. Elige otra.' });
    }

    // 2) Subir las fotos a Cloudinary (solo ahora que todo está bien)
    const archivos = req.files || [];
    if (archivos.length > 0) {
      const resultados = await Promise.allSettled(archivos.map((f) => subirFoto(f.buffer)));
      fotos = resultados.filter((r) => r.status === 'fulfilled').map((r) => r.value);
      if (fotos.length !== archivos.length) {
        const fallo = resultados.find((r) => r.status === 'rejected');
        console.error('Error subiendo fotos de cita:', fallo && fallo.reason && fallo.reason.message);
        await borrarFotos(fotos);
        return res.status(502).json({ error: 'No se han podido subir las fotos. Inténtalo de nuevo o envíala sin fotos.' });
      }
    }

    // 3) Guardar la cita. El índice único de "slotActivo" impide reservar dos veces el mismo hueco.
    const usaSeguro = seguroUsa === 'true';
    const cita = new Cita({
      nombre, telefono, email: email || undefined, matricula, marca, modelo, tipoDano,
      seguro: { usa: usaSeguro, compania: usaSeguro ? seguroCompania : undefined },
      descripcion: descripcion || undefined,
      fotos,
      fecha,
      hora,
      duracionMin: config.duracionMin,
      estado: 'pendiente',
      slotActivo: `${fecha} ${hora}`,
      ip: ipCliente(req),
      historial: [{ estado: 'pendiente', fecha: new Date() }],
    });
    await cita.save();

    // 4) Avisos por email (sin esperar; si fallan no afecta al cliente)
    sendCitaEmails(cita).catch((err) => console.error('Error emails cita:', err.message));

    res.status(201).json({
      message: '¡Cita solicitada! Te confirmaremos la cita lo antes posible.',
      cita: { _id: cita._id, fecha: cita.fecha, hora: cita.hora },
    });
  } catch (error) {
    if (fotos.length) await borrarFotos(fotos);
    if (error && error.code === 11000) {
      return res.status(409).json({ error: 'Ese hueco acaba de ocuparse. Elige otra hora.' });
    }
    console.error('Error guardando cita:', error.message);
    res.status(500).json({ error: 'No se ha podido guardar la cita. Llámanos al 669 85 17 78.' });
  }
});

// ============================================================
// CONFIGURACIÓN DE LA AGENDA (SOLO ADMIN)
// ============================================================

// Comprueba que el horario que envía el panel tiene sentido
const validarHorario = (horario) => {
  if (!Array.isArray(horario) || horario.length !== 7) return 'El horario debe tener los 7 días de la semana';
  const vistos = new Set();
  for (const d of horario) {
    if (!d || !Number.isInteger(d.dia) || d.dia < 0 || d.dia > 6) return 'Día de la semana no válido';
    if (vistos.has(d.dia)) return 'Hay un día de la semana repetido';
    vistos.add(d.dia);
    if (typeof d.abierto !== 'boolean') return 'Falta indicar si el día está abierto';
    const tramos = d.tramos || [];
    if (!Array.isArray(tramos) || tramos.length > 4) return 'Cada día puede tener como máximo 4 tramos';
    if (d.abierto && tramos.length === 0) return 'Un día abierto necesita al menos un tramo horario';
    const ordenados = [...tramos].sort((a, b) => String(a && a.inicio).localeCompare(String(b && b.inicio)));
    for (let i = 0; i < ordenados.length; i++) {
      const t = ordenados[i];
      if (!t || !esHoraValida(t.inicio) || !esHoraValida(t.fin)) return 'Hora no válida en el horario (formato HH:mm)';
      if (horaAMinutos(t.inicio) >= horaAMinutos(t.fin)) return 'La hora de inicio debe ser anterior a la de fin';
      if (i > 0 && horaAMinutos(t.inicio) < horaAMinutos(ordenados[i - 1].fin)) return 'Los tramos de un mismo día se solapan';
    }
  }
  return null;
};

const enRango = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;

// GET /api/citas/config
router.get('/config', protect, async (req, res) => {
  try {
    const config = await CitaConfig.getConfig();
    res.json(config);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/citas/config — Se puede enviar solo lo que cambie
// { horario?, duracionMin?, antelacionMinHoras?, diasMaxAntelacion? }
router.put('/config', protect, async (req, res) => {
  try {
    const { horario, duracionMin, antelacionMinHoras, diasMaxAntelacion } = req.body || {};
    const cambios = {};

    if (horario !== undefined) {
      const fallo = validarHorario(horario);
      if (fallo) return res.status(400).json({ error: fallo });
      cambios.horario = horario
        .map((d) => ({
          dia: d.dia,
          abierto: d.abierto,
          tramos: (d.tramos || []).map((t) => ({ inicio: t.inicio, fin: t.fin }))
            .sort((a, b) => a.inicio.localeCompare(b.inicio)),
        }))
        .sort((a, b) => a.dia - b.dia);
    }
    if (duracionMin !== undefined) {
      if (!Number.isInteger(duracionMin) || !enRango(duracionMin, 15, 240)) {
        return res.status(400).json({ error: 'La duración debe estar entre 15 y 240 minutos' });
      }
      cambios.duracionMin = duracionMin;
    }
    if (antelacionMinHoras !== undefined) {
      if (!enRango(antelacionMinHoras, 0, 72)) {
        return res.status(400).json({ error: 'La antelación mínima debe estar entre 0 y 72 horas' });
      }
      cambios.antelacionMinHoras = antelacionMinHoras;
    }
    if (diasMaxAntelacion !== undefined) {
      if (!Number.isInteger(diasMaxAntelacion) || !enRango(diasMaxAntelacion, 1, 90)) {
        return res.status(400).json({ error: 'Los días máximos de antelación deben estar entre 1 y 90' });
      }
      cambios.diasMaxAntelacion = diasMaxAntelacion;
    }

    await CitaConfig.getConfig(); // Asegura que existe
    const config = await CitaConfig.findOneAndUpdate(
      { clave: 'principal' },
      { $set: cambios },
      { new: true, runValidators: true }
    );
    res.json({ message: 'Configuración guardada', config });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ============================================================
// DÍAS BLOQUEADOS (SOLO ADMIN)
// Bloquear un día NO cancela las citas que ya hay ese día:
// la respuesta dice cuántas hay para que el panel avise.
// ============================================================

// POST /api/citas/bloqueos  { fecha: "2026-08-15", motivo: "Festivo" }
router.post('/bloqueos', protect, async (req, res) => {
  try {
    const { fecha } = req.body || {};
    const motivo = typeof req.body.motivo === 'string' ? req.body.motivo.trim().slice(0, 100) : '';
    if (!esFechaValida(fecha)) return res.status(400).json({ error: 'Fecha no válida (formato AAAA-MM-DD)' });

    await CitaConfig.getConfig();
    // Solo lo añade si ese día no estaba ya bloqueado
    await CitaConfig.updateOne(
      { clave: 'principal', 'diasBloqueados.fecha': { $ne: fecha } },
      { $push: { diasBloqueados: { fecha, motivo } } }
    );

    const config = await CitaConfig.getConfig();
    const citasActivas = await Cita.countDocuments({ fecha, slotActivo: { $exists: true } });
    res.json({
      message: citasActivas
        ? `Día bloqueado. Atención: ya hay ${citasActivas} cita(s) ese día que NO se han cancelado.`
        : 'Día bloqueado',
      diasBloqueados: [...config.diasBloqueados].sort((a, b) => a.fecha.localeCompare(b.fecha)),
      citasActivas,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/citas/bloqueos/:fecha
router.delete('/bloqueos/:fecha', protect, async (req, res) => {
  try {
    const { fecha } = req.params;
    if (!esFechaValida(fecha)) return res.status(400).json({ error: 'Fecha no válida (formato AAAA-MM-DD)' });

    await CitaConfig.getConfig();
    await CitaConfig.updateOne({ clave: 'principal' }, { $pull: { diasBloqueados: { fecha } } });
    const config = await CitaConfig.getConfig();
    res.json({
      message: 'Día desbloqueado',
      diasBloqueados: [...config.diasBloqueados].sort((a, b) => a.fecha.localeCompare(b.fecha)),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// LISTADO Y DETALLE DE CITAS (SOLO ADMIN)
// ============================================================

// GET /api/citas?desde=&hasta=   o   ?fecha=   (+ opcional ?estado=)
// Por defecto: de hoy a dentro de 30 días
router.get('/', protect, async (req, res) => {
  try {
    const { fecha, desde, hasta, estado } = req.query;
    const hoy = hoyMadrid();
    let inicio;
    let fin;

    if (fecha !== undefined) {
      if (!esFechaValida(fecha)) return res.status(400).json({ error: 'Fecha no válida' });
      inicio = fecha;
      fin = fecha;
    } else {
      inicio = desde || hoy;
      if (!esFechaValida(inicio) || (hasta !== undefined && !esFechaValida(hasta))) {
        return res.status(400).json({ error: 'Fechas no válidas' });
      }
      fin = hasta || sumarDias(inicio, 30);
      if (fin < inicio) return res.status(400).json({ error: '"hasta" no puede ser anterior a "desde"' });
      if (diasEntre(inicio, fin) > 366) return res.status(400).json({ error: 'El rango máximo es de un año' });
    }

    const filtro = { fecha: { $gte: inicio, $lte: fin } };
    if (estado !== undefined) {
      if (!ESTADOS.includes(estado)) return res.status(400).json({ error: 'Estado no válido' });
      filtro.estado = estado;
    }

    const citas = await Cita.find(filtro).sort({ fecha: 1, hora: 1 }).limit(2000).select('-__v').lean();
    res.json({ citas, total: citas.length, desde: inicio, hasta: fin });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const esIdValido = (id) => /^[a-f0-9]{24}$/i.test(id);

// GET /api/citas/:id
router.get('/:id', protect, async (req, res) => {
  try {
    if (!esIdValido(req.params.id)) return res.status(400).json({ error: 'ID no válido' });
    const cita = await Cita.findById(req.params.id).select('-__v');
    if (!cita) return res.status(404).json({ error: 'Cita no encontrada' });
    res.json(cita);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/citas/:id/estado  { estado, notasAdmin? }
router.patch('/:id/estado', protect, async (req, res) => {
  try {
    if (!esIdValido(req.params.id)) return res.status(400).json({ error: 'ID no válido' });
    const { estado, notasAdmin } = req.body || {};
    if (!ESTADOS.includes(estado)) return res.status(400).json({ error: 'Estado no válido' });
    if (notasAdmin !== undefined && (typeof notasAdmin !== 'string' || notasAdmin.length > 2000)) {
      return res.status(400).json({ error: 'Las notas deben ser texto (máx. 2000 caracteres)' });
    }

    const cita = await Cita.findById(req.params.id);
    if (!cita) return res.status(404).json({ error: 'Cita no encontrada' });

    const anterior = cita.estado;
    if (notasAdmin !== undefined) cita.notasAdmin = notasAdmin;

    if (estado !== anterior) {
      cita.estado = estado;
      cita.historial.push({ estado, fecha: new Date() });

      if (estado === 'cancelada') {
        cita.slotActivo = undefined; // Libera el hueco
      } else if (anterior === 'cancelada') {
        cita.slotActivo = `${cita.fecha} ${cita.hora}`; // Intenta volver a ocupar el hueco
      }
    }

    try {
      await cita.save();
    } catch (error) {
      if (error && error.code === 11000) {
        return res.status(409).json({ error: 'Ese hueco ya está ocupado por otra cita' });
      }
      throw error;
    }

    if (estado !== anterior && (estado === 'confirmada' || estado === 'cancelada')) {
      sendCambioEstadoEmail(cita).catch((err) => console.error('Error email estado:', err.message));
    }

    res.json({ message: 'Estado actualizado', cita });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/citas/:id  { notasAdmin }
router.patch('/:id', protect, async (req, res) => {
  try {
    if (!esIdValido(req.params.id)) return res.status(400).json({ error: 'ID no válido' });
    const { notasAdmin } = req.body || {};
    if (typeof notasAdmin !== 'string' || notasAdmin.length > 2000) {
      return res.status(400).json({ error: 'Las notas deben ser texto (máx. 2000 caracteres)' });
    }
    const cita = await Cita.findByIdAndUpdate(
      req.params.id,
      { $set: { notasAdmin: notasAdmin.trim() } },
      { new: true }
    ).select('-__v');
    if (!cita) return res.status(404).json({ error: 'Cita no encontrada' });
    res.json({ message: 'Notas guardadas', cita });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
module.exports.calcularDisponibilidad = calcularDisponibilidad;
