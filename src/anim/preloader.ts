import { lerp, prefersReducedMotion } from "./utils";

const SKIP_KEY = "ht-preloaded";
const MIN_DURATION = 1500; // cinematic floor
const MAX_DURATION = 4200; // failsafe ceiling

/**
 * Full-screen cinematic preloader.
 * - Tracks *real* progress (hero artwork, fonts, window load)
 * - Plays once per session; skipped entirely for reduced-motion users
 * - Resolves when the exit transition begins so the hero can reveal
 *   underneath while the curtain fades (crossfade, no layout shift).
 */
export function initPreloader(): Promise<void> {
  return new Promise((resolve) => {
    if (prefersReducedMotion()) {
      resolve();
      return;
    }

    let seen = false;
    try {
      seen = sessionStorage.getItem(SKIP_KEY) === "1";
    } catch {
      seen = false; // storage unavailable (private mode) — play every time
    }
    if (seen) {
      resolve();
      return;
    }

    const startedAt = performance.now();

    document.body.classList.add("is-loading");

    const overlay = document.createElement("div");
    overlay.className = "preloader";
    overlay.setAttribute("role", "status");
    overlay.setAttribute("aria-label", "Loading");
    overlay.innerHTML = `
      <div class="preloader-inner">
        <div class="preloader-mark" aria-hidden="true">
          <span class="preloader-ring"></span>
          <span class="preloader-glyph">胡</span>
        </div>
        <p class="preloader-title">
          <span>Hu</span> <span>Tao</span>
          <em>Wangsheng Funeral Parlor</em>
        </p>
        <div class="preloader-bar" aria-hidden="true">
          <span class="preloader-bar-fill"></span>
        </div>
        <p class="preloader-count" aria-hidden="true">0</p>
      </div>
    `;
    document.body.appendChild(overlay);

    const fill = overlay.querySelector<HTMLElement>(".preloader-bar-fill");
    const count = overlay.querySelector<HTMLElement>(".preloader-count");

    /* ---- real loading milestones ---------------------------- */
    let target = 14; // opening ease
    const bump = (value: number): void => {
      target = Math.max(target, value);
    };

    const heroArt = new Image();
    heroArt.onload = () => bump(78);
    heroArt.onerror = () => bump(78);
    heroArt.src = "/hutao-bg.jpg";

    document.fonts?.ready.then(() => bump(62)).catch(() => bump(62));

    const onWindowLoad = (): void => {
      bump(92);
      // image + load have both had their chance — allow completion
      if (heroArt.complete) bump(100);
    };
    if (document.readyState === "complete") onWindowLoad();
    else window.addEventListener("load", onWindowLoad, { once: true });

    // Failsafe: never trap the visitor
    window.setTimeout(() => bump(100), MAX_DURATION - 600);

    /* ---- eased counter loop --------------------------------- */
    let displayed = 0;
    let finished = false;
    let raf = 0;

    const finish = (): void => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("load", onWindowLoad);

      try {
        sessionStorage.setItem(SKIP_KEY, "1");
      } catch {
        /* ignore */
      }

      overlay.classList.add("is-done");
      document.body.classList.remove("is-loading");

      // Start hero reveal while the curtain is still fading out
      window.setTimeout(resolve, 260);
      window.setTimeout(() => overlay.remove(), 1100);
    };

    const tick = (now: number): void => {
      displayed = lerp(displayed, target, 0.075);
      if (target === 100 && displayed > 99.4) displayed = 100;

      if (fill) fill.style.transform = `scaleX(${displayed / 100})`;
      if (count) count.textContent = String(Math.floor(displayed));

      const minElapsed = now - startedAt >= MIN_DURATION;
      if (displayed === 100 && target === 100 && minElapsed) {
        finish();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  });
}
