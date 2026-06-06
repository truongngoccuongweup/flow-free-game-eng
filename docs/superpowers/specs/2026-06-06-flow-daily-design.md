# Flow Daily — Product & Technical Specification

**Date:** 2026-06-06 · **Status:** Approved direction, pre-implementation
**Working title:** Flow Daily (final name TBD)
**Owner build context:** solo developer · mobile-web · Next.js + Tailwind + Canvas 2D · deployed on Vercel

> Companion docs: frontend visual spec → [`docs/DESIGN.md`](../../DESIGN.md) · clickable mockup → [`mockup/index.html`](../../../mockup/index.html) · research → [`plans/reports/`](../../../plans/reports/)

---

## 1. Vision & Pillars

A clean, mobile-web line-drawing puzzle: connect colored dot pairs to fill the board without crossing. A **Wordle-style Daily Puzzle** is the social/retention heartbeat; an endless, difficulty-curated **Campaign** provides depth. We keep Flow Free's instant comprehension and fix its retention/monetization weaknesses with lightweight meta and (later) live-ops.

**Design pillars** (every feature must serve ≥1, else cut — YAGNI):
1. **Instant comprehension** — playable in <10s, zero text.
2. **The Daily is the heartbeat** — one shared puzzle/day, shareable as a spoiler-free grid.
3. **Satisfying to touch** — "juice" (fluid pipes, haptics, sound) is a core feature; feel is the moat on web.
4. **Endless but never sloppy** — verified, curated levels; quantity never beats quality.

## 2. Market Context (why these choices)

- Pure connect-the-dots is a **declining niche**; hybrid-casual (simple core + light meta + live-ops) is the proven 2024–2026 winner. Flow Free (~300M+ downloads, est. ~$80–100K/mo) is outside the top 100 grossing; Block Blast (~870M downloads, ~$17.5M/mo) shows the meta-wrapped model wins.
- Flow's disease is **retention + monetization, not gameplay**. ARPDAU ~$0.08 vs. ~$0.25 for optimized hybrids.
- **Web rehabilitates virality** (Wordle model: one shared daily puzzle, zero install). But web *lowers* monetization (no App Store IAP rail) → MVP optimizes for **engagement/retention, money deferred**.
- Full data + sources: `plans/reports/2026-06-06-mobile-puzzle-market-research.md`.

## 3. Positioning & Strategic Bet

**Evolved Flow + light meta.** Faithful, polished line-drawing core + one signature twist (**board modifiers**) + lightweight meta (daily, streak, stars, themes) + Daily-as-hero. Solo-buildable MVP; expandable to commercial.

## 4. Core Gameplay

**Base rules (faithful Flow):**
- Grid with pairs of colored endpoints. Drag from one endpoint to its match to draw a pipe.
- Pipes cannot cross. **Win = all pairs connected AND every cell filled** (the dual "100%" condition — the only win state).
- Drawing into an occupied cell overwrites; infinite retries; no fail/penalty. Low-frustration is core.

**Signature twist — board modifiers** (drip-fed by chapter, each with a wordless 1-tap intro):
- **Bridge `╋`** — the one tile where two pipes may cross (over/under).
- **Wall `█`** — blocked cell, routed around, not counted for fill.
- **Portal `◉`** — paired teleport tiles; pipe entering one exits the other.
- **One-way `→`** — directional cell, traversable only along the arrow.

**Controls (mobile-web, one-handed):** single-finger drag to draw; drag back to erase; tap endpoint to clear its pipe. Drag movement threshold prevents accidental draws. Targets ≥44px; board + actions in thumb zone.

**Hint system:** a Hint button reveals one correct next pipe segment (powered by the same solver used at build time). Using a hint forfeits the ⭐⭐⭐ "no-hints" star.

## 5. Level System & Progression

**Chapters (packs)** of ~25–30 levels, defined by two dials — board size/colors (difficulty) and modifier set (the "new toy"):

| Chapter | Board | Colors | New toy |
|---|---|---|---|
| 1 Basics | 5×5 | 3–4 | none |
| 2 | 6×6 | 4–5 | none |
| 3 Bridges | 7×7 | 5 | Bridge |
| 4 Walls | 7×7–8×8 | 5–6 | Wall |
| 5 Portals | 8×8 | 6 | Portal |
| 6 One-way | 8×8–9×9 | 6–7 | One-way |
| 7+ Mastery | 9×9+ | 7+ | combinations |

