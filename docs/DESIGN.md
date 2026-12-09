---
name: CourtSide HK
description: LCSD venues and programmes, with the friendly feel of a neighbourhood sports centre.
colors:
  # Light theme, "Day": calm cool grey with a faint teal hint; teal only for action
  day-page: "#eff6f5"
  day-surface: "#ffffff"
  day-raised: "#f7fbfb"
  day-sunken: "#e7f1f0"
  day-border: "#dae6e5"
  day-border-strong: "#848f8e"
  day-text: "#18201f"
  day-text-2: "#48524f"
  day-muted: "#66706d"
  day-teal: "#0f766e"
  day-teal-strong: "#0d9488"
  day-teal-ink: "#ffffff"
  day-number: "#3f6b66"
  day-orange: "#c2410c"
  day-danger: "#b42318"
  # Dark theme, "Night": calm charcoal with a faint teal hint; bright teal for action
  night-page: "#0f1616"
  night-surface: "#171f1f"
  night-raised: "#1d2726"
  night-sunken: "#0c1211"
  night-border: "#27302f"
  night-border-strong: "#5f6a69"
  night-text: "#eef2f1"
  night-text-2: "#c2cac8"
  night-muted: "#939d9a"
  night-teal: "#2dd4bf"
  night-teal-ink: "#042f2e"
  night-number: "#8fbfb8"
  night-orange: "#fb923c"
  night-danger: "#ff8a70"
  # Scenes only (login three.js court, lucky-draw court): a green sports court
  scene-court-day: "#a6d9b3"
  scene-court-night: "#2f5d50"
  paint-basketball: "#c8432c"
  paint-volleyball: "#e0a91a"
  # Activity family codes (pictograms only); the same in both themes
  code-racket: "#5aa0e6"
  code-team: "#e0773b"
  code-dance: "#c07ad6"
  code-fitness: "#8cc56f"
  code-mindbody: "#d9c58a"
  code-community: "#9fb0aa"
typography:
  display:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "clamp(2.4rem, 1.6rem + 2.2vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1
  title:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
  label:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.5
  numeral:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
  pill: "999px"
  ball: "50%"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.day-teal}"
    textColor: "{colors.day-teal-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.day-surface}"
    textColor: "{colors.day-text}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: "40px"
  input:
    backgroundColor: "{colors.day-surface}"
    textColor: "{colors.day-text}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: "40px"
  chip:
    backgroundColor: "{colors.day-sunken}"
    textColor: "{colors.day-text}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "26px"
  map-pin:
    backgroundColor: "{colors.day-text}"
    textColor: "{colors.day-surface}"
    rounded: "{rounded.ball}"
    size: "30px"
  map-pin-selected:
    backgroundColor: "{colors.day-teal}"
    textColor: "{colors.day-teal-ink}"
---

# Design System: CourtSide HK

> Source of truth for every visual decision in `client/src` and `public/styles.css`.
> Product truth lives in [PRODUCT.md](PRODUCT.md). If code and this file disagree, fix one of them in the same change.

## Overview

**A friendly neighbourhood sports centre, not a control room.** CourtSide HK helps people find a venue, see what's on, and book a place. It should feel like the noticeboard and front desk of a well-run community sports centre: warm, clear and easy to scan.

The ball-game identity comes from a few deliberate things, not from decorating every surface:

1. **Teal means action.** Teal is the brand and action color: primary buttons, the active tab, selection, focus, on-states, the logo ball and inline icons in context. Everything else is calm grey with a faint teal hint.
2. **Venue numbers.** Each of the 10 venues has a number (01–10, alphabetical), shown like a jersey number in a muted teal-slate. The same number appears on the table, the map pin, the detail page and the lucky draw.
3. **The court, at the big moments only.** The login page and the lucky draw show a green sports court with painted court lines. Working pages (tables, lists, forms, map, admin) have no court lines.
4. **The selection line.** Selecting a venue draws a teal line from its row to its pin on the map.

