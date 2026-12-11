// Combat engine: turns, energy, block, statuses (Poison, Vulnerable,
// Weak, Strength, Plated), telegraphed intents, potions and rewards.
import { cardView, draftPool } from "./data-cards.js";
import { encounterFor } from "./data-foes.js";
import { POTIONS } from "./data-relics.js";
import { sfx } from "./audio.js";
import { G, hasRelic, say, addFloater, burst, gainGold, heal, randomRelic, addPotion } from "./state.js";

export function enemyPos(i, count) {
  const spacing = count === 1 ? 0 : count === 2 ? 250 : 228;
  const cx = count === 1 ? 900 : 880;
  return { x: cx + (i - (count - 1) / 2) * spacing, y: 310 };
}
export const PLAYER_POS = { x: 235, y: 360 };

export function startCombat(kind) {
  const foes = encounterFor(G.floor, G.rng, kind).map((def) => {
    const hpScale = 1 + G.floor * 0.028;
    const hp = Math.round(def.hp * (def.boss ? 1 : hpScale));
    return {
      ...def, hp, maxHp: hp, block: 0, strength: 0,
      poison: hasRelic("spore-sac") ? 3 : 0,
      vuln: hasRelic("vault-sigil") && (def.elite || def.boss) ? 2 : 0,
      weak: hasRelic("frost-fern") ? 1 : 0,
      intentIdx: 0, flash: 0, lunge: 0,
    };
  });
  G.combat = {
    kind,
    enemies: foes,
    drawPile: G.rng.shuffle(G.deck.map((c) => ({ ...c }))),
    hand: [],
    discard: [],
    exhausted: [],
    energy: 3,
    maxEnergy: 3,
    block: hasRelic("moonstone-prism") ? 8 : 0,
    strength: hasRelic("thorn-crown") ? 1 : 0,
    plated: hasRelic("ironwood-seed") ? 2 : 0,
    weak: 0,
    vuln: 0,
    turn: 1,
    target: 0,
    firstAttackUsed: false,
    busy: false,
  };
  if (hasRelic("moth-lantern")) G.combat.energy += 1;
  drawCards(5 + (hasRelic("dew-phial") ? 1 : 0));
  G.screen = "combat";
  say(kind === "boss" ? "The Vault Keeper wakes among the moonpetals."
    : kind === "elite" ? "An elite guardian bars the stair!"
    : "Pests stir in the glasshouse dark.");
}

export function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = G.rng.shuffle(c.discard);
      c.discard = [];
      say("Discard shuffled back into the deck.");
    }
    c.hand.push(c.drawPile.pop());
  }
}

function aliveEnemies() {
  return G.combat.enemies.filter((e) => e.hp > 0);
}

export function currentTarget() {
  const c = G.combat;
  if (!c.enemies[c.target] || c.enemies[c.target].hp <= 0) {
    c.target = Math.max(0, c.enemies.findIndex((e) => e.hp > 0));
  }
  return c.enemies[c.target];
}

export function damageEnemy(enemy, raw, opts = {}) {
  if (!enemy || enemy.hp <= 0) return 0;
  let amount = raw;
  if (!opts.flat) {
    amount += G.combat.strength;
    if (hasRelic("velvet-gloves") && !G.combat.firstAttackUsed && opts.attack) {
      amount += 6;
      G.combat.firstAttackUsed = true;
    }
  }
  if (enemy.vuln > 0 && !opts.flat) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = G.time;
  const idx = G.combat.enemies.indexOf(enemy);
  const pos = enemyPos(idx, G.combat.enemies.length);
  addFloater(pos.x + (Math.random() * 40 - 20), pos.y - 130, String(amount), dealt > 0 ? "#ffe08a" : "#b9c7d6", amount >= 18 ? 42 : 32);
  burst(pos.x, pos.y - 40, dealt > 0 ? "#ffb35c" : "#9fb6c9", amount >= 18 ? 26 : 14);
  if (amount >= 18) G.shake = Math.max(G.shake, 7);
  sfx.hit(amount >= 18);
  if (enemy.hp <= 0) {
    G.stats.kills++;
    burst(pos.x, pos.y - 30, "#c9f2c0", 34, 260);
    addFloater(pos.x, pos.y - 175, "DEFEATED", "#8be28b", 26);
    say(enemy.name + " wilts into compost.");
  }
  return dealt;
}

