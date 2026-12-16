// Double Take Dioramas — all canvas drawing. Every scene is drawn in code
// (no image assets); the right picture is the same scene with each
// difference in config.js applied, so the two are truly near-identical.
import { SCENE_W, SCENE_H, LEVELS } from "./config.js";
import { remaining, foundCount, formatClock, HINTS_PER_LEVEL } from "./world.js";
import { particleFade, floaterAt } from "./fx.js";

export const W = 1280;
export const H = 800;
export const PANELS = [
  { x: 32, y: 118, w: SCENE_W, h: SCENE_H, tag: "ORIGINAL" },
  { x: 652, y: 118, w: SCENE_W, h: SCENE_H, tag: "THE DOUBLE" },
];

const INK = "#26204a";
const CREAM = "#fff7e8";
const AMBER = "#ffb340";
const GREEN = "#22b573";
const RED = "#ef476f";

// ---------- small drawing helpers ----------
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, width = 3, cap = "round") {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = cap; c.stroke();
}
function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function text(c, str, x, y, size, color, align = "center", weight = "700", font = "system-ui, sans-serif") {
  c.fillStyle = color;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(str, x, y);
}
function cloud(c, x, y, s, fill = "rgba(255,244,230,.92)") {
  ell(c, x, y, 42 * s, 16 * s, fill);
  ell(c, x - 30 * s, y + 5 * s, 27 * s, 12 * s, fill);
  ell(c, x + 32 * s, y + 5 * s, 29 * s, 13 * s, fill);
  ell(c, x + 2 * s, y - 11 * s, 25 * s, 14 * s, fill);
}
function star(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + (i / 10) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function person(c, x, y, s, skin, hair, shirt, pants = "#3c3663") {
  line(c, x - 6 * s, y - 32 * s, x - 8 * s, y, pants, 9 * s);
  line(c, x + 6 * s, y - 32 * s, x + 9 * s, y, pants, 9 * s);
  rr(c, x - 15 * s, y - 76 * s, 30 * s, 47 * s, 12 * s); c.fillStyle = shirt; c.fill();
  line(c, x - 14 * s, y - 66 * s, x - 26 * s, y - 40 * s, shirt, 9 * s);
  line(c, x + 14 * s, y - 66 * s, x + 25 * s, y - 52 * s, shirt, 9 * s);
  circ(c, x - 27 * s, y - 38 * s, 5 * s, skin);
  circ(c, x + 26 * s, y - 54 * s, 5 * s, skin);
  circ(c, x, y - 92 * s, 15 * s, skin);
  c.beginPath(); c.arc(x, y - 95 * s, 15 * s, Math.PI, Math.PI * 2); c.fillStyle = hair; c.fill();
  circ(c, x - 5 * s, y - 91 * s, 1.8 * s, INK);
  circ(c, x + 5 * s, y - 91 * s, 1.8 * s, INK);
  c.beginPath(); c.arc(x, y - 86 * s, 5 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = INK; c.lineWidth = 1.8 * s; c.stroke();
}

// ---------- Scene 1: Balloon Festival ----------
function balloon(c, x, y, s, stripeA, stripeB, starBadge) {
  // envelope: clipped vertical stripes
  c.save();
  c.beginPath(); c.ellipse(x, y, 52 * s, 60 * s, 0, 0, Math.PI * 2); c.clip();
  c.fillStyle = stripeB; c.fillRect(x - 54 * s, y - 62 * s, 108 * s, 124 * s);
  c.fillStyle = stripeA;
  for (const dx of [-52, -20, 12]) c.fillRect(x + dx * s, y - 62 * s, 20 * s, 124 * s);
  c.fillStyle = "rgba(38,32,74,.14)"; c.fillRect(x + 30 * s, y - 62 * s, 24 * s, 124 * s);
  c.fillStyle = "rgba(255,255,255,.20)"; c.fillRect(x - 44 * s, y - 62 * s, 13 * s, 124 * s);
  c.restore();
  c.beginPath(); c.ellipse(x, y, 52 * s, 60 * s, 0, 0, Math.PI * 2);
  c.strokeStyle = "rgba(38,32,74,.35)"; c.lineWidth = 2.5 * s; c.stroke();
  if (starBadge) star(c, x, y - 4 * s, 20 * s, "#ffd166");
  // rigging + basket
  line(c, x - 26 * s, y + 52 * s, x - 14 * s, y + 84 * s, "#6b4632", 2.5 * s);
  line(c, x + 26 * s, y + 52 * s, x + 14 * s, y + 84 * s, "#6b4632", 2.5 * s);
  line(c, x, y + 60 * s, x, y + 84 * s, "#6b4632", 2 * s);
  rr(c, x - 17 * s, y + 84 * s, 34 * s, 26 * s, 5 * s); c.fillStyle = "#a9713f"; c.fill();
  line(c, x - 17 * s, y + 93 * s, x + 17 * s, y + 93 * s, "#7c4f27", 3 * s);
  line(c, x - 17 * s, y + 102 * s, x + 17 * s, y + 102 * s, "#7c4f27", 3 * s);
}

function drawFestival(c, has) {
  grad(c, 0, 0, SCENE_W, 512, [[0, "#5b4b9e"], [0.38, "#c65d8f"], [0.62, "#ff9e64"], [0.8, "#ffc98a"], [1, "#ffe3b3"]]);
  // low sun + glow behind the hills
  circ(c, 298, 330, 92, "rgba(255,205,120,.35)");
  circ(c, 298, 330, 58, "#ffd98a");
  cloud(c, 210, 150, 0.8, "rgba(255,214,196,.85)");
  cloud(c, 392, 118, 0.65, "rgba(255,214,196,.8)");
  cloud(c, 66, 228, 0.6, "rgba(255,200,180,.75)");
  cloud(c, 540, 196, 0.55, "rgba(255,214,196,.75)");
  // high bunting strung across the sky (difference: middle flag missing)
  line(c, 24, 186, 24, 472, "rgba(38,32,74,.45)", 5);
  line(c, 572, 186, 572, 470, "rgba(38,32,74,.45)", 5);
  c.beginPath(); c.moveTo(24, 186);
  c.quadraticCurveTo(298, 246, 572, 186);
  c.strokeStyle = "rgba(38,32,74,.55)"; c.lineWidth = 2.4; c.stroke();
  const skyCols = ["#ffd166", "#06d6a0", "#118ab2", "#ff9e64", "#c77dff", "#ff70a6"];
  for (let i = 0; i < 11; i++) {
    const t = 0.05 + i * 0.09;
    const bx = 24 + (572 - 24) * t;
    const by = (1 - t) * (1 - t) * 186 + 2 * (1 - t) * t * 246 + t * t * 186;
    if (i === 5) {
      if (!has("bunting")) poly(c, [[bx - 16, by], [bx + 16, by], [bx, by + 36]], "#ef476f");
      continue;
    }
    poly(c, [[bx - 12, by], [bx + 12, by], [bx, by + 27]], skyCols[i % 6]);
  }
  // distant balloons (same in both)
  balloon(c, 368, 196, 0.34, "#2ec4b6", "#fff3d6", false);
  balloon(c, 196, 262, 0.26, "#7b5ea7", "#ffd9ec", false);
  // big balloon (difference: stripe colour)
  balloon(c, 118, 118, 1, has("bigBalloon") ? "#118ab2" : "#ef476f", "#fff3d6", false);
  // small balloon (difference: star badge vanishes)
  balloon(c, 478, 92, 0.62, "#06d6a0", "#eafff5", !has("smallBalloon"));
  // kite (difference: colour) with a bow tail
  const kiteCol = has("kite") ? "#118ab2" : "#ffd166";
  poly(c, [[292, 48], [326, 84], [292, 122], [258, 84]], kiteCol);
  poly(c, [[292, 48], [326, 84], [292, 84]], has("kite") ? "#0b6e8f" : "#ffb340");
  line(c, 292, 48, 292, 122, "rgba(38,32,74,.4)", 2);
  line(c, 258, 84, 326, 84, "rgba(38,32,74,.4)", 2);
  c.beginPath(); c.moveTo(292, 122);
  c.quadraticCurveTo(276, 152, 296, 178);
  c.strokeStyle = "rgba(255,247,232,.85)"; c.lineWidth = 2.2; c.stroke();
  for (const [bx, by, bc] of [[284, 140, "#ef476f"], [290, 160, "#06d6a0"]]) {
    poly(c, [[bx, by], [bx - 11, by - 6], [bx - 11, by + 6]], bc);
    poly(c, [[bx, by], [bx + 11, by - 6], [bx + 11, by + 6]], bc);
  }
  // hills
  poly(c, [[0, 392], [0, 336], [140, 306], [300, 344], [450, 316], [596, 348], [596, 392]], "#6a5a9e");
  poly(c, [[0, 420], [0, 372], [180, 344], [380, 376], [596, 356], [596, 420]], "#4e7a5a");
  // ferris wheel, right (difference: top cabin colour)
  const fx = 452, fy = 300, fr = 78;
  line(c, fx, fy, fx - 44, 428, "#3c3663", 7);
  line(c, fx, fy, fx + 44, 428, "#3c3663", 7);
  c.beginPath(); c.arc(fx, fy, fr, 0, Math.PI * 2);
  c.strokeStyle = "#fff3d6"; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.arc(fx, fy, fr - 18, 0, Math.PI * 2);
  c.strokeStyle = "rgba(255,243,214,.6)"; c.lineWidth = 3; c.stroke();
  const cabinCols = ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#ff9e64", "#c77dff", "#ff70a6", "#70d6ff"];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const cxp = fx + Math.cos(a) * fr, cyp = fy + Math.sin(a) * fr;
    line(c, fx, fy, cxp, cyp, "rgba(255,243,214,.75)", 3);
    circ(c, cxp, cyp, 4, "#ffd166");
    // cabin hangs below its rim point; the top one (i=0) is the difference
    const col = i === 0 ? (has("ferrisCabin") ? "#06d6a0" : "#ef476f") : cabinCols[i];
    rr(c, cxp - 15, cyp + 4, 30, 24, 7); c.fillStyle = col; c.fill();
    rr(c, cxp - 9, cyp + 9, 18, 10, 3); c.fillStyle = "rgba(255,255,255,.85)"; c.fill();
  }
  circ(c, fx, fy, 13, "#ffd166");
  circ(c, fx, fy, 6, "#c97e1e");
  // fairground
  grad(c, 0, 404, SCENE_W, 108, [[0, "#5d9c63"], [1, "#3e7d4e"]]);
  for (let i = 0; i < 26; i++) {
    const gx = 14 + ((i * 89) % 566), gy = 424 + ((i * 41) % 76);
    line(c, gx, gy, gx - 3, gy - 9, "rgba(255,255,255,.28)", 2);
    line(c, gx + 4, gy, gx + 7, gy - 8, "rgba(255,255,255,.22)", 2);
  }
  // bunting across the fairground (decoration, same in both)
  const buntCols = ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#ff9e64", "#c77dff"];
  for (const [x1, y1, x2, y2, sag] of [[30, 392, 300, 404, 34], [300, 404, 566, 390, 34]]) {
    c.beginPath(); c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
    c.strokeStyle = "rgba(38,32,74,.55)"; c.lineWidth = 2.4; c.stroke();
  }
  // flag positions along the left string; index 4 sits at the hotspot
  for (let i = 0; i < 9; i++) {
    const t = 0.06 + i * 0.11;
    const bx = 30 + (300 - 30) * t;
    const by = (1 - t) * (1 - t) * 392 + 2 * (1 - t) * t * 438 + t * t * 404;
    poly(c, [[bx - 11, by], [bx + 11, by], [bx, by + 25]], buntCols[i % 6]);
  }
  for (let i = 0; i < 9; i++) {
    const t = 0.06 + i * 0.11;
    const bx = 300 + (566 - 300) * t;
    const by = (1 - t) * (1 - t) * 404 + 2 * (1 - t) * t * 438 + t * t * 390;
    poly(c, [[bx - 11, by], [bx + 11, by], [bx, by + 25]], buntCols[(i + 3) % 6]);
  }
  line(c, 30, 392, 30, 470, "#6b4632", 6);
  line(c, 300, 404, 300, 478, "#6b4632", 6);
  line(c, 566, 390, 566, 468, "#6b4632", 6);
  // popcorn tent, left (difference: sign word)
  poly(c, [[36, 428], [112, 330], [188, 428]], "#fff3d6");
  c.save();
  c.beginPath(); c.moveTo(36, 428); c.lineTo(112, 330); c.lineTo(188, 428); c.closePath(); c.clip();
  c.fillStyle = "#ef476f";
  for (const dx of [52, 92, 132]) poly(c, [[dx, 428], [112, 330], [dx + 22, 428]], "#ef476f");
  c.restore();
  line(c, 112, 330, 112, 312, "#6b4632", 4);
  poly(c, [[112, 312], [112, 328], [136, 320]], "#ffd166");
  rr(c, 62, 404, 100, 62, 6); c.fillStyle = "#8a5a3b"; c.fill();
  rr(c, 74, 414, 76, 34, 4); c.fillStyle = "#5a3a22"; c.fill();
  for (let i = 0; i < 7; i++) circ(c, 84 + i * 10, 424 + (i % 2) * 8, 6, "#fff7e8");
  rr(c, 52, 330, 120, 40, 9); c.fillStyle = "#fff7e8"; c.fill();
  c.strokeStyle = "#c65d3b"; c.lineWidth = 3.5; c.stroke();
  text(c, has("tentSign") ? "★ PIE ★" : "★ POP ★", 112, 351, 26, "#c65d3b", "center", "900");
  // ice-cream cart, right (difference: parasol colour)
  const parCol = has("parasol") ? "#118ab2" : "#ff70a6";
  line(c, 492, 452, 492, 360, "#6b4632", 5);
  c.save();
  c.beginPath(); c.arc(492, 388, 58, Math.PI, Math.PI * 2); c.closePath(); c.clip();
  c.fillStyle = "#fff3d6"; c.fillRect(434, 330, 116, 60);
  c.fillStyle = parCol;
  for (const dx of [434, 474, 514]) poly(c, [[dx, 390], [492, 330], [dx + 22, 390]], parCol);
  c.restore();
  c.beginPath(); c.arc(492, 388, 58, Math.PI, Math.PI * 2);
  c.strokeStyle = "rgba(38,32,74,.35)"; c.lineWidth = 2.5; c.stroke();
  circ(c, 492, 328, 6, "#ffd166");
  rr(c, 442, 424, 100, 44, 8); c.fillStyle = "#fff7e8"; c.fill();
  c.strokeStyle = "#c65d3b"; c.lineWidth = 3; c.stroke();
  // cones on the cart
  for (const [cxp, scoop] of [[464, "#ff70a6"], [492, "#a7e8bd"], [520, "#ffd166"]]) {
    poly(c, [[cxp - 9, 424], [cxp + 9, 424], [cxp, 446]], "#d9a05b");
    circ(c, cxp, 416, 11, scoop);
    circ(c, cxp, 404, 4, "#ef476f");
  }
  circ(c, 462, 476, 13, "#3c3663"); circ(c, 462, 476, 5, "#ffd166");
  circ(c, 522, 476, 13, "#3c3663"); circ(c, 522, 476, 5, "#ffd166");
  // picnic blanket + people + dog (difference: dog's scarf)
  poly(c, [[212, 492], [268, 462], [356, 462], [398, 492]], "#ef476f");
  poly(c, [[240, 492], [284, 462], [306, 462], [276, 492]], "rgba(255,255,255,.5)");
  poly(c, [[312, 492], [340, 462], [362, 462], [348, 492]], "rgba(255,255,255,.5)");
  person(c, 238, 474, 0.72, "#f2c49b", "#3a2a20", "#118ab2");
  person(c, 382, 478, 0.68, "#c98a5e", "#171233", "#ffd166");
  // sitting dog facing left, scarf is the difference
  ell(c, 316, 470, 24, 20, "#e8b06e");
  circ(c, 294, 446, 17, "#e8b06e");
  ell(c, 282, 438, 7, 15, "#c98a3e", 0.35); // floppy ear
  ell(c, 282, 454, 11, 8, "#f7d9ae"); // muzzle
  circ(c, 274, 450, 4, INK); // nose
  circ(c, 296, 442, 2.6, INK); // eye
  c.beginPath(); c.arc(338, 462, 17, -0.5, Math.PI * 0.8);
  c.strokeStyle = "#e8b06e"; c.lineWidth = 9; c.lineCap = "round"; c.stroke();
  ell(c, 302, 488, 10, 5, "#e8b06e");
  ell(c, 330, 488, 10, 5, "#e8b06e");
  if (!has("dogScarf")) {
    c.beginPath(); c.arc(304, 458, 15, Math.PI * 0.15, Math.PI * 0.95);
    c.strokeStyle = "#06d6a0"; c.lineWidth = 9; c.lineCap = "round"; c.stroke();
    poly(c, [[316, 466], [330, 466], [324, 492]], "#06d6a0");
    line(c, 318, 482, 328, 482, "#ffd166", 3);
  }
  // string lights along the bottom edge of the hills
  for (let i = 0; i < 12; i++) {
    const lx = 24 + i * 50, ly = 408 + Math.sin(i * 1.1) * 6;
    circ(c, lx, ly, 9, "rgba(255,209,102,.25)");
    circ(c, lx, ly, 3.6, "#ffd166");
  }
}

// ---------- Scene 2: Coral Reef ----------
function fish(c, x, y, s, body, fin, flip = 1) {
  ell(c, x, y, 20 * s, 11 * s, body);
  poly(c, [[x - flip * 18 * s, y], [x - flip * 32 * s, y - 11 * s], [x - flip * 32 * s, y + 11 * s]], fin);
  poly(c, [[x - 2 * s, y - 9 * s], [x + 8 * s, y - 18 * s], [x + 12 * s, y - 8 * s]], fin);
  circ(c, x + flip * 11 * s, y - 2 * s, 2.6 * s, INK);
  c.beginPath(); c.arc(x + flip * 4 * s, y, 8 * s, -1.1, 1.1);
  c.strokeStyle = "rgba(38,32,74,.35)"; c.lineWidth = 2 * s; c.stroke();
}
function seaweed(c, x, y, h, col) {
  c.beginPath(); c.moveTo(x, y);
  c.bezierCurveTo(x - 14, y - h * 0.35, x + 14, y - h * 0.65, x - 4, y - h);
  c.strokeStyle = col; c.lineWidth = 9; c.lineCap = "round"; c.stroke();
  c.beginPath(); c.moveTo(x + 12, y);
  c.bezierCurveTo(x + 24, y - h * 0.3, x + 2, y - h * 0.6, x + 14, y - h * 0.8);
  c.strokeStyle = col; c.lineWidth = 7; c.stroke();
}
function branchCoral(c, x, y, s, col) {
  const branch = (bx, by, len, ang, w) => {
    const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
    line(c, bx, by, ex, ey, col, w);
    circ(c, ex, ey, w * 0.62, col);
    if (len > 26 * s) {
      branch(ex, ey, len * 0.72, ang - 0.5, w * 0.75);
      branch(ex, ey, len * 0.72, ang + 0.45, w * 0.75);
    }
  };
  branch(x, y, 62 * s, -Math.PI / 2, 13 * s);
}

function drawReef(c, has) {
  grad(c, 0, 0, SCENE_W, 512, [[0, "#7fd8e8"], [0.35, "#2ea8c9"], [0.7, "#14708f"], [1, "#0b4f6e"]]);
  // god rays
  for (const [rx, rw] of [[70, 60], [210, 84], [380, 66], [510, 54]]) {
    poly(c, [[rx, 0], [rx + rw, 0], [rx + rw + 90, 512], [rx + 40, 512]], "rgba(255,255,220,.10)");
  }
  // surface sparkle
  for (let i = 0; i < 16; i++) {
    const sx = 20 + ((i * 97) % 556);
    line(c, sx, 14 + (i % 3) * 9, sx + 26, 14 + (i % 3) * 9, "rgba(255,255,255,.55)", 3);
  }
  // distant rock silhouettes
  poly(c, [[0, 512], [0, 360], [70, 300], [150, 380], [190, 512]], "rgba(9,70,96,.55)");
  poly(c, [[596, 512], [596, 330], [520, 280], [452, 380], [420, 512]], "rgba(9,70,96,.5)");
  // jellyfish (difference: colour)
  const jellyCol = has("jelly") ? "#c77dff" : "#ff70a6";
  const jellyDark = has("jelly") ? "#9d4edd" : "#e64980";
  for (let i = 0; i < 5; i++) {
    const tx = 68 + i * 14;
    c.beginPath(); c.moveTo(tx, 108);
    c.bezierCurveTo(tx - 10, 140, tx + 12, 162, tx - 4, 196);
    c.strokeStyle = jellyCol; c.lineWidth = 5; c.lineCap = "round"; c.stroke();
  }
  c.beginPath(); c.arc(96, 104, 40, Math.PI, Math.PI * 2);
  c.quadraticCurveTo(122, 122, 108, 112);
  c.quadraticCurveTo(96, 124, 84, 112);
  c.quadraticCurveTo(70, 122, 56, 104);
  c.closePath(); c.fillStyle = jellyCol; c.fill();
  ell(c, 82, 82, 15, 9, "rgba(255,255,255,.45)", -0.4);
  circ(c, 84, 96, 3, INK); circ(c, 108, 96, 3, INK);
  c.beginPath(); c.arc(96, 100, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = jellyDark; c.lineWidth = 2.4; c.stroke();
  circ(c, 74, 104, 5, "rgba(255,255,255,.35)"); circ(c, 118, 104, 5, "rgba(255,255,255,.35)");
  // small jelly, same in both
  c.beginPath(); c.arc(176, 168, 20, Math.PI, Math.PI * 2); c.closePath();
  c.fillStyle = "rgba(167,232,189,.85)"; c.fill();
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(164 + i * 12, 168);
    c.quadraticCurveTo(158 + i * 12, 190, 166 + i * 12, 208);
    c.strokeStyle = "rgba(167,232,189,.8)"; c.lineWidth = 3.5; c.stroke();
  }
  // fish school (difference: centre fish missing)
  fish(c, 216, 64, 0.85, "#ffb340", "#ff8c42");
  fish(c, 320, 62, 0.8, "#ffb340", "#ff8c42");
  fish(c, 238, 108, 0.75, "#ffd166", "#ffb340");
  fish(c, 306, 106, 0.72, "#ffd166", "#ffb340");
  if (!has("fishSchool")) fish(c, 268, 82, 1, "#ff8c42", "#e4572e");
  fish(c, 150, 250, 0.9, "#70d6ff", "#118ab2");
  fish(c, 196, 282, 0.7, "#a7e8bd", "#06d6a0");
  fish(c, 512, 196, 0.8, "#ffd9ec", "#ff70a6", -1);
  // turtle (difference: shell pattern colour)
  ell(c, 404, 158, 26, 12, "#5da271", 0.6); // rear flipper
  ell(c, 452, 128, 58, 40, "#3e7d4e");
  ell(c, 452, 122, 48, 32, has("turtle") ? "#c77dff" : "#8a6d3b");
  ell(c, 452, 122, 34, 22, has("turtle") ? "#9d4edd" : "#6b5230");
  ell(c, 452, 122, 18, 12, has("turtle") ? "#c77dff" : "#8a6d3b");
  for (const [px, py] of [[420, 104], [484, 104], [420, 142], [484, 142]]) {
    ell(c, px, py, 11, 8, has("turtle") ? "#9d4edd" : "#6b5230");
  }
  ell(c, 492, 164, 28, 12, "#5da271", -0.5); // front flipper
  circ(c, 518, 116, 17, "#7fb069"); // head
  circ(c, 524, 111, 3, INK);
  c.beginPath(); c.arc(526, 120, 6, 0.1 * Math.PI, 0.8 * Math.PI);
  c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  circ(c, 512, 124, 4.5, "rgba(255,150,150,.55)");
  // submarine (difference: middle porthole dark)
  ell(c, 330, 222, 104, 44, "#ffb340");
  ell(c, 330, 206, 104, 30, "#ffc65c");
  poly(c, [[232, 222], [196, 192], [196, 252]], "#e4572e"); // tail fin
  poly(c, [[300, 184], [316, 152], [352, 152], [362, 184]], "#f2a541"); // conning tower
  line(c, 334, 152, 334, 128, "#8a5a3b", 6);
  poly(c, [[334, 128], [334, 144], [358, 136]], "#ef476f"); // pennant
  circ(c, 330, 170, 11, "#bdeaf2");
  c.beginPath(); c.arc(330, 170, 11, 0, Math.PI * 2);
  c.strokeStyle = "#8a5a3b"; c.lineWidth = 3.5; c.stroke();
  for (let i = 0; i < 3; i++) {
    const px = 278 + i * 52;
    const lit = !(i === 1 && has("submarine"));
    circ(c, px, 222, 17, lit ? "#d8f6ff" : "#33506e");
    c.beginPath(); c.arc(px, 222, 17, 0, Math.PI * 2);
    c.strokeStyle = "#8a5a3b"; c.lineWidth = 4.5; c.stroke();
    if (lit) ell(c, px - 5, 215, 6, 4, "rgba(255,255,255,.9)", -0.5);
  }
  line(c, 240, 252, 420, 252, "#e4572e", 7);
  // headlamp beam
  poly(c, [[428, 214], [540, 178], [540, 262], [428, 236]], "rgba(255,240,180,.20)");
  circ(c, 430, 225, 9, "#fff3b0");
  // bubbles
  for (const [bx, by, br] of [[452, 84, 7], [466, 58, 5], [442, 44, 4], [250, 160, 6], [236, 132, 4], [96, 226, 5], [82, 202, 3.5]]) {
    c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2);
    c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 2; c.stroke();
    circ(c, bx - br * 0.35, by - br * 0.35, br * 0.28, "rgba(255,255,255,.85)");
  }
  // sandy floor
  poly(c, [[0, 512], [0, 452], [150, 432], [330, 450], [480, 434], [596, 456], [596, 512]], "#f2d492");
  poly(c, [[0, 512], [0, 478], [220, 462], [440, 478], [596, 468], [596, 512]], "#e8c47c");
  for (let i = 0; i < 18; i++) {
    ell(c, 24 + ((i * 113) % 548), 468 + ((i * 29) % 36), 7, 3, "rgba(160,120,60,.35)");
  }
  // rocks + seaweed + anemones
  ell(c, 70, 452, 66, 30, "#5b7a8c");
  ell(c, 530, 458, 70, 28, "#5b7a8c");
  ell(c, 340, 466, 52, 20, "#6e8fa3");
  seaweed(c, 36, 470, 150, "#2f9e6e");
  seaweed(c, 566, 472, 130, "#2f9e6e");
  seaweed(c, 176, 478, 96, "#35b57f");
  seaweed(c, 420, 482, 84, "#35b57f");
  for (const [ax, ay, acol] of [[128, 448, "#ff70a6"], [372, 452, "#c77dff"], [486, 462, "#ff9e64"]]) {
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      line(c, ax, ay, ax + Math.cos(a) * 18, ay + Math.sin(a) * 18, acol, 5);
      circ(c, ax + Math.cos(a) * 19, ay + Math.sin(a) * 19, 4, acol);
    }
    ell(c, ax, ay + 4, 15, 8, acol);
  }
  // octopus on its rock (difference: party hat)
  ell(c, 112, 356, 74, 26, "#6e8fa3");
  ell(c, 112, 348, 60, 20, "#7fa3ba");
  for (let i = 0; i < 4; i++) {
    const tx = 72 + i * 27;
    c.beginPath(); c.moveTo(tx, 322);
    c.quadraticCurveTo(tx - 8, 348, tx + 10, 352);
    c.strokeStyle = "#ff8fa3"; c.lineWidth = 15; c.lineCap = "round"; c.stroke();
  }
  c.beginPath(); c.arc(112, 292, 46, Math.PI * 0.95, Math.PI * 2.05);
  c.quadraticCurveTo(150, 330, 112, 330);
  c.quadraticCurveTo(74, 330, 66, 292);
  c.closePath(); c.fillStyle = "#ff8fa3"; c.fill();
  ell(c, 92, 262, 16, 10, "rgba(255,255,255,.4)", -0.4);
  circ(c, 96, 292, 4, INK); circ(c, 128, 292, 4, INK);
  c.beginPath(); c.arc(112, 300, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke();
  circ(c, 82, 304, 6, "rgba(255,120,150,.6)"); circ(c, 142, 304, 6, "rgba(255,120,150,.6)");
  for (const [sx, sy] of [[84, 268], [136, 262], [112, 252]]) circ(c, sx, sy, 4.5, "rgba(255,255,255,.5)");
  if (!has("octopus")) {
    poly(c, [[112, 206], [92, 252], [132, 252]], "#ffd166");
    poly(c, [[101, 230], [123, 230], [118, 242], [106, 242]], "#ef476f");
    circ(c, 112, 204, 8, "#06d6a0");
  }
  // tall branching coral (difference: colour)
  branchCoral(c, 500, 448, 1.15, has("coral") ? "#118ab2" : "#ff7b6b");
  branchCoral(c, 448, 462, 0.7, "#ffb3a0");
  branchCoral(c, 196, 470, 0.62, "#ff9e8a");
  // treasure chest (difference: centre gem colour)
  rr(c, 186, 408, 104, 58, 8); c.fillStyle = "#8a5a3b"; c.fill();
  c.beginPath(); c.arc(238, 410, 52, Math.PI, Math.PI * 2); c.closePath();
  c.fillStyle = "#a9713f"; c.fill();
  line(c, 186, 436, 290, 436, "#6b4632", 5);
  for (const bx of [202, 238, 274]) line(c, bx, 366, bx, 466, "#ffd166", 9);
  rr(c, 226, 420, 24, 30, 5); c.fillStyle = "#ffd166"; c.fill();
  circ(c, 238, 432, 5, "#8a5a3b");
  // coins + gems spilling out
  for (const [cxp, cyp] of [[196, 472], [220, 480], [262, 478], [284, 470], [238, 486]]) {
    circ(c, cxp, cyp, 9, "#ffd166");
    circ(c, cxp, cyp, 5.5, "#f2c14e");
  }
  poly(c, [[238, 392], [252, 408], [238, 428], [224, 408]], has("chest") ? "#06d6a0" : "#ef476f");
  poly(c, [[206, 402], [216, 414], [206, 426], [196, 414]], "#70d6ff");
  poly(c, [[270, 402], [280, 414], [270, 426], [260, 414]], "#c77dff");
  // starfish (difference: colour)
  const starCol = has("starfish") ? "#06d6a0" : "#ff9e42";
  star(c, 408, 448, 34, starCol, -Math.PI / 2 + 0.25);
  star(c, 408, 448, 20, has("starfish") ? "#35c98f" : "#ffb36b", -Math.PI / 2 + 0.25);
  for (const [dx, dy] of [[0, -18], [-16, 6], [16, 6], [-9, 16], [9, 16], [0, 0]]) {
    circ(c, 408 + dx, 448 + dy, 3.2, "rgba(255,255,255,.75)");
  }
  circ(c, 402, 444, 2.4, INK); circ(c, 414, 444, 2.4, INK);
  // seahorse (difference: bubble heart pops)
  c.beginPath();
  c.moveTo(532, 396);
  c.bezierCurveTo(512, 410, 514, 438, 534, 446);
  c.bezierCurveTo(552, 453, 556, 472, 542, 480);
  c.bezierCurveTo(530, 487, 520, 478, 526, 468);
  c.strokeStyle = "#ffd166"; c.lineWidth = 17; c.lineCap = "round"; c.stroke();
  circ(c, 534, 392, 15, "#ffd166");
  poly(c, [[546, 386], [570, 392], [546, 400]], "#f2c14e"); // snout
  poly(c, [[526, 380], [520, 362], [534, 374]], "#ff9e42"); // coronet
  poly(c, [[534, 378], [534, 360], [544, 374]], "#ff9e42");
  ell(c, 518, 420, 7, 15, "rgba(255,158,66,.85)", 0.5); // dorsal fin
  circ(c, 538, 388, 3, INK);
  for (const ry of [410, 428, 446]) line(c, 520, ry, 546, ry - 4, "rgba(201,126,30,.55)", 3.5);
  if (!has("seahorse")) {
    // bubble heart above the snout
    circ(c, 556, 416, 10, "#ff70a6");
    circ(c, 572, 416, 10, "#ff70a6");
    poly(c, [[547, 420], [581, 420], [564, 444]], "#ff70a6");
    ell(c, 552, 410, 4.5, 3, "rgba(255,255,255,.8)", -0.5);
  }
  // shells on the sand
  for (const [shx, shy, shc] of [[120, 486, "#ffd9ec"], [330, 492, "#ffe3b3"], [468, 490, "#d8f6ff"]]) {
    c.beginPath(); c.arc(shx, shy, 14, Math.PI, Math.PI * 2); c.closePath();
    c.fillStyle = shc; c.fill();
    for (let i = -2; i <= 2; i++) line(c, shx, shy, shx + i * 6, shy - 12, "rgba(160,120,60,.4)", 2);
  }
}

