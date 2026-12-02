// Little feedback: water droplets, soil and fruit sparkles, floating words.

export function splash(state, x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (state.fxRng() - 0.5) * 2.4;
    const v = 60 + state.fxRng() * 140;
    state.fx.push({ kind: 'drop', x, y: y - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.6, color: '#7cc6f2' });
  }
}

export function sparkle(state, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = state.fxRng() * Math.PI * 2;
    const v = 40 + state.fxRng() * 110;
    state.fx.push({ kind: 'bit', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.55, color });
  }
}

export function popText(state, x, y, text, color) {
  state.fx.push({ kind: 'text', x, y, vx: 0, vy: -36, life: 1.1, text, color });
}

export function updateEffects(state, dt) {
  for (const f of state.fx) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.kind !== 'text') f.vy += 420 * dt;
    f.life -= dt;
  }
  state.fx = state.fx.filter((f) => f.life > 0);
}

export function drawEffects(ctx, state) {
  for (const f of state.fx) {
    ctx.globalAlpha = Math.min(1, f.life * 2);
    if (f.kind === 'text') {
      ctx.font = 'bold 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#fbf3e1';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    } else {
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.kind === 'drop' ? 3.5 : 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
