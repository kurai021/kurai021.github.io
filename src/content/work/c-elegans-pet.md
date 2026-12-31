---
title: C. Elegans Pet
tagline: A live nematode that lives on your desktop like a virtual pet — and runs on a connectome.
summary: An installable Omarchy Linux plugin whose worm behaves through a simplified simulation of the real Caenorhabditis elegans nervous system, with experiment and circuit overlays built in.
order: 2
kind: Omarchy plugin
role: Plugin design, QML engineering, simulation experiments
status: Installable · GPL-3.0
years: "2026"
stack: [QML, Quickshell, JavaScript, Omarchy]
capabilities: [desktop, product]
keywords: [connectome, caenorhabditis, elegans, omarchy, plugin, qml, virtual pet, simulation, neuroscience, quickshell]
links:
  - label: Install from the Omarchy directory
    href: https://plugins.omarchy.org/plugin.html?id=io.github.kurai021.celegans-pet
    primary: true
  - label: Source on GitHub
    href: https://github.com/kurai021/celegans_omarchy_pet
  - label: Experiment notes
    href: https://github.com/kurai021/celegans_omarchy_pet/tree/master/experiments
accent: '#7ee081'
cover:
  type: image
  src: /media/celegans-pet.png
  alt: The C. Elegans Pet panel in Omarchy — a glowing worm named Carlos exploring a field of rocks and food pellets, with its derived state chip reading “full”, an energy bar and rename and Mind buttons.
  fit: contain
  tone: dark
---

C. Elegans Pet is a virtual pet for [Omarchy Linux](https://omarchy.org/) built on the real connectome of the nematode *Caenorhabditis elegans*. It lives in the Omarchy bar and opens into a panel where the worm explores, gets hungry, naps, reacts to being touched and hunts food through chemo neurons.

It is a published plugin, not a mockup. The install is one command:

```sh
omarchy plugin add https://github.com/kurai021/celegans_omarchy_pet.git --enable
```

## What makes it different

Plenty of desktop pets are animation loops with a mood variable. This one routes behaviour through a graph of neurons and synapses: clicking the worm stimulates tactile neurons, dropping food releases a smell the worm turns toward, and its state chip only ever shows a label that a real model signal backs.

The panel is also an instrument. Three overlays expose the simulation without hiding its machinery:

- **Mind** answers “what is it doing, and why?” in plain words — the current state, qualitative reasons drawn from live signals, and a recent-events list. It interprets; it never steers.
- **Experiment Lab** injects stimuli through the real connectome — temperature onto AFD cells, chemical-B onto AWA cells, tail touch onto PLM cells — with a live readout of charge, fired cells and motor output.
- **Circuit** lets you inspect real synapses with their actual base weights, override them or add connections in an isolated session, and only write the patch to the pet when you explicitly apply it.

## Behaviour and persistence

The pet gets hungry, sleepy and grumpy; it naps on its own and names its state honestly (`sleeping`, `hunting`, `full`, `resting`, `exploring`). Feed it right after poking it and it slowly learns that a hand means food; handle it often and its response to touch habituates while the displeasure stays. Name, energy, sleep drive, learned associations and lifetime stats persist in a `pet.json` file between restarts, while the simulation pauses whenever the panel is closed.

Everything visual follows the current Omarchy theme, so the worm, rocks, pellets and lab fields change with the rest of the desktop.

## The honest part: three experiments

The plugin doubles as a reproducible experiment kit on its own nervous system. Each phase has a harness, results and a readable write-up in the repository.

- **Phase A — Circuit Lab.** A self-check confirms the editor sees 3,689 real synapses, negative weights included. The presets measurably reshape the tail reflex, but they do not rescue navigation when the auxiliary layer is off.
- **Phase B — Stimulus Lab.** The lab channels hit the correct real cells at panel gains; the tail poke is a strong deterministic reflex (11 of 12 phases). Navigation effects remain fragile from seed to seed.
- **Phase C — Honesty Check.** Locomotion and sensory integration are genuinely connectome-driven, but visible homing is mostly the auxiliary navigation layer — and amplifying the connectome’s steering signal actually made navigation worse.

That last result is the kind of finding worth showing on the product page. The claim is not “the worm is a brain in a jar”; it is a careful, measured simulation with its limits written down.

## Status

- **Published** in the Omarchy plugin directory under `io.github.kurai021.celegans-pet`.
- **License:** GPL-3.0.
- **Requires:** the Omarchy shell; layout is designed for 1024×768 and adapts below that.
- **Source and experiment notes:** [github.com/kurai021/celegans_omarchy_pet](https://github.com/kurai021/celegans_omarchy_pet).
