#!/usr/bin/env node
/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Step 1 of the data pipeline: raw LCSD files  ->  data/processed.json
 *
 *   node scripts/preprocess.js --list       show every venue that matches the GeoJSON and has >= 3 activities
 *   node scripts/preprocess.js --suggest    write a draft data/venues.config.json (10 venues, spread over districts)
 *   node scripts/preprocess.js              process the 10 venues listed in data/venues.config.json
 *
 * Options: --activities <file>  --venues <file>   (default: auto-detect inside data/raw/)
 *
 * Matching rule (from the specification): EN_VENUE in the activity feed is matched with
 * NameEN in the official Sports Centres GeoJSON; latitude/longitude come from the GeoJSON.
 */
const fs = require('fs');
const path = require('path');
const D = require('./lib/dataset');

const ROOT = path.join(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'data', 'raw');
const CONFIG_FILE = path.join(ROOT, 'data', 'venues.config.json');
const OUT_FILE = path.join(ROOT, 'data', 'processed.json');
const PRESENTER = 'Leisure and Cultural Services Department';
const REQUIRED_VENUES = 10;
const MIN_EVENTS = 3;

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

function fail(msg) {
  console.error(`\n[preprocess] ERROR: ${msg}\n`);
  process.exit(1);
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));
  } catch (err) {
    fail(`Cannot read ${path.relative(ROOT, file)}: ${err.message}`);
  }
}

/** Auto-detect the two raw files: the GeoJSON has "features", the activity feed has EN_VENUE. */
function detectFiles() {
  let activities = option('--activities');
  let venues = option('--venues');
  if (activities && venues) return { activities: path.resolve(activities), venues: path.resolve(venues) };
  if (!fs.existsSync(RAW_DIR)) fail('Folder data/raw/ not found.');
  const files = fs.readdirSync(RAW_DIR).filter((f) => /\.(geo)?json$/i.test(f));
  for (const f of files) {
    const full = path.join(RAW_DIR, f);
    const json = readJson(full);
    if (!venues && json && Array.isArray(json.features)) venues = full;
    else if (!activities && D.findRecords(json).some((r) => D.pick(r, 'EN_VENUE'))) activities = full;
  }
  if (!activities) fail('Activity JSON not found in data/raw/ (see data/raw/README.txt).');
  if (!venues) fail('Sports Centres GeoJSON not found in data/raw/ (see data/raw/README.txt).');
  return { activities, venues };
}

function loadData() {
  const files = detectFiles();
  console.log(`[preprocess] activities: ${path.relative(ROOT, files.activities)}`);
  console.log(`[preprocess] venues:     ${path.relative(ROOT, files.venues)}`);

  const rawActivities = D.findRecords(readJson(files.activities));
  const geo = readJson(files.venues);
  const venues = (geo.features || []).map(D.readVenueFeature).filter(Boolean);
  const venueByNorm = new Map(venues.map((v) => [D.normName(v.name), v]));

  // de-duplicate activities by ACTIVITY_NO (or title+venue+date when missing)
  const seen = new Set();
  const activities = [];
  for (const r of rawActivities) {
    const a = D.readActivity(r);
    if (!a.title || !a.venueName) continue;
    const key = a.activityNo || `${a.title}|${a.venueName}|${a.startDate}|${a.startTime}`;
    if (seen.has(key)) continue;
    seen.add(key);
    activities.push(a);
  }

  // group activities by matched venue
  const byVenue = new Map(); // geo venue name -> { venue, activities[] , feedNames:Set }
  const unmatched = new Map(); // EN_VENUE -> count
  for (const a of activities) {
    const v = venueByNorm.get(D.normName(a.venueName));
    if (!v) {
      unmatched.set(a.venueName, (unmatched.get(a.venueName) || 0) + 1);
      continue;
    }
    if (!byVenue.has(v.name)) byVenue.set(v.name, { venue: v, activities: [], feedNames: new Set() });
    const g = byVenue.get(v.name);
    g.activities.push(a);
    g.feedNames.add(a.venueName);
  }

  console.log(
    `[preprocess] ${rawActivities.length} activity records, ${activities.length} unique; ` +
      `${venues.length} venues in GeoJSON; ${byVenue.size} venues matched; ${unmatched.size} feed venue names unmatched.`
  );
  return { byVenue, unmatched };
}

/** District of a venue: from the GeoJSON, else the most common EN_DISTRICT of its activities. */
function districtOf(group) {
  if (group.venue.district) return group.venue.district;
  const counts = {};
  for (const a of group.activities) if (a.district) counts[a.district] = (counts[a.district] || 0) + 1;
  return Object.entries(counts).sort((x, y) => y[1] - x[1])[0]?.[0] || 'Unknown';
}

function candidates(byVenue) {
  return [...byVenue.values()]
    .filter((g) => g.activities.length >= MIN_EVENTS && g.venue.latitude !== null)
    .map((g) => ({ name: g.venue.name, district: districtOf(g), activities: g.activities.length }))
    .sort((a, b) => b.activities - a.activities || a.name.localeCompare(b.name));
}

