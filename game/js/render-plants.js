// Every crop at every stage: seed, sprout, young, budding, ripe, and wilted. Recognisable at a glance.

import { CROPS, TILE } from './config.js';

function leaf(ctx, x, y, len, ang, color, width = 0.45) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * width, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -len * 0.9); ctx.stroke();
  ctx.restore();
}

function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function mound(ctx, x, y) {
  ctx.fillStyle = '#6b4528';
  ctx.beginPath(); ctx.ellipse(x, y, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
}

function seedling(ctx, x, y, color, size) {
  ctx.strokeStyle = '#4a7a2a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - size); ctx.stroke();
  leaf(ctx, x, y - size, size * 0.9, -1.0, color);
  leaf(ctx, x, y - size, size * 0.9, 1.0, color);
}

const RIPE = {
  radish(ctx, x, y, s, st) {
    for (let i = -2; i <= 2; i++) leaf(ctx, x + i * 3, y - 10, 18 + st * 3, i * 0.35, s.leaf);
    if (st >= 3) {
      const r = st === 4 ? 11 : 6;
      dot(ctx, x, y - 4, r, s.fruit);
      dot(ctx, x - r * 0.3, y - 4 - r * 0.3, r * 0.3, 'rgba(255,255,255,0.5)');
    }
  },
  lettuce(ctx, x, y, s, st) {
    const k = st === 4 ? 1 : st === 3 ? 0.75 : 0.5;
    for (let ring = 0; ring < 3; ring++) {
      const n = 7 - ring * 2;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ring;
        dot(ctx, x + Math.cos(a) * (18 - ring * 6) * k, y - 14 + Math.sin(a) * (8 - ring * 2) * k, (12 - ring * 2) * k, ring === 2 ? s.fruit : ring === 1 ? '#a6e06c' : s.leaf);
      }
    }
  },
  carrot(ctx, x, y, s, st) {
    for (let i = -3; i <= 3; i++) {
      ctx.strokeStyle = s.leaf;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.quadraticCurveTo(x + i * 4, y - 24, x + i * 7, y - 30 - st * 3); ctx.stroke();
      dot(ctx, x + i * 7, y - 30 - st * 3, 3, s.leaf);
    }
    if (st >= 3) {
      ctx.fillStyle = s.fruit;
      const w = st === 4 ? 10 : 6;
      ctx.beginPath(); ctx.moveTo(x - w, y - 6); ctx.lineTo(x + w, y - 6); ctx.lineTo(x, y + (st === 4 ? 14 : 6)); ctx.fill();
    }
  },
  strawberry(ctx, x, y, s, st) {
    for (const [dx, a] of [[-12, -0.8], [0, 0], [12, 0.8], [-6, -0.3], [6, 0.3]]) leaf(ctx, x + dx * 0.4, y - 4, 22, a, s.leaf, 0.55);
    if (st === 3) { for (const [dx, dy] of [[-14, -18], [14, -14]]) { dot(ctx, x + dx, y + dy, 5, '#ffffff'); dot(ctx, x + dx, y + dy, 2, '#f2c230'); } }
    if (st === 4) {
      for (const [dx, dy] of [[-16, -6], [15, -10], [2, -2], [-6, -20]]) {
        ctx.fillStyle = s.fruit;
        ctx.beginPath(); ctx.moveTo(x + dx - 6, y + dy - 4); ctx.lineTo(x + dx + 6, y + dy - 4); ctx.lineTo(x + dx, y + dy + 8); ctx.fill();
        dot(ctx, x + dx, y + dy - 3, 6, s.fruit);
        dot(ctx, x + dx, y + dy - 8, 3, '#3f8f45');
      }
    }
  },
  bean(ctx, x, y, s, st) {
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 56); ctx.stroke();
    for (let i = 0; i < 4; i++) leaf(ctx, x + (i % 2 ? 6 : -6), y - 10 - i * 12, 16, i % 2 ? 1.1 : -1.1, s.leaf);
    if (st === 3) for (let i = 0; i < 3; i++) dot(ctx, x + (i % 2 ? 9 : -9), y - 16 - i * 13, 4, '#e86a8a');
    if (st === 4) {
      ctx.strokeStyle = s.fruit;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const px = x + (i % 2 ? 11 : -11); ctx.beginPath(); ctx.moveTo(px, y - 40 + i * 12); ctx.quadraticCurveTo(px + (i % 2 ? 4 : -4), y - 30 + i * 12, px, y - 20 + i * 12); ctx.stroke(); }
      ctx.lineCap = 'butt';
    }
  },
  sunflower(ctx, x, y, s, st) {
    const h = st >= 3 ? 58 : 36;
    ctx.strokeStyle = '#4c8a2a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
    leaf(ctx, x, y - h * 0.4, 20, -1.2, s.leaf);
    leaf(ctx, x, y - h * 0.6, 18, 1.2, s.leaf);
    if (st === 3) dot(ctx, x, y - h, 9, '#7fb33a');
    if (st === 4) {
      for (let i = 0; i < 12; i++) leaf(ctx, x, y - h, 14, (i / 12) * Math.PI * 2, s.fruit, 0.4);
      dot(ctx, x, y - h, 9, '#6b3d16');
    }
  },
  pumpkin(ctx, x, y, s, st) {
    for (const [dx, a] of [[-16, -1.3], [16, 1.3], [-4, -0.4], [6, 0.5]]) leaf(ctx, x + dx, y - 6, 22, a, s.leaf, 0.6);
    if (st >= 3) {
      const r = st === 4 ? 20 : 10;
      const col = st === 4 ? s.fruit : '#8fbf4a';
      for (const dx of [-r * 0.45, r * 0.45, 0]) {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.ellipse(x + dx, y - r * 0.7, r * 0.6, r * 0.75, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(x - 2, y - r * 1.45 - 6, 4, 8);
    }
  },
};

export function drawPlant(ctx, tile, anim) {
  const crop = tile.crop;
  if (!crop) return;
  const s = CROPS[crop.type];
  const x = tile.x + TILE / 2, y = tile.y + TILE - 14;
  ctx.save();
  if (crop.grewTonight && anim > 0) {
    const k = 1 - anim * 0.35;
    ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y);
  }
  if (crop.dead) {
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + i * 6, y - 18, x + i * 12, y - 6); ctx.stroke(); }
  } else if (crop.stage === 0) {
    mound(ctx, x, y);
    dot(ctx, x - 5, y - 2, 2.5, '#e8d6a0');
    dot(ctx, x + 5, y - 1, 2.5, '#e8d6a0');
  } else if (crop.stage === 1) {
    mound(ctx, x, y);
    seedling(ctx, x, y, s.leaf, 10);
  } else if (crop.stage === 2) {
    seedling(ctx, x - 6, y, s.leaf, 16);
    seedling(ctx, x + 6, y, s.leaf, 14);
    leaf(ctx, x, y, 20, 0, s.leaf);
  } else {
    RIPE[crop.type](ctx, x, y, s, crop.stage);
  }
  ctx.restore();
  if (crop.stage === 4 && !crop.dead) {
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.arc(tile.x + 12, tile.y + 12, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2d6a1f';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✓', tile.x + 12, tile.y + 16);
  }
}

// A small "packet" drawing of the ripe crop, for the toolbar, market and inventory.
export function drawCropIcon(ctx, type, x, y, scale = 0.6) {
  const s = CROPS[type];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  RIPE[type](ctx, 0, 18, s, 4);
  ctx.restore();
}
