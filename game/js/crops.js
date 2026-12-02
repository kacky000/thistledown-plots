// Crop life: planting, overnight growth from water and soil, stages, wilting and picking.

import { CROPS } from './config.js';

export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Budding', 'Ripe'];

export function plantCrop(type, day) {
  return { type, growth: 0, stage: 0, dryNights: 0, dead: false, plantedOn: day, picks: 0, grewTonight: false, prevStage: 0 };
}

export function stageFor(growth, days) {
  const f = growth / days;
  if (f >= 1) return 4;
  if (f >= 0.7) return 3;
  if (f >= 0.4) return 2;
  if (f >= 0.15) return 1;
  return 0;
}

export function inSeason(type, season) {
  return CROPS[type].seasons.includes(season);
}

// One night passes for one tile. Returns what happened, for the morning report.
export function growOvernight(tile, season) {
  const crop = tile.crop;
  if (!crop || crop.dead) return 'none';
  const spec = CROPS[crop.type];
  crop.prevStage = crop.stage;
  crop.grewTonight = false;
  if (!inSeason(crop.type, season)) {
    crop.dead = true;
    return 'frost';
  }
  if (crop.stage === 4) return 'waiting';
  if (tile.moisture >= 0.3) {
    crop.dryNights = 0;
    const rate = 0.55 + 0.6 * tile.fertility;
    crop.growth = Math.min(spec.days, crop.growth + rate);
    crop.stage = stageFor(crop.growth, spec.days);
    crop.grewTonight = true;
    return crop.stage === 4 ? 'ripened' : 'grew';
  }
  crop.dryNights += 1;
  if (crop.dryNights >= 2) {
    crop.dead = true;
    return 'wilted';
  }
  return 'thirsty';
}

// Picking a ripe crop: one-shot crops leave the bed, regrowing crops drop back to Budding.
export function pick(tile) {
  const crop = tile.crop;
  const spec = CROPS[crop.type];
  tile.fertility = Math.max(0, tile.fertility - (spec.regrow ? 0.06 : 0.14));
  crop.picks += 1;
  if (spec.regrow) {
    crop.growth = spec.days - spec.regrow;
    crop.stage = stageFor(crop.growth, spec.days);
  } else {
    tile.crop = null;
  }
  return crop.type;
}

export function daysLeft(crop) {
  const spec = CROPS[crop.type];
  return Math.max(0, Math.ceil(spec.days - crop.growth));
}
