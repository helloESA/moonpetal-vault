// Boot, input routing, the frame loop, and pinned screenshot scenes
// (?shot=cover|map|shop|boss) that stage rich mid-run moments.
import { G, W, H, newRun, grantRelic } from "./state.js";
import { render } from "./render.js";
import { playCard, endTurn, usePotion, startCombat } from "./combat.js";
import {
  enterNode, openShop, buyShopCard, buyShopRelic, buyShopPotion,
  claimRewardCard, claimRewardRelic, claimRewardPotion, finishReward,
  restHeal, restUpgrade, pickCard, openTreasure, applyEventChoice, openPicker,
} from "./rooms.js";
import { sfx, toggleMute } from "./audio.js";
import { seedFromQuery, shotFromQuery } from "./rng.js";
import { initShader } from "./shader.js";
import { textCalls, setRecordText, drawTextRaw } from "./art.js";

const canvas = document.getElementById("game");
// The scene renders to an offscreen 2D canvas; the WebGL shader relights
// it per-pixel on the visible canvas for the 3D-volume look.
const scene = document.createElement("canvas");
scene.width = W;
scene.height = H;
const ctx = scene.getContext("2d");
const shader = initShader(canvas, W, H);
const fallbackCtx = shader ? null : canvas.getContext("2d");
// Flat text layer above the shader: letters never get the 3D relief.
const textCtx = document.getElementById("text-layer").getContext("2d");
const statusEl = document.getElementById("status");

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener("pointermove", (event) => {
  G.mouse = toGameCoords(event);
  updateHover();
});

function updateHover() {
  G.hoverCard = -1;
  if (G.screen !== "combat" || !G.cardRects) return;
  // Topmost (rightmost) card wins where the fan overlaps.
  for (let i = G.cardRects.length - 1; i >= 0; i--) {
    const r = G.cardRects[i];
    if (G.mouse.x >= r.x && G.mouse.x <= r.x + r.w && G.mouse.y >= r.y && G.mouse.y <= r.y + r.h) {
      G.hoverCard = i;
      return;
    }
  }
}

canvas.addEventListener("pointerdown", (event) => {
  G.mouse = toGameCoords(event);
  updateHover();
  sfx.click();
  if (G.showDeck) {
    const hit = [...G.buttons].reverse().find((b) =>
      G.mouse.x >= b.x && G.mouse.x <= b.x + b.w && G.mouse.y >= b.y && G.mouse.y <= b.y + b.h);
    if (hit && hit.action === "toggle-deck") G.showDeck = false;
    return;
  }
  // Cards first: they overlap the foe target regions at the fan's top.
  if (G.screen === "combat" && G.hoverCard >= 0) {
    playCard(G.hoverCard);
    G.hoverCard = -1;
    return;
  }
  const hit = [...G.buttons].reverse().find((b) =>
    G.mouse.x >= b.x && G.mouse.x <= b.x + b.w && G.mouse.y >= b.y && G.mouse.y <= b.y + b.h);
  if (hit) dispatch(hit.action, hit.arg);
});

function dispatch(action, arg) {
  switch (action) {
    case "begin": newRun(seedFromQuery()); break;
    case "node": enterNode(arg); break;
    case "target": if (G.combat) G.combat.target = arg; break;
    case "end-turn": endTurn(); break;
    case "potion": usePotion(arg); break;
    case "reward-card": claimRewardCard(arg); break;
    case "reward-relic": claimRewardRelic(); break;
    case "reward-potion": claimRewardPotion(); break;
    case "reward-skip": finishReward(); break;
    case "shop-card": buyShopCard(arg); break;
    case "shop-relic": buyShopRelic(); break;
    case "shop-potion": buyShopPotion(); break;
    case "shop-remove":
      if (G.gold >= G.shop.removePrice && !G.shop.removed) {
        G.gold -= G.shop.removePrice;
        G.shop.removed = true;
        openPicker("remove", "Choose a card to compost", "shop");
      }
      break;
    case "to-map": G.screen = "map"; break;
    case "rest-heal": restHeal(); break;
    case "rest-upgrade": restUpgrade(); break;
    case "event-choice": applyEventChoice(arg); break;
    case "treasure-open": openTreasure(); break;
    case "pick-card": pickCard(arg); break;
    case "picker-back": G.screen = G.pickBack || "map"; break;
    case "toggle-deck": G.showDeck = !G.showDeck; break;
  }
  statusEl.textContent = G.message || G.screen;
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "m") { G.muted = toggleMute(); return; }
  if (G.screen === "title" && (key === "enter" || key === " ")) { newRun(seedFromQuery()); return; }
  if (G.screen === "combat") {
    if (key === "e" || key === "enter") endTurn();
    const n = Number(key);
    if (n >= 1 && n <= 9) playCard(n - 1);
  }
  if (key === "escape") G.showDeck = false;
});