**Stars per level:** ⭐ solve · ⭐⭐ solve in optimal pipe count · ⭐⭐⭐ optimal + no hints. Drives replay; total stars softly gate later chapters.

**Endless tab:** serves from large pre-generated difficulty-bucketed pools (same static JSON).

**MVP content target:** ~150 curated campaign levels (chapters 1–5) + a few hundred endless levels per bucket + a daily pool (~1 year). All from the generator, human spot-curated.

## 6. Procedural Level Generation (build-time, offline)

Generation runs as a **Node build script**, never in the browser. Output = static JSON committed to the repo. This removes the NP-completeness performance risk at runtime.

**Pipeline:** `Generate → Verify → Score → Bucket → Curate/Export`
1. **Generate (solution-first):** build a guaranteed-valid full solution first — randomized path-growing fill that covers every cell with non-crossing paths; path *ends* become endpoints. Guarantees solvable + 100%-fillable by construction. Modifiers injected into fill rules.
2. **Verify uniqueness:** DFS solver + constraint propagation counts solutions; keep only those with **exactly one** solution. (SAT solver = optional later upgrade; DFS is sufficient at ≤9×9.)
3. **Score difficulty (1–10):** blend of board size, color count, path tortuosity (bends), forced-move depth, modifier count, and solver backtrack count (machine "how hard it fought").
4. **Bucket:** by difficulty band + chapter/modifier category.
5. **Curate/Export:** generate large surplus (~10k), auto-reject degenerate (too few bends / spikes), human spot-check per bucket, export chosen set to JSON.

**Daily determinism:** Daily is **picked**, not generated at runtime — `dailyPool[indexByDate]`, same date → same puzzle for everyone, fully client-side. Pre-load ~1 year.

## 7. Daily, Meta & Retention

- **Daily Puzzle (hero):** one curated puzzle/day, identical for all; on completion → spoiler-free **emoji result grid** + copy-to-clipboard/native share + link. **Streak counter** (localStorage) — top retention lever.
- **Campaign progress:** chapters, stars, soft gating.
- **Stats page:** streak, total solved, perfect solves, fastest daily, win rate.
- **Cosmetic themes:** a few free palettes/backgrounds unlocked by progress; doubles as colorblind palette switcher (a11y + meta + future monetization seed).
- **Deferred meta (named, not built):** season pass, collections, events, leaderboards.

## 8. Monetization (deferred — roadmap only)

MVP ships **no monetization**. Later phases (web rails): rewarded video + interstitial (capped to ≤1 per 2–3 levels to protect retention), Stripe "remove ads / premium", cosmetic packs. Treat all native ARPDAU benchmarks as upper-bound references; web will run lower.

## 9. Technical Architecture

**Stack:** Next.js (App Router) + TypeScript + Tailwind (UI shell) + **Canvas 2D** (board render + input) + PWA (manifest + service worker). Static on Vercel. **No backend for MVP.**

**Module structure (framework-agnostic core; ≤200 lines/file):**
```
/engine        pure TS, fully unit-testable
  board.ts        board model + modifiers
  rules.ts        move validation, win check (connect + 100% fill)
  solver.ts       DFS + constraint propagation (shared 3 ways)
/generator     Node build script (offline; not shipped)
  generate.ts · verify.ts · score.ts  → writes /public/levels/*.json
/game          Canvas rendering, drag input, juice (haptics/sound/anim)
/state         localStorage persistence (progress, streak, stats, settings)
/components    React UI (home, level-select, stats, settings, share, modals)
/public/levels static JSON: campaign packs, endless buckets, daily pool
```
The **engine is reused 3 ways**: build-time verification, in-game hints, and ⭐⭐ optimal checking (DRY).

**State/persistence (MVP):** everything in `localStorage` — progress, stars, streak, stats, settings, "today's daily done". No login. Risk: per-device only; accepted for MVP, solved later by cloud save.

**Analytics from day one:** privacy-friendly (Vercel Analytics or Plausible). Track D1/D7 return, daily completion rate, share clicks, drop-off by level — retention *is* the thesis.

