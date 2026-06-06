# Visual Design Direction: Connect-the-Dots Daily Puzzle Game

**One-Page Reference for Design & Frontend Teams**

---

## Color Palette (Colorblind-Safe)

**Use Okabe-Ito 8-Color Palette for flow pieces:**

| # | Color | Hex | Use |
|---|-------|-----|-----|
| 1 | Orange | `#E69F00` | Flow A |
| 2 | Sky Blue | `#56B4E9` | Flow B |
| 3 | Bluish Green | `#009E73` | Flow C |
| 4 | Yellow | `#F0E442` | Flow D |
| 5 | Blue | `#0072B2` | Flow E / UI Accents |
| 6 | Vermillion | `#D55E00` | Flow F |
| 7 | Reddish Purple | `#CC79A7` | Flow G |
| 8 | Black | `#000000` | Grid lines, text |

**Secondary Cues (Required for accessibility):**
- Single-letter label (A-G) on each flow endpoint
- Optional: subtle pattern/texture on pipes

---

## Typography

**Font Stack:** `Inter, Outfit, -apple-system, BlinkMacSystemFont, Roboto, sans-serif`

- **Display:** 32px / 700wt / 1.2 lh
- **Heading:** 24px / 600wt / 1.3 lh
- **Subheading:** 18px / 600wt / 1.4 lh
- **Body:** 16px / 400wt / 1.5 lh
- **Small:** 14px / 400wt / 1.5 lh
- **Tiny:** 12px / 400wt / 1.4 lh

**Source:** Google Fonts (Inter, Outfit, Roboto)

---

## Board Design

### Grid & Spacing
- **Cell Size:** 48-64px per cell (mobile)
- **Gutter:** 8px (8-point system)
- **Grid Lines:** 1px, `#e5e5e5` (light), `#333333` (dark), 30-50% opacity

### Dots (Endpoints)
- **Size:** 32px diameter
- **Fill:** Okabe-Ito color (solid)
- **Border:** 2-3px white/background stroke
- **Label:** White, 12px, 600wt, centered letter (A-G)
- **Animation:** Pulse/glow 200ms on tap

### Pipes (Flows)
- **Width:** 8-12px stroked path
- **Style:** Rounded caps/joins
- **Draw Animation:** 200-300ms ease-out
- **Invalid Feedback:** Red flash or shake (100ms)
- **Completion:** Color shift + glow (150ms)

### Win State
- **Animation:** Confetti burst (200ms scale), fade toast
- **Sound:** "Ding" (0.3-0.5s)
- **Text:** "Puzzle Complete!" fade-in center
- **Result Grid:** Emoji squares (🟩 solved, 🟨 attempted)
- **Next CTA:** Prominent "Next Puzzle" button

---

## Home Screen Layout

```
DAILY CHALLENGE HERO (80-100vh)
├─ Background: Vibrant gradient or image
├─ Title: "Connect X Dots Today"
├─ Preview: Small puzzle illustration
└─ CTA: [PLAY NOW →] 48px height, high contrast

STATS STRIP (3 columns, compact)
├─ 🔥 Streak: 7
├─ ✅ Win%: 85%
└─ 📊 Played: 42

RECENT RESULTS (Last 3 days)
├─ [Emoji grid] [SHARE]
├─ [Emoji grid] [SHARE]
└─ [Emoji grid] [SHARE]

CAMPAIGN SECTION
└─ [Level tile] [Level tile] [Level tile]
```

---

## Dark & Light Mode

### Light Mode
- Background: `#FFFFFF`
- Grid: `#e5e5e5`
- Text: `#1a1a1a`
- Accents: Okabe-Ito Blue `#0072B2`

### Dark Mode
- Background: `#1a1a1a`
- Grid: `#333333`
- Text: `#f5f5f5`
- Accents: Okabe-Ito Sky Blue `#56B4E9`

**Implementation:** CSS variables + `prefers-color-scheme` media query + manual toggle button (sun/moon icon)

---

## Share Result Format (Emoji Grid)

