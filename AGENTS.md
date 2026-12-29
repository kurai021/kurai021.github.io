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
2. Work incrementally. The current task is a scaffold, not a full visual redesign.
3. When a decision is unresolved, present a small number of evidence-based alternatives rather than silently choosing a permanent direction.
4. Distinguish confirmed decisions from hypotheses and experiments in documentation and code comments.
5. Keep this document updated when the owner explicitly confirms a meaningful direction or constraint. Do not fill it with every temporary idea.
6. Prefer small, reviewable commits with descriptive messages.
7. Do not merge this redesign branch into `master` unless explicitly asked.

## Current phase

**Phase 0 — foundation only.**

Expected scope:
- Astro project scaffold.
- Svelte 5 integration.
- Minimal example proving that Svelte hydration works.
- Markdown journal collection and basic routes.
- Root-level `AGENTS.md` containing the evolving brief.

Not in scope yet:
- Final visual identity or design system.
- Awwwards-style home page.
- WebGL, WASM, AI assistant, or advanced motion implementation.
- Final copy, portrait, or project case studies.
- Deployment workflow or production cutover.
