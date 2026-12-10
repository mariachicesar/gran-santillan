// Builds the product WebPs in public/products/<slug>/ from the client's original photos.
// The originals are never modified.
//
//   node scripts/optimize-product-images.mjs [path/to/assets]   (default: ../assets)
//
// `crop` keeps only the bottle: several ads print "TEQUILA 100% DE AGAVE" beside it, and no
// product may be presented as tequila until CRT certification is confirmed (spec §9).
// `soften` blurs leftover slivers of the ad's lettering at the edge of a crop.
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = path.resolve(process.argv[2] ?? '../assets');
const OUT = path.resolve('public/products');
const MAX = 1600;

/** @type {{ src: string; slug: string; name: string; crop?: [number, number, number, number]; soften?: [number, number, number, number] }[]} */
const JOBS = [
  { src: 'af32e55a', slug: 'reposado-750', name: 'reposado', crop: [458, 260, 550, 1110], soften: [0, 0, 44, 300] },
  { src: 'c3e61c85', slug: 'anejo-750', name: 'anejo', crop: [452, 280, 556, 1090], soften: [0, 0, 50, 270] },
  { src: 'd751827b', slug: 'anejo-cristalino-oro-750', name: 'anejo-cristalino-oro', crop: [445, 180, 563, 1180], soften: [0, 40, 62, 320] },
  { src: 'f7ed367f', slug: 'rosado-750', name: 'rosado', crop: [450, 180, 558, 1190], soften: [0, 40, 56, 380] },
  { src: '033c9eb8', slug: 'licor-de-membrillo', name: 'membrillo' },
  { src: '09d9d797', slug: 'licor-de-coco', name: 'coco-1' },
  { src: '8ce6e94a', slug: 'licor-de-coco', name: 'coco-2' },
  { src: '0417de4a', slug: 'licor-de-coco', name: 'coco-3' },
  { src: '9019227b', slug: 'licor-de-mango', name: 'mango-1' },
  { src: '826f0d69', slug: 'licor-de-mango', name: 'mango-2' },
  { src: 'b77a37e2', slug: 'licor-de-cafe', name: 'cafe' },
  { src: 'ec4f78a8', slug: 'licor-de-almendra', name: 'almendra' },
  { src: '09a46d02', slug: 'crema-de-mazapan', name: 'mazapan-1' },
  { src: 'dd125be1', slug: 'crema-de-mazapan', name: 'mazapan-2' },
  { src: '6c8c071d', slug: 'crema-de-chocolate', name: 'chocolate' },
  { src: 'ef42bc79', slug: 'crema-de-pistache', name: 'pistache' },
  { src: '54028742', slug: 'miel-de-agave', name: 'miel' },
  { src: '313f700e', slug: 'kit-coleccion-miniatura', name: 'kit', crop: [0, 540, 1086, 908] },
  // Stand-in for products with no photo yet (TODO(owner)): the bottle line-up from the client's original
  // brand banner (kept outside the site, in the workspace), cropped below its "Del Mejor Tequila" headline.
  { src: '../banner.jpeg', slug: '_placeholder', name: 'familia', crop: [0, 270, 960, 370] },
];

/** Bottle-only buffers by job name, for the hero below. */
const cropped = {};

const files = await readdir(SRC);
for (const job of JOBS) {
  const file = job.src.includes('/') ? path.resolve(job.src) : files.find((f) => f.startsWith(job.src));
  if (!file) throw new Error(`Missing original ${job.src}* in ${SRC}`);
  let buf = await sharp(path.isAbsolute(file) ? file : path.join(SRC, file)).rotate().toBuffer();
  if (job.crop) {
    const [left, top, width, height] = job.crop;
    buf = await sharp(buf).extract({ left, top, width, height }).toBuffer();
  }
  if (job.soften) {
    const [left, top, width, height] = job.soften;
    const patch = await sharp(buf).extract({ left, top, width, height }).blur(40).toBuffer();
    buf = await sharp(buf).composite([{ input: patch, left, top }]).toBuffer();
  }
  cropped[job.name] = buf;
  await mkdir(path.join(OUT, job.slug), { recursive: true });
  const dest = path.join(OUT, job.slug, `${job.name}.webp`);
  const info = await sharp(buf)
    .resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(dest);
  console.log(`${path.relative(process.cwd(), dest)}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`);
}

// Home hero and social-share image: Reposado, Rosado and Añejo side by side, 3:2. These three because
// their own labels say "Destilado de Agave"; the Añejo Cristalino label prints "TEQUILA". JPEG, since
// WhatsApp and Facebook link previews don't reliably show WebP.
{
  const H = 1200;
  const W = 1800;
  const panels = await Promise.all(
    ['reposado', 'rosado', 'anejo'].map(async (name) => {
      const input = await sharp(cropped[name]).resize({ height: H }).toBuffer();
      return { input, width: (await sharp(input).metadata()).width };
    }),
  );
  let left = Math.round((W - panels.reduce((s, p) => s + p.width, 0)) / 2);
  const layers = [];
  for (const [i, p] of panels.entries()) {
    layers.push({ input: p.input, left, top: 0 });
    // A thin gold rule hides the seam between two photos.
    if (i > 0) layers.push({ input: { create: { width: 3, height: H, channels: 4, background: { r: 201, g: 162, b: 74, alpha: 0.55 } } }, left: left - 1, top: 0 });
    left += p.width;
  }
  const dest = path.resolve('public/brand/hero.jpg');
  const info = await sharp({ create: { width: W, height: H, channels: 3, background: '#0d0a07' } })
    .composite(layers)
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(dest);
  console.log(`${path.relative(process.cwd(), dest)}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`);
}

// Home "follow us on Facebook" card (8:3): the five miniatures from the gift-set photo.
{
  const dest = path.resolve('public/brand/social.jpg');
  const info = await sharp(cropped.kit)
    .extract({ left: 0, top: 245, width: 1086, height: 407 })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(dest);
  console.log(`${path.relative(process.cwd(), dest)}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`);
}
