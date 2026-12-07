// ============================================================
// scripts/smoke-test.js — Prueba completa contra el servidor LOCAL
//
// Uso (con el backend arrancado en local):
//   SMOKE_USER=admin SMOKE_PASS=xxxx node scripts/smoke-test.js
// Opcional: SMOKE_BASE=http://localhost:5000/api
//
// ⚠️ Se niega a funcionar contra cualquier servidor que no sea
// localhost / 127.0.0.1 (nunca contra la web real).
// Crea y borra un coche de prueba; crea una cita de prueba y la
// deja CANCELADA en la base de datos local.
// ============================================================

const BASE = (process.env.SMOKE_BASE || 'http://localhost:5000/api').replace(/\/+$/, '');

// --- Seguridad: solo local ---
let host = '';
try { host = new URL(BASE).hostname; } catch { /* URL inválida */ }
if (BASE.includes('onrender') || !['localhost', '127.0.0.1'].includes(host)) {
  console.error(`ABORTADO: SMOKE_BASE (${BASE}) no es local. Este script solo se ejecuta contra localhost.`);
  process.exit(2);
}

const USER = process.env.SMOKE_USER;
const PASS = process.env.SMOKE_PASS;
if (!USER || !PASS) {
  console.error('Faltan SMOKE_USER y/o SMOKE_PASS (credenciales del admin LOCAL).');
  process.exit(2);
}

// PNG de 1x1 píxel
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);
const pngBlob = () => new Blob([PNG], { type: 'image/png' });

