# kurai021.github.io

Personal site of **Richard Armuelles** — independent software developer & product builder in Panamá.
An editorial publication, a working portfolio, and a small set of interactive specimens, built with Astro and Svelte 5 and shipped as static files.

The current branch (`redesign/astro-svelte`) is the first full experimental version of the redesign. The visual direction is called **Ink & Signal**: dark ink ground (`#090a0c`), warm paper type (`#efe9dc`), a vermilion signal accent (`#ff5a2a`), editorial serif display type, monospace instrument labels, and hairline rules. It is an implemented direction, not a locked identity — see `AGENTS.md`.

## Requirements

- Node.js 22.22.0 or newer
- npm

## Development

```sh
npm install
npm run dev       # http://localhost:4321
```

## Build & preview

```sh
npm run build     # static output in dist/
npm run preview   # serve dist/ at http://localhost:4321
```

The site is fully static (`output` defaults to static). `astro.config.mjs` sets `site: 'https://kurai021.github.io'`.

## Routes

| Route | Source | Notes |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | Hero "index organism", positioning, work rows with hover/focus preview, journal cards |
| `/work/` | `src/pages/work/index.astro` | World-banded work index: one full-width band per project with glyph, status, stack and link |
| `/work/[slug]/` | `src/pages/work/[...slug].astro` | Full case study in the project's own palette + interactive specimen plate |
| `/journal/` | `src/pages/journal/index.astro` | Markdown journal index, sample entries labelled |
| `/journal/[slug]/` | `src/pages/journal/[...slug].astro` | Long-form reading layout, TOC, prev/next |
| `/about/` | `src/pages/about.astro` | Identity card, working principles, bench list, contact |
| `/404.html` | `src/pages/404.astro` | Not-found page with routes back |
| `/rss.xml` | `src/pages/rss.xml.ts` | RSS feed generated from published journal entries |

## Design system

Tokens, base typography, prose styles, `.plate` presentation styles, per-world palettes, no-JS affordances and reduced-motion rules live in `src/styles/global.css`.

- **Fonts** are self-hosted via Fontsource:
  - Display: `Bodoni Moda Variable` (`@fontsource-variable/bodoni-moda`)
  - UI / body: `Space Grotesk Variable` (`@fontsource-variable/space-grotesk`)
  - Labels: `IBM Plex Mono` 400/500 (`@fontsource/ibm-plex-mono`)
  - Journal reading: `Newsreader Variable` — imported only on the journal post route
- **World palettes** (`hanji`, `telos`, `palm`, `worm`) are scoped through `data-world` attributes on the project detail page. Each world defines its own ground, ink, accent, muted and `--world-on-accent` colours so text stays legible in both light and dark worlds.
- **Grain, rules, corner ticks, specimen tags** are decorative and `aria-hidden`. Nothing essential depends on them.

## Interactive experiences (Svelte islands)

| Component | Where | What it does | Fallback |
| --- | --- | --- | --- |
| `OrganismCanvas.svelte` | Home hero | 302-node deterministic "index organism" (loosely inspired by the *C. elegans* connectome) drawn to canvas. Pointer proximity stimulates nodes, clicks fire a burst. Pause/play button; pauses off-screen and when the tab is hidden; starts paused and renders a still frame under `prefers-reduced-motion`. DPR capped at 2. | Static SVG specimen rendered at build time; visible without JS. |
| `CommandIndex.svelte` | Header, all pages | Command palette (⌘K / Ctrl+K, or the "Index" button) searching pages, work and journal from a build-time index (`getSearchItems()`). Arrow keys + Enter to navigate, Escape to close, empty state. | Hidden without JS; header nav remains complete. |
| `WorkIndex.svelte` | Home, work section | Work list where hovering or focusing a row shows a cursor-following mini preview plate for that world (HANJI split view, Telos schematic, Palm Blasters sprite, worm pet). | Rows are plain links rendered at build time and work with JS off. |
| `HanjiDemo.svelte` | HANJI case study | Small editable split-view Markdown sketch: live preview (headings, emphasis, code, lists, quotes, links) with edit / split / read modes. Output is escaped, never injected as raw HTML. It is a demonstration sketch, not the HANJI app. | Caption + static case notes remain; controls hidden. |
| `PalmToy.svelte` | Palm Blasters case study | Mini arcade toy: move with pointer or arrow keys, fire with click / Space / Enter, hit counter. Pauses when off-screen, respects reduced motion. | Controls hidden; case notes carry the story. |
| `WormPet.svelte` | C. Elegans Pet case study | Virtual pet driven by a small touch-habituation loop: touch button, food pellet, energy/arousal meters and derived state labels. Pure client-side simulation, not the actual Omarchy plugin. | Controls hidden; static SVG + notes remain. |
| `TelosPlate.astro` | Telos Genomics case study | Static illustrative SVG schematic (sequence bar, focus regions, residues). Explicitly labelled "illustrative — not measured data". | Pure HTML/SVG, no JS. |
| `LocalTime.svelte` | Footer | Shows owner's local time in `America/Panama` (UTC−5). | Static fallback text in markup. |
| `Header.astro` | All pages | Sticky header; mobile menu is a `<details>`/`<summary>` drawer so it works without JS. | Drawer still toggles natively. |

No AI chatbot, terminal emulator, WebGL scene, or analytics are included in this version. The choice not to add a novelty chatbot and a terminal is discussed in the sample journal entry `an-index-that-breathes.md`.

