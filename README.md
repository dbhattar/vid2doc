# Framewrite

Turn any video into a searchable document — automatic transcription, speaker
diarization, relevant frame capture, and clean document formatting, exported
to Markdown, Word, and PDF. Pay-as-you-go: $1.00 per hour of video, no
subscription.

Live marketing site: [framewrite.cc](https://framewrite.cc).

## Repo layout

This repo contains the whole product, not just one piece of it:

- **`marketing/`** — the public site at framewrite.cc: homepage, blog, and
  developer docs (Astro + Starlight), deployed to Netlify as a static build
  from this repo. Deployed and maintained entirely independently from
  `frontend/`/`backend/`. See `marketing/README.md`.
- **`backend/`** — the actual product: a FastAPI API + worker service
  (Google OAuth, per-user API keys, the video→document pipeline, Stripe
  wallet billing, retention). See `backend/README.md` — that's the real
  source of truth for how the product works.
- **`frontend/`** — the signed-in Next.js app (login, submit conversions,
  track jobs, download documents, manage API keys, manage billing). See
  `frontend/README.md`. Dockerized alongside the backend, not deployed
  separately.
- **`validation/`** — linear scripts that exercise real HTTP flows against
  the backend (auth, API keys, jobs, billing, retention) without needing a
  live Stripe/Google account for most of it. See `validation/README.md`.
- **`restart-containers.sh`** — dev helper: frees up host ports, rebuilds,
  and restarts the full Docker stack. Pass `--dev` to also start the Stripe
  CLI webhook listener.
- **`deploy/`** — Fabric tasks that provision and deploy the product
  (backend + frontend) onto a VPS: nginx, TLS, Docker Compose. See
  `deploy/README.md`.
- **`local_test/`** — standalone prototype scripts that validated each
  pipeline stage (transcription, frame extraction, vision classification,
  composition) against a real video before any of it was wired into
  `backend/`. Historical — `backend/app/stages/` is the real implementation
  now; this remains as a reference for experimenting with the pipeline
  stages in isolation.
- **`plan/`** — planning docs from before each major piece was built.
  Historical record of design intent, not living documentation — the code
  and the READMEs above are authoritative for current behavior.

## Local development

The product (backend + frontend) runs via Docker Compose from `backend/`:

```bash
cd backend && cp .env.example .env && cd ..   # fill in real values -- see backend/README.md
./restart-containers.sh --dev
```

(`restart-containers.sh` must be run from the repo root — it resolves
`backend/` relative to its own location.)

The marketing site is a separate Astro project — see `marketing/README.md` for details:

```bash
cd marketing && npm install && npm run dev
```

## Deployment

- Marketing site → Netlify, building the `marketing/` subdirectory per the
  root `netlify.toml` (`base = "marketing"`, `publish = "dist"`).
- Product (backend + frontend) → a single VPS via Docker Compose, automated
  with Fabric from `deploy/` (`bootstrap` → `setup-tls` → `deploy`). See
  `deploy/README.md` for the tasks and `backend/README.md`'s "Deploying to a
  VPS" section for the full conceptual checklist (Postgres, Google OAuth
  origins, Stripe webhook registration, TLS/reverse proxy, etc.) that the
  Fabric tasks automate.

## Security scan (manual)

`.github/workflows/pentest.yml` ("Security scan (ARTEX)") runs only when started
by hand from the Actions tab. It asks the dsh-cloud server, over one SSH key that
can run a single command, to scan the one host configured in that server's own
`.env` with ARTEX, waits for the result (up to about 35 minutes), and opens one
issue per new finding in this repository (labels `pentest` and `severity:*`;
a finding that already has an open issue is not filed twice). Nothing in this
repository chooses the target. It refuses to open issues in a public repository.

One-time setup:

1. On the dsh-cloud server, authorise a new key for the scan only:
   `sudo scripts/vps/setup.sh --only pentest --pentest-key-file KEY.pub`, then
   set `PENTEST_ACCOUNT_EMAIL` and `PENTEST_TARGET_HOST` in its `.env` (the
   account must already have an ARTEX sandbox).
2. In this repository create the Environment `pentest` with four secrets:
   `PENTEST_SSH_KEY` (the private half), `PENTEST_HOST`, `PENTEST_USER` and
   `PENTEST_KNOWN_HOSTS` (the server's host key line, checked against the
   fingerprint `setup.sh` prints). All four are secrets, so the host name is
   masked in the logs. Add required reviewers there if each run should be
   approved.

The design and its limits are in dsh-cloud's `docs/design-pentest-auto-trigger.md`.
