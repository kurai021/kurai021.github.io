---
title: "Palm Blasters"
tagline: "A 2013 arcade game rebuilt for the browser — your body is the controller."
summary: "Your webcam silhouette becomes a pixel avatar. Move your hands, reach for the blue alien, and play without a controller, a keyboard, or an install."
order: 3
kind: "Game & deployment experiment"
role: "Game design, frontend engineering and deployment"
context: "Independent project, originally created for Node Knockout 2013"
status: "Playable in the browser · webcam required"
stack: ["TypeScript", "Canvas", "getUserMedia", "MediaPipe", "Vite", "Node.js", "SQLite", "WebSockets", "Docker"]
world: "palm"
accent: "#a77bff"
keywords:
  - "game"
  - "webcam"
  - "arcade"
  - "body controller"
  - "MediaPipe"
  - "play"
  - "arcade game"
links:
  - label: "Play Palm Blasters"
    href: "https://palm-blasters.up.railway.app/"
    primary: true
  - label: "Source on GitHub"
    href: "https://github.com/kurai021/Palm-Blasters"
---

## Overview

Palm Blasters began as a 2013 Node Knockout arcade game. Years later it was rebuilt with modern web standards: no controller, no keyboard, no installation. Your webcam captures your silhouette as a pixel grid, and your body becomes the controller.

You stand in front of the camera, keep your head below the green line, and reach up to touch the blue alien before it slips away. When only a few aliens remain, it starts jumping between survivors.

## How it plays

- **Classic** — survive ten rounds and clear the waves.
- **Time attack** — score as many points as you can in ninety seconds.
- **Power-ups** — hold a tracked hand over a lateral power-up for 250 ms to collect it.
- **Combo and leaderboard** — chain hits for a multiplier, then put a name on the shared board.

## Why it is an interesting build

The premise is physical, which makes the engineering constraints unusually concrete. The game has to feel fair at webcam speed, with latency the player can feel in their arms.

Two decisions shaped the rebuild:

**The camera stays local.** Video never leaves the browser. Only frame differences are processed to build the motion grid, and hand tracking runs locally with a pinned MediaPipe model served from the app itself. Privacy is an architectural constraint, not a settings toggle.

**The backend is small on purpose.** The leaderboard is a Node server using the built-in SQLite module, with WebSocket broadcasts for live updates. The deployment is a single Docker image with a mounted volume and a health check — designed to stay simple enough to run on one replica.

## Notes

Rebuilding an old idea is a useful exercise in honesty: some parts age badly, and some ideas were better than the tools available at the time. The body-as-controller idea was worth a second attempt. The live version needs a camera and a secure connection; the miniature on this page is only a mouse-and-keyboard sketch.
