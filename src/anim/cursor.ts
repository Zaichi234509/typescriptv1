import { createLoop, hasFinePointer, lerp, prefersReducedMotion, rafThrottle } from "./utils";

/**
 * Custom cursor system — desktop only.
 * 1. Gold dot + trailing ring with smooth interpolation
 * 2. Ring expands on interactive elements, shows text labels via [data-cursor]
 * 3. Magnetic pull + press feedback for [data-magnetic] elements
 * 4. Subtle mouse parallax for [data-mousedrift] layers (CSS-var driven)
 */
export function initCursor(): void {
  if (!hasFinePointer() || prefersReducedMotion()) return;

  document.body.classList.add("has-cursor", "mag-on");

  const dot = document.createElement("div");
  dot.className = "cursor-dot";
  dot.setAttribute("aria-hidden", "true");

  const ring = document.createElement("div");
  ring.className = "cursor-ring";
  ring.setAttribute("aria-hidden", "true");
  ring.innerHTML = `<span class="cursor-label"></span>`;

  document.body.append(dot, ring);

  const label = ring.querySelector<HTMLElement>(".cursor-label");

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let dotX = mx;
  let dotY = my;
  let ringX = mx;
  let ringY = my;
  let dotScale = 0;
  let ringScale = 0;
  let pressed = false;
  let visible = false;

  const onMove = (e: PointerEvent): void => {
    mx = e.clientX;
    my = e.clientY;
    if (!visible) {
      visible = true;
      document.body.classList.add("cursor-active");
    }
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  document.documentElement.addEventListener("mouseleave", () => {
    visible = false;
    document.body.classList.remove("cursor-active");
  });

  window.addEventListener("pointerdown", () => (pressed = true));
  window.addEventListener("pointerup", () => (pressed = false));

  /* Hover state — event delegation keeps this allocation-free per frame */
  const HOVERABLE = "a, button, [data-cursor]";
  document.addEventListener("mouseover", (e: Event) => {
    const el = (e.target as HTMLElement).closest?.(HOVERABLE) as HTMLElement | null;
    ring.classList.toggle("is-hover", Boolean(el));
    const text = el?.dataset.cursor ?? "";
    ring.classList.toggle("has-label", text.length > 0);
    if (label) label.textContent = text;
  });

  /* Render loop — dot follows fast, ring trails behind */
  const loop = createLoop(() => {
    dotX = lerp(dotX, mx, 0.42);
    dotY = lerp(dotY, my, 0.42);
    ringX = lerp(ringX, mx, 0.16);
    ringY = lerp(ringY, my, 0.16);
    dotScale = lerp(dotScale, visible ? (pressed ? 0.55 : 1) : 0, 0.2);
    ringScale = lerp(ringScale, visible ? (pressed ? 0.82 : 1) : 0, 0.18);

    dot.style.transform =
      `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%) scale(${dotScale.toFixed(3)})`;
    ring.style.transform =
      `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;
  });
  loop.start();

  /* ---- Magnetic elements ------------------------------------ */
  document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
    const strength = Number.parseFloat(el.dataset.magnetic ?? "") || 0.3;
    attachMagnetic(el, strength);
  });

  /* ---- Mouse parallax drift (CSS transitions do the easing) -- */
  const driftEls = [...document.querySelectorAll<HTMLElement>("[data-mousedrift]")];
  if (driftEls.length > 0) {
    const applyDrift = rafThrottle((e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      for (const el of driftEls) {
        const amount = Number.parseFloat(el.dataset.mousedrift ?? "") || 10;
        el.style.setProperty("--drift-x", `${(-nx * amount).toFixed(2)}px`);
        el.style.setProperty("--drift-y", `${(-ny * amount * 0.7).toFixed(2)}px`);
      }
    });
    window.addEventListener("pointermove", applyDrift, { passive: true });
  }
}

/** Pulls an element gently toward the cursor; springs back on leave. */
function attachMagnetic(el: HTMLElement, strength: number): void {
  /* CSS transform transitions would double-smooth the JS lerp — while
     hovering we keep every *other* transition but hand the transform
     over to the animation loop. */
  const KEEP_TRANSITIONS =
    "box-shadow, border-color, background-color, background, filter, opacity, color, visibility";

  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  let scale = 1;
  let cScale = 1;
  let hovering = false;
  let pressed = false;
  let active = false;

  const tick = (): void => {
    cx = lerp(cx, tx, 0.18);
    cy = lerp(cy, ty, 0.18);
    scale = pressed ? 0.94 : hovering ? 1.045 : 1;
    cScale = lerp(cScale, scale, 0.2);

    el.style.transform =
      `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) scale(${cScale.toFixed(4)})`;

    const settled =
      Math.abs(cx - tx) < 0.05 &&
      Math.abs(cy - ty) < 0.05 &&
      Math.abs(cScale - scale) < 0.003 &&
      !hovering &&
      !pressed;

    if (settled) {
      active = false;
      el.style.transform = "";
      el.style.transitionProperty = "";
      return;
    }
    requestAnimationFrame(tick);
  };

  const start = (): void => {
    if (active) return;
    active = true;
    requestAnimationFrame(tick);
  };

  el.addEventListener("mouseenter", () => {
    hovering = true;
    el.style.transitionProperty = KEEP_TRANSITIONS;
    start();
  });
  el.addEventListener("mousemove", (e: MouseEvent) => {
    const r = el.getBoundingClientRect();
    tx = (e.clientX - (r.left + r.width / 2)) * strength;
    ty = (e.clientY - (r.top + r.height / 2)) * strength;
  });
  el.addEventListener("mouseleave", () => {
    hovering = false;
    pressed = false;
    tx = 0;
    ty = 0;
    start();
  });
  el.addEventListener("pointerdown", () => {
    pressed = true;
    start();
  });
  window.addEventListener("pointerup", () => {
    if (pressed) {
      pressed = false;
      start();
    }
  });
}