// ---------- Scene 3: Orbital Greenhouse ----------
function pottedPlant(c, x, y, s, leaf, leaf2, pot = "#c65d3b") {
  // x/y = pot base centre
  poly(c, [[x - 20 * s, y - 34 * s], [x + 20 * s, y - 34 * s], [x + 15 * s, y], [x - 15 * s, y]], pot);
  rr(c, x - 23 * s, y - 42 * s, 46 * s, 11 * s, 4 * s); c.fillStyle = pot; c.fill();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42;
    const lx = x + Math.cos(a) * 34 * s, ly = y - 42 * s + Math.sin(a) * 34 * s;
    ell(c, lx, ly, 17 * s, 8 * s, i % 2 ? leaf : leaf2, a);
    line(c, x, y - 40 * s, lx, ly, leaf2, 3.5 * s);
  }
}

function drawGreenhouse(c, has) {
  grad(c, 0, 0, SCENE_W, 512, [[0, "#141033"], [0.55, "#241a52"], [1, "#33235e"]]);
  // stars outside the dome
  for (let i = 0; i < 90; i++) {
    const sx = 10 + ((i * 137) % 576), sy = 8 + ((i * 83) % 330);
    circ(c, sx, sy, i % 7 === 0 ? 2.4 : 1.3, `rgba(255,247,232,${0.35 + (i % 4) * 0.16})`);
  }
  // constellation (difference: brightest star vanishes)
  const cons = [[84, 116], [108, 88], [132, 86], [158, 104], [182, 82]];
  for (let i = 0; i < cons.length - 1; i++) {
    line(c, cons[i][0], cons[i][1], cons[i + 1][0], cons[i + 1][1], "rgba(167,232,255,.45)", 2);
  }
  cons.forEach(([sx, sy], i) => {
    if (i === 2) {
      if (!has("star")) { star(c, sx, sy, 15, "#ffe9a3"); circ(c, sx, sy, 22, "rgba(255,233,163,.18)"); }
    } else star(c, sx, sy, 8, "#d8f6ff");
  });
  // comet (difference: tail colour)
  const tailCol = has("comet") ? "rgba(255,112,166,.75)" : "rgba(112,214,255,.75)";
  poly(c, [[300, 72], [212, 34], [228, 52], [216, 66], [292, 86]], tailCol);
  poly(c, [[300, 72], [238, 46], [292, 84]], "rgba(255,255,255,.35)");
  circ(c, 300, 72, 17, "#eaffff");
  circ(c, 300, 72, 11, "#a7e8ff");
  ell(c, 295, 67, 5, 3.5, "#ffffff", -0.5);
  // ringed planet (difference: ring colour)
  const ringCol = has("planet") ? "#2ec4b6" : "#ffb340";
  c.save();
  c.translate(478, 96); c.rotate(-0.32);
  c.beginPath(); c.ellipse(0, 0, 74, 20, 0, Math.PI, Math.PI * 2);
  c.strokeStyle = ringCol; c.lineWidth = 10; c.stroke();
  c.restore();
  circ(c, 478, 96, 40, "#c77dff");
  c.save();
  c.beginPath(); c.arc(478, 96, 40, 0, Math.PI * 2); c.clip();
  c.fillStyle = "#9d4edd"; c.fillRect(438, 82, 80, 13); c.fillRect(438, 108, 80, 11);
  c.fillStyle = "#e0aaff"; c.fillRect(438, 95, 80, 8);
  ell(c, 462, 118, 13, 7, "rgba(255,112,166,.65)");
  c.fillStyle = "rgba(20,16,51,.25)"; c.fillRect(500, 56, 20, 80);
  c.restore();
  c.save();
  c.translate(478, 96); c.rotate(-0.32);
  c.beginPath(); c.ellipse(0, 0, 74, 20, 0, 0, Math.PI);
  c.strokeStyle = ringCol; c.lineWidth = 10; c.stroke();
  c.beginPath(); c.ellipse(0, 0, 74, 20, 0, 0, Math.PI);
  c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 3; c.stroke();
  c.restore();
  circ(c, 396, 52, 11, "#d8f6ff"); // little moon
  circ(c, 392, 48, 3, "#a7c8d8"); circ(c, 400, 57, 2.4, "#a7c8d8");
  // dome frame
  c.beginPath(); c.arc(298, 470, 330, Math.PI * 1.08, Math.PI * 1.92);
  c.strokeStyle = "rgba(167,232,255,.5)"; c.lineWidth = 7; c.stroke();
  for (const a of [1.22, 1.38, 1.5, 1.62, 1.78]) {
    const x1 = 298 + Math.cos(Math.PI * a) * 330, y1 = 470 + Math.sin(Math.PI * a) * 330;
    const x2 = 298 + Math.cos(Math.PI * a) * 120, y2 = 470 + Math.sin(Math.PI * a) * 120;
    line(c, x1, y1, x2, y2, "rgba(167,232,255,.20)", 4);
  }
  c.beginPath(); c.arc(298, 470, 252, Math.PI * 1.1, Math.PI * 1.9);
  c.strokeStyle = "rgba(167,232,255,.22)"; c.lineWidth = 4; c.stroke();
  // hanging grow-lamps (difference: middle one dark)
  for (const [lx, id] of [[140, null], [238, "lamp"], [356, null], [462, null]]) {
    line(c, lx, 128, lx, 162, "rgba(255,247,232,.6)", 3);
    const dark = id === "lamp" && has("lamp");
    if (!dark) circ(c, lx, 182, 30, "rgba(255,209,102,.22)");
    poly(c, [[lx - 22, 184], [lx + 22, 184], [lx + 11, 160], [lx - 11, 160]], "#3c3663");
    circ(c, lx, 188, 11, dark ? "#4a4468" : "#ffd166");
    if (!dark) circ(c, lx, 188, 5.5, "#fff3b0");
  }
  // floor
  grad(c, 0, 428, SCENE_W, 84, [[0, "#4a3a75"], [1, "#33235e"]]);
  line(c, 0, 428, SCENE_W, 428, "rgba(167,232,255,.4)", 3);
  for (let i = 0; i < 7; i++) line(c, 30 + i * 88, 512, 90 + i * 70, 428, "rgba(255,247,232,.10)", 3);
  ell(c, 298, 478, 190, 20, "rgba(255,209,102,.10)");
  // back shelf with jars + plants (same in both)
  rr(c, 356, 196, 196, 12, 5); c.fillStyle = "#6b5a9e"; c.fill();
  for (const [jx, jc] of [[384, "#a7e8bd"], [420, "#ffd9ec"], [520, "#d8f6ff"]]) {
    rr(c, jx - 13, 158, 26, 38, 7); c.fillStyle = "rgba(216,246,255,.35)"; c.fill();
    c.strokeStyle = "rgba(216,246,255,.7)"; c.lineWidth = 2.4; c.stroke();
    ell(c, jx, 182, 9, 11, jc);
    rr(c, jx - 14, 150, 28, 9, 3); c.fillStyle = "#ffb340"; c.fill();
  }
  pottedPlant(c, 478, 196, 0.62, "#35b57f", "#2f9e6e", "#7b5ea7");
  // telescope, left (difference: tube colour)
  const tubeCol = has("telescope") ? "#ef476f" : "#118ab2";
  line(c, 128, 330, 92, 424, "#8a8fb0", 7);
  line(c, 128, 330, 166, 424, "#8a8fb0", 7);
  line(c, 128, 330, 128, 424, "#6e7396", 6);
  c.save();
  c.translate(128, 300); c.rotate(-0.62);
  rr(c, -78, -17, 156, 34, 15); c.fillStyle = tubeCol; c.fill();
  rr(c, -78, -17, 26, 34, 12); c.fillStyle = "#ffd166"; c.fill();
  rr(c, 52, -20, 30, 40, 10); c.fillStyle = "#3c3663"; c.fill();
  ell(c, 82, 0, 7, 15, "#a7e8ff");
  line(c, -40, -17, -40, 17, "rgba(255,255,255,.55)", 5);
  line(c, 18, -17, 18, 17, "rgba(255,255,255,.55)", 5);
  rr(c, -16, -30, 44, 12, 6); c.fillStyle = "#ffd166"; c.fill(); // finder scope
  c.restore();
  circ(c, 128, 330, 13, "#ffd166");
  circ(c, 128, 330, 6, "#c97e1e");
  // gardener robot, centre (difference: chest light)
  line(c, 330, 392, 314, 452, "#8a8fb0", 13);
  line(c, 330, 392, 348, 452, "#8a8fb0", 13);
  ell(c, 310, 458, 16, 7, "#3c3663");
  ell(c, 352, 458, 16, 7, "#3c3663");
  rr(c, 292, 286, 76, 112, 26); c.fillStyle = "#e8ecf7"; c.fill();
  c.strokeStyle = "#8a8fb0"; c.lineWidth = 3; c.stroke();
  rr(c, 304, 352, 52, 34, 10); c.fillStyle = "#d8f6ff"; c.fill();
  for (let i = 0; i < 3; i++) circ(c, 318 + i * 14, 369, 4.5, ["#ef476f", "#ffd166", "#06d6a0"][i]);
  if (has("robot")) {
    star(c, 330, 318, 17, "#ffd166");
  } else {
    circ(c, 320, 310, 10, "#ef476f");
    circ(c, 340, 310, 10, "#ef476f");
    poly(c, [[311, 314], [349, 314], [330, 340]], "#ef476f");
  }
  // arms: one waves, one holds a watering can
  line(c, 296, 306, 256, 262, "#8a8fb0", 13);
  circ(c, 252, 256, 11, "#e8ecf7");
  line(c, 364, 306, 402, 348, "#8a8fb0", 13);
  circ(c, 406, 352, 11, "#e8ecf7");
  poly(c, [[404, 356], [442, 356], [436, 392], [410, 392]], "#2ec4b6");
  line(c, 438, 364, 462, 348, "#2ec4b6", 8);
  circ(c, 466, 346, 6, "#118ab2");
  for (const [dx, dy] of [[472, 362], [480, 378], [466, 382]]) {
    ell(c, dx, dy, 3.5, 6, "rgba(167,232,255,.9)");
  }
  // head
  rr(c, 294, 208, 72, 62, 24); c.fillStyle = "#e8ecf7"; c.fill();
  c.strokeStyle = "#8a8fb0"; c.lineWidth = 3; c.stroke();
  rr(c, 304, 222, 52, 36, 16); c.fillStyle = "#26204a"; c.fill();
  circ(c, 320, 238, 6, "#70d6ff"); circ(c, 340, 238, 6, "#70d6ff");
  c.beginPath(); c.arc(330, 244, 9, 0.2 * Math.PI, 0.8 * Math.PI);
  c.strokeStyle = "#70d6ff"; c.lineWidth = 3; c.stroke();
  circ(c, 308, 250, 5, "rgba(255,150,180,.7)"); circ(c, 352, 250, 5, "rgba(255,150,180,.7)");
  line(c, 330, 208, 330, 182, "#8a8fb0", 5);
  circ(c, 330, 176, 8, "#ffd166");
  ell(c, 290, 240, 8, 14, "#ffb340");
  ell(c, 370, 240, 8, 14, "#ffb340");
  // alien flower, right (difference: bloom colour)
  pottedPlant(c, 478, 428, 1.05, "#35b57f", "#2f9e6e", "#7b5ea7");
  line(c, 478, 392, 478, 306, "#2f9e6e", 8);
  ell(c, 456, 352, 20, 9, "#35b57f", -0.6);
  ell(c, 500, 366, 20, 9, "#2f9e6e", 0.6);
  const bloomCol = has("alienFlower") ? "#70d6ff" : "#ff70a6";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ell(c, 478 + Math.cos(a) * 24, 282 + Math.sin(a) * 24, 17, 10, bloomCol, a);
  }
  circ(c, 478, 282, 16, "#ffd166");
  circ(c, 472, 278, 2.6, INK); circ(c, 484, 278, 2.6, INK);
  c.beginPath(); c.arc(478, 284, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
  // extra plants flanking
  pottedPlant(c, 196, 462, 0.8, "#57c785", "#35b57f");
  pottedPlant(c, 540, 470, 0.72, "#a7e8bd", "#57c785", "#118ab2");
  pottedPlant(c, 60, 380, 0.66, "#35b57f", "#2f9e6e", "#7b5ea7");
  // crate of books, bottom left (difference: one spine colour)
  rr(c, 34, 452, 100, 52, 6); c.fillStyle = "#8a5a3b"; c.fill();
  line(c, 34, 478, 134, 478, "#6b4632", 5);
  const bookCols = ["#ef476f", "#ffd166", has("books") ? "#06d6a0" : "#118ab2", "#c77dff", "#ff9e64"];
  bookCols.forEach((bc, i) => {
    const bx = 46 + i * 17, bh = 44 + (i % 3) * 7;
    rr(c, bx, 452 - bh + 14, 14, bh, 3); c.fillStyle = bc; c.fill();
    line(c, bx + 3, 452 - bh + 24, bx + 11, 452 - bh + 24, "rgba(255,255,255,.8)", 3);
  });
  // sprout in a pot (difference: second leaf)
  poly(c, [[228, 470], [276, 470], [268, 504], [236, 504]], "#c65d3b");
  rr(c, 224, 460, 56, 13, 5); c.fillStyle = "#a84a3a"; c.fill();
  line(c, 252, 462, 252, 428, "#35b57f", 6);
  ell(c, 234, 434, 18, 9, "#57c785", -0.55);
  if (has("sprout")) ell(c, 270, 434, 18, 9, "#35b57f", 0.55);
  circ(c, 252, 424, 5, "#a7e8bd");
  // space cat in a bubble helmet (difference: scarf)
  ell(c, 430, 478, 30, 24, "#f4f6fb"); // suit body
  rr(c, 414, 462, 32, 24, 7); c.fillStyle = "#d8f6ff"; c.fill();
  circ(c, 424, 474, 4, "#ef476f"); circ(c, 438, 474, 4, "#06d6a0");
  line(c, 404, 470, 384, 492, "#f4f6fb", 12);
  line(c, 456, 470, 474, 490, "#f4f6fb", 12);
  ell(c, 412, 502, 13, 6, "#3c3663");
  ell(c, 450, 502, 13, 6, "#3c3663");
  circ(c, 430, 434, 27, "#f4a259"); // cat head
  poly(c, [[410, 420], [406, 398], [424, 412]], "#f4a259");
  poly(c, [[450, 420], [454, 398], [436, 412]], "#f4a259");
  poly(c, [[412, 416], [410, 406], [420, 413]], "#ffd9c0");
  poly(c, [[448, 416], [450, 406], [440, 413]], "#ffd9c0");
  circ(c, 420, 432, 3, INK); circ(c, 440, 432, 3, INK);
  poly(c, [[426, 440], [434, 440], [430, 445]], "#c65d3b");
  line(c, 404, 440, 416, 441, "rgba(38,32,74,.55)", 1.8);
  line(c, 456, 440, 444, 441, "rgba(38,32,74,.55)", 1.8);
  if (!has("spaceCat")) {
    c.beginPath(); c.arc(430, 456, 20, Math.PI * 0.1, Math.PI * 0.9);
    c.strokeStyle = "#ef476f"; c.lineWidth = 10; c.lineCap = "round"; c.stroke();
    poly(c, [[446, 462], [460, 462], [454, 488]], "#ef476f");
  }
  // glass bubble over the head, drawn last
  circ(c, 430, 432, 40, "rgba(190,235,255,.16)");
  c.beginPath(); c.arc(430, 432, 40, 0, Math.PI * 2);
  c.strokeStyle = "rgba(190,235,255,.75)"; c.lineWidth = 3.5; c.stroke();
  c.beginPath(); c.arc(430, 432, 34, Math.PI * 1.15, Math.PI * 1.55);
  c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 5; c.lineCap = "round"; c.stroke();
  // floating tools / notes
  rr(c, 96, 150, 40, 52, 5); c.fillStyle = "rgba(255,247,232,.92)"; c.fill();
  star(c, 116, 168, 10, "#ffb340");
  line(c, 104, 188, 128, 188, "#8a8fb0", 3);
  line(c, 104, 196, 122, 196, "#8a8fb0", 3);
}

