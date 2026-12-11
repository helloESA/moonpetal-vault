// Screen rendering: title, branching map, combat, draft rewards, shop,
// rest, events, treasure, pickers and run summaries. Every clickable
// region is registered in G.buttons for the input module.
import { G, W, H, hasRelic } from "./state.js";
import { rr, circle, text, wrapText, drawBackground, drawIcon, drawGardener, drawFoe } from "./art.js";
import { drawCard, drawCardBack } from "./render-cards.js";
import { intentLabel } from "./data-foes.js";
import { cardView } from "./data-cards.js";
import { relicById, potionById } from "./data-relics.js";
import { NODE_STYLE, reachableNodes } from "./map.js";
import { enemyPos, PLAYER_POS } from "./combat.js";
import { isMuted } from "./audio.js";

export function button(ctx, x, y, w, h, label, action, arg = null, opts = {}) {
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  G.buttons.push({ x, y, w, h, action, arg });
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = hover ? 16 : 8;
  ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, opts.radius || 14);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (opts.disabled) { g.addColorStop(0, "#4a5560"); g.addColorStop(1, "#333c44"); }
  else if (opts.primary) { g.addColorStop(0, hover ? "#ffd98a" : "#f2c14e"); g.addColorStop(1, "#c98f1d"); }
  else { g.addColorStop(0, hover ? "#2e7d6b" : "#1d5c50"); g.addColorStop(1, "#123c34"); }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = hover && !opts.disabled ? "#ffe9a8" : "rgba(255,240,210,0.55)";
  ctx.lineWidth = hover ? 3 : 2;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 21,
    opts.primary ? "#4a2f04" : "#fff6dd");
  ctx.restore();
  return hover;
}

function panel(ctx, x, y, w, h, alpha = 0.82) {
  rr(ctx, x, y, w, h, 20);
  ctx.fillStyle = "rgba(9,24,30," + alpha + ")";
  ctx.fill();
  ctx.strokeStyle = "rgba(159,216,255,0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function hpBar(ctx, x, y, w, hp, maxHp, block = 0) {
  rr(ctx, x - w / 2, y, w, 20, 10);
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    rr(ctx, x - w / 2 + 2, y + 2, (w - 4) * frac, 16, 8);
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, "#e84a4a");
    g.addColorStop(1, "#ff8f6b");
    ctx.fillStyle = g;
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,240,210,0.7)";
  ctx.lineWidth = 1.6;
  rr(ctx, x - w / 2, y, w, 20, 10);
  ctx.stroke();
  text(ctx, hp + " / " + maxHp, x, y + 11, 15, "#ffffff");
  if (block > 0) {
    circle(ctx, x - w / 2 - 4, y + 10, 17, "#3d7ea6");
    ctx.beginPath(); ctx.arc(x - w / 2 - 4, y + 10, 17, 0, Math.PI * 2);
    ctx.strokeStyle = "#bfe6ff"; ctx.lineWidth = 2.4; ctx.stroke();
    text(ctx, String(block), x - w / 2 - 4, y + 11, 16, "#ffffff");
  }
}

function statusChips(ctx, x, y, chips) {
  const shown = chips.filter((c) => c.n > 0);
  if (!shown.length) return;
  const totalW = shown.length * 62;
  shown.forEach((chip, i) => {
    const cx = x - totalW / 2 + 31 + i * 62;
    rr(ctx, cx - 29, y, 58, 27, 13);
    ctx.fillStyle = chip.color;
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    text(ctx, chip.label + " " + chip.n, cx, y + 14, 14.5, "#10202a");
  });
}

