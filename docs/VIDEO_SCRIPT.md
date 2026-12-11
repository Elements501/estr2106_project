# CourtSide HK: video recording script

Group 20 · CSCI2720/ESTR2106 course project · target length **about 14 minutes**

One person can present the whole video: the specification does not ask for every member to appear or speak. Each step below has three parts:

- **Do**: what happens on screen.
- **Say**: what to say, roughly. Use your own words.
- **Covers**: the specification item the step proves, so nothing the TA grades is missed.

## What the specification asks of the video

From *Project report → Video Link* in `project-specification-2026.pdf`:

1. **Show all source code clearly first**, then **demonstrate all features**.
2. **One take. No editing**: no cuts, no speed-ups, no captions added afterwards.
3. **Directly playable** without signing in: YouTube *Unlisted*, or CUHK OneDrive shared as *Anyone with the link can view*.
4. The grade is **mainly based on the video**. A feature that is not shown may get no credit, even if it works.

## Running order

| Part | Content | Time |
|---|---|---|
| 1 | Source code walkthrough | 4:00 |
| 2 | Import data and start the server | 1:00 |
| 3 | Non-user and user actions (basic requirements) | 3:30 |
| 4 | Extra features (10, matching the report) | 3:30 |
| 5 | Admin actions | 2:30 |
| | **Total** | **about 14:30** |

## Before you record

- [ ] MongoDB 8.0.13 is running, and `npm install` has already been run in the project folder.
- [ ] The CourtSide server is **stopped**: Part 2 starts it on camera.
- [ ] Internet is on, for the map tiles and the weather box.
- [ ] Chrome window 1: only `http://localhost:3000` open and logged out, zoom about 110%, bookmarks bar hidden.
- [ ] Chrome window 2: an Incognito window parked behind window 1, used to log in as a second account.
- [ ] VS Code: project folder open, editor font size 18 or larger, minimap off, unrelated tabs closed, terminal open in the project folder.
- [ ] Do Not Disturb on, chat and email apps closed, no personal tabs, names or notifications visible.
- [ ] Recorder at 1080p with the microphone on (OBS, or Win+G on Windows, or Cmd+Shift+5 on Mac). Make a 10-second test recording and play it back.
- [ ] Choose and write down beforehand:
  - one venue to demo,
  - one event whose booking status is **Open**,
  - a test account for the admin demo: `demo_user` / `demo123`.
- [ ] Rehearse once with a timer. In the real take, keep going after small mistakes.

---

## Part 1: Source code walkthrough (4:00)

**Covers:** "first show all your source code clearly."

Open each file in VS Code and scroll at about one screen per second. Pause 3–5 seconds only where marked ⏸. There are about 10,600 lines in 62 source files, so keep moving.

| # | Do | Say |
|---|---|---|
| 1.1 | VS Code on screen, file tree expanded. | "This is Group 20's project, CourtSide HK, for CSCI2720/ESTR2106. First we'll show all the source code, then every feature." |
| 1.2 | Open `readme.txt` ⏸ on the member names and IDs, then `package.json` and `package-lock.json`. | "The readme explains how to run the app. The server only needs Express and Mongoose. Every code file starts with our names and student IDs." |
| 1.3 | `server/`: `server.js`, `app.js`, `config.js`, `db.js`, `models/index.js` ⏸, `middleware/auth.js` ⏸ on `requireAdmin`, `routes/auth.js`, `routes/user.js`, `routes/admin.js`, `utils/http.js`, `utils/security.js`, `utils/serialize.js`, `utils/weather.js`. | "The backend is Node and Express on MongoDB. These are our schemas: locations, events, users, comments, bookings, feedback and the last-updated time. Every admin route is checked on the server." |
| 1.4 | `scripts/lib/dataset.js` ⏸ on `normName` and `buildDescription`, then `preprocess.js`, `import.js`, `set-members.js`, `data/venues.config.json` ⏸, and the top of `data/processed.json`. | "EN_VENUE from the activity feed is matched to NameEN in the Sports Centres GeoJSON, ignoring case and punctuation. That gives each venue its latitude and longitude. When EN_NOTES is empty, the description is built only from real fields: type, target group, age, fee and schedule. These are our 10 hand-picked venues, each with at least 3 activities." |
| 1.5 | `client/src/`: `main.tsx`, `App.tsx` ⏸ on `lazy(() => import(...))`, `router.tsx` ⏸ on `pushState`, `api.ts`, `types.ts`, then the folders `state/` (⏸ on the filtered list in `data.tsx`), `utils/`, `components/`, `fx/`, `views/`, and finally `client/build.mjs`. | "The frontend is React with TypeScript. Each view is lazy-loaded. The router uses pushState, so every view has its own URL without reloading the page. The table and the map share one filter state." |
| 1.6 | `public/index.html`, scroll through `public/styles.css`, then expand `public/app` without opening it. | "public/app is the built output of client/src, so nothing needs to be built to run the app." |

