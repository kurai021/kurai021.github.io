# Agent guidance

## Project

This repository contains the personal website of an independent software developer and product builder. The current site is an older portfolio being replaced gradually. Work on this branch is a fresh Astro + Svelte foundation; do not treat the existing visual design as a source of truth.

The site should eventually work as a professional portfolio, a personal publication, and a place for selected experiments. It should communicate that its owner builds products and software systems, explores technology, and writes about ideas and work.

This document is a living brief, not a final specification. Some decisions are intentionally open. Do not turn suggestions or exploratory references into permanent requirements without discussion.

## Agreed direction

- Overall direction: **hybrid** — editorial publication + experimental digital experience + serious software portfolio.
- Visual ambition: **wild**. The result should be distinctive enough to submit to Awwwards with pride, not merely another conventional developer portfolio.
- The ambition is in art direction and execution, not in making the site difficult to use.
- The site should feel authored and sophisticated, not like a generic agency template.
- A conventional, readable vertical page structure is acceptable. Do not assume horizontal scrolling is required to make the site interesting.
- The journal/blog is a first-class part of the site and should use Markdown content files.
- Astro is the content and page foundation. Svelte should be used wherever interactive components genuinely benefit from it; do not impose a rule that limits Svelte to a tiny number of isolated widgets.
- The site should remain useful and navigable when optional client-side experiences are unavailable.

## Positioning and content context

The owner's professional identity has evolved beyond the earlier UI/UX designer label. The current direction is an independent software developer / product builder with full-stack experience and an interest in carrying ideas into working products.

The site should foreground owned work and durable artifacts, while being honest about project status and the owner's contribution.

Relevant work that may be presented over time:
- **HANJI** — a Markdown writing application; a substantial product combining product thinking, interface design, desktop integration, engineering, packaging, and distribution.
- **Telos Genomics** — research and proof-of-concept work involving genomic data processing and analysis. Present as research/experimentation where appropriate, not as a mature commercial product.
- **Palm Blasters** — an independent game project and deployment experiment.
- Earlier client collaborations may appear as selected past work when there is enough reliable context. Do not imply that old client websites are still live, unchanged, or under the owner's control.

Do not invent project outcomes, metrics, client relationships, testimonials, or current product status. Ask for evidence when a case study needs details that are not in the repository or supplied context.

## Visual exploration: constraints

Avoid:
- Brutalism as a default aesthetic.
- Childish or amateur-looking "hand-crafted" styling.
- Y2K / retrofuturist nostalgia as the dominant visual language.
- Oversized typography without a strong editorial or conceptual reason.
- Generic developer-portfolio conventions and interchangeable template layouts.
- Decorative effects that obscure content, navigation, or hierarchy.
- A forced personal headshot. The owner does not want the design to depend on professional portrait photography.

Explore:
- Darker visual environments and confident, high-contrast palettes.
- Strong accent colors, including neon or highly saturated tones, when art-directed with restraint.
- WebGL / 3D / generative visuals.
- Motion design, parallax, depth, and meaningful transitions.
- Experimental editorial composition and carefully chosen typography.
- Technical visual language where it supports the story: data, systems, terminal interfaces, and interactive tools.

These are areas to investigate, not a requirement to use every technique. The exact art direction, palette, typography, imagery, and motion system remain open.

## Interaction and technology ideas

Potential experiments include:
- A WebGL or generative visual identity that acts as a recognizable signature.
- An optional Linux-like terminal experience, potentially powered by WebAssembly. Any real emulated environment must be sandboxed, resource-limited, and treated as an enhancement rather than the only navigation path.
- An AI-powered way to explore the owner's projects and writing. It must answer from curated, verifiable site content and should not become a generic chatbot added for novelty.
- Scroll-based motion, parallax, cursor-reactive elements, and project-specific interactive experiences.

Do not implement these simply because they are technically possible. Each interaction needs a clear purpose and a graceful fallback. Prefer one memorable, well-executed signature experience over many shallow effects.

## Information architecture direction

