// All art is drawn in code: the moonlit glasshouse, the gardener,
// eleven kinds of pest, and a vector icon set for cards and relics.
import { G, W, H } from "./state.js";

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export const GAME_FONT = "'Fredoka','Trebuchet MS',Verdana,sans-serif";

// Text stays FLAT: during the scene pass text() only records its calls;
// main.js replays them crisp on a 2D layer above the WebGL shader, so the
// lighting relief never embosses letters.
export const textCalls = [];
export let recordText = false;
export function setRecordText(on) { recordText = on; }

export function drawTextRaw(ctx, str, x, y, size, color, align = "center", weight = 700) {
  // Flat text: no shadow, no emboss, weight clamped to Fredoka's real
  // range so the browser never synthesizes a glitchy faux-bold.
  ctx.font = Math.min(weight, 700) + " " + size + "px " + GAME_FONT;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.save();
  ctx.lineWidth = Math.max(1.2, size / 11);
  ctx.strokeStyle = "rgba(6,18,22,0.55)";
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function text(ctx, str, x, y, size, color, align = "center", weight = 800) {
  if (recordText) {
    const m = ctx.getTransform();
    textCalls.push({
      str, x, y, size, color, align, weight,
      alpha: ctx.globalAlpha,
      matrix: [m.a, m.b, m.c, m.d, m.e, m.f],
    });
    return;
  }
  drawTextRaw(ctx, str, x, y, size, color, align, weight);
}

export function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, color, align = "center") {
  ctx.font = "700 " + size + "px " + GAME_FONT;
  const words = str.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineHeight, size, color, align, 600));
  return lines.length;
}

const stars = Array.from({ length: 130 }, (_, i) => ({
  x: (i * 173) % W, y: (i * 97) % 430, r: 0.8 + (i % 3) * 0.7, tw: i * 0.7,
}));
const fireflies = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 211) % W, y: 180 + ((i * 131) % 380), ph: i * 1.3,
}));

