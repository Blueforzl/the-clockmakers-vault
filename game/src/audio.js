// audio.js — every sound is synthesised with WebAudio: no files, no network.
// Clicks have weight, locks clunk, the escape gets a small brass arpeggio.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone({ freq, end, type = 'sine', at = 0, dur = 0.15, gain = 0.12 }) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(end, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ at = 0, dur = 0.08, gain = 0.08, freq = 900 }) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const length = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() {
    tone({ freq: 660, end: 440, type: 'triangle', dur: 0.07, gain: 0.06 });
  },
  hover() {
    tone({ freq: 980, type: 'sine', dur: 0.04, gain: 0.015 });
  },
  paper() {
    noiseBurst({ dur: 0.22, gain: 0.05, freq: 2400 });
    noiseBurst({ at: 0.09, dur: 0.16, gain: 0.035, freq: 1800 });
  },
  pickup() {
    tone({ freq: 880, type: 'triangle', dur: 0.1, gain: 0.08 });
    tone({ freq: 1318, type: 'triangle', at: 0.07, dur: 0.16, gain: 0.08 });
  },
  dialTick() {
    noiseBurst({ dur: 0.04, gain: 0.09, freq: 1500 });
    tone({ freq: 210, type: 'square', dur: 0.04, gain: 0.03 });
  },
  keypadBeep() {
    tone({ freq: 1046, type: 'square', dur: 0.09, gain: 0.045 });
  },
  clockTick() {
    noiseBurst({ dur: 0.03, gain: 0.07, freq: 2600 });
  },
  error() {
    tone({ freq: 160, end: 110, type: 'sawtooth', dur: 0.28, gain: 0.07 });
    tone({ freq: 118, end: 90, type: 'sawtooth', at: 0.05, dur: 0.28, gain: 0.05 });
  },
  unlock() {
    noiseBurst({ dur: 0.06, gain: 0.12, freq: 700 });
    tone({ freq: 196, end: 98, type: 'triangle', dur: 0.32, gain: 0.16 });
    tone({ freq: 784, type: 'triangle', at: 0.1, dur: 0.2, gain: 0.07 });
    tone({ freq: 1175, type: 'triangle', at: 0.18, dur: 0.26, gain: 0.07 });
  },
  chime() {
    [659, 784, 988].forEach((freq, i) =>
      tone({ freq, type: 'sine', at: i * 0.16, dur: 0.7, gain: 0.09 }),
    );
  },
  doorCreak() {
    tone({ freq: 90, end: 55, type: 'sawtooth', dur: 0.9, gain: 0.05 });
    noiseBurst({ dur: 0.7, gain: 0.03, freq: 400 });
  },
  fanfare() {
    [523, 659, 784, 1047, 1319].forEach((freq, i) =>
      tone({ freq, type: 'triangle', at: i * 0.13, dur: 0.55, gain: 0.11 }),
    );
    tone({ freq: 262, type: 'sine', dur: 1.1, gain: 0.08 });
  },
};
