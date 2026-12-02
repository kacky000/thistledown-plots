// Soft synthesised sounds for watering, sowing and picking; silent until the first click.

export function makeAudio() {
  let ac = null;
  let muted = false;
  function tone(f, d, type = 'sine', v = 0.05, slide = 0) {
    if (!ac || muted) return;
    const t = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + d + 0.02);
  }
  return {
    unlock() { if (!ac) { try { ac = new AudioContext(); } catch { ac = null; } } },
    toggleMute() { muted = !muted; },
    water: () => { tone(900, 0.12, 'sine', 0.03, -500); tone(1200, 0.1, 'sine', 0.02, -700); },
    sow: () => tone(320, 0.08, 'triangle', 0.05, 80),
    pick: () => { tone(660, 0.08, 'triangle', 0.05); setTimeout(() => tone(990, 0.12, 'triangle', 0.05), 70); },
    pull: () => tone(200, 0.15, 'sawtooth', 0.03, -60),
    refill: () => tone(400, 0.3, 'sine', 0.04, 300),
    coins: () => { tone(1320, 0.08, 'square', 0.03); setTimeout(() => tone(1760, 0.1, 'square', 0.03), 60); },
    nope: () => tone(160, 0.1, 'square', 0.03),
    night: () => { tone(523, 0.3, 'sine', 0.04); setTimeout(() => tone(392, 0.4, 'sine', 0.04), 200); },
  };
}

export function silentAudio() {
  const n = () => {};
  return { unlock: n, toggleMute: n, water: n, sow: n, pick: n, pull: n, refill: n, coins: n, nope: n, night: n };
}
