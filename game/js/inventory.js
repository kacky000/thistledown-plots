// The satchel: seed packets, the harvest basket, compost and the watering can.

import { CROP_ORDER, CAN_SIZE } from './config.js';

export function makeInventory() {
  const seeds = {}, harvest = {};
  for (const k of CROP_ORDER) { seeds[k] = 0; harvest[k] = 0; }
  seeds.radish = 6;
  seeds.lettuce = 4;
  seeds.carrot = 2;
  return { seeds, harvest, compost: 2, can: CAN_SIZE, selectedSeed: 'radish' };
}

export function cycleSeed(inv, dir) {
  const owned = CROP_ORDER.filter((k) => inv.seeds[k] > 0);
  const list = owned.length ? owned : CROP_ORDER;
  const i = list.indexOf(inv.selectedSeed);
  inv.selectedSeed = list[(i + dir + list.length) % list.length];
}

export function basketCount(inv) {
  return CROP_ORDER.reduce((n, k) => n + inv.harvest[k], 0);
}