## Part 2: Import data and start the server (1:00)

**Covers:** data pre-processed and stored in local MongoDB; the app reads from MongoDB, not from the government API.

| # | Do | Say |
|---|---|---|
| 2.1 | In the VS Code terminal, run `npm run import`. | "This loads our pre-processed data into MongoDB: 10 venues and 747 events. It also creates the demo accounts and records the last-updated time." |
| 2.2 | Run `npm start` and wait for `CourtSide HK running at http://localhost:3000`. | "While running, the app reads only from our local MongoDB." |
| 2.3 | Switch to Chrome and open `http://localhost:3000`. | — |

## Part 3: Non-user and user actions (3:30)

Say each feature's name out loud so the TA can tick it off.

| # | Do | Say | Covers |
|---|---|---|---|
| 3.1 | Type `localhost:3000/favourites` in the address bar. The app sends you to the login page. | "Only logged-in users can see the content." | Access modes: users |
| 3.2 | On the **User** tab, enter `user1` with a wrong password and show the error. Then log in with `user1` / `user123`. | "Logging in as a user." | Non-user action 1 |
| 3.3 | Point at the username and **Log out** in the top-right corner, then at **Data last updated**. | "The username is at the top right. Every page shows when the data was imported or last changed by an admin." | User action 6; last-updated time |
| 3.4 | On **Venues**, click the Venue, Distance and Events column headers, twice each. Hover over a venue name. | "The table sorts by name, distance and number of events, both ways. Each name links to its venue page." | User action 1 |
| 3.5 | Type `quarry` in the search box, then clear it. Choose one district under **Area**, then **All districts**. Drag **Within** to about 10 km, point at the circle on the map, then drag it back. | "Filter by keyword, by area, and by distance from CUHK. The table and the map update instantly, with no page reload." | User action 3 |
| 3.6 | Click **Map** in the top bar. Zoom in on Kowloon, click a pin, then click **Open venue**. | "All venues on a map, each linking to its own page." | User action 2 |
| 3.7 | On the venue page, scroll slowly: map, details, events, comments. | "One venue's page: a map, its details and user comments." | User action 4a, 4b |
| 3.8 | Pick a star rating, type a short comment and post it. | "Adding a comment." | User action 4c |
| 3.9 | In the Incognito window, log in as `user2` / `user123`, open the same venue and show user1's comment. Close the window. | "The comment is stored in MongoDB, so other users can see it." | User action 4c ("seen by all other users") |
| 3.10 | Back as user1, click the star on this venue. Star one more venue from the Venues table. Open **Favourites**. | "Each user has their own list of favourite venues." | User action 5 |
| 3.11 | Press Chrome's Back button twice, then Forward once. | "Every view has its own URL in the browser history, without reloading the page." | SPA and browser history |

## Part 4: Extra features (3:30)

Start each step with *"Extra feature: …"*. The numbers match the list of extras in Section 3.3 of the report.

| # | Do | Say |
|---|---|---|
| 4.1 | Open **Events**. Search for a sport, choose a venue and a type, and tick **Free only**. Clear the filters. Point at an **Ended** label on a past event. | "Events browser with search and filters. Past programmes are marked Ended." |
| 4.2 | Click the heart on one event and point at the count. | "**Like button**: every user sees the like count." |
| 4.3 | Click **Book** on the event you chose earlier. Fill in full name, phone and 2 people, then confirm. Point at a Closed event that cannot be booked. Open **My bookings**. Don't cancel the booking: Part 5 uses it. | "**Event booking**: places are counted against the programme's quota." |
| 4.4 | Back on **Events**, click **I'm feeling lucky**, let the animation finish and show the event it picked. | "**I'm feeling lucky**: a random event picker." |
| 4.5 | On **Venues**, sort by **Rating**. Open the venue you commented on and show its average and breakdown. | "**Star ratings**, attached to comments." |
| 4.6 | On that venue page, point at the weather box. | "**Current weather** from the Hong Kong Observatory station nearest to the venue." |
| 4.7 | On **Venues**, click **Pick on map**, click a point on the map, and show the distances change. Click **CUHK** to switch back. | "**Distance origin**: from CUHK, from your GPS position, or from any point on the map." |
| 4.8 | Click **Feedback**, choose a topic, write one sentence and send it. | "**Feedback to the admin**: it arrives in the admin's inbox." |
| 4.9 | Click **Dark**, then **Light**, then **Auto**. | "**Light and dark theme**. Auto follows the computer's setting." |
| 4.10 | Press F12, then Ctrl+Shift+M, and choose an iPhone. Show the venue table and the bottom tab bar, then press F12 to close. | "**Adaptive layout** for phones, tablets and desktops." |
| 4.11 | Click **Log out**. On the login page, try the made-up username `test` with a wrong password 6 times, until "Too many failed attempts" appears. | "**Security**: passwords are salted scrypt hashes, the session is a signed httpOnly cookie, and failed logins are rate-limited." |

