<script lang="ts">
  import { onMount } from 'svelte';

  const NODES = 21;

  interface Pt {
    x: number;
    y: number;
    r: number;
  }

  let energy = $state(72);
  let arousal = $state(0);
  let touches = $state(0);
  let meals = $state(0);
  let napping = $state(false);
  let motion = $state(true);
  let message = $state('“Hello. I am mostly neurons.”');
  let tone = $state<'idle' | 'startle' | 'calm' | 'hungry' | 'feed'>('idle');
  let recoil = $state(false);
  let pellet = $state(false);
  let inView = $state(true);
  let tick = $state(0);

  let stageEl: HTMLDivElement | undefined = $state();
  let timers: number[] = [];
  let lastAction = 0;

  const reduceQuery = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  const stateLabel = $derived(
    napping
      ? 'Napping'
      : energy < 24
        ? 'Hungry'
        : arousal > 0.62
          ? 'Habituated'
          : 'Exploring',
  );

  const mood = $derived(
    napping
      ? 'Low activity — energy is fine. It is just resting.'
      : energy < 24
        ? 'Energy is low. Its chemo neurons are looking for a pellet.'
        : arousal > 0.62
          ? 'Touch response is fading — it has learned this is harmless.'
          : 'Tactile response is live. Every touch wakes the same circuit.',
  );

  function later(fn: () => void, ms: number) {
    const id = window.setTimeout(() => {
      timers = timers.filter((t) => t !== id);
      fn();
    }, ms);
    timers.push(id);
  }

  function wake() {
    napping = false;
    if (lastAction > 0) lastAction = performance.now();
  }

  function touch() {
    wake();
    touches += 1;
    const before = arousal;
    arousal = Math.min(1, arousal + 0.24);
    if (before < 0.2) {
      message = '“Ah! Startle response. It recoils.”';
      tone = 'startle';
      if (motion) {
        recoil = true;
        later(() => (recoil = false), 260);
      }
    } else if (before < 0.55) {
      message = '“Grumbles, then holds its ground.”';
      tone = 'calm';
    } else {
      message = '“Okay, okay. Not scary anymore.”';
      tone = 'calm';
    }
  }

  function feed() {
    wake();
    if (pellet) return;
    const hungry = energy < 40;
    message = hungry
      ? '“Smells food — turning toward the pellet.”'
      : '“A pellet? It seems mostly indifferent.”';
    tone = 'feed';
    pellet = true;
    const gain = hungry ? 30 : 12;
    later(() => {
      pellet = false;
      energy = Math.min(100, energy + gain);
      meals += 1;
      arousal = Math.max(0, arousal - 0.18);
      message = hungry
        ? '“Ate it. Energy restored, alarm response relaxes.”'
        : '“Took a polite nibble. Energy topped up.”';
      tone = 'calm';
    }, motion ? 1100 : 250);
  }

  function wormPoints(time: number): Pt[] {
    const pts: Pt[] = [];
    for (let i = 0; i < NODES; i += 1) {
      const t = i / (NODES - 1);
      const x = 70 + t * 470;
      const wave = motion ? Math.sin(time * 1.7 - t * 6.4) * (8 + 14 * (1 - t)) : 0;
      const baseY = 150 + Math.sin(t * 2.6 + 0.4) * 16 - t * 12;
      const y = baseY + wave;
      const r = 15 - t * 6.5 + (i === 0 ? 2 : 0);
      pts.push({ x, y, r });
    }
    return pts;
  }

  const points = $derived(wormPoints(tick / 1000));
  const bodyPath = $derived(points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '));
  const head = $derived(points[0]);
  const tail = $derived(points[points.length - 1]);

  const hotNodes = [1, 4, 9, 13];
  const neuronNodes = [2, 6, 11, 16];

  onMount(() => {
    let timer = 0;
    let last = performance.now();
    motion = !(reduceQuery?.matches ?? false);
    tick = performance.now();

    const loop = () => {
      const now = performance.now();
      const dt = Math.min(0.2, (now - last) / 1000);
      last = now;

      if (inView && document.visibilityState === 'visible') {
        energy = Math.max(8, energy - dt * 0.32);
        arousal = Math.max(0, arousal - dt * 0.022);
        if (motion && !napping) tick = now;
        if (!napping && now - lastAction > 26000 && energy > 26) {
          napping = true;
          message = '“Zzz. Sleep drive rose quietly. Poke it or drop a pellet.”';
          tone = 'idle';
        }
      }
      timer = window.setTimeout(loop, motion ? 66 : 400);
    };

    lastAction = performance.now();
    timer = window.setTimeout(loop, 66);

    const onMotion = () => {
      motion = !reduceQuery?.matches;
      tick = performance.now();
    };
    reduceQuery?.addEventListener('change', onMotion);

    let ro: IntersectionObserver | undefined;
    if (stageEl && 'IntersectionObserver' in window) {
      ro = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 },
      );
      ro.observe(stageEl);
    }

    return () => {
      window.clearTimeout(timer);
      for (const id of timers) window.clearTimeout(id);
      reduceQuery?.removeEventListener('change', onMotion);
      ro?.disconnect();
    };
  });
