---
title: HANJI
tagline: A local, source-first Markdown editor for people who love to write.
summary: A desktop Markdown editor for Linux, started in 2015 as MDWriter and rebuilt from scratch in 2026 on Tauri 2, Svelte 5 and CodeMirror 6.
order: 1
kind: Desktop product
role: Product design, application engineering, packaging and release
status: Active · release 26.12.2
years: 2015 — 2026
stack: [Tauri 2, Svelte 5, CodeMirror 6, TypeScript, Rust]
capabilities: [product, desktop]
keywords: [markdown, editor, writing, tauri, codemirror, svelte, linux, appimage, deb, mdiwriter, spellbook, zen, typewriter]
links:
  - label: Source on GitHub
    href: https://github.com/kurai021/HANJI
    primary: true
  - label: HANJI website
    href: https://kurai021.github.io/HANJI/
  - label: Release 26.12.2
    href: https://github.com/kurai021/HANJI/releases/latest
accent: '#ffb35c'
cover:
  type: image
  src: /media/hanji-writing-space-light.webp
  alt: HANJI in its light Washi theme, with a Markdown writing journal on the left and its live reading preview on the right.
  fit: contain
  tone: warm
---

HANJI is a Markdown editor built around a simple position: writing should feel natural, and your words should stay yours. Markdown source stays visible and remains the source of truth, with a live reading preview beside it. No hidden document structure, no heavyweight workspace.

It is a real, installable Linux application: open source under Apache-2.0, packaged as AppImage and `.deb` for x86_64 and ARM64, with **26.12.2** as the current release.

## From MDWriter to HANJI

The project is not new. The first commit landed in **March 2015** as MDWriter, a NW.js/JavaScript editor. Through 2016 and 2018 it grew themes, MathJax and Mermaid previews, PDF export and a material-design pass. That history is still in the repository, preserved under the `legacy-nwjs-18.09.1` tag.

In **December 2026** the application was rebuilt from the ground up: 368 commits in a single month replaced the legacy NW.js shell with a Tauri 2 + Svelte 5 + TypeScript application, added CodeMirror 6, a central command registry with contextual keymaps, a typed native platform adapter, and shared Markdown acceptance fixtures. The rewrite shipped as 26.12.2 on 27 December 2026.

## What it does

- **Source-first editing** — Markdown stays visible; the preview follows alongside.
- **Live preview** — GitHub Flavored Markdown, tables, task lists, math, Mermaid diagrams and syntax highlighting.
- **Files without a database** — tabs, a local file tree, recent files and Quick Open.
- **Writing modes** — Normal, Zen, Focus and Typewriter, plus editor-only or split layouts.
- **Typography** — curated offline typefaces with independent, persistent choices for the editor and the preview.
- **Keyboard-first workflow** — command palette, conventional keybindings and configurable shortcuts.
- **Document safety** — unsaved-change protection, external file-change detection, atomic session snapshots and recovery with cursor and selection restored.
- **Output** — self-contained HTML export and system Print / Save as PDF, plus an optional spellchecker called Spellbook.

## What was worth getting right

The interesting engineering in a writing tool is mostly restraint. The editor has to be fast and predictable at the keyboard, the preview has to keep pace without taking over, and the file layer has to be boring in the best sense: detect changes made elsewhere, never lose an unfinished sentence, and bring the cursor back where it belonged.

The Tauri rewrite made those guarantees a first-class architecture rather than a patch on an old shell. The public docs record the design system, architecture decisions, keyboard modes, quality contracts and release acceptance alongside the code.

<figure class="shot">
  <img src="/media/hanji-writing-details.webp" alt="HANJI preview showing a formatted table, an equation, a Mermaid diagram and a task list." width="1230" height="1030" loading="lazy" decoding="async" />
  <figcaption>Markdown that needs more than paragraphs — a table, an equation, a Mermaid diagram and a task list, rendered in the live preview.</figcaption>
</figure>

<figure class="shot">
  <img src="/media/hanji-local-files.webp" alt="HANJI with its local file tree open, showing a documents folder with a journal, a chapter and reading notes." width="1230" height="1030" loading="lazy" decoding="async" />
  <figcaption>The local file tree: ordinary Markdown files in an ordinary folder, with no proprietary workspace.</figcaption>
</figure>

<figure class="shot">
  <img src="/media/hanji-appearance-dark.webp" alt="HANJI's Appearance preferences in the Graphite theme, with the dark option selected." width="1230" height="1030" loading="lazy" decoding="async" />
  <figcaption>Appearance settings in the Graphite theme.</figcaption>
</figure>

## Status

- **Current release:** 26.12.2, published 27 December 2026; Linux AppImage and `.deb` for x86_64 and ARM64.
- **License:** Apache-2.0.
- **Source:** [github.com/kurai021/HANJI](https://github.com/kurai021/HANJI) — screenshots on this page come from the project's public website.
