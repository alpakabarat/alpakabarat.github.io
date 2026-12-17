# Alpaca friend — Cozy Tamagotchi Pasture PWA

**Alpaca friend** is a gentle, installable 2D Tamagotchi-style Progressive Web App built with zero-build vanilla ES Modules, HTML5 Canvas, and CSS3, where you care for a fluffy cartoon alpaca living in a scrolling day-and-night pasture.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> Your Phase 1 preferences are locked in and drive every visual and interactive decision in this plan.

- **App & Companion Identity**: **Alpaca friend** (short home-screen label: `Alpaca`).
- **Art Direction**: **Cozy storybook pastel with soft outlines** — hand-crafted cartoon shapes, warm sepia-brown linework (`#4A3B32`), soft meadow greens, cream wool tones, and gentle atmospheric lighting.
- **Sleep & HUD Controls**: **Strict device clock (`22:00 – 08:00`)** enforcing peaceful sleep mode during night hours, paired with a compact **in-app PWA Install button** (with iOS Safari instructions) and audio mute toggle in the top HUD.
- **Zero-Build Runtime Compatibility**: All application code runs natively via browser ES Modules without any bundler or framework; the workspace server only serves static files on port 3000 so the app works identically on any static host and inside the preview environment.

---

### 1. Overview & Core Concept

- **What It Does**: Provides a soothing, low-stress virtual pet companion that lives in real time on your phone or desktop. You feed, water, play ball, shear overgrown wool, pet your alpaca, and go on little pasture walks to spot a lounging cat.
- **Target Audience & Context**: Designed for quick, joyful 30-second check-ins on mobile portrait screens (`375px–430px`) as an installed home-screen PWA, while scaling crisply across wider tablet and desktop viewports.
- **Key Value**: Works 100% offline out of the box with zero external dependencies, while exposing clean configuration hooks so custom PNG sprite sheets and real alpaca humming `.mp3` recordings can be dropped in without modifying game logic.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Launch & Catch-Up**: On open (or when returning from background), elapsed real-world time updates **Hunger**, **Thirst**, **Happiness**, and **Fleece** growth. Between `08:00–21:59` the sunlit pasture welcomes you; between `22:00–07:59` the moonlit twilight meadow opens with the alpaca curled up asleep and care controls gently locked behind a `"Sleeping (22:00 – 08:00)"` status indicator.
  2. **Direct Pasture Touch**: Tapping or rubbing the alpaca turns its head toward you (`look_at_player`), perks its ears, triggers `pet_happy` with closed happy eyes and floating hearts, boosts happiness, and plays an alpaca hum. Tapping anywhere on the grass sends the alpaca trotting over (with occasional joyful hops).
  3. **5-Action Care Loop**:
     - **Feed**: Drops clover/hay; the alpaca walks over, lowers its head to munch, and restores Hunger (`+30`).
     - **Water**: Places a wooden water bowl; the alpaca walks over, lowers its head to drink, and restores Thirst (`+35`).
     - **Play**: Tosses a bouncy ball into the meadow; the alpaca chases, nudges, and leaps after it (`play_ball` + `jump`), restoring Happiness (`+25`).
     - **Find a Cat**: Triggers a choreographed parallax stroll across the pasture until a lazy cat lying in the grass (`cat_lying`) appears. The alpaca approaches, extends its head curiously with perked ears while hearts float up for ~4–5 seconds, and then the cat rises and saunters off-screen (`cat_walk`), restoring Happiness (`+35`).
     - **Shear**: Unlocked once Fleece reaches `50%` and highlighted with a warm visual cue at `>= 80%`. One tap releases a puff of floating wool clouds, resets Fleece to `0%` (switching sprites cleanly to the `sheared` tier), and adds a happiness boost.
  4. **Comic Thought Bubbles**: While awake, a crisp white comic cloud with trailing thought circles follows the alpaca's head—frequently musing `"Where am I?"` alongside cozy idle thoughts (`"*sniff sniff*"`, `"Nice breeze..."`, `"Cloud looks like grass"`) or gentle need reminders when any stat drops below `35%` or fleece reaches `>= 80%`.

