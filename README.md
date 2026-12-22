# amontlabs.com

The website of Amont Labs: a minimal, monochrome static page introducing Ravine, LCU, upstream microVM work, and founder attribution, plus a legal notice.

## Stack

Astro 7 (static), TypeScript, plain CSS, Bun, Biome. No UI libraries, no Tailwind, no WebGL, no tracking, no third-party requests. Self-hosted WOFF2 fonts (Geist 400/500, Geist Mono 400).

## Commands

```sh
bun install
bun dev            # http://localhost:4321
bun run build      # static output in dist/
bun run preview
bun run lint       # biome check .
bun run format
```

## Theme & artwork

- Follows `prefers-color-scheme` directly (no manual toggle, no `localStorage`).
- Light ground `#f7f8f5` with neutral dark ink (`#111111`); dark ground `#090909` with neutral light ink (`#f3f3f2`).
- Static monochrome mountain engraving in the bottom-right corner rendered from `src/assets/signature/poster-light.png` (AVIF/WebP via `astro:assets`, CSS `multiply` on light and `invert(1)` + `screen` on dark — zero WebGL, zero JS).
- `public/og.png` (1200×630) is regenerated with `node scripts/make-og.mjs`.

## Data sync

- `.github/workflows/update-projects-data.yml` runs `scripts/update-projects-data.mjs` every two hours to refresh `src/data/projects.json` (used for the floored LCU GitHub star count).

## Pages & deployment

- `/` (home) and `/legal` (legal notice, `noindex`). `public/robots.txt` disallows `/legal`; `public/sitemap.xml` lists `https://amontlabs.com/`.
- Deployed statically to Vercel on push to `main` (`vercel.json` sets headers).
