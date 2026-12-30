---
title: "HANJI"
tagline: "A local, keyboard-first Markdown editor for people who love to write."
summary: "A desktop writing application where the plain-text source stays visible, the preview keeps pace, and every document remains a file on your machine."
order: 1
kind: "Desktop software"
role: "Product design, interface and application engineering"
context: "Independent product"
status: "Free & open source · Linux · v26.12"
stack: ["Tauri 2", "Svelte 5", "CodeMirror 6", "TypeScript", "Rust"]
world: "hanji"
accent: "#c8452a"
keywords:
  - "markdown editor"
  - "writing tool"
  - "notes"
  - "desktop app"
  - "Linux"
  - "Tauri"
  - "washi"
links:
  - label: "Visit the HANJI site"
    href: "https://kurai021.github.io/HANJI/"
    primary: true
  - label: "Source on GitHub"
    href: "https://github.com/kurai021/HANJI"
  - label: "Latest release"
    href: "https://github.com/kurai021/HANJI/releases/latest"
---

## Overview

HANJI is a Markdown editor for Linux, built around a simple idea: writing should feel natural, and your words should remain yours. Markdown source stays at the heart of the experience with a live reading view beside it — no hidden document structure, no heavyweight workspace, and no lock-in.

It is an independent product that spans the whole lifecycle: product thinking, interface design, application architecture, desktop integration, packaging, and distribution. It is free and open source under the Apache-2.0 license.

## The idea

Most writing tools ask you to choose. Either you edit raw Markdown in a sparse text box, or you work inside a rendered document that hides the source. HANJI keeps both in view: the source stays visible and remains the source of truth, while the preview keeps pace with tables, task lists, math, Mermaid diagrams, and syntax-highlighted code.

The same restraint applies to the surrounding application. Quick Open finds a document in a few keystrokes. A command palette, conventional shortcuts, and configurable keybindings keep the hands on the keyboard. And the files stay ordinary `.md` files in a folder you choose.

## What is inside

- **Source-first editing with live preview** — GFM, tables, task lists, emoji, math, Mermaid, and syntax highlighting.
- **File management** — tabs, a local file tree, recent files, and Quick Open.
- **Writing modes** — Normal, Zen, Focus, and Typewriter, plus independent split or editor-only layouts.
- **Typography and atmosphere** — bundled offline typefaces with independent editor and preview choices, and two appearances: Washi, a warm paper-like space, and Graphite, a matte dark one.
- **Editing tools** — search and replace with regular expressions, an outline for long pieces, optional spellcheck, and export to self-contained HTML or system Print / Save as PDF.
- **Document safety** — unsaved-change protection, external file change detection, atomic session snapshots, and recovery with cursor and selection restoration.

## How it is built

HANJI is a Tauri 2 application: a Rust-backed desktop shell around a Svelte 5 and CodeMirror 6 interface written in TypeScript. It ships for Linux on x86_64 and ARM64 as an AppImage and a `.deb` package.

Keeping the app local-first is an architectural decision, not a tagline. Documents never need to leave the machine to be edited, previewed, or exported, and the bundled typography works offline.

## Notes

The project site includes a small in-browser Markdown demo. It is a web toy that shows the idea; the desktop application is HANJI. You can download the latest Linux build from GitHub.
