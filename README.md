# Flow Daily

A clean, mobile-web line-drawing puzzle inspired by Flow Free: connect the colored dots to fill the board without crossing. Built as an installable PWA with a Wordle-style **Daily Puzzle**, an unlocking **Campaign** of uniqueness-verified levels, streaks, sharing, sound, and a vibrant dark/neon mode.

## Tech stack

- **Next.js** (App Router) + **TypeScript**
- **Canvas 2D** for the board rendering + pointer input
- **Tailwind CSS** for the UI shell
- **Vitest** for the engine/state tests
- **PWA** (manifest + service worker) — installable, offline shell
- Deploys static-friendly on **Vercel**

## Getting started

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Other scripts:

```bash
pnpm test           # run the unit suite (engine, game logic, state)
pnpm build          # production build
pnpm build:levels   # regenerate verified level packs into public/levels/
```

## How it works

- **`engine/`** — pure, framework-free puzzle core: board model, win rules, a seeded generator (random Hamiltonian path then cut into flows), a pruned DFS solver, and a **uniqueness gate** so every shipped level has exactly one solution.
- **`scripts/build-levels.ts`** — runs the generator offline and writes difficulty-bucketed level JSON to `public/levels/` (the app never generates at runtime).
- **`game/`** — Canvas renderer, the pure game-state reducer (draw / erase / overwrite / win / stars), hints, haptics, and Web-Audio sound.
- **`state/`** — localStorage persistence, daily streak logic, share-text builder, theme, and progression/locking.
- **`app/` + `components/`** — Home (Daily hero), Campaign, per-chapter level select, Stats, Settings, and the play screen.

## Features

- Daily puzzle with streaks and a shareable result + level link
- Campaign with sequential level/chapter unlocking
- 1–3 star scoring (solve / no redraws / no hints)
- Hints powered by each level's stored solution
- Colorblind letter labels, light/dark themes (neon flows in dark), sound & haptics toggles

## License

Private project.