**Example:**
```
Daily Puzzle #47 - Connect the Dots
⏱️ 2:34    ✅ 7 flows

🟩🟩🟩
🟩🟩🟨
🟩
```

- **Grid:** 1 column × N rows (N = flows)
- **Emojis:** 🟩 (solved), 🟨 (attempted), 🟦 (hint used)
- **Copy:** JavaScript clipboard API
- **Platforms:** Native share (iOS/Android), manual paste to social

---

## Animation Timings & Easing

| Action | Duration | Easing | Feedback |
|--------|----------|--------|----------|
| Dot tap | 200ms | ease-out | Pulse/glow |
| Pipe draw | 250ms | ease-out | Smooth line animation |
| Invalid pipe | 100ms | ease-in-out | Red flash + shake |
| Pipe complete | 150ms | ease-out | Color shift + glow |
| Win confetti | 200ms | ease-out | Scale-up, fade out |
| Button hover | 100ms | ease-out | Slight scale + shadow |
| Screen transition | 300ms | ease-in-out | Fade cross-dissolve |

**Haptic Feedback (Mobile):**
- Dot selection: light impact
- Invalid flow: medium impact (warning)
- Puzzle complete: success pattern (3 pulses)

---

## Design Precedents

| Game | Reference | Why |
|------|-----------|-----|
| **Flow Free** | Minimalist board, vibrant colors, clear feedback | Core aesthetic |
| **Two Dots** | Handcrafted polish, themed richness, smooth animations | Balance artistry + simplicity |
| **Wordle** | Emoji grid share mechanic, daily habit loop, restraint | Viral engagement model |
| **Woodoku** | Daily hero prominence, reward badges, thematic coherence | Home screen hierarchy |

---

## Critical Accessibility Features

1. ✅ **Colorblind Safe:** Okabe-Ito palette verified for deuteranopia + protanopia
2. ✅ **Secondary Cues:** Single-letter labels on all endpoints
3. ✅ **High Contrast:** Text/background ≥7:1 WCAG AA
4. ✅ **Large Targets:** Dots ≥32px (44px recommended for touch)
5. ✅ **No Color Alone:** Always pair color with label/shape/icon
6. ✅ **Motion Safe:** Respect `prefers-reduced-motion` for animations
7. ✅ **Semantic HTML:** Proper ARIA labels for screen readers

---

## Frontend Integration Notes

### CSS Variables (Design Tokens)
```css
/* Colors */
--color-flow-a: #E69F00;
--color-flow-b: #56B4E9;
/* ... (all 8 flows) */
--color-text-primary: #1a1a1a;
--color-grid-line: #e5e5e5;
--color-bg: #FFFFFF;

/* Typography */
--font-family: "Inter", "Outfit", sans-serif;
--font-size-display: 32px;
--font-size-heading: 24px;

/* Spacing */
--spacing-unit: 8px;
--spacing-small: var(--spacing-unit);
--spacing-md: calc(var(--spacing-unit) * 2);

/* Animation */
--duration-fast: 100ms;
--duration-base: 200ms;
--duration-slow: 300ms;
--easing-out: cubic-bezier(0.25, 0.46, 0.45, 0.94);
```

### Board Dimensions
- Grid cells: 48px (mobile), 64px (tablet)
- Dots: 32px diameter
- Pipes: 8-12px width
- Gutter: 8px

### Responsive Breakpoints
- **Mobile:** < 768px (vertical layout, single column)
- **Tablet:** 768px - 1024px (2-column, larger cells)
- **Desktop:** > 1024px (3-column, max board size)

---

## QA Checklist

- [ ] All text meets 7:1 contrast (WCAG AAA)
- [ ] Dots ≥44px touch target
- [ ] Colorblind simulator: test with Deuteranopia filter
- [ ] Dark mode: all colors verified
- [ ] Animations: smooth 60fps, no jank
- [ ] Accessibility: keyboard navigation, screen reader labels
- [ ] Mobile: no horizontal scroll, touch-friendly spacing
- [ ] Share: copy/clipboard works across iOS/Android/web

---

**Design System Status:** Ready for Figma component library & frontend CSS variables  
**Last Updated:** 2026-06-06
