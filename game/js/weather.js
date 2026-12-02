// Weather: a three-day forecast, rain that waters every bed, sun and heat that dry the soil.

import { WEATHER } from './config.js';

export function rollWeather(rng) {
  let x = rng();
  for (const [key, w] of Object.entries(WEATHER)) {
    if ((x -= w.chance) < 0) return key;
  }
  return 'sun';
}

export function makeForecast(rng, n = 4) {
  const list = [];
  for (let i = 0; i < n; i++) list.push(rollWeather(rng));
  return list;
}

export function nextForecast(state) {
  state.forecast.shift();
  state.forecast.push(rollWeather(state.rng));
}

// The day's weather acts on the soil at nightfall.
export function applyWeather(garden, key) {
  const w = WEATHER[key];
  for (const t of garden.tiles) {
    if (key === 'rain') t.moisture = 1;
    else t.moisture = Math.max(0, t.moisture - w.dry);
  }
}