function printCandidates(list) {
  console.log(`\nVenues with >= ${MIN_EVENTS} activities and coordinates (${list.length}):\n`);
  list.forEach((c, i) => {
    console.log(`${String(i + 1).padStart(3)}. ${c.name.padEnd(48)} ${c.district.padEnd(20)} ${c.activities} activities`);
  });
  console.log('');
}

function suggest(list) {
  // one venue per district first (busiest first), then fill up by activity count
  const picked = [];
  const districts = new Set();
  for (const c of list) {
    if (picked.length >= REQUIRED_VENUES) break;
    if (!districts.has(c.district)) {
      picked.push(c);
      districts.add(c.district);
    }
  }
  for (const c of list) {
    if (picked.length >= REQUIRED_VENUES) break;
    if (!picked.includes(c)) picked.push(c);
  }
  return picked.map((c) => c.name);
}

function main() {
  const { byVenue, unmatched } = loadData();
  const list = candidates(byVenue);

  if (flag('--list')) {
    printCandidates(list);
    if (unmatched.size) {
      console.log('Feed venue names (EN_VENUE) with no exact NameEN match in the GeoJSON (top 15):');
      [...unmatched.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15)
        .forEach(([n, c]) => console.log(`   - ${n} (${c})`));
    }
    return;
  }

  if (flag('--suggest')) {
    if (list.length < REQUIRED_VENUES) fail(`Only ${list.length} venues qualify; ${REQUIRED_VENUES} are needed.`);
    const names = suggest(list);
    fs.writeFileSync(
      CONFIG_FILE,
      JSON.stringify(
        {
          note: 'The 10 venues shown in the app. Edit this list by hand (names must match NameEN), then run "npm run setup".',
          venues: names,
        },
        null,
        2
      ) + '\n'
    );
    console.log(`\n[preprocess] Wrote ${path.relative(ROOT, CONFIG_FILE)} with:`);
    names.forEach((n, i) => console.log(`   ${i + 1}. ${n}`));
    console.log('\nReview/edit it, then run:  npm run setup\n');
    return;
  }

  if (!fs.existsSync(CONFIG_FILE)) {
    fail('data/venues.config.json not found. Run "npm run venues:list" and "npm run venues:suggest" first.');
  }
  const chosen = readJson(CONFIG_FILE).venues || [];
  if (chosen.length !== REQUIRED_VENUES) fail(`venues.config.json must list exactly ${REQUIRED_VENUES} venues (found ${chosen.length}).`);

  const locations = [];
  const events = [];
  let generated = 0;
  const groups = new Map([...byVenue.values()].map((g) => [D.normName(g.venue.name), g]));
  for (const name of chosen) {
    const g = groups.get(D.normName(name));
    if (!g) fail(`"${name}" does not match any NameEN in the GeoJSON with activities.`);
    if (g.activities.length < MIN_EVENTS) fail(`"${name}" has only ${g.activities.length} activities (need >= ${MIN_EVENTS}).`);
    if (g.venue.latitude === null) fail(`"${name}" has no usable coordinates in the GeoJSON.`);
    locations.push({
      name: g.venue.name,
      district: districtOf(g),
      latitude: g.venue.latitude,
      longitude: g.venue.longitude,
      address: g.venue.address,
      phone: g.venue.phone,
      sourceVenueName: [...g.feedNames][0],
    });
    for (const a of g.activities) {
      const description = a.notes || D.buildDescription(a);
      if (!a.notes) generated += 1;
      events.push({
        activityNo: a.activityNo,
        title: a.title,
        venueName: g.venue.name,
        activityType: a.activityType,
        startDate: a.startDate,
        endDate: a.endDate,
        days: a.days,
        startTime: a.startTime,
        endTime: a.endTime,
        description,
        descriptionGenerated: !a.notes,
        presenter: PRESENTER, // the feed has no event-level presenter field
        targetGroup: a.targetGroup,
        minAge: a.minAge,
        maxAge: a.maxAge,
        fee: a.fee,
        quota: a.quota,
        placesLeft: a.placesLeft,
        enrolMethod: a.enrolMethod,
        url: a.url,
      });
    }
  }

  const out = {
    generatedAt: new Date().toISOString(),
    source:
      'LCSD Community Recreation and Sports Programmes (English feed) + LCSD Sports Centres GeoJSON, via data.gov.hk',
    locations,
    events,
  };
  fs.writeFileSync(OUT_FILE, JSON.stringify(out, null, 2) + '\n');
  console.log(`\n[preprocess] ${locations.length} locations, ${events.length} events -> ${path.relative(ROOT, OUT_FILE)}`);
  console.log(`[preprocess] ${generated} descriptions were built from activity fields (EN_NOTES empty).`);
  locations.forEach((l) =>
    console.log(`   - ${l.name} (${l.district}) ${events.filter((e) => e.venueName === l.name).length} events`)
  );
  console.log('');
}

main();