const SCENES = { festival: drawFestival, reef: drawReef, greenhouse: drawGreenhouse };

// ---------- frame, HUD, overlays ----------
export function buttonsFor(s, muted) {
  const btns = [];
  const y = 726, h = 48;
  btns.push({ id: "hint", x: 32, y, w: 168, h, label: `✦ Hint (${s.hintsLeft})  [H]`, disabled: s.screen !== "playing" || s.hintsLeft <= 0 });
  btns.push({ id: "pause", x: 212, y, w: 150, h, label: s.screen === "paused" ? "▶ Resume [P]" : "❚❚ Pause  [P]", disabled: !(s.screen === "playing" || s.screen === "paused") });
  btns.push({ id: "restart", x: 374, y, w: 150, h, label: "↺ Restart  [R]" });
  btns.push({ id: "mode", x: 536, y, w: 196, h, label: s.mode === "timed" ? "◷ Mode: Timed" : "☼ Mode: Relaxed" });
  btns.push({ id: "mute", x: 744, y, w: 150, h, label: muted ? "♪ Sound: Off [M]" : "♪ Sound: On [M]" });
  LEVELS.forEach((lv, i) => {
    btns.push({
      id: `level${i}`, x: 966 + i * 94, y, w: 86, h,
      label: `${i + 1} ${lv.title.split(" ")[0]}`, active: i === s.levelIndex,
    });
  });
  if (s.screen === "title") {
    btns.push({ id: "play", x: 490, y: 512, w: 300, h: 62, label: "▶  Start spotting", primary: true });
  }
  if (s.screen === "won") {
    if (s.levelIndex < LEVELS.length - 1)
      btns.push({ id: "next", x: 490, y: 500, w: 300, h: 62, label: "Next diorama  →", primary: true });
    else
      btns.push({ id: "again", x: 490, y: 500, w: 300, h: 62, label: "Play the set again", primary: true });
  }
  if (s.screen === "lost") {
    btns.push({ id: "retry", x: 490, y: 500, w: 300, h: 62, label: "↺  Try this diorama again", primary: true });
  }
  if (s.screen === "paused") {
    btns.push({ id: "resume", x: 490, y: 470, w: 300, h: 62, label: "▶  Keep looking", primary: true });
  }
  return btns;
}

