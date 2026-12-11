import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ServicioCard from './ServicioCard';
import ServicioAbierto from './ServicioAbierto';
import { useMediaQuery, useReducedMotion } from './hooks';

const COPIAS = 3; // el carrusel pinta la lista 3 veces para el bucle infinito

// Columnas de la cuadrícula de escritorio para que las filas queden completas
// (4 servicios → 4; 6 → 3; 8 → 4)
const columnas = (n) => (n <= 4 ? n : n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : 4);

// Servicios en carrusel circular (móvil y tablet) o en cuadrícula (escritorio).
// Al pulsar una tarjeta se abre su vista ampliada (ServicioAbierto).
// accion / onAccion: botón principal de la vista ampliada y qué hace al pulsarlo.
// onElegir (opcional): las tarjetas no se abren, llaman a onElegir(servicio) (Inicio: ir a su página).
export default function ServiciosCarrusel({ servicios, accion, onAccion, onElegir, etiqueta = 'Servicios' }) {
  const escritorio = useMediaQuery('(min-width: 1024px)');
  const reducida = useReducedMotion();
  const [abierto, setAbierto] = useState(null); // { servicio, el }
  const origen = useRef(null);

  const abrir = useCallback((servicio, el) => {
    if (onElegir) { onElegir(servicio); return; }
    origen.current = el;
    el.classList.add('is-abierta'); // la tarjeta se oculta: es la que "se abre"
    setAbierto({ servicio, el });
  }, [onElegir]);

  const onCerrada = useCallback((despues) => {
    const el = abierto?.el;
    el?.classList.remove('is-abierta');
    setAbierto(null);
    if (despues) despues();
    else el?.focus({ preventScroll: true });
  }, [abierto]);

  return (
    <>
      {escritorio ? (
        <ul className="sv-grid" aria-label={etiqueta} style={{ '--sv-cols': columnas(servicios.length), '--sv-ratio': columnas(servicios.length) < 4 ? '1 / 1' : '4 / 5' }}>
          {servicios.map((s, i) => (
            <li key={s.titulo} data-reveal style={{ '--reveal-i': i }}>
              <ServicioCard
                servicio={s}
                enlace={!!onElegir}
                onClick={(e) => abrir(s, e.currentTarget)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <Carrusel servicios={servicios} reducida={reducida} etiqueta={etiqueta} onAbrir={abrir} enlace={!!onElegir} />
      )}
      {abierto && (
        <ServicioAbierto
          servicio={abierto.servicio}
          origen={origen}
          reducida={reducida}
          onCerrada={onCerrada}
          accion={accion}
          onAccion={onAccion}
        />
      )}
    </>
  );
}

function Carrusel({ servicios, reducida, etiqueta, onAbrir, enlace }) {
  const N = servicios.length;
  const slides = Array.from({ length: N * COPIAS }, (_, i) => servicios[i % N]);
  const scroller = useRef(null);
  const tarjetas = useRef([]);
  const medidas = useRef({ S: 1, centros: [] });
  const [activo, setActivo] = useState(N);
  const activoRef = useRef(N);
  const frame = useRef(0);

  const medir = useCallback(() => {
    const sc = scroller.current;
    const items = sc.querySelectorAll('.sv-slide');
    medidas.current = {
      S: items[0].offsetWidth,
      centros: Array.from(items, (el) => el.offsetLeft + el.offsetWidth / 2),
    };
  }, []);

  // Coloca cada tarjeta según su distancia al centro: la del centro al frente;
  // las de los lados más pequeñas, giradas en 3D, más oscuras y detrás.
  // Solo se tocan transform y opacity (se resuelven en la GPU: 60 fps).
  const pintar = useCallback(() => {
    frame.current = 0;
    const sc = scroller.current;
    if (!sc) return;
    const { S, centros } = medidas.current;
    const centro = sc.scrollLeft + sc.clientWidth / 2;
    let mejor = 0;
    let mejorD = Infinity;
    centros.forEach((c, i) => {
      const d = (c - centro) / S;
      const ad = Math.abs(d);
      if (ad < mejorD) { mejorD = ad; mejor = i; }
      const card = tarjetas.current[i];
      if (!card) return;
      if (ad > 3.2) { card.style.visibility = 'hidden'; return; }
      card.style.visibility = '';
      const lim = Math.max(-1.6, Math.min(1.6, d));
      const escala = 1 - Math.min(ad, 2) * (reducida ? 0.08 : 0.16);
      card.style.transform = reducida
        ? `scale(${escala})`
        : `translateX(${-lim * S * 0.12}px) perspective(1200px) rotateY(${-lim * 30}deg) scale(${escala})`;
      card.style.zIndex = String(100 - Math.round(ad * 10));
      card.querySelector('.sv-card-dim').style.opacity = String(Math.min(ad * 0.55, 0.72));
      card.classList.toggle('is-centro', ad < 0.5);
    });
    if (mejor !== activoRef.current) {
      activoRef.current = mejor;
      setActivo(mejor);
    }
  }, [reducida]);

  const programar = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame(pintar);
  }, [pintar]);

  const irA = useCallback((i, suave = true) => {
    const sc = scroller.current;
    const { centros } = medidas.current;
    sc.scrollTo({ left: centros[i] - sc.clientWidth / 2, behavior: suave && !reducida ? 'smooth' : 'auto' });
  }, [reducida]);

  // Bucle infinito: al parar, si estamos en una copia lateral, saltamos sin
  // animación a la misma tarjeta en la copia central (son idénticas: no se nota).
  const recolocar = useCallback(() => {
    const a = activoRef.current;
    if (a >= N && a < 2 * N) return;
    const sc = scroller.current;
    const salto = (a < N ? N : -N) * medidas.current.S;
    sc.scrollLeft += salto;
    pintar();
  }, [N, pintar]);

  useLayoutEffect(() => {
    medir();
    irA(activoRef.current, false);
    programar(); // se pinta en el siguiente fotograma, antes de que se vea
    const sc = scroller.current;
    const ro = new ResizeObserver(() => { medir(); irA(activoRef.current, false); programar(); });
    ro.observe(sc);
    return () => { ro.disconnect(); cancelAnimationFrame(frame.current); frame.current = 0; };
  }, [medir, irA, programar]);

  useEffect(() => {
    const sc = scroller.current;
    let t = 0;
    const soportaScrollend = 'onscrollend' in window;
    const onScroll = () => {
      programar();
      if (!soportaScrollend) { clearTimeout(t); t = setTimeout(recolocar, 160); }
    };
    sc.addEventListener('scroll', onScroll, { passive: true });
    if (soportaScrollend) sc.addEventListener('scrollend', recolocar);
    return () => {
      clearTimeout(t);
      sc.removeEventListener('scroll', onScroll);
      sc.removeEventListener('scrollend', recolocar);
    };
  }, [programar, recolocar]);

  const pulsar = (i, e) => {
    // Con teclado (detail 0) o si ya está en el centro: se abre. Si es lateral, primero se centra.
    if (e.detail === 0 || i === activoRef.current) onAbrir(slides[i], e.currentTarget);
    else irA(i);
  };

  const onKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const paso = e.key === 'ArrowRight' ? 1 : -1;
    const destino = N + (((activoRef.current + paso) % N) + N) % N;
    tarjetas.current[destino]?.focus({ preventScroll: true });
    irA(destino);
  };

  const punto = activo % N;
  const irAPunto = (j) => {
    // Copia de la tarjeta j más cercana a la posición actual (para no dar la vuelta entera)
    const a = activoRef.current;
    const opciones = [j, j + N, j + 2 * N];
    irA(opciones.reduce((m, x) => (Math.abs(x - a) < Math.abs(m - a) ? x : m)));
  };

  return (
    <div className="sv-carrusel" data-reveal role="region" aria-roledescription="carrusel" aria-label={etiqueta}>
      <div ref={scroller} className="sv-carrusel-pista" onKeyDown={onKeyDown}>
        {slides.map((s, i) => {
          const clon = i < N || i >= 2 * N;
          return (
            <div key={i} className="sv-slide">
              <ServicioCard
                ref={(el) => { tarjetas.current[i] = el; }}
                servicio={s}
                clon={clon}
                enlace={enlace}
                aria-label={clon ? undefined : `${s.titulo} (${(i % N) + 1} de ${N})`}
                onClick={(e) => pulsar(i, e)}
                onFocus={() => { if (i !== activoRef.current) irA(i); }}
              />
            </div>
          );
        })}
      </div>
      <div className="sv-puntos">
        {servicios.map((s, j) => (
          <button
            key={s.titulo}
            type="button"
            className={`sv-punto${j === punto ? ' is-activo' : ''}`}
            aria-label={`Ver ${s.titulo}`}
            aria-current={j === punto || undefined}
            tabIndex={-1}
            onClick={() => irAPunto(j)}
          />
        ))}
      </div>
    </div>
  );
}
