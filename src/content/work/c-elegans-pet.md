---
title: "C. Elegans Pet"
tagline: "A virtual pet for Omarchy Linux, wired to the connectome of a nematode."
summary: "A bar-widget companion that simulates the nervous system of Caenorhabditis elegans. Touch it, feed it, and watch real neural circuits produce behaviour."
order: 4
kind: "Open-source plugin"
role: "Plugin design and engineering"
context: "Personal experiment for Omarchy Linux"
status: "Open source · GPL-3.0"
stack: ["QML", "Omarchy bar widget", "Celegans.js", "Connectome simulation", "JSON persistence"]
world: "worm"
accent: "#b6f05a"
keywords:
  - "worm"
  - "nematode"
  - "connectome"
  - "virtual pet"
  - "neuroscience"
  - "simulation"
  - "Omarchy"
links:
  - label: "Source on GitHub"
    href: "https://github.com/kurai021/celegans_omarchy_pet"
    primary: true
---

## Overview

C. Elegans Pet is a plugin for Omarchy Linux that puts a live nematode on your desktop like a virtual pet. It is based on the real connectome of *Caenorhabditis elegans*, and it implements a simplified simulation of the animal's nervous system: behaviour comes from signal propagation through a graph of neurons and synapses, not from a list of scripted animations.

It lives in the Omarchy bar. Click the worm icon to open its panel and say hello.

## What the pet does

- **Touch** — clicking on the worm's body stimulates its tactile neurons. It recoils, grumbles, and over time gets used to being handled. The alarm response fades; it still does not want a hug.
- **Feed** — click the empty water to drop a food pellet. The pet smells it through its chemo neurons, turns toward it, and eats when its nose arrives. A starving pet hunts hard; a full one ignores the pellet until it gets hungry again.
- **Explore** — it moves around the panel on its own, curving away from walls and obstacles, getting sleepy, napping, and waking up again.
- **Remember** — name, energy, sleep drive, and lifetime stats persist between restarts. Poke it right before feeding it often enough, and it slowly learns that your hand predicts food.

## Looking inside

Most virtual pets ask you to take their inner life on faith. This one comes with instruments.

- **Mind** — a plain-language window into what the pet is doing and why, built from signals the simulation already uses. Every state label is derived from the model, never invented.
- **Experiment Lab** — inject a real stimulus (thermo onto AFD cells, chemical-B onto AWA cells, a tail touch onto PLM cells) through the connectome and watch what the wiring does. Every experiment can be saved and replayed.
- **Circuit overlay** — inspect and edit real synapse weights in an isolated session, then explicitly apply a patch to the pet if you want it to persist. Presets are hypotheses, not guarantees: the experiment harness measures what they actually do, and some do not rescue navigation at all.

## Why build this

A connectome is one of the few neural systems we have mapped completely, and it is small enough to hold in your head — barely. A pet is a friendly excuse to build a readable simulator around it: something you can poke, feed, and occasionally break, with enough instrumentation to see the wiring underneath the behaviour. It is also a study in working within a tiny surface: a desktop panel, a label, and a few buttons.
