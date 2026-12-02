// What a click does with the tool in hand: water, sow, pick, compost, or refill at the well.

import { CROPS, CAN_SIZE, WELL, COMPOST_BIN } from './config.js';
import { tileAt } from './garden.js';
import { plantCrop, pick, inSeason } from './crops.js';
import { splash, popText, sparkle } from './effects.js';

export const TOOLS = ['can', 'seeds', 'hands', 'compost'];
export const TOOL_NAMES = { can: 'Watering can', seeds: 'Seed bag', hands: 'Hands', compost: 'Compost' };

export function useTool(state, px, py) {
  const inv = state.inv;
  if (Math.hypot(px - WELL.x, py - WELL.y) < WELL.r + 10) {
    inv.can = CAN_SIZE;
    state.tool = 'can';
    splash(state, WELL.x, WELL.y, 14);
    popText(state, WELL.x, WELL.y - 60, 'Can full', '#2f7fc0');
    state.sfx.refill();
    return;
  }
  const b = COMPOST_BIN;
  if (px > b.x - b.w / 2 && px < b.x + b.w / 2 && py > b.y - b.h / 2 && py < b.y + b.h / 2) {
    state.tool = 'compost';
    return;
  }
  const tile = tileAt(state.garden, px, py);
  if (!tile) return;
  const cx = tile.x + 37, cy = tile.y + 37;
  const crop = tile.crop;

  if (state.tool === 'can') {
    if (inv.can <= 0) { popText(state, cx, cy - 30, 'Can empty: click the well', '#c0392b'); state.sfx.nope(); return; }
    inv.can -= 1;
    tile.moisture = 1;
    splash(state, cx, cy, 10);
    state.sfx.water();
    return;
  }
  if (state.tool === 'seeds') {
    const type = inv.selectedSeed;
    if (crop) { popText(state, cx, cy - 30, 'Bed spot taken', '#7a5a3a'); state.sfx.nope(); return; }
    if (inv.seeds[type] <= 0) { popText(state, cx, cy - 30, `No ${CROPS[type].name} seeds`, '#c0392b'); state.sfx.nope(); return; }
    if (!inSeason(type, state.season)) { popText(state, cx, cy - 30, 'Out of season', '#c0392b'); state.sfx.nope(); return; }
    inv.seeds[type] -= 1;
    tile.crop = plantCrop(type, state.day);
    sparkle(state, cx, cy, '#7a5a3a', 6);
    state.stats.sown++;
    state.sfx.sow();
    return;
  }
  if (state.tool === 'hands') {
    if (!crop) return;
    if (crop.dead) {
      tile.crop = null;
      inv.compost += 1;
      popText(state, cx, cy - 30, '+1 compost', '#6b4f2a');
      state.sfx.pull();
      return;
    }
    if (crop.stage < 4) { popText(state, cx, cy - 30, 'Not ripe yet', '#7a5a3a'); state.sfx.nope(); return; }
    const type = pick(tile);
    inv.harvest[type] += 1;
    state.stats.picked++;
    sparkle(state, cx, cy, CROPS[type].fruit, 12);
    popText(state, cx, cy - 34, `+1 ${CROPS[type].name}`, '#2d6a1f');
    state.sfx.pick();
    return;
  }
  if (state.tool === 'compost') {
    if (inv.compost <= 0) { popText(state, cx, cy - 30, 'No compost', '#c0392b'); state.sfx.nope(); return; }
    inv.compost -= 1;
    tile.fertility = Math.min(1, tile.fertility + 0.4);
    sparkle(state, cx, cy, '#5a3a20', 10);
    popText(state, cx, cy - 30, 'Soil enriched', '#6b4f2a');
    state.sfx.sow();
  }
}