const resultados = [];
const anotar = (nombre, ok, detalle = '') => {
  resultados.push({ nombre, ok, detalle });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${nombre}${detalle ? '  — ' + detalle : ''}`);
};

const pedir = async (ruta, opciones = {}) => {
  const res = await fetch(BASE + ruta, opciones);
  let data = null;
  const texto = await res.text();
  try { data = JSON.parse(texto); } catch { data = texto; }
  return { status: res.status, data };
};

const paso = async (nombre, fn) => {
  try {
    await fn();
  } catch (e) {
    anotar(nombre, false, `excepción: ${e.message}`);
  }
};

const fotosCreadas = []; // Para poder borrarlas luego a mano en Cloudinary

(async () => {
  let token = null;
  let auth = {};
  let carId = null;
  let carSlug = null;
  let carFotos = [];
  let citaId = null;
  let slot = null;

  // ---------- SALUD ----------
  await paso('GET /health', async () => {
    const r = await pedir('/health');
    anotar('GET /health', r.status === 200 && r.data.status === 'OK', `status ${r.status}`);
  });

  // ---------- CATÁLOGO PÚBLICO ----------
  await paso('GET /cars', async () => {
    const r = await pedir('/cars');
    anotar('GET /cars', r.status === 200 && Array.isArray(r.data.cars), `status ${r.status}, ${r.data.cars ? r.data.cars.length : '?'} coches`);
  });
  await paso('GET /cars?combustible=diesel', async () => {
    const r = await pedir('/cars?combustible=diesel');
    const todosDiesel = r.status === 200 && Array.isArray(r.data.cars) && r.data.cars.every((c) => c.combustible === 'diesel');
    anotar('GET /cars?combustible=diesel', todosDiesel, `status ${r.status}`);
  });
  await paso('GET /cars/featured', async () => {
    const r = await pedir('/cars/featured');
    anotar('GET /cars/featured', r.status === 200 && Array.isArray(r.data), `status ${r.status}`);
  });

  // ---------- LOGIN ----------
  await paso('POST /auth/login', async () => {
    const r = await pedir('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: USER, password: PASS }),
    });
    token = r.data && r.data.token;
    auth = { Authorization: `Bearer ${token}` };
    anotar('POST /auth/login', r.status === 200 && !!token, `status ${r.status}`);
  });

  if (token) {
    // ---------- COCHE: CREAR / VER / EDITAR / BORRAR ----------
    await paso('POST /cars (con foto)', async () => {
      const fd = new FormData();
      const campos = {
        marca: 'SmokeTest', modelo: 'Prueba', anio: '2020', kilometros: '12345', precio: '9999',
        combustible: 'diesel', cambio: 'manual', tipo: 'berlina', color: 'Gris', potencia: '110',
        descripcion: 'Coche creado por smoke-test, se borra solo', extras: 'GPS, Bluetooth',
        disponible: 'true', destacado: 'false',
      };
      for (const [k, v] of Object.entries(campos)) fd.append(k, v);
      fd.append('fotos', pngBlob(), 'smoke.png');
      const r = await pedir('/cars', { method: 'POST', headers: auth, body: fd });
      const car = r.data && r.data.car;
      if (car) { carId = car._id; carSlug = car.slug; carFotos = car.fotos || []; }
      carFotos.forEach((u) => fotosCreadas.push(`coche: ${u}`));
      anotar('POST /cars (con foto)', r.status === 201 && !!carId && carFotos.length === 1,
        `status ${r.status}${car ? `, año ${car['año']}, extras ${JSON.stringify(car.extras)}` : `, ${JSON.stringify(r.data)}`}`);
    });

    if (carId) {
      await paso('GET /cars/:slug', async () => {
        const r = await pedir(`/cars/${encodeURIComponent(carSlug)}`);
        anotar('GET /cars/:slug', r.status === 200 && r.data._id === carId, `status ${r.status}`);
      });
      await paso('PUT /cars/:id', async () => {
        const fd = new FormData();
        fd.append('marca', 'SmokeTest');
        fd.append('modelo', 'Prueba');
        fd.append('anio', '2020');
        fd.append('precio', '8888');
        fd.append('fotosExistentes', JSON.stringify(carFotos));
        const r = await pedir(`/cars/${carId}`, { method: 'PUT', headers: auth, body: fd });
        const car = r.data && r.data.car;
        anotar('PUT /cars/:id', r.status === 200 && car && car.precio === 8888 && car.fotos.length === carFotos.length,
          `status ${r.status}`);
      });
      await paso('DELETE /cars/:id', async () => {
        const r = await pedir(`/cars/${carId}`, { method: 'DELETE', headers: auth });
        const r2 = await pedir(`/cars/${carId}`);
        anotar('DELETE /cars/:id', r.status === 200 && r2.status === 404, `status ${r.status}, luego GET ${r2.status}`);
      });
    }
  }

  // ---------- CITAS: DISPONIBILIDAD ----------
  await paso('GET /citas/disponibilidad', async () => {
    const r = await pedir('/citas/disponibilidad');
    const ok = r.status === 200 && typeof r.data.duracionMin === 'number' && Array.isArray(r.data.dias);
    if (ok) {
      const dia = r.data.dias.find((d) => d.huecos.length > 0);
      if (dia) slot = { fecha: dia.fecha, hora: dia.huecos[0] };
      // Nunca debe haber datos personales
      const texto = JSON.stringify(r.data);
      const limpio = !/nombre|telefono|email|matricula/.test(texto);
      anotar('GET /citas/disponibilidad', limpio && !!slot,
        `status ${r.status}, ${r.data.dias.length} días, primer hueco ${slot ? `${slot.fecha} ${slot.hora}` : 'NINGUNO'}`);
    } else {
      anotar('GET /citas/disponibilidad', false, `status ${r.status}`);
    }
  });

  const formCita = ({ conFoto = true, t = Date.now() - 5000, web = '' } = {}) => {
    const fd = new FormData();
    const campos = {
      nombre: 'Smoke Test', telefono: '612 345 678', email: 'smoke@example.com',
      matricula: '1234-abc', marca: 'Seat', modelo: 'Ibiza', tipoDano: 'golpe_abolladura',
      seguroUsa: 'true', seguroCompania: 'Mapfre', descripcion: 'Cita de prueba del smoke-test',
      fecha: slot.fecha, hora: slot.hora, web, t: String(t),
    };
    for (const [k, v] of Object.entries(campos)) fd.append(k, v);
    if (conFoto) fd.append('fotos', pngBlob(), 'dano.png');
    return fd;
  };

  if (slot) {
    // ---------- CITAS: CREAR ----------
    await paso('POST /citas (con foto)', async () => {
      const r = await pedir('/citas', { method: 'POST', body: formCita() });
      citaId = r.data && r.data.cita && r.data.cita._id;
      anotar('POST /citas (con foto)', r.status === 201 && !!citaId, `status ${r.status} ${r.status !== 201 ? JSON.stringify(r.data) : ''}`);
    });

    await paso('POST /citas mismo hueco → 409', async () => {
      const r = await pedir('/citas', { method: 'POST', body: formCita({ conFoto: false }) });
      anotar('POST /citas mismo hueco → 409/400', r.status === 409 || r.status === 400,
        `status ${r.status} (${r.status === 409 ? 'hueco ocupado' : r.status === 400 ? 'hueco ya no ofrecido' : JSON.stringify(r.data)})`);
    });

    await paso('POST /citas campo trampa → 200 falso', async () => {
      const r = await pedir('/citas', { method: 'POST', body: formCita({ conFoto: false, web: 'http://spam.example' }) });
      const falsoId = r.data && r.data.cita && r.data.cita._id;
      let noGuardada = true;
      if (token && falsoId) {
        const r2 = await pedir(`/citas/${falsoId}`, { headers: auth });
        noGuardada = r2.status === 404;
      }
      anotar('POST /citas campo trampa → 200 falso', r.status === 200 && noGuardada, `status ${r.status}, guardada: ${!noGuardada}`);
    });

    await paso('POST /citas enviada demasiado rápido → 400', async () => {
      const r = await pedir('/citas', { method: 'POST', body: formCita({ conFoto: false, t: Date.now() }) });
      anotar('POST /citas enviada demasiado rápido → 400', r.status === 400, `status ${r.status}`);
    });
  }

  if (token && slot && citaId) {
    // ---------- CITAS: ADMIN ----------
    await paso('GET /citas?fecha=', async () => {
      const r = await pedir(`/citas?fecha=${slot.fecha}`, { headers: auth });
      const cita = r.data && Array.isArray(r.data.citas) && r.data.citas.find((c) => c._id === citaId);
      if (cita) (cita.fotos || []).forEach((f) => fotosCreadas.push(`cita: ${f.publicId}  (${f.url})`));
      anotar('GET /citas?fecha=', r.status === 200 && !!cita && cita.matricula === '1234ABC' && cita.telefono === '612345678',
        `status ${r.status}${cita ? `, matrícula ${cita.matricula}, fotos ${cita.fotos.length}` : ''}`);
    });

    await paso('PATCH estado → confirmada', async () => {
      const r = await pedir(`/citas/${citaId}/estado`, {
        method: 'PATCH', headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: 'confirmada', notasAdmin: 'smoke' }),
      });
      anotar('PATCH estado → confirmada', r.status === 200 && r.data.cita.estado === 'confirmada', `status ${r.status}`);
    });

    await paso('PATCH estado → cancelada (libera hueco)', async () => {
      const r = await pedir(`/citas/${citaId}/estado`, {
        method: 'PATCH', headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: 'cancelada' }),
      });
      const d = await pedir(`/citas/disponibilidad?desde=${slot.fecha}&hasta=${slot.fecha}`);
      const libre = d.status === 200 && d.data.dias[0] && d.data.dias[0].huecos.includes(slot.hora);
      anotar('PATCH estado → cancelada (libera hueco)', r.status === 200 && r.data.cita.estado === 'cancelada' && libre,
        `status ${r.status}, hueco libre otra vez: ${libre}`);
    });
  }

  if (token) {
    // ---------- BLOQUEOS ----------
    await paso('POST/DELETE /citas/bloqueos', async () => {
      const cfg = await pedir('/citas/config', { headers: auth });
      if (cfg.status !== 200) return anotar('GET /citas/config', false, `status ${cfg.status}`);
      anotar('GET /citas/config', Array.isArray(cfg.data.horario) && cfg.data.horario.length === 7, `duración ${cfg.data.duracionMin} min`);

      // Buscar un día libre de bloqueos dentro del periodo reservable con huecos
      const disp = await pedir('/citas/disponibilidad');
      const yaBloqueados = new Set((cfg.data.diasBloqueados || []).map((b) => b.fecha));
      const dia = disp.data.dias.slice().reverse().find((d) => d.abierto && !yaBloqueados.has(d.fecha));
      if (!dia) return anotar('POST /citas/bloqueos', false, 'no hay día abierto para probar');

      const r1 = await pedir('/citas/bloqueos', {
        method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ fecha: dia.fecha, motivo: 'smoke-test' }),
      });
      const d1 = await pedir(`/citas/disponibilidad?desde=${dia.fecha}&hasta=${dia.fecha}`);
      const cerrado = d1.data.dias[0] && d1.data.dias[0].abierto === false && d1.data.dias[0].huecos.length === 0;
      anotar('POST /citas/bloqueos', r1.status === 200 && typeof r1.data.citasActivas === 'number' && cerrado,
        `status ${r1.status}, ${dia.fecha} cerrado: ${cerrado}, citasActivas ${r1.data.citasActivas}`);

      const r2 = await pedir(`/citas/bloqueos/${dia.fecha}`, { method: 'DELETE', headers: auth });
      const d2 = await pedir(`/citas/disponibilidad?desde=${dia.fecha}&hasta=${dia.fecha}`);
      anotar('DELETE /citas/bloqueos/:fecha', r2.status === 200 && d2.data.dias[0].abierto === true, `status ${r2.status}`);
    });

    await paso('GET /citas sin token → 401', async () => {
      const r = await pedir('/citas');
      anotar('GET /citas sin token → 401', r.status === 401, `status ${r.status}`);
    });
  }

  // ---------- RESUMEN ----------
  const fallidas = resultados.filter((r) => !r.ok);
  console.log('\n================ RESUMEN ================');
  for (const r of resultados) console.log(`${r.ok ? 'PASS' : 'FAIL'} | ${r.nombre}`);
  console.log(`=========================================\n${resultados.length - fallidas.length}/${resultados.length} correctas`);
  if (fotosCreadas.length) {
    console.log('\nFotos subidas a Cloudinary por esta prueba (bórralas a mano si quieres):');
    fotosCreadas.forEach((f) => console.log('  - ' + f));
  }
  if (citaId) console.log(`\nCita de prueba ${citaId} queda CANCELADA en la base de datos local.`);
  process.exit(fallidas.length ? 1 : 0);
})();
