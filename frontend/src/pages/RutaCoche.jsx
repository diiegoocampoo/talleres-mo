// ============================================================
// pages/RutaCoche.jsx — "La ruta de tu coche" (/exportacion/ruta)
// Recorrido animado con los pasos de la importación de un coche.
// Los TEXTOS se cambian en src/data/rutaCoche.js (no aquí).
//
// Cómo funciona la carretera:
//  1. Se miden las posiciones reales de las paradas (círculos 01, 02...)
//     y de las tarjetas, y con ellas se genera el trazado SVG (curvas en S
//     en escritorio, carretera estrecha a la izquierda en móvil). Se vuelve
//     a medir si cambia el tamaño (ResizeObserver) y al cargar las fuentes.
//  2. Del trazado se saca una tabla (longitud → posición) una sola vez.
//  3. Al hacer scroll (un único listener pasivo + requestAnimationFrame) se
//     busca en la tabla cuánta carretera hay que mostrar y solo se escribe
//     stroke-dashoffset de la "tapa" que oculta el tramo pendiente y la
//     posición del punto rojo. No se lee el layout durante el scroll.
// ============================================================
import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import PasoRuta from '../components/ruta/PasoRuta';
import BotonVideollamada from '../components/ruta/BotonVideollamada';
import { RUTA_CABECERA, RUTA_PASOS, RUTA_FINAL } from '../data/rutaCoche';
import '../ruta.css';

// Altura de la pantalla (0 = arriba, 1 = abajo) donde va la "punta" de la carretera
const PUNTA_EN_PANTALLA = 0.6;

const numeroPaso = (i) => String(i + 1).padStart(2, '0');

function sinAnimaciones() {
  if (typeof window === 'undefined') return true;
  const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return Boolean(reducido) || !('IntersectionObserver' in window);
}

// Posición de un elemento respecto al contenedor (sin contar transforms de las animaciones)
function posicion(el, cont) {
  let x = 0, y = 0, n = el;
  while (n && n !== cont) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { x, y };
}

const r1 = (v) => Math.round(v * 10) / 10;

// Construye el trazado a partir de las medidas
function trazar(cont) {
  const movil = window.matchMedia('(max-width: 768px)').matches;
  const w = cont.offsetWidth;
  const h = cont.offsetHeight;
  const paradas = [...cont.querySelectorAll('[data-parada]')].map((el) => {
    const p = posicion(el, cont);
    return { x: p.x + el.offsetWidth / 2, y: p.y + el.offsetHeight / 2 };
  });
  const tarjetas = [...cont.querySelectorAll('[data-tarjeta]')].map((el) => {
    const p = posicion(el, cont);
    return { top: p.y, bottom: p.y + el.offsetHeight };
  });
  const metaEl = cont.querySelector('[data-meta]');
  const mp = metaEl ? posicion(metaEl, cont) : { x: w / 2, y: h };
  const meta = metaEl ? { x: mp.x + metaEl.offsetWidth / 2, y: mp.y + metaEl.offsetHeight / 2 } : { x: w / 2, y: h - 1 };
  if (!paradas.length) return null;

  const seg = [];
  if (movil) {
    // Carretera estrecha a la izquierda con un ligero vaivén entre paradas
    const amp = 9;
    let prev = { x: paradas[0].x, y: 0 };
    seg.push(`M${r1(prev.x)} 0`);
    [...paradas, meta].forEach((p, i) => {
      const dy = p.y - prev.y;
      const s = i % 2 ? -1 : 1;
      if (i === paradas.length) {
        // último tramo: baja junto a la última tarjeta y gira hacia la meta (centrada)
        const fin = Math.max(prev.y, Math.min(tarjetas[tarjetas.length - 1].bottom, p.y - 40));
        const m = (fin + p.y) / 2;
        seg.push(`L${r1(prev.x)} ${r1(fin)}`, `C${r1(prev.x)} ${r1(m)} ${r1(p.x)} ${r1(m)} ${r1(p.x)} ${r1(p.y)}`);
      } else {
        seg.push(`C${r1(prev.x + amp * s)} ${r1(prev.y + dy / 3)} ${r1(p.x - amp * s)} ${r1(prev.y + (2 * dy) / 3)} ${r1(p.x)} ${r1(p.y)}`);
      }
      prev = p;
    });
  } else {
    // Escritorio: tramo recto junto a cada tarjeta y curva en S en el hueco entre tarjetas
    const entrada = (i) => Math.min(paradas[i].y - 1, tarjetas[i].top + 30);
    const salida = (i) => Math.max(paradas[i].y + 1, tarjetas[i].bottom - 30);
    const x0 = w / 2;
    let y = entrada(0);
    let m = y / 2;
    seg.push(`M${r1(x0)} 0`, `C${r1(x0)} ${r1(m)} ${r1(paradas[0].x)} ${r1(m)} ${r1(paradas[0].x)} ${r1(y)}`);
    paradas.forEach((p, i) => {
      seg.push(`L${r1(p.x)} ${r1(salida(i))}`);
      const sig = paradas[i + 1] ? { x: paradas[i + 1].x, y: entrada(i + 1) } : meta;
      m = (salida(i) + sig.y) / 2;
      seg.push(`C${r1(p.x)} ${r1(m)} ${r1(sig.x)} ${r1(m)} ${r1(sig.x)} ${r1(sig.y)}`);
    });
  }

  return {
    w, h,
    d: seg.join(' '),
    ancho: movil ? 16 : 34,
    movil,
    meta,
    paradasY: [...paradas.map((p) => p.y), meta.y],
  };
}

