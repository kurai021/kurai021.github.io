---
title: Palm Blasters
tagline: Your body is the controller. An EyeToy-inspired arcade game played through the webcam.
summary: First built for Node Knockout in 2013 and rebuilt for the modern web in 2026 — a webcam silhouette game with local hand tracking, live leaderboards and a surprisingly principled approach to privacy.
order: 3
kind: Body-controlled game
role: Game design, real-time client, server and deployment
status: Live · playable in the browser
years: "2013 · rebuilt 2026"
stack: [TypeScript, Vite, Fastify, Node.js, SQLite, WebSockets, MediaPipe]
capabilities: [interaction, product]
keywords: [game, webcam, eyetoy, mediapipe, hand tracking, websocket, sqlite, railway, node knockout, realtime, arcade]
links:
  - label: Play Palm Blasters
    href: https://palm-blasters.up.railway.app/
    primary: true
  - label: Source on GitHub
    href: https://github.com/kurai021/Palm-Blasters
  - label: Original gameplay GIF
    href: https://github.com/kurai021/Palm-Blasters/blob/master/palm_blasters.gif
accent: '#b18cff'
cover:
  type: video
  src: /media/palm-blasters.webm
  srcMp4: /media/palm-blasters.mp4
  poster: /media/palm-blasters-poster.webp
  alt: Gameplay capture of Palm Blasters — a player's purple webcam silhouette reaches toward blue and white aliens.
---

Palm Blasters started in **November 2013** as a Node Knockout project: an arcade game in the spirit of Sony’s EyeToy, where the webcam watches your silhouette and turns your body into the controller. In 2026 it was rebuilt from the ground up for modern browsers — same idea, new stack, and a lot more care for how it behaves at the edges.

There is no controller and no install. You open the page, allow the camera, and move.

## How to play

1. Enter a name and pick a mode.
2. Keep your head below the green line.
3. Move your hands in front of the camera — your movement appears in purple.
4. Reach out and touch the blue alien to score. When it breaks, another alien becomes the target.
5. When five or fewer aliens remain, the blue alien starts jumping between survivors.
6. Hold a tracked hand over a lateral power-up for 250 ms to collect it.

Modes are **Classic** (ten rounds, like the original) and **Time attack** (ninety seconds, with rewards drawn from a shared fifteen-second bonus budget so a run cannot continue forever). Power-ups are Freeze, Double, Pulse and Time +3; consecutive blue hits within four seconds build a combo from ×1 to ×4; from wave three onward, modifiers such as Drift, Restless Blue, Scattered and Bonus rotate in.

## Under the hood

The 2026 rebuild is a small, working real-time system rather than a demo page:

- **Client:** Vite + TypeScript. Webcam frames never leave the browser; only frame differences are processed into the motion grid.
- **Local hand tracking:** MediaPipe Tasks Vision runs locally, with its model and WASM runtime served by the app itself. The version is pinned to 0.10.21 specifically because later releases include usage telemetry with no opt-out; the pinned release does not contain that endpoint.
- **Input modes:** hand tracking lets only tracked palm and fingertip positions destroy aliens; Classic silhouette mode keeps the original motion-grid collision as a fallback and comparison. If the model is unavailable, the game falls back to silhouette mode and says so.
- **Server:** Fastify on Node with SQLite for the leaderboard and WebSockets for live score updates. If the server is unreachable, the local game still works.
- **Deployment:** Docker on Railway with a mounted volume for the database, plus a CI workflow that runs type checks, unit tests, the production build and `npm audit`.
- **Sound:** chiptune and electronic tracks by Kevin MacLeod (CC BY 4.0), with full credits in `MUSIC.md`. Audio waits for the first interaction, as browsers require.

The gameplay clip above is the project’s own `palm_blasters.gif`, re-encoded for the web so it can play inline without a nine-megabyte download. The original GIF is kept in the repository.

## Status

- **Playable now** at [palm-blasters.up.railway.app](https://palm-blasters.up.railway.app/) (camera access needs HTTPS).
- **Source:** [github.com/kurai021/Palm-Blasters](https://github.com/kurai021/Palm-Blasters), MIT licensed.
- **History:** the original 2013 commits and the 2026 rebuild live in the same repository; the original code is preserved in commit `8a7633c`.
