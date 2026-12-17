// Regenerates the homepage screenshots from the REAL app with a mocked API and invented demo data
// (scripts/screenshots/fixtures.mjs). No backend, no account, no real recording is involved.
//
//   1. in ../frontend:  npm run dev          (Next dev server on http://localhost:3000)
//   2. in marketing:    npm run screenshots  (writes src/assets/screens/*.webp)
//
// Needs playwright-core (a devDependency) and a Chromium build: CHROMIUM_PATH, or the Playwright cache
// (~/Library/Caches/ms-playwright or ~/.cache/ms-playwright). Options: --only name,name  --theme light|dark
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import * as F from './fixtures.mjs';

const APP = process.env.APP_URL ?? 'http://localhost:3000';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'assets', 'screens');
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : dflt; };
const only = opt('only', '').split(',').filter(Boolean);
const scheme = opt('theme', 'light');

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
try { await fetch(APP, { signal: AbortSignal.timeout(4000) }); } catch { console.error(`The app is not running at ${APP}: start it with "npm run dev" in ../frontend.`); process.exit(1); }

const br = await chromium.launch({ executablePath: chromiumPath() });
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: scheme, deviceScaleFactor: 2 });
await ctx.addInitScript((u) => { localStorage.setItem('framewrite_token', 'demo'); localStorage.setItem('framewrite_user', JSON.stringify(u)); }, F.user);
const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
await ctx.route('http://localhost:8000/**', (route) => {
  const u = new URL(route.request().url()); const p = u.pathname;
  if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
  if (p === '/api/auth/me') return json(route, F.user);
  if (p === '/api/billing/wallet') return json(route, { balance_cents: 1840, payments_enabled: true, spent_cents: 960 });
  if (p === '/api/jobs') { const st = u.searchParams.get('status'); const jt = u.searchParams.get('job_type'); let list = F.jobs.filter((j) => (!st || j.status === st) && (!jt || j.job_type === jt)); return json(route, { jobs: list.slice(0, +(u.searchParams.get('limit') || 50)), total: list.length }); }
  if (p === '/api/get_status') return json(route, F.jobs.find((j) => j.job_id === u.searchParams.get('job_id')) ?? F.jobs[0]);
  let m;
  if ((m = p.match(/^\/api\/jobs\/(\w+)$/))) return json(route, F.jobs.find((j) => j.job_id === m[1]) ?? F.jobs[0]);
  if (p.match(/\/document\.md$/)) return route.fulfill({ status: 200, contentType: 'text/markdown', headers: { 'access-control-allow-origin': '*' }, body: F.markdown });
  if (p.match(/\/images\/chart\.svg$/)) return route.fulfill({ status: 200, contentType: 'image/svg+xml', headers: { 'access-control-allow-origin': '*' }, body: F.chartSvg });
  if (p.match(/\/images$/)) return json(route, { images: [] });
  if (p === '/api/agents') return json(route, { agents: F.agents });
  if (p === '/api/agents/catalog') return json(route, { tools: [{ id: 'search_documents', name: 'Search my documents', description: 'Look things up in the knowledge base' }, { id: 'web_search', name: 'Search the web', description: 'Find current sources' }, { id: 'send_email', name: 'Email me the result', description: 'Send a message to your inbox' }], skills: [{ id: 'meeting_summarizer', name: 'Meeting summarizer', description: 'Decisions, action items, owners' }, { id: 'study_guide', name: 'Study guide', description: 'Key concepts and a quiz' }] });
  if ((m = p.match(/^\/api\/agents\/(\w+)$/))) return json(route, { ...F.agents.find((a) => a.id === m[1]), documents: [{ id: 'd1', job_id: 'j1', title: 'Q3 product strategy review', created_at: F.jobs[0].created_at }, { id: 'd2', job_id: 'j5', title: 'Engineering all-hands, November', created_at: F.jobs[4].created_at }, { id: 'd3', job_id: 'j3', title: 'Customer interview: onboarding friction', created_at: F.jobs[2].created_at }] });
  if (p.match(/^\/api\/agents\/\w+\/conversations$/)) return json(route, { id: 'c1', created_at: F.jobs[0].created_at });
  if (p.match(/^\/api\/agents\/\w+\/conversations\/\w+\/messages$/) && route.request().method() === 'GET') return json(route, { messages: [] });
  if (p.match(/^\/api\/agents\/\w+\/conversations\/\w+\/messages$/)) return json(route, { id: 'm2', role: 'assistant', created_at: F.jobs[0].created_at, tools_used: ['search_documents'], sources: [], content: F.answer });
  if (p === '/api/features/meetings/request') return json(route, { has_access: true, request_status: 'approved' });
  if (p === '/api/meetings') return json(route, { meetings: F.meetings });
  if (p.match(/\/media-url$/)) return json(route, {}, 404);
  if (p.match(/\/chat\/messages$/)) return json(route, { messages: [] });
  if (p === '/api/drive/status') return json(route, { connected: true, google_email: 'alex@example.com' });
  if (p === '/api/me/preferences') return json(route, {});
  console.log('unmocked', route.request().method(), p + u.search);
  return json(route, {}, 404);
});