> Use a made-up username in 4.11. A real account would stay locked for 10 minutes.

## Part 5: Admin actions (2:30)

Say **Create**, **Read**, **Update** and **Delete** out loud as you do each one, for both events and users.

| # | Do | Say | Covers |
|---|---|---|---|
| 5.1 | Choose the **Admin** tab and log in as `admin` / `admin123`. Point at the overview, the username and **Log out**. | "Logging in as admin." | Non-user action 2 |
| 5.2 | Open **Events**. Search for a programme, then clear the search. | "**Read**: every event stored in the database." | Admin action 1 (R) |
| 5.3 | Click **New programme**. Enter the title `Demo Badminton Class`, a venue and a start date, then save. Search for it, and point at the last-updated time, which has changed. | "**Create** an event. The last-updated time changes too." | Admin action 1 (C) |
| 5.4 | Edit it, change the title to `Demo Badminton Class (updated)`, and save. | "**Update**." | Admin action 1 (U) |
| 5.5 | Open the event user1 booked, click **View attendee list**, show user1's booking, and close it. | "The admin can see who booked." | Extra: booking |
| 5.6 | Open `Demo Badminton Class (updated)`, click **Delete programme**, and confirm. | "**Delete**." | Admin action 1 (D) |
| 5.7 | Open **Users**. Add `demo_user` / `demo123` and show it in the list. | "**Create** and **Read** users." | Admin action 2 (C, R) |
| 5.8 | Click **Rename** and change it to `demo_user2`. Click **Reset password** and set `demo456`. | "**Update** the username and the password." | Admin action 2 (U) |
| 5.9 | In the Incognito window, log in as `demo_user2` / `demo456`, then close the window. | "The new username and password work straight away." | Admin action 2 (U, proven) |
| 5.10 | Back as admin, delete `demo_user2` and confirm. Point at the admin's own row. | "**Delete**. An admin cannot delete their own account." | Admin action 2 (D) |
| 5.11 | Open **Venues**, edit one venue, show the form, then cancel. | "Admins can also create, edit and delete venues. Before a venue is deleted, the app shows what will be removed with it." | Access modes: admin CRUD on location data |
| 5.12 | Open **Feedback**, open user1's message, send a reply, and mark it resolved. | "The feedback inbox." | Extra: feedback |
| 5.13 | Click **Log out**. | "Logging out as admin." | Admin action 3 |

**Closing:** *"That's every feature of CourtSide HK. Thank you for watching."* Then stop the recording.

---

## If something goes wrong during the take

No editing is allowed, so keep recording whenever you can.

| Problem | What to do |
|---|---|
| Wrong click or typo | Say "let me do that again" and repeat the step. |
| Crash in the first 2 minutes | Stop and start a fresh take. |
| Crash later on | Refresh the page and carry on. If the server stopped, run `npm start` again on camera. |
| A real account gets locked | Carry on with `user2`. The lock clears after 10 minutes. |
| Map tiles or weather don't load | Check the internet connection, refresh once, and carry on. |

## After recording

- [ ] Upload it. YouTube can take 10–30 minutes to process a 15-minute 1080p video, so leave time before the 23:59 deadline.
- [ ] Set it to *Unlisted* (YouTube) or *Anyone with the link* (OneDrive). Open the link in a private window to check it plays without signing in.
- [ ] Paste the link into `report/report.tex` (Section 2, `\ph{paste the YouTube or CUHK OneDrive link here}`), rebuild `report.pdf`, and check it is still 5–10 pages.
- [ ] Zip the project as `GROUP_20.zip` without either `node_modules/` folder.