## Content authoring

Collections and schemas are defined in `src/content.config.ts`.

### Journal — `src/content/journal/*.md`

```yaml
---
title: "Post title"
description: "A short summary used on cards and meta tags."
pubDate: 2026-12-30
updatedDate: 2027-01-08      # optional
draft: false
placeholder: false           # true = editorial placeholder, shown with a "Sample entry" tag
tags: ["design", "meta"]
---
```

- `draft: true` excludes an entry from the journal index, RSS, static paths, prev/next navigation and the command-index search: draft entries are filtered out in `getJournalEntries()` and in the post route's `getStaticPaths()`.
- `placeholder: true` is reserved for clearly labelled sample writing. The four current journal entries are placeholders written to demonstrate structure and voice; replace them with real posts and remove the flag.
- Reading time is computed from the Markdown body (`readingTime()` in `src/lib/format.ts`).
- H1 is reserved for the article title; use `##` and `###` in body copy. The article page generates a table of contents from H2 headings.

### Work — `src/content/work/*.md`

```yaml
---
title: "Project name"
tagline: "One-line pitch."
summary: "Card description."
order: 1                       # sort order in the index
kind: "Desktop software"
role: "What the owner did"
context: "Independent product"
status: "Short, honest status line"
stack: ["Tauri 2", "Svelte 5"]
world: "hanji"                 # hanji | telos | palm | worm — selects palette + plate
accent: "#c8452a"              # per-project accent used for row highlights and inline accents; world CSS tokens drive the main palette
keywords: ["markdown editor", "Linux"]   # extra command-index search terms
links:
  - label: "Visit the site"
    href: "https://example.com"
    primary: true              # primary links become the main hero action
---
```

The detail page is a world-paletted editorial page: hero with project glyph, links and stack, an interactive specimen plate (switched in `src/pages/work/[...slug].astro` by `world`), sticky facts beside the Markdown prose, and a next-project band.

**Content honesty:** do not add metrics, client names, testimonials, or product status claims that are not evidenced. The four work entries were written from verified public project facts.

## Social image & icon

- `public/favicon.svg` — brand mark.
- `public/og.png` — 1200×630 social card.
- Its reproducible source is `design/og-card.html` (self-contained, uses fonts from `node_modules` via relative paths). Regenerate with headless Chrome from the repo root:

```sh
/usr/bin/google-chrome-stable --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=1500 \
  --screenshot=public/og.png "file://$PWD/design/og-card.html"
```

(Chrome path may differ on other machines.) The checked-in `public/og.png` was generated this way and matches byte-for-byte.

## Accessibility, motion & performance notes

- Skip link, semantic landmarks, single `<h1>` per page, visible focus styles, keyboard-operable palette, mobile menu works without JS.
- `prefers-reduced-motion: reduce`: reveal transitions are disabled, the hero organism starts paused as a still frame (and can still be played manually), CSS animations in plates are disabled, canvas toys start paused/static.
- Canvas toys pause via `IntersectionObserver` when off-screen and on `visibilitychange`; hero canvas caps DPR at 2. If a canvas 2D context is unavailable, the hero keeps the static SVG fallback.
- All interactive plates are `client:visible` and content never depends on them; `<noscript>` notes explain the still plate.
- Fonts are bundled locally (no third-party requests). Only the journal post route imports Newsreader.

## Verification performed (last run before commit)

- `npm run build` — 13 pages plus RSS built without errors.
- Playwright (headless Chrome) pass against `npm run preview`:
  - Screenshots of all 10 content routes at 1440×900 and 390×844: no console/page errors, no horizontal overflow.
  - Header fits at 320 / 360 / 390 / 768 / 1440 px; mobile menu opens with three links.
  - Command palette: Ctrl+K opens and focuses input; "worm" finds C. Elegans Pet; Enter navigates; nonsense query shows empty state; Escape closes.
  - Hero canvas renders non-blank, pause toggles state; work-row hover preview appears.
  - HANJI demo: editing updates preview, raw HTML is escaped, read mode hides the source pane.
  - Palm toy: canvas renders, clicks score a hit.
  - Worm pet: touch messages/habituation state progress, feeding raises energy.
  - Reduced motion: hero starts paused with stable frame, Play works; CSS animations off in Telos/Worm plates; reveal content visible.
  - No-JS: content, work links, fallback SVG, nav and native mobile menu all work; all internal links resolve in `dist/`.
  - `/rss.xml` contains 4 items and starts with XML declaration.

These checks were run via temporary scripts outside the repo (not committed as a test suite). If you change behaviour, re-verify — do not assume this list stays true.

## Known limitations / next steps

- The four journal entries are editorial placeholders and should be replaced before publishing the journal as real writing.
- The work accent colour is duplicated in Markdown frontmatter (`accent`) and the world CSS tokens in `global.css`; pick one source when the design settles.
- Tailwind is not used; styling is hand-written CSS with custom properties.
- No CI workflow, sitemap, analytics, or deployment configuration is part of this branch yet.
- `design/og-card.html` duplicates the brand colours; regenerate `public/og.png` after palette changes.
- The OG image uses absolute system Chrome instructions in this README; there is no npm script for it yet.

## Project guidance

Read [AGENTS.md](./AGENTS.md) before making substantial changes. It separates implemented decisions from open questions and future ideas.

Do not merge `redesign/astro-svelte` into `master` unless the owner explicitly asks.
