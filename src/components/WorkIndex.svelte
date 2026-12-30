<script lang="ts">
  import { onMount } from 'svelte';
  import type { WorkCard } from '../lib/site';
  import { pad } from '../lib/format';

  let { items }: { items: WorkCard[] } = $props();

  let active = $state(-1);
  let canPreview = $state(false);
  let previewEl: HTMLDivElement | undefined = $state();

  let raf = 0;
  let current = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  const CARD_W = 288;
  const CARD_H = 236;

  onMount(() => {
    canPreview = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  });

  function setTarget(clientX: number, clientY: number) {
    const gap = 26;
    let x = clientX + gap;
    if (x + CARD_W > window.innerWidth - 12) x = clientX - CARD_W - gap;
    let y = clientY - CARD_H * 0.55;
    y = Math.max(12, Math.min(window.innerHeight - CARD_H - 12, y));
    target.x = Math.max(12, x);
    target.y = y;
  }

  function applyTransform() {
    if (previewEl) {
      previewEl.style.transform = `translate3d(${current.x.toFixed(1)}px, ${current.y.toFixed(1)}px, 0)`;
    }
  }

  function animate() {
    if (raf) return;
    const loop = () => {
      raf = 0;
      if (active < 0 || !previewEl) return;
      current.x += (target.x - current.x) * 0.2;
      current.y += (target.y - current.y) * 0.2;
      applyTransform();
      if (Math.abs(target.x - current.x) > 0.3 || Math.abs(target.y - current.y) > 0.3) {
        raf = requestAnimationFrame(loop);
      }
    };
    raf = requestAnimationFrame(loop);
  }

  function onListMove(event: PointerEvent) {
    if (!canPreview || active < 0) return;
    setTarget(event.clientX, event.clientY);
    animate();
  }

  function onRowEnter(index: number, event: PointerEvent) {
    if (!canPreview) return;
    setTarget(event.clientX, event.clientY);
    current = { ...target };
    active = index;
    applyTransform();
    animate();
  }

  function onRowFocus(index: number, event: FocusEvent) {
    if (!canPreview) return;
    const row = event.currentTarget as HTMLElement;
    const rect = row.getBoundingClientRect();
    const x = Math.max(12, Math.min(window.innerWidth - CARD_W - 12, rect.right * 0.5 - CARD_W / 2 + 80));
    const y = Math.max(12, Math.min(window.innerHeight - CARD_H - 12, rect.top - CARD_H * 0.35));
    target.x = x;
    target.y = y;
    current = { x, y };
    active = index;
    applyTransform();
  }

  const alienRows = ['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#'];
  const alienPixels = alienRows.flatMap((row, y) =>
    [...row].map((cell, x) => (cell === '#' ? { x, y } : null)).filter((p): p is { x: number; y: number } => p !== null),
  );
  const wormDots = Array.from({ length: 15 }, (_, i) => {
    const x = 14 + i * 17.4;
    const y = 78 + Math.sin(i * 0.72) * 24;
    return { x, y, r: 2.2 + (i < 5 ? 1.4 : 0), hot: i === 3 || i === 8 };
  });
</script>

