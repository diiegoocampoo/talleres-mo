// ============================================================
// models/Cita.js — Citas de chapa y pintura pedidas desde la web
// Cada documento es una cita: datos del cliente, del coche,
// del daño, fotos, día/hora y en qué estado está.
// ============================================================

const mongoose = require('mongoose');

// Tipos de daño que el cliente puede elegir en el formulario
const TIPOS_DANO = [
  'golpe_abolladura',
  'pintura_parcial',
  'pintura_completa',
  'aranazos',
  'pulido_abrillantado',
  'paragolpes',
  'otro',
];

// Estados por los que pasa una cita
//  pendiente  → el cliente la ha pedido, el taller aún no la ha confirmado
//  confirmada → el taller la ha aceptado
//  en_taller  → el coche está en el taller
//  terminada  → trabajo acabado
//  cancelada  → anulada (el hueco vuelve a quedar libre)
const ESTADOS = ['pendiente', 'confirmada', 'en_taller', 'terminada', 'cancelada'];

const CitaSchema = new mongoose.Schema(
  {
    // --- CLIENTE ---
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
      maxlength: 80,
    },
    telefono: {
      type: String,
      required: [true, 'El teléfono es obligatorio'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    // --- COCHE ---
    matricula: {
      type: String,
      required: [true, 'La matrícula es obligatoria'],
      // Se guarda en mayúsculas y sin espacios ni guiones: "1234 abc" → "1234ABC"
      set: (v) => (typeof v === 'string' ? v.toUpperCase().replace(/[\s-]/g, '') : v),
    },
    marca: { type: String, required: [true, 'La marca es obligatoria'], trim: true },
    modelo: { type: String, required: [true, 'El modelo es obligatorio'], trim: true },

    // --- DAÑO ---
    tipoDano: {
      type: String,
      enum: TIPOS_DANO,
      required: [true, 'El tipo de daño es obligatorio'],
    },
    seguro: {
      usa: { type: Boolean, default: false },   // ¿Lo paga el seguro?
      compania: { type: String, trim: true },   // Nombre de la aseguradora
    },
    descripcion: { type: String, trim: true, maxlength: 1000 },

    // Fotos del daño (subidas a Cloudinary). Máximo 3.
    fotos: {
      type: [{ url: String, publicId: String, _id: false }],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 3,
        message: 'Máximo 3 fotos',
      },
    },

    // --- DÍA Y HORA ---
    fecha: { type: String, required: true }, // "2026-03-15"
    hora: { type: String, required: true },  // "09:30"
    // Minutos que dura esta cita (los que había configurados al reservarla)
    duracionMin: { type: Number },

    // --- GESTIÓN DEL TALLER ---
    estado: { type: String, enum: ESTADOS, default: 'pendiente' },
    notasAdmin: { type: String, trim: true },

    // "Candado" del hueco: vale "2026-03-15 09:30" mientras la cita NO esté cancelada.
    // La base de datos no deja que dos citas tengan el mismo valor,
    // así es imposible reservar dos veces la misma hora (aunque lleguen a la vez).
    // Al cancelar se borra y el hueco queda libre.
    slotActivo: { type: String },

    ip: { type: String }, // IP desde la que se pidió (para detectar abusos)

    // Registro de cambios de estado
    historial: [
      {
        estado: { type: String, enum: ESTADOS },
        fecha: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  { timestamps: true } // Añade createdAt y updatedAt
);

// Índice ÚNICO del hueco: solo cuenta las citas que tienen slotActivo (las no canceladas)
CitaSchema.index(
  { slotActivo: 1 },
  { unique: true, partialFilterExpression: { slotActivo: { $exists: true } } }
);
// Índice para buscar rápido por día y hora (agenda del admin)
CitaSchema.index({ fecha: 1, hora: 1 });

const Cita = mongoose.model('Cita', CitaSchema, 'citas');

module.exports = Cita;
module.exports.TIPOS_DANO = TIPOS_DANO;
module.exports.ESTADOS = ESTADOS;