**What changed from the first build, and why.** The first build put teal on a floor-green ground. The two hues were too close, so primary buttons didn't stand out. Its all-caps condensed labels, 2px white outlines and court lines over every page also read as "techy". This version fixes both:
- warm neutral grounds;
- sentence-case labels, soft corners and 1px borders;
- court lines only where they mean something.

**Two themes, both first-class.** The light / dark / auto switch is a graded feature.
- **Day** (light): a calm light-grey page, white surfaces, ink text, teal actions.
- **Night** (dark): calm charcoal, bright teal actions.

**History.** The first build used a floor-green ground, so teal had nothing to stand out against. The second was warm beige, and teal got lost. The third made teal own the bar and the band, and everything looked green. This version uses neutrals with a faint teal hint (OKLCH chroma ≈ 0.01). That keeps them on-palette without going full grey, and teal is spent only where you act. Icons and roomier spacing carry the friendliness.

## Colors

Color strategy: **calm neutral, teal for action.** The neutrals carry a faint teal hint for cohesion. Saturated teal appears only where the visitor acts or is located. Orange is a small warm secondary for counts.

### Teal (binding brand color)
| Role | Day | Night |
|---|---|---|
| Action: primary button, active tab, links on hover, focus (`--teal`) | `#0f766e`, white text 5.4:1 | `#2dd4bf`, `#042f2e` text |
| Fills: selected pin, selected extent bar, selection line (`--teal-strong`) | `#0d9488` | `#2dd4bf` |
| Wash: active tab pill, selected row, on-states (`--teal-wash`) | teal 10% | teal 14% |
| Venue numbers (`--jersey`, muted teal-slate) | `#3f6b66` | `#8fbfb8` |

- **Top bar:** the page color with a 1px border. The active tab is a teal-wash pill with teal text, the theme switch's "on" segment is teal, and the logo ball is teal.
- **Header band:** none. The page header sits on the page, closed by a hairline.

### Orange (secondary): counts only
`#c2410c` (Day) / `#fb923c` (Night). Used for count badges, date-group counts, legend counts and "few places left". Never on a button.

### Neutrals (faint teal hint, never pure grey)
| Role | Day | Night | Use |
|---|---|---|---|
| page | `#eff6f5` | `#0f1616` | Page background, top bar. |
| surface | `#ffffff` | `#171f1f` | Tables, lists, panels, inputs, modals. |
| raised | `#f7fbfb` | `#1d2726` | Row hover, popovers. |
| sunken | `#e7f1f0` | `#0c1211` | Table header band, date headers, modal footer. |
| border | `#dae6e5` | `#27302f` | Panel outlines, dividers. |
| border-strong | `#848f8e` | `#5f6a69` | Control outlines and unselected pin rings, at ≥3:1 for non-text contrast. |
| text / text-2 / muted | `#18201f` / `#48524f` / `#66706d` | `#eef2f1` / `#c2cac8` / `#939d9a` | All pass 4.5:1 on page and surface. |
| danger | `#b42318` | `#ff8a70` | Delete, cancel booking, errors, "Full". |

### Scene colors (login and lucky draw only)
The scenes use a green sports court: `#2f5d50` (Night) or `#a6d9b3` (Day). On it are white badminton lines, basketball red `#c8432c` and volleyball yellow `#e0a91a`. Zone ink is `#f1f4f2` (Night) or `#173b31` (Day). The teal ball is clearly lighter than the Night court and darker than the Day court.

### Activity family codes
Each LCSD activity type maps to one of six families (`client/src/utils/activity.ts`). The chip gets a 10% tint of the family hue, a 30% hairline, and the pictogram in the hue mixed toward the text color for contrast. Color is never the only signal, because the pictogram and the label always come with it.