</script>

<div class="pet" bind:this={stageEl}>
  <div class="pet__hud" aria-hidden="true">
    <span class="pet__brand">C. Elegans Pet · field pet</span>
    <span class="pet__state">State <strong>{stateLabel}</strong></span>
  </div>

  <div class="pet__stage">
    <div class="pet__water" aria-hidden="true">
      {#each Array.from({ length: 9 }, (_, i) => i) as i (i)}
        <span
          class="pet__ripple"
          style={`left: ${10 + ((i * 37) % 80)}%; top: ${18 + ((i * 23) % 62)}%; animation-delay: ${(i * 0.9).toFixed(1)}s`}
        ></span>
      {/each}
    </div>

    {#if pellet}
      <div class="pet__pellet" aria-hidden="true">
        <span class="pet__pellet-dot"></span>
        <span class="pet__pellet-label">food pellet</span>
      </div>
    {/if}

    <svg
      class="pet__svg"
      class:is-recoiling={recoil}
      viewBox="0 0 600 260"
      role="img"
      aria-label={`A virtual C. elegans worm with ${NODES} body nodes. Current state: ${stateLabel}. ${message}`}
    >
      <g class="pet__grid" aria-hidden="true">
        {#each Array.from({ length: 11 }, (_, i) => 30 + i * 54) as x (x)}
          <line x1={x} x2={x} y1="16" y2="244"></line>
        {/each}
        {#each Array.from({ length: 5 }, (_, i) => 33 + i * 48) as y (y)}
          <line x1="30" x2="570" y1={y} y2={y}></line>
        {/each}
      </g>

      <g class="pet__worm">
        <path class="pet__shadow" d={bodyPath}></path>
        <path class="pet__body" d={bodyPath}></path>
        {#each points as p, i (i)}
          {#if i > 0 && i < NODES - 1}
            <circle cx={p.x} cy={p.y} r={p.r * 0.34} fill={hotNodes.includes(i) ? '#f4ffc4' : '#b6f05a'} opacity={hotNodes.includes(i) ? 1 : 0.9}></circle>
          {/if}
        {/each}
        {#each neuronNodes as idx (idx)}
          <circle class="pet__neuron" cx={points[idx].x} cy={points[idx].y} r="9" fill="none" stroke="#b6f05a" stroke-width="1"></circle>
        {/each}
        <circle cx={head.x} cy={head.y} r={head.r + 2} fill="#b6f05a" opacity="0.18"></circle>
        <circle cx={head.x} cy={head.y} r={head.r} fill="#d7ff86"></circle>
        <circle cx={head.x - 4} cy={head.y - 3} r="2.4" fill="#0b160b"></circle>
        <circle cx={tail.x} cy={tail.y} r={tail.r} fill="#b6f05a"></circle>
        <text
          x="26"
          y="30"
          fill="#b6f05a"
          font-family="IBM Plex Mono, monospace"
          font-size="8"
          letter-spacing="1.8"
        >
          HEAD · {touches} TOUCH{touches === 1 ? '' : 'ES'}
        </text>
      </g>
    </svg>

    <div class="pet__bubble" role="status" aria-live="polite" data-tone={tone}>
      <span class="pet__bubble-mark" aria-hidden="true">◉</span>
      <span>{message}</span>
    </div>
  </div>

  <div class="pet__controls">
    <div class="pet__actions">
      <button type="button" class="pet__btn pet__btn--primary" onclick={touch}>
        Touch the worm
      </button>
      <button type="button" class="pet__btn" onclick={feed} disabled={pellet}>
        Drop a food pellet
      </button>
    </div>

    <div class="pet__meters" aria-hidden="true">
      <div class="pet__meter">
        <span class="pet__meter-label">Energy</span>
        <div class="pet__track"><div class="pet__fill pet__fill--energy" style={`width: ${energy}%`}></div></div>
        <span class="pet__meter-val">{Math.round(energy)}%</span>
      </div>
      <div class="pet__meter">
        <span class="pet__meter-label">Touch response</span>
        <div class="pet__track"><div class="pet__fill pet__fill--arousal" style={`width: ${Math.round(arousal * 100)}%`}></div></div>
        <span class="pet__meter-val">{Math.round(arousal * 100)}%</span>
      </div>
    </div>
  </div>

  <p class="pet__mood">
    <span class="pet__mood-label">Derived from the model</span>
    {mood}
    <span class="pet__mood-stat">Meals {meals} · Touches {touches}</span>
  </p>
</div>

<style>
  .pet {
    border: 1px solid rgba(228, 243, 218, 0.15);
    background:
      radial-gradient(80% 80% at 50% 34%, rgba(182, 240, 90, 0.1), transparent 66%),
      linear-gradient(160deg, #0d1c0e, #060d06 72%);
    color: #e4f3da;
    box-shadow: 0 26px 60px rgba(0, 0, 0, 0.4);
    overflow: hidden;
  }

  .pet__hud {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem 0.95rem;
    border-bottom: 1px solid rgba(228, 243, 218, 0.15);
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #84a07a;
  }

  .pet__state strong {
    color: #b6f05a;
    font-weight: 500;
  }

  .pet__stage {
    position: relative;
    overflow: hidden;
    background:
      radial-gradient(circle, rgba(182, 240, 90, 0.14) 1px, transparent 1.4px) 0 0 / 22px 22px;
  }

  .pet__water {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .pet__ripple {
    position: absolute;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    border: 1px solid rgba(182, 240, 90, 0.36);
    animation: pet-ripple 5.5s ease-out infinite;
  }

  @keyframes pet-ripple {
    0% {
      transform: scale(0.6);
      opacity: 0;
    }
    18% {
      opacity: 0.9;
    }
    100% {
      transform: scale(4.2);
      opacity: 0;
    }
  }

  .pet__svg {
    position: relative;
    width: 100%;
    height: auto;
    aspect-ratio: 600 / 260;
    overflow: visible;
  }

  .pet__grid line {
    stroke: rgba(182, 240, 90, 0.1);
    stroke-width: 1;
    stroke-dasharray: 1 5;
  }

  .pet__worm {
    transition: transform 0.26s cubic-bezier(0.3, 1.4, 0.5, 1);
  }

  .pet__svg.is-recoiling .pet__worm {
    transform: translate(-26px, -12px) rotate(-2deg);
  }

  .pet__shadow {
    fill: none;
    stroke: rgba(4, 10, 4, 0.6);
    stroke-width: 26;
    stroke-linecap: round;
    stroke-linejoin: round;
    transform: translate(4px, 12px);
  }

  .pet__body {
    fill: none;
    stroke: #6f9a32;
    stroke-width: 24;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .pet__neuron {
    transform-box: fill-box;
    transform-origin: center;
    animation: pet-pulse 2.8s ease-in-out infinite;
  }

  .pet__neuron:nth-of-type(2) {
    animation-delay: 0.5s;
  }

  .pet__neuron:nth-of-type(3) {
    animation-delay: 1.1s;
  }

  .pet__neuron:nth-of-type(4) {
    animation-delay: 1.7s;
  }

  @keyframes pet-pulse {
    0%,
    100% {
      opacity: 0.25;
      transform: scale(0.85);
    }
    50% {
      opacity: 0.75;
      transform: scale(1.18);
    }
  }

  .pet__pellet {
    position: absolute;
    left: 50%;
    top: 10%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.35rem;
    transform: translateX(-50%);
    animation: pet-drop 1.05s cubic-bezier(0.5, 0, 0.85, 0.5) forwards;
    pointer-events: none;
  }

  .pet__pellet-dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #f4ffc4, #b6f05a 55%, #5f8522);
    box-shadow: 0 0 14px rgba(182, 240, 90, 0.7);
  }

  .pet__pellet-label {
    font-family: var(--font-mono);
    font-size: 0.55rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #b6f05a;
    white-space: nowrap;
  }

  @keyframes pet-drop {
    from {
      transform: translate(-50%, 0);
      opacity: 0;
    }
    15% {
      opacity: 1;
    }
    to {
      transform: translate(-50%, 90px);
      opacity: 0.15;
    }
  }

  .pet__bubble {
    position: absolute;
    left: clamp(0.75rem, 2vw, 1.25rem);
    bottom: clamp(0.75rem, 2vw, 1.15rem);
    display: inline-flex;
    align-items: baseline;
    gap: 0.5rem;
    max-width: min(78%, 27rem);
    padding: 0.45rem 0.7rem;
    border: 1px solid rgba(182, 240, 90, 0.32);
    background: rgba(6, 13, 6, 0.82);
    backdrop-filter: blur(6px);
    font-family: var(--font-mono);
    font-size: 0.66rem;
    line-height: 1.55;
    color: #d5efc2;
  }

  .pet__bubble-mark {
    flex: none;
    color: #b6f05a;
    font-size: 0.58rem;
    transform: translateY(-1px);
  }

  .pet__bubble[data-tone='startle'] {
    border-color: rgba(255, 90, 42, 0.55);
  }

  .pet__bubble[data-tone='startle'] .pet__bubble-mark {
    color: #ff8a63;
  }

  .pet__controls {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 1rem 1.75rem;
    align-items: center;
    padding: 0.95rem;
    border-top: 1px solid rgba(228, 243, 218, 0.15);
  }

  .pet__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .pet__btn {
    padding: 0.65rem 0.85rem;
    border: 1px solid rgba(228, 243, 218, 0.3);
    background: transparent;
    color: #e4f3da;
    font-family: var(--font-mono);
    font-size: 0.62rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    transition:
      background 0.2s ease,
      border-color 0.2s ease,
      color 0.2s ease;
  }

  .pet__btn:hover:not(:disabled) {
    border-color: #b6f05a;
    color: #b6f05a;
  }

  .pet__btn:focus-visible {
    outline-color: #b6f05a;
  }

  .pet__btn--primary {
    background: #b6f05a;
    border-color: #b6f05a;
    color: #081108;
  }

  .pet__btn--primary:hover:not(:disabled) {
    background: #d0fa82;
    border-color: #d0fa82;
    color: #081108;
  }

  .pet__btn:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .pet__meters {
    display: grid;
    gap: 0.5rem;
    min-width: 0;
  }

  .pet__meter {
    display: grid;
    grid-template-columns: 6.6rem minmax(0, 1fr) 2.6rem;
    align-items: center;
    gap: 0.65rem;
    font-family: var(--font-mono);
    font-size: 0.56rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #84a07a;
  }

  .pet__track {
    height: 4px;
    background: rgba(228, 243, 218, 0.12);
    overflow: hidden;
  }

  .pet__fill {
    height: 100%;
    transition: width 0.4s ease;
  }

  .pet__fill--energy {
    background: #b6f05a;
  }

  .pet__fill--arousal {
    background: #ffe0a8;
  }

  .pet__meter-val {
    text-align: right;
    color: #e4f3da;
    font-variant-numeric: tabular-nums;
  }

  .pet__mood {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.35rem 0.75rem;
    padding: 0.75rem 0.95rem 0.85rem;
    border-top: 1px solid rgba(228, 243, 218, 0.15);
    font-size: 0.78rem;
    line-height: 1.55;
    color: #a9c59e;
  }

  .pet__mood-label {
    font-family: var(--font-mono);
    font-size: 0.56rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #b6f05a;
  }

  .pet__mood-stat {
    margin-left: auto;
    font-family: var(--font-mono);
    font-size: 0.58rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #84a07a;
    white-space: nowrap;
  }

  @media (max-width: 760px) {
    .pet__controls {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 520px) {
    .pet__brand {
      display: none;
    }

    .pet__hud {
      justify-content: flex-end;
    }

    .pet__bubble {
      max-width: calc(100% - 1.5rem);
      font-size: 0.6rem;
    }

    .pet__meter {
      grid-template-columns: 5.4rem minmax(0, 1fr) 2.4rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .pet__ripple,
    .pet__neuron {
      animation: none;
    }

    .pet__pellet {
      animation-duration: 0.01ms;
    }
  }
</style>