**Deferred to backend phase:** accounts/cloud save, leaderboards, daily-stats ("beat 62%"), server-validated streaks, monetization.

## 10. UI/UX Spec

Full detail in [`docs/DESIGN.md`](../../DESIGN.md); mockup approved. Summary:
- **Aesthetic:** premium minimal (Two Dots) + soft claymorphic interactive elements; brand indigo `#6366F1` + amber `#F59E0B`; **Outfit** + **Inter**; light + dark (paired, follows system).
- **Playing pieces:** Okabe-Ito 8-color, colorblind-safe, with **letter labels on by default**. Color is never the sole signal.
- **Screens (MVP):** Home (Daily hero + stats + campaign rail + bottom nav), Game board (top bar + Canvas + Undo/Restart/Hint thumb bar + flow pips), Level Select (chapter + star tiles), Win+Share (stars/time/streak + emoji grid + Share/Next), Settings (theme, colorblind labels, haptics, sound, reduce-motion, reset).
- **Motion:** 150–300ms, ease-out enter, spring press; confetti/pipe-draw disabled under `prefers-reduced-motion`.
- **A11y enforced:** ≥44px targets, contrast ≥4.5:1 (7:1 body), both themes verified, thumb-zone primary actions.

## 11. Risks & Mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| Declining genre / weak differentiation | High | Daily-as-hero + modifiers + premium feel; measure D1/D7 in soft validation before investing more |
| PLG: non-unique or boring levels | High | Solution-first generation + mandatory uniqueness verification + degenerate auto-reject + human spot-curation |
| PLG: difficulty spikes / "machine-made" feel | Med | Difficulty bucketing + tortuosity/forced-move scoring + curated intro funnel |
| Colorblind churn (color-matching mechanic) | High | Okabe-Ito palette + labels-on default + no color-only signals |
| Web monetization weaker than native | Med | Defer money; MVP optimizes retention; plan web rails (rewarded ads, Stripe) for later |
| localStorage-only = lost progress on device change | Med (MVP-accepted) | Document clearly; add cloud save in backend phase |
| Solo bandwidth / scope creep | High | Strict YAGNI; named-but-deferred features; phased roadmap below |
| Canvas perf / input lag on low-end mobile | Med | Canvas 2D + transform-only animation; <16ms frame budget; throttle pointer events |

## 12. Roadmap (MVP → Commercial)

**Phase 0 — Foundations (engine + generator).** Board model, rules, DFS solver, solution-first generator + uniqueness verify + difficulty score; produce first campaign packs + daily pool as JSON. *Exit:* verified levels exist on disk, engine unit-tested.

**Phase 1 — Playable core.** Canvas board render + drag input + win detection + hint; one chapter playable end-to-end with juice (haptics/sound/anim). *Exit:* can solve a real level on a phone browser, feels good.

**Phase 2 — MVP shell.** Home (Daily hero), Daily loop + streak + emoji share, campaign + level select + stars, settings, localStorage, PWA, analytics. *Exit:* full MVP loop; ready for soft validation.

**Phase 3 — Soft validation.** Deploy on Vercel; measure D1/D7, daily completion, share rate, level drop-off; iterate difficulty curve and onboarding. *Exit:* retention signal good enough to invest further.

**Phase 4 — Commercialization (post-validation).** Backend (accounts/cloud save, leaderboards, daily-stats), monetization (rewarded ads + Stripe premium + cosmetics), live-ops (weekly events, seasonal themes, season pass), more chapters + runtime/endless generation.

## 13. Success Metrics (KPIs)

- **MVP/validation:** D1 ≥ 35–40%, D7 ≥ 15–20%, daily completion ≥ 40% of DAU, share-click ≥ 10% of daily completers, <20% drop-off on any single early level.
- **Commercial (later):** ARPDAU, paying %, season-pass conversion, k-factor from shares.

## 14. Open Questions

1. Final game name + brand identity.
2. Exact difficulty-scoring weights (tune empirically during Phase 0).
3. Endless mode in MVP, or defer to Phase 4? (Lean: minimal endless in MVP, rich generation later.)
4. PWA push notifications for streak reminders — Phase 2 or Phase 4? (Web push is weak; lean Phase 4.)
