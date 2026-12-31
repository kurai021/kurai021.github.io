---
title: Telos Genomics
tagline: Exploratory structural genomic surveillance — reading a viral sequence in structural context, not just as a string.
summary: Telos-S is an early-stage research product that scores user-provided FASTA sequences with a protein language model (ESM-2), weighs mutations by structural region and turns the result into a readable report.
order: 5
kind: Research prototype
role: Research, product and engineering
status: Early-stage · accepting pilot partners
years: Ongoing research
stack: [ESM-2, Protein language models, FASTA pipelines, Web application]
capabilities: [data]
keywords: [genomics, bioinformatics, esm-2, protein, protein language model, sars-cov-2, spike, surveillance, research, telos-s, fasta]
links:
  - label: Visit telosgenomics.bio
    href: https://telosgenomics.bio/
    primary: true
accent: '#6f9dff'
cover:
  type: image
  src: /media/telos-hero.webp
  alt: The Telos Genomics home page, headed “Structural Genomic Surveillance Engine”, with a blue background visual.
  fit: wide
---

Telos Genomics is research and proof-of-concept work on a hard, practical question: can a protein language model add a useful structural signal to genomic surveillance before formal lineage labels and clinical answers catch up?

Its public face is **Telos-S**, a structural genomic surveillance engine that reads user-provided FASTA sequences and produces structural scores, quality assessments and exploratory evolutionary insights. The public site frames it around a specific workflow: reading the spike protein, scoring the threat, and delivering a structured report.

## How Telos-S approaches the problem

1. **Read the spike in structural context.** Telos-S works over the 1,273 amino-acid positions of the spike protein. ESM-2 reads each residue in the context of the whole protein rather than treating the sequence as a bare string.
2. **Weigh mutations by region.** Critical zones — the receptor-binding domain (319–541), the receptor-binding motif (437–508) and the Furin site (681–685) — carry higher weight in the score.
3. **Resolve to a report.** The output is a structured analysis: an aggression score, a mutation map and a readable report, with a separate set of model-derived substitution candidates called Telos Prophet.

## What makes the product thinking interesting

The hard part of applied machine learning is not producing a number; it is describing what the number does and does not mean. On its own site, Telos-S labels its scenario explorer illustrative, calls Prophet’s substitution candidates hypotheses rather than calibrated probabilities or validated forecasts, and states plainly that whether a head start translates into clinical lead time remains an open question.

That framing — an experimental structural signal meant to sit alongside human review, not replace it — is what makes this a credible early product rather than a black box.

## Status

- **Early-stage research prototype.** The public site says it is accepting pilot partners for scoped work with their own sequences and workflows, across reinsurance, supply chain, aviation, laboratories and finance.
- **What this page does not claim:** clinical validation, forecast accuracy or regulatory clearance. None of those are established.
- **More:** [telosgenomics.bio](https://telosgenomics.bio/) — the screenshot above is the live public site.
