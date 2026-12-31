<script lang="ts">
  type Phase = 'off' | 'loading' | 'booting' | 'signing' | 'ready' | 'stopped' | 'error';

  interface V86Like {
    add_listener(event: string, listener: (value: number) => void): void;
    remove_listener?: (event: string, listener: (value: number) => void) => void;
    serial0_send(text: string): void;
    stop(): void;
    destroy?(): void;
  }

  let phase = $state<Phase>('off');
  let output = $state('');
  let input = $state('');
  let history = $state<string[]>([]);
  let historyIndex = $state(-1);
  let failure = $state('');
  let startedOnce = $state(false);
  let terminalEl: HTMLDivElement | undefined = $state();
  let inputEl: HTMLInputElement | undefined = $state();

  const MAX_CHARS = 28_000;

  const statusLabel = $derived(
    phase === 'off'
      ? 'Not started'
      : phase === 'loading'
        ? 'Fetching emulator'
        : phase === 'booting'
          ? 'Booting Linux'
          : phase === 'signing'
            ? 'Signing in as root'
            : phase === 'ready'
              ? 'Running · root shell'
              : phase === 'stopped'
                ? 'Stopped'
                : 'Could not start',
  );

  const busy = $derived(phase === 'loading' || phase === 'booting' || phase === 'signing');
  const live = $derived(phase === 'booting' || phase === 'signing' || phase === 'ready');

  const guideCommands = [
    'uname -a',
    'cat /etc/issue',
    'cat /proc/version',
    'free',
    'df -h',
    'ls /',
  ];

  let emulator: V86Like | undefined;
  let decoder: TextDecoder | undefined;
  let raw = '';
  let cleanBuffer = '';
  let loginSent = false;
  let bootTimer: number | undefined;
  let promptTimer: number | undefined;
  let autoScroll = true;

  // Streaming serial filter state (ANSI sequences and CRLF are split across bytes).
  let pendingCR = false;
  let escState = 0; // 0 none · 1 ESC · 2 CSI · 3 OSC · 4 charset · 5 OSC-ESC
  let outputScheduled = false;

  function scheduleOutput() {
    if (outputScheduled) return;
    outputScheduled = true;
    requestAnimationFrame(() => {
      outputScheduled = false;
      output = cleanBuffer;
      if (autoScroll && terminalEl) terminalEl.scrollTop = terminalEl.scrollHeight;
    });
  }

  function pushClean(text: string) {
    if (!text) return;
    let next = cleanBuffer + text;
    if (next.length > MAX_CHARS) {
      const cut = next.indexOf('\n', next.length - MAX_CHARS);
      next = '…\n' + next.slice(cut === -1 ? next.length - MAX_CHARS : cut + 1);
    }
    cleanBuffer = next;
    scheduleOutput();
  }

  function feedChar(ch: string) {
    if (pendingCR) {
      pendingCR = false;
      if (ch === '\n') {
        pushClean('\n');
        return;
      }
      pushClean('\n');
    }

    if (escState === 1) {
      if (ch === '[') escState = 2;
      else if (ch === ']') escState = 3;
      else if (ch === '(' || ch === ')') escState = 4;
      else escState = 0;
      return;
    }
    if (escState === 2) {
      if (ch >= '@' && ch <= '~') escState = 0;
      return;
    }
    if (escState === 3) {
      if (ch === '\x07') escState = 0;
      else if (ch === '\x1b') escState = 5;
      return;
    }
    if (escState === 4 || escState === 5) {
      escState = 0;
      return;
    }

    if (ch === '\x1b') {
      escState = 1;
      return;
    }
    if (ch === '\r') {
      pendingCR = true;
      return;
    }
    if (ch === '\b') {
      if (cleanBuffer.length) {
        cleanBuffer = cleanBuffer.slice(0, -1);
        scheduleOutput();
      }
      return;
    }
    if (ch === '\x00' || ch === '\x07' || ch === '\x0f' || ch === '\x0e') return;
    pushClean(ch);
  }

  function detectBoot() {
    const tail = raw.slice(-400);
    if (!loginSent && phase === 'booting' && /login:\s*$/i.test(tail)) {
      loginSent = true;
      phase = 'signing';
      window.setTimeout(() => {
        if (emulator && phase === 'signing') emulator.serial0_send('root\n');
      }, 80);
      window.setTimeout(() => {
        if (phase === 'signing') markReady();
      }, 5000);
      return;
    }
    if (phase === 'signing' && (/\/root%/.test(tail) || /~ #\s*$/.test(tail))) {
      markReady();
    }
  }

  function markReady() {
    if (phase === 'ready') return;
    phase = 'ready';
    if (bootTimer) window.clearTimeout(bootTimer);
    if (promptTimer) window.clearTimeout(promptTimer);
    bootTimer = undefined;
    promptTimer = undefined;
  }

  function onSerialByte(byte: number) {
    if (!decoder) return;
    const chunk = decoder.decode(new Uint8Array([byte]), { stream: true });
    if (!chunk) return;
    raw = (raw + chunk).slice(-4000);
    for (const ch of chunk) feedChar(ch);
    detectBoot();
  }

  function onTerminalScroll() {
    if (!terminalEl) return;
    const gap = terminalEl.scrollHeight - terminalEl.scrollTop - terminalEl.clientHeight;
    autoScroll = gap < 48;
  }

  async function loadV86(): Promise<void> {
    const w = window as Window & { V86?: new (config: Record<string, unknown>) => V86Like };
    if (w.V86) return;
    await new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>('script[data-v86]');
      if (existing) {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('emulator script failed to load')), {
          once: true,
        });
        return;
      }
      const script = document.createElement('script');
      script.src = '/machine/libv86.js';
      script.async = true;
      script.dataset.v86 = 'true';
      script.addEventListener('load', () => resolve(), { once: true });
      script.addEventListener('error', () => reject(new Error('emulator script failed to load')), {
        once: true,
      });
      document.head.appendChild(script);
    });
  }

  async function start() {
    if (busy || live) return;
    phase = 'loading';
    failure = '';
    output = '';
    raw = '';
    cleanBuffer = '';
    autoScroll = true;
    loginSent = false;
    historyIndex = -1;
    startedOnce = true;
    pendingCR = false;
    escState = 0;
    decoder = new TextDecoder('utf-8');

    try {
      await loadV86();
      const w = window as Window & { V86?: new (config: Record<string, unknown>) => V86Like };
      if (!w.V86) throw new Error('emulator unavailable');

      cleanUpEmulator();
      phase = 'booting';
      emulator = new w.V86({
        wasm_path: '/machine/v86.wasm',
        memory_size: 32 * 1024 * 1024,
        vga_memory_size: 1024 * 1024,
        bios: { url: '/machine/bios/seabios.bin' },
        vga_bios: { url: '/machine/bios/vgabios.bin' },
        cdrom: { url: '/machine/linux.iso' },
        autostart: true,
        disable_speaker: true,
      });
      emulator.add_listener('serial0-output-byte', onSerialByte);

      bootTimer = window.setTimeout(() => {
        if (phase === 'booting' || phase === 'signing' || phase === 'loading') {
          failure =
            'The machine did not finish booting in time. This can happen on very slow or busy devices — stop and try again.';
          phase = 'error';
          cleanUpEmulator();
        }
      }, 30_000);
    } catch (error) {
      failure =
        error instanceof Error && error.message
          ? `The emulator could not be loaded (${error.message}). Check your connection and try again.`
          : 'The emulator could not be loaded.';
      phase = 'error';
      cleanUpEmulator();
    }
  }

  function cleanUpEmulator() {
    if (bootTimer) window.clearTimeout(bootTimer);
    if (promptTimer) window.clearTimeout(promptTimer);
    bootTimer = undefined;
    promptTimer = undefined;
    if (emulator) {
      try {
        emulator.remove_listener?.('serial0-output-byte', onSerialByte);
      } catch {
        /* ignore */
      }
      try {
        emulator.stop();
      } catch {
        /* ignore */
      }
      try {
        emulator.destroy?.();
      } catch {
        /* ignore */
      }
      emulator = undefined;
    }
  }

  function stop() {
    cleanUpEmulator();
    loginSent = false;
    phase = 'stopped';
  }

  function restart() {
    stop();
    void start();
  }

  function send(command: string) {
    const cmd = command.trim();
    if (!cmd || !emulator || phase !== 'ready') return;
    autoScroll = true;
    if (history[history.length - 1] !== cmd) history = [...history, cmd].slice(-40);
    historyIndex = history.length;
    emulator.serial0_send(cmd + '\n');
  }

  function onSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (phase !== 'ready' || !emulator) return;
    send(input);
    input = '';
  }

  function runGuide(command: string) {
    if (phase !== 'ready') return;
    send(command);
    inputEl?.focus();
  }

  function onInputKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowUp') {
      if (!history.length) return;
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input = history[historyIndex] ?? '';
    } else if (event.key === 'ArrowDown') {
      if (!history.length) return;
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input = history[historyIndex] ?? '';
    }
  }

  function focusTerminal() {
    if (phase === 'ready') inputEl?.focus();
  }
