<script lang="ts">
  import { onMount } from 'svelte';
  import type { Era, FlowPreset } from '../data/journey';
  import {
    THROUGHLINE_TIME0,
    VERTICAL_GAIN,
    buildFallback,
    fallbackColorBright,
    hexToRgb,
    mixRgb,
    packetSeed,
    rgba,
    strandSeed,
    strandY,
    type PointerField,
    type RGB,
  } from '../lib/throughline';

  let { eras, scrollStory = false }: { eras: Era[]; scrollStory?: boolean } = $props();

  let selected = $state(scrollStory ? 0 : eras.length - 1);
  let mounted = $state(false);
  let playing = $state(true);
  let canvasEl: HTMLCanvasElement | undefined = $state();
  let stageEl: HTMLDivElement | undefined = $state();

  const era = $derived(eras[selected]);
  const fallback = $derived(buildFallback(eras[selected].flow, eras[selected].color));
  const fallbackStroke = $derived(fallbackColorBright(eras[selected].color));

  interface Runtime {
    setEra(next: Era): void;
    setPlaying(next: boolean): void;
  }

  let runtime: Runtime | undefined;

  $effect(() => {
    const next = eras[selected];
    runtime?.setEra(next);
  });

  $effect(() => {
    const next = playing;
    runtime?.setPlaying(next);
  });

  onMount(() => {
    const canvas = canvasEl;
    const stage = stageEl;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const journeyRoot = scrollStory ? stage.closest<HTMLElement>('.journey') : null;
    journeyRoot?.style.setProperty('--journey-accent', eras[selected]?.color ?? '#ff8b52');

    let chapterObserver: IntersectionObserver | undefined;
    let chapterFrame = 0;
    let chapterUpdateHandler: (() => void) | undefined;
    if (scrollStory) {
      const chapters = [...document.querySelectorAll<HTMLElement>('[data-journey-step]')];

      // Compare every chapter against one stable viewport line. Observer
      // callbacks contain only changed entries, which can skip intermediate
      // chapters when their intersection ratios are similar.
      const updateActiveChapter = () => {
        chapterFrame = 0;
        const activationLine = window.innerHeight * 0.5;
        let closestIndex = -1;
        let closestDistance = Number.POSITIVE_INFINITY;

        for (const chapter of chapters) {
          const rect = chapter.getBoundingClientRect();
          const distance = Math.abs(rect.top + rect.height * 0.5 - activationLine);
          if (distance < closestDistance) {
            closestDistance = distance;
            closestIndex = Number(chapter.dataset.journeyIndex);
          }
        }

        if (Number.isInteger(closestIndex) && closestIndex >= 0 && closestIndex < eras.length) {
          if (selected !== closestIndex) selected = closestIndex;
          journeyRoot?.style.setProperty('--journey-accent', eras[closestIndex].color);
        }
      };

      const scheduleChapterUpdate = () => {
        if (chapterFrame) return;
        chapterFrame = requestAnimationFrame(updateActiveChapter);
      };
      chapterUpdateHandler = scheduleChapterUpdate;

      chapterObserver = new IntersectionObserver(
        scheduleChapterUpdate,
        { rootMargin: '-1px 0px -1px 0px', threshold: 0 },
      );
      chapters.forEach((chapter) => chapterObserver?.observe(chapter));
      window.addEventListener('scroll', scheduleChapterUpdate, { passive: true });
      window.addEventListener('resize', scheduleChapterUpdate);
      scheduleChapterUpdate();
    }

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isPlaying = !media.matches;
    playing = isPlaying;
    let visible = true;
    let looping = false;
    let rafId = 0;
    let lastTs = 0;
    let time = THROUGHLINE_TIME0;
    let flowTime = 0;
    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let disposed = false;

    const initial = eras[selected];
    const params: FlowPreset = { ...initial.flow };
    const targetParams: FlowPreset = { ...initial.flow };
    let color: RGB = hexToRgb(initial.color);
    let targetColor: RGB = hexToRgb(initial.color);

    const pointer: PointerField = { x: 0.5, y: 0.5, force: 0, aspect: 1.5 };
    const pointerTarget = { x: 0.5, y: 0.5, force: 0 };

    const white: RGB = { r: 255, g: 255, b: 255 };

    function resize() {
      const rect = stage!.getBoundingClientRect();
      cssW = Math.max(1, Math.round(rect.width));
      cssH = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(cssW * dpr);
      canvas!.height = Math.round(cssH * dpr);
      pointer.aspect = cssW / cssH;
      if (!looping) draw();
    }

    function draw() {
      if (cssW === 0 || cssH === 0) return;
      const c = ctx!;
      const W = cssW;
      const H = cssH;

      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);

      // Soft glow behind the ribbon.
      const glow = c.createRadialGradient(
        W * 0.5,
        H * 0.46,
        0,
        W * 0.5,
        H * 0.46,
        Math.max(W, H) * 0.62,
      );
      glow.addColorStop(0, rgba(color, 0.17));
      glow.addColorStop(0.55, rgba(color, 0.05));
      glow.addColorStop(1, rgba(color, 0));
      c.fillStyle = glow;
      c.fillRect(0, 0, W, H);

      const N = Math.max(18, Math.round(params.strands));
      const segments = W < 520 ? 68 : 108;
      const mapY = (y: number) => (0.5 + (y - 0.5) * VERTICAL_GAIN) * H;
      const light = mixRgb(color, white, 0.62);

      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.globalCompositeOperation = 'source-over';

      for (let i = 0; i < N; i++) {
        const v = N === 1 ? 0 : (i / (N - 1)) * 2 - 1;
        const seed = strandSeed(i);
        c.beginPath();
        for (let s = 0; s <= segments; s++) {
          const x = s / segments;
          const y = strandY(x, v, seed, time, params, pointer);
          const px = x * W;
          const py = mapY(y);
          if (s === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.strokeStyle = rgba(color, 0.08 + seed.weight * 0.17);
        c.lineWidth = 0.75 + seed.weight * 0.6;
        c.stroke();

        if (i % 9 === 1) {
          c.strokeStyle = rgba(mixRgb(color, white, 0.25), 0.4);
          c.lineWidth = 1.3;
          c.stroke();
        }
      }

      // Bright packets travelling along the strands.
      c.globalCompositeOperation = 'lighter';
      const P = Math.max(0, Math.round(params.pulses));
      if (N > 1) {
        for (let k = 0; k < P; k++) {
          const packet = packetSeed(k + 1, N);
          const seed = strandSeed(packet.strand);
          const v = (packet.strand / (N - 1)) * 2 - 1;
          const head =
            (packet.offset + flowTime * packet.rate * (0.55 + 0.7 * params.speed)) % 1;
          const sub = 8;

          for (let s = 0; s < sub; s++) {
            const a = head - packet.length * (1 - s / sub);
            const b = head - packet.length * (1 - (s + 1) / sub);
            if (b < 0 || a > 1) continue;
            const xa = Math.max(0, a);
            const xb = Math.min(1, b);
            const ya = strandY(xa, v, seed, time, params, pointer);
            const yb = strandY(xb, v, seed, time, params, pointer);
            const fade = Math.pow(Math.sin(Math.PI * head), 0.35);
            const alpha = Math.pow((s + 1) / sub, 1.7) * fade;
            c.beginPath();
            c.moveTo(xa * W, mapY(ya));
            c.lineTo(xb * W, mapY(yb));
            c.strokeStyle = rgba(light, 0.62 * alpha);
            c.lineWidth = 1.05 + 0.95 * (s / sub);
            c.stroke();
          }

          if (head > 0 && head < 1) {
            const hy = mapY(strandY(head, v, seed, time, params, pointer));
            const fade = Math.pow(Math.sin(Math.PI * head), 0.35);
            c.beginPath();
            c.arc(head * W, hy, 2.1, 0, Math.PI * 2);
            c.fillStyle = rgba(light, 0.95 * fade);
            c.fill();
            c.beginPath();
            c.arc(head * W, hy, 7, 0, Math.PI * 2);
            c.fillStyle = rgba(color, 0.16 * fade);
            c.fill();
          }
        }
      }

      // Pointer ring.
      if (pointer.force > 0.02) {
        const px = pointer.x * W;
        const py = pointer.y * H;
        c.beginPath();
        c.arc(px, py, 20, 0, Math.PI * 2);
        c.strokeStyle = rgba(light, 0.3 * pointer.force);
        c.lineWidth = 1;
        c.stroke();
        c.beginPath();
        c.arc(px, py, 2.2, 0, Math.PI * 2);
        c.fillStyle = rgba(light, 0.9 * pointer.force);
        c.fill();
      }

      c.globalCompositeOperation = 'source-over';
    }

    function sleeping() {
      return !isPlaying || !visible || document.hidden || disposed;
    }

    function stopLoop() {
      looping = false;
      cancelAnimationFrame(rafId);
      rafId = 0;
    }

    function ensureLoop() {
      if (sleeping() || looping) return;
      looping = true;
      lastTs = 0;
      rafId = requestAnimationFrame(frame);
    }

    function frame(ts: number) {
      if (!looping) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      time += dt;
      flowTime += dt;

      const k = 1 - Math.exp(-dt * 3.6);
      params.amp += (targetParams.amp - params.amp) * k;
      params.freq += (targetParams.freq - params.freq) * k;
      params.weave += (targetParams.weave - params.weave) * k;
      params.speed += (targetParams.speed - params.speed) * k;
      params.spread += (targetParams.spread - params.spread) * k;
      params.strands += (targetParams.strands - params.strands) * k;
      params.pulses += (targetParams.pulses - params.pulses) * k;
      color = mixRgb(color, targetColor, k);

      const kp = 1 - Math.exp(-dt * 9);
      pointer.x += (pointerTarget.x - pointer.x) * kp;
      pointer.y += (pointerTarget.y - pointer.y) * kp;
      pointer.force += (pointerTarget.force - pointer.force) * kp;

      draw();

      if (sleeping()) {
        looping = false;
        rafId = 0;
      } else {
        rafId = requestAnimationFrame(frame);
      }
    }

    function onPointerMove(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerTarget.x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      pointerTarget.y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      pointerTarget.force = 1;
      if (!looping) {
        pointer.x = pointerTarget.x;
        pointer.y = pointerTarget.y;
        pointer.force = 1;
        draw();
      }
    }

    function onPointerLeave() {
      pointerTarget.force = 0;
      if (!looping) {
        pointer.force = 0;
        draw();
      }
    }

    function onVisibilityChange() {
      if (document.hidden) stopLoop();
      else ensureLoop();
    }

    const ro = new ResizeObserver(() => resize());
    ro.observe(stage);

    let io: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          if (visible) ensureLoop();
          else stopLoop();
        },
        { threshold: 0.04 },
      );
      io.observe(stage);
    }

    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);

    runtime = {
      setEra(next: Era) {
        Object.assign(targetParams, next.flow);
        targetColor = hexToRgb(next.color);
        if (!isPlaying) {
          Object.assign(params, targetParams);
          color = targetColor;
          draw();
        } else {
          ensureLoop();
        }
      },
      setPlaying(next: boolean) {
        isPlaying = next;
        if (next) ensureLoop();
        else {
          stopLoop();
          draw();
        }
      },
    };

    runtime.setEra(eras[selected]);
    runtime.setPlaying(playing);
    resize();
    mounted = true;

    return () => {
      disposed = true;
      stopLoop();
      ro.disconnect();
      io?.disconnect();
      chapterObserver?.disconnect();
      if (chapterFrame) cancelAnimationFrame(chapterFrame);
      if (chapterUpdateHandler) {
        window.removeEventListener('scroll', chapterUpdateHandler);
        window.removeEventListener('resize', chapterUpdateHandler);
      }
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      runtime = undefined;
    };
  });
