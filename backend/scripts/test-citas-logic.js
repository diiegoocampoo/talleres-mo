// ============================================================
// scripts/test-citas-logic.js — Comprueba las funciones de fechas
// Uso:  node scripts/test-citas-logic.js
// No necesita base de datos ni internet.
// ============================================================

const assert = require('assert');
const f = require('../utils/fechas');

let ok = 0;
let fallos = 0;
const prueba = (nombre, fn) => {
  try {
    fn();
    ok++;
    console.log(`  PASS  ${nombre}`);
  } catch (e) {
    fallos++;
    console.log(`  FAIL  ${nombre}\n        ${e.message}`);
  }
};

const horarioBase = () => [0, 1, 2, 3, 4, 5, 6].map((dia) => ({
  dia,
  abierto: dia >= 1 && dia <= 5,
  tramos: dia >= 1 && dia <= 5 ? [{ inicio: '07:00', fin: '17:00' }] : [],
}));
const configBase = (extra = {}) => ({ horario: horarioBase(), duracionMin: 30, diasBloqueados: [], ...extra });

console.log('Pruebas de utils/fechas.js\n');

// --- Validadores ---
prueba('esFechaValida acepta fechas reales', () => {
  assert.ok(f.esFechaValida('2026-03-15'));
  assert.ok(f.esFechaValida('2028-02-29')); // bisiesto
});
prueba('esFechaValida rechaza fechas imposibles o mal formadas', () => {
  for (const x of ['2026-02-30', '2027-02-29', '2026-13-01', '2026-3-5', '15/03/2026', '', null, undefined, 20260315]) {
    assert.ok(!f.esFechaValida(x), `debería rechazar ${x}`);
  }
});
prueba('esHoraValida', () => {
  assert.ok(f.esHoraValida('00:00'));
  assert.ok(f.esHoraValida('23:59'));
  for (const x of ['24:00', '9:00', '09:60', '0900', '', null]) assert.ok(!f.esHoraValida(x), `debería rechazar ${x}`);
});

// --- Día de la semana ---
prueba('diaSemana calcula bien (0 = domingo)', () => {
  assert.strictEqual(f.diaSemana('2026-12-02'), 3); // miércoles
  assert.strictEqual(f.diaSemana('2026-12-06'), 0); // domingo
  assert.strictEqual(f.diaSemana('2026-12-05'), 6); // sábado
  assert.strictEqual(f.diaSemana('2024-02-29'), 4); // jueves
  assert.strictEqual(f.diaSemana('2026-03-29'), 0); // domingo del cambio de hora
});

// --- Sumar días ---
prueba('sumarDias cruza meses, años y cambios de hora', () => {
  assert.strictEqual(f.sumarDias('2026-03-30', 3), '2026-04-02');
  assert.strictEqual(f.sumarDias('2026-12-31', 1), '2027-01-01');
  assert.strictEqual(f.sumarDias('2026-03-28', 2), '2026-03-30');
  assert.strictEqual(f.sumarDias('2026-10-24', 2), '2026-10-26');
  assert.strictEqual(f.sumarDias('2026-03-01', -1), '2026-02-28');
  assert.strictEqual(f.diasEntre('2026-03-01', '2026-04-15'), 45);
});

// --- Hora de Madrid ---
prueba('hoyMadrid: medianoche en Madrid aunque en UTC sea el día anterior (invierno)', () => {
  // 2026-01-15 23:30 UTC = 2026-01-16 00:30 en Madrid (UTC+1)
  const instante = new Date(Date.UTC(2026, 0, 15, 23, 30));
  assert.strictEqual(f.hoyMadrid(instante), '2026-01-16');
  assert.strictEqual(f.ahoraMadridMinutos(instante), 30);
});
prueba('hoyMadrid en verano (UTC+2)', () => {
  // 2026-07-01 22:15 UTC = 2026-07-02 00:15 en Madrid
  const instante = new Date(Date.UTC(2026, 6, 1, 22, 15));
  assert.strictEqual(f.hoyMadrid(instante), '2026-07-02');
  assert.strictEqual(f.ahoraMadridMinutos(instante), 15);
});
prueba('ahoraMadridMinutos a media tarde', () => {
  // 2026-12-02 15:45 UTC = 16:45 Madrid
  assert.strictEqual(f.ahoraMadridMinutos(new Date(Date.UTC(2026, 11, 2, 15, 45))), 16 * 60 + 45);
});
prueba('hoyMadrid sin argumentos devuelve formato correcto', () => {
  assert.ok(f.esFechaValida(f.hoyMadrid()));
});

