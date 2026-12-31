<script lang="ts">
  import { onMount } from 'svelte';

  let time = $state('');
  let mounted = $state(false);

  onMount(() => {
    mounted = true;
    const format = () =>
      new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'America/Panama',
      }).format(new Date());
    time = format();
    const id = window.setInterval(() => {
      time = format();
    }, 30_000);
    return () => window.clearInterval(id);
  });
</script>

<span class="local-time" title="Local time in Panamá (UTC−5)">
  <span class="local-time__dot" aria-hidden="true"></span>
  {#if mounted}
    <span>Panamá · {time} <span class="local-time__zone">UTC−5</span></span>
  {:else}
    <span>Panamá · UTC−5</span>
  {/if}
</span>

<style>
  .local-time {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.68rem;
    letter-spacing: 0.08em;
    color: var(--muted);
  }

  .local-time__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent);
    box-shadow: 0 0 10px var(--accent);
  }

  .local-time__zone {
    color: var(--faint);
  }
</style>
