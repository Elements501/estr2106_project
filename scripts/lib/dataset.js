/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Pure helper functions for pre-processing the two LCSD datasets:
 *   - Community Recreation and Sports Programmes (activity JSON, English feed)
 *   - Sports Centres location data (GeoJSON)
 * Field names follow the official data dictionaries. Lookups are case-insensitive and
 * accept a few spelling variants so the script survives minor format changes.
 */

/** Get the first non-empty property among candidate keys (case-insensitive). */
function pick(obj, ...keys) {
  if (!obj) return undefined;
  const lower = {};
  for (const k of Object.keys(obj)) lower[k.toLowerCase()] = obj[k];
  for (const key of keys) {
    const v = lower[key.toLowerCase()];
    if (v !== undefined && v !== null && String(v).trim() !== '') return v;
  }
  return undefined;
}

const text = (v) => (v === undefined || v === null ? '' : String(v).replace(/\s+/g, ' ').trim());

function toNumber(v) {
  if (v === undefined || v === null || String(v).trim() === '') return null;
  const n = Number(String(v).replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? n : null;
}

/** Normalise a venue name for matching: case, whitespace and punctuation-insensitive. */
function normName(s) {
  return text(s)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Find the array of records in a JSON file whatever the wrapper object looks like. */
function findRecords(json) {
  if (Array.isArray(json)) return json;
  if (json && typeof json === 'object') {
    for (const v of Object.values(json)) {
      if (Array.isArray(v) && v.length && typeof v[0] === 'object') return v;
    }
    for (const v of Object.values(json)) {
      const found = v && typeof v === 'object' ? findRecords(v) : null;
      if (found && found.length) return found;
    }
  }
  return [];
}

/* ------------------------- coordinates ------------------------- */

/** Parse "22.2805", 22.28 or degree-minute-second strings like "22-17-5" / "22°17'5\"". */
function parseCoord(v) {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v === 'number') return v;
  const s = String(v).trim();
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  const parts = s.match(/\d+(\.\d+)?/g);
  if (!parts) return null;
  const [d, m = 0, sec = 0] = parts.map(Number);
  return d + m / 60 + sec / 3600;
}

/**
 * Hong Kong 1980 Grid (EPSG:2326) -> WGS84, used only when a GeoJSON file
 * stores projected coordinates instead of latitude/longitude.
 * Inverse Transverse Mercator on the International 1924 ellipsoid, then the
 * Lands Department's HK80 -> WGS84 datum shift (-5.5" lat, +8.8" lon).
 */
function hk80ToWgs84(easting, northing) {
  const a = 6378388;
  const f = 1 / 297;
  const e2 = 2 * f - f * f;
  const k0 = 1;
  const lat0 = ((22 + 18 / 60 + 43.68 / 3600) * Math.PI) / 180;
  const lon0 = ((114 + 10 / 60 + 42.8 / 3600) * Math.PI) / 180;
  const N0 = 819069.8;
  const E0 = 836694.05;
  const M = (phi) =>
    a *
    ((1 - e2 / 4 - (3 * e2 * e2) / 64 - (5 * e2 ** 3) / 256) * phi -
      ((3 * e2) / 8 + (3 * e2 * e2) / 32 + (45 * e2 ** 3) / 1024) * Math.sin(2 * phi) +
      ((15 * e2 * e2) / 256 + (45 * e2 ** 3) / 1024) * Math.sin(4 * phi) -
      ((35 * e2 ** 3) / 3072) * Math.sin(6 * phi));
  const m = M(lat0) + (northing - N0) / k0;
  const mu = m / (a * (1 - e2 / 4 - (3 * e2 * e2) / 64 - (5 * e2 ** 3) / 256));
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const phi1 =
    mu +
    ((3 * e1) / 2 - (27 * e1 ** 3) / 32) * Math.sin(2 * mu) +
    ((21 * e1 * e1) / 16 - (55 * e1 ** 4) / 32) * Math.sin(4 * mu) +
    ((151 * e1 ** 3) / 96) * Math.sin(6 * mu);
  const ep2 = e2 / (1 - e2);
  const C1 = ep2 * Math.cos(phi1) ** 2;
  const T1 = Math.tan(phi1) ** 2;
  const N1 = a / Math.sqrt(1 - e2 * Math.sin(phi1) ** 2);
  const R1 = (a * (1 - e2)) / (1 - e2 * Math.sin(phi1) ** 2) ** 1.5;
  const D = (easting - E0) / (N1 * k0);
  const lat =
    phi1 -
    ((N1 * Math.tan(phi1)) / R1) *
      ((D * D) / 2 - ((5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * ep2) * D ** 4) / 24);
  const lon = lon0 + (D - ((1 + 2 * T1 + C1) * D ** 3) / 6) / Math.cos(phi1);
  return {
    latitude: (lat * 180) / Math.PI - 5.5 / 3600,
    longitude: (lon * 180) / Math.PI + 8.8 / 3600,
  };
}

/** Extract { latitude, longitude } from a GeoJSON feature. Properties win over geometry. */
function featureCoords(feature) {
  const p = feature.properties || {};
  let lat = parseCoord(pick(p, 'Latitude', 'LATITUDE', 'Lat', 'Latitude_WGS84'));
  let lng = parseCoord(pick(p, 'Longitude', 'LONGITUDE', 'Lng', 'Lon', 'Longitude_WGS84'));
  if (lat !== null && lng !== null && isInHongKong(lat, lng)) return { latitude: lat, longitude: lng };

  const g = feature.geometry;
  let coords = g && g.coordinates;
  while (Array.isArray(coords) && Array.isArray(coords[0])) coords = coords[0]; // first point of any geometry
  if (Array.isArray(coords) && coords.length >= 2) {
    const [x, y] = coords.map(Number);
    if (Math.abs(x) <= 180 && Math.abs(y) <= 90) {
      lng = x;
      lat = y;
    } else {
      ({ latitude: lat, longitude: lng } = hk80ToWgs84(x, y));
    }
    if (isInHongKong(lat, lng)) return { latitude: lat, longitude: lng };
  }
  return null;
}

const isInHongKong = (lat, lng) => lat > 22.1 && lat < 22.6 && lng > 113.8 && lng < 114.5;

const round6 = (n) => Math.round(n * 1e6) / 1e6;

/* ------------------------- venues (GeoJSON) ------------------------- */

function readVenueFeature(feature) {
  const p = feature.properties || {};
  const name = text(pick(p, 'NameEN', 'Name_en', 'NAME_EN', 'Name_EN', 'Facility_Name_EN', 'Name'));
  if (!name) return null;
  const coords = featureCoords(feature);
  return {
    name,
    district: text(pick(p, 'DistrictEN', 'District_en', 'DISTRICT_EN', 'District_EN', 'District')),
    address: text(pick(p, 'AddressEN', 'Address_en', 'ADDRESS_EN', 'Address_EN', 'Address')),
    phone: text(pick(p, 'Phone', 'Telephone', 'TEL', 'Tel', 'Enquiry_Number')),
    latitude: coords ? round6(coords.latitude) : null,
    longitude: coords ? round6(coords.longitude) : null,
  };
}

/* ------------------------- activities (JSON) ------------------------- */

function readActivity(r) {
  return {
    activityNo: text(pick(r, 'ACTIVITY_NO')),
    title: text(pick(r, 'EN_PGM_NAME')),
    activityType: text(pick(r, 'EN_ACT_TYPE_NAME')),
    district: text(pick(r, 'EN_DISTRICT')),
    venueName: text(pick(r, 'EN_VENUE')),
    startDate: text(pick(r, 'PGM_START_DATE')).slice(0, 10),
    endDate: text(pick(r, 'PGM_END_DATE')).slice(0, 10),
    days: text(pick(r, 'EN_DAY')),
    startTime: text(pick(r, 'PGM_START_TIME')).slice(0, 5),
    endTime: text(pick(r, 'PGM_END_TIME')).slice(0, 5),
    targetGroup: text(pick(r, 'EN_TARGET_GRP')),
    minAge: toNumber(pick(r, 'MIN_AGE')),
    maxAge: toNumber(pick(r, 'MAX_AGE')),
    fee: toNumber(pick(r, 'FEE')),
    quota: toNumber(pick(r, 'QUOTA')),
    placesLeft: toNumber(pick(r, 'PLACES_LEFT')),
    enrolMethod: text(pick(r, 'ENROL_METHOD')),
    notes: text(pick(r, 'EN_NOTES')),
    url: text(pick(r, 'EN_URL')),
  };
}

function formatAge(min, max) {
  if (min !== null && max !== null) return min === max ? `Age ${min}` : `Age ${min}-${max}`;
  if (min !== null) return `Age ${min} or above`;
  if (max !== null) return `Age ${max} or below`;
  return '';
}

function formatSchedule(a) {
  const parts = [];
  if (a.startDate && a.endDate && a.startDate !== a.endDate) parts.push(`${a.startDate} to ${a.endDate}`);
  else if (a.startDate) parts.push(a.startDate);
  if (a.days) parts.push(a.days);
  if (a.startTime && a.endTime) parts.push(`${a.startTime}-${a.endTime}`);
  else if (a.startTime) parts.push(`from ${a.startTime}`);
  return parts.join(', ');
}

/**
 * Build a short description from supported fields only (activity type, target group,
 * age, fee, schedule). Nothing is invented: a missing field is simply left out.
 */
function buildDescription(a) {
  const sentences = [];
  if (a.activityType && a.targetGroup) sentences.push(`${a.activityType} activity for ${a.targetGroup}.`);
  else if (a.activityType) sentences.push(`${a.activityType} activity.`);
  else if (a.targetGroup) sentences.push(`Activity for ${a.targetGroup}.`);
  const age = formatAge(a.minAge, a.maxAge);
  if (age) sentences.push(`${age}.`);
  if (a.fee !== null) sentences.push(a.fee === 0 ? 'Free of charge.' : `Fee: HK$${a.fee}.`);
  const schedule = formatSchedule(a);
  if (schedule) sentences.push(`Schedule: ${schedule}.`);
  return sentences.join(' ');
}

module.exports = {
  pick,
  text,
  normName,
  findRecords,
  parseCoord,
  hk80ToWgs84,
  featureCoords,
  readVenueFeature,
  readActivity,
  buildDescription,
  formatSchedule,
};
