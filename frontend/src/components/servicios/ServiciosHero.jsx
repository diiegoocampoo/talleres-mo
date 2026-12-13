import { Link } from 'react-router-dom';
import Foto from './Foto';
import { IconCalendar, IconPhone, IconWhatsApp, IconCar } from '../Icons';

const ICONOS = { cita: IconCalendar, telefono: IconPhone, whatsapp: IconWhatsApp, coche: IconCar };

// Botón de la cabecera: `to` = ruta interna, `href` = ancla, teléfono o web
// `externo` = se abre en otra pestaña (WhatsApp)
// `solo` = 'movil' (por debajo de 1024 px) u 'ordenador' (desde 1024 px)
function Accion({ texto, to, href, icono, estilo = 'primario', externo, solo }) {
  const Icono = ICONOS[icono];
  const className = `btn btn-lg ${estilo === 'claro' ? 'sv-btn-light' : 'btn-primary'}${solo ? ` sv-solo-${solo}` : ''}`;
  const contenido = <>{Icono && <Icono size={18} />}{texto}</>;
  return to
    ? <Link to={to} className={className}>{contenido}</Link>
    : <a href={href} className={className} {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{contenido}</a>;
}

// Cabecera a pantalla completa con foto oscurecida.
// El tamaño del título se ajusta a su línea más larga para que nunca se salga.
// Opcionales: `encuadre` = object-position de la foto (p. ej. '50% 10%' para no cortar una cara);
// `sombra: 'fuerte'` = degradado más oscuro para fotos muy claras.
// `frase` y `etiqueta` (línea pequeña sobre el título) son opcionales;
// `children` se pinta debajo de los botones (Inicio: datos de contacto).
// `compacta`: en móvil la cabecera mide lo que su contenido, no toda la pantalla.
export default function ServiciosHero({ titulo, etiqueta, frase, foto, acciones = [], encuadre, sombra, compacta, children }) {
  const letras = Math.max(...titulo.map((l) => l.length));
  return (
    <section
      className={`sv-hero ${sombra === 'fuerte' ? 'sv-hero--sombra-fuerte' : ''} ${compacta ? 'sv-hero--compacta' : ''}`}
      style={{ '--sv-letras': letras, ...(encuadre ? { '--sv-encuadre': encuadre } : {}) }}
    >
      <Foto foto={foto} className="sv-hero-foto" prioridad />
      <div className="sv-hero-shade" aria-hidden="true" />
      <div className="container sv-hero-inner">
        {etiqueta && <p className="sv-hero-etiqueta">{etiqueta}</p>}
        <h1 className="sv-hero-title">
          {titulo.map((linea) => (
            <span key={linea}>{linea} </span>
          ))}
        </h1>
        {frase && <p className="sv-hero-frase">{frase}</p>}
        <div className="sv-hero-actions">
          {acciones.map((a) => <Accion key={a.texto} {...a} />)}
        </div>
        {children}
      </div>
    </section>
  );
}
