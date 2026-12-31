---
title: Rust Web Browser
tagline: A graphical web browser written from scratch in Rust — network, HTML, CSS, layout, paint, JavaScript VM and shell.
summary: A phased, single-author systems project that owns every layer between a URL and pixels. The repository is currently at Phase 9, with 12 Rust crates, a sealed design plan and an in-progress language runtime.
order: 4
kind: Systems project
role: Architecture, Rust engineering, rendering and JavaScript VM
status: In development · Phase 9
years: "2026"
stack: [Rust, wgpu, HTML, CSS, JavaScript VM, Cargo workspace]
capabilities: [systems]
keywords: [browser, rust, javascript engine, bytecode vm, html parser, css engine, layout, paint, wgpu, systems, from scratch]
links:
  - label: Source on GitHub
    href: https://github.com/kurai021/rust_web_browser
    primary: true
  - label: Engineering plan
    href: https://github.com/kurai021/rust_web_browser/tree/main/plan
accent: '#ff7a3d'
cover:
  type: type
  eyebrow: Cargo workspace · 12 crates · Phase 9
  lines:
    - adblock
    - css
    - dom_bindings
    - html
    - js
    - layout
    - net
    - paint
    - profile
    - shell
    - test_utils
    - web_api
  footnote: The twelve crates listed in the repository’s browser workspace, in alphabetical order.
---

Most of the web is rendered by a handful of engines that took decades and thousands of people to build. Rust Web Browser is not trying to replace them. It is an exercise in owning the entire path from bytes on a socket to pixels on a screen — and finding out how each layer actually works by building a small, honest version of it.

The project is a Cargo workspace with **twelve crates** and a written engineering plan. Its author calls it “just a basic web browser built from scratch”; the README describes the current state as **Phase 9 — Tabs, sessions and downloads**, reached in a sequence of focused commits through October 2026.

## What exists so far

- **Network and HTML.** HTTPS and an HTML parsing engine that feeds a structured article view before full styled rendering.
- **CSS and layout.** A CSS engine and nested block/inline flow layout, with shaped text, generated content and asynchronous PNG, JPEG, GIF, WebP and SVG images.
- **Paint and shell.** A backend-independent display list drives wgpu (Vulkan/GL) with a software fallback. Page layout, glyph preparation and image decoding run on worker threads; scrolling and pinch or Ctrl+wheel zoom adjust layer offsets and scale without a re-layout. Resizing re-evaluates CSS and queues a fresh flow layout, discarding obsolete revisions.
- **JavaScript.** An owned bytecode VM with a bounded, modern-language parser: Promises, async/await, generators, modules, collections, Symbol, BigInt, Proxy/Reflect, structured clone and a tracing garbage collector. A retained AST path stays available as a test oracle.
- **DOM bindings.** Selectors, mutation, inline CSSOM, events and web APIs connect the engine to the runtime.
- **Surrounding work.** Ad blocking, profiles, a test utility crate and an explicit security chapter in the plan.

## Why it is worth showing

The throughline of this site runs from 2013 browser experiments to a 2026 browser engine. Building one’s own JavaScript VM, layout engine and compositor is the clearest way to understand the platform everything else runs on — and to make better decisions in the applications built on top of it, whether that is a Markdown editor, a game or a plugin.

There is deliberately no product screenshot on this page. The repository is an engineering project in motion, not a finished browser; the real artefacts are the code, the sealed plan and the crate map above.

## Status

- **Phase 9** as documented in the repository README: tabs, sessions and downloads.
- **Scale:** 12 crates; a sealed theoretical framework (v1.2) covering vision, architecture, networking, parsing, layout, the JS engine, security, testing and a phase roadmap.
- **Source:** [github.com/kurai021/rust_web_browser](https://github.com/kurai021/rust_web_browser).
