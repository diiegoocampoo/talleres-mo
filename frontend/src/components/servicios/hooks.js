import { useEffect, useSyncExternalStore } from 'react';
import { anchoMedio } from '../../data/fotos';

// Estado de una media query (se actualiza al girar el móvil o cambiar el tamaño)
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

// Entrada suave al hacer scroll: los elementos con [data-reveal] dentro de `ref`
// aparecen una sola vez cuando entran en pantalla. El orden de aparición se
// controla con la variable CSS --reveal-i (ver servicios.css).
// Sin JavaScript o con "reducir movimiento" el contenido se ve siempre.
export function useReveal(ref) {
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.classList.add('reveal-ready');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    );
    const observar = () =>
      root.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => io.observe(el));
    observar();
    // Elementos que aparecen después (p. ej. al pasar de carrusel a cuadrícula)
    const mo = new MutationObserver(observar);
    mo.observe(root, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [ref]);
}

// Valor CSS para usar una foto (WebP + respaldo) como fondo: style={{ '--sv-fondo': fondoCss(foto) }}
// Las fotos responsivas usan su anchura media (~1280 px) en AVIF, WebP o JPG: son fondos oscurecidos.
export const fondoCss = (foto) => {
  if (!foto) return 'none';
  if (Array.isArray(foto.anchos)) {
    const base = `${foto.nombre}-${anchoMedio(foto)}`;
    return `image-set(url("${base}.avif") type("image/avif"), url("${base}.webp") type("image/webp"), url("${base}.jpg") type("image/jpeg"))`;
  }
  return `image-set(url("${foto.webp}") type("image/webp"), url("${foto.original}"))`;
};
