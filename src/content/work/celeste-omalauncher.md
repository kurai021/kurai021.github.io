---
title: Celeste for Omalauncher
tagline: Celeste Classic as a full-screen, offline launcher app — with no webview, no PNGs and no terminal.
summary: A C renderer runs Celeste Classic at 30 fps and writes a 128×128 character grid to a file; an Omalauncher OWL app draws those characters as pixel-aligned squares. The README doubles as a field report on the launcher’s input constraints.
order: 6
kind: Launcher port
role: C renderer, OWL app, input and audio plumbing
status: Working · installable from source
years: "2026"
stack: [C, OWL, QML Canvas, PulseAudio, gcc]
capabilities: [systems, desktop]
keywords: [celeste, pico-8, omalauncher, owl, c, renderer, linux, omarchy, game, character grid, pulseaudio]
links:
  - label: Source on GitHub
    href: https://github.com/kurai021/celeste-omalauncher
    primary: true
accent: '#ff6b9d'
cover:
  type: type
  eyebrow: 128 × 128 characters · 30 fps · no webview
  lines:
    - celeste.owl
    - celeste-owl (C)
    - frame.txt
    - PICO-8 palette
  footnote: The launcher app, its native renderer, the live frame file and the 16-colour palette that connect them.
---

Celeste Classic — Maddy Thorson and Noel Berry’s tiny, brutal platformer — runs on the Omarchy Launcher as an ordinary `.owl` app. What makes the port interesting is everything it refuses to use: there is no webview, no image files and no terminal. The game is a native C process and the launcher is a drawing surface.

## How it works

1. **A native renderer runs the game.** `celeste-owl`, compiled from C with gcc, runs Celeste Classic at 30 fps, including music and sound effects.
2. **It draws with characters.** Thirty times a second it writes a **128×128 character grid** to a live state file, `frame.txt`: one character per pixel, using the 16-colour PICO-8 palette. The first line also carries the pause flag.
3. **The app reads the file and draws it.** The `.owl` app reads `frame.txt` with `file()` and calls `sprite(rows, 0, 0, W / 128, palette: C)`. Every character becomes a screen-pixel-aligned square — no PNG decoding, no blurry scaling.
4. **Input travels back as a small text protocol.** A single `onTouch` control panel reads every finger and writes a six-bit input mask (left, right, up, down, jump, dash) to an input file when it changes; Pause and Reset are detected from where a finger starts.
5. **Audio is direct.** Music and effects play through `paplay` as child processes, so they die with the renderer when the app closes.

The on-screen controls are a virtual stick on the left, Jump and Dash together on the right, and Pause and Reset beneath them. The stick uses hysteresis — engaging at 26 dp and releasing at 12 dp — so it does not flicker at the edge. An fps counter sits in the top corner.

## What the launcher taught back

The repository’s README is part porting guide, part hardware-style errata sheet. Building a real-time game exposed constraints that are easy to miss from a settings panel:

- Multi-touch reports finger positions but not pointer identity or edge events, so a missed release can leave a bit stuck; the app treats each mask as authoritative and the renderer auto-releases after 600 ms.
- A tap can be shorter than one 33 ms frame, so the renderer polls input every 4 ms between frames and holds every press for at least 120 ms.
- Per-node press and release handlers did not combine reliably for Jump + Dash; one `onTouch` over the control canvas with manual hit rectangles is the working compromise.
- Android-style edge gestures steal touches near the border, so the stick centre moved inward.
- `last(header)` returns the whole line rather than its last character, and `owl-check` had no preview for Terminal apps — hence the Canvas path.
- The main remaining lag is that input still goes through a shell command per state change; a native pointer/key API in OWL would remove it.

## Status

- **Working prototype** with a documented install script (`sh install.sh`) that copies the app, sources, headers and audio into place, builds the binary and runs `owl-check`.
- **Requirements:** an Arch-based Omarchy system with gcc and the usual build tools; the app declares PulseAudio as a pacman dependency.
- **Source and full write-up:** [github.com/kurai021/celeste-omalauncher](https://github.com/kurai021/celeste-omalauncher).
