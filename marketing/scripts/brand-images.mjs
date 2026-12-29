// Draws the brand images in public/images from the site's own tokens, fonts and a real product screenshot:
//   node scripts/brand-images.mjs            (writes framewrite_icon.png, framewrite_logo.png and framewrite_hero.png)
//   node scripts/brand-images.mjs --only icon,logo,hero
// framewrite_icon.png is the favicon: the original drawing (frame corners, play triangle, arrow, document with a table) in the site's colours;
// the logo and the share card use it as their mark, so draw it first. framewrite_logo.png is the lockup (mark, name, tagline; transparent, for light backgrounds) and
// framewrite_hero.png the social share card (og:image and twitter:image in BaseLayout.astro, 1200x630 drawn at 2x).
// The words come from src/data/scan-home.ts: change them there first, then run this again. The colours and fonts are the ones in src/styles/tokens.css.
// Needs `playwright-core`, `sharp` and a Chromium build (set CHROMIUM_PATH, or install one with Playwright; same lookup as scripts/screenshots/capture.mjs).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'public', 'images');
const only = (process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : 'icon,logo,hero').split(',');

const C = { ink: '#14131a', soft: '#5b5a66', accent: '#5b4fe9', accentDark: '#4338ca', coral: '#ff6b4a', shade: '#f1f0f7', line: '#e4e3ed' };
const HEADLINE = ['Find the holes', 'before attackers do.'];
const SUB = 'Verify your domain, run an AI-driven security scan, and get a report of what it found, with the evidence.';
const TAGLINE = 'Security scans for the sites you own.';

function chromiumPath() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  for (const dir of [join(homedir(), 'Library', 'Caches', 'ms-playwright'), join(homedir(), '.cache', 'ms-playwright')]) {
    if (!existsSync(dir)) continue;
    for (const d of readdirSync(dir).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
      for (const p of [join(dir, d, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'), join(dir, d, 'chrome-linux', 'chrome')]) if (existsSync(p)) return p;
    }
  }
  throw new Error('No Chromium build found: set CHROMIUM_PATH');
}

const font = (pkg, file, family, weight) =>
  `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(join(root, 'node_modules/@fontsource', pkg, 'files', file)).toString('base64')}) format('woff2')}`;
const FONTS = [
  font('bricolage-grotesque', 'bricolage-grotesque-latin-800-normal.woff2', 'Bricolage Grotesque', 800),
  font('inter', 'inter-latin-400-normal.woff2', 'Inter', 400),
  font('inter', 'inter-latin-500-normal.woff2', 'Inter', 500),
].join('\n');

// The icon, 800 x 800: the original drawing recoloured (indigo ground, white frame and page, coral play and table, pale indigo arrow).
const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6f63f0"/><stop offset="1" stop-color="${C.accentDark}"/></linearGradient></defs>
  <rect width="800" height="800" rx="180" fill="url(#g)"/>
  <g fill="none" stroke="#fff" stroke-width="32" stroke-linecap="round" stroke-linejoin="miter">
    <path d="M152 280V176H256"/><path d="M152 520V624H256"/>
  </g>
  <path d="M304 352L392 400L304 448Z" fill="${C.coral}"/>
  <path d="M416 400H494M458 360L496 400L458 440" fill="none" stroke="#cbc6fb" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M528 224H640L672 256V576H528Z" fill="#fff"/>
  <path d="M640 224L672 256H640Z" fill="#cbc6fb"/>
  <g stroke="${C.accent}" stroke-width="20" stroke-linecap="round"><path d="M562 330H638M562 370H638M562 410H606"/></g>
  <g fill="none" stroke="${C.coral}" stroke-width="9"><rect x="552" y="448" width="96" height="72"/><path d="M600 448V520M552 484H648"/></g>
</svg>`;
// Read when used, not at start: the icon is drawn first in the same run.
const mark = (px) =>
  `<img src="data:image/png;base64,${readFileSync(join(out, 'framewrite_icon.png')).toString('base64')}" width="${px}" height="${px}" style="display:block">`;
const BASE = `${FONTS}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Inter',sans-serif;color:${C.ink};-webkit-font-smoothing:antialiased}`;

const pages = {
  icon: { w: 800, h: 800, scale: 1, transparent: true, html: `<style>*{margin:0}body{width:800px;height:800px}</style>${ICON_SVG}` },
  logo: {
    w: 1520, h: 440, scale: 1, transparent: true,
    html: () => `<style>${BASE}
      body{width:1520px;height:440px;display:flex;align-items:center;gap:56px;padding-left:40px}
      .name{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:150px;letter-spacing:-.02em;line-height:1}
      .name b{color:${C.accent};font-weight:800}
      .tag{margin-top:18px;font-size:44px;color:${C.soft};font-weight:400}</style>
      ${mark(360)}<div><div class="name">FRAME<b>WRITE</b></div><div class="tag">${TAGLINE}</div></div>`,
  },
  hero: {
    w: 1200, h: 630, scale: 2, transparent: false,
    html: () => `<style>${BASE}
      body{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(900px 500px at 100% 0%,#e6e2ff 0%,transparent 60%),radial-gradient(700px 420px at 0% 100%,#ffe3da 0%,transparent 60%),#fff}
      .brand{position:absolute;left:72px;top:60px;display:flex;align-items:center;gap:16px;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:26px;letter-spacing:.02em}
      .brand b{color:${C.accent};font-weight:800}
      h1{position:absolute;left:72px;top:160px;white-space:nowrap;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:54px;line-height:1.04;letter-spacing:-.03em}
      h1 em{font-style:normal;color:${C.accent}}
      p{position:absolute;left:72px;top:300px;width:470px;font-size:22px;line-height:1.45;color:${C.soft}}
      .foot{position:absolute;left:72px;bottom:56px;display:flex;align-items:center;gap:14px;font-weight:500;font-size:21px}
      .pill{padding:9px 18px;border-radius:99px;background:${C.accent};color:#fff}
      .shot{position:absolute;left:650px;top:150px;width:510px;border-radius:18px;background:#fff;box-shadow:0 30px 70px -20px rgba(67,56,202,.35),0 0 0 1px ${C.line};overflow:hidden}
      .shot img{display:block;width:510px}</style>
      <div class="brand">${mark(46)}<span>FRAME<b>WRITE</b></span></div>
      <h1>${HEADLINE[0]}<br><em>${HEADLINE[1]}</em></h1>
      <p>${SUB}</p>
      <div class="foot"><span class="pill">framewrite.cc</span></div>
      <div class="shot"><img src="data:image/webp;base64,${readFileSync(join(root, 'src/assets/screens/scan-hero.webp')).toString('base64')}"></div>`,
  },
};

const br = await chromium.launch({ executablePath: chromiumPath() });
for (const name of only) {
  const p = pages[name];
  if (!p) { console.error(`unknown image "${name}"`); process.exit(2); }
  const page = await br.newPage({ viewport: { width: p.w, height: p.h }, deviceScaleFactor: p.scale });
  await page.setContent(typeof p.html === 'function' ? p.html() : p.html);
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ omitBackground: p.transparent });
  await sharp(png).png({ compressionLevel: 9 }).toFile(join(out, `framewrite_${name}.png`));
  console.log(`framewrite_${name}.png`);
  await page.close();
}
await br.close();
