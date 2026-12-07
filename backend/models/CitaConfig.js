// ============================================================
// models/CitaConfig.js — Configuración de la agenda de citas
// Solo existe UN documento: el horario del taller, cuánto dura
// cada cita, los días cerrados (vacaciones/festivos), etc.
// El admin lo cambia desde el panel.
// ============================================================

const mongoose = require('mongoose');

const TramoSchema = new mongoose.Schema(
  {
    inicio: { type: String, required: true }, // "07:00"
    fin: { type: String, required: true },    // "17:00"
  },
  { _id: false }
);

const DiaSchema = new mongoose.Schema(
  {
    dia: { type: Number, min: 0, max: 6, required: true }, // 0 = domingo, 1 = lunes ... 6 = sábado
    abierto: { type: Boolean, default: false },
    tramos: { type: [TramoSchema], default: [] },          // Ej: mañana y tarde
  },
  { _id: false }
);

const CitaConfigSchema = new mongoose.Schema(
  {
    // Marca fija para garantizar que solo hay un documento de configuración
    clave: { type: String, default: 'principal', unique: true },

    horario: { type: [DiaSchema], default: [] },

    // Minutos que dura cada cita (cada cuánto hay un hueco)
    duracionMin: { type: Number, default: 30, min: 15, max: 240 },

    // Días en los que no se aceptan citas (festivos, vacaciones...)
    diasBloqueados: {
      type: [{ fecha: String, motivo: String, _id: false }],
      default: [],
    },

    // No se puede reservar con menos de estas horas de margen
    antelacionMinHoras: { type: Number, default: 2, min: 0, max: 72 },

    // Hasta cuántos días en el futuro se puede reservar
    diasMaxAntelacion: { type: Number, default: 30, min: 1, max: 90 },

    // Citas a la vez en un mismo hueco (de momento siempre 1)
    citasPorHueco: { type: Number, default: 1 },
  },
  { timestamps: true }
);

// Horario por defecto: lunes a viernes de 7:00 a 17:00 (como el pie de la web).
// Sábado y domingo cerrados (el admin puede abrir el sábado desde el panel).
const horarioPorDefecto = () =>
  [0, 1, 2, 3, 4, 5, 6].map((dia) => {
    const laborable = dia >= 1 && dia <= 5;
    return {
      dia,
      abierto: laborable,
      tramos: laborable ? [{ inicio: '07:00', fin: '17:00' }] : [],
    };
  });

// Devuelve la configuración; si aún no existe, la crea con los valores por defecto.
// Se usa "upsert" para que, aunque lleguen dos peticiones a la vez, solo se cree una.
CitaConfigSchema.statics.getConfig = async function () {
  return this.findOneAndUpdate(
    { clave: 'principal' },
    { $setOnInsert: { clave: 'principal', horario: horarioPorDefecto() } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};

module.exports = mongoose.model('CitaConfig', CitaConfigSchema, 'citaconfigs');
