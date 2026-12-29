<script lang="ts">
  let count = $state(0);
</script>

<div class="counter">
  <span class="counter__label">Svelte island</span>
  <button type="button" onclick={() => (count += 1)}>
    Interactive component · {count}
  </button>
</div>

<style>
  .counter {
    display: grid;
    justify-items: start;
    gap: 0.75rem;
  }

  .counter__label {
    color: #a6a6a2;
    font-size: 0.75rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  button {
    border: 1px solid #666;
    border-radius: 999px;
    padding: 0.75rem 1rem;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }

  button:hover {
    border-color: #c7f464;
  }
</style>
