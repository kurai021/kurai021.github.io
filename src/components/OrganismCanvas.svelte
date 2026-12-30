<script lang="ts">
  import { onMount } from 'svelte';
  import { buildOrganism } from '../lib/organism';

  const layout = buildOrganism();
  const { nodes, edges, adjacency } = layout;
  const N = nodes.length;

  const PAPER = { r: 239, g: 233, b: 220 };
  const SIGNAL = { r: 255, g: 90, b: 42 };

  /* Static fallback (also what renders before hydration and without JavaScript). */
  const fallbackEdgePath = edges
    .map((e) => {
      const a = nodes[e.a];
      const b = nodes[e.b];
      return `M${a.x.toFixed(3)} ${a.y.toFixed(3)}L${b.x.toFixed(3)} ${b.y.toFixed(3)}`;
    })
    .join('');

  const coldNodes = nodes.map((n, i) => ({ i, n })).filter(({ n }) => n.seed <= 0.9);
  const hotNodes = nodes.map((n, i) => ({ i, n })).filter(({ n }) => n.seed > 0.9);
  const frozenPulses = [3, 17, 44, 88, 151, 233, 310, 402, 517, 601].map((edgeIndex, k) => {
    const e = edges[Math.min(edgeIndex, edges.length - 1)];
    const a = nodes[e.a];
    const b = nodes[e.b];
    const t = 0.22 + ((k * 0.19) % 0.6);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  });

  let stageEl: HTMLDivElement;
  let canvasEl: HTMLCanvasElement;
  let running = $state(false);
  let ready = $state(false);

  onMount(() => {
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rotation = (-9 * Math.PI) / 180;
    const cosR = Math.cos(rotation);
    const sinR = Math.sin(rotation);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let scale = 1;
    let cx = 0;
    let cy = 0;

    const px = new Float32Array(N);
    const py = new Float32Array(N);
    const energies = new Float32Array(N);
    const kindBase = nodes.map((n) =>
      n.kind === 'head' ? 0.85 : n.kind === 'tail' ? 0.75 : n.kind === 'cord' ? 0.6 : 0.5,
    );

    interface Pulse {
      edge: number;
      from: number;
      to: number;
      t: number;
      speed: number;
      hops: number;
    }
    interface Ring {
      node: number;
      age: number;
      life: number;
    }

    const pulses: Pulse[] = [];
    const rings: Ring[] = [];
    const pacemakers = nodes
      .map((n, i) => (n.kind === 'head' ? i : -1))
      .filter((i) => i >= 0)
      .filter((_, i) => i % 7 === 0);

    let time = 1.35;
    let ambientAcc = 0;
    let injectCd = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    let desired = !reduceQuery.matches;
    let screenEdgePath = new Path2D();

    const pointer = { x: 0, y: 0, inside: false };

    const maxPulses = () => (width < 420 ? 26 : 44);

    function seedInitialState() {
      nodes.forEach((n, i) => {
        if (n.seed > 0.9) energies[i] = 0.78;
      });
      // A handful of pulses frozen mid-flight give the still frame its colour.
      for (let k = 0; k < 7; k += 1) {
        const edgeIndex = edges[Math.floor((k / 7) * edges.length)] ? Math.floor((k / 7) * edges.length) : 0;
        const edge = edges[edgeIndex % edges.length];
        pulses.push({
          edge: edgeIndex % edges.length,
          from: edge.a,
          to: edge.b,
          t: 0.18 + ((k * 0.17) % 0.64),
          speed: 0.9 + ((k * 37) % 10) * 0.08,
          hops: 3,
        });
      }
    }

    function projectNodes() {
      for (let i = 0; i < N; i += 1) {
        const n = nodes[i];
        px[i] = cx + (n.x * cosR - n.y * sinR) * scale;
        py[i] = cy + (n.x * sinR + n.y * cosR) * scale;
      }
      screenEdgePath = new Path2D();
      for (const edge of edges) {
        screenEdgePath.moveTo(px[edge.a], py[edge.a]);
        screenEdgePath.lineTo(px[edge.b], py[edge.b]);
      }
    }

    function resize() {
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvasEl.width = Math.round(width * dpr);
      canvasEl.height = Math.round(height * dpr);
      cx = width / 2;
      cy = height / 2;
      // Half-extents of the rotated specimen in unit space.
      const pad = Math.max(10, Math.min(width, height) * 0.055);
      scale = Math.min(
        (width / 2 - pad) / (0.95 * Math.abs(cosR) + 0.3 * Math.abs(sinR)),
        (height / 2 - pad) / (0.95 * Math.abs(sinR) + 0.3 * Math.abs(cosR)),
      );
      projectNodes();
      drawFrame();
    }

    function nearestNode(x: number, y: number, maxDist: number): number {
      let best = -1;
      let bestD = maxDist * maxDist;
      for (let i = 0; i < N; i += 1) {
        const dx = px[i] - x;
        const dy = py[i] - y;
        const d = dx * dx + dy * dy;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      return best;
    }

    function spawnPulse(start: number, hops?: number, skipEdge = -1) {
      if (pulses.length >= maxPulses()) return;
      const adj = adjacency[start];
      if (!adj.length) return;
      let options = adj.filter((e) => e !== skipEdge);
      if (!options.length) options = adj;
      const edgeIndex = options[Math.floor(Math.random() * options.length)];
      const edge = edges[edgeIndex];
      const to = edge.a === start ? edge.b : edge.a;
      energies[start] = Math.min(1, energies[start] + 0.55);
      pulses.push({
        edge: edgeIndex,
        from: start,
        to,
        t: 0,
        speed: 0.85 + Math.random() * 0.95,
        hops: hops ?? 2 + Math.floor(Math.random() * 4),
      });
    }

    function step(dt: number) {
      time += dt;

      const decay = Math.exp(-dt * 2.6);
      for (let i = 0; i < N; i += 1) energies[i] *= decay;

      ambientAcc += dt;
      while (ambientAcc > 0.15) {
        ambientAcc -= 0.15;
        if (pulses.length < maxPulses() - 8) {
          const origin =
            Math.random() < 0.45
              ? pacemakers[Math.floor(Math.random() * pacemakers.length)]
              : Math.floor(Math.random() * N);
          spawnPulse(origin);
        }
      }

      if (pointer.inside) {
        injectCd -= dt;
        if (injectCd <= 0) {
          const near = nearestNode(pointer.x, pointer.y, Math.max(54, width * 0.13));
          if (near >= 0) {
            spawnPulse(near, 1);
            spawnPulse(near, 2);
            injectCd = 0.12;
          }
        }
      }

      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i];
        p.t += p.speed * dt;
        let dead = false;
        while (p.t >= 1) {
          p.t -= 1;
          const arrived = p.to;
          energies[arrived] = Math.min(1, energies[arrived] + 0.9);
          p.hops -= 1;
          if (p.hops <= 0) {
            pulses.splice(i, 1);
            dead = true;
            break;
          }
          const adj = adjacency[arrived];
          let options = adj.filter((e) => e !== p.edge);
          if (!options.length) options = adj;
          if (!options.length) {
            pulses.splice(i, 1);
            dead = true;
            break;
          }
          const edgeIndex = options[Math.floor(Math.random() * options.length)];
          const edge = edges[edgeIndex];
          const next = edge.a === arrived ? edge.b : edge.a;
          p.edge = edgeIndex;
          p.from = arrived;
          p.to = next;
          p.speed = 0.85 + Math.random() * 0.9;
          if (Math.random() < 0.14 && pulses.length < maxPulses() - 4) {
            spawnPulse(arrived, 2, edgeIndex);
          }
        }
        if (dead) continue;
      }

      for (let i = rings.length - 1; i >= 0; i -= 1) {
        rings[i].age += dt;
        if (rings[i].age >= rings[i].life) rings.splice(i, 1);
      }
    }

    function drawFrame() {
      if (!width || !height) return;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, width, height);

      // Registry circle — a quiet instrument ring around the specimen.
      const ringRadius = Math.min(width, height) * 0.445;
      ctx!.save();
      ctx!.lineWidth = 1;
      ctx!.strokeStyle = 'rgba(239, 233, 220, 0.07)';
      ctx!.beginPath();
      ctx!.arc(cx, cy, ringRadius, 0, Math.PI * 2);
      ctx!.stroke();

      // Cardinal ticks.
      ctx!.strokeStyle = 'rgba(239, 233, 220, 0.16)';
      for (let k = 0; k < 4; k += 1) {
        const a = (k * Math.PI) / 2 + Math.PI / 4;
        const r0 = ringRadius - 5;
        const r1 = ringRadius + 5;
        ctx!.beginPath();
        ctx!.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx!.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx!.stroke();
      }

      // Base edges.
      ctx!.strokeStyle = 'rgba(239, 233, 220, 0.115)';
      ctx!.lineWidth = 1;
      ctx!.stroke(screenEdgePath);

      // Energised edges.
      for (const edge of edges) {
        const act = Math.max(energies[edge.a], energies[edge.b]);
        if (act > 0.045) {
          ctx!.strokeStyle = `rgba(255, 118, 72, ${(act * 0.5).toFixed(3)})`;
          ctx!.beginPath();
          ctx!.moveTo(px[edge.a], py[edge.a]);
          ctx!.lineTo(px[edge.b], py[edge.b]);
          ctx!.stroke();
        }
      }

      const unit = Math.max(0.72, Math.min(1.35, scale / 300));

      // Cold nodes (paper).
      for (let i = 0; i < N; i += 1) {
        const n = nodes[i];
        const wave = 0.5 + 0.5 * Math.sin(time * 1.15 - n.t * 7.2 - 0.7);
        const e = energies[i];
        const alpha = Math.min(1, kindBase[i] * (0.42 + 0.58 * wave) + e * 0.4);
        const radius = Math.max(0.55, (n.kind === 'head' ? 1.55 : 1.2) * n.r * (0.8 + 0.3 * wave) * unit + e * 0.6);
        ctx!.fillStyle = `rgba(${PAPER.r}, ${PAPER.g}, ${PAPER.b}, ${alpha.toFixed(3)})`;
        ctx!.beginPath();
        ctx!.arc(px[i], py[i], radius, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Hot nodes (vermilion, with glow).
      ctx!.save();
      ctx!.globalCompositeOperation = 'lighter';
      for (let i = 0; i < N; i += 1) {
        const e = energies[i];
        if (e <= 0.06) continue;
        const n = nodes[i];
        const radius = (1.1 * n.r + e * 2.1) * unit;
        const glow = ctx!.createRadialGradient(px[i], py[i], 0, px[i], py[i], radius * 5.5);
        glow.addColorStop(0, `rgba(255, 150, 96, ${(0.5 * e).toFixed(3)})`);
        glow.addColorStop(1, 'rgba(255, 90, 42, 0)');
        ctx!.fillStyle = glow;
        ctx!.beginPath();
        ctx!.arc(px[i], py[i], radius * 5.5, 0, Math.PI * 2);
        ctx!.fill();

        ctx!.fillStyle = `rgba(255, ${Math.round(196 + 40 * e)}, ${Math.round(166 + 40 * e)}, ${Math.min(1, 0.55 + e * 0.5).toFixed(3)})`;
        ctx!.beginPath();
        ctx!.arc(px[i], py[i], radius, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Travelling pulses.
      for (const p of pulses) {
        const ax = px[p.from];
        const ay = py[p.from];
        const bx = px[p.to];
        const by = py[p.to];
        const hx = ax + (bx - ax) * p.t;
        const hy = ay + (by - ay) * p.t;
        const tt = Math.max(0, p.t - 0.3);
        const tx = ax + (bx - ax) * tt;
        const ty = ay + (by - ay) * tt;

        const grad = ctx!.createLinearGradient(tx, ty, hx, hy);
        grad.addColorStop(0, 'rgba(255, 90, 42, 0)');
        grad.addColorStop(1, 'rgba(255, 128, 78, 0.85)');
        ctx!.strokeStyle = grad;
        ctx!.lineWidth = 1.4;
        ctx!.beginPath();
        ctx!.moveTo(tx, ty);
        ctx!.lineTo(hx, hy);
        ctx!.stroke();

        const halo = ctx!.createRadialGradient(hx, hy, 0, hx, hy, 11);
        halo.addColorStop(0, 'rgba(255, 120, 70, 0.55)');
        halo.addColorStop(1, 'rgba(255, 90, 42, 0)');
        ctx!.fillStyle = halo;
        ctx!.beginPath();
        ctx!.arc(hx, hy, 11, 0, Math.PI * 2);
        ctx!.fill();

        ctx!.fillStyle = 'rgba(255, 236, 224, 0.95)';
        ctx!.beginPath();
        ctx!.arc(hx, hy, 1.9 * unit, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Click ripples.
      for (const ring of rings) {
        const life = ring.age / ring.life;
        const r = (10 + life * 76) * unit;
        ctx!.strokeStyle = `rgba(255, 120, 70, ${(0.55 * Math.pow(1 - life, 2)).toFixed(3)})`;
        ctx!.lineWidth = 1.2;
        ctx!.beginPath();
        ctx!.arc(px[ring.node], py[ring.node], r, 0, Math.PI * 2);
        ctx!.stroke();
      }
      ctx!.restore();
      ctx!.restore();
    }

    function shouldAnimate() {
      return desired && visible && document.visibilityState === 'visible';
    }

    function tick(now: number) {
      raf = 0;
      if (!shouldAnimate()) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      step(dt);
      drawFrame();
      raf = requestAnimationFrame(tick);
    }

    function syncPlayback() {
      const animate = shouldAnimate();
      if (animate) {
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      running = desired;
    }

    function toggle() {
      desired = !desired;
      syncPlayback();
    }

    function onPointerMove(event: PointerEvent) {
      const rect = canvasEl.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.inside = true;
    }

    function onPointerLeave() {
      pointer.inside = false;
    }

    function onPointerDown(event: PointerEvent) {
      if (!desired) return;
      const rect = canvasEl.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pointer.x = x;
      pointer.y = y;
      pointer.inside = true;
      const idx = nearestNode(x, y, Infinity);
      if (idx < 0) return;
      energies[idx] = 1;
      rings.push({ node: idx, age: 0, life: 0.9 });
      for (let k = 0; k < 6; k += 1) spawnPulse(idx, 3 + Math.floor(Math.random() * 3));
      if (!raf) drawFrame();
    }

    seedInitialState();

    const ro = new ResizeObserver(() => resize());
    ro.observe(stageEl);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        syncPlayback();
      },
      { threshold: 0.05 },
    );
    io.observe(stageEl);

    const onVisibility = () => syncPlayback();
    document.addEventListener('visibilitychange', onVisibility);

    const onReduceChange = () => {
      if (reduceQuery.matches) {
        desired = false;
        syncPlayback();
        drawFrame();
      }
    };
    reduceQuery.addEventListener('change', onReduceChange);

    stageEl.addEventListener('pointermove', onPointerMove);
    stageEl.addEventListener('pointerleave', onPointerLeave);
    stageEl.addEventListener('pointerdown', onPointerDown);

    // First paint, then reveal the canvas over the SVG fallback.
    resize();
    ready = true;
    syncPlayback();

    running = desired;
    // Expose toggle to the template through a shared reference.
    toggleHandler = toggle;

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reduceQuery.removeEventListener('change', onReduceChange);
      stageEl.removeEventListener('pointermove', onPointerMove);
      stageEl.removeEventListener('pointerleave', onPointerLeave);
      stageEl.removeEventListener('pointerdown', onPointerDown);
    };
  });

  let toggleHandler: (() => void) | null = null;
</script>

<figure class="organism">
  <div class="organism__stage" bind:this={stageEl}>
    <span class="organism__tag organism__tag--tl" aria-hidden="true">Fig. 01</span>
    <span class="organism__tag organism__tag--tr" aria-hidden="true">Specimen · Index</span>

    <svg
      class="organism__fallback"
      viewBox="-1.08 -0.5 2.16 1.0"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <g transform="rotate(-9)">
        <path d={fallbackEdgePath} fill="none" stroke="rgba(239,233,220,0.14)" stroke-width="0.0026"></path>
        {#each coldNodes as { i, n } (i)}
          <circle cx={n.x} cy={n.y} r={0.0052 * n.r} fill="rgba(239,233,220,0.62)" opacity={0.28 + n.seed * 0.45}></circle>
        {/each}
        {#each hotNodes as { i, n } (i)}
          <circle cx={n.x} cy={n.y} r={0.0085 * n.r} fill="#ff5a2a" opacity="0.9"></circle>
          <circle cx={n.x} cy={n.y} r={0.0042 * n.r} fill="#ffe3d6"></circle>
        {/each}
        {#each frozenPulses as p, k (k)}
          <circle cx={p.x} cy={p.y} r="0.0075" fill="#ffd0bc"></circle>
        {/each}
      </g>
    </svg>

    <canvas class="organism__canvas" class:is-ready={ready} bind:this={canvasEl} aria-hidden="true"></canvas>

    <span class="organism__tag organism__tag--bl" aria-hidden="true">N 302 · E {edges.length}</span>
    <span class="organism__tag organism__tag--br" aria-hidden="true">
      <span class="organism__dot" class:is-live={running}></span>{running ? 'Signal live' : 'Signal still'}
    </span>
  </div>
  <figcaption class="organism__caption">
    <span class="organism__caption-text">
      An index organism — 302 points wired loosely after the connectome of <em>C. elegans</em>.
      <span class="organism__hint">Move to stimulate it; click to fire.</span>
    </span>
    <button
      type="button"
      class="organism__toggle"
      aria-label={running ? 'Pause the organism animation' : 'Play the organism animation'}
      onclick={() => toggleHandler?.()}
    >
      {running ? 'Pause' : 'Play'}
    </button>
  </figcaption>
</figure>

<style>
  .organism {
    display: grid;
    gap: 0.85rem;
    margin: 0;
  }

  .organism__stage {
    position: relative;
    aspect-ratio: 1 / 0.9;
    width: 100%;
    overflow: hidden;
    border: 1px solid var(--line);
    background:
      radial-gradient(ellipse 70% 60% at 50% 46%, rgba(255, 90, 42, 0.07), transparent 70%),
      radial-gradient(circle, rgba(239, 233, 220, 0.075) 1px, transparent 1.3px) 0 0 / 22px 22px,
      linear-gradient(160deg, #101216 0%, #0a0b0e 70%);
    cursor: crosshair;
    touch-action: pan-y;
    -webkit-tap-highlight-color: transparent;
  }

  /* Registration corners. */
  .organism__stage::before,
  .organism__stage::after {
    content: '';
    position: absolute;
    width: 14px;
    height: 14px;
    border: 1px solid var(--paper);
    opacity: 0.35;
    pointer-events: none;
    z-index: 3;
  }

  .organism__stage::before {
    top: 10px;
    left: 10px;
    border-right: 0;
    border-bottom: 0;
  }

  .organism__stage::after {
    right: 10px;
    bottom: 10px;
    border-left: 0;
    border-top: 0;
  }

  .organism__fallback,
  .organism__canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }

  .organism__canvas {
    opacity: 0;
    transition: opacity 0.8s ease;
  }

  .organism__canvas.is-ready {
    opacity: 1;
  }

  .organism__tag {
    position: absolute;
    z-index: 2;
    font-family: var(--font-mono);
    font-size: 0.626rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--muted);
    pointer-events: none;
    white-space: nowrap;
  }

  .organism__tag--tl {
    top: 14px;
    left: 30px;
    color: var(--paper-2);
  }

  .organism__tag--tr {
    top: 14px;
    right: 30px;
  }

  .organism__tag--bl {
    bottom: 14px;
    left: 30px;
  }

  .organism__tag--br {
    bottom: 14px;
    right: 30px;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
  }

  .organism__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--faint);
    display: inline-block;
  }

  .organism__dot.is-live {
    background: var(--signal);
    box-shadow: 0 0 10px var(--signal);
    animation: status-pulse 2.4s ease-in-out infinite;
  }

  .organism__caption {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
  }

  .organism__caption-text {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    line-height: 1.65;
    letter-spacing: 0.01em;
    color: var(--muted);
    max-width: 50ch;
  }

  .organism__caption-text em {
    font-style: italic;
    color: var(--paper-2);
  }

  .organism__hint {
    color: var(--paper-2);
  }

  .organism__toggle {
    flex: none;
    border: 1px solid var(--line-strong);
    background: transparent;
    color: var(--paper-2);
    font-family: var(--font-mono);
    font-size: 0.626rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    padding: 0.4rem 0.7rem;
    cursor: pointer;
    transition:
      border-color 0.25s ease,
      color 0.25s ease,
      background 0.25s ease;
  }

  .organism__toggle:hover {
    border-color: var(--signal);
    color: var(--ink);
    background: var(--signal);
  }

  @keyframes status-pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.35;
    }
  }

  @media (max-width: 520px) {
    .organism__tag--tr,
    .organism__tag--bl {
      display: none;
    }

    .organism__caption {
      flex-direction: column;
      gap: 0.75rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .organism__dot.is-live {
      animation: none;
    }
    .organism__canvas {
      transition: none;
    }
  }
</style>
