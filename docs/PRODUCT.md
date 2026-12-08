# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: course graders (CSCI2720/ESTR2106 TAs) and classmates watching a live demo. They log in with demo accounts, click through every graded feature in a few minutes, and judge both completeness and quality. First impression (login, first list view) matters most, but every graded feature must be one obvious click away.

Secondary: a Hong Kong resident looking for an LCSD sports programme or venue this week (who plays what, where, when, how much).

## Product Purpose

CourtSide HK is a single page app for exploring 10 hand-picked LCSD sports venues and their community recreation programmes. Users browse, filter, map, favourite, like, book and comment; admins manage events, users and venues. Success = a grader can find and verify every required and extra feature without hunting, and remembers the site as made with intent rather than generated.

## Positioning

Built on real government open data (LCSD programmes feed + sports centres GeoJSON), matched and pre-processed by the team. Every venue, event, fee, quota and schedule shown is real data, not filler.

## Operating Context

- Demo on Google Chrome, desktop, often projected or screen-shared; also checked on a phone width for the adaptive-layout extra.
- Node 18 + Express + MongoDB server; client is React 19 + TypeScript bundled by esbuild into `public/app` (prebuilt, graders do not rebuild).
- Map: Leaflet 1.9.4 with OpenStreetMap tiles (needs internet).

## Capabilities and Constraints

- User: sortable venue table (name / distance / event count), map of all venues, keyword / district / distance filters (table + map live), single-venue view (map, details, events, comments), favourites, username + logout top-right.
- Admin: CRUD events, users, venues; logout.
- Extras (graded): light/dark theme following system with manual override, adaptive layout, like button, event booking with capacity + "My bookings", "I'm feeling lucky" random event + events browser, security hardening.
- Binding: Leaflet + OSM stays as the map engine (restyle only).
- Header comments with group/member placeholders in every source file must stay.

## Brand Commitments

- Name: CourtSide HK.
- Accent: the existing teal (`#0f766e` light / `#2cc4b2` dark) is the one colour the user made binding. Everything else in the visual identity is open for replacement.
- Must read as "court" and "ball game" and must not read as AI-generated.
- Craft reference (bar, not style): the team's ConsensusLab project (square geometry, rule hierarchy, honest data-driven visuals, WebGL for big moments only).

## Evidence on Hand

- `data/processed.json`: real venues, events, coordinates.
- No photography of venues on hand; do not fabricate venue photos, ratings, or usage stats.

## Product Principles

1. Every graded feature is visible and reachable in one click; no feature hidden behind delight.
2. Show the real data; decoration never invents numbers.
3. Working screens (tables, forms, map, admin) are fast and crisp; spectacle lives only in big moments.
4. Distinct identity from the subject's own world, never a generic dashboard.

## Accessibility & Inclusion

Keyboard reachable controls, visible focus, colour never the only signal, `prefers-reduced-motion` respected (WebGL scenes fall back to static), WCAG AA contrast in both themes.
