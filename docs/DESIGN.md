# DESIGN.md — Flow-style Daily Puzzle Game (Frontend Design)

> Visual + interaction design spec for the MVP. Stack: Next.js + Tailwind + Canvas 2D, mobile-web, deployed on Vercel. Game working title: **TBD**.

## Design DNA

| Axis | Decision | Why |
|---|---|---|
| Aesthetic | Premium minimal (Two Dots) + soft claymorphic interactive elements | Calm board, "juicy" controls — feel is the moat on web |
| Mood | Friendly, calm, satisfying — never busy | Protects Pillar 1 (instant comprehension) |
| Brand color | Indigo `#6366F1` primary, Amber `#F59E0B` reward/streak | Distinct from playing pieces; energetic but not childish |
| Playing pieces | **Okabe-Ito 8-color, colorblind-safe, with letter labels** | Mechanic is color-matching; ~1 in 12 men have CVD |
| Typography | **Outfit** (display/headings) + **Inter** (body/UI) | Modern, geometric, highly legible; both Google Fonts |
| Theme | Light + Dark, follows system, manual toggle | Table stakes 2024-2026 |
| Motion | 150–300ms, ease-out enter, spring press, respects reduced-motion | "Juice" without jank |

## Color Tokens

**Flow pieces (Okabe-Ito — never change these):**
`A #E69F00` `B #56B4E9` `C #009E73` `D #F0E442` `E #0072B2` `F #D55E00` `G #CC79A7` `H #000000`
Each endpoint carries a letter label (toggleable; on by default in "Colorblind" theme, optional otherwise).

**UI — Light:** bg `#F7F8FA`, card `#FFFFFF`, text `#0F172A`, muted `#64748B`, border `#E8ECF2`, grid `#E5E7EB`.
**UI — Dark:** bg `#0F1115`, card `#181B22`, text `#F1F3F7`, muted `#9AA3B2`, border `#262B36`, grid `#2A2F3A`.
**Brand:** primary `#6366F1`, primary-press `#4F46E5`, reward `#F59E0B`, success `#22C55E`, danger `#EF4444`.

## Screens (MVP)

1. **Home** — Daily hero card (mini board preview + streak + Play CTA), 3-stat strip (streak / solved / win%), Campaign chapters rail, bottom nav (Home · Campaign · Stats · Settings).
2. **Game board** — minimal top bar (back, title, move counter), Canvas board centered in thumb zone, bottom action bar (Undo · Restart · Hint), flow progress pips.
3. **Level Select** — chapter header + progress, grid of level tiles with 1–3 stars, locked/unlocked states.
4. **Win + Share** — "Solved!", time/moves/stars, **emoji result grid**, Share + Next buttons, confetti.
5. **Settings** — Theme (Light/Dark/System), Color theme incl. **Colorblind labels**, Haptics, Sound, Reset.

## Board Visual Spec

- Cell 44–56px (responsive), 1px grid lines at ~40% opacity, rounded board container.
- Endpoints: filled circle, 2–3px surface-colored stroke, centered letter label, gentle pulse on touch.
- Pipes: 40–55% of cell width, rounded caps/joins, draws in 200–250ms ease-out, soft glow on completion.
- Modifiers: bridge `╋` overpass tile, wall as filled block, portal as paired ringed tiles, one-way as chevron.
- Win: cells settle + confetti burst + success haptic (3 pulses) + "ding".

## Interaction & A11y Rules (enforced)

- All touch targets ≥44px; primary actions in bottom thumb zone; nothing critical in top corners.
- Color never the sole signal — pair with letter labels / position.
- Text contrast ≥4.5:1 (aim 7:1 for body); both themes verified independently.
- `prefers-reduced-motion` disables confetti/pipe-draw animations.
- Drag has a small movement threshold to avoid accidental draws.

## Out of scope (MVP)

Accounts/login, leaderboards backend, store/IAP, narrative meta, multiplayer, runtime level generation.

---
Mockup: `mockup/index.html` (open in a browser). Update this doc when the mockup is approved.