A likely structure is:
- **Home** — concise positioning, a distinctive visual idea, selected work, and routes into the rest of the site.
- **Work** — projects and case studies, with clear ownership, role, context, technologies, and current status.
- **Journal** — Markdown-powered articles, notes, and technical writing.
- **About** — background, working approach, selected experience, and contact.

This is provisional. Refine it as content and visual direction become clearer. Avoid adding sections just to fill a menu.

## Technical foundation

- Astro is the primary framework for routing, static rendering, and content.
- Svelte 5 is integrated and available for interactive UI and richer experiences.
- Prefer static output and progressive enhancement unless a real requirement justifies server rendering or a backend.
- Keep content in Markdown where practical, with schemas for frontmatter.
- Keep dependencies purposeful. Do not add a 3D, animation, AI, or terminal library before a concrete implementation is approved.
- Keep components small and composable. Use Astro components for static structure and Svelte for stateful/interactive experiences.
- Avoid shipping large client bundles for effects that CSS or static markup can handle.
- Treat mobile as a first-class experience, not a compressed desktop version.

## Quality bar

- Semantic HTML, keyboard accessibility, visible focus, and meaningful labels.
- Respect `prefers-reduced-motion`; provide reduced-motion behavior for motion-heavy experiences.
- Maintain readable contrast and comfortable article typography.
- Optimize loading, rendering, and interaction performance, especially on mobile and lower-powered devices.
- Avoid layout shifts and unnecessary JavaScript.
- Provide fallbacks for WebGL, canvas, animation, and other optional browser capabilities.
- Keep essential content and navigation available without client-side JavaScript.
- Verify production builds after meaningful changes. Do not claim a check passed unless it was actually run.

## Working method

1. Read this file and inspect the existing implementation before changing architecture or conventions.
2. Work incrementally. The first experimental version is built; treat its art direction and interaction choices as a reviewed proposal, not as immutable requirements.
3. When a decision is unresolved, present a small number of evidence-based alternatives rather than silently choosing a permanent direction.
4. Distinguish confirmed decisions from hypotheses and experiments in documentation and code comments.
5. Keep this document updated when the owner explicitly confirms a meaningful direction or constraint. Do not fill it with every temporary idea.
6. Prefer small, reviewable commits with descriptive messages.
7. Do not merge this redesign branch into `master` unless explicitly asked.

## Implemented in v1 (experimental — open to revision)

The branch `redesign/astro-svelte` now holds the first complete experimental version of the site. Everything below is **implemented but not permanently locked**; the owner has not yet signed off on it as final.

### Art direction — "Ink & Signal"

- Dark ink ground (`#090a0c`), warm paper type (`#efe9dc`), vermilion signal accent (`#ff5a2a`), with editorial serif display type, monospace instrument labels, hairline rules, corner ticks and a subtle grain overlay.
- Specimen-plate / field-instrument visual language: figure labels (`Fig. 01`, `Plate 02`), numbered index rows, explicit "diagram, not data" captions where appropriate.
- Self-hosted fonts via Fontsource: **Bodoni Moda Variable** (display), **Space Grotesk Variable** (UI/body), **IBM Plex Mono** (labels), **Newsreader Variable** (journal post reading only).
- No portrait photography; identity is carried by type, the brand mark (`NodeMark.astro`) and the index organism.
- Tokens, prose, plates, world palettes, no-JS affordances and reduced-motion rules live in `src/styles/global.css`.

### Pages and routes

- `/` — hero with the index organism, positioning, work rows with hover/focus preview plate, journal cards.
- `/work/` — world-banded case-study index (glyph, kind, honest status, stack, summary).
- `/work/[slug]/` — full world-paletted case study: hero, interactive/illustrative specimen plate, sticky facts, Markdown prose, next-project band.
- `/journal/` — Markdown journal index; placeholder entries visibly tagged "Sample entry".
- `/journal/[slug]/` — long-form reading page with TOC rail, reading time, citation-style metadata, prev/next.
- `/about/` — identity card, working principles, current bench, contact.
- `/404.html`, `/rss.xml`.

### Signature experience

- `OrganismCanvas.svelte` — a 302-node deterministic "index organism" (loosely inspired by the *C. elegans* connectome) on the home hero. Canvas 2D with pointer proximity stimulation, click bursts, pause/play, off-screen and tab-hidden pausing, DPR capped at 2, static start under `prefers-reduced-motion`, and a build-time SVG fallback that renders without JavaScript.