// name -> { path, prepare(page), target(page) -> locator or null for the viewport }
const SHOTS = {
  document: {
    path: '/dashboard/jobs/j1',
    // The card around the Document/Transcript/Images tabs, cut to its first screenful.
    target: (page) => page.getByText('More documents', { exact: true }).locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]'),
    maxHeight: 760,
    height: 1000,
    ready: (page) => page.getByText('Revenue finished 12% above plan').waitFor({ timeout: 15000 }),
  },
  agents: {
    path: '/agents/a1',
    width: 1100,
    height: 760,
    cropLeft: 236,
    cropTop: 64, // the page without the app's sidebar, so the text stays readable at column width
    prepare: async (page) => { await page.getByRole('button', { name: /new conversation/i }).click(); await page.getByPlaceholder('Message your agent...').fill('What did we decide about mobile, and who owns the follow-ups?'); await page.keyboard.press('Enter'); await page.waitForTimeout(1500); },
  },
  meetings: { path: '/meetings', width: 1100, height: 520, cropLeft: 236, cropTop: 64, prepare: async (page) => { await page.getByRole('button', { name: 'List' }).click(); await page.waitForTimeout(500); } },
};
await mkdirp(OUT);
for (const [name, shot] of Object.entries(SHOTS)) {
  if (only.length && !only.includes(name)) continue;
  const page = await ctx.newPage();
  await page.setViewportSize({ width: shot.width ?? 1280, height: shot.height ?? 800 });
  page.on('pageerror', (e) => console.log(name, 'script error', String(e.stack).slice(0, 400)));
  await page.goto(APP + shot.path, { waitUntil: 'networkidle' }).catch(() => {});
  await shot.prepare?.(page);
  await shot.ready?.(page);
  await page.addStyleTag({ content: 'nextjs-portal, [data-nextjs-toast], [data-next-badge-root] { display: none !important; }' });
  await page.waitForTimeout(1200);
  const target = shot.target?.(page);
  let png;
  if (target) { await target.evaluate((e) => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(300); const box = await target.boundingBox(); png = await page.screenshot({ clip: { x: box.x, y: box.y, width: box.width, height: Math.min(box.height, shot.maxHeight ?? box.height) } }); } else png = await page.screenshot(shot.cropLeft ? { clip: { x: shot.cropLeft, y: shot.cropTop ?? 0, width: (shot.width ?? 1280) - shot.cropLeft, height: (shot.height ?? 800) - (shot.cropTop ?? 0) } } : undefined);
  const file = join(OUT, `${name}${scheme === 'dark' ? '-dark' : ''}.webp`);
  await sharp(png).webp({ quality: 86 }).toFile(file);
  console.log(file);
  await page.close();
}
await br.close();
async function mkdirp(p) { const { mkdir } = await import('node:fs/promises'); await mkdir(p, { recursive: true }); }
