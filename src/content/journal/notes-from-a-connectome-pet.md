---
title: "Notes from a connectome pet"
description: "What happens when you give a desktop widget a nervous system instead of a state machine — and then hand the user the tools to poke at the wiring."
pubDate: 2026-12-18
tags: ["engineering", "simulation"]
placeholder: true
---

C. Elegans Pet started with a small, unreasonable question: what if the little creature in your desktop bar actually had to think about what it was doing? Not a sprite with a state machine, but a simplified simulation of the *Caenorhabditis elegans* nervous system, wired from the animal's real connectome.

## Behaviour as a side effect

The useful constraint was refusing to script behaviour. The pet does not have an "explore" animation. It has sensory neurons, interneurons, and motor neurons arranged in a graph, and movement falls out of signal propagation through that graph.

That makes the small things matter. Touch stimulates tactile neurons, so the recoil is the wiring doing its job. Drop a food pellet and the chemo neurons drive a turn toward the smell; a hungry worm commits, a full one mostly ignores it. The hunger, sleep and exploration states you see in the status chip are read from model signals, not written by hand.

## Give the user a microscope

A virtual pet that asks you to trust its inner life is a bit boring. A worm is more fun if you can see the nerves fire. So the panel grew instruments:

| Overlay | What it is for |
| --- | --- |
| Mind | Plain-language account of what the pet is doing and why |
| Experiment Lab | Stimuli injected through the real connectome, with a live readout |
| Circuit | A wiring editor for real synapses, isolated until you apply a patch |

The Circuit overlay snapshots the brain and the active patch map when it opens, and restores both when it closes. Only an explicit apply writes anything to the pet. That isolation is the difference between a toy that lets you experiment and a toy that lets you break things by accident.

## Presets are hypotheses

The most useful habit from this project was writing a harness to referee my own ideas. The Lab and Circuit overlays come with presets, and the honest result is that some of them reshape the tail reflex while doing nothing helpful for navigation when certain neurons are disabled. The harness says so. The documentation says so. That is more interesting than a demo where every switch magically works.

## Lessons in a small surface

Building for a desktop panel is a masterclass in constraints. There is no room for a settings page, so configuration lives in a JSON file and a CLI command. State has to survive restarts, but life should pause while the panel is closed so the pet is never starving overnight. Learning had to be simple enough to explain in one sentence and observable enough to verify in a JSON file.

Installation stays small:

```sh
omarchy plugin add https://github.com/kurai021/celegans_omarchy_pet.git --enable
```

The pet is open source under the GPL, and it is still evolving. The next time I open the Experiment Lab, I want to understand which of those presets actually change behaviour across seeds — not just the one seed I happened to like.
