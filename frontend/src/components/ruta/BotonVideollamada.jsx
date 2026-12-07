import { Link } from 'react-router-dom';
import { IconCalendar } from '../Icons';
import { VIDEOLLAMADA_URL, RUTA_FINAL } from '../../data/rutaCoche';

// Botón "Reservar videollamada". Si VIDEOLLAMADA_URL empieza por "/" es una
// página de esta web (navega sin recargar); si no, se abre en otra pestaña.
export default function BotonVideollamada({ className = 'btn btn-primary btn-lg', texto = RUTA_FINAL.boton }) {
  const contenido = <><IconCalendar size={18} />{texto}</>;
  if (VIDEOLLAMADA_URL.startsWith('/')) {
    return <Link to={VIDEOLLAMADA_URL} className={className}>{contenido}</Link>;
  }
  return (
    <a href={VIDEOLLAMADA_URL} target="_blank" rel="noopener noreferrer" className={className}>
      {contenido}
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  );
}
