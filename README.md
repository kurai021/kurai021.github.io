# kurai021.github.io

Personal site of **Richard Armuelles** — independent software developer and product builder in Panamá.
The current branch (`redesign/astro-svelte`) holds the second experimental version, **Throughline**: an interactive introduction to a software builder's public work, backed by six real case studies, a public project trail from 2013 to 2026, and a genuine Linux machine that boots in the browser.

Built with Astro, Svelte 5 and TypeScript, shipped as static files. No analytics, no cookies, no third-party requests at runtime.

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
| `/` | `src/pages/index.astro` | Throughline hero, selected evidence, capabilities, live Linux machine, trail teaser |
| `/work/` | `src/pages/work/index.astro` | Filterable case-study index (six projects) plus the grouped public trail |
| `/work/[slug]/` | `src/pages/work/[...slug].astro` | Case study with real cover media, at-a-glance facts, Markdown notes and next-project band |
| `/about/` | `src/pages/about.astro` | Capabilities with evidence links, working stack, principles, talks, contact |
| `/journal/` | `src/pages/journal/index.astro` | Chronological Markdown publication with image-led entry cards |
| `/journal/[slug]/` | `src/pages/journal/[slug].astro` | Long-form reading page with reading time, tags and next/previous entries |
| `/machine/` | `src/pages/machine.astro` | Dedicated page for the opt-in Linux machine |
| `/404.html` | `src/pages/404.astro` | Not-found page with routes back |

Journal is a permanent part of the site, but the collection starts empty rather than shipping placeholder articles. Add a Markdown file when there is something worth writing; the index and static routes are generated from the collection.

## Design system

Tokens, base typography, prose styles, section scaffolding, reveal and reduced-motion rules live in `src/styles/global.css`.

- **Concept:** "Throughline" — dark carbon ground (`#070908`), warm off-white type (`#f1f3e9`), electric-lime primary accent (`#d8ff3e`), with per-era accents (tangerine, gold, violet, cyan, lime) used in the hero and trail. Svelte-free static HTML/CSS composes most of the site; Svelte islands are reserved for real interaction.
- **Fonts** are self-hosted via Fontsource:
  - Display: `Bricolage Grotesque Variable` (`@fontsource-variable/bricolage-grotesque`)
  - UI / body: `Instrument Sans Variable` (`@fontsource-variable/instrument-sans`)
  - Labels / code: `JetBrains Mono Variable` (`@fontsource-variable/jetbrains-mono`)
- **Case-study accents** come from `accent` in each work file and feed `--project-accent` on the detail page and `--card-accent` on cards.
- **Brand mark** lives in `src/components/BrandMark.astro`; `public/favicon.svg` is the standalone icon. No portrait photography is used.

## Interactive experiences

| Component | Where | What it does | Fallback |
| --- | --- | --- | --- |
| `Throughline.svelte` | Home hero | Canvas 2D ribbon of flowing strands across five GitHub-evidenced eras (2013–14, 2015–17, 2018–20, 2023–24, 2026). Choosing a chapter tweens palette and flow parameters; pointer movement bends the field; pause/play; pauses off-screen and when the tab is hidden; DPR capped at 2. Under `prefers-reduced-motion` it starts as a still frame and can be played manually. | A static SVG ribbon generated at build time from the same flow functions (`src/lib/throughline.ts`) renders before JavaScript loads and with JS off. |
| `LinuxMachine.svelte` | Home `#machine` and `/machine/` | Opt-in real x86 virtual machine running Buildroot Linux 2.6.34.14 via v86 (WebAssembly). Boots headless, signs in as root over the serial console, streams output into a styled `<pre>` with a stateful ANSI/CR/backspace filter, and accepts commands through an accessible text input with history and guide-command buttons. Restart and stop release the machine. 32 MB guest RAM; **no network adapter**. | The section renders a static explanation, spec list and a transcript of a real session; nothing in `/machine/` is downloaded until the visitor presses Boot. |
| `CommandIndex.svelte` | Header, all pages | ⌘K / Ctrl+K command palette searching pages, case studies, journey chapters and all 39 trail entries from build-time data (`getSearchItems()`). Arrow keys, Home/End, Enter to open, Escape/backdrop to close, empty state. | Button and dialog are hidden without JS; header navigation and the work index remain complete. |
| `ProjectVideo.svelte` | Palm Blasters cover (card + case study) | Plays the project's real gameplay capture (`webm` + `mp4`, poster `webp`) muted and looping when motion is allowed, with a pause/play toggle. | With `prefers-reduced-motion` it does not autoplay and shows native video controls on the poster; the `<video>` element still works without JS. |
| `LocalTime.svelte` | Footer and About | Shows the owner's local time in `America/Panama` (UTC−5). | Static "Panamá · UTC−5" text in markup. |
| Work filter (inline script) | `/work/` | Filters the six case-study cards by capability, with `aria-pressed` state and a polite result count. | Filter toolbar stays hidden; all six cards are visible. |
| `Header.astro` mobile menu | All pages | Native `<details>` / `<summary>` drawer under 820 px. | Works without JavaScript. |

### Live machine details