export function drawBackground(ctx, mood = "combat") {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (mood === "boss") { sky.addColorStop(0, "#2a1030"); sky.addColorStop(0.55, "#3d1740"); sky.addColorStop(1, "#160a1e"); }
  else if (mood === "map") { sky.addColorStop(0, "#0a2233"); sky.addColorStop(0.6, "#0e2f33"); sky.addColorStop(1, "#071a17"); }
  else { sky.addColorStop(0, "#123a5e"); sky.addColorStop(0.5, "#155e52"); sky.addColorStop(1, "#0d3325"); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  for (const s of stars) {
    const a = 0.35 + 0.45 * Math.abs(Math.sin(G.time * 0.8 + s.tw));
    circle(ctx, s.x, s.y, s.r, "rgba(220,240,255," + a.toFixed(2) + ")");
  }
  // The great moon behind the glass dome.
  const moon = ctx.createRadialGradient(1060, 110, 10, 1060, 110, 190);
  moon.addColorStop(0, "rgba(255,244,214,0.95)");
  moon.addColorStop(0.28, "rgba(255,236,190,0.55)");
  moon.addColorStop(1, "rgba(255,236,190,0)");
  ctx.fillStyle = moon;
  ctx.fillRect(830, -80, 460, 380);
  circle(ctx, 1060, 110, 58, "#fff3d6");
  circle(ctx, 1042, 96, 10, "#ecd9ae");
  circle(ctx, 1078, 128, 7, "#ecd9ae");
  circle(ctx, 1066, 84, 5, "#f2e2ba");

  // Glass dome ribs.
  ctx.strokeStyle = "rgba(160,220,230,0.16)";
  ctx.lineWidth = 3;
  for (let i = -2; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 220 - 60, H);
    ctx.quadraticCurveTo(640, -260, W - i * 220 + 60, H);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(160,220,230,0.10)";
  for (const y of [120, 230, 350]) {
    ctx.beginPath();
    ctx.ellipse(640, y + 240, 760, 300, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }

  // Distant plant silhouettes and glowing moonpetals.
  for (let i = 0; i < 14; i++) {
    const x = i * 98 + 20;
    const hgt = 120 + ((i * 67) % 130);
    ctx.strokeStyle = "rgba(18,64,48,0.85)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + Math.sin(i * 2.1) * 30, H - hgt * 0.6, x + Math.sin(i * 3.7) * 44, H - hgt);
    ctx.stroke();
    const fx = x + Math.sin(i * 3.7) * 44;
    const fy = H - hgt;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 + i;
      circle(ctx, fx + Math.cos(a) * 11, fy + Math.sin(a) * 11, 8,
        i % 3 === 0 ? "rgba(255,157,196,0.75)" : i % 3 === 1 ? "rgba(183,156,237,0.7)" : "rgba(127,212,193,0.7)");
    }
    circle(ctx, fx, fy, 6, "#ffe9a8");
  }

  // Floor: mossy stone terrace.
  const floor = ctx.createLinearGradient(0, 470, 0, H);
  floor.addColorStop(0, "#17402f");
  floor.addColorStop(1, "#0a241a");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 478, W, H - 478);
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  for (let i = 0; i < 9; i++) ctx.fillRect(i * 160 - 40, 478, 3, H - 478);
  ctx.beginPath();
  ctx.ellipse(640, 492, 620, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(127,212,193,0.10)";
  ctx.fill();

  // Aurora ribbons and giant foreground moonpetals: dense, saturated frame.
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  [["rgba(127,212,193,0.20)", 150], ["rgba(255,157,196,0.16)", 215], ["rgba(183,156,237,0.18)", 95]].forEach(([col, base], k) => {
    ctx.beginPath();
    ctx.moveTo(-40, base + 60);
    for (let x = 0; x <= W; x += 80) {
      ctx.lineTo(x, base + Math.sin(x * 0.006 + G.time * 0.35 + k * 2.1) * 42);
    }
    ctx.lineTo(W + 40, base - 70);
    ctx.lineTo(-40, base - 10);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
  });
  ctx.restore();
  [[46, 668, 54, 336], [150, 706, 38, 276], [1236, 660, 58, 318], [1132, 710, 40, 160], [640, 724, 30, 336]].forEach(([fx, fy, r, hue]) => {
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2 + fx;
      const petal = ctx.createRadialGradient(fx + Math.cos(a) * r * 0.55, fy + Math.sin(a) * r * 0.55, 2, fx + Math.cos(a) * r * 0.55, fy + Math.sin(a) * r * 0.55, r * 0.62);
      petal.addColorStop(0, "hsla(" + hue + ",92%,82%,0.95)");
      petal.addColorStop(1, "hsla(" + hue + ",80%,52%,0.9)");
      circle(ctx, fx + Math.cos(a) * r * 0.55, fy + Math.sin(a) * r * 0.55, r * 0.5, petal);
    }
    const core = ctx.createRadialGradient(fx - 6, fy - 8, 2, fx, fy, r * 0.42);
    core.addColorStop(0, "#fff6cf"); core.addColorStop(1, "#e8a81c");
    circle(ctx, fx, fy, r * 0.38, core);
  });

  // Moonlight rays, mossy ground texture, photographic vignette.
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 5; i++) {
    const grad = ctx.createLinearGradient(1060, 110, 300 + i * 190, H);
    grad.addColorStop(0, "rgba(255,240,200,0.10)");
    grad.addColorStop(1, "rgba(255,240,200,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(1040 + i * 14, 130);
    ctx.lineTo(180 + i * 210, H);
    ctx.lineTo(300 + i * 210, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i < 240; i++) {
    const gx = (i * 271) % W;
    const gy = 486 + ((i * 149) % 226);
    circle(ctx, gx, gy, 1 + (i % 3), i % 4 ? "rgba(160,230,190,0.10)" : "rgba(0,0,0,0.22)");
  }
  const vig = ctx.createRadialGradient(640, 340, 300, 640, 360, 820);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(2,8,10,0.5)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  for (const f of fireflies) {
    const x = f.x + Math.sin(G.time * 0.6 + f.ph) * 22;
    const y = f.y + Math.cos(G.time * 0.8 + f.ph * 1.7) * 14;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(G.time * 1.4 + f.ph));
    circle(ctx, x, y, 2.6, "rgba(255,233,168," + a.toFixed(2) + ")");
  }
}

