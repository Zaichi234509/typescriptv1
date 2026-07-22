# Hu Tao Landing Page

A clean, dark-themed landing page for **Hu Tao** from Genshin Impact — built with Vite + TypeScript.

## Quick start

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

## Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start dev server         |
| `npm run build` | Typecheck + production build |
| `npm run preview` | Preview production build |

## Stack

- Vite
- TypeScript
- Custom CSS (no UI framework)

## Animation layer

Awwwards-style motion system in `src/anim/` — every module is self-gating
(desktop/fine-pointer checks, `prefers-reduced-motion`, visibility-paused
rAF loops) so the site stays fast and accessible everywhere:

| Module        | What it adds                                                                 |
| ------------- | ---------------------------------------------------------------------------- |
| `preloader.ts` | Cinematic loading screen with real asset progress; plays once per session    |
| `cursor.ts`    | Custom dot/ring cursor with labels, magnetic buttons, mouse-parallax layers  |
| `tilt.ts`      | 3D tilt cards with `translateZ` depth + cursor-following spotlight glare     |
| `scroll.ts`    | Scroll progress hairline, sticky glass nav, layered parallax, back-to-top    |
| `ambient.ts`   | Canvas “pyro ember” particles (sprite-rendered, DPR-clamped, cursor-reactive)|
| `reveal.ts`    | One-shot blur-to-clear entrances, staggered groups, mask-split text reveals  |
| `ripple.ts`    | Pointer-accurate button ripples                                              |

Performance rules: GPU-only properties (`transform`/`opacity`), no layout
thrashing, `prefers-reduced-motion` honored end-to-end, touch devices get
the CSS-only fallbacks.
