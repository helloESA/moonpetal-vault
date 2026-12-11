// One mutable game state object shared by every module. Screens:
// title, map, combat, reward, shop, rest, event, treasure, upgrade,
// remove, victory, defeat. Render registers click regions in G.buttons.
import { starterDeck } from "./data-cards.js";
import { generateMap } from "./map.js";
import { makeRng } from "./rng.js";

export const W = 1280;
export const H = 720;

export const G = {
  screen: "title",
  seed: 1,
  rng: makeRng(1),
  hp: 72,
  maxHp: 72,
  gold: 99,
  deck: [],
  relics: [],
  potions: [null, null, null],
  map: [],
  position: null,
  floor: 0,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  treasure: null,
  pickList: null,
  pickTitle: "",
  pickBack: "map",
  message: "",
  messageUntil: 0,
  floaters: [],
  particles: [],
  shake: 0,
  time: 0,
  mouse: { x: -100, y: -100 },
  buttons: [],
  hoverCard: -1,
  stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, turns: 0, elites: 0 },
  muted: false,
  log: [],
};

export function newRun(seed) {
  G.seed = seed;
  G.rng = makeRng(seed);
  G.hp = 72;
  G.maxHp = 72;
  G.gold = 99;
  G.deck = starterDeck();
  G.relics = ["brass-watering-can"];
  G.potions = ["ember-flask", "dew-elixir", null];
  G.map = generateMap(G.rng);
  G.position = null;
  G.floor = 0;
  G.combat = null;
  G.reward = null;
  G.shop = null;
  G.event = null;
  G.floaters = [];
  G.particles = [];
  G.stats = { kills: 0, cardsPlayed: 0, goldEarned: 0, turns: 0, elites: 0 };
  G.log = ["The glasshouse door sighs open. Climb, gardener."];
  G.screen = "map";
}

export function hasRelic(id) {
  return G.relics.includes(id);
}

export function say(text) {
  G.message = text;
  G.messageUntil = G.time + 2.6;
  G.log.unshift(text);
  G.log = G.log.slice(0, 6);
}

export function addFloater(x, y, text, color = "#ffffff", size = 30) {
  G.floaters.push({ x, y, text, color, size, born: G.time, life: 1.05 });
}

export function burst(x, y, color, count = 16, speed = 190) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.85);
    G.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      r: 2 + Math.random() * 4, color, born: G.time, life: 0.55 + Math.random() * 0.5,
    });
  }
}

export function gainGold(amount, x = 1180, y = 60) {
  G.gold += amount;
  if (amount > 0) {
    G.stats.goldEarned += amount;
    addFloater(x, y, "+" + amount + " gold", "#ffd166", 24);
  }
}

export function heal(amount, x = 240, y = 380) {
  const before = G.hp;
  G.hp = Math.min(G.maxHp, G.hp + amount);
  if (G.hp > before) addFloater(x, y, "+" + (G.hp - before) + " HP", "#8be28b", 28);
  return G.hp - before;
}

export function randomRelic() {
  const owned = new Set(G.relics);
  const pool = ["moonstone-prism", "thorn-crown", "spore-sac", "gilded-trowel", "dew-phial",
    "ironwood-seed", "moth-lantern", "velvet-gloves", "amber-heart", "frost-fern",
    "sun-dial", "echo-shell", "root-boots", "star-compass", "vault-sigil", "brass-watering-can"]
    .filter((id) => !owned.has(id));
  if (!pool.length) return null;
  return pool[Math.floor(G.rng.next() * pool.length)];
}

export function grantRelic(id) {
  if (!id || G.relics.includes(id)) return false;
  G.relics.push(id);
  if (id === "amber-heart") { G.maxHp += 14; G.hp += 14; }
  return true;
}

export function addPotion(id) {
  const slot = G.potions.indexOf(null);
  if (slot === -1) return false;
  G.potions[slot] = id;
  return true;
}
