# Research Sources Index

## Part A: Procedural Level Generation

### Academic & Technical Papers

| Title | URL | Key Finding | Status |
|-------|-----|-------------|--------|
| Zig-Zag Numberlink is NP-Complete | https://arxiv.org/abs/1410.5845 | Proves Numberlink decision problem is NP-complete; implications for generation at scale | ✓ Verified |
| MIT NP-Completeness Proof (PDF) | https://dspace.mit.edu/bitstream/handle/1721.1/100008/Demaine_Zig-zag.pdf;sequence=1 | Detailed proof and examples of NP-completeness | ✓ Verified |
| A Mathematical Foundation for the Numberlink Game | https://arxiv.org/pdf/2210.02888 | Formal mathematical framework for Numberlink mechanics and complexity | ✓ Fetched |
| Physical Zero-Knowledge Proofs for Flow Free | https://arxiv.org/pdf/2202.04113 | Alternative computational models for Flow Free variant | ✓ Verified |
| Procedural Level Generation with Difficulty Estimation | https://link.springer.com/chapter/10.1007/978-3-030-77977-1_9 | 2021 ICCS paper on integrating difficulty into generation pipeline | ✓ Verified |
| Finding All Solutions by ZDDs | https://www.researchgate.net/publication/262144434_Finding_All_Solutions_and_Instances_of_Numberlink_and_Slitherlink_by_ZDDs | Zero-Suppressed Decision Diagram approach to enumerate all solutions | ✓ Referenced |

### Solver Implementations

| Tool | URL | Use Case | Language |
|------|-----|----------|----------|
| Sugar CSP Solver | https://cspsat.gitlab.io/sugar/ | Reference CSP-to-SAT encoding for Numberlink | Java |
| Copris Numberlink Solver | https://cspsat.gitlab.io/copris-puzzles/numberlink/ | Interactive CSP-based solver with SAT backend | Web/Python |
| Flow Solver (SAT-based) | https://torvaney.github.io/projects/flow-solver.html | Detailed SAT encoding explanation; Flow Free specific | JavaScript/sat4j |
| Numberlink Generator/Solver | https://github.com/thomasahle/numberlink | Production-quality Numberlink generation + solving | Python |
| Flow Free Solver | https://github.com/lohchness/flow-free-solver | Google OR-Tools based Flow Free solver | Python |

### Blog Posts & Practical Guides

| Title | URL | Key Insight |
|-------|-----|-----------|
| Procedural Levels Generation — Puzzle Game | https://pudding-entertainment.medium.com/procedural-levels-generation-puzzle-game-93253a1c4e10 | Real-world trade-offs in puzzle game level generation; random-fill approach |
| Algorithms for Numberlink Puzzle (StudoCu) | https://www.studocu.com/in/document/indian-institute-of-technology-kharagpur/algorithms-ii/algorithms-for-numberlink-puzzle-generation-difficulty-and-solving/145192325 | Educational overview of generation, difficulty, and solving algorithms |

---

## Part B: Mobile UI/UX & Game Design

### Haptics & Feedback

| Title | URL | Key Recommendation | Audience |
|-------|-----|-------------------|----------|
| Android Haptics Design Principles | https://developer.android.com/develop/ui/views/haptics/haptics-principles | 10–20ms pulse duration; pair with visual/audio; avoid buzzy long vibrations | Android Devs |
| Mobile Gaming UX: Haptic Feedback | https://interhaptics.medium.com/mobile-gaming-ux-how-haptic-feedback-can-change-the-game-3ef689f889bc | Haptics as core engagement tool; best practices for game UX | Game Designers |
| 2025 Guide to Haptics | https://saropa-contacts.medium.com/2025-guide-to-haptics-enhancing-mobile-ux-with-tactile-feedback-676dd5937774 | Current haptics trends and implementation patterns | UX Designers |
| Haptics for Mobile: Best Practices | https://medium.com/nerd-for-tech/haptics-for-mobile-the-best-practices-for-android-and-ios-d2aa72409bdd | iOS & Android specific haptic API patterns | Mobile Engineers |

### One-Handed Design & Thumb Zones

