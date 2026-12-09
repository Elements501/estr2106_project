---
name: CourtSide HK
description: LCSD venues and programmes, with the friendly feel of a neighbourhood sports centre.
colors:
  # Light theme, "Day": warm chalk (court line paint), white cards, teal for action
  day-page: "#f5f3ee"
  day-surface: "#ffffff"
  day-raised: "#fbfaf7"
  day-sunken: "#ece9e2"
  day-border: "#e2ded5"
  day-border-strong: "#8a867d"
  day-text: "#1c1d1a"
  day-text-2: "#4a4b45"
  day-muted: "#66665e"
  day-teal: "#0f766e"
  day-teal-strong: "#0d9488"
  day-teal-ink: "#ffffff"
  day-number: "#2f6a62"
  day-orange: "#c2410c"
  day-danger: "#b42318"
  # Dark theme, "Night": warm charcoal, charcoal cards, bright teal for action
  night-page: "#161816"
  night-surface: "#1f221f"
  night-raised: "#262a26"
  night-sunken: "#111311"
  night-border: "#2e322e"
  night-border-strong: "#646a63"
  night-text: "#f1f0eb"
  night-text-2: "#c9c8c0"
  night-muted: "#9a9a91"
  night-teal: "#2dd4bf"
  night-teal-ink: "#042f2e"
  night-number: "#8fc9bf"
  night-orange: "#fb923c"
  night-danger: "#ff8a70"
  # The court: page headers, login scene, lucky draw (one green everywhere)
  scene-court-day: "#8cc79a"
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

**A friendly neighbourhood sports centre, not a control room.** CourtSide HK helps people find a venue, see what's on, and book a place. It should feel like walking into a well-run community sports centre: the court is the first thing you see, and the front desk around it is warm, clear and easy to scan.

The ball-game identity comes from a few deliberate things:

1. **Every page opens on a court.** The page heading sits on a green court card with white painted lines: a boundary, a centre line, a centre circle with the teal ball on its spot, and a basketball key. It is the same green as the login and lucky-draw courts, so the whole app shares one court.
2. **A warm chalk front desk.** Everything below the court sits on a warm off-white page (warm charcoal at night) with white or charcoal cards. Not grey, not green.
3. **Teal means action.** Primary buttons, the active tab, selection, focus, on-states and the logo ball.
4. **Orange means a count.** Count badges, star ratings, "few places left".
5. **Venue numbers.** Each of the 10 venues has a number (01–10, alphabetical), shown like a jersey number in deep teal-slate. The same number appears on the table, the map pin, the detail page and the lucky draw.
6. **The selection line.** Selecting a venue draws a teal line from its row to its pin on the map.

**Two themes, both first-class.** The light / dark / auto switch is a graded feature.
- **Day** (light): a light court green header, warm chalk page, white cards, ink text, teal actions.
- **Night** (dark): a deep court green header, warm charcoal page, charcoal cards, bright teal actions.

**History.**
1. A floor-green ground everywhere: teal had nothing to stand out against.
2. Warm beige: teal got lost.
3. A teal bar and band: everything looked green.
4. Cool neutrals with a faint teal hint: it read as grey and the background looked dull.

This version (5) keeps the green in one place, the court header, and makes everything else warm chalk. The app reads as a sports place at a glance, without being green all over.

## Colors

Color strategy: **a green court, a warm chalk desk, teal for action, orange for counts.**

### The court (page headers and scenes)
| Role | Day | Night |
|---|---|---|
| Court surface (`--scene-floor`) | `#8cc79a` | `#2f5d50` |
| Ink on the court (`--scene-ink`), 7.4:1 / 6.4:1 | `#0f2f26` | `#f1f4f2` |
| Painted lines (`--court-line`) | solid white, 2.5px | white 45%, 2px |

The teal ball on the centre spot is the only teal in the header unless there is an action. Actions on the court use a chalk-white button with teal text.

### Teal (binding brand color)
| Role | Day | Night |
|---|---|---|
| Action: primary button, active tab, focus (`--teal`) | `#0f766e`, white text 5.4:1 | `#2dd4bf`, `#042f2e` text |
| Fills: selected pin, selected extent bar, selection line, the court ball (`--teal-strong`) | `#0d9488` | `#2dd4bf` |
| Wash: active tab pill, selected row, on-states (`--teal-wash`) | teal 10% | teal 14% |
| Venue numbers (`--jersey`, deep teal-slate) | `#2f6a62` | `#8fc9bf` |

- **Top bar:** the chalk page color with a 1px border. The active tab is a teal-wash pill with teal text, the theme switch's "on" segment is teal, and the logo ball is teal.

### Orange (secondary): counts and ratings
`#c2410c` (Day) / `#fb923c` (Night). Used for count badges, date-group counts, the feedback badge, star ratings and "few places left". Never on a button.

### Neutrals: warm chalk
| Role | Day | Night | Use |
|---|---|---|---|
| page | `#f5f3ee` | `#161816` | Page background, top bar. |
| surface | `#ffffff` | `#1f221f` | Tables, lists, panels, inputs, modals. |
| raised | `#fbfaf7` | `#262a26` | Row hover, popovers. |
| sunken | `#ece9e2` | `#111311` | Table header band, date headers, modal footer. |
| border | `#e2ded5` | `#2e322e` | Panel outlines, dividers. |
| border-strong | `#8a867d` | `#646a63` | Control outlines and unselected pin rings, at ≥3:1 for non-text contrast. |
| text / text-2 / muted | `#1c1d1a` / `#4a4b45` / `#66665e` | `#f1f0eb` / `#c9c8c0` / `#9a9a91` | All pass 4.5:1 on page, surface and sunken. |
| danger | `#b42318` | `#ff8a70` | Delete, cancel booking, errors, "Full". |

