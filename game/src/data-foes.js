// Bestiary of the glasshouse: 10 common pests, 3 elites, 1 boss.
// Each foe telegraphs its next move from a repeating intent pattern:
// atk = strike for N, atk2 = strike twice, guard = gain Block,
// buff = gain Strength, hex = apply Weak/Vulnerable to the gardener.
export const FOES = [
  { id: "aphid-knight", name: "Aphid Knight", hp: 28, kind: "beetle", hue: 96, scale: 1,
    pattern: [{ k: "atk", n: 7 }, { k: "guard", n: 8 }, { k: "atk", n: 9 }] },
  { id: "snail-sentry", name: "Snail Sentry", hp: 42, kind: "snail", hue: 196, scale: 1.05,
    pattern: [{ k: "guard", n: 12 }, { k: "atk", n: 8 }, { k: "atk", n: 8 }, { k: "buff", n: 2 }] },
  { id: "moth-raider", name: "Moth Raider", hp: 24, kind: "moth", hue: 276, scale: 0.95,
    pattern: [{ k: "atk2", n: 4 }, { k: "atk", n: 10 }, { k: "hex", n: 1 }] },
  { id: "mantis-duelist", name: "Mantis Duelist", hp: 36, kind: "mantis", hue: 140, scale: 1.05,
    pattern: [{ k: "atk", n: 11 }, { k: "atk2", n: 5 }, { k: "guard", n: 10 }] },
  { id: "fungal-brute", name: "Fungal Brute", hp: 52, kind: "shroom", hue: 18, scale: 1.15,
    pattern: [{ k: "atk", n: 13 }, { k: "buff", n: 3 }, { k: "atk", n: 13 }] },
  { id: "wasp-lancer", name: "Wasp Lancer", hp: 26, kind: "wasp", hue: 46, scale: 0.95,
    pattern: [{ k: "atk", n: 9 }, { k: "atk", n: 9 }, { k: "hex", n: 1 }] },
  { id: "caterpillar-siege", name: "Caterpillar Siege", hp: 58, kind: "caterpillar", hue: 84, scale: 1.2,
    pattern: [{ k: "guard", n: 14 }, { k: "atk", n: 14 }, { k: "atk2", n: 6 }] },
  { id: "spider-weaver", name: "Spider Weaver", hp: 34, kind: "spider", hue: 300, scale: 1,
    pattern: [{ k: "hex", n: 2 }, { k: "atk", n: 10 }, { k: "guard", n: 9 }] },
  { id: "beetle-bulwark", name: "Beetle Bulwark", hp: 48, kind: "beetle", hue: 210, scale: 1.12,
    pattern: [{ k: "guard", n: 16 }, { k: "atk", n: 12 }, { k: "buff", n: 2 }] },
  { id: "firefly-hexer", name: "Firefly Hexer", hp: 30, kind: "firefly", hue: 54, scale: 0.95,
    pattern: [{ k: "hex", n: 1 }, { k: "atk2", n: 5 }, { k: "buff", n: 2 }] },
];

export const ELITES = [
  { id: "hornet-marshal", name: "Hornet Marshal", hp: 86, kind: "wasp", hue: 36, scale: 1.35, elite: true,
    pattern: [{ k: "atk2", n: 6 }, { k: "buff", n: 2 }, { k: "atk", n: 15 }, { k: "guard", n: 14 }] },
  { id: "elder-mantis", name: "Elder Mantis", hp: 92, kind: "mantis", hue: 120, scale: 1.4, elite: true,
    pattern: [{ k: "atk", n: 14 }, { k: "hex", n: 2 }, { k: "atk2", n: 7 }, { k: "guard", n: 16 }] },
  { id: "gloomcap-titan", name: "Gloomcap Titan", hp: 110, kind: "shroom", hue: 262, scale: 1.5, elite: true,
    pattern: [{ k: "guard", n: 20 }, { k: "atk", n: 17 }, { k: "buff", n: 3 }, { k: "atk2", n: 8 }] },
];

export const BOSS = {
  id: "vault-keeper", name: "The Vault Keeper", hp: 188, kind: "keeper", hue: 318, scale: 1.42, boss: true,
  pattern: [
    { k: "atk", n: 14 }, { k: "hex", n: 2 }, { k: "atk2", n: 8 },
    { k: "guard", n: 24 }, { k: "buff", n: 3 }, { k: "atk", n: 21 },
  ],
};

export function intentLabel(intent, strength = 0, weak = 0) {
  if (!intent) return "";
  const dmg = (n) => Math.max(0, Math.floor((n + strength) * (weak > 0 ? 0.75 : 1)));
  switch (intent.k) {
    case "atk": return { icon: "sword", text: String(dmg(intent.n)), title: "Attacks for " + dmg(intent.n) };
    case "atk2": return { icon: "swords", text: dmg(intent.n) + "×2", title: "Attacks twice for " + dmg(intent.n) };
    case "guard": return { icon: "shield", text: String(intent.n), title: "Gains " + intent.n + " Block" };
    case "buff": return { icon: "up", text: "+" + intent.n, title: "Gains " + intent.n + " Strength" };
    case "hex": return { icon: "hex", text: String(intent.n), title: "Hexes you: Weak + Vulnerable" };
    default: return { icon: "?", text: "", title: "" };
  }
}

export function encounterFor(floor, rng, kind) {
  if (kind === "boss") return [structuredClone(BOSS)];
  if (kind === "elite") {
    const elite = ELITES[Math.floor(rng.next() * ELITES.length)];
    const list = [structuredClone(elite)];
    if (floor > 8) list.push(structuredClone(FOES[Math.floor(rng.next() * FOES.length)]));
    return list;
  }
  const count = floor < 3 ? 1 : floor < 9 ? (rng.next() < 0.6 ? 2 : 1) : (rng.next() < 0.35 ? 3 : 2);
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push(structuredClone(FOES[Math.floor(rng.next() * FOES.length)]));
  }
  return list;
}