The runtime files and credits are documented in `public/machine/README.txt`.

- **Loader:** `/machine/libv86.js` is injected on demand; `window.V86` starts with `wasm_path: '/machine/v86.wasm'`, SeaBIOS/VGA BIOS, `linux.iso` as CD-ROM, `autostart: true`, `disable_speaker: true`.
- **Download on demand:** about 8.15 MB total (`libv86.js` 0.36 MB, `v86.wasm` 1.96 MB, BIOS 0.17 MB, `linux.iso` 5.67 MB). Nothing under `/machine/` is requested before the Boot button is pressed.
- **Input/output:** output arrives through `serial0-output-byte`; input is sent with `serial0_send(cmd + '\n')` from the page's own input. The guest has no network adapter. A 30-second boot timeout reports a recoverable error; Stop/Restart release the emulator.
- **Licences:** v86 is BSD-2-Clause (`LICENSE-v86.txt`); the guest image contains Linux 2.6.34.14 (GPL-2.0) and BusyBox (GPL-2.0).

## Journal entries

Journal posts live in `src/content/journal/*.md`. The collection is static and file-based: no CMS, database or publishing service is required. A post is a normal Markdown file with this frontmatter:

```yaml
---
title: "A thought worth keeping"
description: "A short introduction shown in the Journal index and search."
pubDate: 2026-12-30
updatedDate: 2026-12-30       # optional
tags: ["Software", "Making"]
accent: "#d8ff3e"             # optional
cover:                       # optional; overrides the first body image
  src: /media/journal/cover.webp
  alt: "Describe the image"
  position: center            # object-position value
draft: false
---
```

The card and article hero prefer `cover` when present. If omitted, the first Markdown image (`![alt](/media/journal/image.webp)`) or HTML `<img>` with a root-relative or remote URL becomes the cover automatically. Put reusable local images under `public/media/journal/` and reference them from the root. If there is no usable image, the index renders a typographic cover instead of inventing artwork. Files marked `draft: true` are excluded from the index, detail routes and command search.

The estimated reading time is calculated from the Markdown body. Posts are sorted newest first by `pubDate`; the filename becomes the URL slug.

## Content authoring

The `work` collection schema is defined in `src/content.config.ts`.

```yaml
---
title: "Project name"
tagline: "One-line pitch."
summary: "Card and meta description."
order: 1
kind: "Desktop product"
role: "What the owner did"
status: "Short, honest status line"
years: "2015 — 2026"            # quote values that YAML would read as numbers
stack: ["Tauri 2", "Svelte 5"]
capabilities: [product, desktop] # product | interaction | desktop | systems | data
keywords: ["markdown editor"]    # extra command-index search terms
links:
  - label: "Source on GitHub"
    href: "https://github.com/…"
    primary: true
accent: "#ffb35c"
cover:                           # image | video | type
  type: image
  src: /media/example.webp
  alt: "Describe the real screenshot"
  fit: contain                   # wide | contain (for images)
  tone: warm                     # neutral | warm | dark (for images)
draft: false
---
```

For a `video` cover provide `src`, optional `srcMp4`, `poster` and `alt`. For a `type` cover provide `eyebrow`, `lines[]` and optional `footnote`. `draft: true` excludes an entry from the index, static paths and search.

### Case studies

Six real projects, written from verified public facts and assets:

- **HANJI** — Linux Markdown editor; MDWriter history from 2015, Tauri 2 + Svelte 5 + CodeMirror 6 rewrite in December 2026, release 26.12.2 (27 Dec 2026), Apache-2.0.
- **C. Elegans Pet** — installable Omarchy plugin built on the real connectome, with Phase A/B/C experiment notes and limits documented.
- **Palm Blasters** — Node Knockout 2013 game rebuilt in 2026 with local MediaPipe hand tracking, Fastify/SQLite/WebSockets, live on Railway, MIT.
- **Rust Web Browser** — 12-crate Cargo workspace at Phase 9; typographic cover (no fabricated screenshot).
- **Telos Genomics** — early-stage Telos-S ESM-2 structural scoring research prototype; real live-site screenshot; no clinical or forecast claims.
- **Celeste for Omalauncher** — C renderer writing a 128×128 character grid, drawn by an OWL app with no webview.

### Public trail

`src/data/journey.ts` holds the five journey eras (colours, flow presets, copy, highlights) and the 39 grouped trail entries. Trail metadata and notes were compiled from the owner's public GitHub repositories (creation and last-push dates as of December 2026); notes paraphrase repository descriptions and READMEs. Telos Genomics is not on public GitHub and is explicitly excluded from the trail. **Do not invent dates, metrics, users, clients or outcomes.** Update the trail from GitHub evidence when repositories change.

### Media

Real project media lives in `public/media/`:

| File | Source |
| --- | --- |
| `hanji-*.webp` | Public HANJI project website screenshots |
| `celegans-pet.png` | `preview.png` from `kurai021/celegans_omarchy_pet` |
| `palm-blasters.webm` / `.mp4` / `-poster.webp` | `palm_blasters.gif` from `kurai021/Palm-Blasters`, re-encoded for inline playback (original kept in the repo) |
| `telos-hero.webp` | Screenshot of the live `telosgenomics.bio` home page |

