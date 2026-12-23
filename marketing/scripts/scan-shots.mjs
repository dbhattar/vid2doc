// Converts the scan screenshots taken by dsh-cloud's tests/ui/scan-tour.mjs (PNG, NAME-light.png and NAME-dark.png) into the webp files the homepage uses:
//   node scripts/scan-shots.mjs DIR_WITH_PNGS
// scan-overview-light.png -> src/assets/screens/scan-overview.webp, scan-overview-dark.png -> scan-overview-dark.webp (Screenshot.astro shows the dark one in dark mode).
// The demo data in those screenshots is invented (example.com hosts); see the tour's header. Needs `sharp` (an Astro dependency).
import { readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import sharp from 'sharp';

const dir = process.argv[2];
if (!dir) { console.error('usage: node scripts/scan-shots.mjs DIR_WITH_PNGS'); process.exit(2); }
const dest = resolve(import.meta.dirname, '../src/assets/screens');
let n = 0;
for (const f of readdirSync(dir)) {
  const m = /^(scan-[a-z]+)-(light|dark)\.png$/.exec(f);
  if (!m) continue;
  const out = join(dest, `${m[1]}${m[2] === 'dark' ? '-dark' : ''}.webp`);
  await sharp(join(dir, f)).webp({ quality: 84 }).toFile(out);
  console.log(`${basename(f)} -> ${out}`);
  n += 1;
}
if (n === 0) { console.error('no scan-NAME-light.png or scan-NAME-dark.png files found'); process.exit(1); }