### Scene paint (login and lucky draw)
On the court there are white badminton lines, basketball red `#c8432c` and volleyball yellow `#e0a91a`. The teal ball is clearly lighter than the Night court and darker than the Day court.

### Activity family codes
Each LCSD activity type maps to one of six families (`client/src/utils/activity.ts`). The chip gets a 10% tint of the family hue, a 26% hairline, and the pictogram in the hue mixed toward the text color for contrast. Color is never the only signal, because the pictogram and the label always come with it.

| Family | Pictogram | Activity types |
|---|---|---|
| Racket | shuttlecock | Badminton, Table-tennis, Squash, Tennis |
| Team & ball | ball | Basketball, Volleyball, Gateball, Lawn Bowls, Golf |
| Dance | figure | Aerobic, Social, Jazz, Folk, Chinese Dance |
| Fitness | dumbbell | Fitness, Multi-gym |
| Mind & body | open palm | Tai Chi, Baduanjin, Yoga, Stretch |
| Community | two figures | Elderly schemes, Meeting Point, other |

### Named Rules
- **Green lives on the court.** The court header, the login scene and the lucky draw are green. Nothing else is: no green bars, tinted grounds or green cards.
- **Teal is spent on action.** If teal sits on something that is not an action, a selection, an on-state, the logo ball or the court ball, remove it.
- **Orange is spent on counts.**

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
- **The court header.** `PageHeader` is a rounded court card (`--scene-floor`, 14px radius) with an inset 2px boundary line, 40px / 44px padding, and the `CourtLines` SVG behind the content on the right: centre line, centre circle with the teal ball, and a basketball key. The SVG is `xMaxYMid slice` and right-anchored; the header is a size container and the text column is clamped to `100cqi − 660px`, so text never runs under the markings. When the header is narrower than 1000px (admin column, tablet, phone), the full markings give way to `CourtStrip`: a half centre circle on the baseline with the ball on its spot, below the text.
- **Below the court**, the chalk page holds the filter row and the work area in white or charcoal cards. Table header rows close with a 2px line, like a baseline.

### Routes
| Route | Composition |
|---|---|
| `/login` | A full-bleed three.js green-court scene (a dark green-grey hall wall behind it) with a teal ball bouncing in. The form is a white card in the left third on desktop, and docked at the bottom on mobile. |
| `/locations` | Venue table (7fr) and a sticky map (5fr) with a centre divider. The selection line runs from row to pin. |
| `/map` | A full-width map with the venue legend in the bottom-left corner. |
| `/locations/:id` | Venue number and name. Left: the details panel and the programme list. Right: the map and comments. |
| `/events` | A date-grouped list. *I'm feeling lucky* starts the PixiJS draw. |
| `/favourites`, `/bookings` | The same list components, filtered. |
| `/admin/*` | A side menu (icon + label pills), the court header, CRUD tables with an edit form beside them, the overview stats and the feedback inbox. |

### Responsive
- **≥1100px**: two columns; the selection line is active.
- **700–1099px**: the columns stack, with the map below the table at 440px.
- **≤960px**: the nav and the theme switch move into the menu panel.
- **<700px**: a compact top bar. Table rows show the name over "District · distance". Touch targets are ≥44px.
- **Phones held upright** (≤700px, portrait): the main sections move to a bottom tab bar (icon over a short label: Venues, Map, Events, Saved, Bookings; the admin sections on admin pages). The active tab is a teal-wash tile. The menu panel keeps theme, feedback and account. Content and toasts clear the bar and the home indicator (`env(safe-area-inset-bottom)`).
- **Phones on their side** (landscape, ≤520px tall): a 56px top bar and a low court header without the description.
- **Admin tables**: roomy rows (16px vertical padding) with an icon on every column header, title over a meta line (pin + venue, tag + code), dates as start over "to end", booking as tag + count on one line. Under 1600px the edit form moves below the table, so the table keeps the full width. On phones each row becomes a stacked card: title and edit button on top, then labelled lines (Dates, Time, Booking, Likes).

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
  - Rows are 56px. The first column is the venue number in teal-slate. The header row closes with a 2px border-strong line.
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
- **Do** open every page on the court header, and keep everything below it warm chalk.
- **Do** spend teal on actions and selection, and orange on counts and ratings.
- **Do** write UI text in sentence case.
- **Do** show real counts, fees, places and distances in tabular numerals.
- **Do** pair every activity hue with its pictogram and label.
- **Do** give every WebGL moment a static fallback.

### Don't:
- **Don't** use green or teal outside the court: no green bars, tinted grounds or cards.
- **Don't** use uppercase or tracked-out labels.
- **Don't** draw court lines behind tables, lists or forms; the lines live in the court header and the scenes.
- **Don't** use 2px outlines on panels.
- **Don't** use colored side stripes (a `border-left` or inset bar over 1px) on rows, cards or menu items, gradient text, glass, or icon-in-a-tinted-square tiles.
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
| Court header | `components/Common.tsx` (`PageHeader`, `CourtLines`) |
| Effects | `fx/loginScene.ts`, `fx/luckyDraw.ts` (`fx/headerFloor.ts` is kept but switched off: the painted court header replaces it) |
