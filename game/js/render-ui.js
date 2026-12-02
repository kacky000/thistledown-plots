// The interface around the beds: season calendar on top, market stall on the right,
// tools with seed and harvest inventory along the bottom, and the tool in hand at the cursor.

import { W, CROPS, CROP_ORDER, SEASON_DAYS, SEASON_GOALS, PANEL, TOOLBAR_Y, PALETTE, CAN_SIZE, WEATHER } from './config.js';
import { fairCrop, nextFair, seasonName, lastSowingDay } from './calendar.js';
import { sellPrice } from './market.js';
import { inSeason, STAGE_NAMES, daysLeft } from './crops.js';
import { TOOLS, TOOL_NAMES } from './tools.js';
import { drawCropIcon } from './render-plants.js';
import { basketCount } from './inventory.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function txt(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function button(state, ctx, x, y, w, h, text, action, enabled = true, fill = PALETTE.accent) {
  rr(ctx, x, y, w, h, 7);
  ctx.fillStyle = enabled ? fill : '#b9a98c';
  ctx.fill();
  txt(ctx, text, x + w / 2, y + h / 2 + 5, 14, '#fffaf0', 'center');
  state.buttons.push({ x, y, w, h, action, enabled });
}

export function weatherIcon(ctx, key, x, y, r) {
  if (key === 'sun' || key === 'heat') {
    ctx.fillStyle = key === 'heat' ? '#e8542c' : '#f2b72a';
    ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); }
  } else {
    ctx.fillStyle = key === 'rain' ? '#7d8fa6' : '#c3cbd6';
    for (const [dx, dy, rr2] of [[-0.35, 0.1, 0.4], [0.15, -0.15, 0.5], [0.45, 0.15, 0.35]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr2 * r, 0, Math.PI * 2); ctx.fill(); }
    if (key === 'rain') { ctx.strokeStyle = '#3d8fd6'; ctx.lineWidth = 2; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * r * 0.4, y + r * 0.55); ctx.lineTo(x + i * r * 0.4 - 3, y + r * 0.95); ctx.stroke(); } }
  }
}

export function drawCalendar(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, W, 78);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 76, W, 3);
  txt(ctx, 'Thistledown Plots', 18, 28, 22, PALETTE.ink);
  txt(ctx, `${seasonName(state.season).toUpperCase()} · DAY ${state.day} / ${SEASON_DAYS}`, 18, 56, 17, PALETTE.accent);

  const x0 = 270, cw = 25;
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const x = x0 + (d - 1) * cw;
    const isToday = d === state.day;
    const fair = fairCrop(state.season, d);
    ctx.fillStyle = isToday ? PALETTE.accent : d < state.day ? '#e2d2ae' : '#fbf3e1';
    rr(ctx, x, 8, cw - 3, 60, 4); ctx.fill();
    if (fair) { ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; rr(ctx, x, 8, cw - 3, 60, 4); ctx.stroke(); }
    txt(ctx, String(d), x + (cw - 3) / 2, 24, 12, isToday ? '#fff' : PALETTE.inkSoft, 'center');
    const past = state.history.find((h) => h.day === d);
    const fIdx = d - state.day;
    if (past) weatherIcon(ctx, past.weather, x + (cw - 3) / 2, 44, 8);
    else if (fIdx >= 0 && fIdx < state.forecast.length) weatherIcon(ctx, state.forecast[fIdx], x + (cw - 3) / 2, 44, 9);
    if (fair) drawCropIcon(ctx, fair, x + (cw - 3) / 2, 52, 0.28);
  }
  const fair = nextFair(state.season, state.day);
  const goal = SEASON_GOALS[state.season % SEASON_GOALS.length];
  txt(ctx, `$${state.money}`, W - 18, 32, 26, '#2d6a1f', 'right');
  txt(ctx, `season sales $${state.earned} / goal $${goal}`, W - 18, 52, 13, PALETTE.inkSoft, 'right');
  if (fair) txt(ctx, `Fair day ${fair.day}: ${CROPS[fair.crop].name} ×2`, W - 18, 70, 13, '#a8701a', 'right');
}