function pill(c, x, y, w, h, fill) {
  rr(c, x, y, w, h, h / 2); c.fillStyle = fill; c.fill();
}

function drawButton(c, b, hover) {
  const fill = b.primary ? AMBER : b.active ? "#4a3a75" : "rgba(255,247,232,.12)";
  rr(c, b.x, b.y, b.w, b.h, 14);
  c.fillStyle = b.disabled ? "rgba(255,247,232,.05)" : fill; c.fill();
  c.strokeStyle = b.primary ? "#c97e1e" : b.active ? "#a7e8ff" : "rgba(255,247,232,.35)";
  c.lineWidth = hover && !b.disabled ? 3 : 1.8; c.stroke();
  text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.primary ? 24 : 17,
    b.disabled ? "rgba(255,247,232,.35)" : b.primary ? "#3a2703" : CREAM, "center", "800");
}

// Confetti from fx.js, mirrored onto both panels: a find on the left
// picture celebrates on the right one too, reinforcing the pair.
function drawParticles(c, fx, now) {
  for (const p of fx.particles ?? []) {
    const fade = particleFade(p, now);
    const alpha = fade < 0.6 ? 1 : Math.max(0, 1 - (fade - 0.6) / 0.4);
    if (alpha <= 0) continue;
    for (const panel of PANELS) {
      const x = panel.x + p.x;
      const y = panel.y + p.y;
      c.save();
      c.globalAlpha = alpha;
      c.translate(x, y);
      c.rotate(p.tilt);
      c.fillStyle = p.color;
      const r = p.size * (1 - fade * 0.45);
      if (p.shape === 0) {
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.fill();
      } else if (p.shape === 1) {
        c.fillRect(-r * 1.7, -r * 0.45, r * 3.4, r * 0.9);
      } else {
        c.beginPath();
        c.moveTo(0, -r * 1.5);
        c.lineTo(r, 0);
        c.lineTo(0, r * 1.5);
        c.lineTo(-r, 0);
        c.closePath();
        c.fill();
      }
      c.restore();
    }
  }
  for (const f of fx.floaters ?? []) {
    const at = floaterAt(f, now);
    if (at.done || at.alpha <= 0) continue;
    for (const panel of PANELS) {
      c.save();
      c.globalAlpha = at.alpha;
      text(c, `+${f.points}`, panel.x + at.x, panel.y + at.y - 34, 27, "#ffffff", "center", "900");
      text(c, `+${f.points}`, panel.x + at.x, panel.y + at.y - 36, 27, GREEN, "center", "900");
      c.restore();
    }
  }
}

