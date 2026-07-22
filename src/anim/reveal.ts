import { prefersReducedMotion } from "./utils";

/**
 * Entrance animation system.
 * - IntersectionObserver reveals every `.reveal` element exactly once
 * - Hero elements are held back and released by `revealHero()` after
 *   the preloader lifts (so the cinematic sequence is never spoiled)
 * - [data-split="chars"|"words"] wraps text in mask spans for staggered
 *   letter/word slide-up reveals (content preserved, aria-safe)
 * - [data-stagger] containers cascade delays across their .reveal children
 */

export function initReveals(): void {
  // Split text first so masks exist before anything can become visible
  document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
    splitText(el, el.dataset.split === "words" ? "words" : "chars");
  });

  // Cascade delays across stagger groups
  document.querySelectorAll<HTMLElement>("[data-stagger]").forEach((group) => {
    const step = Number.parseFloat(group.dataset.stagger ?? "") || 85;
    [...group.querySelectorAll<HTMLElement>(".reveal")].forEach((child, i) => {
      child.style.transitionDelay = `${i * step}ms`;
    });
  });

  const reduce = prefersReducedMotion();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target); // trigger only once
          clearEntranceDelay(entry.target as HTMLElement, reduce);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  document.querySelectorAll<HTMLElement>(".reveal").forEach((el) => {
    if (el.closest(".hero")) return; // hero waits for the preloader
    if (reduce) {
      el.classList.add("visible");
      el.style.transitionDelay = "0ms";
      return;
    }
    observer.observe(el);
  });
}

/** Releases the hero entrance sequence (called when preloader lifts). */
export function revealHero(): void {
  const reduce = prefersReducedMotion();
  document.querySelectorAll<HTMLElement>(".hero .reveal").forEach((el) => {
    el.classList.add("visible");
    clearEntranceDelay(el, reduce);
  });
}

/**
 * Entrance delays (`.reveal-delay-*` classes, stagger inline delays)
 * exist so cascades fire in order — but they'd otherwise linger and
 * make later hover transitions feel laggy. Once the entrance has had
 * time to finish we zero them out.
 */
function clearEntranceDelay(el: HTMLElement, reduce: boolean): void {
  window.setTimeout(() => {
    el.style.transitionDelay = "0ms";
  }, reduce ? 0 : 1400);
}

/**
 * Splits an element's text into animated spans while keeping the exact
 * same characters and inline elements (e.g. the <em> inside the h1).
 * The original text is exposed via aria-label and the decorative spans
 * are hidden from assistive tech.
 */
function splitText(el: HTMLElement, mode: "chars" | "words"): void {
  const label = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  el.setAttribute("aria-label", label);

  let index = 0;
  const maskClass = mode === "chars" ? "ch-mask" : "wd-mask";
  const innerClass = mode === "chars" ? "ch" : "wd";

  const wrapToken = (token: string, parent: HTMLElement): void => {
    if (mode === "chars") {
      for (const ch of token) {
        const mask = document.createElement("span");
        mask.className = maskClass;
        mask.setAttribute("aria-hidden", "true");
        const inner = document.createElement("span");
        inner.className = innerClass;
        inner.textContent = ch;
        inner.style.setProperty("--i", String(index++));
        mask.appendChild(inner);
        parent.appendChild(mask);
      }
      return;
    }
    const mask = document.createElement("span");
    mask.className = maskClass;
    mask.setAttribute("aria-hidden", "true");
    const inner = document.createElement("span");
    inner.className = innerClass;
    inner.textContent = token;
    inner.style.setProperty("--i", String(index++));
    mask.appendChild(inner);
    parent.appendChild(mask);
  };

  const process = (node: Node, parent: HTMLElement): void => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      for (const part of text.split(/(\s+)/)) {
        if (part.length === 0) continue;
        if (/^\s+$/.test(part)) parent.appendChild(document.createTextNode(" "));
        else wrapToken(part, parent);
      }
      return;
    }
    if (node instanceof HTMLElement) {
      // keep inline elements (em, strong…) and split their contents too
      const clone = node.cloneNode(false) as HTMLElement;
      parent.appendChild(clone);
      node.childNodes.forEach((child) => process(child, clone));
    }
  };

  const original = [...el.childNodes];
  el.textContent = "";
  original.forEach((node) => process(node, el));
}