export function drawMarket(ctx, state) {
  const p = PANEL;
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fillStyle = PALETTE.panel; ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 3; ctx.stroke();
  txt(ctx, 'MARKET STALL', p.x + 16, p.y + 28, 18, PALETTE.ink);
  txt(ctx, 'grow days · seed · sells', p.x + p.w - 16, p.y + 28, 12, PALETTE.inkSoft, 'right', 'normal');
  CROP_ORDER.forEach((k, i) => {
    const s = CROPS[k];
    const y = p.y + 42 + i * 56;
    const ok = inSeason(k, state.season);
    const fair = fairCrop(state.season, state.day) === k;
    ctx.globalAlpha = ok ? 1 : 0.45;
    ctx.fillStyle = state.inv.selectedSeed === k ? '#fff2c8' : 'rgba(255,255,255,0.35)';
    rr(ctx, p.x + 8, y, p.w - 16, 50, 8); ctx.fill();
    drawCropIcon(ctx, k, p.x + 34, y + 22, 0.55);
    txt(ctx, s.name, p.x + 62, y + 20, 15, PALETTE.ink);
    const sched = s.regrow ? `${s.days}d, then every ${s.regrow}d` : `${s.days} days`;
    txt(ctx, ok ? `${sched} · sow by day ${lastSowingDay(k)}` : 'out of season', p.x + 62, y + 39, 11, PALETTE.inkSoft, 'left', 'normal');
    txt(ctx, `$${s.seed}`, p.x + 248, y + 30, 14, PALETTE.ink, 'right');
    txt(ctx, `$${sellPrice(state, k)}`, p.x + 296, y + 30, 14, fair ? '#c0392b' : '#2d6a1f', 'right');
    ctx.globalAlpha = 1;
    button(state, ctx, p.x + p.w - 66, y + 12, 52, 26, `buy ${state.inv.seeds[k] || ''}`.trim(), { buy: k }, ok && state.money >= s.seed, '#5a8a3a');
  });
  const n = basketCount(state.inv);
  let value = 0;
  for (const k of CROP_ORDER) value += state.inv.harvest[k] * sellPrice(state, k);
  button(state, ctx, p.x + 16, p.y + p.h - 46, p.w - 32, 34, n ? `Sell basket: ${n} crops for $${value}` : 'Basket empty', { sell: true }, n > 0, '#b5651d');
}

