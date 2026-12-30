<script lang="ts">
  const DEFAULT_SOURCE = [
    '# A thought worth keeping.',
    '',
    'Write in **Markdown** and watch it take shape beside you. The source stays visible; the preview keeps pace.',
    '',
    '- Source-first, always',
    '- Quick Open with `Ctrl + P`',
    '- Every document is a plain file',
    '',
    '> The words remain files. Yours to keep.',
    '',
    '```sh',
    'hanji essay.md',
    '```',
  ].join('\n');

  let source = $state(DEFAULT_SOURCE);
  let mode = $state<'source' | 'split' | 'read'>('split');

  const preview = $derived(renderMarkdown(source));
  const words = $derived(source.trim() ? source.trim().split(/\s+/).length : 0);
  const minutes = $derived(Math.max(1, Math.round(words / 210)));

  function escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inline(raw: string): string {
    let text = escapeHtml(raw);
    const codes: string[] = [];
    text = text.replace(/`([^`]+)`/g, (_match, code: string) => {
      codes.push(code);
      return `\u0000${codes.length - 1}\u0000`;
    });
    text = text.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|\/[^\s)]*)\)/g,
      (_match, label: string, url: string) => {
        const external = /^https?:/.test(url);
        return `<a href="${url}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`;
      },
    );
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    text = text.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    text = text.replace(/(^|[^_])_([^_\s][^_]*)_/g, '$1<em>$2</em>');
    text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    text = text.replace(/\u0000(\d+)\u0000/g, (_match, index: string) => `<code>${codes[Number(index)]}</code>`);
    return text;
  }

  /** A deliberately small Markdown subset for the sketch. Input is escaped before any tags are added. */
  function renderMarkdown(markdown: string): string {
    const lines = markdown.replace(/\r\n/g, '\n').split('\n');
    const out: string[] = [];
    let paragraph: string[] = [];
    let i = 0;

    const flushParagraph = () => {
      if (paragraph.length) {
        out.push(`<p>${paragraph.map(inline).join('<br />')}</p>`);
        paragraph = [];
      }
    };

    while (i < lines.length) {
      const line = lines[i];

      if (/^```/.test(line)) {
        flushParagraph();
        const lang = line.slice(3).trim();
        const code: string[] = [];
        i += 1;
        while (i < lines.length && !/^```/.test(lines[i])) {
          code.push(lines[i]);
          i += 1;
        }
        i += 1;
        out.push(
          `<pre><code${lang ? ` class="lang-${escapeHtml(lang)}"` : ''}>${escapeHtml(code.join('\n'))}</code></pre>`,
        );
        continue;
      }

      if (/^\s*$/.test(line)) {
        flushParagraph();
        i += 1;
        continue;
      }

      const heading = line.match(/^(#{1,4})\s+(.*)$/);
      if (heading) {
        flushParagraph();
        // Shift levels by one: the preview lives inside a page that already has an h1.
        const level = Math.min(6, heading[1].length + 1);
        const tag = `h${level}`;
        out.push(`<${tag} class="md-h md-h${heading[1].length}">${inline(heading[2])}</${tag}>`);
        i += 1;
        continue;
      }

      if (/^(\*\*\*|---|___)\s*$/.test(line)) {
        flushParagraph();
        out.push('<hr />');
        i += 1;
        continue;
      }

      if (/^>\s?/.test(line)) {
        flushParagraph();
        const quote: string[] = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quote.push(lines[i].replace(/^>\s?/, ''));
          i += 1;
        }
        out.push(`<blockquote><p>${quote.map(inline).join('<br />')}</p></blockquote>`);
        continue;
      }

      if (/^\s*[-*+]\s+/.test(line)) {
        flushParagraph();
        const items: string[] = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(`<li>${inline(lines[i].replace(/^\s*[-*+]\s+/, ''))}</li>`);
          i += 1;
        }
        out.push(`<ul>${items.join('')}</ul>`);
        continue;
      }

      if (/^\s*\d+[.)]\s+/.test(line)) {
        flushParagraph();
        const items: string[] = [];
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          items.push(`<li>${inline(lines[i].replace(/^\s*\d+[.)]\s+/, ''))}</li>`);
          i += 1;
        }
        out.push(`<ol>${items.join('')}</ol>`);
        continue;
      }

      paragraph.push(line);
      i += 1;
    }

    flushParagraph();
    return out.join('\n');
  }
