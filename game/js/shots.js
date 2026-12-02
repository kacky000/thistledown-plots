// Screenshot scenes, played with the real rules: sow, water, sleep and pick through scripted days.

import { makeState, sleep, act } from './game.js';
import { useTool } from './tools.js';
import { TILE } from './config.js';

function at(state, i) {
  const t = state.garden.tiles[i];
  return [t.x + TILE / 2, t.y + TILE / 2];
}

function sow(state, type, tiles) {
  state.inv.seeds[type] += tiles.length;
  state.inv.selectedSeed = type;
  state.tool = 'seeds';
  for (const i of tiles) useTool(state, ...at(state, i));
}

function waterAll(state) {
  state.tool = 'can';
  for (let i = 0; i < state.garden.tiles.length; i++) {
    const t = state.garden.tiles[i];
    if (t.crop && t.moisture < 0.3) { if (state.inv.can === 0) state.inv.can = 12; useTool(state, ...at(state, i)); }
  }
}

function days(state, n) {
  for (let d = 0; d < n; d++) { waterAll(state); sleep(state); }
}

// A spring garden ten days in: crops sown on different days, so every stage shows at once.
function springGarden(state) {
  state.mode = 'play';
  state.money = 400;
  sow(state, 'carrot', [0, 1, 4, 5]);
  sow(state, 'strawberry', [12, 13, 16, 17]);
  days(state, 3);
  sow(state, 'lettuce', [2, 3, 6]);
  sow(state, 'radish', [24, 25, 28, 29]);
  days(state, 3);
  sow(state, 'radish', [36, 37, 40, 41]);
  sow(state, 'lettuce', [26, 27, 30]);
  days(state, 2);
  sow(state, 'carrot', [8, 9, 10, 11]);
  sow(state, 'radish', [44, 45]);
  days(state, 1);
  state.tool = 'hands';
  for (const i of [24, 25]) useTool(state, ...at(state, i));
  state.money = 186;
  state.earned = 142;
  state.fx = [];
}

export const SCENES = {
  cover(state) {
    springGarden(state);
    sleep(state);
    state.nightFx = 0; state.reportT = 0; state.growAnim = 0;
    // leave the newest radish dry so the can has something to water
    const dry = state.garden.tiles[47];
    state.tool = 'can';
    state.inv.can = 8;
    const [x, y] = at(state, 47);
    dry.moisture = 0.1;
    state.mouse = { x: x + 6, y: y - 10 };
    state.hoverTile = dry;
    useTool(state, x, y);
    state.fx = state.fx.filter((f) => f.kind !== 'text');
    for (const f of state.fx) { f.x += f.vx * 0.12; f.y += f.vy * 0.12; }
    state.hoverTile = null;
  },
  dawn(state) {
    springGarden(state);
    state.mouse = { x: -1, y: -1 };
    sleep(state);
    state.nightFx = 0.15;
    state.reportT = 3;
    state.growAnim = 0.5;
  },
  harvest(state) {
    springGarden(state);
    days(state, 4);
    state.nightFx = 0; state.reportT = 0; state.growAnim = 0;
    state.tool = 'hands';
    for (let i = 0; i < 18; i++) {
      const t = state.garden.tiles[i];
      if (t.crop && t.crop.stage === 4 && i % 3 !== 0) useTool(state, ...at(state, i));
    }
    const t = state.garden.tiles.findIndex((x) => x.crop && x.crop.stage === 4);
    if (t >= 0) { const [x, y] = at(state, t); state.mouse = { x: x + 4, y: y + 4 }; state.hoverTile = state.garden.tiles[t]; }
    const texts = state.fx.filter((f) => f.kind === 'text');
    state.fx = state.fx.filter((f) => f.kind !== 'text' && f.life > 0.45);
    if (texts.length) state.fx.push(texts[texts.length - 1]);
    act(state, { buy: 'carrot' });
  },
  season(state) {
    springGarden(state);
    while (state.mode !== 'season') {
      state.tool = 'hands';
      state.garden.tiles.forEach((t, i) => { if (t.crop && (t.crop.stage === 4 || t.crop.dead)) useTool(state, ...at(state, i)); });
      act(state, { sell: true });
      const empty = state.garden.tiles.map((t, i) => (t.crop ? -1 : i)).filter((i) => i >= 0);
      if (state.day <= 22) sow(state, state.day % 2 ? 'radish' : 'carrot', empty.slice(0, 6));
      days(state, 1);
    }
    state.nightFx = 0;
    state.fx = [];
  },
};

export function runShot(name, sfx) {
  const state = makeState(sfx, 2026);
  (SCENES[name] || SCENES.cover)(state);
  return state;
}
