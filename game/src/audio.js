// Audio: tiny procedural blips from the Web Audio API — no sound files,
// no network. Created lazily on the first user gesture; silent in a
// headless screenshot run.
let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

export function blip(kind) {
  const ac = audio();
  if (!ac || ac.state === 'suspended') return;
  try {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.connect(g);
    g.connect(ac.destination);
    const now = ac.currentTime;
    if (kind === 'pickup') { o.frequency.setValueAtTime(660, now); o.frequency.exponentialRampToValueAtTime(990, now + 0.12); }
    else if (kind === 'win') { o.frequency.setValueAtTime(523, now); o.frequency.setValueAtTime(659, now + 0.12); o.frequency.setValueAtTime(784, now + 0.24); }
    else { o.frequency.setValueAtTime(440, now); o.frequency.exponentialRampToValueAtTime(330, now + 0.07); }
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (kind === 'win' ? 0.5 : 0.15));
    o.start(now);
    o.stop(now + (kind === 'win' ? 0.5 : 0.15));
  } catch { /* audio is garnish, never fatal */ }
}
