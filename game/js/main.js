// Boot: canvas, mouse and keyboard, the frame loop, and screenshot mode (?shot=name).

import { makeAudio, silentAudio } from './audio.js';
import { makeState, click, key, hover, update } from './game.js';
import { drawFrame } from './render.js';
import { runShot } from './shots.js';

const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d');
const shot = new URLSearchParams(location.search).get('shot');

function toCanvas(ev) {
  const r = canvas.getBoundingClientRect();
  return [((ev.clientX - r.left) / r.width) * canvas.width, ((ev.clientY - r.top) / r.height) * canvas.height];
}

if (shot) {
  document.body.classList.add('shot');
  const state = runShot(shot, silentAudio());
  drawFrame(ctx, state);
  document.title = 'shot-ready';
} else {
  const state = makeState(makeAudio(), (Math.random() * 1e9) | 0);
  canvas.addEventListener('mousemove', (ev) => hover(state, ...toCanvas(ev)));
  canvas.addEventListener('mouseleave', () => hover(state, -1, -1));
  canvas.addEventListener('mousedown', (ev) => { const [x, y] = toCanvas(ev); hover(state, x, y); click(state, x, y); });
  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    if (['Space', 'Enter'].includes(ev.code)) ev.preventDefault();
    key(state, ev.code);
  });
  let last = performance.now();
  function frame(now) {
    update(state, Math.min(0.1, Math.max(0, (now - last) / 1000)));
    last = now;
    drawFrame(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
