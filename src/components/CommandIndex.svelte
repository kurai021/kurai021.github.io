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
      return items.map((item, order) => ({ item, score: 0, order }));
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
      .sort((a, b) => b.score - a.score || a.order - b.order);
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
      const el = resultsEl?.querySelector<HTMLElement>(`#index-result-${active}`);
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
    // Clicks on the backdrop target the dialog element itself.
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
  class="index-trigger"
  aria-haspopup="dialog"
  aria-label="Open the index to search pages, work and journal"
  onclick={openDialog}
>
  <svg class="index-trigger__icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="7" cy="7" r="4.25" stroke="currentColor" stroke-width="1.3"></circle>
    <path d="M10.4 10.4L14 14" stroke="currentColor" stroke-width="1.3"></path>
  </svg>
  <span class="index-trigger__label">Index</span>
  <span class="index-trigger__kbd" aria-hidden="true">{shortcut}</span>
</button>

<dialog
  bind:this={dialogEl}
  class="index-dialog"
  aria-labelledby="index-title"
  onclose={() => {
    open = false;
  }}
  onclick={onDialogClick}
>
  <div class="index-panel">
    <h2 id="index-title" class="visually-hidden">Index search</h2>
    <div class="index-input-row">
      <span class="index-prompt" aria-hidden="true">›</span>
      <input
        bind:this={inputEl}
        class="index-input"
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls="index-results"
        aria-autocomplete="list"
        aria-activedescendant={results.length ? `index-result-${active}` : undefined}
        placeholder="Search pages, work and journal…"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        value={query}
        oninput={onInput}
        onkeydown={onKeydown}
      />
      <button type="button" class="index-esc" onclick={closeDialog} aria-label="Close index">
        esc
      </button>
    </div>

    <div class="index-results-wrap">
      {#if results.length}
        <ul class="index-results" id="index-results" role="listbox" aria-label="Results" bind:this={resultsEl}>
          {#each results as entry, i (entry.item.href)}
            {#if i === 0 || results[i - 1].item.group !== entry.item.group}
              <li class="index-group" role="presentation">{entry.item.group}</li>
            {/if}
            <li
              id={`index-result-${i}`}
              class="index-result"
              class:is-active={i === active}
              role="option"
              aria-selected={i === active}
              onclick={() => go(entry.item)}
              onmousemove={() => {
                if (active !== i) active = i;
              }}
            >
              <span class="index-result__mark" aria-hidden="true">→</span>
              <span class="index-result__body">
                <span class="index-result__title">{entry.item.title}</span>
                <span class="index-result__subtitle">{entry.item.subtitle}</span>
              </span>
              {#if entry.item.meta}
                <span class="index-result__meta">{entry.item.meta}</span>
              {/if}
            </li>
          {/each}
        </ul>
      {:else}
        <div class="index-empty" role="status">
          <p class="index-empty__title">No matches in the index.</p>
          <p class="index-empty__hint">Try “HANJI”, “genome”, “journal” or “about”.</p>
        </div>
      {/if}
    </div>

    <div class="index-foot" aria-hidden="true">
      <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
      <span><kbd>↵</kbd> open</span>
      <span><kbd>esc</kbd> close</span>
      <span class="index-foot__note">Compiled at build time · no tracking</span>
    </div>
  </div>
</dialog>

<style>
  .index-trigger {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    height: 2.2rem;
    padding: 0 0.6rem;
    border: 1px solid var(--line);
    background: transparent;
    color: var(--paper-2);
    font-family: var(--font-mono);
    font-size: 0.688rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    transition:
      border-color 0.25s ease,
      color 0.25s ease,
      background 0.25s ease;
  }

  .index-trigger:hover {
    border-color: var(--line-strong);
    color: var(--paper);
    background: rgba(239, 233, 220, 0.05);
  }

  .index-trigger__icon {
    width: 13px;
    height: 13px;
    flex: none;
  }

  .index-trigger__kbd {
    display: inline-flex;
    align-items: center;
    padding: 0.14rem 0.35rem;
    border: 1px solid var(--line);
    font-size: 0.6rem;
    letter-spacing: 0.06em;
    color: var(--muted);
  }

  .index-dialog {
    width: min(92vw, 44rem);
    max-height: 74vh;
    margin: 11vh auto auto;
    padding: 0;
    border: 1px solid var(--line-strong);
    background: #0c0e11;
    color: var(--paper);
    box-shadow:
      0 40px 100px rgba(0, 0, 0, 0.65),
      0 0 0 1px rgba(0, 0, 0, 0.4);
    overflow: hidden;
  }

  .index-dialog::backdrop {
    background: rgba(4, 5, 6, 0.72);
    backdrop-filter: blur(5px);
  }

  .index-panel {
    display: flex;
    flex-direction: column;
    max-height: 74vh;
  }

  .index-input-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.95rem 1.1rem;
    border-bottom: 1px solid var(--line);
  }

  .index-prompt {
    font-family: var(--font-mono);
    font-size: 1.1rem;
    color: var(--signal);
    line-height: 1;
    flex: none;
  }

  .index-input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--paper);
    font-family: var(--font-mono);
    font-size: 0.95rem;
    letter-spacing: 0.01em;
    padding: 0.2rem 0;
  }

  .index-input::placeholder {
    color: var(--faint);
  }

  .index-input-row:focus-within {
    box-shadow: inset 0 -1px 0 var(--signal);
  }

  .index-esc {
    flex: none;
    border: 1px solid var(--line);
    background: transparent;
    color: var(--muted);
    font-family: var(--font-mono);
    font-size: 0.625rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 0.25rem 0.5rem;
  }

  .index-esc:hover {
    color: var(--paper);
    border-color: var(--line-strong);
  }

  .index-results-wrap {
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 0.5rem 0.55rem 0.65rem;
  }

  .index-results {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .index-group {
    padding: 0.8rem 0.65rem 0.35rem;
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--faint);
  }

  .index-result {
    display: flex;
    align-items: baseline;
    gap: 0.8rem;
    padding: 0.62rem 0.65rem;
    border-left: 2px solid transparent;
    cursor: pointer;
    transition:
      background 0.15s ease,
      border-color 0.15s ease;
  }

  .index-result.is-active {
    background: rgba(239, 233, 220, 0.065);
    border-left-color: var(--signal);
  }

  .index-result__mark {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    color: var(--faint);
    flex: none;
    width: 1rem;
    transform: translateX(-2px);
    opacity: 0;
    transition:
      opacity 0.15s ease,
      transform 0.2s var(--ease);
  }

  .index-result.is-active .index-result__mark {
    opacity: 1;
    color: var(--signal);
    transform: none;
  }

  .index-result__body {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
    flex: 1;
  }

  .index-result__title {
    font-size: 0.95rem;
    font-weight: 500;
    color: var(--paper);
    line-height: 1.35;
  }

  .index-result__subtitle {
    font-size: 0.78rem;
    line-height: 1.45;
    color: var(--muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .index-result__meta {
    flex: none;
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--faint);
    white-space: nowrap;
  }

  .index-empty {
    padding: 2.4rem 1rem 2.6rem;
    text-align: center;
  }

  .index-empty__title {
    font-family: var(--font-display);
    font-size: 1.6rem;
    color: var(--paper);
  }

  .index-empty__hint {
    margin-top: 0.4rem;
    font-size: 0.82rem;
    color: var(--muted);
  }

  .index-foot {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.65rem 1.1rem;
    border-top: 1px solid var(--line);
    background: #0a0c0f;
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--faint);
    flex-wrap: wrap;
  }

  .index-foot kbd {
    display: inline-block;
    padding: 0.05rem 0.3rem;
    margin-right: 0.15rem;
    border: 1px solid var(--line);
    font-family: inherit;
    font-size: 0.58rem;
    color: var(--muted);
  }

  .index-foot__note {
    margin-left: auto;
    color: var(--faint);
  }

  @media (min-width: 561px) {
    .index-trigger {
      height: 2.35rem;
      padding: 0 0.75rem;
      gap: 0.5rem;
    }
  }

  @media (max-width: 720px) {
    .index-trigger__kbd {
      display: none;
    }

    .index-result__meta {
      display: none;
    }

    .index-foot__note {
      display: none;
    }

    .index-dialog {
      margin-top: 8vh;
      max-height: 78vh;
    }

    .index-panel {
      max-height: 78vh;
    }
  }

  @media (max-width: 350px) {
    .index-trigger__label {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
    }
  }
</style>