### Supporting interactions

- `CommandIndex.svelte` — global ⌘/Ctrl+K command palette searching pages, work and journal from build-time data (`getSearchItems()`); synonyms via `keywords` in work frontmatter; keyboard navigation; no AI chatbot.
- `HanjiDemo.svelte` — editable Markdown split-view sketch on the HANJI page (escaped output, edit/split/read modes); explicitly not the real app.
- `PalmToy.svelte` — mini arcade toy (pointer/arrow keys, click/Space to fire, hit counter).
- `WormPet.svelte` — touch-habituation virtual pet with feeding and energy/arousal meters; a simulation, not the Omarchy plugin.
- `TelosPlate.astro` — static illustrative SVG schematic, explicitly labelled not measured data.
- `WorkIndex.svelte` — cursor-following preview plate on home work rows (rows are plain links without JS).
- `LocalTime.svelte` — Panamá local time in the footer.
- Mobile navigation is a native `<details>`/`<summary>` drawer so it works without JS.

### Project worlds

Each project owns a palette and a plate, scoped through `data-world` / `world-*` classes:

| World | Ground | Plate |
| --- | --- | --- |
| HANJI | washi light paper | `HanjiDemo.svelte` |
| Telos Genomics | deep teal | `TelosPlate.astro` |
| Palm Blasters | navy / neon purple | `PalmToy.svelte` |
| C. Elegans Pet | dark green | `WormPet.svelte` |

Each world defines `--world-on-accent`; HANJI's accent/muted were darkened for AA text contrast on light paper.

### Content status

- Work collection (`src/content/work/`) — four real case notes built from verified public project facts: HANJI, Telos Genomics, Palm Blasters, C. Elegans Pet.
- Journal collection (`src/content/journal/`) — four **editorial placeholder** entries (`placeholder: true`), clearly labelled in the UI, written to demonstrate structure and voice. They are not final personal essays and should be replaced.
- Journal and work schemas live in `src/content.config.ts`; see `README.md` for authoring fields.
- Social card `public/og.png` (1200×630) with reproducible source at `design/og-card.html`; favicon `public/favicon.svg`.

### Deliberately not in v1

- No AI chatbot or AI site assistant.
- No terminal / WASM emulator.
- No WebGL or 3D scene (canvas 2D + SVG only).
- No analytics, CMS, comments, newsletter, search backend, or deployment workflow.
- No merge into `master`, publish, or production cutover.

## Open questions and future ideas (not approved)

- Is **Ink & Signal** the direction to commit to and refine, or should an alternative art direction be explored next?
- Should the world-per-project palette system stay, and should `accent` in work frontmatter be removed in favour of CSS tokens only?
- Replace all four placeholder journal entries with real writing; decide whether to keep sample entries as a documented demo or remove them before publishing.
- Consider a curated-content AI assistant only if it answers strictly from verified site content and adds real value; do not add a generic chatbot.
- Consider a sandboxed, resource-limited terminal/WASM experience as an optional enhancement with graceful fallback; not approved.
- Possible WebGL/generative evolution of the index organism; current canvas 2D version should stay performant and accessible first.
- Add sitemap, robots, JSON-LD, Open Graph per-project images, and CI (build + link/a11y checks).
- Add an npm script for regenerating `public/og.png` and consider generating per-project OG cards.
- Deployment workflow and production cutover remain undecided.

## Current phase

**Phase 1 — first experimental version built (awaiting owner review).**

Done:
- Astro + Svelte 5 foundation, static output, content collections, RSS.
- Full visual direction, all core routes, real work case studies, placeholder journal.
- Signature organism canvas, command palette, project plates, per-world palettes.
- Accessibility, reduced-motion, no-JS fallbacks, mobile header/menu fixes.
- Production build and headless-browser verification (details in `README.md`).

Next:
- Owner review of art direction, copy and interaction choices.
- Replace placeholder journal content with real entries.
- Decide on open questions above; then deployment/cutover planning when explicitly asked.