- **Visual Identity & Theme (Cozy Storybook Pastel)**:
  - **60-30-10 Color Discipline**:
    - *60% Living Meadow Stage*: Soft sunlit sky (`#D9F0FF` → `#FFF7E6` day; `#1A2442` → `#2F3A64` starlit night) and layered pastel grass hills (`#A9DF9C`, `#88C97E`, `#6EB466`).
    - *30% Structural UI Surfaces*: Warm linen-cream translucent HUD and bottom bar (`rgba(255, 250, 240, 0.88)`) with soft sepia-brown outlines (`#5C493E`) and gentle elevation.
    - *10% Interactive Accents*: Semantic meter fills paired with clear icons/text—warm apricot for Hunger (`#F29F67`), sky aqua for Thirst (`#5BB5D5`), berry rose for Happiness (`#E87A90`), and honey gold (`#E6B44C`) when Fleece is ready to shear.
  - **Typography & Hierarchy**: Friendly rounded humanist system/storybook pairing (`'Fredoka'`, `'Nunito'`, `ui-rounded`, `system-ui`) with `tabular-nums` for percentages and zero mechanical prefixes, zero pill-badge clutter, and clean single-line button labels.
  - **Mobile Portrait Ergonomics & Spatial Presence**:
    - Full-bleed responsive `<canvas>` occupying the central stage with crisp `devicePixelRatio` scaling.
    - Compact top HUD bar and ergonomic bottom 5-button thumb dock (`>= 44×44px` touch hitboxes, safe-area inset padding, compact height within mobile sticky budgets) that gracefully centers with comfortable breathing room on desktop screens.
  - **Procedural Sprite-Sheet & Environment Art**:
    - All 9 required alpaca animations (`idle_profile`, `look_at_player`, `walk`, `jump`, `lower_head`, `play_ball`, `pet_happy`, `sleep`, plus layered `ear_states`: alert, neutral, pinned-back) are generated across **3 distinct Fleece Tiers** (`sheared` 0–32%, `medium` 33–79%, `fluffy` 80–100%) onto offscreen canvas sprite sheets at startup whenever external PNG paths are `null` or fail to load.
    - Companion `cat_lying` and `cat_walk` sprite sheets plus multi-layer parallax sky, clouds/stars, sun/moon, distant hills, wildflowers, and wooden pasture fence complete the storybook scene.

- **Interactive Feedback & Motion**:
  - Tactile squash-and-stretch button press (`<= 150ms`), floating hearts, wool puffs, dust tufts on hops, and smooth `requestAnimationFrame` delta-time interpolation.
  - Gentle non-punitive low-stat feedback: stats below `25` (or `0`) shift the alpaca to sluggish walking speed, a droopy posture, and pinned-back ears—never death, illness, or departure.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Zero-Build Vanilla ES Modules vs. Vite Bundled TypeScript**
  - *Chosen Approach*: Pure browser-native ES Modules (`<script type="module">`) with explicit `.js` imports, paired with a tiny static server entrypoint for local/preview serving.
  - *Why*: Meets the explicit zero-build requirement so the app runs directly over any static HTTP(S) server without compilation steps.
  - *Trade-Off*: Requires careful manual clean modular JS discipline instead of TypeScript build-time checks, while remaining immediately inspectable and portable.

- **Decision 2: Offscreen Canvas Procedural Sprite Sheets + Config Override**
  - *Chosen Approach*: At boot, load any configured PNG sprite sheets from `ASSETS_CONFIG`; if `null` or unavailable, synthesize matching multi-frame sprite sheets onto offscreen `<canvas>` buffers with identical frame metadata (`frameWidth`, `frameHeight`, `frameCount`, `fps`, `loop`).
  - *Why*: Guarantees an expressive, full-featured game immediately out of the box while making custom hand-drawn PNG swaps a one-line config edit.

- **Decision 3: Synthesized Web Audio + Optional `.mp3` Humming Hooks**
  - *Chosen Approach*: Generate soft chimes, munching crunches, water slurps, ball boings, and scissor snips via Web Audio API oscillators/noise filters, while attempting `HTMLAudioElement` playback for configured alpaca hum `.mp3` files with silent/chime fallback.
  - *Why*: Zero external audio asset failures while supporting authentic user-supplied alpaca recordings.

