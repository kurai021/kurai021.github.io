---
title: Telos Genomics
tagline: An open research project exploring structural signals in viral evolution — and the limits of what those signals can tell us.
summary: A computational genomics research effort spanning protein-language-model analysis, a reproducible SARS-CoV-2 Spike pipeline, a full-stack application and an auditable evaluation framework.
order: 2
kind: Research & engineering
role: Research, architecture and full-stack engineering
status: Completed research · public artifacts
years: Research project
stack: [Python, FastAPI, ESM-2 650M, Svelte 5, Vite, Docker, MCP]
capabilities: [data, systems, product]
keywords: [telos genomics, telos-s, computational biology, bioinformatics, genomics, esm-2, protein language models, sars-cov-2, spike, fasta, fastapi, svelte, docker, mcp, research, reproducibility, evaluation]
links:
  - label: Read the paper · Zenodo
    href: https://doi.org/10.5281/zenodo.21381358
    primary: true
  - label: Explore the GitHub organization
    href: https://github.com/Telos-Genomics
    primary: false
  - label: Visit the project website
    href: https://www.telosgenomics.bio/
    primary: false
accent: '#6f9dff'
cover:
  type: image
  src: /media/telos-hero.webp
  alt: Telos Genomics research project website.
  fit: wide
---

Telos Genomics began with a research question: could protein language models provide a useful structural perspective on viral mutations, complementing the lineage-based methods used in genomic surveillance?

The work became **Telos-S**, an end-to-end research system focused on the SARS-CoV-2 Spike protein. It brought together computational biology, backend and frontend engineering, containerized deployment, and an interface for inspecting analytical results.

This is a completed research effort, not a validated clinical or forecasting product. Its value is in the questions it explored, the systems it produced, and the public artifacts that make the work inspectable and open to improvement.

## From sequence to analysis

The backend implements a pipeline that takes SARS-CoV-2 FASTA data through several stages:

1. **Sequence preparation.** Extract the Spike protein, align it against the Wuhan reference and identify incomplete or ambiguous positions.
2. **Structural analysis.** Use ESM-2 650M to calculate mutation-level log-likelihood signals, with analytical weights organized around regions of biological interest.
3. **Quality-aware reporting.** Distinguish reliable, suspicious and invalid positions, then produce mutation tables, visual summaries and lineage-oriented reports.
4. **Exploratory hypotheses.** Telos Prophet explores candidate substitutions at selected Spike positions. These outputs are hypotheses derived from the model, not calibrated probabilities or validated evolutionary forecasts.

The project also explored an **Aggression Score**: an attempt to combine mutation-level signals and regional weighting into a single structural-risk indicator. That initial framing did not establish the predictive conclusions we had hoped for. The score should be understood as an experimental research construct, not as a measure of clinical severity, transmissibility or future epidemiological impact.

## A complete, inspectable system

The work extended beyond an isolated model or notebook:

- **Backend — Python and FastAPI.** Sequence processing, ESM-2 analysis, scoring, lineage-oriented interpretation and report generation.
- **Frontend — Svelte 5 and Vite.** A web interface for submitting FASTA sequences and exploring analysis results, mutation maps and an interactive simulation.
- **Deployment — Docker Compose.** A reproducible multi-service setup connecting the backend, frontend and supporting services.
- **MCP integration.** An experimental Model Context Protocol server exposes structured analysis results to compatible AI clients, making it possible to inspect and compare outputs conversationally.
- **Evaluation infrastructure.** A separate track records prospective predictions with timestamps and configuration hashes, supports retrospective curation and provides a scaffold for symmetric benchmarking against other methods.

The evaluation work is particularly important: it separates the mechanics of producing a score from the harder question of whether that score corresponds to independently observed outcomes. Its documentation explicitly treats a failure to confirm the hypothesis as a valid research result.

## What the project established — and what it did not

Telos-S produced a working research pipeline, a full-stack application, deployment tooling, public source repositories and a published paper. Those are concrete engineering and research artifacts that can be examined, reproduced, challenged and improved.

They do not amount to prospective validation, clinical utility, regulatory approval or demonstrated forecasting performance. The retrospective work and the evaluation framework are not substitutes for a sufficiently powered independent validation study.

That distinction is part of the project's record, not a footnote to hide. Research is also the process of finding where an attractive hypothesis stops being supported by evidence.

## Explore the work

- [Research paper · DOI 10.5281/zenodo.21381358](https://doi.org/10.5281/zenodo.21381358)
- [Backend · Python / FastAPI / ESM-2](https://github.com/Telos-Genomics/telos-s-backend)
- [Frontend · Svelte 5 / Vite](https://github.com/Telos-Genomics/telos-s-frontend)
- [Deployment · Docker Compose / MCP](https://github.com/Telos-Genomics/telos-s-deploy)
- [Telos Genomics · project website](https://www.telosgenomics.bio/)