<ul class="work-list" onpointermove={onListMove} onpointerleave={() => (active = -1)}>
  {#each items as item, i (item.slug)}
    <li class="work-row" style={`--row-accent: ${item.accent}`}>
      <a
        class="work-row__link"
        href={item.href}
        aria-label={`${item.title} — ${item.tagline} View case study`}
        onpointerenter={(e) => onRowEnter(i, e)}
        onfocus={(e) => onRowFocus(i, e)}
        onblur={() => (active = -1)}
      >
        <span class="work-row__num" aria-hidden="true">{pad(item.order)}</span>
        <span class="work-row__title display">{item.title}</span>
        <span class="work-row__desc">
          <span class="work-row__tagline">{item.tagline}</span>
          <span class="work-row__meta">{item.kind} · {item.stack.slice(0, 3).join(' / ')}</span>
        </span>
        <span class="work-row__arrow" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none">
            <path d="M4 12L12 4M5.5 4H12V10.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="square"></path>
          </svg>
        </span>
      </a>
    </li>
  {/each}
</ul>

{#if canPreview && active >= 0}
  {@const item = items[active]}
  <div
    class="preview"
    bind:this={previewEl}
    data-world={item.world}
    style={`--row-accent: ${item.accent}`}
    aria-hidden="true"
  >
    <div class="preview__frame">
      {#if item.world === 'hanji'}
        <div class="pv pv--hanji">
          <div class="pv-hanji__bar"><span>essay.md</span><span>Washi</span></div>
          <div class="pv-hanji__body">
            <div class="pv-hanji__word">hanji</div>
            <div class="pv-hanji__cols">
              <div class="pv-hanji__code">
                <span># A quiet place</span>
                <span>Write in **Markdown**</span>
                <span>- source stays visible</span>
                <span>- preview keeps pace</span>
              </div>
              <div class="pv-hanji__prose">
                <strong>A quiet place</strong>
                <em>Write in Markdown</em>
                <span>Source stays visible</span>
                <span>Preview keeps pace</span>
              </div>
            </div>
          </div>
          <span class="pv-hanji__seal">H</span>
        </div>
      {:else if item.world === 'telos'}
        <div class="pv pv--telos">
          <div class="pv-telos__top"><span>TELOS-S / SCHEMATIC</span><span>1,273 AA</span></div>
          <svg class="pv-telos__map" viewBox="0 0 240 92" fill="none">
            <line x1="12" y1="42" x2="228" y2="42" stroke="currentColor" stroke-opacity="0.25" stroke-width="1"></line>
            <rect x="60" y="30" width="43" height="24" stroke="#37e2be" stroke-opacity="0.7"></rect>
            <rect x="83" y="24" width="14" height="36" fill="#37e2be" fill-opacity="0.75"></rect>
            <rect x="136" y="34" width="5" height="16" fill="#ffd166"></rect>
            {#each [86, 92, 99, 140] as cx, k}
              <circle cx={cx} cy={k === 3 ? 42 : 22 + (k % 2) * 8} r="2.6" fill="#ffd166"></circle>
            {/each}
            <text x="12" y="74" fill="currentColor" fill-opacity="0.55" font-size="6" letter-spacing="1.2" font-family="monospace">1</text>
            <text x="72" y="74" fill="currentColor" fill-opacity="0.55" font-size="6" letter-spacing="1.2" font-family="monospace">RBD 319–541</text>
            <text x="190" y="74" fill="currentColor" fill-opacity="0.55" font-size="6" letter-spacing="1.2" font-family="monospace">1273</text>
            <path d="M12 60 H228" stroke="currentColor" stroke-opacity="0.15" stroke-dasharray="2 4"></path>
          </svg>
          <div class="pv-telos__seq">MFVFLVLLPLVSSQCVNLTTRTQLPPAYTNSFTRGVYYPDKVFRSSVLHSTQDLFLPFFS</div>
        </div>
      {:else if item.world === 'palm'}
        <div class="pv pv--palm">
          <div class="pv-palm__hud"><span>PALM BLASTERS</span><span>SCORE 04</span></div>
          <svg class="pv-palm__alien" viewBox="0 0 11 7" shape-rendering="crispEdges">
            {#each alienPixels as p (p.x + p.y * 11)}
              <rect x={p.x} y={p.y} width="0.92" height="0.92" fill="#4da6ff"></rect>
            {/each}
          </svg>
          <div class="pv-palm__hand"><span></span><span></span><span></span><span></span><span></span><span></span></div>
          <div class="pv-palm__grid" aria-hidden="true"></div>
          <div class="pv-palm__line"></div>
        </div>
      {:else}
        <div class="pv pv--worm">
          <div class="pv-worm__top"><span>C. ELEGANS PET</span><span>STATE · RESTING</span></div>
          <svg class="pv-worm__svg" viewBox="0 0 270 120" fill="none">
            <path
              d={wormDots.map((d, i) => `${i === 0 ? 'M' : 'L'}${d.x} ${d.y}`).join(' ')}
              stroke="#b6f05a"
              stroke-opacity="0.35"
              stroke-width="1"></path>
            {#each wormDots as d, i (i)}
              <circle cx={d.x} cy={d.y} r={d.r} fill={d.hot ? '#ffe0a8' : '#b6f05a'} fill-opacity={d.hot ? 1 : 0.8}></circle>
              {#if d.hot}
                <circle cx={d.x} cy={d.y} r="9" stroke="#b6f05a" stroke-opacity="0.4"></circle>
              {/if}
            {/each}
            <circle cx="14" cy="78" r="5" fill="#b6f05a"></circle>
          </svg>
          <div class="pv-worm__msg">“Okay, okay. Not scary anymore.”</div>
        </div>
      {/if}
    </div>
    <div class="preview__label">
      <span>{pad(item.order)} / {item.title}</span>
      <span>View case study →</span>
    </div>
  </div>
{/if}

<style>
  .work-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .work-row {
    border-top: 1px solid var(--line);
  }

  .work-row:last-child {
    border-bottom: 1px solid var(--line);
  }

  .work-row__link {
    position: relative;
    display: grid;
    grid-template-columns: 3.4rem minmax(0, 1.05fr) minmax(0, 1fr) 2.9rem;
    grid-template-areas: 'num title desc arrow';
    align-items: center;
    column-gap: clamp(1rem, 2.6vw, 2.5rem);
    padding: clamp(1.35rem, 2.5vw, 2.05rem) 0.35rem;
    color: var(--paper);
    text-decoration: none;
    isolation: isolate;
  }

  .work-row__link::before {
    content: '';
    position: absolute;
    inset: 0 -0.85rem;
    z-index: -1;
    background: linear-gradient(90deg, rgba(239, 233, 220, 0.055), rgba(239, 233, 220, 0.015) 70%, transparent);
    opacity: 0;
    transition: opacity 0.4s var(--ease);
  }

  .work-row__link::after {
    content: '';
    position: absolute;
    left: -0.85rem;
    top: 22%;
    bottom: 22%;
    width: 2px;
    background: var(--row-accent);
    transform: scaleY(0);
    transform-origin: top;
    transition: transform 0.4s var(--ease);
  }

  .work-row__link:hover::before,
  .work-row__link:focus-visible::before {
    opacity: 1;
  }

  .work-row__link:hover::after,
  .work-row__link:focus-visible::after {
    transform: scaleY(1);
  }

  .work-row__num {
    grid-area: num;
    align-self: start;
    padding-top: 0.55em;
    font-family: var(--font-mono);
    font-size: 0.688rem;
    letter-spacing: 0.1em;
    color: var(--muted);
    transition: color 0.3s ease;
  }

  .work-row__link:hover .work-row__num,
  .work-row__link:focus-visible .work-row__num {
    color: var(--row-accent);
  }

  .work-row__title {
    grid-area: title;
    display: block;
    font-size: clamp(2.2rem, 1.35rem + 3.3vw, 4.5rem);
    line-height: 0.95;
    transition: transform 0.45s var(--ease);
  }

  .work-row__link:hover .work-row__title,
  .work-row__link:focus-visible .work-row__title {
    transform: translateX(0.45rem);
  }

  .work-row__desc {
    grid-area: desc;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    min-width: 0;
  }

  .work-row__tagline {
    font-size: 0.95rem;
    line-height: 1.5;
    color: var(--paper-2);
    max-width: 38ch;
  }

  .work-row__meta {
    font-family: var(--font-mono);
    font-size: 0.625rem;
    letter-spacing: 0.1em;
    line-height: 1.5;
    text-transform: uppercase;
    color: var(--muted);
  }

  .work-row__arrow {
    grid-area: arrow;
    justify-self: end;
    display: grid;
    place-items: center;
    width: 2.6rem;
    height: 2.6rem;
    border: 1px solid var(--line-strong);
    border-radius: 50%;
    color: var(--paper);
    transition:
      background 0.35s var(--ease),
      border-color 0.35s var(--ease),
      color 0.35s var(--ease),
      transform 0.45s var(--ease);
  }

  .work-row__arrow svg {
    width: 15px;
    height: 15px;
  }

  .work-row__link:hover .work-row__arrow,
  .work-row__link:focus-visible .work-row__arrow {
    background: var(--row-accent);
    border-color: var(--row-accent);
    color: #0b0c0e;
    transform: rotate(45deg);
  }

  /* Floating preview */
  .preview {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 60;
    width: 288px;
    pointer-events: none;
    will-change: transform;
    filter: drop-shadow(0 24px 40px rgba(0, 0, 0, 0.5));
  }

  .preview__frame {
    height: 196px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: #0c0e11;
  }

  .preview__label {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.55rem 0.15rem 0;
    font-family: var(--font-mono);
    font-size: 0.586rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--paper-2);
    text-shadow: 0 1px 8px rgba(0, 0, 0, 0.9);
  }

  .preview__label span:last-child {
    color: var(--row-accent);
  }

  .pv {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  /* HANJI */
  .pv--hanji {
    display: flex;
    flex-direction: column;
    background: #e8dfcc;
    color: #1b1915;
  }

  .pv-hanji__bar {
    display: flex;
    justify-content: space-between;
    padding: 0.5rem 0.75rem;
    border-bottom: 1px solid rgba(27, 25, 21, 0.18);
    font-family: var(--font-mono);
    font-size: 0.5rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #6d6455;
  }

  .pv-hanji__body {
    position: relative;
    flex: 1;
    padding: 0.7rem 0.8rem;
  }

  .pv-hanji__word {
    font-family: var(--font-display);
    font-size: 1.55rem;
    line-height: 1;
    color: #1b1915;
  }

  .pv-hanji__cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.7rem;
    margin-top: 0.65rem;
  }

  .pv-hanji__code {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-family: var(--font-mono);
    font-size: 0.44rem;
    line-height: 1.4;
    color: #5b5346;
    white-space: nowrap;
  }

  .pv-hanji__code span:first-child {
    color: #c8452a;
    font-weight: 500;
  }

  .pv-hanji__prose {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    font-family: var(--font-serif);
    font-size: 0.5rem;
    line-height: 1.45;
    color: #2a2721;
  }

  .pv-hanji__prose strong {
    font-family: var(--font-display);
    font-size: 0.85rem;
    font-weight: 500;
  }

  .pv-hanji__seal {
    position: absolute;
    right: 0.75rem;
    bottom: 0.65rem;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    background: #c8452a;
    color: #f1e8d6;
    font-family: var(--font-display);
    font-size: 0.7rem;
    font-style: italic;
  }

  /* TELOS */
  .pv--telos {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 0.7rem 0.8rem;
    background:
      radial-gradient(90% 80% at 30% 20%, rgba(55, 226, 190, 0.18), transparent 65%),
      #041211;
    color: #dcf6ee;
  }

  .pv-telos__top {
    display: flex;
    justify-content: space-between;
    font-family: var(--font-mono);
    font-size: 0.48rem;
    letter-spacing: 0.14em;
    color: #7da79d;
  }

  .pv-telos__map {
    width: 100%;
    height: auto;
  }

  .pv-telos__seq {
    font-family: var(--font-mono);
    font-size: 0.42rem;
    letter-spacing: 0.14em;
    color: #37e2be;
    white-space: nowrap;
    overflow: hidden;
    opacity: 0.75;
  }

  /* PALM */
  .pv--palm {
    background:
      radial-gradient(circle, rgba(233, 231, 255, 0.1) 1px, transparent 1.4px) 0 0 / 14px 14px,
      linear-gradient(160deg, #14183c, #070917 70%);
    color: #e9e7ff;
  }

  .pv-palm__hud {
    display: flex;
    justify-content: space-between;
    padding: 0.55rem 0.75rem;
    font-family: var(--font-mono);
    font-size: 0.48rem;
    letter-spacing: 0.14em;
    color: #a9a7d6;
  }

  .pv-palm__alien {
    position: absolute;
    top: 44px;
    left: 50%;
    width: 110px;
    transform: translateX(-50%);
    filter: drop-shadow(0 0 12px rgba(77, 166, 255, 0.65));
  }

  .pv-palm__hand {
    position: absolute;
    left: 50%;
    bottom: 22px;
    display: grid;
    grid-template-columns: repeat(6, 10px);
    gap: 3px;
    transform: translateX(-50%) rotate(-8deg);
    filter: drop-shadow(0 0 10px rgba(167, 123, 255, 0.7));
  }

  .pv-palm__hand span {
    height: 12px;
    background: #a77bff;
  }

  .pv-palm__hand span:nth-child(2),
  .pv-palm__hand span:nth-child(5) {
    height: 24px;
    margin-top: -12px;
  }

  .pv-palm__hand span:nth-child(3),
  .pv-palm__hand span:nth-child(4) {
    height: 18px;
    margin-top: -6px;
  }

  .pv-palm__line {
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 70px;
    width: 2px;
    background: linear-gradient(180deg, rgba(77, 166, 255, 0), #4da6ff 60%, #c6ff4a);
    box-shadow: 0 0 10px #4da6ff;
    transform: translateX(-50%);
  }

  /* WORM */
  .pv--worm {
    background:
      radial-gradient(circle, rgba(182, 240, 90, 0.1) 1px, transparent 1.4px) 0 0 / 16px 16px,
      radial-gradient(80% 70% at 50% 55%, rgba(182, 240, 90, 0.12), transparent 70%),
      #081108;
    color: #e4f3da;
  }

  .pv-worm__top {
    display: flex;
    justify-content: space-between;
    padding: 0.55rem 0.75rem;
    font-family: var(--font-mono);
    font-size: 0.48rem;
    letter-spacing: 0.14em;
    color: #84a07a;
  }

  .pv-worm__svg {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 250px;
    transform: translate(-50%, -52%);
  }

  .pv-worm__msg {
    position: absolute;
    left: 50%;
    bottom: 10px;
    transform: translateX(-50%);
    padding: 0.25rem 0.5rem;
    border: 1px solid rgba(182, 240, 90, 0.4);
    background: rgba(8, 17, 8, 0.85);
    font-family: var(--font-mono);
    font-size: 0.48rem;
    color: #b6f05a;
    white-space: nowrap;
  }

  @media (max-width: 880px) {
    .work-row__link {
      grid-template-columns: 2.3rem minmax(0, 1fr) 2.6rem;
      grid-template-areas:
        'num title arrow'
        '. desc desc';
      row-gap: 0.75rem;
      align-items: start;
      padding: 1.5rem 0.2rem;
    }

    .work-row__num {
      padding-top: 0.35em;
    }

    .work-row__arrow {
      width: 2.35rem;
      height: 2.35rem;
    }

    .work-row__link::after {
      left: -0.55rem;
    }

    .work-row__link::before {
      inset: 0 -0.55rem;
    }
  }

  @media (max-width: 520px) {
    .work-row__title {
      font-size: clamp(2rem, 10.5vw, 2.9rem);
    }
  }
</style>
