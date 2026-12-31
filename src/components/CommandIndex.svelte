<script lang="ts">
  import { onMount } from 'svelte';
  import type { SearchItem } from '../lib/site';

  let { items }: { items: SearchItem[] } = $props();

  let open = $state(false);
  let query = $state('');
  let active = $state(0);
  let shortcut = $state('⌘K');

  let dialogEl: HTMLDialogElement | undefined = $state();
  let inputEl: HTMLInputElement | undefined = $state();
  let resultsEl: HTMLUListElement | undefined = $state();

  interface Scored {
    item: SearchItem;
    score: number;
    order: number;
  }

  const results = $derived.by<Scored[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return items
        .filter((item) => item.group !== 'Journey' || item.meta === 'Chapter')
        .slice(0, 15)
        .map((item, order) => ({ item, score: 0, order }));
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return items
      .map((item, order) => {
        const title = item.title.toLowerCase();
        const subtitle = item.subtitle.toLowerCase();
        const meta = (item.meta ?? '').toLowerCase();
        const group = item.group.toLowerCase();
        const keywords = (item.keywords ?? '').toLowerCase();
        const haystack = `${title} ${subtitle} ${meta} ${group} ${keywords}`;
        if (!tokens.every((t) => haystack.includes(t))) return { item, score: 0, order };

        let score = 1;
        for (const token of tokens) {
          if (title === token) score += 8;
          else if (title.startsWith(token)) score += 5;
          else if (title.includes(token)) score += 3;
          if (subtitle.includes(token)) score += 1.5;
          if (group.includes(token)) score += 0.5;
        }
        return { item, score, order };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.order - b.order)
      .slice(0, 40);
  });

  function openDialog() {
    if (!dialogEl || open) return;
    open = true;
    query = '';
    active = 0;
    if (typeof dialogEl.showModal === 'function') {
      if (!dialogEl.open) dialogEl.showModal();
    } else {
      dialogEl.setAttribute('open', '');
    }
    requestAnimationFrame(() => {
      inputEl?.focus();
      inputEl?.select();
    });
  }

  function closeDialog() {
    if (!dialogEl) return;
    if (typeof dialogEl.close === 'function') {
      if (dialogEl.open) dialogEl.close();
    } else {
      dialogEl.removeAttribute('open');
    }
    open = false;
  }

  function go(item: SearchItem | undefined) {
    if (!item) return;
    closeDialog();
    window.location.assign(item.href);
  }

  function move(delta: number) {
    if (!results.length) return;
    active = (active + delta + results.length) % results.length;
    requestAnimationFrame(() => {
      const el = resultsEl?.querySelector<HTMLElement>(`#search-result-${active}`);
      el?.scrollIntoView({ block: 'nearest' });
    });
  }

  function onInput(event: Event) {
    query = (event.currentTarget as HTMLInputElement).value;
    active = 0;
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      active = 0;
    } else if (event.key === 'End') {
      event.preventDefault();
      active = Math.max(0, results.length - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(results[active]?.item);
    }
  }

  function onDialogClick(event: MouseEvent) {
    if (event.target === dialogEl) closeDialog();
  }

  onMount(() => {
    const isMac = /Mac|iPhone|iPad|iPod/i.test(
      (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
        navigator.platform ??
        '',
    );
    shortcut = isMac ? '⌘K' : 'Ctrl K';

    const onGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (open) closeDialog();
        else openDialog();
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  });
</script>

<button
  type="button"
  class="search-trigger"
  aria-haspopup="dialog"
  onclick={openDialog}
>
  <svg class="search-trigger__icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="7" cy="7" r="4.25" stroke="currentColor" stroke-width="1.4"></circle>
    <path d="M10.4 10.4 14 14" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"></path>
  </svg>
  <span class="search-trigger__label">Search</span>
  <span class="visually-hidden"> pages, work, Journal entries and selected chapters</span>
  <span class="search-trigger__kbd" aria-hidden="true">{shortcut}</span>
</button>

<dialog
  bind:this={dialogEl}
  class="search-dialog"
  aria-labelledby="search-title"
  onclose={() => {
    open = false;
  }}
  onclick={onDialogClick}
>
  <div class="search-panel">
    <h2 id="search-title" class="visually-hidden">Site search</h2>
    <div class="search-input-row">
      <svg class="search-input-row__icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="7" cy="7" r="4.25" stroke="currentColor" stroke-width="1.4"></circle>
        <path d="M10.4 10.4 14 14" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"></path>
      </svg>
      <input
        bind:this={inputEl}
        class="search-input"
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls="search-results"
        aria-autocomplete="list"
        aria-activedescendant={results.length ? `search-result-${active}` : undefined}
        placeholder="Search work, writing, projects and chapters…"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        value={query}
        oninput={onInput}
        onkeydown={onKeydown}
      />
      <button type="button" class="search-esc" onclick={closeDialog} aria-label="Close search">
        esc
      </button>
    </div>

    {#if results.length}
      <ul bind:this={resultsEl} id="search-results" class="search-results" role="listbox" aria-label="Results">
        {#each results as result, i}
          <li
            id={`search-result-${i}`}
            class="search-result"
            class:is-active={i === active}
            role="option"
            aria-selected={i === active}
            onmouseenter={() => (active = i)}
          >
            <button type="button" class="search-result__btn" onclick={() => go(result.item)}>
              <span class="search-result__main">
                <span class="search-result__title">{result.item.title}</span>
                <span class="search-result__subtitle">{result.item.subtitle}</span>
              </span>
              <span class="search-result__meta">
                <span class="search-result__group">{result.item.meta ?? result.item.group}</span>
                <span class="search-result__arrow" aria-hidden="true">↗</span>
              </span>
            </button>
          </li>
        {/each}
      </ul>
    {:else}
      <div class="search-empty">
        <p>No matches for “{query}”.</p>
        <p class="search-empty__hint">Try a project (HANJI, Palm Blasters), a tool (Tauri, QML, Rust) or an era (Firefox OS, Arduino).</p>
      </div>
    {/if}

    <div class="search-foot" aria-hidden="true">
      <span><span class="kbd">↑</span> <span class="kbd">↓</span> move</span>
      <span><span class="kbd">↵</span> open</span>
      <span><span class="kbd">esc</span> close</span>
      {#if !query.trim()}
        <span class="search-foot__note">Type to search writing, projects and the journey</span>
      {/if}
    </div>
  </div>
</dialog>

<style>
  .search-trigger {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    height: 2.35rem;
    padding: 0 0.5rem 0 0.7rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.03);
    color: var(--text-2);
    font-family: var(--font-mono);
    font-size: 0.68rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    transition:
      color 0.2s ease,
      border-color 0.2s ease,
      background 0.2s ease;
  }

  .search-trigger:hover {
    color: var(--text);
    border-color: var(--line-strong);
    background: rgba(255, 255, 255, 0.06);
  }

  .search-trigger__icon {
    width: 14px;
    height: 14px;
    flex: none;
  }

  .search-trigger__kbd {
    padding: 0.1rem 0.36rem;
    border: 1px solid var(--line);
    border-radius: 5px;
    font-size: 0.6rem;
    color: var(--muted);
    white-space: nowrap;
  }

  .search-dialog {
    position: fixed;
    top: 9vh;
    left: 50%;
    transform: translateX(-50%);
    width: min(680px, calc(100vw - 1.5rem));
    max-width: none;
    max-height: 82vh;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--text);
    overflow: visible;
  }

  .search-dialog::backdrop {
    background: rgba(3, 5, 4, 0.78);
    backdrop-filter: blur(8px);
  }

  .search-dialog[open] {
    animation: search-in 0.24s var(--ease) both;
  }

  @keyframes search-in {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(-10px) scale(0.985);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0) scale(1);
    }
  }

  .search-panel {
    display: flex;
    flex-direction: column;
    max-height: 82vh;
    border: 1px solid var(--line-strong);
    border-radius: 20px;
    background: linear-gradient(180deg, var(--surface-2), var(--surface));
    box-shadow: 0 40px 100px -20px rgba(0, 0, 0, 0.85);
    overflow: hidden;
  }

  .search-input-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.95rem 1rem 0.95rem 1.15rem;
    border-bottom: 1px solid var(--line);
  }

  .search-input-row__icon {
    width: 18px;
    height: 18px;
    flex: none;
    color: var(--accent);
  }

  .search-input {
    flex: 1;
    min-width: 0;
    height: 2.2rem;
    border: 0;
    background: transparent;
    color: var(--text);
    font-family: var(--font-sans);
    font-size: 1.05rem;
    outline: none;
  }

  .search-input::placeholder {
    color: var(--faint);
  }

  .search-input-row:focus-within {
    box-shadow: inset 0 -1px 0 var(--accent);
  }

  .search-esc {
    flex: none;
    padding: 0.25rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 7px;
    background: transparent;
    color: var(--muted);
    font-family: var(--font-mono);
    font-size: 0.64rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
  }

  .search-esc:hover {
    color: var(--accent);
    border-color: var(--line-strong);
  }

  .search-results {
    list-style: none;
    margin: 0;
    padding: 0.5rem;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .search-result {
    border-radius: 12px;
  }

  .search-result.is-active {
    background: rgba(255, 255, 255, 0.055);
  }

  .search-result__btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    width: 100%;
    padding: 0.7rem 0.8rem;
    border: 0;
    border-radius: 12px;
    background: transparent;
    color: inherit;
    text-align: left;
    cursor: pointer;
  }

  .search-result.is-active .search-result__btn {
    box-shadow: inset 2px 0 0 var(--accent);
  }

  .search-result__main {
    display: flex;
    flex-direction: column;
    gap: 0.18rem;
    min-width: 0;
  }

  .search-result__title {
    font-family: var(--font-display);
    font-size: 1.02rem;
    font-weight: 600;
    line-height: 1.25;
    color: var(--text);
  }

  .search-result__subtitle {
    font-size: 0.82rem;
    line-height: 1.45;
    color: var(--muted);
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .search-result__meta {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex: none;
  }

  .search-result__group {
    padding: 0.18rem 0.5rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    font-family: var(--font-mono);
    font-size: 0.58rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
    white-space: nowrap;
  }

  .search-result.is-active .search-result__group {
    color: var(--accent);
    border-color: color-mix(in srgb, var(--accent) 40%, transparent);
  }

  .search-result__arrow {
    color: var(--faint);
    font-size: 0.85rem;
  }

  .search-result.is-active .search-result__arrow {
    color: var(--accent);
  }

  .search-empty {
    padding: 2rem 1.3rem;
  }

  .search-empty p {
    color: var(--text);
    font-size: 0.98rem;
  }

  .search-empty__hint {
    margin-top: 0.5rem;
    color: var(--muted) !important;
    font-size: 0.86rem !important;
  }

  .search-foot {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    padding: 0.7rem 1rem;
    border-top: 1px solid var(--line);
    background: rgba(0, 0, 0, 0.22);
    font-family: var(--font-mono);
    font-size: 0.62rem;
    letter-spacing: 0.06em;
    color: var(--muted);
  }

  .search-foot__note {
    margin-left: auto;
    color: var(--faint);
  }

  @media (max-width: 620px) {
    .search-trigger__label {
      display: none;
    }

    .search-trigger {
      padding: 0 0.55rem;
    }

    .search-trigger__kbd {
      display: none;
    }

    .search-dialog {
      top: 4vh;
      max-height: 90vh;
    }

    .search-panel {
      max-height: 90vh;
    }

    .search-result__group {
      display: none;
    }

    .search-foot__note {
      display: none;
    }
  }
</style>