</script>

<div class="demo">
  <div class="demo__chrome">
    <div class="demo__dots" aria-hidden="true"><span></span><span></span><span></span></div>
    <span class="demo__file">essay.md <span class="demo__dim">— HANJI sketch</span></span>
    <div class="demo__modes" role="group" aria-label="View mode">
      <button type="button" class:is-active={mode === 'source'} aria-pressed={mode === 'source'} onclick={() => (mode = 'source')}>
        Source
      </button>
      <button type="button" class:is-active={mode === 'split'} aria-pressed={mode === 'split'} onclick={() => (mode = 'split')}>
        Split
      </button>
      <button type="button" class:is-active={mode === 'read'} aria-pressed={mode === 'read'} onclick={() => (mode = 'read')}>
        Read
      </button>
    </div>
  </div>

  <div class="demo__body" data-mode={mode}>
    <div class="demo__pane demo__pane--source">
      <div class="demo__pane-label" aria-hidden="true">Markdown · Source</div>
      <textarea
        class="demo__textarea"
        bind:value={source}
        aria-label="Editable Markdown source"
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
      ></textarea>
    </div>
    <div class="demo__pane demo__pane--preview">
      <div class="demo__pane-label" aria-hidden="true">Reading view</div>
      <div class="demo__preview" tabindex="0" aria-label="Rendered Markdown preview">
        {@html preview}
      </div>
    </div>
  </div>

  <div class="demo__status">
    <span>{words} words · {minutes} min read</span>
    <span class="demo__status-right">A small web sketch — not the HANJI app</span>
  </div>
</div>