- **Decision 4: Offline-First PWA with In-App Install Prompt & Custom PNG Icons**
  - *Chosen Approach*: Provide a complete Web App Manifest (`id`, `short_name` ≤ 12 chars, `standalone`, `portrait`), PNG app icons (`192x192`, `512x512`, `maskable` with 15% safe-zone padding, and `180x180` Apple touch icon), a cache-first/network-updated Service Worker (`sw.js`), an offline indicator, and an in-app Install button (`beforeinstallprompt` + iOS Share Sheet modal).
  - *Why*: Ensures true mobile home-screen installability on both Android/Chromium and iOS Safari.

---

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **System Architecture & Module Flow**:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Application Shell & PWA                         │
│  Web Manifest + Service Worker (Offline Cache) + Safe-Area Portrait UI  │
└───────────────┬─────────────────────────────────────────┬───────────────┘
                │                                         │
                ▼                                         ▼
┌───────────────────────────────┐         ┌───────────────────────────────┐
│     HUD & Action Controls     │         │    High-DPI HTML5 Canvas      │
│  - 4 Stat Bars + Shear Glow   │◄───────►│  - Parallax Day/Night Meadow  │
│  - Mute & Install PWA Button  │         │  - Alpaca + Ear/Fleece Layers │
│  - 5 Thumb-Zone Care Buttons  │         │  - Thought Bubbles & Props    │
└───────────────┬───────────────┘         └───────────────┬───────────────┘
                │                 Events                  ▲
                └────────────────────┬────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       Core Simulation & Game Loop                       │
│  State Machine (idle, walk, jump, eat, drink, play, pet, cat, sleep)    │
│  Real-Time Decay Engine  ·  Thought Scheduler  ·  22:00–08:00 Lock      │
└───────┬────────────────────────────┬────────────────────────────┬───────┘
        │                            │                            │
        ▼                            ▼                            ▼
┌──────────────────┐      ┌────────────────────┐      ┌───────────────────┐
│  Local Storage   │      │ Sprite Engine      │      │ Audio Synthesizer │
│  Stat Snapshot & │      │ Config PNG Loader  │      │ Web Audio SFX +   │
│  Timestamp Sync  │      │ + Procedural Gen   │      │ Hum MP3 Fallback  │
└──────────────────┘      └────────────────────┘      └───────────────────┘
```

- **Data Model & Real-Time Decay**:
  - Persisted snapshot in `localStorage`: `{ hunger, thirst, happiness, fleece, lastUpdatedTimestamp, muted }`.
  - Real-time elapsed delta (`elapsedHours = (Date.now() - lastUpdatedTimestamp) / 3600000`) applied on startup, visibility resume, and periodic ticks:
    - `hunger`: `-100 / 14` per hour (~14h full decay), clamped `0–100`.
    - `thirst`: `-100 / 10` per hour (~10h full decay), clamped `0–100`.
    - `happiness`: `-100 / 16` per hour (~16h full decay), clamped `0–100`.
    - `fleece`: `+100 / 48` per hour (~48h full growth), clamped `0–100`.
  - Saves immediately on every care action, stat milestone, `visibilitychange`, and `beforeunload`.

- **Interactive Component & State Mapping**:
  - **Canvas Pointer Handler**: Maps pointer coordinates to world space; hit-tests the alpaca bounding box (`look_at_player` → `pet_happy` + hearts + hum + `+6` happiness) or ground pasture (`walk` toward target X with occasional `jump`). Ignored cleanly during `22:00–08:00` sleep or active `find_cat` cinematic.
  - **Bottom Care Bar Handlers**: Each button validates awake & non-busy state, spawns its interactive world prop (hay bundle, water bowl, bouncy ball, or cat encounter scroll), transitions the alpaca state machine through walk → action → settle, updates stats, plays SFX, and persists immediately.
  - **PWA Install & Offline Listeners**: Captures `beforeinstallprompt` for Chromium install trigger, detects iOS Safari for guided Add-to-Home-Screen modal, suppresses install trigger when already running in `display-mode: standalone`, and surfaces a subtle offline indicator when `navigator.onLine` becomes `false`.