| Family | Pictogram | Activity types |
|---|---|---|
| Racket | shuttlecock | Badminton, Table-tennis, Squash, Tennis |
| Team & ball | ball | Basketball, Volleyball, Gateball, Lawn Bowls, Golf |
| Dance | figure | Aerobic, Social, Jazz, Folk, Chinese Dance |
| Fitness | dumbbell | Fitness, Multi-gym |
| Mind & body | open palm | Tai Chi, Baduanjin, Yoga, Stretch |
| Community | two figures | Elderly schemes, Meeting Point, other |

### Named Rules
- **Teal is spent on action.** If teal sits on something that is not an action, a selection, an on-state or an inline icon in context, remove it.
- **No large green regions.** No teal bars, bands or tinted grounds; neutrals keep only a faint hint (chroma ≤ 0.012).
- **Court paint stays in the scenes.**

## Typography

Fonts are self-hosted from `@fontsource` (copied into `public/fonts/`).

- **Barlow 400/500/600/700** is for everything you read or click: navigation, buttons, labels, table headers, body and chips. It is set in **sentence case** with normal letter-spacing.
- **Barlow Condensed 700/800** is only for the page `h1`, venue numbers, times, fees and other big numerals. These are the scoreboard moments.
- `font-variant-numeric: tabular-nums` is set on `body`.

### Type ramp
Every `font-size` in `public/styles.css` is one of these custom properties on `:root`.

| Token | Size | Use |
|---|---|---|
| `--fs-meta` | 0.75rem | Attribution and the smallest meta text. Nothing goes smaller. |
| `--fs-xs` | 0.8125rem | Field labels, chip text, captions. |
| `--fs-sm` | 0.875rem | Buttons, tabs, table headers, secondary cells. |
| `--fs-body` | 0.9375rem | Body text (15px). |
| `--fs-md` | 1rem | Venue names, event titles. |
| `--fs-lg` | 1.125rem | The meta line under the title, fees, popup titles. |
| `--fs-xl` | 1.25rem | Panel and modal titles. |
| `--fs-title` | 1.5rem | Section titles, times, empty-state titles. |
| `--fs-numeral` | 1.625rem | Venue numbers, the wordmark. |
| `--fs-stat` | 1.75rem | The lucky-draw result title. |
| `--fs-hero` / `--fs-hero-lg` | 2.25rem / 2.75rem | The login title (mobile / desktop). |
| `--fs-display` | clamp(2.4rem → 3.5rem) | The page `h1`. |

### Named Rules
- **Sentence case everywhere.** "My bookings", "Add to favourites", "Data last updated". UI text is never uppercase.
- **Real numbers in the meta line.** Under each `h1` there is one line of live counts ("10 venues · 747 programmes · 10 districts"), never a slogan. Nothing sits above a heading.

## Layout

- **Max width** is 1560px. Gutters are 56px on desktop, 32px on tablet and 18px on phone. Spacing steps are `4 / 8 / 12 / 16 / 20 / 28 / 40 / 56`.
- **Roomy density.** Friendly means breathing room:
  - controls are 44px tall;
  - table rows are 56px with 16px cell padding;
  - panels have 28px padding;
  - event rows are at least 76px with 16px / 20px padding;
  - sections sit 40px apart, and the page header has 56px above it and 36px below.

### Iconography
- Every page heading, meta stat, filter label, table column header, fact label, section title, admin and mobile tab, and primary action carries a matching SVG icon from `components/Icon.tsx`.
- One glyph has one meaning: the ball means "like", dice means the lucky draw, tag means fee or activity type, pin means district or venue location, and ruler means distance. The theme switch shows monitor, moon and sun icons. Disclosure uses a rotating chevron, never the browser's ▶ marker.
- Icons are 24px-grid, 1.9 stroke, in `currentColor` (or teal next to an h1 and on actions).
- No icon-in-a-tinted-square tiles.
- **Page anatomy** (`PageHeader` in `components/Common.tsx`):
  1. the page icon in teal, then the `h1`;
  2. the meta line, one icon per stat;
  3. at most two lines of description, with actions on the right;
  4. then the filter row and the work area.
