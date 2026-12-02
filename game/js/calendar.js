// The season calendar: day numbers, fair days and what each fair pays double for.

import { SEASON_DAYS, FAIR_DAYS, SEASONS, CROPS } from './config.js';

const FAIR_CROPS = [
  ['lettuce', 'carrot'],
  ['sunflower', 'pumpkin'],
  ['carrot', 'pumpkin'],
];

export function fairCrop(season, day) {
  const i = FAIR_DAYS.indexOf(day);
  return i < 0 ? null : FAIR_CROPS[season % FAIR_CROPS.length][i];
}

export function nextFair(season, day) {
  for (const d of FAIR_DAYS) if (d >= day) return { day: d, crop: fairCrop(season, d) };
  return null;
}

export function seasonName(season) {
  return SEASONS[season % SEASONS.length];
}

export function daysRemaining(day) {
  return SEASON_DAYS - day + 1;
}

// The last day a crop can be sown and still ripen before the season ends (well watered, average soil).
export function lastSowingDay(type) {
  return SEASON_DAYS - Math.ceil(CROPS[type].days / 0.97);
}
