// Double Take Dioramas — celebration particles.
//
// When a difference is found, both dioramas burst with confetti at the
// mirrored spot, so the eye is drawn to the pair that just matched.
// The simulation is pure (no DOM, no canvas): main.js owns the clock,
// render.js only paints what stepParticles returns. A seeded generator
// keeps tests and screenshot staging deterministic.

export const PARTICLE_LIFE_MS = 1150;
export const BASE_BURST = 26;
export const MAX_BURST = 64;

const PALETTE = ["#ffb340", "#22b573", "#ef476f", "#4cc9f0", "#fff7e8", "#b388ff"];

// Small deterministic PRNG (mulberry32). Math.random would make the
// burst untestable and screenshot staging irreproducible.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// How many sparks a find earns: a plain find pops, a long combo
// showers. Capped so a hot streak never floods the frame budget.
export function burstSize(combo) {
  const extra = Math.max(0, Math.floor(combo || 1) - 1) * 6;
  return Math.min(MAX_BURST, BASE_BURST + extra);
}

// One burst centred on (x, y) in scene coordinates. `side` is kept on
// every particle so render.js can mirror the burst onto both panels
// without recomputing which picture the player clicked.
export function spawnBurst(x, y, side, combo, now, seed) {
  const rng = makeRng(seed ?? Math.floor(now));
  const count = burstSize(combo);
  const sparks = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + rng() * 0.55;
    const speed = 55 + rng() * 165;
    sparks.push({
      x,
      y,
      side,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 70,
      born: now,
      life: PARTICLE_LIFE_MS * (0.72 + rng() * 0.5),
      size: 2.6 + rng() * 4.4,
      spin: (rng() - 0.5) * 14,
      tilt: rng() * Math.PI,
      color: PALETTE[i % PALETTE.length],
      shape: i % 3, // 0 dot, 1 ribbon, 2 diamond
    });
  }
  return sparks;
}

const GRAVITY = 340; // px per second squared, scene units
const DRAG = 0.86; // velocity kept per second

// Advance every live particle by dtMs and drop the dead ones.
// Returns a new array; the input is left untouched for the caller.
export function stepParticles(particles, dtMs, now) {
  const dt = Math.min(0.05, Math.max(0, dtMs / 1000));
  const keep = Math.pow(DRAG, dt);
  const alive = [];
  for (const p of particles) {
    const age = now - p.born;
    if (age >= p.life) continue;
    const vx = p.vx * keep;
    const vy = p.vy * keep + GRAVITY * dt;
    alive.push({
      ...p,
      x: p.x + vx * dt,
      y: p.y + vy * dt,
      vx,
      vy,
      tilt: p.tilt + p.spin * dt,
    });
  }
  return alive;
}

// 0 at birth, 1 at death — render.js fades and shrinks with this.
export function particleFade(p, now) {
  const t = (now - p.born) / p.life;
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t;
}

// A short "+points" floater that rises from the found spot. Kept in
// the same pure style so its motion can be asserted in tests.
export function spawnFloater(x, y, side, points, now) {
  return { x, y, side, points, born: now, life: 1300 };
}

export function floaterAt(floater, now) {
  const t = particleFade({ born: floater.born, life: floater.life }, now);
  return {
    x: floater.x,
    y: floater.y - 58 * (1 - Math.pow(1 - t, 2)),
    alpha: t < 0.65 ? 1 : Math.max(0, 1 - (t - 0.65) / 0.35),
    done: t >= 1,
  };
}
