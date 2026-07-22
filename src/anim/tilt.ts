import { hasFinePointer, lerp, prefersReducedMotion } from "./utils";

/**
 * 3D tilt cards — desktop only.
 * - Elements tilt toward the cursor with lerped spring motion
 * - Includes the hover lift (-4px) & micro scale (1.02) so the JS
 *   transform fully owns the element while active (CSS stays as the
 *   touch / keyboard fallback)
 * - Paints an interactive radial "spotlight" onto the element through
 *   the --mx / --my / --glow custom properties
 */
export function initTilt(): void {
  if (!hasFinePointer() || prefersReducedMotion()) return;

  const targets = [...document.querySelectorAll<HTMLElement>("[data-tilt]")];
  if (targets.length === 0) return;

  document.body.classList.add("tilt-on");

  for (const el of targets) {
    attachTilt(el);
  }
}

function attachTilt(el: HTMLElement): void {
  const maxTilt = Number.parseFloat(el.dataset.tilt ?? "") || 7;

  /* Hand the transform to the rAF lerp while hovered — CSS transform
     transitions would otherwise double-smooth every frame write. */
  const KEEP_TRANSITIONS =
    "box-shadow, border-color, background-color, background, filter, opacity, color, visibility";

  let targetRX = 0;
  let targetRY = 0;
  let rx = 0;
  let ry = 0;
  let scale = 1;
  let cScale = 1;
  let lift = 0;
  let cLift = 0;
  let hovering = false;
  let active = false;

  const tick = (): void => {
    rx = lerp(rx, targetRX, 0.14);
    ry = lerp(ry, targetRY, 0.14);
    scale = hovering ? 1.02 : 1;
    lift = hovering ? -4 : 0;
    cScale = lerp(cScale, scale, 0.16);
    cLift = lerp(cLift, lift, 0.16);

    el.style.transform =
      `perspective(950px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)` +
      ` translate3d(0, ${cLift.toFixed(2)}px, 0) scale(${cScale.toFixed(4)})`;

    const settled =
      !hovering &&
      Math.abs(rx - targetRX) < 0.02 &&
      Math.abs(ry - targetRY) < 0.02 &&
      Math.abs(cScale - scale) < 0.002 &&
      Math.abs(cLift - lift) < 0.05;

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
    el.style.setProperty("--glow", "1");
    start();
  });

  el.addEventListener("mousemove", (e: MouseEvent) => {
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width; // 0..1
    const py = (e.clientY - r.top) / r.height;

    targetRY = (px - 0.5) * 2 * maxTilt;
    targetRX = (0.5 - py) * 2 * maxTilt;

    // interactive lighting position (percentages for radial-gradient)
    el.style.setProperty("--mx", `${(px * 100).toFixed(2)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(2)}%`);
  });

  el.addEventListener("mouseleave", () => {
    hovering = false;
    targetRX = 0;
    targetRY = 0;
    el.style.setProperty("--glow", "0");
    start();
  });
}
