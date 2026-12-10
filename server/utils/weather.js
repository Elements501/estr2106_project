/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Extra feature: current weather near a venue, from the Hong Kong Observatory's open data
 * API ("rhrread": current weather report; free, no key). The server calls it, never the
 * browser, and caches the report for 10 minutes. If the call fails, the caller gets null and
 * the venue page simply leaves the weather box out.
 */
const URL = 'https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=rhrread&lang=en';
const TTL_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 5000;

// Approximate positions of the HKO temperature stations named in the report.
const STATIONS = {
  "King's Park": [22.3119, 114.1728],
  'Hong Kong Observatory': [22.3022, 114.1742],
  'Wong Chuk Hang': [22.2478, 114.1736],
  'Ta Kwu Ling': [22.5286, 114.1567],
  'Lau Fau Shan': [22.4689, 113.9836],
  'Tai Po': [22.4461, 114.1789],
  'Sha Tin': [22.4025, 114.21],
  'Tuen Mun': [22.3858, 113.9642],
  'Tseung Kwan O': [22.3158, 114.2556],
  'Sai Kung': [22.3756, 114.2744],
  'Cheung Chau': [22.2011, 114.0267],
  'Chek Lap Kok': [22.3094, 113.9219],
  'Tsing Yi': [22.3442, 114.11],
  'Shek Kong': [22.4361, 114.0847],
  'Tsuen Wan Ho Koon': [22.3836, 114.1078],
  'Tsuen Wan Shing Mun Valley': [22.3756, 114.1267],
  'Hong Kong Park': [22.2783, 114.1622],
  'Shau Kei Wan': [22.2817, 114.2361],
  'Kowloon City': [22.335, 114.1847],
  'Happy Valley': [22.2706, 114.1836],
  'Wong Tai Sin': [22.3394, 114.2053],
  Stanley: [22.2142, 114.2186],
  'Kwun Tong': [22.3186, 114.2247],
  'Sham Shui Po': [22.3358, 114.1369],
  'Kai Tak Runway Park': [22.3047, 114.2169],
  'Yuen Long Park': [22.4408, 114.0183],
  'Tai Mei Tuk': [22.4753, 114.2375],
};

// HKO weather icon codes -> words
const ICONS = {
  50: 'Sunny', 51: 'Sunny periods', 52: 'Sunny intervals', 53: 'Sunny periods with a few showers',
  54: 'Sunny intervals with showers', 60: 'Cloudy', 61: 'Overcast', 62: 'Light rain', 63: 'Rain',
  64: 'Heavy rain', 65: 'Thunderstorms', 70: 'Fine', 71: 'Fine', 72: 'Fine', 73: 'Fine', 74: 'Fine',
  75: 'Fine', 76: 'Mainly cloudy', 77: 'Mainly fine', 80: 'Windy', 81: 'Dry', 82: 'Humid', 83: 'Fog',
  84: 'Mist', 85: 'Haze', 90: 'Hot', 91: 'Warm', 92: 'Cool', 93: 'Cold',
};

let cache = { at: 0, report: null };
let pending = null;

async function fetchReport() {
  if (cache.report && Date.now() - cache.at < TTL_MS) return cache.report;
  if (pending) return pending;
  pending = (async () => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(URL, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HKO responded ${res.status}`);
      const report = await res.json();
      if (!report || !report.temperature || !Array.isArray(report.temperature.data)) throw new Error('Unexpected HKO report');
      cache = { at: Date.now(), report };
      return report;
    } finally {
      clearTimeout(timer);
      pending = null;
    }
  })();
  return pending;
}

const sq = (x) => x * x;

/** Weather at the station nearest to (lat, lng), or null when the report is unavailable. */
async function weatherNear(lat, lng) {
  let report;
  try {
    report = await fetchReport();
  } catch {
    return null;
  }
  let best = null;
  for (const t of report.temperature.data) {
    const pos = STATIONS[t.place];
    if (!pos || typeof t.value !== 'number') continue;
    // equirectangular distance is plenty at Hong Kong's scale
    const d = sq(pos[0] - lat) + sq((pos[1] - lng) * Math.cos((lat * Math.PI) / 180));
    if (!best || d < best.d) best = { d, place: t.place, value: t.value };
  }
  if (!best) return null;
  const humidity = report.humidity && Array.isArray(report.humidity.data) && report.humidity.data[0];
  const icon = Array.isArray(report.icon) ? report.icon[0] : null;
  const warnings = Array.isArray(report.warningMessage) ? report.warningMessage.filter((w) => typeof w === 'string' && w.trim()) : [];
  return {
    station: best.place,
    temperature: best.value,
    humidity: humidity && typeof humidity.value === 'number' ? humidity.value : null,
    condition: (icon && ICONS[icon]) || '',
    warnings,
    updatedAt: report.updateTime || (report.temperature && report.temperature.recordTime) || null,
  };
}

module.exports = { weatherNear };