export function drawHud(ctx) {
  rr(ctx, 0, -14, W, 66, 14);
  ctx.fillStyle = "rgba(7,19,28,0.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(159,216,255,0.3)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  drawIcon(ctx, "moon", 34, 26, 34, 318);
  text(ctx, "MOONPETAL VAULT", 56, 27, 19, "#fff3d6", "left");
  // HP
  drawIcon(ctx, "heart", 300, 26, 30, 350);
  text(ctx, G.hp + " / " + G.maxHp, 322, 27, 20, G.hp <= 18 ? "#ff8f8f" : "#ffffff", "left");
  // Gold
  drawIcon(ctx, "coin", 452, 26, 30, 48);
  text(ctx, String(G.gold), 474, 27, 20, "#ffd166", "left");
  // Floor
  text(ctx, "Floor " + Math.min(16, G.floor + 1) + " / 16", 590, 27, 19, "#bfe6ff", "left");
  // Deck button
  button(ctx, 760, 9, 150, 36, "Deck (" + G.deck.length + ")", "toggle-deck", null, { size: 17, radius: 10 });
  text(ctx, isMuted() ? "M: sound off" : "M: sound on", 1258, 27, 15, "#9db8c9", "right", 600);
  // Relic row
  G.relics.forEach((id, i) => {
    const relic = relicById(id);
    if (!relic) return;
    const x = 40 + i * 52;
    const y = 86;
    circle(ctx, x, y, 22, "rgba(9,24,30,0.85)");
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 2.2; ctx.stroke();
    drawIcon(ctx, relic.icon, x, y, 32, relic.hue);
    if (Math.hypot(G.mouse.x - x, G.mouse.y - y) < 24) {
      panel(ctx, x - 6, y + 30, 300, 74, 0.94);
      text(ctx, relic.name, x + 12, y + 50, 17, "#ffe9a8", "left");
      wrapText(ctx, relic.text, x + 12, y + 74, 272, 18, 14.5, "#e8f2e4", "left");
    }
  });
  // Potion belt
  G.potions.forEach((id, i) => {
    const x = 1136 + i * 52;
    const y = 86;
    circle(ctx, x, y, 22, "rgba(9,24,30,0.85)");
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.strokeStyle = id ? "#7fd4c1" : "rgba(157,184,201,0.4)";
    ctx.lineWidth = 2.2; ctx.stroke();
    if (id) {
      const potion = potionById(id);
      drawIcon(ctx, potion.icon, x, y, 32, potion.hue);
      if (G.screen === "combat") G.buttons.push({ x: x - 24, y: y - 24, w: 48, h: 48, action: "potion", arg: i });
      if (Math.hypot(G.mouse.x - x, G.mouse.y - y) < 24) {
        panel(ctx, x - 294, y + 30, 300, 74, 0.94);
        text(ctx, potion.name + (G.screen === "combat" ? "  (click to use)" : ""), x - 276, y + 50, 17, "#ffe9a8", "left");
        wrapText(ctx, potion.text, x - 276, y + 74, 272, 18, 14.5, "#e8f2e4", "left");
      }
    }
  });
  if (G.message && G.time < G.messageUntil) {
    const w = Math.min(760, 60 + G.message.length * 9.5);
    panel(ctx, 640 - w / 2, 62, w, 42, 0.88);
    text(ctx, G.message, 640, 84, 19, "#fff3d6");
  }
}

function drawTitle(ctx) {
  drawBackground(ctx, "combat");
  drawGardener(ctx, 250, 400, 1.25);
  drawFoe(ctx, { kind: "keeper", hue: 318, scale: 1.35 }, 1045, 385);
  drawFoe(ctx, { kind: "moth", hue: 276, scale: 0.9 }, 855, 250);
  drawFoe(ctx, { kind: "shroom", hue: 18, scale: 0.85 }, 455, 255);
  // Sample hand
  const sample = ["moonfall", "lunar-crescent", "eclipse-garden", "venom-bloom", "prism-canopy"];
  sample.forEach((id, i) => {
    drawCard(ctx, { id, upgraded: i === 2 }, 470 + i * 86, 612, { scale: 0.78, angle: (i - 2) * 0.07 });
  });
  text(ctx, "MOONPETAL", 640, 118, 84, "#fff3d6");
  text(ctx, "V A U L T", 640, 192, 64, "#ff9dc4");
  text(ctx, "A roguelike deckbuilder in a moonlit glasshouse", 640, 248, 25, "#bfe6ff", "center", 600);
  const chips = ["48 cards", "16 relics", "16-floor branching map", "elites + boss", "6 potions", "draft every fight"];
  const widths = chips.map((c) => 34 + c.length * 9);
  let cx = 640 - widths.reduce((a, b) => a + b + 10, -10) / 2;
  chips.forEach((chip, i) => {
    rr(ctx, cx, 278, widths[i], 34, 17);
    ctx.fillStyle = "rgba(9,24,30,0.82)";
    ctx.fill();
    ctx.strokeStyle = "#f2c14e";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    text(ctx, chip, cx + widths[i] / 2, 296, 16.5, "#ffe9a8");
    cx += widths[i] + 10;
  });
  button(ctx, 490, 338, 300, 64, "▶  BEGIN THE CLIMB", "begin", null, { primary: true, size: 25 });
  panel(ctx, 400, 420, 480, 104, 0.78);
  wrapText(ctx, "Draft cards after every fight. Read enemy intents before they strike. " +
    "Spend Gold, rest, upgrade — and reach the Vault Keeper on floor 16. Death ends the run.",
    640, 448, 440, 23, 17.5, "#e8f2e4");
  text(ctx, "Mouse: play cards · Click a foe to target · Keys 1-9 play · E end turn · M mute",
    640, 700, 16, "#9db8c9", "center", 600);
}