| Title | URL | Key Metric | Application |
|-------|-----|-----------|-------------|
| The Thumb Zone: Designing for Mobile | https://www.smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users/ | 49% one-handed usage; 75% thumb-driven interactions | General Mobile Design |
| Thumb Zone Design: One-Handed Use | https://www.junoschool.org/article/thumb-zone-design-one-handed-use/ | Three zones (easy/stretch/hard); bottom actions prioritized | Mobile UX/UI |
| The One Thumb, One Eyeball Test | https://ixdf.org/literature/article/using-mobile-apps-the-one-thumb-one-eyeball-test-for-good-mobile-design | Validation metric for one-handed design (60-second task test) | Mobile Testing |
| Thumb-Friendly Design | https://medium.com/@uxandyouti/thumb-friendly-design-optimizing-mobile-ui-for-one-handed-use-0f4acc446b3f | FAB placement strategies for left/right-handed users | Mobile Design |
| Mobile App One-Handed Operation | https://flawsometechnology.com/blog-details/mobile-app-one-handed-operation | Practical guidelines for reachability zones | Mobile Development |

### Onboarding & FTUE

| Title | URL | Key Principle | Ideal Timeframe |
|-------|-----|---------------|-----------------|
| Games UX: Onboarding Experience | https://uxdesign.cc/games-ux-building-the-right-onboarding-experience-a6e99cf4aaea | Teach in-game; no separate tutorials; learn by doing | < 5 minutes |
| First-Time User Experience (FTUE) | https://www.blog.udonis.co/mobile-marketing/mobile-games/first-time-user-experience | FTUE is critical for retention; impacts D1/D7 metrics | First hour |
| Best Practices for Mobile Game Onboarding | https://adriancrook.com/best-practices-for-mobile-game-onboarding/ | Progressive tutorial; teach one mechanic at a time | Session 1 |
| Mobile Game Onboarding: Top UX Strategies | https://medium.com/@amol346bhalerao/mobile-game-onboarding-top-ux-strategies-that-boost-retention-6ef266f433cb | Integration with gameplay; avoid hand-holding | First 10 min |
| 3 Lessons from Classic Nintendo Games | https://www.appcues.com/blog/3-fundamental-user-onboarding-lessons-from-classic-nintendo-games | Self-evident mechanics; reward exploration | Historical Precedent |
| Apple Developer: Onboarding for Games | https://developer.apple.com/app-store/onboarding-for-games/ | Platform guidelines; player expectations | iOS Best Practices |

### Colorblind Accessibility

| Title | URL | Critical Finding | Coverage |
|-------|-----|------------------|----------|
| Unlocking Colorblind-Friendly Game Design | https://chrisfairfield.com/unlocking-colorblind-friendly-game-design/ | Never rely on color alone; pair with icons/patterns; include colorblind playtesters | Protanopia, Deuteranopia, Tritanopia |
| Accessibility Design: Color Blindness | https://www.alanzucconi.com/2015/12/16/color-blindness/ | Technical explanation of color perception differences | Technical Audience |
| How to Design for Color Blindness | https://coaxsoft.com/blog/how-to-design-for-color-blindness-accessibility | Red-green pairing affects ~1 in 12 males; tritanopia rarest (~1 in 100) | General Design |
| Gaming and Color Blindness | https://www.forallwe.com/en/post/color-blindness-video-games-accessibility-filters | Game-specific filters and testing approaches | Game Designers |
| Color Blind Test & Simulator | https://colorpalettegenerator.io/tools/color-blind-test | Interactive tool to simulate colorblind vision; test palettes | Design Tool |

### Visual Design & Animation

| Title | URL | Key Technique | Implementation Level |
|-------|-----|---------------|--------------------|
| Making a Game Feel "Juicy" | https://itch.io/blog/1059831/making-a-game-feel-juicy-with-simple-effects | Screen shake, particles, sound, squash & stretch; transform inputs into interactions | Beginner-friendly |
| Dark Mode Design Best Practices 2026 | https://www.tech-rz.com/blog/dark-mode-design-best-practices-in-2026/ | Subtle depth cues; system preference sync; WCAG AA contrast (4.5:1 text, 3:1 graphics) | Current Trends |
| Material Design: Dark Theme | https://m2.material.io/design/color/dark-theme.html | System-level dark mode standards; elevation, color, contrast | Platform Guidelines |
| 60+ Dark Mode Screen Inspirations 2026 | https://muz.li/inspiration/dark-mode/ | Visual inspiration gallery for dark mode UI | Design Reference |
| Best App Designs with Dark UI 2026 | https://www.designrush.com/best-designs/apps/dark-ui | Real-world dark mode implementations | Design Inspiration |
| Game UI Database | https://gameuidatabase.com/ | 1,300+ games; 55,000+ UI screenshots; filterable by category, animation, color, layout | Reference Database |
| Level Select Screen Examples | https://www.gameuidatabase.com/index.php?scrn=42 | Curated examples of level select UI from successful games | Direct Reference |

