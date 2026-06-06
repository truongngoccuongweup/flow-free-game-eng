# Flow Daily — Implementation Plan Index

> Spec: [`docs/superpowers/specs/2026-06-06-flow-daily-design.md`](../specs/2026-06-06-flow-daily-design.md) · Design: [`docs/DESIGN.md`](../../DESIGN.md) · Mockup: [`mockup/index.html`](../../../mockup/index.html)

The MVP is built as three sequential plans, each producing working, testable software on its own. Build in order; each depends on the prior.

| Plan | Scope | Produces | Status |
|---|---|---|---|
| **Phase 0 — Engine & Generator** | Pure-TS board model, rules, DFS solver, solution-first generator, uniqueness verify, difficulty scoring, build script | Verified level JSON on disk + unit-tested engine | **Detailed plan ready** → `2026-06-06-phase-0-engine-and-generator.md` |
| **Phase 1 — Playable Core** | Canvas board render, drag input, win detection, hint, juice (haptics/sound/anim) | One chapter solvable in a phone browser, feels good | **Detailed plan ready** → `2026-06-06-phase-1-playable-core.md` |
| **Phase 2 — MVP Shell** | Home/Daily hero, streak, emoji share, campaign + level select + stars, settings, localStorage, PWA, analytics | Full MVP loop deployed on Vercel | **Detailed plan ready** → `2026-06-06-phase-2-mvp-shell.md` |

Post-MVP (Phase 3 validation, Phase 4 commercialization) are roadmap items in the spec, planned after retention data exists.

## Target file structure (whole MVP)

```
/engine                 # pure TS, framework-free, unit-tested (Phase 0)
  board.ts              # Coord/Puzzle/Solution types + grid helpers
  rules.ts              # solution validation (connect + 100% fill + no cross)
  rng.ts                # seeded PRNG (deterministic generation/tests)
  hamiltonian.ts        # randomized Hamiltonian path over the grid
  generate.ts           # solution-first puzzle generation
  solver.ts             # DFS solver + solution counting (uniqueness)
  verify.ts             # uniqueness check wrapper
  score.ts              # difficulty scoring 1–10
  daily.ts              # deterministic date→index for the Daily pool
/scripts
  build-levels.ts       # orchestrate generate→verify→score→bucket→write JSON
/public/levels          # static output: campaign/*.json, endless/*.json, daily.json
/game                   # Canvas render + input + juice (Phase 1)
/state                  # localStorage persistence (Phase 2)
/app, /components       # Next.js App Router UI (Phase 2)
```

## Conventions (all plans)

- **Package manager:** pnpm only. **Test runner:** Vitest. **Lang:** TypeScript strict.
- **TDD:** failing test → run (see it fail) → minimal impl → run (pass) → commit. Frequent commits, conventional messages.
- **File size:** keep modules focused (≤200 lines); split by responsibility.
- **No runtime generation:** all PLG is offline (`scripts/build-levels.ts`); the app only reads static JSON.
