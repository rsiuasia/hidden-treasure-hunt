// Sound effects synthesised with Web Audio (no audio files).
let ctx = null, master = null;
let enabled = true;
export function setSoundEnabled(on) { enabled = on; }

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  // iOS: play a silent buffer inside the gesture
  const b = ctx.createBuffer(1, 1, 22050);
  const s = ctx.createBufferSource(); s.buffer = b; s.connect(master); s.start(0);
}

function tone(freq, { t = 0, dur = 0.4, type = 'sine', vol = 0.3, attack = 0.005, bend = 0 } = {}) {
  if (!ctx || !enabled) return;
  const now = ctx.currentTime + t;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, now);
  if (bend) o.frequency.exponentialRampToValueAtTime(freq * bend, now + dur);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(vol, now + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g); g.connect(master);
  o.start(now); o.stop(now + dur + 0.05);
}

/** Wooden xylophone tap. */
export function sfxTap() { tone(880, { dur: 0.18, vol: 0.18, type: 'triangle' }); tone(1760, { dur: 0.08, vol: 0.05 }); }
/** Soft "nothing here" ripple. */
export function sfxRipple() { tone(330, { dur: 0.25, vol: 0.08, bend: 0.8 }); }
/** Wind-chime "found!". */
export function sfxFound() {
  const notes = [1046.5, 1318.5, 1568, 2093];
  notes.forEach((f, i) => tone(f * (1 + (Math.random() - 0.5) * 0.01), { t: i * 0.07, dur: 1.2, vol: 0.16 }));
  tone(523.25, { dur: 0.6, vol: 0.1, type: 'triangle' });
}
/** Soft whoosh for zoom. */
export function sfxWhoosh() {
  if (!ctx || !enabled) return;
  const len = 0.35, now = ctx.currentTime;
  const buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(400, now); f.frequency.exponentialRampToValueAtTime(1800, now + len);
  const g = ctx.createGain(); g.gain.value = 0.12;
  src.connect(f); f.connect(g); g.connect(master); src.start(now);
}
/** Music-box jingle for "picture done". */
export function sfxJingle() {
  const melody = [784, 988, 1175, 1568, 1319, 1568, 2093];
  melody.forEach((f, i) => { tone(f, { t: i * 0.13, dur: 0.7, vol: 0.14 }); tone(f * 2, { t: i * 0.13, dur: 0.3, vol: 0.03 }); });
}
/** Chest-opening sparkle. */
export function sfxSparkle() {
  for (let i = 0; i < 10; i++) tone(1500 + Math.random() * 2000, { t: i * 0.05, dur: 0.4, vol: 0.07 });
}
