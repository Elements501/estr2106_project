---
name: CourtSide HK
description: LCSD venues and programmes, drawn on a multi-sport hall floor.
colors:
  # Dark theme, "Arena" (indoor PU hall floor). This is the primary rendition.
  arena-floor: "#22403a"
  arena-runoff: "#1a322d"
  arena-panel: "#284740"
  arena-panel-raised: "#2f5149"
  arena-line: "#f1f4f2"
  arena-line-soft: "#f1f4f259"
  arena-text: "#f1f4f2"
  arena-text-2: "#bccbc6"
  arena-muted: "#a3b8b1"
  arena-teal: "#2cc4b2"
  arena-teal-ink: "#062d29"
  arena-teal-wash: "#2cc4b21f"
  arena-jersey: "#e8b923"
  arena-danger: "#ff8466"
  # Light theme, "Day session" (day-lit hard court).
  day-floor: "#e7eeea"
  day-runoff: "#d8e2dc"
  day-panel: "#f6f8f7"
  day-panel-raised: "#ffffff"
  day-line: "#13201c"
  day-line-soft: "#13201c33"
  day-text: "#13201c"
  day-text-2: "#3b4c46"
  day-muted: "#55665f"
  day-teal: "#0f766e"
  day-teal-ink: "#ffffff"
  day-teal-wash: "#0f766e1a"
  day-jersey: "#8a6100"
  day-danger: "#b3341c"
  # Floor paint. Lives only in the floor texture and WebGL scenes, never on UI controls.
  paint-basketball: "#d0452f"
  paint-volleyball: "#e8b923"
  paint-badminton: "#f1f4f2"
  # Activity family codes (chips, map legend, pictograms). The same hues in both themes.
  code-racket: "#5aa0e6"
  code-team: "#e0773b"
  code-dance: "#c07ad6"
  code-fitness: "#8cc56f"
  code-mindbody: "#d9c58a"
  code-community: "#9fb0aa"
typography:
  display:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "clamp(2.6rem, 1.6rem + 2.6vw, 4rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "0.005em"
  title:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "0.01em"
  meta:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.06em"
  label:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.06em"
  body:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.45
    letterSpacing: "0em"
  numeral:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "1.625rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0em"
rounded:
  none: "0px"
  ball: "50%"
spacing:
  hair: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  court: "56px"
components:
  button-primary:
    backgroundColor: "{colors.arena-teal}"
    textColor: "{colors.arena-teal-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
    height: "40px"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.arena-text}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
    height: "40px"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.arena-danger}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
    height: "40px"
  input:
    backgroundColor: "{colors.arena-runoff}"
    textColor: "{colors.arena-text}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "9px 12px"
    height: "40px"
  nav-tab:
    backgroundColor: "transparent"
    textColor: "{colors.arena-text-2}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 4px"
    height: "72px"
  nav-tab-active:
    textColor: "{colors.arena-text}"
  chip-code:
    backgroundColor: "{colors.arena-panel-raised}"
    textColor: "{colors.arena-text}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "3px 8px"
    height: "24px"
  map-pin:
    backgroundColor: "{colors.arena-line}"
    textColor: "{colors.arena-floor}"
    typography: "{typography.label}"
    rounded: "{rounded.ball}"
    size: "30px"
  map-pin-selected:
    backgroundColor: "{colors.arena-teal}"
    textColor: "{colors.arena-teal-ink}"
---

# Design System: CourtSide HK

> Source of truth for every visual decision in `client/src` and `public/styles.css`.
> Product truth lives in [PRODUCT.md](PRODUCT.md). The direction contract lives in
> `.impeccable/surfaces/client-src.md`. If code and this file disagree, fix one of them in the same change.

## Overview

**The interface is drawn on a multi-sport hall floor.** The picture behind it is a Hong Kong sports-centre arena where badminton, basketball and volleyball courts are painted over each other on one PU floor. The app takes four things from that floor and nothing else:

1. **Palette.** Floor green ground, white boundary lines, the teal accent.
2. **Type.** Condensed uppercase lettering in the spirit of floor stencils and jersey numbers.
3. **Density.** A scoresheet-tight table rhythm with tabular numerals.
4. **One signature move.** *The selection line.* Whatever you selected is outlined by a teal court line. On the venues page that line continues across the centre line to the venue's pin on the map.