</script>

<div class={`throughline ${scrollStory ? 'throughline--story' : ''}`} id="throughline" style={`--era: ${era.color}`}>
  <div class="tl__top">
    <span class="tl__label"><span class="tl__dot" aria-hidden="true"></span> {scrollStory ? 'The long way here' : 'The throughline'}</span>
    <span class="tl__years">{era.years}</span>
    <button
      type="button"
      class="tl__toggle"
      onclick={() => (playing = !playing)}
      aria-label={playing ? 'Pause the flow animation' : 'Play the flow animation'}
    >
      {#if playing}
        <svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="3" height="9" rx="0.8"></rect><rect x="7" y="1.5" width="3" height="9" rx="0.8"></rect></svg>
      {:else}
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.6v8.8L10.4 6z"></path></svg>
      {/if}
      <span>{playing ? 'Pause' : 'Play'}</span>
    </button>
  </div>

  <div class="tl__stage" bind:this={stageEl}>
    <canvas
      bind:this={canvasEl}
      class="tl__canvas"
      role="img"
      aria-label={`Flowing strands of light coloured ${era.color} that bend around your pointer — the visual signature for ${era.years}: ${era.label}.`}
    ></canvas>
    {#if !mounted}
      <svg
        class="tl__fallback"
        viewBox={`0 0 ${fallback.width} ${fallback.height}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {#each fallback.paths as path}
          <path
            d={path.d}
            fill="none"
            stroke={path.bright ? fallbackStroke : era.color}
            stroke-opacity={path.opacity}
            stroke-width={path.width}
            stroke-linecap="round"
            stroke-linejoin="round"
          ></path>
        {/each}
        {#each fallback.packets as packet}
          <path d={packet.d} fill="none" stroke={fallbackStroke} stroke-opacity="0.7" stroke-width="1.6" stroke-linecap="round"></path>
          <circle cx={packet.cx} cy={packet.cy} r="3" fill={fallbackStroke}></circle>
        {/each}
      </svg>
    {/if}
    <span class="tl__hint" aria-hidden="true">{mounted ? 'Move across the field' : ''}</span>
  </div>

  {#if scrollStory}
    <div class="tl__story-state" aria-live="polite">
      <span>{String(era.index).padStart(2, '0')} / {era.years}</span>
      <strong>{era.label}</strong>
    </div>
  {:else}
  <div class="tl__tabs" role="group" aria-label="Chapters of the journey">
    {#each eras as item, i}
      <button
        type="button"
        class="tl__tab"
        class:is-active={i === selected}
        aria-pressed={i === selected}
        style={`--tab: ${item.color}`}
        onclick={() => (selected = i)}
      >
        <span class="tl__tab-mark" aria-hidden="true"></span>
        <span class="tl__tab-year">{item.short}</span>
        <span class="tl__tab-name">{item.tab}</span>
      </button>
    {/each}
  </div>

  <div class="tl__panel">
    <p class="tl__title">{era.label}</p>
    <p class="tl__summary">{era.summary}</p>
    <ul class="tl__highlights" aria-label={`Evidence from ${era.years}`}>
      {#each era.highlights as item}
        <li>
          {#if item.href}
            <a
              href={item.href}
              target={item.href.startsWith('http') ? '_blank' : undefined}
              rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              <span class="tl__chip-name">{item.name}</span>
              <span class="tl__chip-note">{item.note}</span>
            </a>
          {:else}
            <span class="tl__chip-name">{item.name}</span>
            <span class="tl__chip-note">{item.note}</span>
          {/if}
        </li>
      {/each}
    </ul>
  </div>

  {/if}

  <p class="visually-hidden" aria-live="polite">
    {era.years}: {era.label}. {era.summary}
  </p>
</div>

<style>
  .throughline {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    padding: 0.95rem;
    border: 1px solid var(--line);
    border-radius: var(--radius-lg);
    background:
      radial-gradient(90% 70% at 50% 20%, color-mix(in srgb, var(--era) 9%, transparent), transparent 70%),
      linear-gradient(180deg, var(--surface-2), var(--surface));
    box-shadow: 0 40px 80px -30px rgba(0, 0, 0, 0.7);
    transition: border-color 0.4s ease;
  }

  .throughline--story {
    height: 100%;
    min-height: min(76vh, 780px);
    padding: 0;
    gap: 1rem;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    justify-content: space-between;
  }

  .throughline--story .tl__top {
    padding: 0;
  }

  .throughline--story .tl__stage {
    flex: 1;
    aspect-ratio: auto;
    min-height: 300px;
    max-height: none;
    border-radius: 2px;
    background:
      radial-gradient(70% 90% at 50% 48%, color-mix(in srgb, var(--era) 13%, transparent), transparent 72%),
      #070908;
  }

  .throughline--story .tl__hint {
    right: 0;
    bottom: 0.5rem;
  }

  .tl__story-state {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    padding: 1rem 0 0.25rem;
    border-top: 1px solid var(--line);
  }

  .tl__story-state > span {
    font-family: var(--font-mono);
    font-size: 0.62rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--era);
  }

  .tl__story-state strong {
    max-width: 18ch;
    font-family: var(--font-display);
    font-size: clamp(1.45rem, 1.2rem + 0.9vw, 2rem);
    line-height: 0.98;
    letter-spacing: -0.035em;
    font-weight: 620;
    color: var(--text);
  }

  .tl__top {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding-inline: 0.2rem;
    font-family: var(--font-mono);
    font-size: 0.66rem;
    letter-spacing: 0.13em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .tl__label {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--text-2);
  }

  .tl__dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--era);
    box-shadow: 0 0 14px var(--era);
    transition: background 0.4s ease;
  }

  .tl__years {
    color: var(--faint);
  }

  .tl__toggle {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 2rem;
    padding: 0.3rem 0.65rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: transparent;
    color: var(--text-2);
    font: inherit;
    letter-spacing: 0.1em;
    cursor: pointer;
    transition:
      color 0.2s ease,
      border-color 0.2s ease,
      background 0.2s ease;
  }

  .tl__toggle svg {
    width: 10px;
    height: 10px;
    fill: currentColor;
  }

  .tl__toggle:hover {
    color: var(--text);
    border-color: var(--accent);
    background: color-mix(in srgb, var(--accent) 10%, transparent);
  }

  .tl__stage {
    position: relative;
    aspect-ratio: 16 / 10;
    min-height: 230px;
    max-height: 380px;
    width: 100%;
    border-radius: var(--radius-md);
    background:
      radial-gradient(70% 90% at 50% 45%, rgba(255, 255, 255, 0.035), transparent 70%),
      #070908;
    overflow: hidden;
  }

  .tl__canvas,
  .tl__fallback {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }

  .tl__canvas {
    cursor: crosshair;
    touch-action: pan-y;
  }

  .tl__hint {
    position: absolute;
    right: 0.9rem;
    bottom: 0.75rem;
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: rgba(242, 244, 236, 0.42);
    pointer-events: none;
  }

  .tl__tabs {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.4rem;
  }

  .tl__tab {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.2rem;
    min-height: 3.2rem;
    padding: 0.55rem 0.65rem 0.6rem;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: transparent;
    color: var(--muted);
    text-align: left;
    font: inherit;
    cursor: pointer;
    transition:
      border-color 0.25s ease,
      background 0.25s ease,
      color 0.25s ease;
  }

  .tl__tab:hover {
    border-color: var(--line-strong);
    color: var(--text);
  }

  .tl__tab.is-active {
    border-color: color-mix(in srgb, var(--tab) 65%, transparent);
    background: color-mix(in srgb, var(--tab) 12%, transparent);
    color: var(--text);
  }

  .tl__tab-mark {
    width: 16px;
    height: 3px;
    border-radius: 2px;
    background: var(--tab);
    opacity: 0.55;
    transition: opacity 0.25s ease;
  }

  .tl__tab.is-active .tl__tab-mark {
    opacity: 1;
    box-shadow: 0 0 10px var(--tab);
  }

  .tl__tab-year {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    letter-spacing: 0.06em;
    color: var(--text-2);
  }

  .tl__tab-name {
    font-size: 0.72rem;
    line-height: 1.25;
    color: var(--muted);
  }

  .tl__tab.is-active .tl__tab-name {
    color: var(--text-2);
  }

  .tl__panel {
    padding: 0.4rem 0.3rem 0.25rem;
    border-top: 1px solid var(--line);
    margin-top: 0.15rem;
  }

  .tl__title {
    margin-top: 0.75rem;
    font-family: var(--font-display);
    font-size: clamp(1.25rem, 1.1rem + 0.5vw, 1.55rem);
    font-weight: 600;
    letter-spacing: -0.015em;
    color: var(--text);
  }

  .tl__summary {
    margin-top: 0.45rem;
    font-size: 0.9rem;
    line-height: 1.62;
    color: var(--text-2);
    max-width: 58ch;
  }

  .tl__highlights {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.85rem;
    padding: 0;
  }

  .tl__highlights li {
    display: inline-flex;
    align-items: baseline;
    gap: 0.4rem;
    padding: 0.32rem 0.62rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.025);
    font-size: 0.74rem;
    line-height: 1.35;
  }

  .tl__highlights li:has(a) {
    transition:
      border-color 0.2s ease,
      background 0.2s ease;
  }

  .tl__highlights li:has(a):hover {
    border-color: color-mix(in srgb, var(--era) 60%, transparent);
    background: color-mix(in srgb, var(--era) 10%, transparent);
  }

  .tl__highlights a {
    display: inline-flex;
    align-items: baseline;
    gap: 0.4rem;
    color: inherit;
    text-decoration: none;
  }

  .tl__chip-name {
    color: var(--text);
    font-weight: 600;
  }

  .tl__chip-note {
    color: var(--muted);
    font-size: 0.7rem;
  }

  @media (max-width: 760px) {
    .throughline--story {
      min-height: 0;
      gap: 0.7rem;
    }

    .throughline--story .tl__stage {
      min-height: clamp(210px, 36svh, 320px);
      flex: none;
    }

    .tl__story-state {
      padding-top: 0.8rem;
    }
  }

  @media (max-width: 620px) {
    .throughline {
      padding: 0.75rem;
      border-radius: 20px;
    }

    .tl__stage {
      aspect-ratio: 4 / 3;
      min-height: 210px;
    }

    .tl__tabs {
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 0.3rem;
    }

    .tl__tab {
      padding: 0.5rem 0.4rem;
      min-height: 3rem;
    }

    .tl__tab-name {
      display: none;
    }

    .tl__tab-year {
      font-size: 0.64rem;
    }

    .tl__hint {
      display: none;
    }
  }
</style>
