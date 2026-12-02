// The game state and what each input does to it: title → gardening days → season's end.

import { START_MONEY, CROP_ORDER } from './config.js';
import { makeRng } from './rng.js';
import { makeGarden, tileAt } from './garden.js';
import { makeInventory, cycleSeed } from './inventory.js';
import { makeForecast } from './weather.js';
import { useTool, TOOLS } from './tools.js';
import { buySeed, sellAll } from './market.js';
import { endDay } from './day.js';
import { updateEffects, popText } from './effects.js';

export function makeState(sfx, seed = 1) {
  const rng = makeRng(seed);
  return {
    mode: 'title', t: 0, sfx,
    rng, fxRng: makeRng(seed + 99),
    day: 1, season: 0, money: START_MONEY, earned: 0,
    garden: makeGarden(), inv: makeInventory(),
    forecast: makeForecast(rng), history: [],
    tool: 'can', mouse: { x: -1, y: -1 }, hoverTile: null,
    fx: [], buttons: [], report: null, reportT: 0, nightFx: 0, growAnim: 0,
    stats: { sown: 0, picked: 0 }, seasonResults: [],
  };
}

export function act(state, action) {
  if (action.tool) state.tool = action.tool;
  else if (action.seed) { state.inv.selectedSeed = action.seed; state.tool = 'seeds'; }
  else if (action.buy) {
    const r = buySeed(state, action.buy, 1);
    popText(state, 1072, 548, r.msg, r.ok ? '#2d6a1f' : '#c0392b');
    if (r.ok) { state.tool = 'seeds'; state.sfx.coins(); } else state.sfx.nope();
  } else if (action.sell) {
    const r = sellAll(state);
    if (r.count) { popText(state, 1060, 560, `Sold ${r.count} for $${r.total}`, '#2d6a1f'); state.sfx.coins(); }
  } else if (action.endDay) sleep(state);
}

export function sleep(state) {
  const r = endDay(state);
  state.nightFx = 1.2;
  state.reportT = 4;
  state.sfx.night();
  if (r.seasonEnd) state.mode = 'season';
}

export function click(state, x, y) {
  state.sfx.unlock();
  if (state.mode === 'title') { state.mode = 'play'; return; }
  if (state.mode === 'season') { state.mode = 'play'; return; }
  for (const b of state.buttons) {
    if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) {
      if (b.enabled) act(state, b.action);
      return;
    }
  }
  useTool(state, x, y);
}

export function key(state, code) {
  if (state.mode !== 'play') {
    if (code === 'Enter' || code === 'Space') { state.sfx.unlock(); state.mode = 'play'; }
    return;
  }
  const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code);
  if (n >= 0) state.tool = TOOLS[n];
  else if (code === 'KeyQ') { cycleSeed(state.inv, -1); state.tool = 'seeds'; }
  else if (code === 'KeyE') { cycleSeed(state.inv, 1); state.tool = 'seeds'; }
  else if (code === 'KeyN' || code === 'Enter') sleep(state);
  else if (code === 'KeyS') act(state, { sell: true });
  else if (code === 'KeyB') act(state, { buy: state.inv.selectedSeed });
  else if (code === 'KeyM') state.sfx.toggleMute();
}

export function hover(state, x, y) {
  state.mouse.x = x;
  state.mouse.y = y;
  state.hoverTile = state.mode === 'play' ? tileAt(state.garden, x, y) : null;
}

export function update(state, dt) {
  state.t += dt;
  state.nightFx = Math.max(0, state.nightFx - dt);
  state.reportT = Math.max(0, state.reportT - dt * (state.nightFx > 0 ? 0 : 1));
  state.growAnim = Math.max(0, state.growAnim - dt * (state.nightFx > 0 ? 0 : 1.2));
  updateEffects(state, dt);
}

export function seedsOwned(state) {
  return CROP_ORDER.reduce((n, k) => n + state.inv.seeds[k], 0);
}
