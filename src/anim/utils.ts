/**
 * Shared motion utilities.
 * Every animation module gates itself through these checks so the site
 * stays fully usable for reduced-motion users and touch devices.
 */

export const prefersReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const hasFinePointer = (): boolean =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

export interface Loop {
  start: () => void;
  stop: () => void;
}

/**
 * requestAnimationFrame loop that automatically pauses when the tab is
 * hidden and resumes when it becomes visible again (battery/perf safe).
 */
export function createLoop(cb: (time: number) => void): Loop {
  let raf = 0;
  let running = false;

  const step = (time: number): void => {
    cb(time);
    if (running) raf = requestAnimationFrame(step);
  };

  const start = (): void => {
    if (running) return;
    running = true;
    raf = requestAnimationFrame(step);
  };

  const stop = (): void => {
    running = false;
    cancelAnimationFrame(raf);
  };

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  return { start, stop };
}

/**
 * Throttles a handler to (at most) one execution per animation frame.
 * Returns a `passive`-listener-safe function.
 */
export function rafThrottle<A extends unknown[]>(
  fn: (...args: A) => void
): (...args: A) => void {
  let queued = false;
  let lastArgs: A;
  return (...args: A) => {
    lastArgs = args;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fn(...lastArgs);
    });
  };
}
