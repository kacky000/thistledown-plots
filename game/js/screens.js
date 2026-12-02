// Title card, the dawn report after each night, and the season's end.

import { W, H, PALETTE, CROPS } from './config.js';
import { weatherIcon, weatherName } from './render-ui.js';
import { seasonName } from './calendar.js';

function card(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(251,243,225,0.97)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
}

function t(ctx, s, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

export function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(35,48,31,0.55)';
  ctx.fillRect(0, 0, W, H);
  card(ctx, 290, 140, 700, 420);
  t(ctx, 'Thistledown Plots', W / 2, 220, 54, PALETTE.ink);
  t(ctx, 'Four raised beds, one season at a time.', W / 2, 262, 20, PALETTE.accent, 'center', 'italic');
  const rows = [
    'Buy seeds at the stall, sow them with the Seed bag.',
    'Water with the can: wet soil stays wet into tomorrow, sun dries it.',
    'Two dry nights and a crop wilts. Rain waters every bed.',
    'Quick radishes pay now; pumpkins pay big if you start them early.',
    'Fair days pay double for one crop. Watch the calendar.',
  ];
  rows.forEach((r, i) => t(ctx, r, W / 2, 312 + i * 30, 17, PALETTE.inkSoft, 'center', 'normal'));
  t(ctx, 'Click or press Enter to start · keys 1-4 tools, Q/E seeds, N end day', W / 2, 500, 16, PALETTE.ink);
}

export function drawDawnReport(ctx, state) {
  const r = state.report;
  if (!r || state.reportT <= 0) return;
  ctx.globalAlpha = Math.min(1, state.reportT);
  const x = 150, y = 300, w = 560, h = 92;
  card(ctx, x, y, w, h);
  weatherIcon(ctx, r.weather, x + 44, y + 46, 22);
  t(ctx, `Day ${r.day} ended · ${weatherName(r.weather)}`, x + 84, y + 34, 20, PALETTE.ink, 'left');
  const bits = [`${r.grew} grew`];
  if (r.ripened) bits.push(`${r.ripened} ripened`);
  if (r.thirsty) bits.push(`${r.thirsty} thirsty`);
  if (r.wilted) bits.push(`${r.wilted} wilted`);
  if (r.frost) bits.push(`${r.frost} lost to the season change`);
  t(ctx, bits.join(' · '), x + 84, y + 62, 17, r.wilted ? '#c0392b' : '#2d6a1f', 'left', 'normal');
  t(ctx, `Tomorrow: ${weatherName(state.forecast[0])}`, x + w - 16, y + 82, 13, PALETTE.inkSoft, 'right', 'normal');
  ctx.globalAlpha = 1;
}

export function drawNight(ctx, state) {
  if (state.nightFx <= 0) return;
  ctx.fillStyle = `rgba(18,22,48,${Math.min(0.85, state.nightFx * 0.85)})`;
  ctx.fillRect(0, 0, W, H);
  if (state.nightFx > 0.4) {
    ctx.fillStyle = '#fdf6d8';
    ctx.beginPath(); ctx.arc(640, 260, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(18,22,48,1)';
    ctx.beginPath(); ctx.arc(656, 250, 36, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawSeasonEnd(ctx, state) {
  const res = state.seasonResults[state.seasonResults.length - 1];
  if (!res) return;
  ctx.fillStyle = 'rgba(35,48,31,0.6)';
  ctx.fillRect(0, 0, W, H);
  card(ctx, 340, 150, 600, 400);
  t(ctx, `${res.name} is over`, W / 2, 220, 44, PALETTE.ink);
  t(ctx, 'SEASON SALES', W / 2, 280, 16, PALETTE.inkSoft);
  t(ctx, `$${res.earned}`, W / 2, 340, 60, res.earned >= res.goal ? '#2d6a1f' : PALETTE.accent);
  t(ctx, `goal $${res.goal} · ${res.earned >= res.goal ? 'MET ★' : 'missed'}`, W / 2, 378, 20, PALETTE.ink);
  t(ctx, `Crops sown ${state.stats.sown} · picked ${state.stats.picked}`, W / 2, 420, 17, PALETTE.inkSoft, 'center', 'normal');
  t(ctx, `${seasonName(state.season)} begins: out-of-season crops are lost.`, W / 2, 460, 17, PALETTE.inkSoft, 'center', 'italic');
  t(ctx, 'Click to continue', W / 2, 515, 20, PALETTE.accent);
}

export function cropName(k) {
  return CROPS[k].name;
}