Navigation, tables, forms, tabs and the map stay the standard web controls a grader already knows. The world never hides a feature, and every graded feature is one click from the top bar.

**What this refuses.** White rounded cards with soft shadows, icon-in-a-tinted-square tiles, Inter on grey, gradient blobs, glass, and emoji. These are the AI-default dashboard look the old site wore.

**Two renditions, both first-class.** The site keeps its light / dark / auto setting (a graded feature).
- **Arena** (dark): the indoor PU floor under hall lights. This is the hero rendition, the one shown in the demo.
- **Day session** (light): the same floor lit by daylight. The ground goes pale grey-green and the lines turn to ink.

**Craft bar (not style source).** Our ConsensusLab project: a strict line hierarchy, square geometry, honest data-driven visuals, and WebGL only for big moments.

## Colors

Color strategy: **Committed.** Floor green owns the whole shell in Arena (60%+ of the surface). Teal is the single accent, and the floor paint stays inside the floor.

### Primary: Teal (binding brand color)
- **Arena Teal** `#2cc4b2` / **Day Teal** `#0f766e`: the only interactive accent.
- Allowed jobs, and only these: the active nav tab underline, the primary button, the selection line, the selected map pin, focus rings, and toggle "on" states (favourite, booked).
- `teal-wash` (12% / 10%) fills a selected table row behind the selection line.

### Neutral: Floor and lines
| Role | Arena | Day | Use |
|---|---|---|---|
| floor | `#22403a` | `#e7eeea` | Page ground. Carries the floor texture. |
| runoff | `#1a322d` | `#d8e2dc` | Out-of-bounds zone: inputs, table header band, footer, inset tracks. |
| panel | `#284740` | `#f6f8f7` | Solid regions (table body, forms, modals). |
| panel-raised | `#2f5149` | `#ffffff` | Hovered row, chips, popovers. |
| line | `#f1f4f2` | `#13201c` | **Boundary lines**: frames, dividers, button borders. |
| line-soft | line 35% / 20% | | Row separators and inner dividers. |
| text / text-2 / muted | `#f1f4f2` / `#bccbc6` / `#a3b8b1` | `#13201c` / `#3b4c46` / `#55665f` | Body, secondary, meta. All ≥ 4.5:1 on floor and panel. |
| jersey | `#e8b923` | `#8a6100` | Row numbers and big stat numerals only. |
| danger | `#ff8466` | `#b3341c` | Delete, cancel booking, errors, "Full". |

### Floor paint (decor only)
Basketball red `#d0452f`, volleyball yellow `#e8b923` and badminton white `#f1f4f2` are drawn **only** in the floor texture, the header shader band and the WebGL scenes. They are never on a button, chip or text. That keeps red from reading as danger and yellow from reading as a warning.

### Activity family codes
Each LCSD activity type maps to one family. A family owns a hue and a pictogram, and both appear together on chips, map legend rows and event rows. Color is never the only signal: the pictogram and the label always come with it.

| Family | Hue | Pictogram | Activity types in the data |
|---|---|---|---|
| Racket | `#5aa0e6` | shuttlecock | Badminton, Table-tennis, Squash, Tennis, Mini-tennis |
| Team & ball | `#e0773b` | ball with seams | Basketball, Volleyball, Gateball, Lawn Bowls, Golf |
| Dance | `#c07ad6` | figure mid-step | Aerobic, Social, Jazz, Children, Western Folk, Chinese Dance |
| Fitness | `#8cc56f` | dumbbell | Fitness (Multi-gym), Fitness Exercise, equipment briefings |
| Mind & body | `#d9c58a` | open palm | Tai Chi, Tai Chi Sword, Baduanjin, Yoga, Body-Mind Stretch |
| Community | `#9fb0aa` | two figures | Healthy Elderly Scheme, Meeting Point, Horticultural, other |

The mapping lives in one module (`client/src/utils/activity.ts`), so map pins, chips and filters can never drift apart.

### Named Rules
- **One accent, rationed.** If teal appears somewhere not on the allowed-jobs list, remove it.
- **Paint stays on the floor.** Red and yellow court paint never touch a control.
- **No gradients on UI.** The only soft light is the gym-light hotspot in the header shader and the login scene.

