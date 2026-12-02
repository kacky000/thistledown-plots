// The garden ground: lawn, gravel paths, raised beds with soil that darkens when wet, the well and the compost bin.

import { W, H, TILE, BEDS, WELL, COMPOST_BIN, PALETTE } from './config.js';
import { makeRng } from './rng.js';

let lawn = null;

function buildLawn() {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = PALETTE.grass0;
  ctx.fillRect(0, 0, W, H);
  const rng = makeRng(11);
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = rng() < 0.5 ? PALETTE.grass1 : '#8eaa66';
    const x = rng() * W, y = rng() * H;
    ctx.fillRect(x, y, 2, 5);
  }
  ctx.fillStyle = PALETTE.path;
  ctx.fillRect(0, 352, 860, 22);
  ctx.fillRect(352, 84, 30, 540);
  ctx.fillRect(700, 84, 124, 540);
  ctx.fillStyle = 'rgba(120,90,50,0.25)';
  for (let i = 0; i < 500; i++) {
    const x = rng() * 860, y = 352 + rng() * 22;
    ctx.fillRect(x, y, 2, 2);
  }
  for (let i = 0; i < 700; i++) ctx.fillRect(700 + rng() * 124, 84 + rng() * 540, 2, 2);
  return c;
}

function soilColor(m) {
  const a = [0x9a, 0x6a, 0x44], b = [0x52, 0x34, 0x22];
  const k = Math.min(1, m);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
}

export function drawGround(ctx) {
  if (!lawn) lawn = buildLawn();
  ctx.drawImage(lawn, 0, 0);
}

export function drawBeds(ctx, state) {
  for (const bed of BEDS) {
    ctx.fillStyle = PALETTE.bedEdge;
    ctx.fillRect(bed.x - 8, bed.y - 8, bed.cols * TILE + 16, bed.rows * TILE + 16);
    ctx.fillStyle = '#a77a48';
    ctx.fillRect(bed.x - 8, bed.y + bed.rows * TILE, bed.cols * TILE + 16, 8);
  }
  for (const t of state.garden.tiles) {
    ctx.fillStyle = soilColor(t.moisture);
    ctx.fillRect(t.x + 1, t.y + 1, TILE - 2, TILE - 2);
    ctx.strokeStyle = 'rgba(40,25,10,0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(t.x + 8, t.y + 18 + i * 20);
      ctx.lineTo(t.x + TILE - 8, t.y + 18 + i * 20);
      ctx.stroke();
    }
    // Fertility: a row of small compost dots in the corner.
    const dots = Math.round(t.fertility * 4);
    for (let i = 0; i < dots; i++) {
      ctx.fillStyle = '#2b1a0c';
      ctx.beginPath(); ctx.arc(t.x + 8 + i * 7, t.y + TILE - 8, 2.3, 0, Math.PI * 2); ctx.fill();
    }
    if (t.moisture >= 0.3) {
      ctx.fillStyle = 'rgba(120,195,245,0.95)';
      ctx.beginPath();
      ctx.moveTo(t.x + TILE - 12, t.y + 6);
      ctx.quadraticCurveTo(t.x + TILE - 5, t.y + 16, t.x + TILE - 12, t.y + 18);
      ctx.quadraticCurveTo(t.x + TILE - 19, t.y + 16, t.x + TILE - 12, t.y + 6);
      ctx.fill();
    }
  }
  const h = state.hoverTile;
  if (h) {
    ctx.strokeStyle = '#fff6d8';
    ctx.lineWidth = 3;
    ctx.strokeRect(h.x + 2, h.y + 2, TILE - 4, TILE - 4);
  }
}

export function drawWell(ctx, state) {
  const { x, y, r } = WELL;
  ctx.fillStyle = '#8c8a86';
  ctx.beginPath(); ctx.ellipse(x, y + 10, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6f6d69';
  ctx.fillRect(x - r, y - 6, r * 2, 18);
  ctx.fillStyle = '#2d5d86';
  ctx.beginPath(); ctx.ellipse(x, y - 6, r - 8, (r - 8) * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4f2a';
  ctx.fillRect(x - r + 2, y - 70, 8, 66);
  ctx.fillRect(x + r - 10, y - 70, 8, 66);
  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath(); ctx.moveTo(x - r - 10, y - 66); ctx.lineTo(x, y - 96); ctx.lineTo(x + r + 10, y - 66); ctx.fill();
  label(ctx, 'WELL · refill', x, y + 52);
  const full = state.inv.can / 12;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(x - 40, y + 64, 80, 8);
  ctx.fillStyle = PALETTE.water;
  ctx.fillRect(x - 40, y + 64, 80 * full, 8);
}

export function drawCompostBin(ctx, state) {
  const b = COMPOST_BIN;
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);
  ctx.fillStyle = '#5e3d21';
  for (let i = 0; i < 4; i++) ctx.fillRect(b.x - b.w / 2, b.y - b.h / 2 + 8 + i * 18, b.w, 5);
  ctx.fillStyle = '#3a2614';
  ctx.beginPath(); ctx.ellipse(b.x, b.y - b.h / 2, b.w / 2 - 4, 10, 0, 0, Math.PI * 2); ctx.fill();
  label(ctx, `COMPOST ×${state.inv.compost}`, b.x, b.y + b.h / 2 + 18);
}

export function label(ctx, text, x, y) {
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = 'rgba(251,243,225,0.92)';
  ctx.fillRect(x - w / 2, y - 11, w, 20);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(text, x, y + 4);
}
