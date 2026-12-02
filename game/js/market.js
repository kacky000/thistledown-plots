// The market stall: buying seed packets and selling the basket, with fair-day prices.

import { CROPS, CROP_ORDER } from './config.js';
import { fairCrop } from './calendar.js';
import { inSeason } from './crops.js';

export function sellPrice(state, type) {
  const fair = fairCrop(state.season, state.day);
  return CROPS[type].sell * (fair === type ? 2 : 1);
}

export function buySeed(state, type, n = 1) {
  const spec = CROPS[type];
  if (!inSeason(type, state.season)) return { ok: false, msg: `${spec.name} won't sprout this season` };
  const afford = Math.min(n, Math.floor(state.money / spec.seed));
  if (afford <= 0) return { ok: false, msg: `Need $${spec.seed} for ${spec.name} seeds` };
  state.money -= afford * spec.seed;
  state.inv.seeds[type] += afford;
  state.inv.selectedSeed = type;
  return { ok: true, msg: `+${afford} ${spec.name} seed${afford > 1 ? 's' : ''}` };
}

export function sellAll(state) {
  let total = 0, count = 0;
  for (const k of CROP_ORDER) {
    const n = state.inv.harvest[k];
    if (!n) continue;
    total += n * sellPrice(state, k);
    count += n;
    state.inv.harvest[k] = 0;
  }
  state.money += total;
  state.earned += total;
  return { count, total };
}