export function drawToolbar(ctx, state) {
  const y = TOOLBAR_Y;
  ctx.fillStyle = 'rgba(243,230,200,0.96)';
  rr(ctx, 12, y, W - 24, 84, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 3; ctx.stroke();
  TOOLS.forEach((t, i) => {
    const x = 22 + i * 76;
    const sel = state.tool === t;
    ctx.fillStyle = sel ? '#fff2c8' : 'rgba(255,255,255,0.4)';
    rr(ctx, x, y + 8, 70, 68, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = PALETTE.accent; ctx.lineWidth = 3; ctx.stroke(); }
    drawToolIcon(ctx, t, x + 35, y + 38, state);
    txt(ctx, `${i + 1}`, x + 8, y + 24, 12, PALETTE.inkSoft);
    const sub = t === 'can' ? `${state.inv.can}/${CAN_SIZE}` : t === 'seeds' ? `${state.inv.seeds[state.inv.selectedSeed]}` : t === 'compost' ? `×${state.inv.compost}` : 'pick';
    txt(ctx, sub, x + 35, y + 72, 12, PALETTE.ink, 'center');
    state.buttons.push({ x, y: y + 8, w: 70, h: 68, action: { tool: t }, enabled: true });
  });
  txt(ctx, 'SEEDS  (Q/E)', 336, y + 22, 12, PALETTE.inkSoft);
  txt(ctx, 'HARVEST BASKET', 722, y + 22, 12, PALETTE.inkSoft);
  CROP_ORDER.forEach((k, i) => {
    const sx = 336 + i * 54;
    const sel = state.inv.selectedSeed === k;
    ctx.fillStyle = sel ? '#fff2c8' : 'rgba(255,255,255,0.35)';
    rr(ctx, sx, y + 28, 50, 50, 6); ctx.fill();
    if (sel) { ctx.strokeStyle = PALETTE.accent; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.globalAlpha = state.inv.seeds[k] ? 1 : 0.35;
    // a seed packet: paper with the crop on it
    ctx.fillStyle = '#efe0bd'; ctx.fillRect(sx + 12, y + 32, 26, 30);
    drawCropIcon(ctx, k, sx + 25, y + 42, 0.32);
    ctx.globalAlpha = 1;
    txt(ctx, `${state.inv.seeds[k]}`, sx + 25, y + 74, 12, PALETTE.ink, 'center');
    state.buttons.push({ x: sx, y: y + 28, w: 50, h: 50, action: { seed: k }, enabled: true });

    const hx = 722 + i * 54;
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    rr(ctx, hx, y + 28, 50, 50, 6); ctx.fill();
    ctx.globalAlpha = state.inv.harvest[k] ? 1 : 0.3;
    drawCropIcon(ctx, k, hx + 25, y + 40, 0.45);
    ctx.globalAlpha = 1;
    txt(ctx, `${state.inv.harvest[k]}`, hx + 25, y + 74, 13, state.inv.harvest[k] ? '#2d6a1f' : PALETTE.inkSoft, 'center');
  });
  button(state, ctx, W - 132, y + 14, 108, 56, '', { endDay: true }, true, '#3b4f7a');
  txt(ctx, 'END DAY', W - 78, y + 38, 15, '#fff', 'center');
  txt(ctx, 'N · sleep', W - 78, y + 58, 11, '#cfd8ee', 'center', 'normal');
}

export function drawToolIcon(ctx, t, x, y, state) {
  ctx.save();
  ctx.translate(x, y);
  if (t === 'can') drawCan(ctx, 0, 0, 1, state.inv.can / CAN_SIZE);
  else if (t === 'seeds') {
    ctx.fillStyle = '#c9a46a'; rr(ctx, -16, -16, 32, 34, 6); ctx.fill();
    ctx.fillStyle = '#8a6a3a'; ctx.fillRect(-16, -16, 32, 6);
    drawCropIcon(ctx, state.inv.selectedSeed, 0, -2, 0.35);
  } else if (t === 'hands') {
    ctx.fillStyle = '#e8b98c';
    ctx.beginPath(); ctx.ellipse(0, 4, 13, 15, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-9 + i * 6, -12, 3.2, 8, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(14, 2, 4, 8, 0.8, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#6b4528'; ctx.beginPath(); ctx.ellipse(0, 6, 18, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2614'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8ab04a'; ctx.fillRect(-6, -6, 4, 4); ctx.fillRect(5, -3, 4, 3);
  }
  ctx.restore();
}

export function drawCan(ctx, x, y, k, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.fillStyle = '#5c8fb8';
  ctx.fillRect(-14, -10, 26, 24);
  ctx.fillStyle = '#7fb2d8';
  ctx.fillRect(-14, 14 - 24 * fill, 26, 24 * fill);
  ctx.strokeStyle = '#3c6a90'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-1, -10, 10, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, 6); ctx.lineTo(28, -10); ctx.stroke();
  ctx.fillStyle = '#3c6a90';
  ctx.beginPath(); ctx.ellipse(29, -11, 5, 3, -0.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The tool in hand follows the mouse; over a bed it tilts and pours.
export function drawCursor(ctx, state) {
  const { x, y } = state.mouse;
  if (x < 0) return;
  if (state.tool === 'can') {
    ctx.save();
    ctx.translate(x - 24, y - 8);
    ctx.rotate(state.hoverTile ? 0.45 : 0);
    drawCan(ctx, 0, 0, 1.5, state.inv.can / CAN_SIZE);
    ctx.fillStyle = '#e8b98c';
    ctx.beginPath(); ctx.ellipse(-2, -30, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (state.hoverTile && state.inv.can > 0) {
      ctx.fillStyle = 'rgba(124,198,242,0.9)';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + 14 + i * 3, y + 6 + ((state.t * 120 + i * 9) % 26), 2.5, 0, Math.PI * 2); ctx.fill(); }
    }
  } else {
    drawToolIcon(ctx, state.tool, x + 6, y + 6, state);
  }
}

export function drawTileCard(ctx, state) {
  const t = state.hoverTile;
  if (!t) return;
  const lines = [];
  if (t.crop) {
    const c = t.crop, s = CROPS[c.type];
    lines.push(`${s.name}: ${c.dead ? 'wilted, pull for compost' : STAGE_NAMES[c.stage]}`);
    if (!c.dead) lines.push(c.stage === 4 ? 'Ripe! pick with Hands' : `${daysLeft(c)} growing days left`);
  } else lines.push('Empty soil: sow with Seed bag');
  lines.push(`Water ${Math.round(t.moisture * 100)}% · Soil ${Math.round(t.fertility * 100)}%`);
  const x = Math.min(t.x + 80, 640), y = t.y;
  ctx.fillStyle = 'rgba(251,243,225,0.95)';
  rr(ctx, x, y, 220, 16 + lines.length * 18, 8); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  lines.forEach((l, i) => txt(ctx, l, x + 10, y + 22 + i * 18, 13, i === 0 ? PALETTE.ink : PALETTE.inkSoft, 'left', i === 0 ? 'bold' : 'normal'));
}

export function weatherName(key) {
  return WEATHER[key].name;
}
