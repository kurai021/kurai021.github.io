---
title: "Your body is the controller"
description: "Rebuilding a 2013 webcam arcade game with modern web standards, and what a decade of browser APIs changes about an old idea."
pubDate: 2026-10-09
tags: ["games", "web"]
placeholder: true
---

Palm Blasters was first built for Node Knockout in 2013, back when getting a webcam stream into a browser felt like a magic trick. The pitch was simple: your silhouette becomes a pixel grid, you move your hands in front of the camera, and you smash the blue alien. Your body is the controller.

Years later I rebuilt it. The idea held up better than the implementation did.

## What changed

The modern version does not need plugins or a controller. It uses standard browser APIs and a small server:

- `getUserMedia` brings the camera stream in, and frame differences become the motion grid.
- MediaPipe hand tracking runs locally in the browser, served from the app's own assets.
- A Canvas renderer draws the pixel world, power-ups, combos and hit effects.
- A Node server with SQLite and WebSockets keeps a live leaderboard.
- A single Docker image ships the whole thing.

The interesting part is how much of the experience is a negotiation with physics. A webcam has latency. A player's arm gets tired. The original game was fun because reaching for something on screen felt slightly ridiculous, and the rebuild had to protect that feeling rather than smooth it away.

## Privacy as an architecture decision

The camera is the one sensor people are right to be suspicious of, so the rule is simple: video never leaves the browser. Only frame differences are processed locally to build the motion grid, and the hand-tracking model is pinned and self-hosted. The server only ever sees scores and names.

That constraint shapes the deployment too. One replica, one volume, one health check. Small systems are easier to reason about, and easier to trust.

## The point of a remake

Rebuilding old work is a good calibration exercise. Some of the 2013 code was a product of its time, but the idea — a game you play with your whole body, in a browser tab, with no install — was better than the tools available to build it.

The new version is playable at [palm-blasters.up.railway.app](https://palm-blasters.up.railway.app/). It needs a webcam and a secure connection. The miniature on this site is only a mouse-and-keyboard sketch — the real thing is waiting for your hands.
