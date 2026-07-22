import { clamp, prefersReducedMotion, rafThrottle } from "./utils";

/**
 * Scroll FX.
 * - Cinematic progress hairline (scaleX, GPU only)
 * - Sticky glass nav state once the page is scrolled
 * - Layered parallax: hero artwork, grid, petals drift at different speeds
 * - Hero copy gently lifts away + fades as the content panel covers it
 * - Back-to-top pill with a notification-style entrance
 *
 * Everything runs through one rAF-throttled scroll handler and only
 * touches transform / opacity.
 */
export function initScrollFx(): void {
  const reduce = prefersReducedMotion();

  const bar = document.querySelector<HTMLElement>(".scroll-progress");
  const toTop = document.querySelector<HTMLElement>(".to-top");

  const heroCopy = document.querySelector<HTMLElement>(".hero-copy");
  const bgHero = document.querySelector<HTMLElement>(".bg-hero");
  const bgGrid = document.querySelector<HTMLElement>(".bg-grid");
  const bgPetals = document.querySelector<HTMLElement>(".bg-petals");

  let lastY = -1;

  const update = (): void => {
    const y = window.scrollY;
    if (y === lastY) return;
    lastY = y;

    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const progress = max > 0 ? clamp(y / max, 0, 1) : 0;

    if (bar) bar.style.transform = `scaleX(${progress})`;

    document.body.classList.toggle("is-scrolled", y > 24);

    if (toTop) {
      toTop.classList.toggle("is-show", y > window.innerHeight * 0.85);
    }

    if (reduce) return; // indicators above are fine; motion below is not

    const vh = window.innerHeight;

    // Fixed background layers — always cheap (single transform writes)
    if (bgHero) bgHero.style.transform = `scale(1.06) translate3d(0, ${(y * 0.22).toFixed(1)}px, 0)`;
    if (bgGrid) bgGrid.style.transform = `translate3d(0, ${(y * 0.09).toFixed(1)}px, 0)`;
    if (bgPetals) bgPetals.style.transform = `translate3d(0, ${(-y * 0.16).toFixed(1)}px, 0)`;

    // Hero storytelling — skip writes once fully covered by the panel
    if (heroCopy) {
      if (y < vh * 1.25) {
        const drift = (y * 0.14).toFixed(1);
        const fade = clamp(1 - y / (vh * 0.72), 0, 1).toFixed(3);
        heroCopy.style.transform = `translate3d(0, ${drift}px, 0)`;
        heroCopy.style.opacity = fade;
      } else if (heroCopy.style.opacity !== "0") {
        heroCopy.style.opacity = "0";
      }
    }
  };

  window.addEventListener("scroll", rafThrottle(update), { passive: true });
  window.addEventListener("resize", rafThrottle(update), { passive: true });
  update();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }
}
