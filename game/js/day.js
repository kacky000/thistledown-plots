// Ending a day: weather acts, every crop grows or thirsts, the calendar turns, seasons change.

import { SEASON_DAYS, SEASON_GOALS, CAN_SIZE } from './config.js';
import { growOvernight } from './crops.js';
import { applyWeather, nextForecast } from './weather.js';
import { seasonName } from './calendar.js';

export function endDay(state) {
  const report = { day: state.day, season: state.season, weather: state.forecast[0], grew: 0, ripened: 0, wilted: 0, thirsty: 0, frost: 0 };
  // Crops drink tonight from what the soil holds now, then the day's weather dries or soaks it.
  if (state.forecast[0] === 'rain') for (const t of state.garden.tiles) t.moisture = 1;
  for (const t of state.garden.tiles) {
    const r = growOvernight(t, state.season);
    if (r === 'grew') report.grew++;
    else if (r === 'ripened') { report.grew++; report.ripened++; }
    else if (r === 'wilted') report.wilted++;
    else if (r === 'thirsty') report.thirsty++;
  }
  applyWeather(state.garden, state.forecast[0]);
  state.history.push({ day: state.day, weather: state.forecast[0] });
  nextForecast(state);
  state.inv.can = CAN_SIZE;
  state.day += 1;
  state.growAnim = 1;

  if (state.day > SEASON_DAYS) {
    report.seasonEnd = {
      name: seasonName(state.season),
      earned: state.earned,
      goal: SEASON_GOALS[state.season % SEASON_GOALS.length],
    };
    state.seasonResults.push(report.seasonEnd);
    state.season += 1;
    state.day = 1;
    state.earned = 0;
    state.history = [];
    for (const t of state.garden.tiles) {
      const r = growOvernight(t, state.season);
      if (r === 'frost') report.frost++;
    }
  }
  state.report = report;
  return report;
}
