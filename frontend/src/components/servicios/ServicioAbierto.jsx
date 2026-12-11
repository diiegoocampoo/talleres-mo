import { useCallback, useEffect, useId, useLayoutEffect, useRef } from 'react';
import Foto from './Foto';
import { IconCalendar, IconClock } from '../Icons';

const DURACION = 520;
const CURVA = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

// Radio de las esquinas del panel abierto: en el móvil es una hoja que sube
// desde abajo (solo esquinas superiores redondeadas).
const radioPanel = () =>
  window.matchMedia('(max-width: 767px)').matches ? '18px 18px 0px 0px' : '16px 16px 16px 16px';

// Calcula el estado inicial para que el panel "salga" de la tarjeta:
// se escala (sin deformar) hasta que su foto cubre la tarjeta y se recorta
// con clip-path a la forma de la tarjeta.
function estadoDesdeTarjeta(panel, media, tarjeta) {
  const P = panel.getBoundingClientRect();
  const F = media.getBoundingClientRect();
  const C = tarjeta.getBoundingClientRect();
  const fx = F.left - P.left;
  const fy = F.top - P.top;
  const s = Math.max(C.width / F.width, C.height / F.height);
  const tx = C.left + C.width / 2 - P.left - s * (fx + F.width / 2);
  const ty = C.top + C.height / 2 - P.top - s * (fy + F.height / 2);
  // Rectángulo de la tarjeta en coordenadas locales del panel
  const lx = (C.left - P.left - tx) / s;
  const ly = (C.top - P.top - ty) / s;
  const lw = C.width / s;
  const lh = C.height / s;
  const r = 14 / s;
  return {
    transform: `translate(${tx}px, ${ty}px) scale(${s})`,
    clipPath: `inset(${ly}px ${P.width - lx - lw}px ${P.height - ly - lh}px ${lx}px round ${r}px ${r}px ${r}px ${r}px)`,
  };
}

const tarjetaVisible = (el) => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
};

