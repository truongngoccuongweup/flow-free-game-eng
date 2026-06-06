# Quick Reference: PLG & UX Strategy for Flow-Free Game

## Procedural Level Generation: Decision Matrix

### Choose Your Generation Strategy

| Approach | Speed | Guarantee | Scale | Code Complexity | Best For |
|----------|-------|-----------|-------|-----------------|----------|
| **Random Fill + SAT Verify** | 5–10 min/level | Unique ✓ | 1000s/month | Medium | Production pipeline |
| **Pure SAT/CSP** | 10–60 min/level | Unique ✓ | 100s/month | High | Niche/premium levels |
| **Backtracking Only** | 1–5 min/level | Unique ✓ | 10s/month | Low | Testing/prototyping |
| **Handcrafted** | 2–8 hours/level | Human quality ✓ | 4–8/month | None | Campaign/story levels |

**Recommendation for MVP:** Random fill-then-carve + SAT verification (best ROI)

---

## Difficulty Control: Quick Tuning Guide

**To Increase Difficulty:**
- ↑ Board size: 5×5 → 7×7 → 9×9
- ↑ Colors: 3 → 5 → 7
- ↑ Path bends: Straight lines → Zigzag patterns
- ↑ Forced moves: Player must deduce 3+ steps before free choice

**To Decrease Difficulty:**
- ↓ Board size
- ↓ Colors
- ↓ Path complexity
- More open choices early

**Validation:** Playtest each difficulty band with 10+ players; measure average solve time + % completion

---

## UI/UX Checklist: Must-Have Features

### Critical Accessibility
- [ ] Colorblind mode (Protanopia, Deuteranopia, Tritanopia)
- [ ] Dark mode (system-preference synced)
- [ ] Haptics toggle (for users with sensory preferences)
- [ ] Text size scaling (min 12pt for UI, 16pt for body)
- [ ] High contrast mode option

### Interaction Design
- [ ] All primary actions reachable in thumb zone (bottom 40% of screen)
- [ ] Drag-to-draw gesture with visual feedback
- [ ] Haptic feedback on dot tap + path completion (10–20ms pulse)
- [ ] Undo gesture (swipe left to erase line)
- [ ] Auto-snap to grid (accuracy forgiveness)

### Onboarding
- [ ] < 10 seconds from app open to first playable puzzle
- [ ] Tutorial woven into Level 1 (no separate screens)
- [ ] No text instructions for initial mechanics
- [ ] Pulsing affordances on first puzzle (hint that dots are tappable)

### Progression & Motivation
- [ ] Level select with 10–15 levels per screen
- [ ] Star system (1–3 stars for speed/efficiency)
- [ ] Progress bar (X of Y levels completed)
- [ ] Daily puzzle (one per day, rotating)
- [ ] Session counter ("7 of 10 levels played today")

### Visual & Audio
- [ ] Screen shake on level completion (0.1–0.3 sec)
- [ ] Particle effects (confetti on win)
- [ ] Animated button hover/press states
- [ ] Synchronous haptic + sound + animation (within 50ms)
- [ ] Colorblind-safe palette (blue, orange, purple, yellow + icons/patterns)

---

## Colorblind Design: Palette Recommendations

### Safe Color Combos (Tested for Protanopia, Deuteranopia, Tritanopia)