export function draw(c, s, fx, hoverId, muted, now) {
  // backdrop: deep violet with confetti dust
  grad(c, 0, 0, W, H, [[0, "#171233"], [0.6, "#211748"], [1, "#2c1e5e"]]);
  const dust = ["rgba(255,209,102,.35)", "rgba(255,112,166,.30)", "rgba(112,214,255,.30)", "rgba(167,232,189,.30)"];
  for (let i = 0; i < 80; i++) {
    circ(c, 12 + ((i * 173) % 1256), 10 + ((i * 91) % 780), 1.6, dust[i % 4]);
  }
  // header
  text(c, "Double Take Dioramas", 34, 38, 38, CREAM, "left", "800", "Georgia, serif");
  text(c, `${s.level.title} — ${s.level.subtitle}`, 36, 76, 16.5, "#c3b8ec", "left", "600");
  // stat pills
  const stats = [
    { label: "FOUND", value: `${foundCount(s)} / ${s.level.diffs.length}`, x: 452, w: 150 },
    { label: "SCORE", value: String(s.score), x: 614, w: 140 },
    { label: s.mode === "timed" ? "TIME LEFT" : "TIME", value: formatClock(s.mode === "timed" ? s.timeLeft : s.elapsed), x: 766, w: 150 },
  ];
  for (const st of stats) {
    const danger = st.label === "TIME LEFT" && s.timeLeft <= 30 && s.screen === "playing";
    pill(c, st.x, 22, st.w, 62, danger ? "rgba(239,71,111,.30)" : "rgba(255,247,232,.10)");
    c.strokeStyle = danger ? RED : "rgba(255,247,232,.28)"; c.lineWidth = 1.6;
    rr(c, st.x, 22, st.w, 62, 31); c.stroke();
    text(c, st.label, st.x + st.w / 2, 40, 13, "#c3b8ec", "center", "800");
    text(c, st.value, st.x + st.w / 2, 65, 27, danger ? "#ffc2d1" : CREAM, "center", "800");
  }
  // the remaining counter, impossible to miss
  const left = remaining(s);
  pill(c, 934, 16, 314, 74, left === 0 ? GREEN : AMBER);
  c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 2.5;
  rr(c, 934, 16, 314, 74, 37); c.stroke();
  text(c, left === 0 ? "ALL FOUND ✓" : `${left}  REMAINING`, 1091, 54, 36,
    left === 0 ? "#ffffff" : "#3a2703", "center", "900");

  // pictures in glass-case frames
  PANELS.forEach((p, side) => {
    rr(c, p.x - 8, p.y - 8 + 6, p.w + 16, p.h + 16, 18);
    c.fillStyle = "rgba(0,0,0,.35)"; c.fill();
    rr(c, p.x - 8, p.y - 8, p.w + 16, p.h + 16, 18);
    c.fillStyle = "#f3e9d2"; c.fill();
    c.save();
    rr(c, p.x, p.y, p.w, p.h, 10); c.clip();
    c.translate(p.x, p.y);
    SCENES[s.level.id](c, () => side === 1);
    c.restore();
    // glass sheen
    poly(c, [[p.x + 40, p.y + p.h], [p.x + 190, p.y], [p.x + 270, p.y], [p.x + 120, p.y + p.h]],
      "rgba(255,255,255,.05)");
    // tag
    pill(c, p.x + 14, p.y + 12, side === 0 ? 118 : 142, 30, "rgba(23,18,51,.78)");
    text(c, p.tag, p.x + 14 + (side === 0 ? 59 : 71), p.y + 28, 15, CREAM, "center", "800");
  });

  // hint ring (dashed, wider than the hotspot)
  if (s.hintId && s.screen === "playing") {
    const d = s.level.diffs.find((v) => v.id === s.hintId);
    if (d) {
      const pulse = 1 + Math.sin(now / 220) * 0.07;
      for (const p of PANELS) {
        c.beginPath();
        c.arc(p.x + d.x, p.y + d.y, (d.r + 22) * pulse, 0, Math.PI * 2);
        c.strokeStyle = AMBER; c.lineWidth = 4;
        c.setLineDash([12, 9]); c.stroke(); c.setLineDash([]);
      }
    }
  }
  // found markers on BOTH pictures
  for (const d of s.level.diffs) {
    if (!s.found.has(d.id)) continue;
    const fresh = fx.pulses.some((p) => p.id === d.id);
    for (const p of PANELS) {
      const x = p.x + d.x, y = p.y + d.y, r = Math.max(23, d.r - 14);
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = "rgba(255,255,255,.92)"; c.lineWidth = 8; c.stroke();
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = GREEN; c.lineWidth = 4.5; c.stroke();
      const bx = x + r * 0.72, by = y - r * 0.72;
      circ(c, bx, by, 14, GREEN);
      c.beginPath(); c.arc(bx, by, 14, 0, Math.PI * 2);
      c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke();
      line(c, bx - 6, by, bx - 1.5, by + 5, "#fff", 3.5);
      line(c, bx - 1.5, by + 5, bx + 7, by - 5.5, "#fff", 3.5);
      if (fresh) {
        const pr = r + 10 + Math.sin(now / 130) * 5;
        c.beginPath(); c.arc(x, y, pr, 0, Math.PI * 2);
        c.strokeStyle = "rgba(34,181,115,.55)"; c.lineWidth = 3; c.stroke();
      }
    }
  }
  drawParticles(c, fx, now);
  // miss X marks
  for (const m of fx.misses) {
    const p = PANELS[m.side];
    const x = p.x + m.x, y = p.y + m.y;
    const a = Math.max(0, 1 - (now - m.t) / 900);
    c.globalAlpha = a;
    circ(c, x, y, 17, "rgba(239,71,111,.22)");
    line(c, x - 10, y - 10, x + 10, y + 10, RED, 5);
    line(c, x + 10, y - 10, x - 10, y + 10, RED, 5);
    c.globalAlpha = 1;
  }
  // keyboard cursor
  if (s.cursor.visible && s.screen === "playing") {
    const p = PANELS[s.cursor.side];
    const x = p.x + s.cursor.x, y = p.y + s.cursor.y;
    c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2);
    c.strokeStyle = "#fff"; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2);
    c.strokeStyle = AMBER; c.lineWidth = 2.6; c.stroke();
    line(c, x - 28, y, x - 12, y, AMBER, 3); line(c, x + 12, y, x + 28, y, AMBER, 3);
    line(c, x, y - 28, x, y - 12, AMBER, 3); line(c, x, y + 12, x, y + 28, AMBER, 3);
    circ(c, x, y, 3, AMBER);
  }

  // message bar + progress dots
  pill(c, 32, 648, 1216, 40, "rgba(255,247,232,.10)");
  text(c, s.message || "Click a difference on either diorama.", 640, 669, 20, CREAM, "center", "700");
  const dotsY = 706;
  const total = s.level.diffs.length;
  const startX = 640 - ((total - 1) * 34) / 2;
  for (let i = 0; i < total; i++) {
    const x = startX + i * 34;
    if (i < foundCount(s)) {
      circ(c, x, dotsY, 11, GREEN);
      line(c, x - 5, dotsY, x - 1, dotsY + 4.5, "#fff", 3);
      line(c, x - 1, dotsY + 4.5, x + 6, dotsY - 5, "#fff", 3);
    } else {
      c.beginPath(); c.arc(x, dotsY, 11, 0, Math.PI * 2);
      c.strokeStyle = "rgba(255,247,232,.55)"; c.lineWidth = 2.4; c.stroke();
      text(c, "?", x, dotsY + 1, 14, "rgba(255,247,232,.75)", "center", "800");
    }
  }
  text(c, `Mistakes ${s.mistakes} · Best combo ×${s.bestCombo} · Hints ${s.hintsLeft}/${HINTS_PER_LEVEL}`,
    36, dotsY, 16, "#c3b8ec", "left", "600");
  text(c, "Arrows aim · Tab switch · Enter mark",
    1244, dotsY, 15, "#c3b8ec", "right", "600");

  // overlays first, so their buttons draw on top of the card
  if (s.screen !== "playing") drawOverlay(c, s);
  for (const b of buttonsFor(s, muted)) drawButton(c, b, hoverId === b.id);
}

