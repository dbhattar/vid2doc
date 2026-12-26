// Converts the lanscan web-interface screenshots into the webp files the /lanscan page uses:
//   node scripts/lanscan-shots.mjs DIR_WITH_PNGS
// DIR holds NAME-light.png and NAME-dark.png from the lanscan repo's `node scripts/ui-shots.mjs DIR` (an in-process fake scanner with invented demo data, 1280 px).
// form-light.png -> src/assets/screens/lanscan-form.webp, form-dark.png -> lanscan-form-dark.webp (Screenshot.astro shows the dark one in dark mode). Needs `sharp`.
import { readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import sharp from 'sharp';

const dir = process.argv[2];
if (!dir) { console.error('usage: node scripts/lanscan-shots.mjs DIR_WITH_PNGS'); process.exit(2); }
const dest = resolve(import.meta.dirname, '../src/assets/screens');
let n = 0;
for (const f of readdirSync(dir)) {
  const m = /^([a-z]+)-(light|dark)\.png$/.exec(f);
  if (!m) continue;
  const out = join(dest, `lanscan-${m[1]}${m[2] === 'dark' ? '-dark' : ''}.webp`);
  await sharp(join(dir, f)).webp({ quality: 84 }).toFile(out);
  console.log(`${basename(f)} -> ${out}`);
  n += 1;
}
if (n === 0) { console.error('no NAME-light.png or NAME-dark.png files found'); process.exit(1); }
