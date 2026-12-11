// WebAudio synth: every sound is a few oscillators, no audio files.
// M toggles mute. The context is created on the first user gesture.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    if (typeof window === "undefined") return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.value = gain;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1400;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  card() { tone(520, 0.09, "triangle", 0.08, 760); noise(0.05, 0.03); },
  hit(big = false) { noise(big ? 0.22 : 0.12, big ? 0.16 : 0.1); tone(big ? 110 : 150, 0.16, "square", 0.07, 60); },
  block() { tone(300, 0.12, "triangle", 0.1, 210); tone(450, 0.1, "sine", 0.06, 380, 0.03); },
  poison() { tone(680, 0.2, "sine", 0.06, 240); },
  coin() { tone(1180, 0.08, "square", 0.045); tone(1560, 0.14, "square", 0.04, null, 0.07); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.18, "sine", 0.07, null, i * 0.08)); },
  hurt() { tone(190, 0.2, "sawtooth", 0.09, 90); noise(0.14, 0.08); },
  turn() { tone(392, 0.1, "triangle", 0.06); tone(587, 0.12, "triangle", 0.06, null, 0.09); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, "triangle", 0.1, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, "triangle", 0.09, null, i * 0.17)); },
  click() { tone(700, 0.05, "triangle", 0.05, 900); },
  relic() { [880, 1175, 1568].forEach((f, i) => tone(f, 0.22, "sine", 0.07, null, i * 0.07)); },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
