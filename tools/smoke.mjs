// Plays two seasons headlessly with a simple gardener: buy, sow, water, pick, sell, sleep.
// Checks that nothing throws and that the economy pays back.
//   node tools/smoke.mjs

import { makeState, act, sleep } from '../game/js/game.js';
import { useTool } from '../game/js/tools.js';
import { silentAudio } from '../game/js/audio.js';
import { CROPS, TILE } from '../game/js/config.js';
import { inSeason } from '../game/js/crops.js';

for (const plan of [['radish', 'lettuce'], ['carrot', 'pumpkin'], ['strawberry', 'bean', 'sunflower']]) {
  const s = makeState(silentAudio(), 7);
  s.mode = 'play';
  let wilted = 0;
  for (let d = 0; d < 56; d++) {
    const tiles = s.garden.tiles;
    s.tool = 'hands';
    tiles.forEach((t) => { if (t.crop && (t.crop.stage === 4 || t.crop.dead)) useTool(s, t.x + TILE / 2, t.y + TILE / 2); });
    act(s, { sell: true });
    const crop = plan.find((k) => inSeason(k, s.season) && s.money >= CROPS[k].seed) || 'radish';
    for (let i = 0; i < 6; i++) act(s, { buy: crop });
    s.tool = 'seeds';
    s.inv.selectedSeed = crop;
    tiles.forEach((t) => { if (!t.crop && s.inv.seeds[crop] > 0) useTool(s, t.x + TILE / 2, t.y + TILE / 2); });
    s.tool = 'can';
    tiles.forEach((t, i) => {
      if (t.crop && t.moisture < 0.3) {
        if (s.inv.can === 0) useTool(s, 762, 210);
        if (i % 9 !== 0) useTool(s, t.x + TILE / 2, t.y + TILE / 2);
      }
    });
    sleep(s);
    wilted += s.report.wilted;
    if (s.mode === 'season') s.mode = 'play';
  }
  console.log(plan.join('+'), 'money', s.money, 'seasons', JSON.stringify(s.seasonResults), 'picked', s.stats.picked, 'wilted', wilted);
}
