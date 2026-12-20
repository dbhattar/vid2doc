# Framewrite marketing site

The public site at [framewrite.cc](https://framewrite.cc) — homepage, blog, and developer docs.
Built with [Astro](https://astro.build) + [Starlight](https://starlight.astro.build) for `/docs`.
Deployed independently from `frontend/`/`backend/` (a static build via Netlify, no server) — see
the root `README.md` for how the pieces of the repo fit together.

## Structure

```
src/
├── assets/screens/   -- homepage screenshots (webp), optimised by astro:assets; see "Screenshots"
├── components/       -- Header, Footer, Hero, Outputs, ProductRows, Screenshot, pricing, FAQ, CTA
│   └── SpotTheSlide/  -- the homepage reflex game (vanilla TS, no framework)
├── content/
│   ├── blog/          -- *.mdx posts (see schema in content.config.ts)
│   └── docs/docs/     -- Starlight API reference pages (the extra `docs/` nesting
│                          is what makes the collection route under /docs -- see below)
├── layouts/           -- BaseLayout (head/meta/analytics), MarketingLayout, BlogPostLayout
├── pages/
│   ├── index.astro    -- homepage
│   └── blog/          -- listing, post template, rss.xml
├── scripts/reveal.ts   -- shared scroll-reveal IntersectionObserver
└── styles/
    ├── tokens.css      -- design tokens (color/type/space) -- change values here, not in components
    ├── base.css        -- resets, self-hosted font-face imports, type scale
    ├── motion.css       -- [data-reveal] scroll-in animation primitive
    └── starlight-overrides.css -- remaps Starlight's theme vars onto tokens.css
```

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

## Homepage shape

Hero (workspace first: one line, one button to the waitlist, the real sandbox dashboard) → four
one-liners on what the workspace gives you (`Outputs.astro`) → ProductRows (video to
documents, agents, meetings: short pitch beside a screenshot) → pricing (numbers live in
`PricingTable.astro` only) → FAQ (five short answers) → final CTA → newsletter. Testimonials and
Showcase stay mounted but hidden until real data exists. Keep new copy to a sentence or two per
block; the screenshot does the explaining.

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
them whenever the app's look changes. `workspace.webp` is not produced here: it is a crop of the
sandbox dashboard from the sibling dsh-cloud repo (`tests/ui/tour.mjs`, page `grid`, 1280 px,
sandbox names changed to neutral ones), 1x resolution. Needs `playwright-core` (devDependency) and
a Chromium build (`CHROMIUM_PATH`, or the Playwright cache).