## Typography

Self-hosted from `@fontsource` (copied into `public/fonts/`) so the demo works without Google Fonts.

- **Barlow Condensed 600/700/800**: display, titles, labels, buttons, tabs, numerals. Its narrow highway-sign proportions read like floor stencils and jersey lettering.
- **Barlow 400/500/600/700**: body copy, table cells, form text.
- `font-variant-numeric: tabular-nums` is set on `body`. Distances, fees, counts and times always line up.

### Hierarchy
| Token | Size | Weight | Case | Use |
|---|---|---|---|---|
| display | clamp(2.6–4rem) | 800 | UPPER | Page title inside the court plate (VENUES, EVENTS). One per page. |
| title | 1.5rem | 700 | UPPER | Section and modal titles, venue name on the detail page. |
| numeral | 1.625rem | 800 | n/a | Jersey row numbers (01–10), stat values. Jersey color. |
| label | 0.875rem | 700 | UPPER, +0.06em | Buttons, tabs, table headers, chips. |
| meta | 1.125rem | 700 | UPPER, +0.06em | The line **below** a display title, stating live counts: `10 VENUES · 747 PROGRAMMES · 10 DISTRICTS`. Nothing sits above a heading. |
| body | 0.9375rem | 500 | Sentence | Everything else. Minimum is 12px for meta. |

### Type ramp
Every `font-size` in `public/styles.css` is one of these custom properties (declared on `:root`). Add a step here before adding a size in CSS.

| Token | Size | Typical use |
|---|---|---|
| `--fs-meta` | 0.75rem (12px) | Smallest meta, attribution. The floor for text. |
| `--fs-xs` | 0.8125rem | Table headers, chip labels, field labels, captions. |
| `--fs-sm` | 0.875rem | Buttons, tabs, secondary cells. |
| `--fs-body` | 0.9375rem (15px) | Body text (`body` is 15px). |
| `--fs-md` | 1rem | Venue names, fixture titles, fees on mobile. |
| `--fs-lg` | 1.125rem | Meta line, popup titles. |
| `--fs-xl` | 1.25rem | Panel titles, modal titles. |
| `--fs-title` | 1.5rem | Section titles, empty-state titles. |
| `--fs-numeral` | 1.625rem | Jersey numbers, brand wordmark, roster numbers. |
| `--fs-stat` | 2rem | Lucky-draw result title. |
| `--fs-hero` / `--fs-hero-lg` | 2.5rem / 3rem | Login title (mobile / desktop). |
| `--fs-display` | clamp(2.6rem → 4rem) | The one page `h1`. |

### Named Rules
- **Uppercase is for lettering, not reading.** Titles, labels and meta lines are uppercase. Anything longer than 6 words is sentence case.
- **Real numbers in the meta line.** The meta line states live counts from data (`10 VENUES · 747 PROGRAMMES`), never a slogan.
- **No kickers or eyebrows.** Nothing small and uppercase sits above a heading; context goes in the meta line below it.

## Layout