- **Working pages have a plain page background.** The court floor appears only in the login scene, the lucky draw and the empty-state drawing.

### Routes
| Route | Composition |
|---|---|
| `/login` | A full-bleed three.js green-court scene (a dark green-grey hall wall behind it) with a teal ball bouncing in. The form is a white card in the left third on desktop, and docked at the bottom on mobile. |
| `/locations` | Venue table (7fr) and a sticky map (5fr) with a centre divider. The selection line runs from row to pin. |
| `/map` | A full-width map with the venue legend in the bottom-left corner. |
| `/locations/:id` | Venue number and name. Left: the details panel and the programme list. Right: the map and comments. |
| `/events` | A date-grouped list. *I'm feeling lucky* starts the PixiJS draw. |
| `/favourites`, `/bookings` | The same list components, filtered. |
| `/admin/*` | A second tab row, CRUD tables and modal forms. |

### Responsive
- **≥1100px**: two columns; the selection line is active.
- **700–1099px**: the columns stack, with the map below the table at 440px.
- **≤960px**: the nav and the theme switch move into the menu panel.
- **<700px**: a compact top bar. Table rows show the name over "District · distance". Touch targets are ≥44px.

## Elevation & Depth
- **Level 0, page.**
- **Level 1, surface:** surface fill and a 1px `border`. In Day it also gets a hairline shadow.
- **Level 2, floating** (popups, legend, toasts, modals): the soft `--shadow`.
- **Modal backdrop:** the page color at 72%.

## Shapes
- **Soft, not bubbly:**
  - 6px for small controls: icon buttons, checkboxes, zoom;
  - 10px for buttons, inputs and segmented controls;
  - 14px for panels, tables, lists, modals and the map.
- **Pills** for chips, tags, the like button and the theme switch.
- **Balls** are circles: pins, avatars, the here-ball, the like ball, the loader.
- **Borders are 1px.** Panels use `border` and controls use `border-strong`. Focus adds a teal ring. The selection line is the only 3px line.

## Components

All components wrap native elements and keep keyboard and screen reader behavior.

- **Buttons.**
  - Primary: teal fill with white (Day) or teal-ink (Night) text.
  - Secondary: surface fill and `border-strong`; on hover the fill goes `sunken`.
  - Danger: danger text and border.
  - Heights are 32 / 40 / 48px.
- **Top bar.** The page color, 76px tall, with a 1px bottom border.
  - The wordmark: a court mark with a teal ball, then "CourtSide HK".
  - Tabs: Barlow 600, sentence case, each with an icon. The active tab is a teal-wash pill with teal text.
  - Right side: the theme switch (a pill segmented control: Auto / Dark / Light), the user, and Log out.
- **Inputs.** Surface fill, `border-strong`, 10px radius, 40px tall. Labels sit above in `--fs-xs` 600 text-2. Focus adds a teal border and a teal-wash ring.
- **Chips.** The activity chip is a `sunken` pill with a family-colored pictogram and a sentence-case label. A filter chip that is on gets a teal border and teal-wash.
- **Tables.**
  - A rounded surface with a 1px border.
  - The header band is `sunken`, with sentence-case 600 text-2 labels.
  - Rows are 48px. The first column is the venue number in orange.
  - The event-count extent bar is neutral, and teal on the selected row. Selected rows get teal-wash.
- **Event list.**
  - A `sunken` date header (date and count).
  - Each row shows time, title, chip, venue, fee, places, like and book. Rows expand to show details.
