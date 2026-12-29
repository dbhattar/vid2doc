# Framewrite marketing site

The public site at [framewrite.cc](https://framewrite.cc) — homepage, blog, and developer docs.
Built with [Astro](https://astro.build) + [Starlight](https://starlight.astro.build) for `/docs`.
Deployed independently from `frontend/`/`backend/` (a static build via Netlify, no server) — see
the root `README.md` for how the pieces of the repo fit together.

## Structure

```
src/
├── assets/screens/   -- homepage screenshots (webp), optimised by astro:assets; see "Screenshots"
├── components/       -- Header, Footer, Hero, Outputs, ProductRows, ScanSteps, ScanSafety, Screenshot, pricing, FAQ, CTA
├── data/             -- scan-home.ts: the words of the homepage; lanscan.ts: the words of /lanscan
│   └── SpotTheSlide/  -- the homepage reflex game (vanilla TS, no framework)
├── content/
│   ├── blog/          -- *.mdx posts (see schema in content.config.ts)
│   └── docs/docs/     -- Starlight API reference pages (the extra `docs/` nesting
│                          is what makes the collection route under /docs -- see below)
├── layouts/           -- BaseLayout (head/meta/analytics), MarketingLayout, BlogPostLayout
├── pages/
│   ├── index.astro    -- homepage (security scans)
│   ├── workspace.astro -- workspace, video and agents (the former homepage)
│   ├── lanscan.astro  -- the open-source LAN scanner
│   └── blog/          -- listing, post template, rss.xml
├── scripts/reveal.ts   -- shared scroll-reveal IntersectionObserver
└── styles/
    ├── tokens.css      -- design tokens (color/type/space) -- change values here, not in components
    ├── base.css        -- resets, self-hosted font-face imports, type scale
    ├── motion.css       -- [data-reveal] scroll-in animation primitive
    └── starlight-overrides.css -- remaps Starlight's theme vars onto tokens.css
```

## Brand images

`public/images/framewrite_icon.png` (favicon), `framewrite_logo.png` (mark, name and tagline) and `framewrite_hero.png` (the share card used for `og:image` and `twitter:image`) are drawn by `node scripts/brand-images.mjs` from the colours and fonts in `tokens.css`, the words in `src/data/scan-home.ts` and the `scan-hero` screenshot. To change one, edit the script and run it again; do not edit the PNGs by hand. `--only icon,logo,hero` draws just some. Needs `playwright-core`, `sharp` and a Chromium build (`CHROMIUM_PATH`). Social sites cache a share image by its address, so a changed card can take a while to show up in link previews.

## Design tokens

All color/type/spacing values live in `src/styles/tokens.css` as CSS custom properties (`--paper`,
`--ink`, `--accent`, `--font-display`, `--step-*` type scale, `--space-*`, etc.). Components
reference these via `var(--accent)` etc. in scoped `<style>` blocks — never hardcode a value in a
component.
Dark mode is handled via `prefers-color-scheme` plus a `data-theme` attribute override for a
manual toggle, if one is ever added.

Fonts (Fraunces for display, IBM Plex Mono for labels/code) are self-hosted via `@fontsource/*`
packages, imported in `base.css` — no external font CDN requests.

## Content

- **Blog**: add a new `.mdx` file to `src/content/blog/`. Required frontmatter: `title`,
  `description` (≤160 chars), `publishDate`. Set `draft: true` while writing — draft posts are
  excluded from the listing, individual post routes, and the RSS feed until flipped to `false`.
- **Docs**: add a new `.mdx` file to `src/content/docs/docs/` and list it in the `sidebar` array in
  `astro.config.mjs` (Starlight's sidebar is hand-ordered, not auto-generated from the file list).

## Commands

| Command           | Action                                      |
| ------------------ | -------------------------------------------- |
| `npm install`      | Install dependencies                         |
| `npm run dev`      | Start the dev server at `localhost:4321`     |
| `npm run build`    | Build the production site to `./dist/`       |
| `npm run preview`  | Preview the production build locally          |

Note: Pagefind (the `/docs` search) only builds during `npm run build` — `npm run dev` won't have
a working search box.

## Deploy

Netlify builds this directory specifically via the root `netlify.toml`'s `base = "marketing"` /
`publish = "dist"` — nothing here needs its own Netlify config. `frontend/`'s Docker deploy is
entirely separate and unaffected by anything in this directory.

## Pages

- **`/` (the homepage) is the security-scan service.** Hero (one line, one button to the waitlist, the scan overview) → four one-liners (`Outputs.astro`) → five feature rows with screenshots (`ProductRows.astro`: domains, customize, progress, results, evidence) → how it works (`ScanSteps.astro`) → careful by design and its limits (`ScanSafety.astro`) → FAQ → final CTA → newsletter. All of its words are in `src/data/scan-home.ts` (the hero's `aside` line links to `/lanscan`, the local network scanner); what it says must match what the scan app does today (dsh-cloud's `docs/design-scan-ui.md` lists what is built and what is not). There is no price on it because there is none yet. Not built, so not promised as available: signing in to the scanned site, an email when a scan finishes.
- **`/workspace` is the former homepage**: the private agent workspace, video to documents, agents, meetings, pricing and the FAQ for those. Its copy is still in the components' defaults and in `src/pages/workspace.astro`. The header shows a different menu there (the video app's Log in and Get started, Pricing, Showcase, API), and the footer links to `/workspace`, `/showcase` and `/docs`.
- **`/lanscan` is the open-source network scanner** ([github.com/dbhattar/lanscan](https://github.com/dbhattar/lanscan), MIT). It reuses the homepage components with its own words in `src/data/lanscan.ts` (`REPO` is the one place the repository address is set). The header shows its own menu there, ending in a GitHub button, and the footer links to it. What it says must match the lanscan README and its `docs/ui.md`, which list what is verified; today a full live scan through its web interface, Firefox, Safari and phone screens are not, and the page says so. There is no hosted version, so it has no waitlist button.
- The shared components (`Hero`, `Outputs`, `ProductRows`, `ScanSteps`, `ScanSafety`, `FAQ`, `FinalCta`) take their content as props; the defaults are the workspace page's (`ScanSteps` and `ScanSafety` default to the security-scan homepage's heading, and `ScanSafety`'s `more` link can be replaced or set to `null`).

## Screenshots

The product screenshots in `src/assets/screens/` come from the real app running against a mocked
API with invented demo data (no backend, no account, no real recording):

```
cd frontend && npm run dev            # http://localhost:3000
cd marketing && npm run screenshots   # all four; or: -- --only agents,meetings  --theme dark
```

`scripts/screenshots/capture.mjs` holds the mock routes and the page list, `fixtures.mjs` the demo
data (never put real names, recordings or documents in it). `<name>-dark.webp` is shown in dark mode
when it exists (`Screenshot.astro`); otherwise the light image is used in both themes. Regenerate
them whenever the app's look changes. The `scan-*.webp` files (the homepage) are not produced here either: they come from the sibling dsh-cloud repo, `node tests/ui/scan-tour.mjs OUTDIR` (an in-process gateway with invented demo data, 1280 px, light and dark), converted by `node scripts/scan-shots.mjs OUTDIR`. Regenerate them when the scan app's look changes. The `lanscan-*.webp` files (the `/lanscan` page) come from the lanscan repo: `PLAYWRIGHT_NODE_MODULES=... node scripts/ui-shots.mjs OUTDIR` (a fake scanner with invented demo data, light and dark), converted by `node scripts/lanscan-shots.mjs OUTDIR`. Regenerate them when its web interface changes. `workspace.webp` is not produced here: it is a crop of the
sandbox dashboard from the sibling dsh-cloud repo (`tests/ui/tour.mjs`, page `grid`, 1280 px,
sandbox names changed to neutral ones), 1x resolution. Needs `playwright-core` (devDependency) and
a Chromium build (`CHROMIUM_PATH`, or the Playwright cache).
