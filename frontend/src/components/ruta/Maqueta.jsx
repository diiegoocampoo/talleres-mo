// ============================================================
// Dibujos animados (HTML + CSS + SVG) de cada tarjeta de la ruta.
// Son decorativos (aria-hidden). Las animaciones solo corren cuando la
// tarjeta está en pantalla (clase .is-activo en el paso, ver ruta.css)
// y con "reducir movimiento" se muestra directamente el estado final.
// Los textos de muestra vienen de paso.ejemplo en data/rutaCoche.js.
// ============================================================

const svgBase = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' };

function Tick() {
  return <svg viewBox="0 0 16 16" className="rm-tick" aria-hidden="true" focusable="false"><path d="M3.5 8.5l3 3 6-7" /></svg>;
}

function Coche({ className }) {
  return (
    <svg viewBox="0 0 40 20" className={className} aria-hidden="true" focusable="false">
      <path d="M4 14.5V11l4-1.2 4.5-4.3h12l5.5 4.3 6 1.3v3.4z" fill="currentColor" />
      <circle cx="11" cy="15" r="3" fill="#121318" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="30" cy="15" r="3" fill="#121318" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

/* ---------- 01 · Formulario en un móvil ---------- */
function Formulario({ ejemplo = {} }) {
  const presupuestos = ejemplo.presupuestos || [];
  return (
    <div className="rm-movil">
      <div className="rm-movil-notch" />
      <div className="rm-movil-cab">Tu próximo coche</div>
      <div className="rm-fila">
        <div className="rm-campo">
          <span className="rm-campo-label">Marca</span>
          <span className="rm-campo-caja"><span className="rm-escribe rm-d1">{ejemplo.marca}</span></span>
        </div>
        <div className="rm-campo">
          <span className="rm-campo-label">Modelo</span>
          <span className="rm-campo-caja"><span className="rm-escribe rm-d2">{ejemplo.modelo}</span></span>
        </div>
      </div>
      <div className="rm-campo">
        <span className="rm-campo-label">Presupuesto</span>
        <span className="rm-opciones">
          {presupuestos.map((p, i) => (
            <span key={p} className={'rm-opcion' + (i === ejemplo.elegido ? ' rm-opcion-si' : '')}>{p}</span>
          ))}
        </span>
      </div>
      <span className="rm-enviar">Enviar</span>
    </div>
  );
}

/* ---------- 02 · Mapa de Europa con puntos ---------- */
// Silueta muy simplificada hecha con puntos (# = punto). Es abstracta a propósito.
const SILUETA = [
  '..........##........',
  '.........###...#....',
  '........####..##....',
  '....#...###..###....',
  '...##..#.##.#####...',
  '...##.##########....',
  '....#############...',
  '......###########...',
  '.....###########....',
  '..######.####.###...',
  '..#####...###..##...',
  '..#####....##...##..',
  '...###......#.......',
  '...........#........',
];
const PUNTOS = [];
SILUETA.forEach((fila, y) => [...fila].forEach((c, x) => { if (c === '#') PUNTOS.push([x, y]); }));
// Columna, fila → coordenadas del dibujo
const px = (x) => 10 + x * 10;
const py = (y) => 8 + y * 9.4;
const DESTACADOS = [[8, 5], [10, 6], [7, 6]]; // zonas tipo Holanda, Alemania, Bélgica
const ESPANA = [4, 10];

function Mapa({ ejemplo = {} }) {
  const coches = ejemplo.coches || [];
  return (
    <div className="rm-mapa">
      <svg viewBox="0 0 210 140" className="rm-mapa-svg" aria-hidden="true" focusable="false">
        {PUNTOS.map(([x, y]) => <circle key={x + '-' + y} cx={px(x)} cy={py(y)} r="1.7" className="rm-mapa-punto" />)}
        <circle cx={px(ESPANA[0])} cy={py(ESPANA[1])} r="3" className="rm-mapa-casa" />
        {DESTACADOS.map(([x, y], i) => (
          <g key={x + '-' + y} className={'rm-mapa-foco rm-f' + (i + 1)} transform={`translate(${px(x)} ${py(y)})`}>
            <circle r="9" className="rm-mapa-onda" />
            <circle r="3.2" className="rm-mapa-luz" />
          </g>
        ))}
      </svg>
      <div className="rm-fichas">
        {coches.map((c, i) => (
          <div key={c.nombre + i} className={'rm-ficha' + (c.elegido ? ' rm-ficha-si' : '')}>
            {c.elegido && <span className="rm-ficha-esta">Esta</span>}
            <Coche className="rm-ficha-coche" />
            <span className="rm-ficha-nombre">{c.nombre}</span>
            <span className="rm-ficha-origen">{c.origen}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 03 · Lista de revisión ---------- */
function Revision({ ejemplo = {} }) {
  const puntos = ejemplo.puntos || [];
  return (
    <div className="rm-hoja">
      <div className="rm-hoja-cab"><span>Informe de revisión</span><span className="rm-hoja-ok">OK</span></div>
      <ul className="rm-lista">
        {puntos.map((p, i) => (
          <li key={p} className="rm-lista-fila" style={{ '--i': i }}>
            <span className="rm-caja"><Tick /></span>
            <span className="rm-lista-txt">{p}</span>
            <span className="rm-lista-barra"><span /></span>
          </li>
        ))}
      </ul>
      <div className="rm-progreso"><span /></div>
    </div>
  );
}

/* ---------- 04 · Chat de negociación + precio de ejemplo ---------- */
function Negociacion({ ejemplo = {} }) {
  const mensajes = ejemplo.mensajes || [];
  const precio = ejemplo.precio;
  return (
    <div className="rm-chat">
      <div className="rm-chat-burbujas">
        {mensajes.map((m, i) => (
          <p key={i} className={'rm-burbuja ' + (m.de === 'vendedor' ? 'rm-burbuja-ellos' : 'rm-burbuja-nos')} style={{ '--i': i }}>{m.texto}</p>
        ))}
      </div>
      {precio && (
        <div className="rm-precio">
          <span className="rm-precio-ejemplo">Ejemplo</span>
          <span className="rm-precio-antes">{precio.inicial}</span>
          <span className="rm-precio-ahora">
            <svg {...svgBase} className="rm-precio-flecha"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
            {precio.final}
          </span>
        </div>
      )}
    </div>
  );
}

/* ---------- 05 · Camión de Europa a España ---------- */
function Transporte({ ejemplo = {} }) {
  return (
    <div className="rm-viaje">
      <div className="rm-sol" />
      <svg viewBox="0 0 300 60" preserveAspectRatio="none" className="rm-colinas" aria-hidden="true" focusable="false">
        <path d="M0 60V38c30-14 55-16 85-4s60 10 90-6 70-14 125 4v28z" />
      </svg>
      <div className="rm-pista">
        <span className="rm-pin rm-pin-a"><b>{ejemplo.desde}</b></span>
        <span className="rm-pin rm-pin-b"><b>{ejemplo.hasta}</b></span>
        <div className="rm-pista-linea" />
        <div className="rm-movil-camion">
          <svg viewBox="0 0 64 34" className="rm-camion" aria-hidden="true" focusable="false">
            <rect x="2" y="4" width="38" height="20" rx="2" className="rm-camion-caja" />
            <path d="M40 10h11l7 7v7H40z" className="rm-camion-cabina" />
            <path d="M44 12h6l4.5 5H44z" className="rm-camion-cristal" />
            <path d="M8 14h12" className="rm-camion-raya" />
            <circle cx="12" cy="26" r="4.5" className="rm-camion-rueda" />
            <circle cx="49" cy="26" r="4.5" className="rm-camion-rueda" />
          </svg>
        </div>
      </div>
      <span className="rm-seguro">
        <svg {...svgBase}><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg>
        Asegurado
      </span>
    </div>
  );
}

/* ---------- 06 · Documentos y sello ---------- */
function Tramites({ ejemplo = {} }) {
  const puntos = ejemplo.puntos || [];
  return (
    <div className="rm-tramites">
      <div className="rm-papel">
        <span className="rm-papel-linea" style={{ width: '70%' }} />
        <span className="rm-papel-linea" style={{ width: '90%' }} />
        <span className="rm-papel-linea" style={{ width: '55%' }} />
        <span className="rm-papel-linea" style={{ width: '80%' }} />
        <span className="rm-matricula"><i>E</i>1234 ABC</span>
        <span className="rm-sello">OK</span>
      </div>
      <ul className="rm-lista rm-lista-corta">
        {puntos.map((p, i) => (
          <li key={p} className="rm-lista-fila" style={{ '--i': i }}>
            <span className="rm-caja"><Tick /></span>
            <span className="rm-lista-txt">{p}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- 07 · Servicios del taller ---------- */
const SERVICIOS_TALLER = [
  { t: 'Mecánica', d: <><circle cx="12" cy="12" r="3.2" /><circle cx="12" cy="12" r="7" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></> },
  { t: 'Mantenimiento', d: <><path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z" /><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5" /></> },
  { t: 'Diagnosis', d: <><path d="M4 17a8 8 0 1 1 16 0" /><path d="M12 17l4-5" /><path d="M4 20h16" /></> },
  { t: 'Postventa', d: <><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z" /><path d="M9 12l2 2 4-4" /></> },
];

function Taller() {
  return (
    <div className="rm-taller">
      {SERVICIOS_TALLER.map((s, i) => (
        <div key={s.t} className="rm-servicio" style={{ '--i': i }}>
          <svg {...svgBase} className="rm-servicio-icono">{s.d}</svg>
          <span>{s.t}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- 08 · Llaves + ¡Listo! ---------- */
const CONFETI = Array.from({ length: 16 }, (_, i) => ({
  x: (i * 61) % 96,
  y: 6 + ((i * 29) % 80),
  d: ((i * 37) % 23) / 10,
  r: (i * 47) % 360,
  c: i % 3,
}));

function Entrega() {
  return (
    <div className="rm-entrega">
      <div className="rm-confeti">
        {CONFETI.map((p, i) => (
          <i key={i} className={'rm-c' + p.c} style={{ '--x': p.x + '%', '--y': p.y + '%', '--d': p.d + 's', '--r': p.r + 'deg' }} />
        ))}
      </div>
      <svg viewBox="0 0 90 120" className="rm-llave" aria-hidden="true" focusable="false">
        <circle cx="45" cy="14" r="10" className="rm-llave-aro" />
        <rect x="25" y="26" width="40" height="56" rx="14" className="rm-llave-mando" />
        <circle cx="45" cy="44" r="6" className="rm-llave-boton" />
        <circle cx="45" cy="63" r="4" className="rm-llave-boton2" />
        <path d="M41 82h8v28l-4 5-4-5v-4h4v-4h-4z" className="rm-llave-hoja" />
      </svg>
      <span className="rm-listo">¡Listo!</span>
    </div>
  );
}

const MAQUETAS = {
  formulario: Formulario,
  mapa: Mapa,
  revision: Revision,
  negociacion: Negociacion,
  transporte: Transporte,
  tramites: Tramites,
  taller: Taller,
  entrega: Entrega,
};

export default function Maqueta({ tipo, ejemplo }) {
  const Componente = MAQUETAS[tipo];
  if (!Componente) return null;
  // Ojo: el modificador NO puede ser "rm-<tipo>": .rm-taller, .rm-mapa... ya son
  // las clases del dibujo interior y cambiarían el tamaño/maquetación del marco.
  return (
    <div className={'ruta-maqueta ruta-maqueta-' + tipo} aria-hidden="true">
      <Componente ejemplo={ejemplo || {}} />
    </div>
  );
}