<style>
  .demo {
    --d-paper: #f1e9d8;
    --d-paper-2: #e7ddc9;
    --d-ink: #1c1a16;
    --d-muted: #766c5c;
    --d-line: rgba(28, 26, 22, 0.16);
    --d-accent: #c8452a;
    border: 1px solid rgba(27, 25, 21, 0.28);
    background: var(--d-paper);
    color: var(--d-ink);
    box-shadow: 0 26px 60px rgba(24, 18, 10, 0.2);
    font-family: var(--font-sans);
  }

  .demo__chrome {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.65rem 0.9rem;
    border-bottom: 1px solid var(--d-line);
    background: var(--d-paper-2);
  }

  .demo__dots {
    display: flex;
    gap: 5px;
    flex: none;
  }

  .demo__dots span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    border: 1px solid rgba(28, 26, 22, 0.35);
  }

  .demo__dots span:first-child {
    background: var(--d-accent);
    border-color: var(--d-accent);
  }

  .demo__file {
    font-family: var(--font-mono);
    font-size: 0.65rem;
    letter-spacing: 0.06em;
    color: var(--d-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  .demo__dim {
    color: var(--d-muted);
  }

  .demo__modes {
    display: flex;
    gap: 2px;
    margin-left: auto;
    flex: none;
  }

  .demo__modes button {
    border: 1px solid transparent;
    background: transparent;
    padding: 0.28rem 0.55rem;
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--d-muted);
    transition:
      color 0.2s ease,
      border-color 0.2s ease,
      background 0.2s ease;
  }

  .demo__modes button:hover {
    color: var(--d-ink);
  }

  .demo__modes button.is-active {
    background: var(--d-ink);
    color: var(--d-paper);
    border-color: var(--d-ink);
  }

  .demo__body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }

  .demo__body[data-mode='source'],
  .demo__body[data-mode='read'] {
    grid-template-columns: minmax(0, 1fr);
  }

  .demo__body[data-mode='source'] .demo__pane--preview,
  .demo__body[data-mode='read'] .demo__pane--source {
    display: none;
  }

  .demo__pane {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .demo__pane--preview {
    border-left: 1px solid var(--d-line);
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.35), transparent 40%);
  }

  .demo__body[data-mode='source'] .demo__pane--preview,
  .demo__body[data-mode='read'] .demo__pane--source {
    border-left: 0;
  }

  .demo__pane-label {
    padding: 0.6rem 1rem 0.35rem;
    font-family: var(--font-mono);
    font-size: 0.56rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--d-muted);
  }

  .demo__textarea {
    width: 100%;
    height: 100%;
    min-height: 21rem;
    padding: 0.35rem 1rem 1.1rem;
    border: 0;
    outline: 0;
    resize: none;
    background: transparent;
    color: #2b2822;
    font-family: var(--font-mono);
    font-size: 0.79rem;
    line-height: 1.8;
    tab-size: 2;
  }

  .demo__textarea:focus-visible {
    outline: 2px solid var(--d-accent);
    outline-offset: -3px;
  }

  .demo__preview {
    flex: 1;
    padding: 0.35rem 1.15rem 1.2rem;
    overflow-y: auto;
    max-height: 32rem;
    font-size: 0.9rem;
    line-height: 1.65;
    color: #3a352c;
  }

  .demo__preview:focus-visible {
    outline: 2px solid var(--d-accent);
    outline-offset: -3px;
  }

  .demo__preview :global(.md-h1) {
    font-family: var(--font-display);
    font-size: clamp(1.6rem, 2.4vw, 2.1rem);
    font-weight: 500;
    line-height: 1.05;
    letter-spacing: -0.02em;
    color: var(--d-ink);
    margin-bottom: 0.55em;
  }

  .demo__preview :global(.md-h2) {
    font-family: var(--font-display);
    font-size: 1.4rem;
    font-weight: 500;
    line-height: 1.1;
    color: var(--d-ink);
    margin: 1em 0 0.4em;
  }

  .demo__preview :global(.md-h3),
  .demo__preview :global(.md-h4),
  .demo__preview :global(.md-h5),
  .demo__preview :global(.md-h6) {
    font-family: var(--font-sans);
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--d-ink);
    margin: 1em 0 0.35em;
  }

  .demo__preview :global(p) {
    margin: 0 0 0.85em;
  }

  .demo__preview :global(strong) {
    color: var(--d-ink);
    font-weight: 600;
  }

  .demo__preview :global(em) {
    font-family: var(--font-display);
    font-size: 1.06em;
  }

  .demo__preview :global(ul),
  .demo__preview :global(ol) {
    margin: 0 0 0.9em;
    padding-left: 1.15em;
  }

  .demo__preview :global(li) {
    margin-bottom: 0.3em;
  }

  .demo__preview :global(li::marker) {
    color: var(--d-accent);
  }

  .demo__preview :global(blockquote) {
    margin: 1.1em 0;
    padding-left: 0.9rem;
    border-left: 2px solid var(--d-accent);
    font-family: var(--font-display);
    font-style: italic;
    font-size: 1.15rem;
    line-height: 1.3;
    color: var(--d-ink);
  }

  .demo__preview :global(blockquote p) {
    margin: 0;
  }

  .demo__preview :global(code) {
    padding: 0.1em 0.35em;
    background: rgba(28, 26, 22, 0.08);
    font-family: var(--font-mono);
    font-size: 0.82em;
    color: var(--d-ink);
  }

  .demo__preview :global(pre) {
    margin: 1em 0;
    padding: 0.7rem 0.85rem;
    background: #1c1a16;
    color: #ece3d1;
    overflow-x: auto;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    line-height: 1.7;
  }

  .demo__preview :global(pre code) {
    padding: 0;
    background: transparent;
    color: inherit;
    font-size: inherit;
  }

  .demo__preview :global(a) {
    color: var(--d-ink);
    text-decoration-color: var(--d-accent);
    text-underline-offset: 0.2em;
  }

  .demo__preview :global(hr) {
    border: 0;
    height: 1px;
    background: var(--d-line);
    margin: 1.2em 0;
  }

  .demo__status {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    padding: 0.55rem 0.9rem;
    border-top: 1px solid var(--d-line);
    background: var(--d-paper-2);
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--d-muted);
  }

  .demo__status-right {
    color: var(--d-accent);
  }

  @media (max-width: 680px) {
    .demo__file .demo__dim {
      display: none;
    }

    .demo__dots {
      display: none;
    }

    .demo__body {
      grid-template-columns: minmax(0, 1fr);
    }

    .demo__pane--preview {
      border-left: 0;
      border-top: 1px solid var(--d-line);
    }

    .demo__body[data-mode='split'] .demo__pane--source {
      border-bottom: 1px solid var(--d-line);
    }

    .demo__textarea {
      min-height: 15rem;
    }

    .demo__status-right {
      color: var(--d-muted);
    }
  }
</style>
