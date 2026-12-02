// Draws one frame in layers: ground, beds and plants, props, interface, overlays, then the tool in hand.

import { drawGround, drawBeds, drawWell, drawCompostBin } from './render-garden.js';
import { drawPlant } from './render-plants.js';
import { drawCalendar, drawMarket, drawToolbar, drawCursor, drawTileCard } from './render-ui.js';
import { drawEffects } from './effects.js';
import { drawTitle, drawDawnReport, drawNight, drawSeasonEnd } from './screens.js';

export function drawFrame(ctx, state) {
  state.buttons = [];
  drawGround(ctx);
  drawBeds(ctx, state);
  for (const t of state.garden.tiles) drawPlant(ctx, t, state.growAnim);
  drawWell(ctx, state);
  drawCompostBin(ctx, state);
  drawCalendar(ctx, state);
  drawMarket(ctx, state);
  drawToolbar(ctx, state);
  drawEffects(ctx, state);
  drawNight(ctx, state);
  if (state.mode === 'play') {
    drawDawnReport(ctx, state);
    if (state.nightFx <= 0) drawTileCard(ctx, state);
  }
  if (state.mode === 'title') drawTitle(ctx);
  if (state.mode === 'season') drawSeasonEnd(ctx, state);
  if (state.mode === 'play') drawCursor(ctx, state);
}
