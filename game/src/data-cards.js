// The 48-card pool of Moonpetal Vault. Every card is data: the combat
// engine reads these fields, the card face prints them, and the upgrade
// ("+") version merges the `up` overrides over the base numbers.
export const RARITY_COLORS = {
  starter: "#9db8a4",
  common: "#d8e6c3",
  uncommon: "#7fd4c1",
  rare: "#f2c14e",
};

export const CARDS = [
  // ---- starter deck ----
  { id: "thorn-jab", name: "Thorn Jab", cost: 1, type: "Attack", rarity: "starter", icon: "thorn", hue: 96,
    dmg: 6, text: "Deal 6 damage.", up: { dmg: 9, text: "Deal 9 damage." } },
  { id: "bark-aegis", name: "Bark Aegis", cost: 1, type: "Skill", rarity: "starter", icon: "bark", hue: 32,
    block: 5, text: "Gain 5 Block.", up: { block: 8, text: "Gain 8 Block." } },
  { id: "moonpetal-bloom", name: "Moonpetal Bloom", cost: 1, type: "Skill", rarity: "starter", icon: "moon", hue: 318,
    block: 4, draw: 1, text: "Gain 4 Block. Draw 1 card.", up: { block: 7, text: "Gain 7 Block. Draw 1 card." } },
  { id: "spore-dart", name: "Spore Dart", cost: 0, type: "Attack", rarity: "starter", icon: "spore", hue: 140,
    dmg: 3, poison: 2, text: "Deal 3 damage. Apply 2 Poison.", up: { dmg: 4, poison: 3, text: "Deal 4 damage. Apply 3 Poison." } },

  // ---- common ----
  { id: "petal-slash", name: "Petal Slash", cost: 1, type: "Attack", rarity: "common", icon: "petal", hue: 336,
    dmg: 8, text: "Deal 8 damage.", up: { dmg: 11, text: "Deal 11 damage." } },
  { id: "vine-lash", name: "Vine Lash", cost: 1, type: "Attack", rarity: "common", icon: "vine", hue: 110,
    dmg: 5, weak: 1, text: "Deal 5 damage. Apply 1 Weak.", up: { dmg: 7, weak: 2, text: "Deal 7 damage. Apply 2 Weak." } },
  { id: "dew-veil", name: "Dew Veil", cost: 1, type: "Skill", rarity: "common", icon: "drop", hue: 196,
    block: 8, text: "Gain 8 Block.", up: { block: 11, text: "Gain 11 Block." } },
  { id: "seed-volley", name: "Seed Volley", cost: 1, type: "Attack", rarity: "common", icon: "seed", hue: 46,
    dmg: 4, hits: 2, text: "Deal 4 damage twice.", up: { dmg: 5, text: "Deal 5 damage twice." } },
  { id: "root-snare", name: "Root Snare", cost: 1, type: "Skill", rarity: "common", icon: "root", hue: 84,
    block: 4, weak: 2, text: "Gain 4 Block. Apply 2 Weak.", up: { block: 6, weak: 3, text: "Gain 6 Block. Apply 3 Weak." } },
  { id: "amber-sting", name: "Amber Sting", cost: 1, type: "Attack", rarity: "common", icon: "sting", hue: 38,
    dmg: 7, vuln: 1, text: "Deal 7 damage. Apply 1 Vulnerable.", up: { dmg: 9, vuln: 2, text: "Deal 9 damage. Apply 2 Vulnerable." } },
  { id: "fern-step", name: "Fern Step", cost: 0, type: "Skill", rarity: "common", icon: "fern", hue: 150,
    block: 3, draw: 1, text: "Gain 3 Block. Draw 1 card.", up: { block: 5, text: "Gain 5 Block. Draw 1 card." } },
  { id: "pollen-burst", name: "Pollen Burst", cost: 1, type: "Attack", rarity: "common", icon: "pollen", hue: 52,
    dmg: 5, aoe: true, text: "Deal 5 damage to ALL enemies.", up: { dmg: 7, text: "Deal 7 damage to ALL enemies." } },
  { id: "moss-mantle", name: "Moss Mantle", cost: 2, type: "Skill", rarity: "common", icon: "moss", hue: 128,
    block: 13, text: "Gain 13 Block.", up: { block: 17, text: "Gain 17 Block." } },
  { id: "briar-hook", name: "Briar Hook", cost: 2, type: "Attack", rarity: "common", icon: "hook", hue: 70,
    dmg: 13, text: "Deal 13 damage.", up: { dmg: 17, text: "Deal 17 damage." } },
  { id: "sap-siphon", name: "Sap Siphon", cost: 1, type: "Attack", rarity: "common", icon: "drop", hue: 24,
    dmg: 6, heal: 2, text: "Deal 6 damage. Heal 2 HP.", up: { dmg: 8, heal: 3, text: "Deal 8 damage. Heal 3 HP." } },
  { id: "night-nectar", name: "Night Nectar", cost: 1, type: "Skill", rarity: "common", icon: "nectar", hue: 276,
    energy: 1, draw: 1, exhaust: true, text: "Gain 1 Energy. Draw 1. Exhaust.", up: { energy: 2, text: "Gain 2 Energy. Draw 1. Exhaust." } },
  { id: "glass-shard", name: "Glass Shard", cost: 0, type: "Attack", rarity: "common", icon: "shard", hue: 188,
    dmg: 5, text: "Deal 5 damage.", up: { dmg: 7, text: "Deal 7 damage." } },
  { id: "tuber-guard", name: "Tuber Guard", cost: 1, type: "Skill", rarity: "common", icon: "tuber", hue: 28,
    block: 6, heal: 2, text: "Gain 6 Block. Heal 2 HP.", up: { block: 9, heal: 3, text: "Gain 9 Block. Heal 3 HP." } },
  { id: "moth-wing", name: "Moth Wing", cost: 1, type: "Skill", rarity: "common", icon: "wing", hue: 262,
    draw: 2, text: "Draw 2 cards.", up: { draw: 3, text: "Draw 3 cards." } },
  { id: "cinder-pod", name: "Cinder Pod", cost: 2, type: "Attack", rarity: "common", icon: "pod", hue: 14,
    dmg: 10, aoe: true, text: "Deal 10 damage to ALL enemies.", up: { dmg: 13, text: "Deal 13 damage to ALL enemies." } },

  // ---- uncommon ----
  { id: "lunar-crescent", name: "Lunar Crescent", cost: 2, type: "Attack", rarity: "uncommon", icon: "moon", hue: 248,
    dmg: 16, text: "Deal 16 damage.", up: { dmg: 21, text: "Deal 21 damage." } },
  { id: "spore-cloud", name: "Spore Cloud", cost: 1, type: "Skill", rarity: "uncommon", icon: "spore", hue: 152,
    poison: 4, aoe: true, text: "Apply 4 Poison to ALL enemies.", up: { poison: 6, text: "Apply 6 Poison to ALL enemies." } },
  { id: "photosurge", name: "Photosurge", cost: 1, type: "Power", rarity: "uncommon", icon: "sun", hue: 48,
    strength: 2, text: "Gain 2 Strength.", up: { strength: 3, text: "Gain 3 Strength." } },
  { id: "ironwood-stance", name: "Ironwood Stance", cost: 2, type: "Power", rarity: "uncommon", icon: "bark", hue: 36,
    block: 10, plated: 3, text: "Gain 10 Block and 3 Plated Armor.", up: { block: 14, plated: 4, text: "Gain 14 Block and 4 Plated Armor." } },
  { id: "thornstorm", name: "Thornstorm", cost: 2, type: "Attack", rarity: "uncommon", icon: "thorn", hue: 92,
    dmg: 5, hits: 3, text: "Deal 5 damage 3 times.", up: { dmg: 6, hits: 4, text: "Deal 6 damage 4 times." } },
  { id: "velvet-fang", name: "Velvet Fang", cost: 1, type: "Attack", rarity: "uncommon", icon: "fang", hue: 344,
    dmg: 9, vuln: 2, text: "Deal 9 damage. Apply 2 Vulnerable.", up: { dmg: 12, vuln: 3, text: "Deal 12 damage. Apply 3 Vulnerable." } },
  { id: "dew-collector", name: "Dew Collector", cost: 1, type: "Skill", rarity: "uncommon", icon: "drop", hue: 204,
    block: 7, draw: 2, text: "Gain 7 Block. Draw 2 cards.", up: { block: 10, text: "Gain 10 Block. Draw 2 cards." } },
  { id: "mycelium-web", name: "Mycelium Web", cost: 2, type: "Skill", rarity: "uncommon", icon: "web", hue: 170,
    weak: 2, vuln: 2, aoe: true, text: "Apply 2 Weak and 2 Vulnerable to ALL.", up: { weak: 3, vuln: 3, text: "Apply 3 Weak and 3 Vulnerable to ALL." } },
  { id: "bloom-rite", name: "Bloom Rite", cost: 2, type: "Skill", rarity: "uncommon", icon: "petal", hue: 324,
    heal: 8, exhaust: true, text: "Heal 8 HP. Exhaust.", up: { heal: 12, text: "Heal 12 HP. Exhaust." } },
  { id: "starfall-seeds", name: "Starfall Seeds", cost: 2, type: "Attack", rarity: "uncommon", icon: "star", hue: 56,
    dmg: 7, hits: 2, aoe: true, text: "Deal 7 damage twice to ALL.", up: { dmg: 9, text: "Deal 9 damage twice to ALL." } },
  { id: "quiet-canopy", name: "Quiet Canopy", cost: 1, type: "Skill", rarity: "uncommon", icon: "canopy", hue: 134,
    block: 9, weak: 1, aoe: true, text: "Gain 9 Block. ALL enemies gain 1 Weak.", up: { block: 12, weak: 2, text: "Gain 12 Block. ALL enemies gain 2 Weak." } },
  { id: "venom-bloom", name: "Venom Bloom", cost: 1, type: "Attack", rarity: "uncommon", icon: "petal", hue: 286,
    dmg: 6, poison: 5, text: "Deal 6 damage. Apply 5 Poison.", up: { dmg: 8, poison: 7, text: "Deal 8 damage. Apply 7 Poison." } },
  { id: "gilded-pollen", name: "Gilded Pollen", cost: 0, type: "Skill", rarity: "uncommon", icon: "pollen", hue: 44,
    gold: 12, exhaust: true, text: "Gain 12 Gold. Exhaust.", up: { gold: 20, text: "Gain 20 Gold. Exhaust." } },
  { id: "rootquake", name: "Rootquake", cost: 3, type: "Attack", rarity: "uncommon", icon: "root", hue: 76,
    dmg: 18, aoe: true, text: "Deal 18 damage to ALL enemies.", up: { dmg: 24, text: "Deal 24 damage to ALL enemies." } },
  { id: "twilight-draught", name: "Twilight Draught", cost: 1, type: "Skill", rarity: "uncommon", icon: "nectar", hue: 258,
    draw: 3, selfDmg: 2, text: "Draw 3 cards. Lose 2 HP.", up: { draw: 4, text: "Draw 4 cards. Lose 2 HP." } },
  { id: "aegis-of-ash", name: "Aegis of Ash", cost: 2, type: "Skill", rarity: "uncommon", icon: "ash", hue: 210,
    block: 16, draw: 1, text: "Gain 16 Block. Draw 1 card.", up: { block: 21, text: "Gain 21 Block. Draw 1 card." } },

  // ---- rare ----
  { id: "vault-key-thorn", name: "Vault-Key Thorn", cost: 2, type: "Attack", rarity: "rare", icon: "key", hue: 42,
    dmg: 22, vuln: 2, text: "Deal 22 damage. Apply 2 Vulnerable.", up: { dmg: 28, vuln: 3, text: "Deal 28 damage. Apply 3 Vulnerable." } },
  { id: "eclipse-garden", name: "Eclipse Garden", cost: 3, type: "Power", rarity: "rare", icon: "eclipse", hue: 266,
    strength: 3, plated: 3, text: "Gain 3 Strength and 3 Plated Armor.", up: { strength: 4, plated: 4, text: "Gain 4 Strength and 4 Plated Armor." } },
  { id: "moonfall", name: "Moonfall", cost: 3, type: "Attack", rarity: "rare", icon: "moon", hue: 232,
    dmg: 26, aoe: true, text: "Deal 26 damage to ALL enemies.", up: { dmg: 34, text: "Deal 34 damage to ALL enemies." } },
  { id: "heartwood-heart", name: "Heartwood Heart", cost: 2, type: "Skill", rarity: "rare", icon: "heart", hue: 350,
    heal: 14, block: 8, exhaust: true, text: "Heal 14 HP. Gain 8 Block. Exhaust.", up: { heal: 20, block: 12, text: "Heal 20 HP. Gain 12 Block. Exhaust." } },
  { id: "serpent-vine", name: "Serpent Vine", cost: 2, type: "Attack", rarity: "rare", icon: "vine", hue: 118,
    dmg: 8, hits: 3, poison: 3, text: "Deal 8 damage 3 times. Apply 3 Poison.", up: { dmg: 10, poison: 4, text: "Deal 10 damage 3 times. Apply 4 Poison." } },
  { id: "chronobloom", name: "Chronobloom", cost: 1, type: "Skill", rarity: "rare", icon: "clock", hue: 186,
    energy: 2, draw: 2, exhaust: true, text: "Gain 2 Energy. Draw 2. Exhaust.", up: { energy: 3, draw: 3, text: "Gain 3 Energy. Draw 3. Exhaust." } },
  { id: "glasshouse-storm", name: "Glasshouse Storm", cost: 2, type: "Attack", rarity: "rare", icon: "storm", hue: 198,
    dmg: 12, hits: 2, aoe: true, text: "Deal 12 damage twice to ALL.", up: { dmg: 15, text: "Deal 15 damage twice to ALL." } },
  { id: "queen-of-thorns", name: "Queen of Thorns", cost: 3, type: "Power", rarity: "rare", icon: "crown", hue: 308,
    strength: 4, text: "Gain 4 Strength.", up: { strength: 6, text: "Gain 6 Strength." } },
  { id: "soul-harvest", name: "Soul Harvest", cost: 2, type: "Attack", rarity: "rare", icon: "scythe", hue: 282,
    dmg: 18, heal: 6, text: "Deal 18 damage. Heal 6 HP.", up: { dmg: 24, heal: 9, text: "Deal 24 damage. Heal 9 HP." } },
  { id: "prism-canopy", name: "Prism Canopy", cost: 2, type: "Skill", rarity: "rare", icon: "prism", hue: 174,
    block: 20, plated: 2, draw: 1, text: "Gain 20 Block, 2 Plated. Draw 1.", up: { block: 26, plated: 3, text: "Gain 26 Block, 3 Plated. Draw 1." } },
  { id: "nightmare-spores", name: "Nightmare Spores", cost: 2, type: "Skill", rarity: "rare", icon: "spore", hue: 298,
    poison: 8, weak: 2, aoe: true, text: "Apply 8 Poison and 2 Weak to ALL.", up: { poison: 11, weak: 3, text: "Apply 11 Poison and 3 Weak to ALL." } },
  { id: "first-light", name: "First Light", cost: 0, type: "Skill", rarity: "rare", icon: "sun", hue: 40,
    energy: 1, draw: 2, exhaust: true, text: "Gain 1 Energy. Draw 2. Exhaust.", up: { draw: 3, text: "Gain 1 Energy. Draw 3. Exhaust." } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function cardView(instance) {
  const base = CARD_BY_ID[instance.id];
  if (!instance.upgraded) return base;
  return { ...base, ...base.up, name: base.name + "+", upgraded: true };
}

export function starterDeck() {
  const ids = [
    "thorn-jab", "thorn-jab", "thorn-jab", "thorn-jab",
    "bark-aegis", "bark-aegis", "bark-aegis", "bark-aegis",
    "moonpetal-bloom", "spore-dart",
  ];
  return ids.map((id) => ({ id, upgraded: false }));
}

export function draftPool(rng, count, eliteBonus = 0) {
  const picks = [];
  const seen = new Set();
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const roll = rng.next() + eliteBonus;
    const rarity = roll > 0.94 ? "rare" : roll > 0.62 ? "uncommon" : "common";
    const pool = CARDS.filter((c) => c.rarity === rarity && !seen.has(c.id));
    if (!pool.length) continue;
    const card = pool[Math.floor(rng.next() * pool.length)];
    seen.add(card.id);
    picks.push({ id: card.id, upgraded: false });
  }
  return picks;
}

export function cardPrice(instance) {
  const rarity = CARD_BY_ID[instance.id].rarity;
  return rarity === "rare" ? 145 : rarity === "uncommon" ? 82 : 48;
}
