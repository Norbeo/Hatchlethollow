/** Petits effets sonores synthétisés (aucun fichier audio à fournir). */
let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(on: boolean) { enabled = on; }

function ac(): AudioContext | null {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.12, delay = 0, slide = 0) {
  const a = ac(); if (!a || !enabled) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}

export type Sfx = 'tap' | 'hatch' | 'fuse' | 'win' | 'lose' | 'coin' | 'error' | 'crack';
export function sfx(name: Sfx) {
  switch (name) {
    case 'tap': tone(660, 0.06, 'triangle', 0.07); break;
    case 'coin': tone(880, 0.07, 'square', 0.05); tone(1320, 0.1, 'square', 0.05, 0.06); break;
    case 'crack': tone(200, 0.08, 'sawtooth', 0.08, 0, -60); break;
    case 'hatch': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.1, i * 0.09)); break;
    case 'fuse': tone(300, 0.35, 'sine', 0.1, 0, 600); tone(1200, 0.2, 'triangle', 0.08, 0.3); break;
    case 'win': [523, 659, 784].forEach((f, i) => tone(f, 0.14, 'triangle', 0.08, i * 0.08)); break;
    case 'lose': tone(300, 0.3, 'sawtooth', 0.06, 0, -150); break;
    case 'error': tone(180, 0.15, 'square', 0.05); break;
  }
}

/* ---------------------------- Musique de fond synthétisée ---------------------------- */
let musicOn = true;
let musicTimer: number | null = null;
let musicStarted = false;
let step = 0;
let musicGain: GainNode | null = null;

/** Gamme pentatonique joyeuse (Do majeur) ; deux accords qui alternent. */
const MELODY = [523, 659, 784, 880, 784, 659, 587, 659, 523, 587, 659, 784, 659, 587, 523, 392];
const BASS = [131, 131, 196, 196, 220, 220, 196, 196];

function note(freq: number, dur: number, type: OscillatorType, vol: number, t: number) {
  const a = ac(); if (!a || !musicGain) return;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + dur + 0.02);
}

function tick() {
  const a = ac(); if (!a) return;
  if (musicOn && enabled) {
    const t = a.currentTime + 0.05;
    const i = step % MELODY.length;
    if (i % 2 === 0 || Math.random() < 0.7) note(MELODY[i], 0.32, 'triangle', 0.5, t);
    if (i % 2 === 0) note(BASS[(step >> 1) % BASS.length], 0.55, 'sine', 0.7, t);
    step++;
  }
}

export function setMusicEnabled(on: boolean) { musicOn = on; if (on && musicStarted) startMusic(); }

export function startMusic() {
  const a = ac(); if (!a || !musicOn) return;
  if (!musicGain) { musicGain = a.createGain(); musicGain.gain.value = 0.045; musicGain.connect(a.destination); }
  musicStarted = true;
  if (musicTimer === null) musicTimer = window.setInterval(tick, 330);
}