export function damagePlayer(raw) {
  const c = G.combat;
  let amount = Math.max(0, raw);
  if (c.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  G.hp -= dealt;
  addFloater(PLAYER_POS.x, PLAYER_POS.y - 150, dealt > 0 ? "-" + dealt : "BLOCKED",
    dealt > 0 ? "#ff8f8f" : "#9fd8ff", dealt >= 15 ? 40 : 30);
  burst(PLAYER_POS.x, PLAYER_POS.y - 40, dealt > 0 ? "#ff7b7b" : "#9fd8ff", 16);
  if (dealt >= 15) G.shake = Math.max(G.shake, 8);
  if (dealt > 0) sfx.hurt(); else sfx.block();
  if (G.hp <= 0) {
    G.hp = 0;
    G.screen = "defeat";
    sfx.defeat();
  }
  return dealt;
}

export function playCard(handIndex) {
  const c = G.combat;
  if (!c || c.busy) return false;
  const instance = c.hand[handIndex];
  if (!instance) return false;
  const card = cardView(instance);
  if (card.cost > c.energy) {
    say("Not enough Energy for " + card.name + ".");
    return false;
  }
  c.energy -= card.cost;
  c.hand.splice(handIndex, 1);
  G.stats.cardsPlayed++;
  sfx.card();
  burst(PLAYER_POS.x + 90, PLAYER_POS.y - 90, "#ffe9a8", 10, 140);

  const targets = card.aoe ? aliveEnemies() : [currentTarget()].filter(Boolean);
  if (card.dmg) {
    const hits = card.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const enemy of targets) damageEnemy(enemy, card.dmg, { attack: card.type === "Attack" });
    }
  }
  for (const enemy of targets) {
    if (card.poison) { enemy.poison += card.poison; sfx.poison(); }
    if (card.vuln) enemy.vuln += card.vuln;
    if (card.weak) enemy.weak += card.weak;
  }
  if (card.block) { c.block += card.block; sfx.block(); addFloater(PLAYER_POS.x, PLAYER_POS.y - 120, "+" + card.block + " Block", "#9fd8ff", 24); }
  if (card.strength) { c.strength += card.strength; addFloater(PLAYER_POS.x, PLAYER_POS.y - 150, "+" + card.strength + " Strength", "#ffb35c", 24); }
  if (card.plated) c.plated += card.plated;
  if (card.energy) { c.energy += card.energy; addFloater(640, 560, "+" + card.energy + " Energy", "#ffe08a", 26); }
  if (card.heal) { heal(card.heal, PLAYER_POS.x, PLAYER_POS.y - 150); sfx.heal(); }
  if (card.gold) { gainGold(card.gold); sfx.coin(); }
  if (card.selfDmg) { G.hp -= card.selfDmg; addFloater(PLAYER_POS.x, PLAYER_POS.y - 150, "-" + card.selfDmg, "#ff8f8f", 26); }
  if (card.draw) drawCards(card.draw);
  if (card.type === "Power" && hasRelic("echo-shell")) drawCards(1);

  if (card.exhaust || card.type === "Power") c.exhausted.push(instance);
  else c.discard.push(instance);

  if (G.hp <= 0) { G.hp = 0; G.screen = "defeat"; sfx.defeat(); return true; }
  checkVictory();
  return true;
}

