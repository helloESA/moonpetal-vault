// 16 relics with passive effects, 6 potions, and 6 glasshouse events.
export const RELICS = [
  { id: "brass-watering-can", name: "Brass Watering Can", icon: "can", hue: 42, text: "Heal 8 HP after each combat.", price: 150 },
  { id: "moonstone-prism", name: "Moonstone Prism", icon: "prism", hue: 252, text: "Start each combat with 8 Block.", price: 160 },
  { id: "thorn-crown", name: "Thorn Crown", icon: "crown", hue: 96, text: "Start each combat with 1 Strength.", price: 170 },
  { id: "spore-sac", name: "Spore Sac", icon: "spore", hue: 150, text: "ALL enemies start with 3 Poison.", price: 155 },
  { id: "gilded-trowel", name: "Gilded Trowel", icon: "trowel", hue: 48, text: "Gain 25% more Gold from combats.", price: 140 },
  { id: "dew-phial", name: "Dew Phial", icon: "drop", hue: 198, text: "Draw 1 extra card on turn 1.", price: 165 },
  { id: "ironwood-seed", name: "Ironwood Seed", icon: "seed", hue: 32, text: "Gain 2 Plated Armor each combat.", price: 175 },
  { id: "moth-lantern", name: "Moth Lantern", icon: "lantern", hue: 54, text: "Gain 1 Energy on turn 1.", price: 180 },
  { id: "velvet-gloves", name: "Velvet Gloves", icon: "glove", hue: 330, text: "The first Attack each combat deals +6.", price: 150 },
  { id: "amber-heart", name: "Amber Heart", icon: "heart", hue: 26, text: "+14 Max HP. Heal 14 now.", price: 160 },
  { id: "frost-fern", name: "Frost Fern", icon: "fern", hue: 186, text: "ALL enemies start with 1 Weak.", price: 145 },
  { id: "sun-dial", name: "Sun Dial", icon: "sun", hue: 44, text: "Every 3rd turn, gain 1 Energy.", price: 170 },
  { id: "echo-shell", name: "Echo Shell", icon: "shell", hue: 282, text: "Whenever you play a Power, draw 1.", price: 155 },
  { id: "root-boots", name: "Root Boots", icon: "boot", hue: 84, text: "Rest sites heal 12 extra HP.", price: 135 },
  { id: "star-compass", name: "Star Compass", icon: "star", hue: 56, text: "Card rewards offer a 4th choice.", price: 165 },
  { id: "vault-sigil", name: "Vault Sigil", icon: "key", hue: 318, text: "Elites and the boss take 2 Vulnerable.", price: 185 },
];

export const POTIONS = [
  { id: "ember-flask", name: "Ember Flask", icon: "flask", hue: 16, text: "Deal 14 damage to a foe.", price: 52 },
  { id: "dew-elixir", name: "Dew Elixir", icon: "drop", hue: 198, text: "Heal 12 HP.", price: 48 },
  { id: "bark-brew", name: "Bark Brew", icon: "bark", hue: 34, text: "Gain 14 Block.", price: 46 },
  { id: "surge-tonic", name: "Surge Tonic", icon: "bolt", hue: 52, text: "Gain 2 Energy.", price: 55 },
  { id: "venom-vial", name: "Venom Vial", icon: "spore", hue: 140, text: "Apply 7 Poison to a foe.", price: 50 },
  { id: "clarity-draught", name: "Clarity Draught", icon: "moon", hue: 262, text: "Draw 3 cards.", price: 54 },
];

export const EVENTS = [
  { id: "singing-fountain", title: "The Singing Fountain", icon: "drop", hue: 198,
    body: "A fountain hums in a key you almost remember. Its water glows moon-blue.",
    choices: [
      { label: "Drink deep", detail: "Heal 16 HP", effect: { heal: 16 } },
      { label: "Fill your purse", detail: "Gain 55 Gold", effect: { gold: 55 } },
      { label: "Offer a card", detail: "Remove a random card, gain a relic", effect: { removeRandom: true, relic: true } },
    ] },
  { id: "moth-oracle", title: "The Moth Oracle", icon: "wing", hue: 276,
    body: "A moth the size of a kite reads your deck like a weather chart.",
    choices: [
      { label: "Accept her lesson", detail: "Upgrade a random card", effect: { upgradeRandom: true } },
      { label: "Ask for fortune", detail: "Gain 70 Gold, lose 6 HP", effect: { gold: 70, selfDmg: 6 } },
      { label: "Bow and leave", detail: "Heal 8 HP", effect: { heal: 8 } },
    ] },
  { id: "cracked-terrarium", title: "Cracked Terrarium", icon: "shard", hue: 188,
    body: "Something valuable glitters inside a cracked glass dome. The edges are sharp.",
    choices: [
      { label: "Reach in", detail: "Gain a relic, lose 9 HP", effect: { relic: true, selfDmg: 9 } },
      { label: "Sweep the shards", detail: "Gain 40 Gold", effect: { gold: 40 } },
      { label: "Walk away", detail: "Nothing happens", effect: {} },
    ] },
  { id: "sleeping-gardener", title: "The Sleeping Gardener", icon: "moon", hue: 248,
    body: "An old gardener naps under a fern, tools laid out in a perfect row.",
    choices: [
      { label: "Rest beside him", detail: "Heal 20 HP", effect: { heal: 20 } },
      { label: "Study his tools", detail: "Upgrade a random card", effect: { upgradeRandom: true } },
      { label: "Trade stories", detail: "Gain a potion and 25 Gold", effect: { potion: true, gold: 25 } },
    ] },
  { id: "amber-beehive", title: "Amber Beehive", icon: "hex", hue: 44,
    body: "Bees orbit a hive of solid amber. They seem… negotiable.",
    choices: [
      { label: "Harvest honey", detail: "Heal 12 HP, gain 30 Gold", effect: { heal: 12, gold: 30 } },
      { label: "Brave the swarm", detail: "Gain a relic, lose 7 HP", effect: { relic: true, selfDmg: 7 } },
      { label: "Hum and pass", detail: "Gain 15 Gold", effect: { gold: 15 } },
    ] },
  { id: "mirror-pond", title: "The Mirror Pond", icon: "prism", hue: 174,
    body: "Your reflection holds a deck you do not own — yet.",
    choices: [
      { label: "Swap a card", detail: "Remove a random card, gain a rare card", effect: { removeRandom: true, rareCard: true } },
      { label: "Drink the light", detail: "+6 Max HP", effect: { maxHp: 6 } },
      { label: "Look away", detail: "Heal 6 HP", effect: { heal: 6 } },
    ] },
];

export function relicById(id) { return RELICS.find((r) => r.id === id); }
export function potionById(id) { return POTIONS.find((p) => p.id === id); }
