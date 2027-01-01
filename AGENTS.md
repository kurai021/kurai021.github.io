# Agent guidance

## Project

This repository is the personal website of an independent software developer and product builder. The active redesign branch is `redesign/astro-svelte`; do not merge it into `master` or publish/cut over production unless the owner explicitly asks.

The current redesign is called **Throughline**. It is an interactive portfolio and a place for selected experiments and writing. The website should demonstrate product thinking and software craft through real work and purposeful interaction—not read like a conventional developer résumé, generic agency template, or blog that repeats the same personal positioning.

This is a living record of confirmed decisions and current implementation. Keep confirmed choices distinct from ideas that have not been approved.

## Confirmed direction

- **Throughline** is the current visual and interaction direction. The owner has reviewed the current local version and is happy with it for now. Treat it as the accepted working direction, while allowing future refinement when explicitly requested.
- The ambition is an authored, memorable software-product experience. Art direction and interaction can be expressive; usability, accessibility, performance and clarity remain non-negotiable.
- The site should foreground real products, experiments and durable artifacts. Never invent dates, achievements, users, metrics, clients, testimonials, outcomes or project status.
- The professional positioning is **independent software developer / product builder**, with full-stack experience and an interest in carrying ideas into working products.
- The site is English-language.
- The owner prefers focused, intentional changes. When asked to adjust one part, do not opportunistically redesign unrelated sections.

## Visual system

- Concept: **Throughline** — a dark, interactive digital environment, not a specimen cabinet or conventional editorial template.
- Core palette: carbon `#070908`, warm off-white `#f1f3e9`, electric lime `#d8ff3e`; the five journey eras use distinct tangerine, gold, violet, cyan and lime accents.
- Self-hosted variable fonts via Fontsource: Bricolage Grotesque for display, Instrument Sans for body/UI, JetBrains Mono for labels and code.
- No forced portrait photography. Identity is carried by typography, the brand mark and the visual language.
- Global tokens, typography, prose, reveal and reduced-motion rules live in `src/styles/global.css`.
- Avoid generic gradients, glassmorphism, fake OS desktops, decorative terminal clutter, dashboard-like card grids and animation without a purpose.

## Information architecture

Current routes and intent:

- `/` — Throughline hero, selected work, capabilities, journey teaser and contact.
- `/work/` — case-study index and grouped public project trail.
- `/work/[slug]/` — individual case studies.
- `/about/` — practical capabilities, stack, principles, talks and contact.
- `/journal/` and `/journal/[slug]/` — permanent Markdown publication for notes and essays.
- `/machine/` — dedicated page for the opt-in Linux machine.
- `/404.html` — not-found page.

The Journal is a permanent part of the site and remains separate in purpose from Work. It is file-based Markdown; do not add a CMS, database or server dependency without an explicit decision.

## Home and navigation constraints

- The owner has reviewed Home locally and currently likes it. Do not change the Home composition, hero, section order, interactions or visual treatment unless the owner requests a specific change.
- The selected Home projects were deliberately updated to feature HANJI, Telos Genomics, Palm Blasters and C. Elegans Pet. Do not reintroduce Rust Web Browser as a featured project without being asked.
- Do not reintroduce the removed black gap/overlay: the empty space was caused by the `detour-wipe` background in combination with `site-footer`'s top margin. Removing those properties resolved it.
- The Machine page/section is intentionally left alone for now. Do not redesign or expand it based on speculative ideas.

## Journey and project selections

The journey data is maintained in `src/data/journey.ts`. The five eras and their project selections are intentional; keep the selections and copy evidence-based.

Current confirmed chapter content:

1. **Make the browser do something unexpected**
   - TMGC-JS — “A Tamagotchi for Firefox OS”.
   - Palm Blasters — webcam-controlled arcade game, Node Knockout 2013.
   - FLISoL Workshop — Firefox OS and emerging Web APIs (2015).
   - The chapter describes experiments that pushed the browser beyond static pages and shared the possibilities of the open web.
2. **Move from experiments to products**
   - Animebot — community bot built for Amino (2018–22).
   - Yummyfind — recipe discovery and food recognition (2018–21).
   - LCD Lab Auction House — Solana storefront and auction for Stone Heads (2022), connected to Leo Caillard's work.
   - This chapter focuses on building for people and communities, not just technical experiments.
3. **Own more of the path from idea to release**
   - HANJI, C. Elegans Pet and Telos Genomics.
   - Telos Genomics replaces Rust Web Browser in this chapter's selection and has its own case study. It is research/proof-of-concept work, not a validated commercial or clinical product.

The chapter metadata currently labels the first era 2013–14 even though the FLISoL workshop entry is from 2015. This was left unchanged when the entry was added; do not silently change the range. Raise it only if a later edit makes chronology a specific concern.

The public trail is compiled from public GitHub repository metadata. Telos Genomics is not part of that public GitHub trail and is explicitly presented separately. Do not infer dates or outcomes beyond available evidence.

