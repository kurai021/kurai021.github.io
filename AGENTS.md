# Agent guidance

## Project

This repository contains the personal website of an independent software developer and product builder. The current site is an older portfolio being replaced gradually. Work on this branch is a fresh Astro + Svelte foundation; do not treat the existing visual design as a source of truth.

The site should eventually work as a professional portfolio, a personal publication, and a place for selected experiments. It should communicate that its owner builds products and software systems, explores technology, and writes about ideas and work.

This document is a living brief, not a final specification. Some decisions are intentionally open. Do not turn suggestions or exploratory references into permanent requirements without discussion.

## Agreed direction

- Overall direction: **interactive software-product experience** — the site itself demonstrates software craft through discovery and interaction, while remaining a serious portfolio backed by honest evidence.
- v1's "Ink & Signal" editorial/specimen-cabinet direction was rejected by the owner as too journal-like and self-descriptive. v2 is **Throughline**.
- Visual ambition: **wild** in art direction and execution, not in usability. Distinctive enough to submit to Awwwards with pride, never a generic developer portfolio.
- The site should feel authored and sophisticated, not like a generic agency template.
- A conventional, readable vertical page structure is acceptable. Do not assume horizontal scrolling is required to make the site interesting.
- The development journey should be central, backed by real GitHub evidence. Never invent dates, achievements, users, metrics, clients or experience.
- Journal is a permanent personal-publication space. Keep it available even when empty; never seed it with placeholder articles. Entries are authored as Markdown in the Astro content collection.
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

v2 structure:
- **Home** — interactive introduction (Throughline hero plus the real Linux machine), selected evidence, capabilities, trail teaser and contact.
- **Work** — filterable six-project case-study index plus the grouped public trail archive.
- **Work case studies** — clear ownership, role, context, technologies, honest status and real media.
- **Machine** — dedicated page for the opt-in Linux machine.
- **About** — what the owner can bring to a next project, practical capabilities with evidence links, stack, principles, talks and contact.
- **Journal** — permanent Markdown publication for notes, essays and field observations; an empty state is intentional until the first real entry exists.

Avoid adding sections just to fill a menu.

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

## Implemented in v2 (experimental — open to revision)

The branch `redesign/astro-svelte` now holds the second experimental version, **Throughline**, which supersedes v1 "Ink & Signal" (committed as `cbeeea8`). Everything below is implemented but not permanently locked.

### Art direction — "Throughline"

- Dark carbon ground (`#070908`), warm off-white type (`#f1f3e9`), electric-lime primary accent (`#d8ff3e`), with per-era accents (tangerine, gold, violet/spring, cyan, lime) used in the hero and trail.
- Interactive digital-product / experimental environment language rather than a specimen cabinet or editorial publication. Avoid generic gradients, glassmorphism, fake OS desktops, endless terminal decoration, dashboards of cards and purposeless animation.
- Self-hosted fonts via Fontsource: **Bricolage Grotesque Variable** (display), **Instrument Sans Variable** (body/UI), **JetBrains Mono Variable** (labels/code).
- No portrait photography; identity is carried by type, the `BrandMark.astro` mark and the hero flow.
- Tokens, prose, utilities, reveal and reduced-motion rules live in `src/styles/global.css`.

### Pages and routes

- `/` — Throughline hero, four selected case studies, capabilities, the live Linux machine section, trail CTA, contact footer.
- `/work/` — JS-enhanced capability filter over six case studies, plus the grouped 39-item public trail archive.
- `/work/[slug]/` — case study hero, real cover media, sticky facts, Markdown prose, next-project band.
- `/machine/` — dedicated page for the live Linux machine.
- `/about/` — practical capabilities with evidence links ("What can I bring to your next software project?"), stack, four principles, talks, contact.
- `/404.html`.
- Journal was not present in the first Throughline pass; it is now part of the information architecture and must remain editorially distinct from Work.

### Signature experiences