// --- Momento mínimo de reserva ---
prueba('momentoMinimoReserva suma la antelación y cruza la medianoche', () => {
  // 2026-12-02 22:00 Madrid (21:00 UTC) + 3 horas = 2026-12-03 01:00
  const instante = new Date(Date.UTC(2026, 11, 2, 21, 0));
  assert.strictEqual(f.momentoMinimoReserva(3, instante), f.momento('2026-12-03', '01:00'));
  assert.ok(f.momento('2026-12-03', '07:00') >= f.momentoMinimoReserva(3, instante));
  assert.ok(f.momento('2026-12-02', '23:30') < f.momentoMinimoReserva(3, instante));
});

// --- Huecos ---
prueba('generarHuecos: lunes 07:00–17:00 cada 30 min = 20 huecos, último 16:30', () => {
  const h = f.generarHuecos(configBase(), '2026-11-30'); // lunes
  assert.strictEqual(h.length, 20);
  assert.strictEqual(h[0], '07:00');
  assert.strictEqual(h[h.length - 1], '16:30');
});
prueba('generarHuecos: sábado y domingo cerrados', () => {
  assert.deepStrictEqual(f.generarHuecos(configBase(), '2026-12-05'), []);
  assert.deepStrictEqual(f.generarHuecos(configBase(), '2026-12-06'), []);
});
prueba('generarHuecos: la cita debe acabar antes del cierre', () => {
  const cfg = configBase({ duracionMin: 45 });
  const h = f.generarHuecos(cfg, '2026-12-01');
  // 07:00, 07:45, ... último que cabe: 16:00 (16:00+45 = 16:45 <= 17:00); 16:45 no cabe
  assert.strictEqual(h[h.length - 1], '16:00');
  assert.ok(!h.includes('16:45'));
  assert.strictEqual(h.length, 13);
});
prueba('generarHuecos: dos tramos (mañana y tarde)', () => {
  const cfg = configBase({ duracionMin: 60 });
  cfg.horario[2].tramos = [{ inicio: '15:00', fin: '17:30' }, { inicio: '08:00', fin: '10:00' }];
  assert.deepStrictEqual(f.generarHuecos(cfg, '2026-12-01'), ['08:00', '09:00', '15:00', '16:00']);
});
prueba('generarHuecos: día bloqueado no tiene huecos', () => {
  const cfg = configBase({ diasBloqueados: [{ fecha: '2026-12-08', motivo: 'Festivo' }] });
  assert.deepStrictEqual(f.generarHuecos(cfg, '2026-12-08'), []);
  assert.ok(f.esDiaBloqueado(cfg, '2026-12-08'));
  assert.ok(f.generarHuecos(cfg, '2026-12-09').length > 0);
});
prueba('generarHuecos: fecha inválida devuelve []', () => {
  assert.deepStrictEqual(f.generarHuecos(configBase(), '2026-02-30'), []);
});
prueba('horaAMinutos / minutosAHora', () => {
  assert.strictEqual(f.horaAMinutos('09:30'), 570);
  assert.strictEqual(f.minutosAHora(570), '09:30');
  assert.strictEqual(f.minutosAHora(0), '00:00');
});

console.log(`\nResultado: ${ok} correctas, ${fallos} fallidas`);
process.exit(fallos ? 1 : 0);
