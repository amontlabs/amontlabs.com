# AGENTS.md

Context for the amontlabs.com site.

## Content & positioning rules

- Every word earns its place. Plain, factual prose — no taglines, no marketing superlatives, no result claims ("safe", "secure", "proven"), no badges, no activity dashboards, no cards.
- **Third-person entity voice** (`Amont Labs ...`), never `"We"` (solo founder EI — breaks trust on grants and pre-seed due diligence) and never first-person `"I"` (reads like a personal portfolio).
- **The two-site boundary:**
  - `amontlabs.com` covers ONLY Amont Labs' current software (`Ravine`, `LCU`) and active upstream work in its microVM stack (`microsandbox`, `libkrun`), plus founder attribution (`Antton Lepretre (polarzero), based in Paris`) linking to `polarzero.xyz`.
  - Pre-Amont history (`Primodium`, `Guillotine`, `Tevm`, etc.) lives on `polarzero.xyz`, LinkedIn, and grant/angel materials — never on `amontlabs.com`.
- LCU's GitHub star count is read from `src/data/projects.json` (synced by `.github/workflows/update-projects-data.yml`) and floored to the nearest hundred (`2,600+`) so it never overclaims. Never show downloads or activity counters.
- Contact line: `hello@amontlabs.com · GitHub · X · LinkedIn`. Clicking `hello@amontlabs.com` copies the address (Cmd/Ctrl+click or clipboard fallback opens `mailto:`).

## Design & technical rules

- **Pure monochrome**, following `prefers-color-scheme` directly — no theme toggle, no `localStorage`, no inline theme script in `<head>`.
- Tokens (`src/styles/tokens.css`): light `#f7f8f5` ground with `#111111` ink; dark `#090909` neutral near-black (no slate-blue tint) with `#f3f3f2` ink.
- Type: Geist 400/500, Geist Mono 400 for small metadata (`Copied`, `/legal` headings). Self-hosted WOFF2 only; zero external requests.
- Background artwork: static monochrome mountain engraving from `src/assets/signature/poster-light.png` via `astro:assets` (AVIF/WebP), positioned bottom-right with a soft radial mask (`multiply` on light, `invert(1)` + `screen` on dark). No WebGL / Three.js.
- Wordmark: `src/components/Logo.astro` renders `amont-superscript.svg` in pure `currentColor` (monochrome `^`). `public/favicon.svg` matches via `prefers-color-scheme`.
- Open Graph card: `public/og.png` (1200×630), regenerated with `node scripts/make-og.mjs` whenever the headline or logo changes; `Base.astro` appends a content hash (`?v=`).

## Legal page

- `/legal` (`src/pages/legal.astro`): plain page, `noindex`, shares `<Base>` and `<Logo />`, no background mountain.
- The publisher line (`Amont Labs is the trade name of Antton Lepretre, entrepreneur individuel (EI), Paris, France`) is the legal declaration: change it only on the founder's word.
- "no cookies, no analytics and no third-party services" holds true because every request is same-origin and there is no `localStorage` usage; re-verify if anything external is ever added.
- `public/robots.txt` allows everything except `/legal` and names the sitemap; `public/sitemap.xml` lists `https://amontlabs.com/`.
