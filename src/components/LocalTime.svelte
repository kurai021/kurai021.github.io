<script lang="ts">
  import { onMount } from 'svelte';

  let time = $state('');

  onMount(() => {
    const format = () =>
      new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'America/Panama',
      }).format(new Date());

    const update = () => {
      time = format();
    };

    update();
    const id = window.setInterval(update, 20_000);
    return () => window.clearInterval(id);
  });
</script>

<span class="local-time" aria-label="Local time in Panamá">
  <span class="local-time__city">Panamá</span>
  <span class="local-time__sep" aria-hidden="true">·</span>
  <span class="local-time__value">{time || 'UTC−5'}</span>
</span>

<style>
  .local-time {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-family: var(--font-mono);
    font-size: 0.688rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }

  .local-time__value {
    color: var(--paper-2);
  }

  .local-time__sep {
    opacity: 0.5;
  }
</style>