export function usePotion(slot) {
  const c = G.combat;
  const id = G.potions[slot];
  if (!c || !id) return;
  G.potions[slot] = null;
  const target = currentTarget();
  switch (id) {
    case "ember-flask": damageEnemy(target, 14, { flat: true }); break;
    case "dew-elixir": heal(12, PLAYER_POS.x, PLAYER_POS.y - 150); sfx.heal(); break;
    case "bark-brew": c.block += 14; sfx.block(); break;
    case "surge-tonic": c.energy += 2; break;
    case "venom-vial": if (target) { target.poison += 7; sfx.poison(); } break;
    case "clarity-draught": drawCards(3); break;
  }
  say("Used " + (POTIONS.find((p) => p.id === id)?.name || "potion") + ".");
  checkVictory();
}

export function endTurn() {
  const c = G.combat;
  if (!c || c.busy) return;
  c.busy = true;
  sfx.turn();
  c.discard.push(...c.hand);
  c.hand = [];
  // Poison ticks at the start of the enemy phase.
  for (const enemy of aliveEnemies()) {
    if (enemy.poison > 0) {
      const idx = c.enemies.indexOf(enemy);
      const pos = enemyPos(idx, c.enemies.length);
      enemy.hp -= enemy.poison;
      addFloater(pos.x, pos.y - 150, "☠ " + enemy.poison, "#9be15d", 28);
      burst(pos.x, pos.y - 50, "#9be15d", 12);
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) { G.stats.kills++; say(enemy.name + " succumbs to poison."); }
    }
  }
  if (checkVictory()) { c.busy = false; return; }

  for (const enemy of aliveEnemies()) {
    const intent = enemy.pattern[enemy.intentIdx % enemy.pattern.length];
    enemy.intentIdx++;
    enemy.lunge = G.time;
    enemy.block = 0;
    if (intent.k === "atk" || intent.k === "atk2") {
      const hits = intent.k === "atk2" ? 2 : 1;
      for (let h = 0; h < hits; h++) {
        let dmg = intent.n + enemy.strength;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        damagePlayer(dmg);
        if (G.screen === "defeat") { c.busy = false; return; }
      }
    } else if (intent.k === "guard") {
      enemy.block += intent.n;
    } else if (intent.k === "buff") {
      enemy.strength += intent.n;
      const idx = c.enemies.indexOf(enemy);
      const pos = enemyPos(idx, c.enemies.length);
      addFloater(pos.x, pos.y - 160, "+" + intent.n + " Strength", "#ffb35c", 22);
    } else if (intent.k === "hex") {
      c.weak += intent.n;
      c.vuln += intent.n;
      addFloater(PLAYER_POS.x, PLAYER_POS.y - 170, "HEXED", "#c9a7ff", 26);
    }
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
  }

  // New player turn.
  c.turn++;
  G.stats.turns++;
  c.block = c.plated;
  c.energy = c.maxEnergy + (hasRelic("sun-dial") && c.turn % 3 === 0 ? 1 : 0);
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  drawCards(5);
  c.busy = false;
  say("Turn " + c.turn + " — read their intents, gardener.");
}

function checkVictory() {
  const c = G.combat;
  if (!c || aliveEnemies().length > 0) return false;
  const kind = c.kind;
  if (kind === "boss") {
    G.screen = "victory";
    sfx.victory();
    return true;
  }
  if (hasRelic("brass-watering-can")) heal(8);
  let gold = kind === "elite" ? G.rng.int(38, 58) : G.rng.int(14, 30);
  if (hasRelic("gilded-trowel")) gold = Math.round(gold * 1.25);
  gainGold(gold);
  sfx.coin();
  const choices = draftPool(G.rng, hasRelic("star-compass") ? 4 : 3, kind === "elite" ? 0.08 : 0);
  G.reward = {
    kind,
    gold,
    choices,
    relic: kind === "elite" ? randomRelic() : null,
    potion: G.rng.next() < 0.4 ? G.rng.pick(POTIONS).id : null,
    takenRelic: false,
    takenPotion: false,
  };
  if (kind === "elite") G.stats.elites++;
  G.combat = null;
  G.screen = "reward";
  sfx.victory();
  return true;
}