function drawOverlay(c, s) {
  c.fillStyle = "rgba(23,18,51,.55)";
  c.fillRect(0, 100, W, 548);
  const card = { x: 340, y: 168, w: 600, h: s.screen === "title" ? 428 : 402 };
  rr(c, card.x, card.y + 8, card.w, card.h, 26); c.fillStyle = "rgba(0,0,0,.35)"; c.fill();
  rr(c, card.x, card.y, card.w, card.h, 26); c.fillStyle = CREAM; c.fill();
  c.strokeStyle = AMBER; c.lineWidth = 3.5; c.stroke();
  const cx = 640;
  if (s.screen === "title") {
    text(c, "✦  DOUBLE TAKE DIORAMAS  ✦", cx, 222, 21, "#c97e1e", "center", "800");
    text(c, "Spot the difference", cx, 272, 52, INK, "center", "800", "Georgia, serif");
    text(c, "Three miniature scenes, each built twice — but the", cx, 322, 20, "#55497d", "center", "600");
    text(c, "double was assembled from memory. Click every", cx, 350, 20, "#55497d", "center", "600");
    text(c, "difference on either diorama before time runs out.", cx, 378, 20, "#55497d", "center", "600");
    const rows = [
      "✓  Found differences get a green ring on both dioramas",
      "✦  Three hints per scene · a wrong click costs 25 pts + 5s",
      "◷  Timed or Relaxed · three scenes, 8 → 9 → 10 differences",
    ];
    rows.forEach((r, i) => text(c, r, cx, 424 + i * 30, 18, "#3c3663", "center", "700"));
  } else if (s.screen === "won") {
    text(c, "✦  DIORAMA COMPLETE  ✦", cx, 226, 21, "#22b573", "center", "800");
    text(c, s.level.title, cx, 276, 48, INK, "center", "800", "Georgia, serif");
    text(c, s.rating, cx, 326, 26, "#c97e1e", "center", "800");
    text(c, `Score ${s.score} · Mistakes ${s.mistakes} · Best combo ×${s.bestCombo}`, cx, 368, 20, "#55497d", "center", "700");
    text(c, s.mode === "timed" ? `Finished with ${formatClock(s.timeLeft)} to spare` : `Time ${formatClock(s.elapsed)}`,
      cx, 400, 19, "#55497d", "center", "600");
    if (s.levelIndex >= LEVELS.length - 1)
      text(c, "You spotted every difference in the set. Bravo!", cx, 440, 19, "#3c3663", "center", "700");
  } else if (s.screen === "lost") {
    text(c, "◷  TIME'S UP", cx, 226, 21, RED, "center", "800");
    text(c, `${remaining(s)} still hiding`, cx, 280, 48, INK, "center", "800", "Georgia, serif");
    text(c, `You found ${foundCount(s)} of ${s.level.diffs.length} in ${s.level.title}.`, cx, 332, 20, "#55497d", "center", "700");
    text(c, `Score ${s.score} · Mistakes ${s.mistakes}`, cx, 368, 19, "#55497d", "center", "600");
    text(c, "The green rings show what you already caught.", cx, 408, 18, "#3c3663", "center", "600");
  } else if (s.screen === "paused") {
    text(c, "❚❚  PAUSED", cx, 240, 24, "#c97e1e", "center", "800");
    text(c, "Take a breath.", cx, 296, 46, INK, "center", "800", "Georgia, serif");
    text(c, `${remaining(s)} difference${remaining(s) === 1 ? "" : "s"} still hiding in ${s.level.title}.`, cx, 350, 20, "#55497d", "center", "700");
    text(c, "The clock is stopped while you rest your eyes.", cx, 386, 18, "#55497d", "center", "600");
  }
}
