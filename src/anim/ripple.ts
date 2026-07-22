import { prefersReducedMotion } from "./utils";

/**
 * Button ripple — tactile press feedback.
 * A single delegated listener spawns an expanding circle at the exact
 * pointer position inside any .btn / .to-top. Pure transform + opacity,
 * removed from the DOM as soon as the animation ends.
 */
export function initRipple(): void {
  if (prefersReducedMotion()) return;

  document.addEventListener("pointerdown", (e: PointerEvent) => {
    const target = (e.target as HTMLElement).closest?.(
      ".btn, .to-top"
    ) as HTMLElement | null;
    if (!target) return;

    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;

    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.setAttribute("aria-hidden", "true");
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;

    target.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  });
}
