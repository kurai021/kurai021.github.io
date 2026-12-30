<script lang="ts">
  import { onMount } from 'svelte';

  let canvasEl: HTMLCanvasElement;
  let score = $state(0);
  let hintVisible = $state(true);

  onMount(() => {
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    const MASK_ALIEN = [
      '..#.....#..',
      '...#...#...',
      '..#######..',
      '.##.###.##.',
      '###########',
      '#.#######.#',
      '#.#.....#.#',
    ];
    const MASK_HAND = ['..##...##.', '..##...##.', '..##...##.', '.#########', '.#########', '..#######.'];

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let time = 0;
    let raf = 0;
    let last = 0;
    let inView = true;

    const player = { x: 0.5, targetX: 0.5 };
    const alien = { x: 0.56, y: 0.27, fromX: 0.56, fromY: 0.27, hop: 1, visible: true, respawn: 0 };
    let nextJump = 1.9;
    let cooldown = 0;
    let flash = 0;

    interface Shot {
      x: number;
      y: number;
    }
    interface Beam {
      x: number;
      age: number;
    }
    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      color: string;
    }

    const shots: Shot[] = [];
    const beams: Beam[] = [];
    const particles: Particle[] = [];

    // Deterministic star field.
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const stars = Array.from({ length: 54 }, () => ({
      x: rand(),
      y: rand(),
      s: rand() > 0.82 ? 2 : 1,
      a: 0.12 + rand() * 0.38,
      p: rand() * 6.28,
    }));

    function resize() {
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      W = rect.width;
      H = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasEl.width = Math.round(W * dpr);
      canvasEl.height = Math.round(H * dpr);
    }

    function alienPos() {
      if (reduce || alien.hop >= 1) return { x: alien.x, y: alien.y };
      const t = alien.hop;
      const e = 1 - Math.pow(1 - t, 3);
      return {
        x: alien.fromX + (alien.x - alien.fromX) * e,
        y: alien.fromY + (alien.y - alien.fromY) * e - Math.sin(Math.PI * t) * 0.07,
      };
    }

    function pickSpot(): { x: number; y: number } {
      const oldX = alien.x;
      let nx = 0.18 + Math.random() * 0.64;
      if (Math.abs(nx - oldX) < 0.16) nx = nx > 0.5 ? nx - 0.3 : nx + 0.3;
      nx = Math.max(0.16, Math.min(0.84, nx));
      return { x: nx, y: 0.17 + Math.random() * 0.25 };
    }

    function jump() {
      const spot = pickSpot();
      alien.fromX = alien.x;
      alien.fromY = alien.y;
      alien.x = spot.x;
      alien.y = spot.y;
      alien.hop = reduce ? 1 : 0;
    }

    function spawnAlien() {
      const spot = pickSpot();
      alien.fromX = spot.x;
      alien.fromY = spot.y;
      alien.x = spot.x;
      alien.y = spot.y;
      alien.hop = 1;
      alien.visible = true;
      nextJump = 1.7 + Math.random() * 1.1;
    }

    function fire() {
      if (cooldown > 0 || !alien.visible) return;
      cooldown = 0.22;
      hintVisible = false;
      shots.push({ x: player.x, y: 0.72 });
      beams.push({ x: player.x, age: 0 });
    }

    function hit(ap: { x: number; y: number }) {
      score += 1;
      if (!reduce) {
        flash = 0.35;
        for (let k = 0; k < 14; k += 1) {
          particles.push({
            x: ap.x,
            y: ap.y,
            vx: (Math.random() - 0.5) * 0.9,
            vy: (Math.random() - 0.68) * 0.85,
            life: 0.35 + Math.random() * 0.35,
            color: k % 3 === 0 ? '#e9e7ff' : '#4da6ff',
          });
        }
      }
      alien.visible = false;
      alien.respawn = reduce ? 0.04 : 0.42;
    }

    function update(dt: number) {
      time += dt;
      player.x += (player.targetX - player.x) * Math.min(1, dt * 16);
      cooldown = Math.max(0, cooldown - dt);

      if (alien.hop < 1) alien.hop = Math.min(1, alien.hop + dt / 0.34);

      if (!alien.visible) {
        alien.respawn -= dt;
        if (alien.respawn <= 0) spawnAlien();
      } else if (!reduce) {
        nextJump -= dt;
        if (nextJump <= 0) {
          jump();
          nextJump = 1.7 + Math.random() * 1.1;
        }
      }

      for (let i = shots.length - 1; i >= 0; i -= 1) {
        const s = shots[i];
        s.y -= dt * 2.1;
        const ap = alienPos();
        if (alien.visible && Math.abs(s.x - ap.x) < 0.08 && Math.abs(s.y - ap.y) < 0.1) {
          shots.splice(i, 1);
          hit(ap);
          continue;
        }
        if (s.y < -0.05) shots.splice(i, 1);
      }

      for (let i = beams.length - 1; i >= 0; i -= 1) {
        beams[i].age += dt;
        if (beams[i].age > 0.18) beams.splice(i, 1);
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.7 * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }

      flash = Math.max(0, flash - dt * 4);
    }

    function drawBitmap(
      c: CanvasRenderingContext2D,
      mask: string[],
      cx: number,
      cy: number,
      cell: number,
      color: string,
      glow: string,
    ) {
      const cols = mask[0].length;
      const rows = mask.length;
      c.save();
      c.shadowColor = glow;
      c.shadowBlur = cell * 3;
      c.fillStyle = color;
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          if (mask[y][x] === '#') {
            c.fillRect(Math.round(cx - (cols * cell) / 2 + x * cell), Math.round(cy - (rows * cell) / 2 + y * cell), Math.ceil(cell), Math.ceil(cell));
          }
        }
      }
      c.restore();
    }

    function draw() {
      if (!W || !H) return;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, W, H);

      const cell = Math.max(3.2, Math.min(8, W / 72));

      // Dot grid.
      const step = Math.max(26, W / 22);
      ctx!.fillStyle = 'rgba(233, 231, 255, 0.09)';
      for (let x = step; x < W; x += step) {
        for (let y = step; y < H; y += step) {
          ctx!.fillRect(Math.round(x), Math.round(y), 1, 1);
        }
      }

      // Stars.
      for (const s of stars) {
        const tw = reduce ? 1 : 0.55 + 0.45 * Math.sin(time * 1.4 + s.p);
        ctx!.fillStyle = `rgba(233, 231, 255, ${(s.a * tw).toFixed(3)})`;
        ctx!.fillRect(Math.round(s.x * W), Math.round(s.y * H), s.s, s.s);
      }

      // Keep-head-below line.
      const groundY = Math.round(H * 0.66) + 0.5;
      ctx!.save();
      ctx!.strokeStyle = 'rgba(198, 255, 74, 0.4)';
      ctx!.setLineDash([6, 6]);
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(0, groundY);
      ctx!.lineTo(W, groundY);
      ctx!.stroke();
      ctx!.restore();

      // Alien.
      if (alien.visible) {
        const ap = alienPos();
        const bob = reduce ? 0 : Math.sin(time * 2.4) * Math.min(5, H * 0.014);
        drawBitmap(ctx!, MASK_ALIEN, ap.x * W, ap.y * H + bob, cell, '#4da6ff', 'rgba(77, 166, 255, 0.85)');
      }

      // Beams.
      for (const b of beams) {
        const alpha = 1 - b.age / 0.18;
        ctx!.save();
        const grad = ctx!.createLinearGradient(0, H * 0.76, 0, H * 0.04);
        grad.addColorStop(0, `rgba(198, 255, 74, ${(0.35 * alpha).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(77, 166, 255, ${(0.8 * alpha).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(77, 166, 255, 0)');
        ctx!.strokeStyle = grad;
        ctx!.lineWidth = Math.max(2, cell * 0.42);
        ctx!.shadowColor = 'rgba(77, 166, 255, 0.9)';
        ctx!.shadowBlur = 14;
        ctx!.beginPath();
        ctx!.moveTo(b.x * W, H * 0.76);
        ctx!.lineTo(b.x * W, H * 0.04);
        ctx!.stroke();
        ctx!.restore();
      }

      // Projectiles.
      for (const s of shots) {
        const size = Math.max(4, cell * 0.8);
        ctx!.save();
        ctx!.fillStyle = '#e9e7ff';
        ctx!.shadowColor = '#4da6ff';
        ctx!.shadowBlur = 14;
        ctx!.fillRect(s.x * W - size / 2, s.y * H - size * 1.3, size, size * 2.4);
        ctx!.restore();
      }

      // Particles.
      for (const p of particles) {
        ctx!.globalAlpha = Math.max(0, Math.min(1, p.life * 2.4));
        ctx!.fillStyle = p.color;
        const sz = Math.max(2, cell * 0.45);
        ctx!.fillRect(p.x * W, p.y * H, sz, sz);
      }
      ctx!.globalAlpha = 1;

      // Player hand.
      const pcell = cell * 0.82;
      const py = H * 0.8 + (reduce ? 0 : Math.sin(time * 1.8) * Math.min(2.5, H * 0.007));
      drawBitmap(ctx!, MASK_HAND, player.x * W, py, pcell, '#a77bff', 'rgba(167, 123, 255, 0.85)');

      // Hit flash.
      if (flash > 0) {
        ctx!.fillStyle = `rgba(77, 166, 255, ${(flash * 0.35).toFixed(3)})`;
        ctx!.fillRect(0, 0, W, H);
      }
    }

    function shouldRun() {
      return inView && document.visibilityState === 'visible';
    }

    function tick(now: number) {
      raf = 0;
      if (!shouldRun()) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      update(dt);
      draw();
      raf = requestAnimationFrame(tick);
    }

    function start() {
      if (!raf && shouldRun()) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }

    function stop() {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }

    function pointerX(event: PointerEvent) {
      const rect = canvasEl.getBoundingClientRect();
      return Math.min(0.92, Math.max(0.08, (event.clientX - rect.left) / rect.width));
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      player.targetX = pointerX(event);
    }

    function onPointerDown(event: PointerEvent) {
      const x = pointerX(event);
      player.targetX = x;
      player.x = x;
      canvasEl.focus({ preventScroll: true });
      fire();
    }

    function onKeyDown(event: KeyboardEvent) {
      const key = event.key;
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        event.preventDefault();
        player.targetX = Math.max(0.08, player.targetX - 0.07);
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        event.preventDefault();
        player.targetX = Math.min(0.92, player.targetX + 0.07);
      } else if (key === ' ' || key === 'Enter') {
        event.preventDefault();
        fire();
      }
    }

    const ro = new ResizeObserver(() => {
      resize();
      if (!raf) draw();
    });
    ro.observe(canvasEl);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) start();
        else stop();
      },
      { threshold: 0.05 },
    );
    io.observe(canvasEl);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') start();
      else stop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    canvasEl.addEventListener('pointermove', onPointerMove);
    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('keydown', onKeyDown);

    resize();
    draw();
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvasEl.removeEventListener('pointermove', onPointerMove);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('keydown', onKeyDown);
    };
  });
</script>

<div class="toy">
  <div class="toy__hud" aria-hidden="true">
    <span class="toy__title">Palm Blasters · field toy</span>
    <span class="toy__score">Hits <strong>{String(score).padStart(2, '0')}</strong></span>
  </div>
  <canvas
    bind:this={canvasEl}
    class="toy__canvas"
    tabindex="0"
    role="img"
    aria-label="A small arcade toy inspired by Palm Blasters. A purple pixel hand moves along the bottom below a green line. A blue pixel alien jumps around above it. Move with the pointer or arrow keys, and press Space, Enter or click to fire at the alien."
  ></canvas>
  <div class="toy__hint" class:toy__hint--hidden={!hintVisible} aria-hidden="true">
    Move pointer or <kbd>←</kbd><kbd>→</kbd> · click or <kbd>Space</kbd> to fire
  </div>
</div>

<style>
  .toy {
    position: relative;
    overflow: hidden;
    border: 1px solid rgba(233, 231, 255, 0.14);
    background:
      radial-gradient(90% 80% at 50% 30%, rgba(77, 166, 255, 0.12), transparent 60%),
      radial-gradient(70% 70% at 50% 95%, rgba(167, 123, 255, 0.16), transparent 65%),
      linear-gradient(160deg, #11142f, #060816 72%);
    box-shadow: 0 26px 60px rgba(0, 0, 0, 0.4);
  }

  .toy__canvas {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 8.6;
    height: auto;
    touch-action: pan-y;
    cursor: crosshair;
    -webkit-tap-highlight-color: transparent;
  }

  .toy__canvas:focus-visible {
    outline: 2px solid var(--world-accent, #a77bff);
    outline-offset: -3px;
  }

  .toy__hud {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 2;
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.75rem 0.9rem;
    pointer-events: none;
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #a9a7d6;
  }

  .toy__score strong {
    color: #c6ff4a;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }

  .toy__hint {
    position: absolute;
    left: 50%;
    bottom: 0.65rem;
    z-index: 2;
    transform: translateX(-50%);
    padding: 0.3rem 0.55rem;
    background: rgba(6, 8, 22, 0.72);
    border: 1px solid rgba(233, 231, 255, 0.14);
    font-family: var(--font-mono);
    font-size: 0.58rem;
    letter-spacing: 0.08em;
    color: #b9b7e0;
    white-space: nowrap;
    pointer-events: none;
    transition: opacity 0.4s ease;
  }

  .toy__hint--hidden {
    opacity: 0;
  }

  .toy__hint kbd {
    display: inline-block;
    margin-inline: 0.1rem;
    padding: 0.02rem 0.28rem;
    border: 1px solid rgba(233, 231, 255, 0.22);
    font-family: inherit;
    font-size: 0.92em;
    color: #e9e7ff;
  }

  @media (max-width: 560px) {
    .toy__title {
      display: none;
    }

    .toy__hud {
      justify-content: flex-end;
    }

    /* On narrow screens move the hint below the playfield so it never covers the cannon. */
    .toy__hint {
      position: static;
      transform: none;
      display: block;
      padding: 0.55rem 0.75rem;
      border: 0;
      border-top: 1px solid rgba(233, 231, 255, 0.12);
      background: rgba(6, 8, 22, 0.55);
      font-size: 0.56rem;
      line-height: 1.7;
      text-align: center;
      white-space: normal;
    }
  }
</style>
