// Coche que se está viendo en la ficha (/catalogo/:id).
// Lo usan el botón de WhatsApp y la barra inferior del móvil para escribir
// "me interesa el …" con los datos del coche. Fuera de la ficha vale null.
import { useSyncExternalStore } from 'react';

let actual = null;
const oyentes = new Set();

export function setCocheActual(coche) {
  actual = coche;
  oyentes.forEach((o) => o());
}

export function useCocheActual() {
  return useSyncExternalStore(
    (o) => { oyentes.add(o); return () => oyentes.delete(o); },
    () => actual,
  );
}