</script>

<div class="machine">
  <div class="machine__main">
    <div class="machine__window">
      <div class="machine__bar">
        <span class="machine__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="machine__bar-title">serial0 · buildroot linux · i686</span>
        <span class="machine__status" class:is-live={phase === 'ready'} role="status" aria-live="polite">
          <span class="machine__status-dot" aria-hidden="true"></span>
          {statusLabel}
        </span>
      </div>

      {#if phase === 'off' || phase === 'stopped' || phase === 'error'}
        <div class="machine__idle">
          <p class="machine__idle-line"><span aria-hidden="true">$</span> ./start --machine linux --serial-only</p>
          <p class="machine__idle-title">
            {phase === 'stopped' ? 'Machine stopped.' : phase === 'error' ? 'That did not work.' : 'A real Linux machine, running in this tab.'}
          </p>
          {#if phase === 'error'}
            <p class="machine__idle-note" role="alert">{failure}</p>
          {:else if phase === 'stopped'}
            <p class="machine__idle-note">
              The virtual machine has been shut down and its memory released. Start a fresh one whenever you like.
            </p>
          {:else}
            <p class="machine__idle-note">
              Not a simulated prompt: an x86 emulator boots Buildroot Linux, drops you into a root shell
              over the serial console, and runs entirely on your own device. No network adapter, no
              server, nothing typed leaves this tab.
            </p>
          {/if}
          <div class="machine__idle-actions">
            <button type="button" class="btn btn--primary" onclick={start}>
              {phase === 'off' ? 'Boot Linux' : phase === 'stopped' ? 'Boot again' : 'Try again'}
              <span class="btn__arrow" aria-hidden="true">→</span>
            </button>
            <span class="machine__idle-size">~8 MB downloaded on demand</span>
          </div>
        </div>
      {:else if phase === 'loading' || phase === 'booting' || phase === 'signing'}
        <div class="machine__terminal" bind:this={terminalEl} onscroll={onTerminalScroll} tabindex="0" aria-label="Serial console output">
          <pre class="machine__pre">{output || '$ fetching emulator…'}</pre>
        </div>
        <div class="machine__bootline" aria-hidden="true">
          <span class="machine__spinner"></span>
          {phase === 'loading' ? 'Fetching the emulator and disk image…' : phase === 'signing' ? 'Signing in as root…' : 'Booting Buildroot Linux — first boot takes a few seconds…'}
        </div>
      {:else}
        <div class="machine__terminal" bind:this={terminalEl} onscroll={onTerminalScroll} tabindex="0" aria-label="Serial console output">
          <pre class="machine__pre">{output}</pre>
        </div>
        <div class="machine__console">
          <form class="machine__form" onsubmit={onSubmit}>
            <label class="machine__prompt" for="machine-input" aria-label="Command to send to the Linux shell">/root%</label>
            <input
              bind:this={inputEl}
              id="machine-input"
              class="machine__input"
              type="text"
              bind:value={input}
              onkeydown={onInputKeydown}
              placeholder="Type a command and press Enter — try uname -a"
              autocomplete="off"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              enterkeyhint="send"
            />
            <button type="submit" class="machine__send">Run</button>
          </form>
          <div class="machine__guide" aria-label="Example commands">
            <span class="machine__guide-label">Try</span>
            {#each guideCommands as command}
              <button type="button" class="machine__chip" onclick={() => runGuide(command)}>{command}</button>
            {/each}
          </div>
          <div class="machine__controls">
            <button type="button" class="machine__control" onclick={restart}>Restart</button>
            <button type="button" class="machine__control machine__control--danger" onclick={stop}>Stop machine</button>
            <span class="machine__hint">Real x86 CPU emulation · 32 MB RAM · no network · local only</span>
          </div>
        </div>
      {/if}
    </div>
  </div>

  <aside class="machine__side" aria-label="About this machine">
    <dl class="machine__specs">
      <div>
        <dt>Emulator</dt>
        <dd>v86 · WebAssembly x86 · BSD-2-Clause</dd>
      </div>
      <div>
        <dt>Guest</dt>
        <dd>Buildroot Linux 2.6.34.14 · i686</dd>
      </div>
      <div>
        <dt>Memory</dt>
        <dd>32 MB · 1 MB VGA / serial only</dd>
      </div>
      <div>
        <dt>Network</dt>
        <dd>None. The guest cannot reach the internet.</dd>
      </div>
      <div>
        <dt>Cost</dt>
        <dd>Opt-in. Nothing is fetched until you press Boot.</dd>
      </div>
    </dl>

    <div class="machine__notes">
      <h2 class="machine__notes-title">Why this exists</h2>
      <p>
        Most of the work on this site lives above the operating system. This is the one piece that
        does not: a genuine, disposable Linux machine you can inspect and use — closer to a systems
        experiment than a decorative terminal.
      </p>
      <p>
        It is deliberately small. A full graphical desktop inside a web page would cost far more
        bandwidth and CPU than it gives back, so the machine runs headless and exposes its serial
        console instead. On phones it works, but typing commands needs a keyboard.
      </p>
    </div>

    <details class="machine__transcript">
      <summary>Sample output from a real boot</summary>
      <pre aria-label="Transcript of a real session">Welcome to Buildroot
(none) login: root
/root% cat /proc/version
Linux version 2.6.34.14 (fabian@eevee) (gcc version 4.9.0 20140604 (prerelease) (GCC) ) #55 Fri Jul 11 09:36:45 CEST 2014
/root% free
             total         used         free      shared      buffers
Mem:         29896         6660        23236            0           88
-/+ buffers:               6572        23324
Swap:            0            0            0
/root% df -h
Filesystem                Size      Used Available Use% Mounted on
/dev/root.old             3.7M      2.7M    768.0K  78% /</pre>
      <p>Captured from a real session of this exact image. Dates and version numbers are the guest’s own.</p>
    </details>

    <p class="machine__credits">
      v86 by Fabian Hemmer and contributors · Linux kernel © its authors · Buildroot image includes
      the Linux kernel and BusyBox under their respective licences.
      <a href="/machine/README.txt">Runtime notes</a>
    </p>
  </aside>
</div>

<style>
  .machine {
    display: grid;
    grid-template-columns: minmax(0, 1.55fr) minmax(0, 0.75fr);
    gap: clamp(1.25rem, 3vw, 2.5rem);
    align-items: start;
  }

  .machine__window {
    display: flex;
    flex-direction: column;
    min-height: 30rem;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-lg);
    background: #050706;
    box-shadow:
      0 50px 100px -40px rgba(0, 0, 0, 0.9),
      inset 0 1px 0 rgba(255, 255, 255, 0.04);
    overflow: hidden;
  }

  .machine__bar {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border-bottom: 1px solid var(--line);
    background: linear-gradient(180deg, #101511, #0b0f0c);
    font-family: var(--font-mono);
    font-size: 0.64rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .machine__dots {
    display: inline-flex;
    gap: 0.3rem;
    flex: none;
  }

  .machine__dots i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #2a332b;
  }

  .machine__dots i:first-child {
    background: color-mix(in srgb, var(--accent) 55%, #2a332b);
  }

  .machine__bar-title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .machine__status {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    margin-left: auto;
    flex: none;
    color: var(--text-2);
    text-transform: none;
    letter-spacing: 0.04em;
    font-size: 0.7rem;
  }

  .machine__status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--faint);
  }

  .machine__status.is-live {
    color: var(--accent);
  }

  .machine__status.is-live .machine__status-dot {
    background: var(--accent);
    box-shadow: 0 0 10px var(--accent);
  }

  .machine__idle {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 1rem;
    padding: clamp(1.5rem, 4vw, 3.25rem);
    background:
      radial-gradient(80% 90% at 12% 0%, rgba(216, 255, 62, 0.09), transparent 62%),
      repeating-linear-gradient(0deg, transparent 0 31px, rgba(241, 243, 233, 0.025) 31px 32px);
  }

  .machine__idle-line {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    letter-spacing: 0.04em;
    color: var(--accent);
  }

  .machine__idle-title {
    font-size: clamp(1.8rem, 1.25rem + 2vw, 2.75rem);
    line-height: 1.02;
    letter-spacing: -0.025em;
    max-width: 18ch;
  }

  .machine__idle-note {
    max-width: 54ch;
    color: var(--text-2);
    font-size: 0.96rem;
    line-height: 1.68;
  }

  .machine__idle-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.85rem 1.1rem;
    margin-top: 0.5rem;
  }

  .machine__idle-size {
    font-family: var(--font-mono);
    font-size: 0.66rem;
    letter-spacing: 0.06em;
    color: var(--faint);
  }

  .machine__bootline {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.85rem 1rem;
    border-top: 1px solid var(--line);
    background: #0a0e0b;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    color: var(--text-2);
  }

  .machine__spinner {
    width: 12px;
    height: 12px;
    flex: none;
    border: 2px solid rgba(216, 255, 62, 0.25);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: machine-spin 0.8s linear infinite;
  }

  @keyframes machine-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .machine__terminal {
    flex: 1;
    min-height: 20rem;
    max-height: 26rem;
    overflow-y: auto;
    padding: 1rem 1.15rem;
    background: #050706;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
  }

  .machine__terminal:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -3px;
    border-radius: 0;
  }

  .machine__pre {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 0.73rem;
    line-height: 1.62;
    color: #cfd9c6;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    tab-size: 8;
  }

  .machine__console {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 0.9rem 1rem 1rem;
    border-top: 1px solid var(--line);
    background: #0a0e0b;
  }

  .machine__form {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.4rem 0.4rem 0.4rem 0.85rem;
    border: 1px solid var(--line-strong);
    border-radius: 12px;
    background: #050706;
    transition: border-color 0.2s ease;
  }

  .machine__form:focus-within {
    border-color: var(--accent);
  }

  .machine__prompt {
    flex: none;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    color: var(--accent);
  }

  .machine__input {
    flex: 1;
    min-width: 0;
    height: 2.4rem;
    border: 0;
    background: transparent;
    color: var(--text);
    font-family: var(--font-mono);
    font-size: 0.82rem;
    outline: none;
  }

  .machine__input::placeholder {
    color: var(--faint);
  }

  .machine__send {
    flex: none;
    height: 2.4rem;
    padding: 0 1rem;
    border: 1px solid var(--accent);
    border-radius: 9px;
    background: var(--accent);
    color: var(--accent-ink);
    font-family: var(--font-sans);
    font-size: 0.83rem;
    font-weight: 650;
    cursor: pointer;
    transition: background 0.2s ease;
  }

  .machine__send:hover {
    background: #e7ff7c;
  }

  .machine__guide {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  .machine__guide-label {
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--faint);
    margin-right: 0.15rem;
  }

  .machine__chip {
    padding: 0.32rem 0.62rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: transparent;
    color: var(--text-2);
    font-family: var(--font-mono);
    font-size: 0.68rem;
    cursor: pointer;
    transition:
      color 0.2s ease,
      border-color 0.2s ease,
      background 0.2s ease;
  }

  .machine__chip:hover {
    color: var(--accent);
    border-color: color-mix(in srgb, var(--accent) 50%, transparent);
    background: rgba(216, 255, 62, 0.07);
  }

  .machine__controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 0.75rem;
    padding-top: 0.15rem;
  }

  .machine__control {
    padding: 0.28rem 0;
    border: 0;
    border-bottom: 1px solid var(--line-strong);
    background: transparent;
    color: var(--text-2);
    font-family: var(--font-mono);
    font-size: 0.66rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
    transition:
      color 0.2s ease,
      border-color 0.2s ease;
  }

  .machine__control:hover {
    color: var(--accent);
    border-color: var(--accent);
  }

  .machine__control--danger:hover {
    color: #ff8a7a;
    border-color: #ff8a7a;
  }

  .machine__hint {
    margin-left: auto;
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.04em;
    color: var(--faint);
    text-align: right;
  }

  .machine__side {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    min-width: 0;
  }

  .machine__specs {
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--line);
  }

  .machine__specs > div {
    display: grid;
    grid-template-columns: 5.6rem minmax(0, 1fr);
    gap: 0.85rem;
    padding: 0.7rem 0;
    border-bottom: 1px solid var(--line);
  }

  .machine__specs dt {
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--faint);
    padding-top: 0.18rem;
  }

  .machine__specs dd {
    font-size: 0.84rem;
    line-height: 1.5;
    color: var(--text-2);
  }

  .machine__notes-title {
    font-size: 1.05rem;
    letter-spacing: -0.01em;
    margin-bottom: 0.6rem;
  }

  .machine__notes p {
    color: var(--muted);
    font-size: 0.88rem;
    line-height: 1.68;
  }

  .machine__notes p + p {
    margin-top: 0.7rem;
  }

  .machine__transcript {
    padding: 0.85rem 1rem;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: var(--surface);
  }

  .machine__transcript summary {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--text-2);
    cursor: pointer;
  }

  .machine__transcript summary:hover {
    color: var(--accent);
  }

  .machine__transcript pre {
    margin-top: 0.85rem;
    font-family: var(--font-mono);
    font-size: 0.66rem;
    line-height: 1.6;
    color: var(--text-2);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    border-top: 1px solid var(--line);
    padding-top: 0.8rem;
  }

  .machine__transcript p {
    margin-top: 0.7rem;
    font-size: 0.8rem;
    line-height: 1.55;
    color: var(--muted);
  }

  .machine__credits {
    font-size: 0.72rem;
    line-height: 1.65;
    color: var(--faint);
  }

  .machine__credits a {
    color: var(--text-2);
    text-underline-offset: 0.2em;
  }

  .machine__credits a:hover {
    color: var(--accent);
  }

  @media (max-width: 1020px) {
    .machine {
      grid-template-columns: 1fr;
    }

    .machine__side {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      align-items: start;
      gap: 1.5rem 2rem;
    }

    .machine__specs {
      grid-row: span 2;
    }

    .machine__credits {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 680px) {
    .machine__window {
      min-height: 26rem;
      border-radius: 18px;
    }

    .machine__bar-title {
      display: none;
    }

    .machine__terminal {
      min-height: 16rem;
      max-height: 21rem;
      padding: 0.85rem 0.85rem;
    }

    .machine__pre {
      font-size: 0.67rem;
    }

    .machine__console {
      padding: 0.75rem 0.75rem 0.85rem;
    }

    .machine__prompt {
      display: none;
    }

    .machine__form {
      padding-left: 0.65rem;
    }

    .machine__hint {
      margin-left: 0;
      width: 100%;
      text-align: left;
    }

    .machine__side {
      display: flex;
    }

    .machine__specs > div {
      grid-template-columns: 5rem minmax(0, 1fr);
    }
  }
</style>