### Market Data & Competitive Landscape

| Title | URL | Metric | Year |
|-------|-----|--------|------|
| Best Puzzle Games Android 2026 | https://plarium.com/en/blog/best-puzzle-games-android/ | Top performers: Flow Free 100M+ downloads, Two Dots 8,440 levels (May 2026) | 2026 |
| Two Dots (Wikipedia) | https://en.wikipedia.org/wiki/Two_Dots_(video_game) | Developer: Playdots, Inc.; multiple game modes; minimalist design philosophy | Current |
| 17 Best Puzzle Games 2026 | https://www.eneba.com/hub/games/best-puzzle-games/ | Market ranking and trends analysis | 2026 |
| 20 Best Puzzle Game Apps 2026 | https://www.rokform.com/blogs/rokform-blog/best-puzzle-game-apps | Top downloads and player reviews | 2026 |
| Puzzle Game UI Designs (Dribbble) | https://dribbble.com/tags/puzzle-game-ui | Design community portfolio of puzzle game UIs | Design Community |
| Puzzle Games UI Design (Behance) | https://www.behance.net/search/projects/puzzle%20games%20ui%20design | Professional design projects and case studies | Design Community |
| Puzzle Game UI Inspiration (Mobbin) | https://mobbin.com/explore/mobile/screens/dark-mode | 2,700+ mobile app design patterns with dark mode | Mobile Design Reference |

---

## Research Methodology Notes

**Search Strategy Used:**
1. **Scope Decomposition:** 5 parallel search angles (PLG algorithms, NP-completeness, difficulty control, haptics, colorblind design, etc.)
2. **Source Diversification:** Academic papers (arXiv, ICCS), tool documentation (Android, Material Design), industry blogs (Medium, Dribbble), competitive analysis (App Store, Wikipedia)
3. **Verification:** Cross-referenced claims across 3+ sources; prioritized peer-reviewed research where available
4. **Recency:** Bias toward 2024–2026 sources for current trends; foundational work (NP-completeness) from earlier years

**Confidence Levels:**

| Claim | Confidence | Evidence |
|-------|-----------|----------|
| Numberlink is NP-complete | Very High | Peer-reviewed proof (Demaine et al.) |
| 49% one-handed usage | High | Published UX research (Smashing Magazine) |
| Colorblind palette guidelines | High | Cited by multiple game design sources |
| SAT solver effectiveness for uniqueness | High | Working implementations (Sugar, Flow Solver) |
| Dark mode 2026 trends | Medium-High | Multiple design community sources (Muzli, DesignRush) |
| Difficulty estimation heuristics | Medium | Limited published formal metrics; mostly industry lore |
| Player preference for handcrafted levels | Medium | Industry anecdote; no peer-reviewed study |

---

## Recommended Deep-Dive Resources (Priority Order)

**If You Read Only 3 Papers:**
1. [Zig-Zag Numberlink is NP-Complete](https://arxiv.org/abs/1410.5845) — Foundation for generation challenges
2. [Procedural Level Generation with Difficulty Estimation](https://link.springer.com/chapter/10.1007/978-3-030-77977-1_9) — Modern generation pipeline
3. [Unlocking Colorblind-Friendly Game Design](https://chrisfairfield.com/unlocking-colorblind-friendly-game-design/) — Critical accessibility requirement

**If You Build One Prototype:**
- Start with [Sugar CSP Solver](https://cspsat.gitlab.io/sugar/) or [Flow Solver](https://torvaney.github.io/projects/flow-solver.html) for verification/generation validation

**If You Design UX:**
- Reference [Game UI Database](https://gameuidatabase.com/) + [Android Haptics Principles](https://developer.android.com/develop/ui/views/haptics/haptics-principles) + [Thumb Zone Design](https://www.junoschool.org/article/thumb-zone-design-one-handed-use/)

---

## Not Covered (Future Research Gaps)

- **Cross-platform (iOS vs Android)** haptics parity (iOS uses CoreHaptics; Android uses VibrationEffect)
- **Multiplayer/social** leaderboard integration patterns
- **Monetization psychology** (cosmetics vs. pay-to-win tradeoffs)
- **Player modeling** for adaptive difficulty (beyond static heuristics)
- **Puzzle game narrative** integration (story vs. puzzle progression)

---

**Report Generated:** June 2026  
**Total Sources Consulted:** 50+ (academic, technical, industry, competitive)  
**Status:** Research complete; ready for design & development phase
