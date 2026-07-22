import { clamp, createLoop, prefersReducedMotion } from "./utils";

interface Ember {
  x: number;      // base horizontal position (0..1 of width)
  y: number;      // vertical position in px
  r: number;      // radius seed
  rise: number;   // upward speed px/frame
  sway: number;   // horizontal sway amplitude
  freq: number;   // sway frequency
  phase: number;  // sway phase offset
  alpha: number;  // base opacity
  flick: number;  // flicker speed
  sprite: number; // palette index
  pushX: number;  // cursor repulsion offset
  pushY: number;
}

/** Palette drawn from the site's crimson / gold / cream tokens */
const COLORS = ["232, 74, 95", "212, 165, 116", "245, 230, 211"];

/**
 * Ambient floating embers — Pyro fireflies.
 * - Pre-rendered glow sprites + drawImage (no per-frame shadowBlur)
 * - DPR clamped, count scales with viewport area
 * - Embers gently recoil from the cursor (interactive lighting)
 * - Drifts with scroll for depth; pauses when the tab is hidden
 * - Fully disabled for reduced-motion users
 */
export function initEmbers(): void {
  if (prefersReducedMotion()) return;

  const canvas = document.createElement("canvas");
  canvas.className = "embers";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  /* Pre-render one soft glow sprite per palette color (64px each) */
  const sprites = COLORS.map((rgb) => {
    const s = document.createElement("canvas");
    s.width = 64;
    s.height = 64;
    const sctx = s.getContext("2d");
    if (!sctx) return s;
    const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${rgb}, 0.9)`);
    g.addColorStop(0.35, `rgba(${rgb}, 0.32)`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 64, 64);
    return s;
  });

  let w = 0;
  let h = 0;
  let dpr = 1;
  let embers: Ember[] = [];

  const spawn = (): Ember => ({
    x: Math.random(),
    y: Math.random() * (h + 160) - 80,
    r: 1.1 + Math.random() * 1.9,
    rise: 0.12 + Math.random() * 0.28,
    sway: 12 + Math.random() * 26,
    freq: 0.0004 + Math.random() * 0.0007,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.25 + Math.random() * 0.45,
    flick: 0.0011 + Math.random() * 0.002,
    sprite: Math.floor(Math.random() * sprites.length),
    pushX: 0,
    pushY: 0,
  });

  const resize = (): void => {
    dpr = clamp(window.devicePixelRatio || 1, 1, 1.75);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.round(clamp((w * h) / 34000, 18, 56));
    embers = Array.from({ length: count }, spawn);
  };

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 160);
  });
  resize();

  /* Cursor repulsion — embers recoil then settle back */
  let mouseX = -9999;
  let mouseY = -9999;
  window.addEventListener(
    "pointermove",
    (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    },
    { passive: true }
  );

  const loop = createLoop((time: number) => {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    const scrollDrift = (window.scrollY * 0.05) % (h + 160);

    for (const e of embers) {
      // slow cinematic rise
      e.y -= e.rise;
      if (e.y < -60) {
        e.y = h + 60;
        e.x = Math.random();
      }

      // cursor recoil with soft decay
      const px = e.x * w + e.pushX;
      const py = e.y + e.pushY;
      const dx = px - mouseX;
      const dy = py - mouseY;
      const dist = Math.hypot(dx, dy);
      if (dist < 110 && dist > 0.001) {
        const force = (1 - dist / 110) * 3.4;
        e.pushX += (dx / dist) * force;
        e.pushY += (dy / dist) * force;
      }
      e.pushX *= 0.94;
      e.pushY *= 0.94;

      const sway = Math.sin(time * e.freq + e.phase) * e.sway;
      const flicker = 0.62 + 0.38 * Math.sin(time * e.flick + e.phase * 2);

      const drawX = e.x * w + sway + e.pushX;
      const drawY = ((e.y - scrollDrift) % (h + 160) + h + 160) % (h + 160) - 80 + e.pushY;

      const size = e.r * 8;
      ctx.globalAlpha = e.alpha * flicker;
      ctx.drawImage(sprites[e.sprite], drawX - size / 2, drawY - size / 2, size, size);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  });
  loop.start();
}