export function drawIcon(ctx, icon, x, y, size, hue) {
  const c = "hsl(" + hue + ",72%,66%)";
  const dark = "hsl(" + hue + ",55%,34%)";
  ctx.save();
  ctx.translate(x, y);
  const s = size / 40;
  ctx.scale(s, s);
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = dark;
  ctx.fillStyle = c;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const petal = (a, len, wid) => {
    ctx.save(); ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(wid, -len * 0.55, 0, -len);
    ctx.quadraticCurveTo(-wid, -len * 0.55, 0, 0);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  };
  switch (icon) {
    case "moon": case "eclipse":
      ctx.beginPath();
      ctx.arc(0, 0, 16, Math.PI * 0.42, Math.PI * 1.58);
      ctx.arc(8, -3, 12.5, Math.PI * 1.5, Math.PI * 0.5, true);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      circle(ctx, 11, 9, 3, "#ffe9a8");
      break;
    case "petal": case "fern": case "canopy":
      for (let i = 0; i < 5; i++) petal((i / 5) * Math.PI * 2, 17, 7);
      circle(ctx, 0, 0, 5, "#ffe9a8");
      break;
    case "thorn": case "sting": case "fang": case "shard":
      ctx.beginPath(); ctx.moveTo(0, -19); ctx.lineTo(7, 12); ctx.lineTo(0, 6); ctx.lineTo(-7, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    case "bark": case "moss": case "tuber": case "ash": case "shield":
      ctx.beginPath();
      ctx.moveTo(0, -18); ctx.lineTo(14, -11); ctx.lineTo(12, 8); ctx.quadraticCurveTo(6, 17, 0, 19);
      ctx.quadraticCurveTo(-6, 17, -12, 8); ctx.lineTo(-14, -11); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke();
      break;
    case "spore": case "pollen":
      circle(ctx, 0, 4, 10, c); ctx.stroke();
      [[-11, -8], [0, -14], [11, -8], [-6, -16], [7, -17]].forEach(([dx, dy]) => circle(ctx, dx, dy, 4, c));
      break;
    case "drop": case "nectar": case "flask":
      ctx.beginPath();
      ctx.moveTo(0, -18); ctx.quadraticCurveTo(13, 2, 10, 10);
      ctx.quadraticCurveTo(6, 18, 0, 18); ctx.quadraticCurveTo(-6, 18, -10, 10);
      ctx.quadraticCurveTo(-13, 2, 0, -18);
      ctx.fill(); ctx.stroke();
      circle(ctx, -3, 8, 3, "rgba(255,255,255,0.75)");
      break;
    case "seed": case "pod":
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 16, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, 10); ctx.quadraticCurveTo(2, 0, 7, -12); ctx.stroke();
      break;
    case "vine": case "root": case "web": case "hook":
      ctx.beginPath();
      ctx.moveTo(-14, 16);
      ctx.bezierCurveTo(-16, -6, 14, 4, 10, -14);
      ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.stroke();
      petal(-0.7, 13, 6); petal(2.4, 11, 5);
      break;
    case "sun": case "star": case "lantern":
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
        ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18);
        ctx.strokeStyle = c; ctx.lineWidth = 4.5; ctx.stroke();
      }
      circle(ctx, 0, 0, 9, "#ffe9a8"); ctx.strokeStyle = dark; ctx.stroke();
      break;
    case "wing":
      ctx.beginPath(); ctx.ellipse(-9, -4, 12, 7, -0.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(9, -4, 12, 7, 0.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 4, 4, 13, 0, 0, Math.PI * 2); ctx.fillStyle = dark; ctx.fill();
      break;
    case "heart":
      ctx.beginPath();
      ctx.moveTo(0, 15);
      ctx.bezierCurveTo(-20, 0, -13, -16, 0, -7);
      ctx.bezierCurveTo(13, -16, 20, 0, 0, 15);
      ctx.fill(); ctx.stroke();
      break;
    case "crown":
      ctx.beginPath();
      ctx.moveTo(-16, 12); ctx.lineTo(-13, -10); ctx.lineTo(-5, 2); ctx.lineTo(0, -15);
      ctx.lineTo(5, 2); ctx.lineTo(13, -10); ctx.lineTo(16, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    case "key":
      circle(ctx, -7, -7, 9, "transparent"); ctx.strokeStyle = c; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(-7, -7, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(15, 15); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9, 9); ctx.lineTo(15, 5); ctx.moveTo(13, 13); ctx.lineTo(18, 9); ctx.stroke();
      break;
    case "sword": case "swords": case "scythe":
      ctx.strokeStyle = c; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-12, 14); ctx.lineTo(10, -12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -12); ctx.lineTo(16, -17); ctx.lineTo(13, -6); ctx.closePath();
      ctx.fillStyle = c; ctx.fill();
      ctx.strokeStyle = dark; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-6, 6); ctx.lineTo(2, 14); ctx.stroke();
      if (icon === "swords") {
        ctx.strokeStyle = c; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(12, 14); ctx.lineTo(-10, -12); ctx.stroke();
      }
      break;
    case "coin":
      circle(ctx, 0, 0, 15, "#ffd166"); ctx.strokeStyle = "#a8741a"; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
      text(ctx, "G", 0, 1, 17, "#8a5a10");
      break;
    case "chest":
      rr(ctx, -16, -6, 32, 20, 4); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -6, 16, Math.PI, 0); ctx.fill(); ctx.stroke();
      rr(ctx, -4, -4, 8, 10, 2); ctx.fillStyle = "#ffe9a8"; ctx.fill(); ctx.stroke();
      break;
    case "flame":
      ctx.beginPath();
      ctx.moveTo(0, -19);
      ctx.bezierCurveTo(13, -4, 14, 8, 6, 15);
      ctx.quadraticCurveTo(0, 19, -6, 15);
      ctx.bezierCurveTo(-14, 8, -10, -6, 0, -19);
      ctx.fill(); ctx.stroke();
      circle(ctx, 0, 8, 5, "#ffe9a8");
      break;
    case "hex":
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.5;
        const px = Math.cos(a) * 15, py = Math.sin(a) * 15;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    case "bolt":
      ctx.beginPath();
      ctx.moveTo(4, -19); ctx.lineTo(-9, 3); ctx.lineTo(-1, 3); ctx.lineTo(-5, 19); ctx.lineTo(10, -4); ctx.lineTo(1, -4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    case "clock":
      circle(ctx, 0, 0, 16, "#fff6dd"); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -10); ctx.moveTo(0, 0); ctx.lineTo(8, 4); ctx.stroke();
      break;
    case "storm": case "prism":
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(16, 13); ctx.lineTo(-16, 13); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 13); ctx.stroke();
      break;
    case "up":
      ctx.beginPath();
      ctx.moveTo(0, -17); ctx.lineTo(12, -3); ctx.lineTo(5, -3); ctx.lineTo(5, 16);
      ctx.lineTo(-5, 16); ctx.lineTo(-5, -3); ctx.lineTo(-12, -3); ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    default:
      for (let i = 0; i < 5; i++) petal((i / 5) * Math.PI * 2, 16, 7);
      circle(ctx, 0, 0, 5, "#ffe9a8");
  }
  ctx.restore();
}