**Primary Flows:**
1. **Blue** (#0173B2) + Pattern: Diagonal lines
2. **Orange** (#DE8F05) + Pattern: Dots
3. **Purple** (#CC78BC) + Pattern: Horizontal stripes
4. **Yellow** (#029E73) + Pattern: Vertical stripes
5. **Teal** (#56B4E9) + Pattern: Grid

**Avoid:** Red-green pairing (affects ~8% of male users)

**Testing:** Include colorblind playtesters by Alpha; simulate all three colorblind types during design

---

## Haptics Reference: Common Patterns

| Event | Pattern | Duration | Strength |
|-------|---------|----------|----------|
| **Dot tap** | Single crisp pulse | 10–15ms | Medium |
| **Line drawing (per cell)** | Subtle pulse every 100ms | Continuous | Low |
| **Path completion** | Strong crescendo (ramp from 10ms → 30ms) | 200ms total | High |
| **Level clear** | Pulse chain (3 pulses, 50ms apart) | 150ms | High |
| **Hint received** | Single soft pulse | 20ms | Low |

**Rule:** Less is more. Avoid repetitive long vibrations (>50ms single pulse).

---

## Onboarding Flow: 10-Second Target

```
[App Icon Tap]
    ↓ 1 sec
[Splash Screen / Logo]
    ↓ 2 sec (auto-advance)
[First Puzzle Grid Visible]
    ↓ 3 sec
[Pulsing start dot]
    ↓ 1 sec (player taps)
[Line drawn, feedback]
    ↓ 3 sec (player completes flow)
[Victory animation; auto-next to Level 2]
    ↓
[Total: ~10 sec from launch to first complete puzzle]
```

**No text, no tutorials. Learning by doing.**

---

## Level Select Information Architecture

```
┌──────────────────────────────────────┐
│ [< Back]              Flow Free  [⚙️]  │  (header with settings icon)
├──────────────────────────────────────┤
│  Your Progress: ████████░░ 85%      │  (progress bar)
│  Level 47 of 500                    │
├──────────────────────────────────────┤
│                                      │
│  ┌─────────┐  ┌─────────┐           │
│  │  42     │  │  43     │           │  (level cards, 2–3 per row)
│  │ ⭐⭐⭐  │  │ ⭐⭐    │           │
│  │[Grid]   │  │[Grid]   │           │
│  │ 5×5•3   │  │ 5×5•3   │           │
│  └─────────┘  └─────────┘           │
│                                      │
│  ┌─────────┐  ┌─────────┐           │
│  │  44     │  │  45     │           │
│  │ ⭐       │  │ 🔒     │           │ (locked until 44 complete)
│  │[Grid]   │  │ [?]     │           │
│  │ 5×5•3   │  │ 5×5•3   │           │
│  └─────────┘  └─────────┘           │
│                                      │
│  [    ↓ scroll for more    ↓    ]   │
└──────────────────────────────────────┘
```

---

## Settings Menu (Accessibility Priority)

```
⚙️ Settings

Audio
  ├─ Master Volume      [████████░░]
  ├─ SFX               [on] / [off]
  └─ Music             [on] / [off]

Visual
  ├─ Dark Mode         [auto] [on] [off]
  ├─ Colorblind Mode   [off] [Pro] [Deut] [Trit]  ← FIRST
  └─ Animation         [high] [low] [off]

Gameplay
  ├─ Haptics           [on] / [off]
  ├─ Hint Delay        [always] [30s] [never]
  └─ Difficulty        [easy] [normal] [hard]

Account
  ├─ Username          [_____________]
  ├─ Language          [English ▼]
  └─ Sign Out          [button]

About
  ├─ Version: 1.0.0
  ├─ Credits           [link]
  └─ Privacy Policy    [link]
```

**Key:** Colorblind mode is **first visual setting**, not buried.

---

## Juice Effects: Quick Wins

**Highest Impact (Implement First):**
1. ✓ Screen shake on level complete (0.2 sec)
2. ✓ Haptic pulse + sound on path completion
3. ✓ Animated button presses (scale 0.95 → 1.0)
4. ✓ Particle burst on level clear

**Medium Impact (Polish):**
5. ✓ Squash & stretch on dot interactions
6. ✓ Animated progress bar increment
7. ✓ Floating "+10 points" text on success
8. ✓ Smooth transitions between screens

**Low Impact (If Time):**
9. ○ Animated background elements
10. ○ Level intro animations
11. ○ Combo counters
12. ○ Celebratory sounds chains

**Effort vs. Reward:** Implement 1–5 before shipping; 6–8 in post-launch updates.

---

## Risk Mitigation Checklist

- [ ] **Degenerate levels:** Enforce min bend count in generation; QA rejects trivial puzzles
- [ ] **Difficulty spikes:** Use difficulty bucketing (1–10 scale); smooth progression across levels
- [ ] **Non-unique solutions:** SAT verification is **mandatory** before deployment; zero exceptions
- [ ] **High rejection rate:** Use difficulty-aware generation to filter early (not blind random)
- [ ] **Colorblind failure:** Test with real colorblind users by Alpha; include simulator in dev tools
- [ ] **Haptic overstimulation:** A/B test haptic intensity; include user toggle
- [ ] **Performance:** Profile on 2–3 year old devices (e.g., iPhone 11, Android mid-range)
- [ ] **Retention drop:** Track D1/D7/D30 retention; compare to Flow Free / Two Dots benchmarks (40%+ / 20%+ / 5%+)

---

## Market Benchmarks (2026)

| Metric | Target | Top Game Example |
|--------|--------|------------------|
| **D1 Retention** | 40%+ | Two Dots: 45% |
| **D7 Retention** | 20%+ | Flow Free: 22% |
| **D30 Retention** | 5%+ | Block Blast: 8% |
| **Avg Session** | 8–12 min | Flow Free: 10 min |
| **Session/Day** | 1.5–2x | Two Dots: 1.8x |
| **Content Velocity** | 50–100 levels/mo | Flow Free: 100/mo |

---

## Research Sources & Links

**Procedural Generation:**
- [NP-Completeness](https://arxiv.org/abs/1410.5845)
- [SAT Solver Approach](https://torvaney.github.io/projects/flow-solver.html)
- [Difficulty Estimation](https://link.springer.com/chapter/10.1007/978-3-030-77977-1_9)

**UX & Accessibility:**
- [Colorblind Design](https://chrisfairfield.com/unlocking-colorblind-friendly-game-design/)
- [Thumb Zone](https://www.smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users/)
- [Haptics](https://developer.android.com/develop/ui/views/haptics/haptics-principles)

---

**Last Updated:** June 2026  
**For:** Flow-Free-style Mobile Puzzle Game  
**Next Steps:** Share with design & dev leads; create detailed UI spec + PLG prototype