## Work and evidence

The six case studies currently cover:

- **HANJI** — local-first Markdown writing application; Tauri 2, Svelte 5, CodeMirror 6, TypeScript and Rust; Linux-first.
- **C. Elegans Pet** — Omarchy/Linux plugin based on the C. elegans connectome.
- **Palm Blasters** — webcam/hand-tracking arcade game, originally a Node Knockout 2013 project and rebuilt in 2026.
- **Rust Web Browser** — experimental browser project; do not present it as a finished or usable browser.
- **Telos Genomics** — open research and proof-of-concept work exploring structural signals in viral evolution. Be explicit about limitations; do not claim prospective validation, clinical utility, regulatory approval or demonstrated forecasting performance.
- **Celeste for Omalauncher** — C renderer writing a 128×128 character grid, drawn by an OWL app without a webview.

Use repository files, release artifacts, public project pages and supplied evidence as the source of truth. When a case study needs facts that are not available, ask rather than fabricate.

## Journal

- Entries live in `src/content/journal/*.md`; images live under `public/media/journal/`.
- The collection is static and file-based: no CMS, database, comments backend or publishing service.
- Three initial example/demo entries were added during the redesign: “Notes from the In-Between”, “A Field Guide to Small Tools” and “The Shape of a Long Walk”. Treat them as authored site content, not as a reason to populate the Journal with filler.
- Frontmatter schema and cover precedence are documented in `README.md`. Keep entries genuine; never manufacture personal experiences or claims.
- Comments from the previous blog were deliberately deferred. Porting them would require a server-capable deployment, authentication and a database; the old implementation also exposed commenter email addresses and needs a privacy/security review before reuse.

## Interactive experiences

- `Throughline.svelte` + `src/lib/throughline.ts`: Home hero canvas with flowing strands across five journey eras. Era selection changes palette/flow parameters; pointer proximity bends the field; pause/play; pauses off-screen and when the tab is hidden; DPR capped at 2; reduced-motion starts static; build-time SVG fallback.
- `LinuxMachine.svelte`: opt-in x86 Linux guest using v86/WebAssembly and a Buildroot image. Headless serial-console interface, no network adapter, 32 MB guest RAM, runtime assets loaded only after Boot, accessible command input, history and guide commands, Restart/Stop, timeout and static transcript fallback. This is an existing experiment, not a mandate to add more emulation features.
- `CommandIndex.svelte`: global ⌘/Ctrl+K palette for pages, case studies, eras and public trail entries.
- `ProjectVideo.svelte`: authentic Palm Blasters gameplay capture, with reduced-motion-aware playback and controls.
- `LocalTime.svelte`: Panamá local time with static fallback.
- Work capability filter: progressive enhancement; all case studies remain available without JavaScript.
- Mobile navigation uses native `<details>`/`<summary>`.

Do not add AI, WebGL/3D, emulated systems, new animation libraries or other large dependencies merely because they are technically possible. Each proposed experience needs a clear user purpose, a graceful fallback and explicit approval before implementation.

## Technical foundation

- Astro is the routing, content and static-rendering foundation.
- Svelte 5 is used for stateful, interactive experiences.
- TypeScript; static output by default.
- Prefer Markdown content collections for authored material.
- Keep dependencies purposeful and client bundles small.
- Mobile is a first-class experience, not a compressed desktop layout.
- Essential content and navigation must remain available without client-side JavaScript.

## Accessibility and quality

- Semantic HTML, keyboard access, visible focus, labelled controls and readable contrast.
- Respect `prefers-reduced-motion` and provide reduced-motion behavior for motion-heavy experiences.
- Optimize loading and interaction performance, especially on mobile and lower-powered devices.
- Avoid layout shifts and unnecessary JavaScript.
- Provide fallbacks for canvas and other optional browser capabilities.
- Re-run relevant checks after behavior changes. Never claim a build, test or browser check passed unless it was actually run.

## Deliberately deferred / not approved

- AI assistant or chatbot.
- WebGL/3D replacement for the current canvas hero.
- Journal comments, RSS, server-side publishing or migration of old comments.
- Analytics, CMS, newsletter or search backend.
- Deployment workflow, production cutover and merge into `master`.
- A larger WASM/Linux terminal experience or additional guest capabilities beyond the current opt-in machine.
- Real-device, Safari and Firefox verification remains a future task.

These are possibilities, not roadmap commitments. Do not implement them without an explicit request.

## Working method

1. Read this file and inspect the existing implementation before changing architecture or conventions.
2. Work on `redesign/astro-svelte` unless the owner says otherwise.
3. Make only the requested changes; preserve reviewed areas.
4. Separate confirmed decisions from hypotheses and experiments.
5. Keep this document updated when the owner confirms a meaningful direction or constraint.
6. Use small, reviewable commits with descriptive messages.
7. Do not merge the redesign branch into `master`, deploy it or perform a production cutover unless explicitly asked.
