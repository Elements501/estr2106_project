CSCI2720/ESTR2106 Building Web Applications - Course Project
CourtSide HK: LCSD sports venues and activities explorer (Single Page Application)
@group   Group [GROUP_NO]
@members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]

==========================================================================
HOW TO OPEN THE WEBSITE  (Node.js v18.17.0, MongoDB 8.0.13, Google Chrome)
==========================================================================
1. Start MongoDB on the default port (mongodb://127.0.0.1:27017), e.g.
       mongod --dbpath <some empty folder>

2. In this folder, install the two server packages (express, mongoose):
       npm install

3. Load the pre-processed data into MongoDB (creates the demo accounts too):
       npm run import
   (data/processed.json is already included. To rebuild it from the raw
    government files instead, see "DATA PRE-PROCESSING" below.)

4. Start the server:
       npm start

5. Open http://localhost:3000 in Google Chrome.

Demo accounts
   User : user1 / user123      (also user2 / user123)
   Admin: admin / admin123     (choose the "Admin" tab on the login page)

Notes
 - The client is already built into public/app. Rebuilding is NOT needed.
   (Source: client/src, React + TypeScript. To rebuild: cd client, npm install,
    npm run build.)
 - The map uses Leaflet and OpenStreetMap tiles from the internet (free, no key),
   so the browser needs internet access to show map tiles.
 - Port or database can be changed with PORT and MONGODB_URI environment variables.

==========================================================================
DATA PRE-PROCESSING (optional, already done)
==========================================================================
 1. Put the raw files in data/raw/ (see data/raw/README.txt):
      - LCSD Community Recreation and Sports Programmes, English JSON feed
      - LCSD Sports Centres GeoJSON
 2. npm run venues:list      lists venues that match the GeoJSON and have >= 3 activities
 3. data/venues.config.json  holds our 10 hand-picked venues (npm run venues:suggest
                             writes a draft of this file)
 4. npm run setup            pre-process (scripts/preprocess.js) + import (scripts/import.js)

 Matching: EN_VENUE (activity feed) = NameEN (GeoJSON), ignoring case, spacing and
 punctuation. Latitude/longitude come from the GeoJSON. When EN_NOTES is empty the
 description is built only from activity type, target group, age, fee and schedule.
 The presenter is "Leisure and Cultural Services Department" for every event.

==========================================================================
FEATURES
==========================================================================
User:  sortable venue table (name / distance / number of events), map of all venues,
       keyword + district + distance filters (table and map update live), single-venue
       view (map, details, events, comments), favourites, username + logout top-right.
Admin: CRUD events, CRUD users (username + password), CRUD venues, logout.
Extra: 1) light/dark theme that follows the system setting
       2) adaptive layout for phones, tablets and desktops
       3) like button on events
       4) event booking system (book / cancel, capacity, "My bookings")
       5) "I'm feeling lucky" random event picker + events browser
       6) security: scrypt-hashed passwords, httpOnly SameSite=Strict signed session
          cookie, login rate limiting, server-side role checks and input validation

==========================================================================
ACADEMIC HONESTY DECLARATION
==========================================================================
We have read the article https://www.cuhk.edu.hk/policy/academichonesty/ carefully.

We declare that the assignment here submitted is original except for source material
explicitly acknowledged, and that the same or closely related material has not been
previously submitted for another course. We also acknowledge that we are aware of
University policy and regulations on honesty in academic work, and of the disciplinary
guidelines and procedures applicable to breaches of such policy and regulations, as
contained in the website http://www.cuhk.edu.hk/policy/academichonesty/

[DECLARE HERE ANY USE OF AI TOOLS, AS REQUIRED BY THE COURSE / UNIVERSITY POLICY]

Signed: [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
Date:   [DATE]