- **Like and book.**
  - Like is a pill with a ball outline. On like, the ball fills teal and squashes once.
  - In event lists, Book is a secondary outlined button with a teal ticket icon that turns teal on hover. Book is filled teal only in the lucky-draw result. Each page keeps one filled primary action (I'm feeling lucky, Log in, New user, Browse venues).
  - Booked shows a teal check in an outlined button and turns into "Cancel" on hover.
  - Full is disabled and says "Full" in danger.
- **Map** (Leaflet + OSM).
  - Light mode desaturates OSM (`saturate(.35)`), so the map is never the greenest thing on screen. Dark mode is a neutral grey inversion.
  - Pins are 30px balls: a surface fill, a 2px border-strong ring and the venue number in ink. The selected pin is solid teal with a teal-wash halo.
  - Popups and the legend are rounded floating panels.
- **Toasts.** A bottom-left floating panel with a teal (success) or danger (error) icon, the message, and an SVG close icon.
- **Empty, loading, error.**
  - Empty: a small court drawing with a teal ball, one sentence, and the action that fixes it.
  - Loading: a bouncing teal ball.
  - Error: a danger-outlined alert with an icon and Retry.

## Do's and Don'ts

### Do:
- **Do** keep neutrals calm (faint teal hint) and spend teal on actions and selection.
- **Do** write UI text in sentence case.
- **Do** show real counts, fees, places and distances in tabular numerals.
- **Do** pair every activity hue with its pictogram and label.
- **Do** give every WebGL moment a static fallback.

### Don't:
- **Don't** fill bars, bands or grounds with teal or green.
- **Don't** use uppercase or tracked-out labels.
- **Don't** draw court lines behind working pages.
- **Don't** use 2px outlines on panels.
- **Don't** use side-tab accents, gradient text, glass, or icon-in-a-tinted-square tiles.
- **Don't** use emoji or Unicode characters as icons. Icons are SVGs from `components/Icon.tsx` and `components/Pictogram.tsx`.
- **Don't** invent data: no venue photos, ratings or popularity claims.

## Motion & Effects

- **Balls bounce and lines trace.**
  - Trace: the selection line, drawn once per new selection.
  - Bounce: the like ball, the loader, the lucky-draw ball and the login ball.
- **Easing.** `--ease: cubic-bezier(.2,.7,.1,1)` for UI. `--ease-bounce` is only for things that behave like a ball.
- **Durations.** 120ms for a press, 160–240ms for UI changes, 420ms for the trace.
- **No scroll-reveal.** `prefers-reduced-motion` makes traces instant, balls static and scenes still.

### WebGL moments (lazy-loaded, code-split)
| Moment | Library | What it does | Fallback |
|---|---|---|---|
| Login scene | `three` | A green sports court (Neutral tone mapping so the court keeps its own green) with basketball, volleyball and badminton lines and spotlights. A teal ball drops in, bounces and rolls to rest, with gentle pointer parallax. It stops rendering once the ball rests. | A painted 2D floor and a still ball. |
| Lucky draw | `pixi.js` + `pixi-filters` | A green court with 10 numbered venue zones. The ball is served, bounces with a ripple, and lands on the drawn event's venue, then the result dialog opens. | The dialog opens directly. |

## Accessibility
- Every text token meets WCAG AA contrast on page and surface in both themes. White on Day teal is 5.4:1.
- The focus ring is always visible: a 2px teal outline, offset 2px.
- Canvas scenes are `aria-hidden`, and the login form works without them.
- Each view has one `h1`. The skip link stays.

## Implementation Map
| Area | File(s) |
|---|---|
| Tokens, base, components | `public/styles.css` |
| Fonts | `public/fonts/*`, `client/build.mjs` |
| Court geometry and scene colors | `client/src/fx/court.ts` (`themeFloorColors` reads `--scene-floor`) |
| Floor canvas (scene fallback only) | `components/FloorBackground.tsx` |
| Activity codes | `utils/activity.ts`, `components/Pictogram.tsx` |
| Shell | `components/Layout.tsx` |
| Page header, empty, loader, modal | `components/Common.tsx` |
| Signature | `components/SelectionLine.tsx`, `views/LocationsView.tsx`, `components/LeafletMap.tsx` |
| Event list | `components/EventCard.tsx` |
| Effects | `fx/loginScene.ts`, `fx/luckyDraw.ts` (`fx/headerFloor.ts` is kept but switched off: on plain grounds it read as smudges) |
