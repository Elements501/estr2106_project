CSCI2720/ESTR2106 Course Project - CourtSide HK
@group   Group 20
@members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)

CourtSide HK is a single page application for exploring LCSD sports venues and
their recreation and sports programmes.


HOW TO OPEN THE WEBSITE
=======================

Environment: Node.js v18.17.0, MongoDB 8.0.13, Google Chrome.
The browser needs internet access for the map (Leaflet and OpenStreetMap tiles).

1. Start MongoDB on the default port (mongodb://127.0.0.1:27017).
   If MongoDB is installed as a Windows service it is already running.
   Otherwise, in a separate terminal (any empty folder works as the dbpath):
       mongod --dbpath <an empty folder>

2. In this folder, install the server packages:
       npm install

3. Load the pre-processed data into MongoDB (also creates the demo accounts):
       npm run import

4. Start the server:
       npm start

5. Open http://localhost:3000 in Google Chrome.

Demo accounts
   User:   user1 / user123   (user2 / user123 also works)
   Admin:  admin / admin123  (choose the "Admin" tab on the login page)

Notes
 - The client is already built into public/app, so it does not need building.
   Its source is in client/src (React + TypeScript). To rebuild:
       cd client
       npm install
       npm run build
 - The port and database can be changed with the PORT and MONGODB_URI
   environment variables.
 - data/processed.json is already included. To rebuild it from the raw
   government files, see data/raw/README.txt, then run "npm run setup".


ACADEMIC HONESTY DECLARATION
============================

We have read the article https://www.cuhk.edu.hk/policy/academichonesty/ carefully.

We declare that the assignment here submitted is original except for source
material explicitly acknowledged, and that the same or closely related material
has not been previously submitted for another course. We also acknowledge that
we are aware of University policy and regulations on honesty in academic work,
and of the disciplinary guidelines and procedures applicable to breaches of such
policy and regulations, as contained in the website
http://www.cuhk.edu.hk/policy/academichonesty/

Use of AI tools: We used Claude Code (Anthropic) to help write and debug code,
design the user interface and draft the report. All members reviewed, tested
and edited its output, and we take full responsibility for the submitted work.

Signed: IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
Date:   11 December 2026