- `Throughline.svelte` + `src/lib/throughline.ts` — home hero canvas of flowing strands across five GitHub-evidenced eras (2013–14, 2015–17, 2018–20, 2023–24, 2026). Era tabs tween palette/flow parameters; pointer proximity bends the field; pause/play; pauses off-screen and when hidden; DPR capped at 2; static start under reduced-motion; build-time SVG fallback. Not based on connected nodes and not tied to one project.
- `LinuxMachine.svelte` — opt-in **genuine** x86 Linux guest (Buildroot, kernel 2.6.34.14) via v86 (WebAssembly, BSD-2-Clause). Headless serial-console mode (no VGA output shown); stamped ~8.15 MB runtime under `public/machine/` loaded only after the visitor presses Boot; 32 MB guest RAM; no network adapter; own accessible `<input>` sends commands via `serial0_send`; serial text filtered of ANSI/control codes into a styled `<pre>`; command history and guide chips; Restart/Stop; 30 s boot timeout; static transcript fallback. Known compromises: serial console only, x86 emulation can be slow on phones, needs a keyboard for input, headless Chrome verified only.

### Supporting interactions

- `CommandIndex.svelte` — global ⌘/Ctrl+K palette searching pages, case studies, eras and all 39 trail entries from build-time data; keyboard navigation; no AI chatbot.
- `ProjectVideo.svelte` — real Palm Blasters gameplay capture (webm/mp4 + poster) with muted loop only when motion is allowed and a pause/play toggle; native controls and no autoplay under reduced motion.
- `WorkCard.astro` — real image/video covers or explicit typographic covers when no authentic visual exists.
- `/work/` capability filter — inline progressive-enhancement script with `aria-pressed` and polite count; hidden without JS.
- `LocalTime.svelte` — Panamá local time in footer/About with static fallback.
- Mobile navigation is a native `<details>`/`<summary>` drawer so it works without JS.

### Content and evidence

- Six real case studies in `src/content/work/`: HANJI, C. Elegans Pet, Palm Blasters, Rust Web Browser, Telos Genomics, Celeste for Omalauncher. All facts come from public repos, release pages, live sites and real media; HANJI's 2026 rewrite is 368 commits on the legacy MDWriter codebase, release `26.12.2`; C. Elegans Pet uses the real `preview.png` and open-source plugin framing; Palm Blasters uses the real GIF re-encoded; Rust Web Browser and Celeste use typographic covers rather than fabricated screenshots.
- `src/data/journey.ts` — five journey eras and 39 grouped public trail entries compiled from GitHub repository metadata (as of December 2026). Telos Genomics is explicitly noted as research outside the public GitHub trail.
- Real media in `public/media/`; social card `public/og.png` (1200×630) with reproducible v2 source `design/og-card.html`; favicon `public/favicon.svg`.
- Schema lives in `src/content.config.ts`; authoring fields are documented in `README.md`.

### Deliberately not in v2

- No AI chatbot or AI site assistant.
- No WebGL or 3D scene (canvas 2D + SVG only).
- No comments, RSS or server-side publishing yet. Comments would require a server-capable deployment plus authentication and database configuration.
- No analytics, CMS, comments, newsletter, search backend, or deployment workflow.
- No merge into `master`, publish, or production cutover.

## Open questions and future ideas (not approved)

- Is **Throughline** the direction to commit to and refine? Does the live Linux machine earn its place, or should it be simplified/framed differently?
- Replace or expand the public trail when repositories change; decide whether more case studies (e.g. HANJI legacy MDWriter history) deserve dedicated treatment.
- Journal entries must always be genuine writing; the empty state is preferable to seeded or fabricated posts.
- Consider a curated-content AI assistant only if it answers strictly from verified site content and adds real value; not approved.
- Consider WebGL/generative evolution of Throughline; current canvas 2D implementation should stay performant and accessible first.
- Add sitemap, robots, JSON-LD, per-project OG images, an npm script for OG generation, and CI (build + link/a11y checks).
- Verify the machine on real mobile devices and in Firefox/Safari; decide whether a VGA view or curated guest image is worthwhile.
- Deployment workflow and production cutover remain undecided.

## Current phase

**Phase 2 — v2 "Throughline" built and verified in headless Chrome (awaiting owner review).**

Done:
- Replaced v1 art direction, hero and project plates with Throughline, real media, six case studies and the public trail.
- Kept the Journal collection empty rather than manufacturing writing; its index and article template are generated from Markdown.
- Implemented and verified the opt-in v86 Linux machine, Work filter, command palette, reduced-motion and no-JS fallbacks.
- Production build (11 pages), route sweep at desktop/mobile, axe-core 0 violations across all routes at 1280 and 390 px, keyboard/link checks and README/AGENTS documentation.
- v2 committed on `redesign/astro-svelte`.

Next:
- Owner review of direction, copy and interaction choices.
- Real-device/Safari/Firefox pass when possible; decide on open questions above.
- Deployment/cutover planning only when explicitly asked.
