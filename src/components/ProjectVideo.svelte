<script lang="ts">
  import { onMount } from 'svelte';

  let {
    src,
    srcMp4,
    poster,
    alt,
  }: { src: string; srcMp4?: string; poster: string; alt: string } = $props();

  let videoEl: HTMLVideoElement | undefined = $state();
  let playing = $state(false);
  let enhance = $state(false);

  onMount(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !videoEl) return;
    enhance = true;
    videoEl.muted = true;
    videoEl.play().then(
      () => {
        playing = true;
      },
      () => {
        playing = false;
      },
    );
  });

  function toggle() {
    if (!videoEl) return;
    if (videoEl.paused) {
      void videoEl.play().then(() => (playing = true));
    } else {
      videoEl.pause();
      playing = false;
    }
  }
</script>

<div class="pv" style="--pv-ratio: 800 / 288">
  <video
    bind:this={videoEl}
    class="pv__video"
    poster={poster}
    muted
    loop
    playsinline
    preload="metadata"
    controls={!enhance}
    aria-label={alt}
  >
    <source src={srcMp4} type="video/mp4" />
    <source src={src} type="video/webm" />
  </video>
  {#if enhance}
    <button
      type="button"
      class="pv__toggle"
      onclick={toggle}
      aria-label={playing ? 'Pause gameplay clip' : 'Play gameplay clip'}
    >
      {#if playing}
        <svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="3" height="9" rx="0.8"></rect><rect x="7" y="1.5" width="3" height="9" rx="0.8"></rect></svg>
      {:else}
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.6v8.8L10.4 6z"></path></svg>
      {/if}
      <span>{playing ? 'Pause' : 'Play'}</span>
    </button>
  {/if}
</div>

<style>
  .pv {
    position: relative;
    width: 100%;
    aspect-ratio: var(--pv-ratio);
    border-radius: inherit;
    overflow: hidden;
    background: #06060f;
  }

  .pv__video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .pv__toggle {
    position: absolute;
    right: 0.7rem;
    bottom: 0.7rem;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.32rem 0.6rem;
    border: 1px solid rgba(241, 243, 233, 0.24);
    border-radius: 999px;
    background: rgba(5, 7, 6, 0.72);
    color: #f1f3e9;
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    backdrop-filter: blur(8px);
    transition:
      background 0.2s ease,
      border-color 0.2s ease,
      color 0.2s ease;
  }

  .pv__toggle svg {
    width: 9px;
    height: 9px;
    fill: currentColor;
  }

  .pv__toggle:hover {
    border-color: var(--accent);
    color: var(--accent);
  }
</style>
