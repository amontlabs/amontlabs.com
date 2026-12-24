# Ravine positioning sync

Checklist of every public surface that mirrors the main Ravine positioning copy. Update all of them together whenever the wording changes.

## This repo (`amontlabs/amontlabs.com`)

- `src/pages/index.astro` — lead paragraph (full form)
- `src/layouts/Base.astro` — default `description` / `og:description` (short form, ≤160 chars)
- `scripts/make-og.mjs` — `<h1>` headline (short form), then run `node scripts/make-og.mjs` to regenerate `public/og.png`

## Personal site (`polarzero.xyz`, local `~/code/websites/polarzero-v7`)

- `src/data/profile.ts`:
  - `PROFILE.intro[0]` — short form
  - `WORK[0].points[0]` — full form (also feeds the generated CV PDF via `src/lib/pdf.ts`)

## Ravine repo (`amontlabs/ravine`, local `~/code/projects/microsandbox-workspaces`)

- `README.md` — line 3 `###` headline (repo form, without `Building Ravine:`)
- *Note:* `plan/PRODUCT.md` uses its own longer product spec. `website/` (`ravine.sh`, hero + `share-image.html` + `trilogy/films/*` + tests) has its own narrated headline — check deliberately before changing it.

## GitHub (updatable via `gh api`)

- Org description (`PATCH /orgs/amontlabs`) — short form (`Building Ravine: ...`, ≤160 chars)
- Ravine repo description (`PATCH /repos/amontlabs/ravine`) — repo form (`Isolated computers ...`)
- Org profile README (`amontlabs/.github`, `profile/README.md`) — full form
- Personal profile README (`0xpolarzero/0xpolarzero`, `README.md`) — short form

## Manual web UIs (no API mutation)

- GitHub Sponsors (`https://github.com/sponsors/amontlabs/dashboard/profile`) — `shortDescription` and Ravine bullet in `fullDescription`
- Social bios if mirroring the tagline: X (`@amontlabs`, `@0xpolarzero`) and LinkedIn (`linkedin.com/company/amontlabs`, `linkedin.com/in/antton-lepretre`)
