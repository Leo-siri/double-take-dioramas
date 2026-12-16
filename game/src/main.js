// Double Take Dioramas — UI wiring: canvas scaling, mouse + keyboard
// input, animation loop, sound, and ?shot= staging for screenshots
// (which plays the real rules through world.js, never fakes a state).
import { LEVELS, SCENE_W, SCENE_H } from "./config.js";
import * as Wd from "./world.js";
import { draw, buttonsFor, PANELS, W, H } from "./render.js";
import { sfx, toggleMute, isMuted } from "./audio.js";
import { spawnBurst, spawnFloater, stepParticles } from "./fx.js";

const canvas = document.getElementById("game");
const status = document.getElementById("status");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);

let state = Wd.newGame(0, "timed");
const fx = { misses: [], pulses: [], particles: [], floaters: [] };
let hoverId = null;
let view = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  const scale = Math.min(innerWidth / W, innerHeight / H);
  view = { scale, ox: (innerWidth - W * scale) / 2, oy: (innerHeight - H * scale) / 2, dpr };
}
addEventListener("resize", resize);
resize();

function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left - view.ox) / view.scale,
    y: (ev.clientY - rect.top - view.oy) / view.scale,
  };
}

function announce() { status.textContent = state.message; }

function applyEvent(ev) {
  if (!ev) return;
  if (ev.type === "found" || ev.type === "win") {
    const now = performance.now();
    fx.pulses.push({ id: ev.diff.id, t: now });
    fx.particles.push(...spawnBurst(ev.diff.x, ev.diff.y, ev.side ?? 0, state.combo, now));
    if (ev.points) {
      fx.floaters.push(spawnFloater(ev.diff.x, ev.diff.y, ev.side ?? 0, ev.points, now));
    }
    if (ev.type === "win") sfx.win(); else sfx.found(state.combo);
  } else if (ev.type === "miss" || ev.type === "lose") {
    if (ev.x !== undefined) fx.misses.push({ side: ev.side, x: ev.x, y: ev.y, t: performance.now() });
    if (ev.type === "lose") sfx.lose(); else sfx.miss();
  } else if (ev.type === "hint") sfx.hint();
  else if (ev.type === "already") sfx.click();
  announce();
}

function doAction(id) {
  if (id === "play" || id === "resume") { Wd.startLevel(state); sfx.click(); }
  else if (id === "hint") applyEvent(Wd.useHint(state));
  else if (id === "pause") {
    if (state.screen === "playing") state.screen = "paused";
    else if (state.screen === "paused") state.screen = "playing";
    sfx.click();
  } else if (id === "restart" || id === "retry") { state = Wd.restartLevel(state); sfx.click(); }
  else if (id === "next") { state = Wd.nextLevel(state) ?? state; sfx.click(); }
  else if (id === "again") { state = Wd.startLevel(Wd.newGame(0, state.mode)); sfx.click(); }
  else if (id === "mode") {
    const mode = state.mode === "timed" ? "relaxed" : "timed";
    state = Wd.newGame(state.levelIndex, mode);
    Wd.startLevel(state);
    state.message = mode === "timed"
      ? `Timed mode: ${state.level.timeLimit}s on the clock. Wrong clicks cost 5s.`
      : "Relaxed mode: no clock pressure, just your eyes.";
    sfx.click();
  } else if (id === "mute") { toggleMute(); }
  else if (id.startsWith("level")) {
    const i = Number(id.slice(5));
    state = Wd.startLevel(Wd.newGame(i, state.mode));
    sfx.click();
  }
  fx.misses.length = 0;
  fx.particles.length = 0;
  fx.floaters.length = 0;
  announce();
}

canvas.addEventListener("pointermove", (ev) => {
  const p = toGame(ev);
  const b = buttonsFor(state, isMuted()).find(
    (v) => p.x >= v.x && p.x <= v.x + v.w && p.y >= v.y && p.y <= v.y + v.h);
  hoverId = b && !b.disabled ? b.id : null;
  canvas.style.cursor = hoverId ? "pointer" : "crosshair";
});

canvas.addEventListener("pointerdown", (ev) => {
  const p = toGame(ev);
  const b = buttonsFor(state, isMuted()).find(
    (v) => !v.disabled && p.x >= v.x && p.x <= v.x + v.w && p.y >= v.y && p.y <= v.y + v.h);
  if (b) { doAction(b.id); return; }
  if (state.screen !== "playing") return;
  for (let side = 0; side < 2; side++) {
    const panel = PANELS[side];
    const x = p.x - panel.x, y = p.y - panel.y;
    if (x >= 0 && x <= SCENE_W && y >= 0 && y <= SCENE_H) {
      state.cursor = { side, x, y, visible: false };
      applyEvent(Wd.clickScene(state, side, x, y));
      return;
    }
  }
});

addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  const cur = state.cursor;
  const step = ev.shiftKey ? 42 : 18;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "tab"].includes(k)) ev.preventDefault();
  if (k === "arrowleft" || k === "a") { cur.x = Math.max(0, cur.x - step); cur.visible = true; }
  else if (k === "arrowright" || k === "d") { cur.x = Math.min(SCENE_W, cur.x + step); cur.visible = true; }
  else if (k === "arrowup" || k === "w") { cur.y = Math.max(0, cur.y - step); cur.visible = true; }
  else if (k === "arrowdown" || k === "s") { cur.y = Math.min(SCENE_H, cur.y + step); cur.visible = true; }
  else if (k === "tab") { cur.side = 1 - cur.side; cur.visible = true; }
  else if (k === "enter" || k === " ") {
    if (state.screen === "playing") {
      cur.visible = true;
      applyEvent(Wd.clickScene(state, cur.side, cur.x, cur.y));
    } else if (state.screen === "title") doAction("play");
    else if (state.screen === "won") doAction(state.levelIndex < LEVELS.length - 1 ? "next" : "again");
    else if (state.screen === "lost") doAction("retry");
    else if (state.screen === "paused") doAction("resume");
  }
  else if (k === "h") doAction("hint");
  else if (k === "p" || k === "escape") doAction("pause");
  else if (k === "r") doAction("restart");
  else if (k === "m") doAction("mute");
  else if (["1", "2", "3"].includes(k)) doAction(`level${Number(k) - 1}`);
});

// Screenshot staging: drive the real rules to a representative state.
function stageShot(name) {
  const clickDiff = (i, side = 0) => {
    const d = state.level.diffs[i];
    applyEvent(Wd.clickScene(state, side, d.x, d.y));
  };
  if (name === "start") {
    state = Wd.newGame(0, "timed"); // title over the festival dioramas
  } else if (name === "play") {
    state = Wd.startLevel(Wd.newGame(0, "timed"));
    state.elapsed = 47; state.timeLeft = state.level.timeLimit - 47;
    clickDiff(0, 0); clickDiff(3, 1); clickDiff(5, 0);
    state.cursor = { side: 1, x: 452, y: 240, visible: true };
    state.message = "Found it — the popcorn sign changed its word! +120. 5 remaining.";
  } else if (name === "deep") {
    state = Wd.startLevel(Wd.newGame(1, "timed", 940));
    state.elapsed = 96; state.timeLeft = state.level.timeLimit - 96;
    clickDiff(0, 1); clickDiff(1, 0); clickDiff(3, 0); clickDiff(5, 1); clickDiff(7, 0);
    applyEvent(Wd.useHint(state));
    state.cursor = { side: 0, x: 330, y: 222, visible: true };
  } else if (name === "greenhouse") {
    state = Wd.startLevel(Wd.newGame(2, "timed", 1980));
    state.elapsed = 141; state.timeLeft = state.level.timeLimit - 141;
    for (const i of [0, 2, 3, 4, 5, 6, 9]) clickDiff(i, i % 2);
    state.cursor = { side: 1, x: 252, y: 448, visible: true };
    state.message = "Found it — the space cat lost its scarf! +160. 3 remaining.";
  }
  announce();
}
if (params.has("shot")) stageShot(params.get("shot"));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!params.has("shot")) {
    const ev = Wd.tick(state, dt);
    if (ev) applyEvent(ev);
  }
  fx.misses = fx.misses.filter((m) => now - m.t < 950);
  fx.pulses = fx.pulses.filter((p) => now - p.t < 2600);
  fx.particles = stepParticles(fx.particles, dt * 1000, now);
  fx.floaters = fx.floaters.filter((f) => now - f.born < f.life);
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.fillStyle = "#171233";
  ctx.fillRect(0, 0, innerWidth, innerHeight);
  ctx.translate(view.ox, view.oy);
  ctx.scale(view.scale, view.scale);
  draw(ctx, state, fx, hoverId, isMuted(), now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for headless play-tests; harmless in normal play.
window.__doubleTake = { get state() { return state; }, click: (side, x, y) => applyEvent(Wd.clickScene(state, side, x, y)), doAction };