function nodePos(node) {
  const floorNodes = G.map[node.floor];
  const y = 682 - node.floor * 35;
  if (floorNodes.length === 1) return { x: 560, y };
  const spread = 620;
  const jitter = Math.sin(node.floor * 12.9898 + node.index * 78.233) * 34;
  const x = 560 - spread / 2 + ((node.index + 0.5) / floorNodes.length) * spread + jitter;
  return { x, y };
}

function drawMap(ctx) {
  drawBackground(ctx, "map");
  drawHud(ctx);
  text(ctx, "THE GLASSHOUSE CLIMB", 560, 80, 28, "#fff3d6");
  text(ctx, "Choose your next room — every path ends at the Vault Keeper", 560, 106, 16.5, "#bfe6ff", "center", 600);
  const reachable = new Set(reachableNodes(G.map, G.position).map((n) => n.floor + ":" + n.index));
  // Edges
  for (const floor of G.map) {
    for (const node of floor) {
      const a = nodePos(node);
      for (const nextIdx of node.next) {
        const b = nodePos(G.map[node.floor + 1][nextIdx]);
        const hot = reachable.has((node.floor + 1) + ":" + nextIdx) &&
          G.position && G.position.floor === node.floor && G.position.index === node.index;
        const hotStart = !G.position && node.floor === 0;
        ctx.strokeStyle = hot || hotStart ? "rgba(255,217,138,0.9)" : "rgba(180,220,230,0.28)";
        ctx.lineWidth = hot ? 4 : 2.4;
        ctx.setLineDash(hot ? [] : [7, 7]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2, b.x, b.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  // Nodes
  for (const floor of G.map) {
    for (const node of floor) {
      const p = nodePos(node);
      const style = NODE_STYLE[node.kind];
      const isReachable = reachable.has(node.floor + ":" + node.index);
      const isCurrent = G.position && G.position.floor === node.floor && G.position.index === node.index;
      const r = node.kind === "boss" ? 27 : 17.5;
      if (isReachable) {
        const pulse = r + 7 + Math.sin(G.time * 4) * 3;
        circle(ctx, p.x, p.y, pulse, "rgba(255,217,138,0.28)");
        G.buttons.push({ x: p.x - r - 6, y: p.y - r - 6, w: (r + 6) * 2, h: (r + 6) * 2, action: "node", arg: node });
      }
      circle(ctx, p.x, p.y, r, node.visited ? "rgba(40,60,58,0.92)" : "rgba(9,24,30,0.92)");
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = isCurrent ? "#ffffff" : style.color;
      ctx.lineWidth = isReachable || isCurrent ? 4 : 2.4;
      ctx.stroke();
      drawIcon(ctx, style.icon, p.x, p.y, node.kind === "boss" ? 38 : 26,
        node.kind === "boss" ? 318 : node.kind === "elite" ? 48 : node.kind === "shop" ? 48 :
        node.kind === "rest" ? 160 : node.kind === "event" ? 276 : node.kind === "treasure" ? 32 : 8);
      if (node.visited && !isCurrent) text(ctx, "✓", p.x + r - 4, p.y - r + 4, 18, "#8be28b");
      if (node.kind === "boss") text(ctx, "VAULT KEEPER", p.x + 118, p.y + 1, 17, "#ff9dc4", "left");
      if (isReachable) text(ctx, style.label, p.x, p.y + r + 15, 15, "#ffe9a8");
    }
  }
  // Legend
  panel(ctx, 1052, 150, 206, 330, 0.8);
  text(ctx, "ROOMS", 1155, 178, 19, "#ffe9a8");
  Object.entries(NODE_STYLE).forEach(([kind, style], i) => {
    const y = 214 + i * 40;
    circle(ctx, 1092, y, 16, "rgba(9,24,30,0.9)");
    ctx.beginPath(); ctx.arc(1092, y, 16, 0, Math.PI * 2);
    ctx.strokeStyle = style.color; ctx.lineWidth = 2.2; ctx.stroke();
    drawIcon(ctx, style.icon, 1092, y, 24, kind === "boss" ? 318 : 48);
    text(ctx, style.label, 1120, y + 1, 17, "#e8f2e4", "left");
  });
  panel(ctx, 22, 560, 196, 132, 0.8);
  text(ctx, "RUN", 120, 584, 18, "#ffe9a8");
  text(ctx, "Deck: " + G.deck.length + " cards", 120, 612, 16, "#e8f2e4");
  text(ctx, "Relics: " + G.relics.length, 120, 638, 16, "#e8f2e4");
  text(ctx, "Kills: " + G.stats.kills, 120, 664, 16, "#e8f2e4");
}

function drawCombat(ctx) {
  const c = G.combat;
  drawBackground(ctx, c.kind === "boss" ? "boss" : "combat");
  drawHud(ctx);
  // Gardener
  drawGardener(ctx, PLAYER_POS.x, PLAYER_POS.y, 1.24);
  hpBar(ctx, PLAYER_POS.x, 492, 190, G.hp, G.maxHp, c.block);
  statusChips(ctx, PLAYER_POS.x, 518, [
    { label: "STR", n: c.strength, color: "#ffb35c" },
    { label: "PLT", n: c.plated, color: "#9fd8ff" },
    { label: "WEAK", n: c.weak, color: "#c9a7ff" },
    { label: "VULN", n: c.vuln, color: "#ff9dc4" },
  ]);
  text(ctx, "THE GARDENER", PLAYER_POS.x, 196, 16, "#bfe6ff");

  // Enemies with intents
  c.enemies.forEach((enemy, i) => {
    const pos = enemyPos(i, c.enemies.length);
    if (enemy.hp <= 0) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      drawFoe(ctx, enemy, pos.x, pos.y + 26);
      ctx.restore();
      text(ctx, "compost", pos.x, pos.y + 96, 16, "#9db8a4", "center", 600);
      return;
    }
    if (i === c.target) {
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 108, 92, 20, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffd98a";
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    drawFoe(ctx, enemy, pos.x, pos.y);
    G.buttons.push({ x: pos.x - 85, y: pos.y - 130, w: 170, h: 240, action: "target", arg: i });
    // Intent bubble
    const intent = enemy.pattern[enemy.intentIdx % enemy.pattern.length];
    const label = intentLabel(intent, enemy.strength, enemy.weak);
    const iy = enemy.boss ? 150 : Math.max(128, pos.y - 168 * (enemy.scale || 1));
    const ix = enemy.boss ? pos.x - 185 : pos.x;
    const danger = intent.k === "atk" || intent.k === "atk2";
    rr(ctx, ix - 52, iy - 26, 104, 52, 16);
    ctx.fillStyle = danger ? "rgba(122,32,38,0.94)" : "rgba(24,52,66,0.94)";
    ctx.fill();
    ctx.strokeStyle = danger ? "#ff8f8f" : "#9fd8ff";
    ctx.lineWidth = 2.6;
    ctx.stroke();
    drawIcon(ctx, label.icon, ix - 26, iy, 34, danger ? 8 : 198);
    text(ctx, label.text, ix + 20, iy + 1, 24, "#ffffff");
    text(ctx, enemy.name.toUpperCase(), pos.x, pos.y + 122, enemy.boss ? 21 : 16.5,
      enemy.elite || enemy.boss ? "#ffd98a" : "#e8f2e4");
    hpBar(ctx, pos.x, pos.y + 134, enemy.boss ? 250 : 176, Math.max(0, enemy.hp), enemy.maxHp, enemy.block);
    statusChips(ctx, pos.x, pos.y + 160, [
      { label: "PSN", n: enemy.poison, color: "#9be15d" },
      { label: "VULN", n: enemy.vuln, color: "#ff9dc4" },
      { label: "WEAK", n: enemy.weak, color: "#c9a7ff" },
      { label: "STR", n: enemy.strength, color: "#ffb35c" },
    ]);
  });

  // Turn banner
  text(ctx, "TURN " + c.turn, 640, 84, 20, "#bfe6ff");
  // Energy orb
  const orb = ctx.createRadialGradient(178, 588, 6, 190, 604, 52);
  orb.addColorStop(0, "#fff3c4");
  orb.addColorStop(0.5, "#f2c14e");
  orb.addColorStop(1, "#b97e14");
  circle(ctx, 190, 604, 47, orb);
  ctx.beginPath(); ctx.arc(190, 604, 47, 0, Math.PI * 2);
  ctx.strokeStyle = "#6e4a08"; ctx.lineWidth = 3.4; ctx.stroke();
  text(ctx, c.energy + "/" + c.maxEnergy, 190, 600, 30, "#4a2f04");
  text(ctx, "ENERGY", 190, 630, 13.5, "#6e4a08");
  // Deck and discard piles
  drawCardBack(ctx, 72, 612, 0.66, "Deck " + c.drawPile.length);
  drawCardBack(ctx, 1208, 612, 0.66, "Discard " + c.discard.length);
  // End turn
  button(ctx, 1032, 492, 196, 58, "END TURN ⏎", "end-turn", null, { primary: true, size: 23 });
  text(ctx, "Click a foe to target it", 1130, 570, 15, "#9db8c9", "center", 600);

  // Hand fan
  G.cardRects = [];
  const n = c.hand.length;
  const spacing = n <= 1 ? 0 : Math.min(140, 780 / (n - 1));
  c.hand.forEach((instance, i) => {
    const cx = 640 + (i - (n - 1) / 2) * spacing;
    const hover = G.hoverCard === i;
    const cy = hover ? 540 : 606 + Math.abs(i - (n - 1) / 2) * 7;
    const rect = drawCard(ctx, instance, cx, cy, {
      scale: hover ? 1.12 : 1.02,
      angle: hover ? 0 : (i - (n - 1) / 2) * 0.035,
      hover,
      affordable: c.energy >= cardView(instance).cost,
    });
    G.cardRects.push({ ...rect, index: i, cx, cy });
    text(ctx, String(i + 1), cx, cy + 96, 15, "rgba(255,243,214,0.75)");
  });
}

function drawReward(ctx) {
  drawBackground(ctx, "combat");
  drawHud(ctx);
  panel(ctx, 150, 118, 980, 540, 0.86);
  text(ctx, G.reward.kind === "elite" ? "ELITE FELLED!" : "VICTORY!", 640, 162, 42, "#ffe9a8");
  drawIcon(ctx, "coin", 560, 206, 34, 48);
  text(ctx, "+" + G.reward.gold + " Gold claimed", 592, 207, 22, "#ffd166", "left");
  text(ctx, "Draft 1 card into your deck:", 640, 246, 22, "#e8f2e4");
  const n = G.reward.choices.length;
  G.reward.choices.forEach((inst, i) => {
    const cx = 640 + (i - (n - 1) / 2) * 196;
    const hover = Math.abs(G.mouse.x - cx) < 82 && Math.abs(G.mouse.y - 392) < 116;
    drawCard(ctx, inst, cx, hover ? 380 : 392, { scale: hover ? 1.04 : 0.98, hover });
    G.buttons.push({ x: cx - 82, y: 276, w: 164, h: 232, action: "reward-card", arg: i });
  });
  let bx = 300;
  if (G.reward.relic && !G.reward.takenRelic) {
    const relic = relicById(G.reward.relic);
    button(ctx, bx, 540, 320, 54, "Claim relic: " + relic.name, "reward-relic", null, { size: 18 });
    bx += 340;
  }
  if (G.reward.potion && !G.reward.takenPotion) {
    const potion = potionById(G.reward.potion);
    button(ctx, bx, 540, 320, 54, "Claim potion: " + potion.name, "reward-potion", null, { size: 18 });
  }
  button(ctx, 540, 606, 200, 46, "Skip draft", "reward-skip", null, { size: 18 });
}

function drawShop(ctx) {
  drawBackground(ctx, "map");
  drawHud(ctx);
  text(ctx, "THE MOLE MERCHANT", 640, 96, 38, "#ffe9a8");
  text(ctx, "\"Cards, relics, potions — all grown under moonlight, dearie.\"", 640, 130, 19, "#bfe6ff", "center", 600);
  G.shop.cards.forEach((item, i) => {
    const cx = 210 + i * 196;
    if (item.sold) {
      panel(ctx, cx - 78, 196, 156, 220, 0.7);
      text(ctx, "SOLD", cx, 306, 30, "#9db8a4");
    } else {
      const hover = Math.abs(G.mouse.x - cx) < 78 && Math.abs(G.mouse.y - 306) < 110;
      drawCard(ctx, item.inst, cx, hover ? 296 : 306, { scale: 0.94, hover });
      G.buttons.push({ x: cx - 78, y: 196, w: 156, h: 220, action: "shop-card", arg: i });
    }
    drawIcon(ctx, "coin", cx - 34, 448, 30, 48);
    text(ctx, String(item.price), cx - 12, 449, 22, G.gold >= item.price ? "#ffd166" : "#ff8f8f", "left");
  });
  // Relic, potion, removal stalls
  const stalls = [];
  if (G.shop.relic) stalls.push({ kind: "relic", ...G.shop.relic, name: relicById(G.shop.relic.id).name, desc: relicById(G.shop.relic.id).text, icon: relicById(G.shop.relic.id).icon, hue: relicById(G.shop.relic.id).hue });
  stalls.push({ kind: "potion", ...G.shop.potion, name: potionById(G.shop.potion.id).name, desc: potionById(G.shop.potion.id).text, icon: potionById(G.shop.potion.id).icon, hue: potionById(G.shop.potion.id).hue });
  stalls.push({ kind: "remove", price: G.shop.removePrice, sold: G.shop.removed, name: "Compost a Card", desc: "Remove 1 card from your deck.", icon: "root", hue: 96 });
  stalls.forEach((stall, i) => {
    const x = 190 + i * 330;
    panel(ctx, x, 486, 300, 138, 0.88);
    drawIcon(ctx, stall.icon, x + 44, 532, 52, stall.hue);
    text(ctx, stall.name, x + 84, 522, 19, "#ffe9a8", "left");
    wrapText(ctx, stall.desc, x + 84, 552, 200, 19, 15, "#e8f2e4", "left");
    if (stall.sold) text(ctx, "SOLD", x + 150, 602, 20, "#9db8a4");
    else button(ctx, x + 78, 584, 170, 36, "Buy · " + stall.price + "g", "shop-" + stall.kind, null,
      { size: 17, disabled: G.gold < stall.price });
  });
  button(ctx, 1090, 640, 160, 52, "Leave →", "to-map", null, { primary: true, size: 20 });
}

function drawRest(ctx) {
  drawBackground(ctx, "map");
  drawHud(ctx);
  drawGardener(ctx, 640, 330, 1.2);
  drawIcon(ctx, "flame", 470, 430, 90, 24);
  drawIcon(ctx, "flame", 810, 430, 90, 24);
  text(ctx, "REST SITE", 640, 110, 42, "#ffe9a8");
  text(ctx, "Fireflies stitch the dark back together.", 640, 148, 20, "#bfe6ff", "center", 600);
  panel(ctx, 250, 520, 340, 150, 0.88);
  drawIcon(ctx, "heart", 420, 562, 48, 350);
  text(ctx, "Rest", 420, 606, 26, "#fff3d6");
  text(ctx, "Heal " + (Math.round(G.maxHp * 0.3) + (hasRelic("root-boots") ? 12 : 0)) + " HP", 420, 638, 18, "#8be28b");
  G.buttons.push({ x: 250, y: 520, w: 340, h: 150, action: "rest-heal" });
  panel(ctx, 690, 520, 340, 150, 0.88);
  drawIcon(ctx, "petal", 860, 562, 48, 318);
  text(ctx, "Tend a Card", 860, 606, 26, "#fff3d6");
  text(ctx, "Upgrade 1 card in your deck", 860, 638, 18, "#bfe6ff");
  G.buttons.push({ x: 690, y: 520, w: 340, h: 150, action: "rest-upgrade" });
}

function drawEvent(ctx) {
  drawBackground(ctx, "map");
  drawHud(ctx);
  panel(ctx, 290, 120, 700, 500, 0.88);
  drawIcon(ctx, G.event.icon, 640, 196, 92, G.event.hue);
  text(ctx, G.event.title, 640, 272, 36, "#ffe9a8");
  wrapText(ctx, G.event.body, 640, 318, 600, 26, 20, "#e8f2e4");
  G.event.choices.forEach((choice, i) => {
    const y = 386 + i * 76;
    const hover = G.mouse.x >= 390 && G.mouse.x <= 890 && G.mouse.y >= y && G.mouse.y <= y + 62;
    rr(ctx, 390, y, 500, 62, 14);
    ctx.fillStyle = hover ? "rgba(46,125,107,0.95)" : "rgba(18,52,48,0.95)";
    ctx.fill();
    ctx.strokeStyle = hover ? "#ffe9a8" : "rgba(255,240,210,0.5)";
    ctx.lineWidth = hover ? 3 : 2;
    ctx.stroke();
    text(ctx, choice.label, 640, y + 22, 21, "#fff6dd");
    text(ctx, choice.detail, 640, y + 46, 16, "#bfe6ff", "center", 600);
    G.buttons.push({ x: 390, y, w: 500, h: 62, action: "event-choice", arg: i });
  });
}

function drawTreasure(ctx) {
  drawBackground(ctx, "map");
  drawHud(ctx);
  text(ctx, "TREASURE", 640, 120, 44, "#ffe9a8");
  const t = G.treasure;
  drawIcon(ctx, "chest", 640, 330, t.opened ? 240 : 210, 36);
  if (t.opened) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI - Math.PI;
      circle(ctx, 640 + Math.cos(a) * (120 + (i % 3) * 36), 300 + Math.sin(a) * 90, 7, "#ffd166");
    }
    text(ctx, "+" + t.gold + " Gold" + (t.relic ? "  ·  " + relicById(t.relic).name : ""), 640, 492, 26, "#ffd166");
    button(ctx, 520, 540, 240, 58, "Continue →", "to-map", null, { primary: true, size: 22 });
  } else {
    text(ctx, "A chest of amber and old brass, humming faintly.", 640, 478, 20, "#bfe6ff", "center", 600);
    button(ctx, 500, 520, 280, 60, "Open the chest", "treasure-open", null, { primary: true, size: 23 });
  }
}

function drawPicker(ctx) {
  drawBackground(ctx, "map");
  drawHud(ctx);
  text(ctx, G.pickTitle.toUpperCase(), 640, 92, 34, "#ffe9a8");
  const cols = 8;
  const scale = 0.66;
  G.deck.forEach((inst, i) => {
    const cx = 150 + (i % cols) * 140;
    const cy = 218 + Math.floor(i / cols) * 152;
    const hover = Math.abs(G.mouse.x - cx) < 52 && Math.abs(G.mouse.y - cy) < 72;
    drawCard(ctx, inst, cx, hover ? cy - 8 : cy, { scale, hover });
    G.buttons.push({ x: cx - 52, y: cy - 72, w: 104, h: 144, action: "pick-card", arg: i });
  });
  if (G.pickBack) button(ctx, 1090, 640, 160, 52, "Back", "picker-back", null, { size: 19 });
}

function drawEnd(ctx, won) {
  drawBackground(ctx, won ? "combat" : "boss");
  drawHud(ctx);
  if (won) drawGardener(ctx, 640, 330, 1.35);
  else drawFoe(ctx, { kind: "keeper", hue: 318, scale: 1.4 }, 640, 330);
  text(ctx, won ? "THE VAULT BLOOMS OPEN" : "THE GLASSHOUSE CLAIMS YOU", 640, 116, 44, won ? "#ffe9a8" : "#ff9dc4");
  text(ctx, won ? "Moonpetals pour into the night. The climb is yours, gardener."
    : "Your deck scatters like seed on stone. The run ends here.",
    640, 160, 20, "#bfe6ff", "center", 600);
  panel(ctx, 440, 486, 400, 150, 0.88);
  const rows = [
    ["Floor reached", String(Math.min(16, G.floor + 1)) + " / 16"],
    ["Foes composted", String(G.stats.kills)],
    ["Cards played", String(G.stats.cardsPlayed)],
    ["Deck size", String(G.deck.length)],
    ["Relics gathered", String(G.relics.length)],
    ["Gold earned", String(G.stats.goldEarned)],
  ];
  rows.forEach(([k, v], i) => {
    const x = 520 + (i % 2) * 190;
    const y = 522 + Math.floor(i / 2) * 42;
    text(ctx, k, x, y, 15.5, "#9db8c9", "center", 600);
    text(ctx, v, x, y + 20, 21, "#fff3d6");
  });
  button(ctx, 500, 652, 280, 54, won ? "New run ↻" : "Try again ↻", "begin", null, { primary: true, size: 22 });
}

function drawDeckOverlay(ctx) {
  ctx.fillStyle = "rgba(4,10,16,0.86)";
  ctx.fillRect(0, 0, W, H);
  text(ctx, "YOUR DECK — " + G.deck.length + " CARDS", 640, 52, 32, "#ffe9a8");
  const cols = 9;
  G.deck.forEach((inst, i) => {
    const cx = 128 + (i % cols) * 128;
    const cy = 168 + Math.floor(i / cols) * 142;
    drawCard(ctx, inst, cx, cy, { scale: 0.6 });
  });
  button(ctx, 1090, 640, 160, 52, "Close", "toggle-deck", null, { primary: true, size: 19 });
}

export function drawFx(ctx) {
  for (const p of G.particles) {
    const age = G.time - p.born;
    const a = Math.max(0, 1 - age / p.life);
    circle(ctx, p.x + p.vx * age, p.y + p.vy * age + 160 * age * age, p.r, p.color);
    ctx.globalAlpha = a;
    ctx.globalAlpha = 1;
  }
  for (const f of G.floaters) {
    const age = G.time - f.born;
    const a = Math.max(0, 1 - age / f.life);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = "800 " + f.size + "px 'Arial Rounded MT Bold','Trebuchet MS',Verdana,sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(0,0,0,0.65)";
    const y = f.y - age * 62;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y);
    ctx.restore();
  }
  G.particles = G.particles.filter((p) => G.time - p.born < p.life);
  G.floaters = G.floaters.filter((f) => G.time - f.born < f.life);
}

export function render(ctx) {
  G.buttons = [];
  ctx.save();
  if (G.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
    G.shake *= 0.86;
  } else G.shake = 0;
  switch (G.screen) {
    case "title": drawTitle(ctx); break;
    case "map": drawMap(ctx); break;
    case "combat": drawCombat(ctx); break;
    case "reward": drawReward(ctx); break;
    case "shop": drawShop(ctx); break;
    case "rest": drawRest(ctx); break;
    case "event": drawEvent(ctx); break;
    case "treasure": drawTreasure(ctx); break;
    case "upgrade": case "remove": drawPicker(ctx); break;
    case "victory": drawEnd(ctx, true); break;
    case "defeat": drawEnd(ctx, false); break;
    default: drawTitle(ctx);
  }
  if (G.showDeck) drawDeckOverlay(ctx);
  drawFx(ctx);
  ctx.restore();
}
