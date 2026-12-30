---
title: "An index that breathes"
description: "Design notes on rebuilding this site as a specimen cabinet: ink and paper, one living network, and a strong opinion about what not to automate."
pubDate: 2026-12-30
tags: ["design", "meta"]
placeholder: true
---

This site is meant to do three things at once: act as a portfolio, work as a publication, and leave enough room to be a bit strange. Most personal sites pick one and apologise for the other two. I wanted the first version to feel like a single object — an index of things built, kept in a dark room with a lamp over it.

## Ink, paper, signal

The visual system is deliberately small. A near-black ground, a warm paper white, one vermilion accent for anything alive, and hairline rules to hold the grid together. Display type is Bodoni Moda, because a didone carries editorial authority without needing to shout. Labels and data sit in IBM Plex Mono. Space Grotesk handles the working text, and the journal is set in Newsreader, where reading comfort matters more than attitude.

Each project gets its own colour temperature — washi for HANJI, deep teal for Telos, arcade purple for Palm Blasters, acid green for the worm — but only inside its own specimen plate. The index itself stays monochrome so the work can bring the colour.

## One living thing

The signature is the network in the hero: 302 points, wired loosely after the connectome of *C. elegans*, firing small signals along its edges. It is not a background video or a particle cloud. It is drawn in Canvas 2D from a deterministic layout, it reacts when you move the pointer over it and fires harder when you click, and it can be paused.

Progressive enhancement decided the implementation:

- Without JavaScript, the same layout is rendered as a static inline SVG.
- With `prefers-reduced-motion`, the organism renders as a still frame and waits for you to ask for motion.
- It stops drawing when it scrolls out of view or the tab is hidden.
- A rendered SVG fallback sits beneath the canvas, so there is never a blank box.

## What I chose not to build

The obvious move in 2026 is to bolt a chatbot onto the portfolio and call it an AI experience. I skipped it. An assistant that answers from a dozen pages of curated text is mostly a slower search box with a confidence problem.

Instead, the site has an **Index**: a command-palette-style navigator available from the header or with `Ctrl/⌘ K`. It searches every page, case study and journal entry using data compiled at build time, works with the keyboard, and is honest about what it knows. The terminal flavour is there because I like technical interfaces, not because a terminal should replace the navigation.

> A tool should make the site easier to read. If it only makes the demo reel longer, it is decoration.

## The journal is a filesystem

Posts are Markdown files in a content collection with a typed schema. Drafts stay out of the build. Reading time is computed from the body. An RSS feed is generated from the same source. The entries currently published are **sample entries** — written to demonstrate the format and clearly marked as placeholders until real notes replace them.

The journal will only be a first-class part of the site if publishing stays cheap. Adding a post should mean writing a file, not opening a dashboard.

## What comes next

This is a first version, and it should stay a little unfinished. The next step is not more effects. It is evidence: real notes from ongoing projects, a sharper archive as the journal grows, and new specimen plates for future experiments. The index can breathe; the rest can stay quiet.
