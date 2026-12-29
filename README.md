# Personal website

A new foundation for [kurai021.github.io](https://kurai021.github.io), built with Astro and Svelte.

This branch starts with a deliberately small scaffold. Visual direction, information architecture, and interactive experiences will be developed incrementally.

## Requirements

- Node.js 22.22.0 or newer
- npm

## Development

```sh
npm install
npm run dev
```

## Build

```sh
npm run build
npm run preview
```

## Content

Journal entries live in `src/content/journal/` as Markdown files. The collection schema is defined in `src/content.config.ts`.

A post requires:

```yaml
---
title: "Post title"
description: "A short summary."
pubDate: 2026-12-28
draft: true
tags: []
---
```

Set `draft: false` (or omit the field) to include a post in the generated journal.

## Project guidance

Read [AGENTS.md](./AGENTS.md) before making substantial changes. It records the current intent, constraints, open questions, and the gradual design-development path.