// ---- Screenshot staging: real game state, pinned seed, rich scenes. ----
function stageShot(shot) {
  newRun(20261211);
  G.hp = 54;
  G.gold = 187;
  G.deck.push(
    { id: "lunar-crescent", upgraded: true }, { id: "venom-bloom", upgraded: false },
    { id: "dew-collector", upgraded: false }, { id: "thornstorm", upgraded: false },
    { id: "quiet-canopy", upgraded: true }, { id: "spore-cloud", upgraded: false },
    { id: "photosurge", upgraded: false }, { id: "moth-wing", upgraded: false },
  );
  ["moonstone-prism", "thorn-crown", "spore-sac", "dew-phial", "frost-fern"].forEach(grantRelic);
  G.potions = ["ember-flask", "surge-tonic", "venom-vial"];
  if (shot === "map") {
    G.floor = 6;
    G.position = { floor: 6, index: 1 };
    for (let f = 0; f <= 6; f++) G.map[f][Math.min(1, G.map[f].length - 1)].visited = true;
    G.screen = "map";
    G.message = "";
    return;
  }
  if (shot === "shop") {
    G.floor = 8;
    G.position = { floor: 8, index: 1 };
    openShop();
    G.message = "";
    return;
  }
  if (shot === "boss") {
    G.floor = 15;
    G.position = { floor: 15, index: 0 };
    startCombat("boss");
    const c = G.combat;
    c.hand = [
      { id: "vault-key-thorn", upgraded: true }, { id: "prism-canopy", upgraded: false },
      { id: "serpent-vine", upgraded: false }, { id: "chronobloom", upgraded: false },
      { id: "queen-of-thorns", upgraded: false },
    ];
    c.block = 14;
    c.strength = 3;
    c.enemies[0].hp = 148;
    c.enemies[0].poison = 6;
    c.enemies[0].vuln = 2;
    c.enemies[0].intentIdx = 2;
    G.message = "";
    return;
  }
  // cover: a mid-climb fight against three foes, hand fanned, intents up.
  G.floor = 7;
  G.position = { floor: 7, index: 1 };
  startCombat("fight");
  const c = G.combat;
  const kinds = [
    { id: "mantis-duelist", name: "Mantis Duelist", hp: 31, maxHp: 42, kind: "mantis", hue: 140, scale: 1.05,
      pattern: [{ k: "atk", n: 11 }, { k: "atk2", n: 5 }, { k: "guard", n: 10 }] },
    { id: "fungal-brute", name: "Fungal Brute", hp: 44, maxHp: 60, kind: "shroom", hue: 18, scale: 1.18,
      pattern: [{ k: "atk", n: 13 }, { k: "buff", n: 3 }, { k: "atk", n: 13 }] },
    { id: "moth-raider", name: "Moth Raider", hp: 19, maxHp: 28, kind: "moth", hue: 276, scale: 0.98,
      pattern: [{ k: "atk2", n: 4 }, { k: "atk", n: 10 }, { k: "hex", n: 1 }] },
  ];
  c.enemies = kinds.map((def, i) => ({
    ...def, block: i === 1 ? 8 : 0, strength: i === 1 ? 2 : 0,
    poison: i === 0 ? 4 : i === 2 ? 3 : 0, vuln: i === 1 ? 2 : 0,
    weak: i === 2 ? 1 : 0, intentIdx: i, flash: 0, lunge: 0,
  }));
  c.hand = [
    { id: "lunar-crescent", upgraded: true }, { id: "venom-bloom", upgraded: false },
    { id: "dew-collector", upgraded: false }, { id: "thornstorm", upgraded: false },
    { id: "quiet-canopy", upgraded: true },
  ];
  c.energy = 3;
  c.block = 11;
  c.strength = 2;
  c.plated = 2;
  c.turn = 3;
  c.target = 1;
  G.message = "";
}

const shot = shotFromQuery();
if (shot) stageShot(shot);
else G.screen = "title";

let last = performance.now();
function frame(now) {
  last = now;
  G.time = now / 1000;
  textCalls.length = 0;
  setRecordText(true);
  render(ctx);
  setRecordText(false);
  if (shader) shader.draw(scene, G.time);
  else fallbackCtx.drawImage(scene, 0, 0);
  textCtx.clearRect(0, 0, W, H);
  for (const t of textCalls) {
    textCtx.save();
    textCtx.setTransform(...t.matrix);
    textCtx.globalAlpha = t.alpha;
    drawTextRaw(textCtx, t.str, t.x, t.y, t.size, t.color, t.align, t.weight);
    textCtx.restore();
  }
  requestAnimationFrame(frame);
}
// Start after the embedded Fredoka is ready so no frame uses a fallback.
if (document.fonts && document.fonts.load) {
  Promise.race([
    document.fonts.load("700 24px Fredoka"),
    new Promise((resolve) => setTimeout(resolve, 1200)),
  ]).then(() => requestAnimationFrame(frame));
} else {
  requestAnimationFrame(frame);
}
