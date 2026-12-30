---
title: "Telos Genomics"
tagline: "An experimental reading of viral sequences — from residue to structure to signal."
summary: "Research and proof-of-concept work exploring how a protein language model can add a structural, exploratory signal to genomic surveillance."
order: 2
kind: "Research & proof of concept"
role: "Research, concept and prototype engineering"
context: "Early-stage research exploration"
status: "Exploratory · not a validated diagnostic or forecast"
stack: ["ESM-2", "Sequence analysis", "Structural scoring", "Interactive prototypes"]
world: "telos"
accent: "#37e2be"
keywords:
  - "genomics"
  - "protein"
  - "spike"
  - "ESM-2"
  - "bioinformatics"
  - "sequence"
  - "virus"
  - "research"
links:
  - label: "Visit telosgenomics.bio"
    href: "https://telosgenomics.bio/"
    primary: true
---

## Overview

Telos Genomics is research and proof-of-concept work at the intersection of genomics and applied machine learning. The question behind it is direct: can a newly deposited sequence be read for structural meaning before formal lineage labels and clinical pictures catch up?

It is deliberately presented as an exploration, not a finished commercial product. The prototype — Telos-S — produces an exploratory structural score and a structured report from user-provided FASTA sequences. Its outputs are hypotheses and prompts for human review, not calibrated probabilities or forecasts of future evolution.

## The premise

A viral spike protein is not a string of letters. It is a 1,273-position sequence that folds into a shape, and mutations matter differently depending on where they land. Some sit in regions that are structurally critical: the receptor-binding domain (RBD, positions 319–541), the receptor-binding motif within it (RBM, 437–508), or the Furin cleavage site (681–685).

The prototype reads each residue in structural context using ESM-2, a protein language model, rather than comparing sequences as text alone. Mutations in more critical zones carry more weight, and the analysis resolves into a single exploratory number alongside a mutation map and a readable report.

## What the prototype explores

- **From FASTA to structure-aware score** — a sequence goes in; positions are read in context and critical zones are weighted differently.
- **A structured report** — mutation highlights, a simple visual signal, and a plain-language verdict for human review.
- **A scenario explorer** — an illustrative interface for looking at airport connections and nearby points of interest when thinking about continuity questions.
- **Candidate substitutions** — a model-derived list of possible substitutions at key sites. These are hypotheses for research and monitoring, not predictions.

## Status and honesty

This work is early-stage. The public site says so plainly: outputs are illustrative, the clinical lead time of the signal remains an open question, and nothing here is a validated forecast. The goal is to explore whether this kind of structural reading is useful enough to earn more rigorous validation — not to overstate what a prototype can know.

## Questions I am sitting with

How do you communicate a probabilistic, structural signal to people who make high-stakes decisions without implying certainty the model does not have? Which mutations genuinely shift structure, and which only look alarming? And what would a fair evaluation even look like for a signal that is meant to precede the labels?