export default function RutaCoche() {
  const viajeRef = useRef(null);
  const rutaRef = useRef(null);
  const tapaRef = useRef(null);
  const puntaRef = useRef(null);
  const [sinAnimar] = useState(sinAnimaciones);
  const [geo, setGeo] = useState(null);
  const [alcanzados, setAlcanzados] = useState(0);
  const encendidos = sinAnimar ? Infinity : alcanzados;

  // Barra fija propia: reserva sitio abajo para que no tape el pie de página
  useEffect(() => {
    document.body.classList.add('ruta-con-barra');
    return () => document.body.classList.remove('ruta-con-barra');
  }, []);

  // 1) Medir y generar el trazado (al montar, al cambiar tamaño, al cargar fuentes)
  useEffect(() => {
    const cont = viajeRef.current;
    if (!cont) return undefined;
    let frame = 0;
    let vivo = true;
    const medir = () => {
      frame = 0;
      const nuevo = trazar(cont);
      if (!nuevo) return;
      setGeo((prev) => (prev && prev.d === nuevo.d && prev.w === nuevo.w && prev.h === nuevo.h ? prev : nuevo));
    };
    const pedir = () => { if (!frame) frame = requestAnimationFrame(medir); };
    pedir();
    let ro = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(pedir);
      ro.observe(cont);
    } else {
      window.addEventListener('resize', pedir);
    }
    document.fonts?.ready.then(() => { if (vivo) pedir(); });
    return () => {
      vivo = false;
      cancelAnimationFrame(frame);
      if (ro) ro.disconnect(); else window.removeEventListener('resize', pedir);
    };
  }, []);

  // 2) Dibujar la carretera según el scroll
  useEffect(() => {
    const cont = viajeRef.current;
    const ruta = rutaRef.current;
    const tapa = tapaRef.current;
    const punta = puntaRef.current;
    if (!geo || sinAnimar || !cont || !ruta || !tapa || !punta) return undefined;

    // Tabla longitud → (x, y). La y del trazado solo crece, así que se puede buscar por y.
    const total = ruta.getTotalLength();
    const n = Math.min(1500, Math.max(60, Math.ceil(total / 8)));
    const ls = new Float32Array(n + 1);
    const xs = new Float32Array(n + 1);
    const ys = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) {
      const l = (total * i) / n;
      const p = ruta.getPointAtLength(l);
      ls[i] = l; xs[i] = p.x; ys[i] = i ? Math.max(p.y, ys[i - 1]) : p.y;
    }
    tapa.style.strokeDasharray = `${total} ${total + 4}`;

    let docTop = 0;
    let vh = 0;
    const leerMedidas = () => {
      docTop = cont.getBoundingClientRect().top + window.scrollY;
      vh = window.innerHeight;
    };
    leerMedidas();

    let raf = 0;
    let ultimo = -1;
    const pintar = () => {
      raf = 0;
      const y = window.scrollY + vh * PUNTA_EN_PANTALLA - docTop;
      let l, px, py;
      if (y <= ys[0]) { l = 0; px = xs[0]; py = ys[0]; }
      else if (y >= ys[n]) { l = total; px = xs[n]; py = ys[n]; }
      else {
        let lo = 0, hi = n;
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (ys[mid] <= y) lo = mid; else hi = mid; }
        const t = (y - ys[lo]) / ((ys[hi] - ys[lo]) || 1);
        l = ls[lo] + t * (ls[hi] - ls[lo]);
        px = xs[lo] + t * (xs[hi] - xs[lo]);
        py = ys[lo] + t * (ys[hi] - ys[lo]);
      }
      tapa.style.strokeDashoffset = String(-l);
      punta.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)})`);
      let c = 0;
      for (const py0 of geo.paradasY) if (y >= py0 - 2) c++;
      if (c !== ultimo) { ultimo = c; setAlcanzados(c); }
    };
    const pedir = () => { if (!raf) raf = requestAnimationFrame(pintar); };
    const alCambiarTamano = () => { leerMedidas(); pedir(); };
    let vivo = true;
    document.fonts?.ready.then(() => { if (vivo) alCambiarTamano(); });

    pedir();
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', alCambiarTamano);
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('resize', alCambiarTamano);
    };
  }, [geo, sinAnimar]);

  const nPasos = RUTA_PASOS.length;
  const metaEncendida = encendidos > nPasos;

  return (
    <div className={'ruta' + (sinAnimar ? ' ruta-estatica' : '')}>
      <Helmet>
        <title>La ruta de tu coche — Importación desde Europa | Talleres Mecánicos M.O.</title>
        <meta name="description" content="Así importamos tu coche desde Holanda, Alemania y toda Europa: búsqueda, revisión, negociación, transporte, ITV y matriculación, con el respaldo de nuestro taller en Cantabria." />
      </Helmet>

      <section className="ruta-cabecera" aria-labelledby="ruta-h1">
        <div className="ruta-cabecera-brillo" aria-hidden="true" />
        <div className="container ruta-cabecera-in">
          <p className="ruta-etiqueta"><span className="ruta-slash" aria-hidden="true">/</span>{RUTA_CABECERA.etiqueta}</p>
          <h1 id="ruta-h1" className="ruta-h1">{RUTA_CABECERA.titulo}</h1>
          <p className="ruta-sub">{RUTA_CABECERA.subtitulo}</p>
          <a href="#ruta-pasos" className="ruta-bajar">
            <span>{nPasos} pasos</span>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
          </a>
        </div>
        <span className="ruta-rayas ruta-rayas-cabecera" aria-hidden="true" />
      </section>

      <section id="ruta-pasos" className="ruta-viaje" ref={viajeRef} aria-label="Los pasos de la importación">
        {geo && (
          <svg
            className="ruta-carretera"
            width={geo.w}
            height={geo.h}
            viewBox={`0 0 ${geo.w} ${geo.h}`}
            aria-hidden="true"
            focusable="false"
          >
            <path d={geo.d} className="ruta-c-borde" style={{ strokeWidth: geo.ancho + 5 }} />
            <path d={geo.d} ref={rutaRef} className="ruta-c-asfalto" style={{ strokeWidth: geo.ancho }} />
            <path d={geo.d} className="ruta-c-linea" style={{ strokeDasharray: geo.movil ? '7 8' : '16 14', strokeWidth: geo.movil ? 1.6 : 2.6 }} />
            {!sinAnimar && (
              <>
                <path d={geo.d} ref={tapaRef} className="ruta-c-tapa" style={{ strokeWidth: geo.ancho + 12 }} />
                <g ref={puntaRef} className="ruta-c-punta">
                  <circle r={geo.ancho * 0.9} className="ruta-c-punta-halo" />
                  <circle r={geo.movil ? 5 : 8} className="ruta-c-punta-luz" />
                </g>
              </>
            )}
          </svg>
        )}

        <div className="container ruta-viaje-in">
          <ol className="ruta-pasos" role="list">
            {RUTA_PASOS.map((paso, i) => (
              <PasoRuta key={paso.id} paso={paso} numero={numeroPaso(i)} encendido={encendidos > i} />
            ))}
          </ol>

          <div className={'ruta-final' + (metaEncendida ? ' is-encendido' : '')}>
            <div className="ruta-meta" data-meta aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false"><path d="M5 21V4" /><path d="M5 4h12l-2.5 4L17 12H5" /></svg>
            </div>
            <h2 className="ruta-final-titulo">{RUTA_FINAL.titulo}</h2>
            <p className="ruta-final-texto"><span className="ruta-slash" aria-hidden="true">/</span>{RUTA_FINAL.texto}</p>
            <BotonVideollamada className="btn btn-primary btn-lg ruta-btn" />
            <p className="ruta-alt">
              <Link to="/exportacion#pedido">¿Prefieres escribirnos? Rellena el formulario</Link>
            </p>
            <span className="ruta-rayas ruta-rayas-final" aria-hidden="true" />
          </div>
        </div>
      </section>

      <div className="ruta-barra" role="region" aria-label="Reservar videollamada">
        <div className="container ruta-barra-in">
          <Link to="/" className="ruta-barra-marca">
            <img src="/logo.png" alt="" width="40" height="40" />
            <span>Mecánicos M.O.</span>
          </Link>
          <BotonVideollamada className="btn btn-primary ruta-barra-btn" />
        </div>
      </div>
    </div>
  );
}
