/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Extra feature: current weather at the Hong Kong Observatory station nearest to a venue.
 * The server fetches and caches the report; if it is unavailable the box is not shown.
 */
import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Weather } from '../types';
import { Icon } from './Icon';

export function WeatherBox({ locationId }: { locationId: string }) {
  const [weather, setWeather] = useState<Weather | null>(null);

  useEffect(() => {
    let alive = true;
    setWeather(null);
    api
      .weather(locationId)
      .then((r) => alive && setWeather(r.weather))
      .catch(() => alive && setWeather(null)); // no weather: leave the box out
    return () => {
      alive = false;
    };
  }, [locationId]);

  if (!weather) return null;
  const at = weather.updatedAt ? new Date(weather.updatedAt) : null;
  const time = at && !Number.isNaN(at.getTime()) ? at.toLocaleTimeString('en-HK', { hour: '2-digit', minute: '2-digit' }) : '';
  return (
    <section className="card weather" aria-labelledby="weather-h">
      <h2 id="weather-h" className="sr-only">
        Weather near this venue
      </h2>
      <div className="weather-now">
        <span className="weather-temp">{Math.round(weather.temperature)}°C</span>
        <span className="weather-what">
          <strong>{weather.condition || 'Current weather'}</strong>
          {weather.humidity !== null && <span>Humidity {weather.humidity}%</span>}
        </span>
      </div>
      <p className="weather-station">
        {weather.station} station, the nearest to this venue.
      </p>
      {weather.warnings.length ? (
        <ul className="weather-warnings">
          {weather.warnings.map((w, i) => (
            <li key={i}>
              <Icon name="alert" size={15} /> {w}
            </li>
          ))}
        </ul>
      ) : (
        <p className="weather-ok">No weather warnings in force.</p>
      )}
      <p className="weather-source">Hong Kong Observatory{time ? `, ${time}` : ''}</p>
    </section>
  );
}
