// Non-combat rooms: draft rewards, the shop, rest sites, events,
// treasure, and card upgrade / removal pickers.
import { cardPrice, draftPool, CARDS } from "./data-cards.js";
import { EVENTS, POTIONS, relicById, potionById } from "./data-relics.js";
import { sfx } from "./audio.js";
import { G, say, heal, gainGold, randomRelic, grantRelic, addPotion, hasRelic } from "./state.js";
import { startCombat } from "./combat.js";

export function enterNode(node) {
  G.position = { floor: node.floor, index: node.index };
  G.floor = node.floor;
  node.visited = true;
  switch (node.kind) {
    case "fight": startCombat("fight"); break;
    case "elite": startCombat("elite"); break;
    case "boss": startCombat("boss"); break;
    case "shop": openShop(); break;
    case "rest": G.screen = "rest"; say("A warm bench among the ferns. Breathe."); break;
    case "event":
      G.event = structuredClone(G.rng.pick(EVENTS));
      G.screen = "event";
      break;
    case "treasure":
      G.treasure = { relic: randomRelic(), gold: G.rng.int(45, 75), opened: false };
      G.screen = "treasure";
      break;
  }
}

export function openShop() {
  const cards = draftPool(G.rng, 5, 0.03).map((inst) => ({ inst, price: cardPrice(inst), sold: false }));
  const relicId = randomRelic();
  G.shop = {
    cards,
    relic: relicId ? { id: relicId, price: relicById(relicId).price, sold: false } : null,
    potion: (() => { const p = G.rng.pick(POTIONS); return { id: p.id, price: p.price, sold: false }; })(),
    removePrice: 75,
    removed: false,
  };
  G.screen = "shop";
  say("The mole merchant polishes her wares. \"No refunds, dearie.\"");
}

export function buyShopCard(i) {
  const item = G.shop.cards[i];
  if (!item || item.sold) return;
  if (G.gold < item.price) { say("Not enough Gold."); return; }
  G.gold -= item.price;
  item.sold = true;
  G.deck.push(item.inst);
  sfx.coin();
  say("Added to your deck.");
}

export function buyShopRelic() {
  const item = G.shop.relic;
  if (!item || item.sold) return;
  if (G.gold < item.price) { say("Not enough Gold."); return; }
  G.gold -= item.price;
  item.sold = true;
  grantRelic(item.id);
  sfx.relic();
  say("Relic gained: " + relicById(item.id).name);
}

export function buyShopPotion() {
  const item = G.shop.potion;
  if (!item || item.sold) return;
  if (G.gold < item.price) { say("Not enough Gold."); return; }
  if (!addPotion(item.id)) { say("Potion belt is full."); return; }
  G.gold -= item.price;
  item.sold = true;
  sfx.coin();
  say("Potion gained: " + potionById(item.id).name);
}

export function claimRewardCard(i) {
  const inst = G.reward.choices[i];
  if (inst) {
    G.deck.push(inst);
    sfx.card();
    say("Drafted into your deck.");
  }
  finishReward();
}

export function claimRewardRelic() {
  if (G.reward.relic && !G.reward.takenRelic) {
    grantRelic(G.reward.relic);
    G.reward.takenRelic = true;
    sfx.relic();
    say("Relic gained: " + relicById(G.reward.relic).name);
  }
}

export function claimRewardPotion() {
  if (G.reward.potion && !G.reward.takenPotion) {
    if (addPotion(G.reward.potion)) {
      G.reward.takenPotion = true;
      sfx.coin();
      say("Potion gained: " + potionById(G.reward.potion).name);
    } else say("Potion belt is full.");
  }
}

export function finishReward() {
  G.reward = null;
  G.screen = "map";
}

export function restHeal() {
  const amount = Math.round(G.maxHp * 0.3) + (hasRelic("root-boots") ? 12 : 0);
  heal(amount, 640, 320);
  sfx.heal();
  G.screen = "map";
}

export function restUpgrade() {
  openPicker("upgrade", "Choose a card to upgrade", "rest");
}

export function openPicker(mode, title, back) {
  G.pickMode = mode;
  G.pickTitle = title;
  G.pickBack = back;
  G.screen = mode;
}

export function pickCard(deckIndex) {
  const inst = G.deck[deckIndex];
  if (!inst) return;
  if (G.pickMode === "upgrade") {
    if (inst.upgraded) { say("Already upgraded."); return; }
    inst.upgraded = true;
    sfx.relic();
    say("Card upgraded.");
    G.screen = "map";
  } else if (G.pickMode === "remove") {
    G.deck.splice(deckIndex, 1);
    sfx.card();
    say("Card composted.");
    G.screen = G.pickBack;
  }
}

export function openTreasure() {
  const t = G.treasure;
  if (!t || t.opened) return;
  t.opened = true;
  gainGold(t.gold, 640, 300);
  if (t.relic) grantRelic(t.relic);
  sfx.relic();
  say(t.relic ? "Treasure! Relic gained: " + relicById(t.relic).name : "Treasure! Gold and old seeds.");
}

export function applyEventChoice(i) {
  const choice = G.event.choices[i];
  if (!choice) return;
  const e = choice.effect;
  if (e.heal) { heal(e.heal, 640, 320); sfx.heal(); }
  if (e.gold) { gainGold(e.gold, 640, 300); sfx.coin(); }
  if (e.selfDmg) G.hp -= e.selfDmg;
  if (e.maxHp) { G.maxHp += e.maxHp; G.hp += e.maxHp; }
  if (e.relic) {
    const id = randomRelic();
    if (id) { grantRelic(id); sfx.relic(); say("Relic gained: " + relicById(id).name); }
  }
  if (e.potion) addPotion(G.rng.pick(POTIONS).id);
  if (e.upgradeRandom) {
    const pool = G.deck.filter((c) => !c.upgraded);
    if (pool.length) { G.rng.pick(pool).upgraded = true; sfx.relic(); }
  }
  if (e.removeRandom && G.deck.length > 5) {
    G.deck.splice(Math.floor(G.rng.next() * G.deck.length), 1);
  }
  if (e.rareCard) {
    const rare = G.rng.pick(CARDS.filter((c) => c.rarity === "rare"));
    G.deck.push({ id: rare.id, upgraded: false });
  }
  G.event = null;
  if (G.hp <= 0) { G.hp = 0; G.screen = "defeat"; sfx.defeat(); return; }
  G.screen = "map";
}
