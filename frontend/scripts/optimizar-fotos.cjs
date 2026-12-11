// ============================================================
// optimizar-fotos.cjs — Versiones web de las fotos grandes
//
// Lee los originales de assets-originales/ (no se publican) y crea en
// frontend/public/img/ varias anchuras en AVIF, WebP y JPG:
//   nombre-640.avif, nombre-640.webp, nombre-640.jpg, nombre-1280.avif...
// Nunca amplía una foto: solo genera anchuras menores o iguales al original.
//
// Uso (desde la raíz del proyecto; sharp no es dependencia de la web):
//   npm i --no-save sharp
//   node frontend/scripts/optimizar-fotos.cjs
//
// Si añades una foto aquí, añádela también en src/data/fotos.js
// con las mismas anchuras.
// ============================================================
const path = require('path');
const sharp = require('sharp');

const RAIZ = path.resolve(__dirname, '..', '..');
const ORIGINALES = path.join(RAIZ, 'assets-originales');
const DESTINO = path.join(RAIZ, 'frontend', 'public', 'img');

const ANCHOS = [640, 960, 1280, 1920, 2560];
const CALIDAD = 80;

const FOTOS = [
  { original: 'hero-bg.png', nombre: 'hero' },
  { original: 'abolladura.jpg', nombre: 'abolladura' },
  { original: 'aexportar.jpg', nombre: 'aexportar' },
  { original: 'coches.jpg', nombre: 'coches' },
];

(async () => {
  for (const foto of FOTOS) {
    const entrada = path.join(ORIGINALES, foto.original);
    const { width } = await sharp(entrada).metadata();
    // Anchuras de la lista que caben; si el original no llega a la siguiente, se añade su anchura real
    const anchos = ANCHOS.filter((a) => a <= width);
    if (anchos[anchos.length - 1] !== width && width < ANCHOS[ANCHOS.length - 1]) anchos.push(width);

    for (const ancho of anchos) {
      const base = sharp(entrada).resize({ width: ancho, withoutEnlargement: true });
      const salida = (ext) => path.join(DESTINO, `${foto.nombre}-${ancho}.${ext}`);
      await base.clone().avif({ quality: CALIDAD - 20, effort: 6 }).toFile(salida('avif'));
      await base.clone().webp({ quality: CALIDAD, effort: 6 }).toFile(salida('webp'));
      await base.clone().jpeg({ quality: CALIDAD, mozjpeg: true, progressive: true }).toFile(salida('jpg'));
    }
    console.log(`${foto.nombre}: original ${width}px → ${anchos.join(', ')}`);
  }
})();
