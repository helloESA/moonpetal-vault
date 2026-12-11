// Card faces: cost orb, illustrated art window, type ribbon, rules text,
// rarity gem. The same face renders in hand, draft, shop and pickers.
import { cardView, RARITY_COLORS } from "./data-cards.js";
import { rr, circle, text, wrapText, drawIcon } from "./art.js";

export const CARD_W = 150;
export const CARD_H = 212;

export function drawCard(ctx, instance, x, y, opts = {}) {
  const card = cardView(instance);
  const scale = opts.scale || 1;
  const w = CARD_W * scale;
  const h = CARD_H * scale;
  const affordable = opts.affordable !== false;
  ctx.save();
  ctx.translate(x, y);
  if (opts.angle) ctx.rotate(opts.angle);
  ctx.translate(-w / 2, -h / 2);
  ctx.scale(scale, scale);

  // Drop shadow and frame.
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = opts.hover ? 26 : 14;
  ctx.shadowOffsetY = opts.hover ? 14 : 7;
  const frame = ctx.createLinearGradient(0, 0, 0, CARD_H);
  if (card.type === "Attack") { frame.addColorStop(0, "#7a2e35"); frame.addColorStop(1, "#471a22"); }
  else if (card.type === "Power") { frame.addColorStop(0, "#5b2a6e"); frame.addColorStop(1, "#33163f"); }
  else { frame.addColorStop(0, "#1d5c50"); frame.addColorStop(1, "#0f352e"); }
  rr(ctx, 0, 0, CARD_W, CARD_H, 13);
  ctx.fillStyle = frame;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.hover ? "#ffe9a8" : RARITY_COLORS[card.rarity];
  ctx.lineWidth = opts.hover ? 4 : 2.6;
  ctx.stroke();
  rr(ctx, 5, 5, CARD_W - 10, CARD_H - 10, 10);
  ctx.strokeStyle = "rgba(255,240,210,0.35)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Name banner.
  rr(ctx, 10, 9, CARD_W - 20, 30, 8);
  ctx.fillStyle = "rgba(10,18,24,0.72)";
  ctx.fill();
  let nameSize = 17.5;
  ctx.font = "700 " + nameSize + "px 'Arial Rounded MT Bold','Trebuchet MS',Verdana,sans-serif";
  while (ctx.measureText(card.name).width > 94 && nameSize > 10) {
    nameSize -= 0.5;
    ctx.font = "700 " + nameSize + "px 'Arial Rounded MT Bold','Trebuchet MS',Verdana,sans-serif";
  }
  text(ctx, card.name, 92, 25, nameSize, "#fff3d6");

  // Art window: a little scene, not a flat icon.
  ctx.save();
  rr(ctx, 12, 44, CARD_W - 24, 78, 9);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 44, 0, 122);
  sky.addColorStop(0, "hsl(" + card.hue + ",62%,30%)");
  sky.addColorStop(1, "hsl(" + ((card.hue + 50) % 360) + ",58%,16%)");
  ctx.fillStyle = sky;
  ctx.fillRect(12, 44, CARD_W - 24, 78);
  circle(ctx, 112, 62, 15, "rgba(255,243,214,0.9)");
  for (let i = 0; i < 9; i++) {
    circle(ctx, 20 + ((i * 37) % 110), 52 + ((i * 23) % 40), 1.6, "rgba(255,255,255,0.8)");
  }
  ctx.beginPath();
  ctx.ellipse(CARD_W / 2, 128, 86, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = "hsl(" + card.hue + ",45%,20%)";
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    const gx = 24 + i * 21;
    ctx.strokeStyle = "hsl(" + card.hue + ",55%,38%)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx, 122);
    ctx.quadraticCurveTo(gx + 5, 104, gx + (i % 2 ? 9 : -7), 96);
    ctx.stroke();
  }
  drawIcon(ctx, card.icon, CARD_W / 2, 84, 62, card.hue);
  ctx.restore();
  rr(ctx, 12, 44, CARD_W - 24, 78, 9);
  ctx.strokeStyle = "rgba(255,240,210,0.5)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Type ribbon.
  rr(ctx, 34, 118, CARD_W - 68, 21, 10);
  ctx.fillStyle = card.type === "Attack" ? "#a63d40" : card.type === "Power" ? "#7a4396" : "#2e7d6b";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,240,210,0.6)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  text(ctx, card.type.toUpperCase(), CARD_W / 2, 129, 12.5, "#fff6dd");

  // Rules text on parchment.
  rr(ctx, 11, 143, CARD_W - 22, 56, 8);
  ctx.fillStyle = "#f6ead2";
  ctx.fill();
  wrapText(ctx, card.text, CARD_W / 2, 158, CARD_W - 34, 17, 14.5, "#33302a");

  // Cost orb.
  const orb = ctx.createRadialGradient(17, 15, 2, 22, 22, 21);
  orb.addColorStop(0, affordable ? "#ffeeb8" : "#c9c9c9");
  orb.addColorStop(0.55, affordable ? "#f2c14e" : "#8a8a8a");
  orb.addColorStop(1, affordable ? "#b97e14" : "#555555");
  circle(ctx, 22, 22, 19, orb);
  ctx.beginPath(); ctx.arc(22, 22, 19, 0, Math.PI * 2);
  ctx.strokeStyle = "#6e4a08"; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, String(card.cost), 22, 23, 21, "#4a2f04");

  // Rarity gem.
  ctx.save();
  ctx.translate(CARD_W / 2, CARD_H - 7);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = RARITY_COLORS[card.rarity];
  ctx.fillRect(-5, -5, 10, 10);
  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-5, -5, 10, 10);
  ctx.restore();

  if (!affordable) {
    rr(ctx, 0, 0, CARD_W, CARD_H, 13);
    ctx.fillStyle = "rgba(8,12,18,0.45)";
    ctx.fill();
  }
  ctx.restore();
  return { x: x - w / 2, y: y - h / 2, w, h };
}

export function drawCardBack(ctx, x, y, scale = 1, label = "") {
  const w = 92 * scale;
  const h = 128 * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;
  rr(ctx, -46, -64, 92, 128, 10);
  const g = ctx.createLinearGradient(0, -64, 0, 64);
  g.addColorStop(0, "#2a4a6e");
  g.addColorStop(1, "#16283f");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = "#9fd8ff";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  rr(ctx, -38, -56, 76, 112, 8);
  ctx.strokeStyle = "rgba(255,240,210,0.45)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  drawIcon(ctx, "moon", 0, -14, 54, 318);
  drawIcon(ctx, "petal", 0, 30, 40, 150);
  if (label) text(ctx, label, 0, 84, 17, "#fff3d6");
  ctx.restore();
  return { x: x - w / 2, y: y - h / 2, w, h };
}