### The floor grid
- The page ground is the **floor**: `--floor` under a fixed full-viewport 2D canvas (`components/FloorBackground.tsx`) that paints the three overlapping court line systems from real court dimensions in metres (`client/src/fx/court.ts`: basketball 28×15, volleyball 18×9, four badminton courts 13.4×6.1). The basketball sidelines sit exactly on the content edges (`--maxw` minus `--gutter` each side), so the painted boundary is the layout boundary. Line alpha is 0.42 (Arena) / 0.36 (Day), and 40% of that on admin routes. It repaints on resize and theme change. It is decor and has no layout meaning.
- **Boundary.** The main work area sits inside a 2px `line` boundary inset 20px from the viewport edge (desktop). The top bar's bottom border is the baseline.
- **Centre line.** The Venues page splits 7fr / 5fr at a 2px centre line (the side pane's left border, sticky under the top bar). The venue detail page uses the same split without the line. There is no half centre circle: the floor canvas already carries every circle the hall has.
- **Max width** 1560px. Gutters 40px desktop, 20px tablet, 14px phone.
- **Spacing** steps `4 / 8 / 12 / 16 / 24 / 40 / 56`. There is more space above a heading than below it (40 above, 16 below).

### Page anatomy (every user page)
1. **Court plate** (`PageHeader` in `components/Common.tsx`). A 10px teal ball (the "you are here" mark), the display `h1`, then the meta line and at most two lines of sentence-case description. Plain type on the floor, no box. On user pages a WebGL light band sits behind it (see Motion). Actions sit on the right.
2. **Filter row.** Inputs and selects in the runoff color, one row on desktop, wrapping on mobile.
3. **Work area.** A table, list or form on a `panel` region framed by a 2px line.

### Routes
| Route | Composition |
|---|---|
| `/login` | Full-bleed three.js hall-floor scene. Desktop: the login form is a square panel standing on the floor in the left third; the camera looks past it to the ball. Mobile: the form docks to the bottom and the camera is reframed (portrait FOV) so the ball lands in the top 40%. User/Admin is a two-tab switch. Theme switch top-right. |
| `/locations` | Two halves: venue table (left, 7fr) and map (right, 5fr), with the centre line. Selection line from row to pin. |
| `/map` | Full-width map inside the boundary, a filter strip above, and a legend panel in the bottom-left corner. |
| `/locations/:id` | Court plate with the venue name. Left: details strip (district, address, distance, programme count) and the programme list. Right: map and comments. |
| `/events` | A fixtures list grouped by date (date column, time, title, venue, fee, places, like, book). An **I'm feeling lucky** button in the plate starts the PixiJS draw. |
| `/favourites`, `/bookings` | The same fixtures-list component, filtered. Empty states show an empty court diagram. |
| `/admin/*` | A second tab row under the top bar labelled ADMIN. CRUD tables in the same table component, and modals for forms. The floor texture drops to 15% for calm. |

### Responsive
- **≥1100px**: two halves side by side, with the selection line active.
- **700–1099px**: halves stack (table first, map below at 420px tall). The selection line stays inside the table, with no cross-pane connector.
- **≤960px**: the theme switch leaves the top bar and moves into the menu panel.
- **<700px**: the top bar collapses to the wordmark, log out and a menu button. The distance column moves into each row's sub-line (`DISTRICT · 13.4 km`). The menu opens as a full-height runoff panel listing the tabs (and admin links) as large rows; the active row gets teal-wash and an inset teal underline. Tables become stacked rows: name and jersey number on top, meta below. Touch targets are ≥44px.

## Elevation & Depth

The floor is flat. Depth comes from **lines and value** first.
- Level 0, **floor**: the painted ground.
- Level 1, **panel**: solid fill and a 2px boundary line. No shadow.
- Level 2, **raised**: things that genuinely float over content (Leaflet popups, the map legend, toasts, modals). `panel-raised` or `panel` fill, 2px line, and one soft, tight floor-tinted shadow, `--shadow`: `0 14px 34px -14px rgb(4 16 13 / .7), 0 2px 6px -2px rgb(4 16 13 / .4)` (Arena) / the same shape in ink at 38% / 20% (Day). Map pins carry a small contact shadow, like a ball on the floor.
- Modal backdrop: floor at 82% opacity; the lucky-draw stage at 97%. No backdrop blur.

### Named Rules
- **Shadow only on what floats.** Resting panels, tables and buttons never carry a shadow. No hard offset shadows, no glass.

## Shapes

- **Square everything.** `border-radius: 0` is set globally on panels, buttons, inputs, chips, modals, toasts and popups.
- **The ball is the only circle.** Circles are reserved for ball-derived things: map pins, avatars, the here-mark, the like ball, the loading ball, the theme of the empty state.
- **Line hierarchy** (from ConsensusLab, re-skinned):
  - Tier 1, boundary `2px solid var(--line)`: page boundary, panels, tables, modals, top bar baseline.
  - Tier 2, control `1.5px solid var(--line-soft-strong)` (line at 60%): buttons, inputs, selects, chips.
  - Tier 3, divider `1px solid var(--line-soft)`: table rows, list separators.
  - Signature, selection `3px solid var(--teal)`: the selection line only.

## Components

All components wrap native elements (`button`, `input`, `select`, `a`, `table`) and keep keyboard and screen reader behavior.

### Buttons
- **Primary**: teal fill, teal-ink text, label type, height 40, square. Hover: fill one step lighter (Arena) / darker (Day). Active: translate 1px 1px. Example: Book, Log in, Save.
- **Line**: transparent, a Tier 2 border and line text. Hover: border goes full `line`, fill `panel-raised`. Use for secondary actions.
- **Danger**: line style in danger color. Use for delete and cancel booking. Destructive actions confirm in a modal.
- **Small**: height 32, padding 6/12.
- **Disabled**: dashed border, muted text, no hover.

### Like (ball) button
- A circular 32px ball outline with a count. Liking fills it teal and the ball does one 220ms squash-and-bounce (`scale(1.15, .85)` then back). It replaces the heart icon.

### Book button
- Primary when bookable. When booked, it shows `BOOKED` with an SVG check in line style with a full teal border; on hover or focus it reads `CANCEL`. When the event is full, a disabled `FULL` in danger.
- Places left reads `12 / 20 LEFT` in tabular numerals. When the count is ≤20% of capacity, it carries a yellow jersey color and the word `FEW`.

### Chips (activity code)
- `panel-raised` fill, a Tier 2 border, the pictogram (14px) drawn in the family hue, and an uppercase label. The hue lives in the pictogram, never in a side bar.
- A filter chip toggles on with teal border and teal-wash fill.

### Tables (venue table, admin tables)
- Header band in `runoff`, label type, sortable headers show an SVG sort icon and `aria-sort`.
- Rows are 44px, with Tier 3 separators. The first column is the **jersey number** (01–10, numeral type, jersey color).
- An inline **extent bar** in the event-count column has length proportional to the real count. It is `line` colored, and teal on the selected row.
- Hover: `panel-raised`. **Selected**: teal-wash fill, with the selection line traced around the row.

### Fixtures list (events, favourites, bookings, venue programmes)
- Grouped by date. The sticky date header in the runoff band reads `SAT 16 JAN 2027`.
- Row: time (numeral), title (body 600), venue (muted), activity chip, fee (`FREE` or `HK$30`), places, then like and book on the right.
- Expand row → description, age range, target group, enrol method, and a link to the source programme page.

### Inputs / Fields
- Runoff fill, a Tier 2 border, square, height 40. Focus: border goes teal plus a 2px teal outline, offset 2px.
- Labels sit above in label type. Errors appear below in danger with the SVG alert icon.
- Select: native `select` with a custom chevron. Checkbox: square 18px, teal fill with a white tick.

### Navigation (top bar)
- Height 72, floor background, 2px `line` bottom border.
- Left: **wordmark**. The mark is a small court rectangle (2px lines, centre line) with a teal ball sitting just outside the right sideline ("courtside"). It is followed by `COURTSIDE HK` in Barlow Condensed 800.
- Tabs: Venues · Map · Events · Favourites · My bookings, in label type. The active tab gets a 4px teal underline flush with the bar's baseline and `aria-current="page"`.
- Right: theme switch (an `AUTO / DARK / LIGHT` segmented control in label type), username with a ball avatar (initial), an `ADMIN` tag when the user is admin, and a **Log out** line button.
- Admin row: a second 44px bar in runoff, an `ADMIN` label, then the Manage events / users / venues tabs. It uses the same underline rule.

### Selection Line (signature component)
- An absolutely positioned SVG overlay owned by the Venues page.
- When a row is selected (click, keyboard Enter, or map pin click), the overlay draws a 3px teal path tracing the row rectangle. It travels to the centre line, crosses it, and ends in a teal ring (r = 21px) around the map pin (`map.latLngToContainerPoint`).
- Animation: the stroke-dashoffset trace runs 420ms, `cubic-bezier(.2,.7,.1,1)`. On pan, zoom, resize or scroll, the path recomputes on `requestAnimationFrame` with no animation.
- Below 1100px, only the row outline draws. Under reduced motion, it draws instantly.
- The path is `aria-hidden`. Selection is announced by the row's `aria-selected` and a live region (`Kwun Chung Sports Centre selected, 100 programmes`).

### Map (Leaflet + OSM, restyled only)
- Tiles: Arena applies `filter: grayscale(1) invert(1) brightness(.75) contrast(.9) sepia(.35) hue-rotate(115deg) saturate(1.6)` so streets sit in the floor's green. Day applies `grayscale(.85) contrast(.95) brightness(1.03)`. The attribution stays visible.
- Pins: 30px balls (`line` fill, floor-colored numeral matching the jersey number), via `L.divIcon`. Selected pins are teal with a 6px teal-wash halo.
- Popup: square, a 2px line, `--shadow`, venue name in title type, `100 PROGRAMMES · 2.6 KM`, and an `OPEN VENUE →` link.
- Zoom control: square line buttons.

### Toasts
- Bottom-left, a raised panel whose full 2px border carries the state (teal = success, danger = error), plus a leading SVG mark (check / alert from `components/Icon.tsx`). The message is in body type. It enters with a 160ms rise and stays 3.2s. `role="status"`.

### Modals
- A centered raised panel, max 560px, with a 2px line. The title row is in title type with a square close button. Focus is trapped, Esc closes, and focus returns to the trigger.

### Empty, loading, error
- **Empty**: an outlined mini court (SVG, 2px line) with a ball resting at the centre, then one sentence and the action that fixes it (`No favourites yet. Star a venue from the venue table.`).
- **Loading**: a 14px ball bouncing on a short line (CSS keyframes). Reduced motion shows a static ball and the word `LOADING`. Tables use skeleton rows (runoff bars), not spinners.
- **Error**: a panel with a full 2px danger border, the alert icon, the server message and a Retry line button.

## Do's and Don'ts

### Do:
- **Do** draw structure with lines (2px boundary, 1.5px control, 1px divider) and keep every corner square.
- **Do** keep teal to its six jobs and let floor green carry the color.
- **Do** show real counts, fees, places and distances, in tabular numerals.
- **Do** pair every activity hue with its pictogram and label.
- **Do** keep every graded feature in the top bar or on the page it belongs to, visible without hover.
- **Do** give every WebGL moment a static fallback (reduced motion, no WebGL, or a failed lazy load) that looks intentional.

### Don't:
- **Don't** use rounded cards, shadows on resting panels, hard offset shadows, glassmorphism, gradient text or gradient blobs.
- **Don't** put icon-in-a-tinted-square tiles on cards, or use emoji or Unicode glyphs (✓ ! ▲ →) as icons. Icons are SVG from `components/Icon.tsx` and `components/Pictogram.tsx`.
- **Don't** use side-tab accents (a thick colored bar down one side of a card, toast or panel). State goes in the full border, a mark or a word.
- **Don't** put court paint (red / yellow) on controls or text.
- **Don't** add ambient WebGL to working screens (tables, forms, map, admin). The header band is the only exception, and it pauses offscreen.
- **Don't** add kickers or eyebrows above headings, or write slogans in meta lines or empty states ("Discover your next adventure!"). Say what is there and what to do.
- **Don't** invent data: no venue photos, ratings, popularity claims or Chinese venue names that are not in `data/processed.json`.
- **Don't** use Inter, Space Grotesk, DM Sans, Fraunces or any serif display.

## Motion & Effects

### Motion grammar
- **Lines trace, balls bounce.** Those are the only two motion ideas in the system.
  - *Trace*: the selection line (once per new selection) and the active tab underline (240ms color/border transition).
  - *Bounce*: the like ball, the loading ball, the lucky-draw ball, and the login ball.
- Easing: `--ease: cubic-bezier(.2,.7,.1,1)` for UI and `--ease-bounce: cubic-bezier(.3,1.5,.6,1)` for ball-derived things only (like squash, pin hover). That overshoot is the ball's physics, a deliberate exception to "no bounce easing"; never use it on panels or text. Durations: 120ms (press), 160–240ms (UI), 420ms (trace), and up to 1.8s for the big moments.
- There are no scroll-reveal fades on content. Content is visible on first paint.
- `prefers-reduced-motion: reduce` makes every trace instant, every ball static, and every WebGL scene a single still frame.

### WebGL moments (lazy-loaded, code-split)
| Moment | Library | What it does | Budget and fallback |
|---|---|---|---|
| **Login scene** | `three` 0.187 | Low-angle camera over a PU hall floor. A procedural canvas texture paints the overlapping basketball, volleyball and badminton lines plus a faint floor grain. Three overhead spot pools stand in for hall lights. A ball drops in, bounces 3 times on an analytic damped bounce with a contact shadow, and rolls to rest on the centre circle. The pointer drives a 2° camera parallax. | One `WebGLRenderer`, DPR capped at 1.75, ~2k triangles, no post-processing. The loop pauses on `visibilitychange`, and the renderer and textures are disposed on unmount. Idle: once the ball rests, frames render only on pointer movement. Fallback: the 2D floor canvas plus a still CSS ball. |
| **Lucky draw** | `pixi.js` 8 + `pixi-filters` 6 | Clicking *I'm feeling lucky* opens a court overlay: 10 zones on a 5×2 grid, one per venue, labelled with jersey number and short name, over the floor paint. A ball is served and bounces 3 times across random zones, each bounce spawning a `ShockwaveFilter` ripple and a teal ring, then lands in the drawn event's venue zone. The zone fills teal and, 650ms later, the result modal opens (chip, facts, Like/Book, *Serve again*, *Go to venue*). Skip on click or Esc. | The Pixi `Application` is created on first click and destroyed on close. The landing venue comes from the real `api.randomEvent()` result, which is fetched before the serve. Fallback: the modal opens directly with the event. |
| **Header light** | raw WebGL fragment shader (`fx/headerFloor.ts`, no library) | A transparent overlay behind the court plate on user pages: six overhead hall-light streaks falling on the floor, a soft light pool easing toward the pointer, and fine floor grain. The court lines underneath come from the floor canvas. | Half resolution, capped at 30fps. Pauses offscreen (`IntersectionObserver`) and when the tab is hidden; reduced motion renders one still frame; `loseContext()` on unmount. Not used on admin routes. Fallback: the floor canvas alone. |

### Library rules
- `three`, `pixi.js` and `pixi-filters` are **devDependencies of `client/`**, bundled by esbuild. Each moment is a dynamic `import()` so it ships as its own chunk and never loads on table, form or admin routes.
- No GSAP or other animation library for UI. CSS transitions and the effects' own tickers cover it.

## Accessibility

- WCAG AA contrast is verified for every text token on floor and panel in both themes (minimum 4.5:1 for body, as measured above).
- The focus ring is a 2px teal outline offset 2px. It is never removed, and it shows on the floor, on panels and over the map.
- The canvas scenes are `aria-hidden`, and the login form works fully before and without the scene.
- Pictogram + label + hue always appear together. Booked, full and few states also carry a word.
- The skip link stays. Every view has exactly one `h1` (the display title).

## Implementation Map

| Area | File(s) | Change |
|---|---|---|
| Tokens, base, components | `public/styles.css` | Rewrite: Arena/Day tokens, line tiers, components above. Keep the file header comment. |
| Fonts | `public/fonts/*`, `client/build.mjs` | Copy the Barlow / Barlow Condensed woff2 files from `@fontsource` at build. Remove Google Fonts links from `index.html`. |
| Floor | `client/src/fx/court.ts`, `components/FloorBackground.tsx` | Court geometry in metres and the fixed floor canvas (also the three.js and Pixi floor texture). |
| Court plate | `components/Common.tsx` (`PageHeader`, `EmptyState`, `Spinner`, `Modal`) | Here-ball, h1, meta line, header light. |
| Type ramp | `public/styles.css` `:root` | `--fs-*` tokens, see Typography. |
| Activity codes | `client/src/utils/activity.ts`, `components/Pictogram.tsx` | Family mapping and 6 pictograms. |
| Shell | `components/Layout.tsx` | New wordmark, tab underline, theme segmented control, admin row. |
| Signature | `components/SelectionLine.tsx`, `views/LocationsView.tsx`, `components/LeafletMap.tsx` | Row↔pin overlay, ball pins. |
| Fixtures list | `components/EventCard.tsx` → fixtures row, `views/EventsView.tsx`, `FavouritesView.tsx`, `BookingsView.tsx` | Date-grouped list. Ball like button. |
| Effects | `client/src/fx/loginScene.ts` (three), `fx/luckyDraw.ts` (pixi), `fx/headerFloor.ts` (WebGL) | Lazy-loaded with fallbacks. |
| Login | `views/LoginView.tsx` | Scene plus the standing panel. |
| `<meta theme-color>` | `public/index.html` | `#22403a` dark / `#e7eeea` light. |
