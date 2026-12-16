// Double Take Dioramas — tiny WebAudio music-box synth. No audio files.
let ctx = null;
let muted = false;

export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.11) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + start;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  click() { tone(784, 0, 0.07, "triangle", 0.05); },
  found(combo = 1) {
    const base = 659 * Math.pow(1.059, Math.min(combo - 1, 7));
    tone(base, 0, 0.18, "sine", 0.13);
    tone(base * 2, 0.06, 0.24, "sine", 0.07);
  },
  miss() { tone(196, 0, 0.16, "square", 0.04); tone(147, 0.05, 0.18, "square", 0.035); },
  hint() { [1046, 1318, 1760].forEach((f, i) => tone(f, i * 0.08, 0.18, "triangle", 0.07)); },
  win() { [659, 784, 988, 1318, 1568].forEach((f, i) => tone(f, i * 0.11, 0.36, "triangle", 0.12)); },
  lose() { [494, 392, 330].forEach((f, i) => tone(f, i * 0.16, 0.3, "triangle", 0.09)); },
};