// `accion`: botón principal de la vista ({ texto, icono, nota(servicio) }).
// Un servicio puede cambiarlo con su propio `accion` en el archivo de datos.
export default function ServicioAbierto({ servicio, origen, reducida, onCerrada, accion, onAccion }) {
  const boton = { ...accion, ...servicio.accion };
  const nota = typeof boton.nota === 'function' ? boton.nota(servicio) : boton.nota;
  const dlgRef = useRef(null);
  const panelRef = useRef(null);
  const mediaRef = useRef(null);
  const bodyRef = useRef(null);
  const backdropRef = useRef(null);
  const cerrando = useRef(false);
  const tituloId = useId();
  const tituloRef = useRef(null);

  // Abrir: modal nativo (foco atrapado, Esc y fondo inerte) + bloqueo del scroll
  useLayoutEffect(() => {
    const dlg = dlgRef.current;
    // Bloqueo del scroll de la página sin tocar overflow (el body tiene overflow-x
    // y cambiar el del html rompería la barra de navegación fija): la rueda y el
    // dedo solo desplazan el contenido del panel cuando este puede desplazarse.
    const bloquear = (e) => {
      const sc = e.target.closest?.('.sv-dlg-scroll');
      if (!sc || sc.scrollHeight <= sc.clientHeight + 1) e.preventDefault();
    };
    dlg.addEventListener('wheel', bloquear, { passive: false });
    dlg.addEventListener('touchmove', bloquear, { passive: false });
    dlg.showModal();
    tituloRef.current.focus({ preventScroll: true }); // Tab lleva después a "Cerrar"

    const panel = panelRef.current;
    let anims;
    if (reducida || !tarjetaVisible(origen.current)) {
      anims = [
        panel.animate({ opacity: [0, 1] }, { duration: 180, easing: 'ease-out' }),
        backdropRef.current.animate({ opacity: [0, 1] }, { duration: 180 }),
      ];
    } else {
      const desde = estadoDesdeTarjeta(panel, mediaRef.current, origen.current);
      anims = [
        panel.animate(
          [desde, { transform: 'none', clipPath: `inset(0px 0px 0px 0px round ${radioPanel()})` }],
          { duration: DURACION, easing: CURVA },
        ),
        backdropRef.current.animate({ opacity: [0, 1] }, { duration: DURACION * 0.7, easing: 'ease-out' }),
        bodyRef.current.animate(
          [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
          { duration: 320, delay: DURACION * 0.45, easing: 'ease-out', fill: 'backwards' },
        ),
        // El título del panel es más grande que el de la tarjeta: aparece cuando ya ha crecido
        ...Array.from(panel.querySelectorAll('.sv-dlg-title, .sv-dlg-asa, .sv-dlg-cerrar'), (el) =>
          el.animate({ opacity: [0, 1] }, { duration: 220, delay: DURACION * 0.15, easing: 'ease-out', fill: 'backwards' }),
        ),
      ];
    }
    return () => {
      anims.forEach((x) => x.cancel());
      if (dlg.open) dlg.close();
      dlg.removeEventListener('wheel', bloquear);
      dlg.removeEventListener('touchmove', bloquear);
    };
    // Solo al montar: cada apertura monta un panel nuevo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cerrar con animación. modo: 'tarjeta' (vuelve a la tarjeta) | 'abajo' (deslizar en el móvil)
  const cerrar = useCallback(
    (modo = 'tarjeta', despues) => {
      if (cerrando.current) return;
      cerrando.current = true;
      const panel = panelRef.current;
      const fin = () => {
        dlgRef.current?.close();
        onCerrada(despues);
      };
      let anim;
      if (reducida) {
        anim = panel.animate({ opacity: [1, 0] }, { duration: 150, fill: 'forwards' });
      } else if (modo === 'abajo') {
        const actual = getComputedStyle(panel).transform;
        anim = panel.animate(
          [{ transform: actual === 'none' ? 'translateY(0)' : actual }, { transform: 'translateY(105%)' }],
          { duration: 280, easing: 'cubic-bezier(0.3, 0, 0.8, 0.4)', fill: 'forwards' },
        );
      } else if (tarjetaVisible(origen.current)) {
        panel.style.transform = '';
        panelRef.current.querySelector('.sv-dlg-scroll').scrollTop = 0;
        const hacia = estadoDesdeTarjeta(panel, mediaRef.current, origen.current);
        anim = panel.animate(
          [{ transform: 'none', clipPath: `inset(0px 0px 0px 0px round ${radioPanel()})` }, hacia],
          { duration: DURACION * 0.85, easing: CURVA, fill: 'forwards' },
        );
        panel.querySelectorAll('.sv-dlg-body, .sv-dlg-title, .sv-dlg-asa, .sv-dlg-cerrar').forEach((el) =>
          el.animate({ opacity: [1, 0] }, { duration: 160, fill: 'forwards' }),
        );
      } else {
        anim = panel.animate({ opacity: [1, 0], transform: ['none', 'translateY(24px)'] }, { duration: 200, fill: 'forwards' });
      }
      backdropRef.current.animate({ opacity: [1, 0] }, { duration: reducida ? 150 : 300, fill: 'forwards' });
      anim.onfinish = fin;
    },
    [reducida, origen, onCerrada],
  );

  // Esc: el <dialog> lanza "cancel"; lo interceptamos para animar el cierre
  useEffect(() => {
    const dlg = dlgRef.current;
    const onCancel = (e) => {
      e.preventDefault();
      cerrar();
    };
    dlg.addEventListener('cancel', onCancel);
    return () => dlg.removeEventListener('cancel', onCancel);
  }, [cerrar]);

  // Deslizar hacia abajo para cerrar (zona de la foto, en pantallas táctiles)
  const arrastre = useRef(null);
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' || e.target.closest('button')) return;
    arrastre.current = { y0: e.clientY, t0: e.timeStamp, dy: 0 };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* puntero ya liberado */ }
  };
  const onPointerMove = (e) => {
    const a = arrastre.current;
    if (!a) return;
    a.dy = Math.max(0, e.clientY - a.y0);
    panelRef.current.style.transform = `translateY(${a.dy}px)`;
  };
  const onPointerUp = (e) => {
    const a = arrastre.current;
    if (!a) return;
    arrastre.current = null;
    const v = a.dy / Math.max(1, e.timeStamp - a.t0);
    if (a.dy > 110 || (a.dy > 30 && v > 0.6)) {
      cerrar('abajo');
    } else {
      const panel = panelRef.current;
      panel.animate([{ transform: `translateY(${a.dy}px)` }, { transform: 'translateY(0)' }], { duration: 220, easing: CURVA });
      panel.style.transform = '';
    }
  };

  return (
    <dialog ref={dlgRef} className="sv-dlg" aria-labelledby={tituloId}>
      <div ref={backdropRef} className="sv-dlg-backdrop" onClick={() => cerrar()} aria-hidden="true" />
      <div ref={panelRef} className="sv-dlg-panel">
        <button type="button" className="sv-dlg-cerrar" onClick={() => cerrar()} aria-label="Cerrar">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /></svg>
        </button>
        <div className="sv-dlg-scroll">
          <div
            ref={mediaRef}
            className="sv-dlg-media"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <span className="sv-dlg-asa" aria-hidden="true" />
            <Foto foto={servicio.foto} className="sv-dlg-foto" sizes="(min-width: 768px) min(800px, 92vw), 100vw" />
            <span className="sv-card-shade" aria-hidden="true" />
            <h2 id={tituloId} ref={tituloRef} className="sv-dlg-title" tabIndex={-1}>{servicio.titulo}</h2>
          </div>
          <div ref={bodyRef} className="sv-dlg-body">
            <p className="sv-dlg-resumen">{servicio.resumen}</p>
            <h3 className="sv-dlg-sub">Qué incluye</h3>
            <ul className="sv-dlg-lista">
              {servicio.incluye.map((x) => <li key={x}>{x}</li>)}
            </ul>
            {servicio.tiempo && (
              <p className="sv-dlg-tiempo">
                <IconClock size={18} />
                <span><strong>Tiempo aproximado:</strong> {servicio.tiempo}</span>
              </p>
            )}
            <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => cerrar('tarjeta', () => onAccion(servicio))}>
              {(boton.icono === undefined ? 'cita' : boton.icono) === 'cita' && <IconCalendar size={18} />}{boton.texto}
            </button>
            {nota && <p className="sv-dlg-nota">{nota}</p>}
          </div>
        </div>
      </div>
    </dialog>
  );
}
