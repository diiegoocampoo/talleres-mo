import { useEffect, useRef, useState } from 'react';
import Maqueta from './Maqueta';

const HAY_IO = typeof window !== 'undefined' && 'IntersectionObserver' in window;

// visto: la tarjeta ya ha aparecido (se queda así).
// activo: está en pantalla ahora mismo (las animaciones del dibujo solo corren entonces).
// Sin IntersectionObserver todo se muestra desde el principio.
function useEnVista() {
  const ref = useRef(null);
  const [estado, setEstado] = useState(() => ({ visto: !HAY_IO, activo: false }));
  useEffect(() => {
    const el = ref.current;
    if (!el || !HAY_IO) return undefined;
    const io = new IntersectionObserver(([entrada]) => {
      setEstado((prev) => {
        if (entrada.isIntersecting) return prev.visto && prev.activo ? prev : { visto: true, activo: true };
        return prev.activo ? { ...prev, activo: false } : prev;
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, estado];
}

export default function PasoRuta({ paso, numero, encendido }) {
  const [ref, { visto, activo }] = useEnVista();
  const clases = ['ruta-paso'];
  if (visto) clases.push('is-visto');
  if (activo) clases.push('is-activo');
  if (encendido) clases.push('is-encendido');
  const idTitulo = 'ruta-titulo-' + paso.id;

  return (
    <li ref={ref} className={clases.join(' ')} aria-labelledby={idTitulo}>
      <div className="ruta-parada" data-parada aria-hidden="true">
        <span className="ruta-parada-num">{numero}</span>
      </div>
      <article className="ruta-tarjeta" data-tarjeta>
        <Maqueta tipo={paso.maqueta} ejemplo={paso.ejemplo} />
        <div className="ruta-tarjeta-info">
          <div className="ruta-tarjeta-cab">
            <span className="ruta-num" aria-hidden="true">{numero}</span>
            <h2 id={idTitulo} className="ruta-tarjeta-titulo">
              <span className="sr-only">Paso {numero}: </span>{paso.titulo}
            </h2>
          </div>
          <p className="ruta-tarjeta-texto"><span className="ruta-slash" aria-hidden="true">/</span>{paso.texto}</p>
          <ul className="ruta-chips">
            <li className="ruta-chip"><span>Plazo:</span> {paso.plazo}</li>
            <li className="ruta-chip"><span>Quién se encarga:</span> {paso.quien}</li>
          </ul>
        </div>
        <span className="ruta-rayas ruta-rayas-tarjeta" aria-hidden="true" />
      </article>
    </li>
  );
}