export function drawGardener(ctx, x, y, scale = 1) {
  const bob = Math.sin(G.time * 2.1) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  // Shadow
  ctx.beginPath(); ctx.ellipse(0, 118 - bob, 72, 16, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fill();
  // Cloak
  const cloak = ctx.createRadialGradient(-26, -52, 10, 0, 30, 150);
  cloak.addColorStop(0, "#4fc7a5");
  cloak.addColorStop(0.5, "#2e7d6b");
  cloak.addColorStop(1, "#0f3a33");
  ctx.beginPath();
  ctx.moveTo(0, -72);
  ctx.bezierCurveTo(52, -58, 62, 30, 76, 112);
  ctx.quadraticCurveTo(0, 92, -76, 112);
  ctx.bezierCurveTo(-62, 30, -52, -58, 0, -72);
  ctx.fillStyle = cloak; ctx.fill();
  ctx.strokeStyle = "#0b2e2a"; ctx.lineWidth = 4; ctx.stroke();
  // Cloak folds and woven shading.
  ctx.strokeStyle = "rgba(8,42,36,0.45)";
  ctx.lineWidth = 3;
  [-44, -22, 4, 30, 52].forEach((fx, i) => {
    ctx.beginPath();
    ctx.moveTo(fx * 0.55, -48);
    ctx.quadraticCurveTo(fx, 30, fx * 1.18, 104 - Math.abs(i - 2) * 4);
    ctx.stroke();
  });
  ctx.strokeStyle = "rgba(190,255,230,0.28)";
  ctx.lineWidth = 2;
  [-34, -8, 18, 42].forEach((fx) => {
    ctx.beginPath();
    ctx.moveTo(fx * 0.55, -44);
    ctx.quadraticCurveTo(fx, 28, fx * 1.15, 100);
    ctx.stroke();
  });
  // Petal trim
  for (let i = -3; i <= 3; i++) {
    circle(ctx, i * 20, 102 - Math.abs(i) * 3, 9, i % 2 ? "#ff9dc4" : "#b79ced");
  }
  // Sash and satchel
  ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-34, -18); ctx.lineTo(38, 44); ctx.stroke();
  rr(ctx, 26, 34, 42, 36, 8); ctx.fillStyle = "#8a5a34"; ctx.fill();
  ctx.strokeStyle = "#5d3a1e"; ctx.lineWidth = 3; ctx.stroke();
  drawIcon(ctx, "petal", 47, 52, 26, 336);
  // Head, hair, hat
  const face = ctx.createRadialGradient(-12, -100, 4, 0, -86, 40);
  face.addColorStop(0, "#ffe3c2"); face.addColorStop(0.6, "#f6cfa8"); face.addColorStop(1, "#d99e72");
  circle(ctx, 0, -86, 34, face);
  const hair = ctx.createRadialGradient(-14, -116, 4, 0, -92, 42);
  hair.addColorStop(0, "#9a6fc0"); hair.addColorStop(0.55, "#5b3a6e"); hair.addColorStop(1, "#33203f");
  ctx.beginPath(); ctx.arc(0, -92, 36, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fillStyle = hair; ctx.fill();
  ctx.strokeStyle = "rgba(230,205,255,0.4)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) {
    const hx = -30 + i * 7.5;
    ctx.beginPath();
    ctx.moveTo(hx, -122 + Math.abs(i - 4) * 3);
    ctx.quadraticCurveTo(hx + 3, -104, hx - 2, -88);
    ctx.stroke();
  }
  // Nose and shaded cheeks for a less flat face.
  ctx.strokeStyle = "rgba(160,100,70,0.7)"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(1, -82); ctx.quadraticCurveTo(4, -76, 0, -73); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -108, 58, 13, -0.06, 0, Math.PI * 2);
  ctx.fillStyle = "#1d5c50"; ctx.fill();
  ctx.strokeStyle = "#0b2e2a"; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -122, 34, 22, 0, Math.PI, 0);
  ctx.fillStyle = "#2e7d6b"; ctx.fill(); ctx.stroke();
  drawIcon(ctx, "moon", 30, -118, 30, 318);
  // Eyes
  circle(ctx, -12, -84, 3.6, "#263238");
  circle(ctx, 12, -84, 3.6, "#263238");
  ctx.beginPath(); ctx.arc(0, -72, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = "#8a5a4a"; ctx.lineWidth = 3; ctx.stroke();
  circle(ctx, -22, -74, 6, "rgba(255,157,196,0.55)");
  circle(ctx, 22, -74, 6, "rgba(255,157,196,0.55)");
  // Staff with moonpetal lantern
  ctx.strokeStyle = "#6e4a2a"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(64, 108); ctx.lineTo(84, -118); ctx.stroke();
  const glow = ctx.createRadialGradient(88, -132, 4, 88, -132, 62);
  glow.addColorStop(0, "rgba(255,233,168,0.9)");
  glow.addColorStop(1, "rgba(255,233,168,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(20, -200, 140, 140);
  drawIcon(ctx, "petal", 88, -132, 52, 318);
  // Arm
  ctx.strokeStyle = "#2e7d6b"; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(34, -30); ctx.quadraticCurveTo(66, -8, 74, 18); ctx.stroke();
  circle(ctx, 75, 20, 9, "#f6cfa8");
  ctx.restore();
}

export function drawFoe(ctx, foe, x, y) {
  const s = (foe.scale || 1) * 1.22;
  const bob = Math.sin(G.time * 2.4 + x * 0.01) * 5;
  const lunge = foe.lunge && G.time - foe.lunge < 0.35 ? -26 * Math.sin((G.time - foe.lunge) / 0.35 * Math.PI) : 0;
  const flash = foe.flash && G.time - foe.flash < 0.16;
  ctx.save();
  ctx.translate(x + lunge, y + bob);
  ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 104 - bob / s, 78, 16, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.38)"; ctx.fill();
  // 3D volume: every fill is a lit sphere gradient, light from top-left.
  const vol = (h, sat, hi, mid, lo) => {
    const g = ctx.createRadialGradient(-34, -46, 8, 0, 6, 128);
    g.addColorStop(0, "hsl(" + h + "," + sat + "%," + hi + "%)");
    g.addColorStop(0.45, "hsl(" + h + "," + sat + "%," + mid + "%)");
    g.addColorStop(1, "hsl(" + h + "," + sat + "%," + lo + "%)");
    return g;
  };
  const body = flash ? "#ffffff" : vol(foe.hue, 72, 74, 52, 30);
  const dark = flash ? "#ffd9d9" : vol(foe.hue, 60, 48, 32, 16);
  const light = flash ? "#ffffff" : vol(foe.hue, 82, 88, 72, 50);
  ctx.lineWidth = 4;
  ctx.strokeStyle = dark;
  const eye = (ex, ey, r = 5) => {
    const white = ctx.createRadialGradient(ex - r * 0.4, ey - r * 0.5, 1, ex, ey, r + 4);
    white.addColorStop(0, "#ffffff"); white.addColorStop(1, "#d8cdb4");
    circle(ctx, ex, ey, r + 3.5, white);
    const iris = ctx.createRadialGradient(ex - 2, ey - 2, 0.5, ex - 1.5, ey, r);
    iris.addColorStop(0, "hsl(" + foe.hue + ",85%,62%)");
    iris.addColorStop(0.65, "hsl(" + foe.hue + ",75%,34%)");
    iris.addColorStop(1, "#10181c");
    circle(ctx, ex - 1.5, ey, r, iris);
    circle(ctx, ex - 1.5, ey, r * 0.45, "#0a0f12");
    circle(ctx, ex - 3, ey - 2.5, 1.9, "#ffffff");
    ctx.beginPath(); ctx.arc(ex, ey - 1, r + 3.5, Math.PI * 1.08, Math.PI * 1.72);
    ctx.strokeStyle = "rgba(20,26,28,0.75)"; ctx.lineWidth = 2.2; ctx.stroke();
  };
  const legs = (n, spread, len) => {
    ctx.strokeStyle = dark; ctx.lineWidth = 6;
    for (let i = 0; i < n; i++) {
      const lx = -spread + (2 * spread * i) / Math.max(1, n - 1);
      ctx.beginPath();
      ctx.moveTo(lx, 58);
      ctx.quadraticCurveTo(lx * 1.25, 84, lx * 1.15, 58 + len);
      ctx.stroke();
    }
  };
  switch (foe.kind) {
    case "beetle": {
      legs(4, 44, 44);
      ctx.beginPath(); ctx.ellipse(0, 6, 66, 58, 0, 0, Math.PI * 2); ctx.fillStyle = body; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-24, -6, 30, 48, 0.25, 0, Math.PI * 2); ctx.fillStyle = light; ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(0, 60); ctx.stroke();
      circle(ctx, -34, -34, 17, dark);
      eye(-40, -38); eye(-26, -44, 4);
      ctx.strokeStyle = dark; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-44, -50); ctx.quadraticCurveTo(-70, -78, -88, -70); ctx.stroke();
      drawIcon(ctx, "crown", 18, -38, 34, 48);
      break;
    }
    case "snail": {
      ctx.beginPath(); ctx.ellipse(6, 62, 78, 30, 0, 0, Math.PI * 2); ctx.fillStyle = light; ctx.fill(); ctx.stroke();
      circle(ctx, 22, -6, 58, body); ctx.stroke();
      ctx.beginPath(); ctx.arc(22, -6, 40, 0.4, 5.6); ctx.strokeStyle = dark; ctx.lineWidth = 7; ctx.stroke();
      ctx.beginPath(); ctx.arc(22, -6, 22, 0.4, 5.6); ctx.stroke();
      circle(ctx, 22, -6, 8, dark);
      ctx.strokeStyle = dark; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-52, 34); ctx.quadraticCurveTo(-66, -16, -58, -44); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-34, 38); ctx.quadraticCurveTo(-40, -8, -28, -38); ctx.stroke();
      eye(-58, -50); eye(-27, -44);
      break;
    }
    case "moth": case "firefly": {
      const flap = Math.sin(G.time * 9 + x) * 0.28;
      ctx.save(); ctx.rotate(-0.55 - flap);
      ctx.beginPath(); ctx.ellipse(-52, -34, 58, 30, -0.5, 0, Math.PI * 2); ctx.fillStyle = light; ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.rotate(0.55 + flap);
      ctx.beginPath(); ctx.ellipse(52, -34, 58, 30, 0.5, 0, Math.PI * 2); ctx.fillStyle = light; ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, 16, 30, 56, 0, 0, Math.PI * 2); ctx.fillStyle = body; ctx.fill(); ctx.stroke();
      circle(ctx, 0, -42, 27, dark);
      eye(-11, -46, 6); eye(11, -46, 6);
      if (foe.kind === "firefly") {
        const glow = ctx.createRadialGradient(0, 52, 4, 0, 52, 66);
        glow.addColorStop(0, "rgba(255,240,170,0.95)"); glow.addColorStop(1, "rgba(255,240,170,0)");
        ctx.fillStyle = glow; ctx.fillRect(-70, -16, 140, 140);
        circle(ctx, 0, 52, 17, "#ffe9a8");
      }
      break;
    }
    case "mantis": {
      legs(4, 38, 50);
      ctx.beginPath(); ctx.ellipse(8, 22, 34, 62, -0.25, 0, Math.PI * 2); ctx.fillStyle = body; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -38); ctx.lineTo(22, -78); ctx.lineTo(44, -36); ctx.closePath();
      ctx.fillStyle = light; ctx.fill(); ctx.stroke();
      eye(8, -56, 6); eye(28, -52, 5);
      ctx.strokeStyle = dark; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(-18, -6); ctx.quadraticCurveTo(-78, -34, -84, 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, 2); ctx.quadraticCurveTo(76, -22, 70, 34); ctx.stroke();
      ctx.strokeStyle = "#e8f6df"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-84, 22); ctx.lineTo(-96, 52); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(70, 34); ctx.lineTo(84, 60); ctx.stroke();
      break;
    }
    case "shroom": {
      ctx.beginPath(); ctx.ellipse(0, 38, 42, 58, 0, 0, Math.PI * 2); ctx.fillStyle = "#f3e2c2"; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -8, 78, Math.PI, 0);
      ctx.quadraticCurveTo(50, 22, 0, 14); ctx.quadraticCurveTo(-50, 22, -78, -8);
      ctx.fillStyle = body; ctx.fill(); ctx.stroke();
      [[-40, -48, 13], [6, -66, 16], [44, -40, 11], [-8, -34, 9]].forEach(([dx, dy, r]) => circle(ctx, dx, dy, r, "rgba(255,248,230,0.85)"));
      eye(-16, 30, 6); eye(16, 30, 6);
      ctx.beginPath(); ctx.arc(0, 52, 13, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(-38, 34); ctx.quadraticCurveTo(-72, 52, -66, 84); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(38, 34); ctx.quadraticCurveTo(72, 52, 66, 84); ctx.stroke();
      break;
    }
    case "wasp": {
      const flap = Math.sin(G.time * 13 + x) * 0.3;
      ctx.save(); ctx.rotate(-0.4 - flap);
      ctx.beginPath(); ctx.ellipse(-34, -58, 52, 20, -0.6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(220,245,255,0.75)"; ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(14, 24, 52, 40, 0.5, 0, Math.PI * 2); ctx.fillStyle = body; ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(14, 24); ctx.rotate(0.5);
      ctx.fillStyle = dark;
      [-26, -4, 18].forEach((dx) => ctx.fillRect(dx, -40, 11, 80));
      ctx.restore();
      circle(ctx, -42, -24, 30, dark);
      eye(-52, -30, 7); eye(-34, -38, 5);
      ctx.beginPath(); ctx.moveTo(58, 52); ctx.lineTo(92, 74); ctx.lineTo(52, 70); ctx.closePath();
      ctx.fillStyle = "#f6ead2"; ctx.fill(); ctx.stroke();
      legs(4, 34, 36);
      break;
    }
    case "caterpillar": {
      for (let i = 4; i >= 0; i--) {
        const cx = -58 + i * 30;
        const cy = 44 - Math.sin(i * 1.2 + G.time * 3) * 7;
        circle(ctx, cx, cy, 34 - i * 1.5, i % 2 ? light : body);
        ctx.stroke();
        circle(ctx, cx - 8, cy - 16, 6, dark);
      }
      eye(-72, 30, 6); eye(-54, 24, 5);
      ctx.strokeStyle = dark; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-78, 12); ctx.quadraticCurveTo(-96, -18, -110, -12); ctx.stroke();
      drawIcon(ctx, "petal", 40, -2, 40, 336);
      break;
    }
    case "spider": {
      ctx.strokeStyle = dark; ctx.lineWidth = 7;
      for (let i = 0; i < 4; i++) {
        const ly = -22 + i * 26;
        ctx.beginPath(); ctx.moveTo(-30, ly); ctx.quadraticCurveTo(-86, ly - 26, -92, ly + 44); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(30, ly); ctx.quadraticCurveTo(86, ly - 26, 92, ly + 44); ctx.stroke();
      }
      ctx.beginPath(); ctx.ellipse(0, 22, 48, 54, 0, 0, Math.PI * 2); ctx.fillStyle = body; ctx.fill(); ctx.stroke();
      circle(ctx, 0, -38, 32, dark);
      eye(-13, -44, 6); eye(13, -44, 6); eye(-24, -30, 4); eye(24, -30, 4);
      ctx.beginPath(); ctx.moveTo(-12, -18); ctx.lineTo(-6, -2); ctx.lineTo(0, -16); ctx.lineTo(6, -2); ctx.lineTo(12, -18);
      ctx.fillStyle = "#fff8e6"; ctx.fill();
      drawIcon(ctx, "moon", 0, 30, 40, 318);
      break;
    }
    case "keeper": {
      // The Vault Keeper: a towering moth-priest of the moonpetals.
      const flap = Math.sin(G.time * 3.2) * 0.12;
      ctx.save(); ctx.rotate(-0.5 - flap);
      ctx.beginPath(); ctx.ellipse(-78, -52, 92, 44, -0.55, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(183,156,237,0.8)"; ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.rotate(0.5 + flap);
      ctx.beginPath(); ctx.ellipse(78, -52, 92, 44, 0.55, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,157,196,0.8)"; ctx.fill(); ctx.stroke();
      ctx.restore();
      const robe = ctx.createLinearGradient(0, -80, 0, 115);
      robe.addColorStop(0, flash ? "#ffffff" : "#5b2a6e");
      robe.addColorStop(1, flash ? "#ffe0e0" : "#2a1238");
      ctx.beginPath();
      ctx.moveTo(0, -78);
      ctx.bezierCurveTo(58, -60, 66, 40, 84, 112);
      ctx.quadraticCurveTo(0, 90, -84, 112);
      ctx.bezierCurveTo(-66, 40, -58, -60, 0, -78);
      ctx.fillStyle = robe; ctx.fill(); ctx.stroke();
      drawIcon(ctx, "key", 0, 18, 64, 48);
      circle(ctx, 0, -96, 36, flash ? "#ffffff" : "#f6e3c8");
      ctx.beginPath(); ctx.arc(0, -102, 38, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fillStyle = dark; ctx.fill();
      drawIcon(ctx, "crown", 0, -140, 58, 48);
      eye(-13, -94, 6); eye(13, -94, 6);
      ctx.beginPath(); ctx.arc(0, -76, 10, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = "#8a5a4a"; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.strokeStyle = "#6e4a2a"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(72, 110); ctx.lineTo(96, -120); ctx.stroke();
      drawIcon(ctx, "moon", 100, -138, 54, 318);
      break;
    }
    default: {
      circle(ctx, 0, 0, 56, body); ctx.stroke();
      eye(-18, -10, 7); eye(18, -10, 7);
    }
  }
  // Surface texture: speckles, segment arcs, fine hairs — breaks the flat fill.
  if (!flash) {
    ctx.save();
    for (let i = 0; i < 46; i++) {
      const a = i * 2.399 + foe.hue;
      const rad = 12 + ((i * 37) % 58);
      const sx = Math.cos(a) * rad * 1.05;
      const sy = Math.sin(a) * rad * 0.92 + 4;
      circle(ctx, sx, sy, 1.4 + (i % 4), i % 3 ? "hsla(" + foe.hue + ",70%,26%,0.20)" : "hsla(" + foe.hue + ",90%,84%,0.22)");
    }
    ctx.strokeStyle = "hsla(" + foe.hue + ",65%,24%,0.28)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(0, 66, 34 + i * 17, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
    }
    ctx.strokeStyle = "hsla(" + foe.hue + ",80%,88%,0.35)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 22; i++) {
      const a = Math.PI * (1.05 + (i % 11) * 0.09);
      const hx = Math.cos(a) * 72;
      const hy = Math.sin(a) * 68 + 2;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + Math.cos(a) * 9, hy + Math.sin(a) * 9 - 3);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Glossy 3D finish: specular sheen, rim light, ground bounce.
  if (!flash) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const sheen = ctx.createRadialGradient(-30, -52, 2, -30, -52, 62);
    sheen.addColorStop(0, "rgba(255,255,255,0.34)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.beginPath(); ctx.ellipse(-30, -52, 46, 30, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "hsla(" + foe.hue + ",90%,82%,0.32)";
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 2, 74, Math.PI * 1.12, Math.PI * 1.62); ctx.stroke();
    const bounce = ctx.createRadialGradient(0, 96, 4, 0, 96, 84);
    bounce.addColorStop(0, "hsla(" + foe.hue + ",85%,65%,0.35)");
    bounce.addColorStop(1, "hsla(" + foe.hue + ",85%,65%,0)");
    ctx.fillStyle = bounce;
    ctx.beginPath(); ctx.ellipse(0, 96, 84, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
