---
title: "The case for visible Markdown"
description: "Notes from HANJI on source-first writing, calm defaults, and why the plain-text document underneath the page is worth keeping in sight."
pubDate: 2026-11-27
tags: ["products", "design"]
placeholder: true
---

HANJI began with a small irritation: most Markdown editors are either a bare text area with a preview bolted beside it, or a rendered document that quietly hides the Markdown you are actually writing. Convenient, both of them — and both a little patronising about what a writer wants to see.

## Two views, one document

The decision at the centre of HANJI is that the source stays visible while the reading view keeps pace beside it. Not as a debug panel. As the document itself.

This sounds like a layout choice. It is really a statement about ownership. Markdown is plain text; it can be read, diffed, searched and kept forever. When the editor hides that, the writer starts to think of the document as belonging to the application. Keeping the source on screen makes the opposite clear: the file is the truth, and the preview is a courtesy.

> No mode switching. No hidden document structure. Just a focused place for the next sentence.

## Keyboard first, not keyboard only

Quick Open is the feature I use most. A few letters, Enter, and the chapter is open. The command palette, conventional shortcuts, and configurable keybindings follow the same logic: the mouse should be optional whenever the hand is already on the keyboard.

The point is not speed for its own sake. It is that small interruptions — reaching for a menu, hunting for a tab — cost more attention than they seem to. Removing them is one of the kindest things a writing tool can do.

## Defaults are the product

A few choices in HANJI were made by asking what a writer should not have to think about:

- **Files are ordinary files.** Open a folder, write Markdown, keep everything where you can find it.
- **Typography works offline.** Bundled editor and reading faces, chosen independently and remembered between sessions.
- **Atmosphere is a preference, not a brand.** Washi is a warm paper-like space; Graphite is matte and dark. System, light or dark.
- **Writing modes are mutually exclusive.** Normal, Zen, Focus, Typewriter — pick the one the moment needs and leave the others out of the way.
- **Safety nets are quiet.** Unsaved-change protection, external-change detection, and session snapshots exist so that a crash is an annoyance, not a loss.

## Craft as restraint

The hardest part of building a writing tool is believing that the interface should get out of the way. Every feature wants a button. Every button wants a toolbar. HANJI is at its best when it feels like a quiet room with good light and your documents within reach.

It is also, honestly, still a product in motion. It ships for Linux today, with a small web demo on its site that only demonstrates the idea. The desktop application is where the real work happens — and the next round of improvements will come from using it, not from a feature list.
