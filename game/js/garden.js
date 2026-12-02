// The beds and their soil tiles: where each tile is, and how wet and rich its soil is.

import { BEDS, TILE } from './config.js';

export function makeGarden() {
  const tiles = [];
  BEDS.forEach((bed, b) => {
    for (let r = 0; r < bed.rows; r++) {
      for (let c = 0; c < bed.cols; c++) {
        tiles.push({
          bed: b, col: c, row: r,
          x: bed.x + c * TILE, y: bed.y + r * TILE,
          moisture: 0.2, fertility: 0.7,
          crop: null,
        });
      }
    }
  });
  return { tiles };
}

export function tileAt(garden, px, py) {
  for (const t of garden.tiles) {
    if (px >= t.x && px < t.x + TILE && py >= t.y && py < t.y + TILE) return t;
  }
  return null;
}

export function isWet(tile) {
  return tile.moisture >= 0.3;
}
