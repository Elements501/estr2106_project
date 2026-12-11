# CourtSide HK

**CSCI2720/ESTR2106 Building Web Applications – Course Project**

CourtSide HK is an explorer for LCSD sports venues and activities, built as a Single Page Application.

- **Group:** Group 20
- **Members:** IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)

---

## How to open the website

**Environment:** Node.js v18.17.0, MongoDB 8.0.13, Google Chrome

1. Start MongoDB on the default port (`mongodb://127.0.0.1:27017`).

   - **Installed MongoDB as a Windows service** (the installer's default checkbox)? It is already running in the background, so skip to step 2.
   - **macOS (Homebrew):** `brew services start mongodb-community@8.0`, then skip to step 2.
   - **Otherwise**, start it by hand in its own terminal and leave that terminal open:

     ```powershell
     # one-time: create an empty folder for the database files
     mkdir "$env:USERPROFILE\mongodb\data"

     # every time
     mongod --dbpath "$env:USERPROFILE\mongodb\data"
     ```

     (macOS/Linux: `mkdir -p ~/mongodb/data && mongod --dbpath ~/mongodb/data`)

   Any empty folder you can write to works as the `--dbpath`. A folder outside the repository (like the one above) is the safest choice:

   - **Synced folders (OneDrive, Dropbox, iCloud, Google Drive):** if your copy of the repository is inside one, the database must not be. The sync client tries to upload MongoDB's data files while `mongod` has them open, which can lock them or corrupt the database.
   - The data files are binary and grow to hundreds of MB. Inside the repository they would bloat the submission zip and risk being committed to git.
   - Nothing in them needs to be kept with the code: `npm run import` (step 3) rebuilds the whole database from `data/processed.json`.

   If your copy is **not** in a synced folder and you prefer to keep everything together, use `mongo-data/` in the project root. Git already ignores it:

   ```sh
   mkdir mongo-data
   mongod --dbpath mongo-data
   ```

   Don't use `data/`: it holds the source files (`data/raw/`, `data/processed.json`) and is tracked by git. Delete `mongo-data/` before zipping the project for submission.

   > **`mongod` is not recognized?** The installer adds MongoDB to your PATH, but terminals that were already open (including VS Code's) keep the old PATH. Fully quit and reopen VS Code / the terminal. As a one-off fix in PowerShell:
   > `$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')`

2. In this folder, install the two server packages (express, mongoose):

   ```sh
   npm install
   ```

3. Load the pre-processed data into MongoDB (this also creates the demo accounts):

   ```sh
   npm run import
   ```

   `data/processed.json` is already included. To rebuild it from the raw government files instead, see [Data pre-processing](#data-pre-processing-optional-already-done).

4. Start the server:

   ```sh
   npm start
   ```

5. Open <http://localhost:3000> in Google Chrome.

### Demo accounts

| Role  | Username | Password   | Notes                                   |
|-------|----------|------------|-----------------------------------------|
| User  | `user1`  | `user123`  | `user2` / `user123` also works          |
| Admin | `admin`  | `admin123` | Choose the **Admin** tab on the login page |

### Notes

- The client is already built into `public/app`, so you do **not** need to rebuild it.
  The source is in `client/src` (React + TypeScript). To rebuild:

  ```sh
  cd client
  npm install
  npm run build
  ```

- The map uses Leaflet and OpenStreetMap tiles from the internet (free, no key), so the browser needs internet access to show map tiles.
- You can change the port or database with the `PORT` and `MONGODB_URI` environment variables.

---

## Data pre-processing (optional, already done)

1. Put the raw files in `data/raw/` (see `data/raw/README.txt`):
   - LCSD Community Recreation and Sports Programmes, English JSON feed
   - LCSD Sports Centres GeoJSON
2. `npm run venues:list` lists the venues that match the GeoJSON and have at least 3 activities.
3. `data/venues.config.json` holds our 10 hand-picked venues (`npm run venues:suggest` writes a draft of this file).
4. `npm run setup` runs pre-processing (`scripts/preprocess.js`) and then the import (`scripts/import.js`).

**Matching:** `EN_VENUE` (activity feed) is matched to `NameEN` (GeoJSON), ignoring case, spacing and punctuation. Latitude and longitude come from the GeoJSON. When `EN_NOTES` is empty, the description is built only from activity type, target group, age, fee and schedule. The presenter is "Leisure and Cultural Services Department" for every event.

---

## Features

**User**
- Sortable venue table (name / distance / number of events)
- Map of all venues
- Keyword, district and distance filters (the table and map update live)
- Single-venue view (map, details, events, comments)
- Favourites
- Username and logout in the top-right corner

**Admin**
- CRUD events
- CRUD users (username + password)
- CRUD venues
- Logout

**Extras**
1. Light/dark theme that follows the system setting
2. Adaptive layout for phones, tablets and desktops
3. Like button on events
4. Event booking system (book / cancel, capacity, "My bookings")
5. "I'm feeling lucky" random event picker and an events browser
6. Security: scrypt-hashed passwords, httpOnly SameSite=Strict signed session cookie, login rate limiting, server-side role checks and input validation

---

## Academic honesty declaration

We have read the article <https://www.cuhk.edu.hk/policy/academichonesty/> carefully.

We declare that the assignment here submitted is original except for source material explicitly acknowledged, and that the same or closely related material has not been previously submitted for another course. We also acknowledge that we are aware of University policy and regulations on honesty in academic work, and of the disciplinary guidelines and procedures applicable to breaches of such policy and regulations, as contained in the website <http://www.cuhk.edu.hk/policy/academichonesty/>

**Use of AI tools:** We used Claude Code (Anthropic) to help write and debug code, design the user interface and draft the report. All members reviewed, tested and edited its output, and we take full responsibility for the submitted work.

**Signed:** IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
**Date:** 11 December 2026