## Social image & icon

- `public/favicon.svg` — the R brand mark.
- `public/og.png` — 1200×630 social card.
- Its reproducible source is `design/og-card.html` (uses fonts from `node_modules` via relative paths). Regenerate from the repo root with headless Chrome:

```sh
/usr/bin/google-chrome-stable --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=1500 \
  --screenshot=public/og.png "file://$PWD/design/og-card.html"
```

(Chrome path may differ on other machines. Fonts and the ribbon script need a moment to settle; check the output is 1200×630.)

## Accessibility, motion & performance notes

- Skip link, semantic landmarks, a single `<h1>` per page, visible focus outlines, labelled controls, `aria-live` status for the machine and era panel, and a keyboard-operable palette.
- `prefers-reduced-motion: reduce`: reveal transitions are skipped, Throughline starts as a static frame (Play remains available), the Palm Blasters video does not autoplay and exposes native controls, and CSS transitions/animations collapse.
- Throughline pauses when off-screen (`IntersectionObserver`) and when the tab is hidden (`visibilitychange`); DPR is capped at 2; only the hero canvas runs a continuous animation.
- The Linux machine is fully opt-in: Boot loads ~8.15 MB on demand; nothing under `/machine/` is fetched on initial page load. Stop and Restart clean up timers and the emulator.
- Lazy images use `loading="lazy"` and `decoding="async"`; fonts are bundled locally (no third-party runtime requests).
- The `data-reveal` animation adds its hiding class only when JavaScript and `IntersectionObserver` are available and motion is not reduced, so content is never hidden by a failing enhancement.
- Work-card hover/focus motion and transitions are decorative; all content and links exist in plain HTML.

## Verification performed (last run before commit)

These checks were run against a local static server serving `dist/` with headless Chrome (`google-chrome-stable`) and temporary scripts outside the repo.

- `npm run build` — 11 pages built without errors (`/`, `/work/`, 6 case studies, `/about/`, `/machine/`, `/404.html`).
- **Route sweep** at 1440×900 and 390×844: every route returns the expected status (404 for the missing path), no console or page errors, no horizontal overflow.
- **axe-core 4** (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `best-practice`) on all 11 routes at 1280×900 and 390×844: **0 violations** (after fixing contrast on `--faint`, a label-in-name mismatch on the search button, and a heading-order skip in the machine notes).
- **Throughline:** chapter button switches panel copy and `--era`; pointer movement over the canvas works; pause toggles to Play and back; reduced motion initialises paused; keyboard Enter on a chapter changes the era; no-JS page contains the built SVG fallback.
- **Linux machine:** verified that no `/machine/` asset is requested before Boot; real boot reached `Running · root shell` in ~3.6–3.7 s; ran `uname -a`, `cat /etc/issue`, `free`, `ls /`, `ls /etc`, `df -h` and confirmed clean output with ANSI codes stripped; tested input history (ArrowUp), guide-command chip, Restart and Stop.
- **Work and media:** capability filter reduces 6 cards to 3 for Desktop & Linux and restores All; count text updates; Palm Blasters video autoplays muted when motion is allowed and pauses/resumes via the toggle; reduced-motion mode shows controls and no autoplay; all lazy images load when scrolled; no-JS shows all 6 cards, hides the filter bar and lists 39 trail items.
- **Navigation:** mobile menu opens with four links; search opens by button and by Ctrl+K, focuses the input, finds Telos Genomics and navigates on Enter, closes on Escape; tab order starts with skip link, brand, primary nav, search, hero actions; skip link becomes visible on focus; no broken internal links or `_blank` links without `noopener`.
- **Reduced motion / no JS:** reveals stay visible; machine renders opt-in panel, details and real transcript; Throughline fallback SVG present.

If you change behaviour, re-verify — do not assume this list stays true.

## Known limitations / deliberately deferred

- **Comments:** intentionally not ported with the static Journal. The old blog's implementation depended on server rendering, Netlify, OAuth sign-in and Astro DB; enabling comments here requires choosing a server-capable deployment and auth/database configuration.
- **No AI assistant, WebGL/3D hero, analytics, CMS, comments, newsletter, sitemap, robots or CI workflow** on this branch yet; deployment and `master` cutover remain undecided.
- **Linux machine compromises:** serial console only (no VGA screen), Pentium III-class x86 emulation can feel slow on phones/low-power devices, no network inside the guest, ~8.15 MB downloaded on demand, 30 s boot timeout. Input on phones needs a keyboard. Tested in headless Chrome; other engines/devices not yet verified.
- **Browser coverage:** interactive checks were run in headless Chrome only; no real-device or Safari/Firefox pass yet.
- The OG card source duplicates palette values and is regenerated manually (no npm script). Work accents are also duplicated between content frontmatter and the trail-era metadata.
- No automated test suite is committed; verification scripts were temporary.

## Project guidance

Read [AGENTS.md](./AGENTS.md) before making substantial changes. It separates confirmed direction, implemented v2 decisions, honest compromises and open questions.

Do not merge `redesign/astro-svelte` into `master` unless the owner explicitly asks.
