// The branching climb: 15 floors of rooms plus the boss vault at the top.
// Node kinds: fight, elite, shop, rest, event, treasure, boss.
export const NODE_STYLE = {
  fight: { label: "Fight", icon: "sword", color: "#e86a5e" },
  elite: { label: "Elite", icon: "crown", color: "#f2c14e" },
  shop: { label: "Shop", icon: "coin", color: "#ffd166" },
  rest: { label: "Rest", icon: "flame", color: "#7fd4c1" },
  event: { label: "Event", icon: "moon", color: "#b79ced" },
  treasure: { label: "Treasure", icon: "chest", color: "#f4a259" },
  boss: { label: "BOSS", icon: "key", color: "#ff5d8f" },
};

export const FLOORS = 15;

export function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < FLOORS; f++) {
    const width = f === 0 ? 3 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < width; i++) {
      nodes.push({ floor: f, index: i, kind: kindFor(f, rng), next: [], visited: false });
    }
    floors.push(nodes);
  }
  // Fixed beats so every run has a shape: treasure mid-climb, rest before boss.
  floors[7][Math.floor(floors[7].length / 2)].kind = "treasure";
  floors[FLOORS - 1].forEach((n) => { n.kind = "rest"; });
  floors[4].forEach((n) => { if (n.kind === "elite") n.kind = "fight"; });
  const boss = { floor: FLOORS, index: 0, kind: "boss", next: [], visited: false };
  floors.push([boss]);

  for (let f = 0; f < FLOORS; f++) {
    const cur = floors[f];
    const nxt = floors[f + 1];
    cur.forEach((node, i) => {
      const center = Math.round((i / Math.max(1, cur.length - 1)) * (nxt.length - 1));
      const targets = new Set([center]);
      if (rng.next() < 0.55 && center > 0) targets.add(center - 1);
      else if (rng.next() < 0.55 && center < nxt.length - 1) targets.add(center + 1);
      node.next = [...targets].sort((a, b) => a - b);
    });
    // Guarantee every next-floor node is reachable from somewhere.
    nxt.forEach((node, j) => {
      if (!cur.some((n) => n.next.includes(j))) {
        const nearest = cur[Math.min(cur.length - 1, Math.round((j / Math.max(1, nxt.length - 1)) * (cur.length - 1)))];
        nearest.next = [...new Set([...nearest.next, j])].sort((a, b) => a - b);
      }
    });
  }
  return floors;
}

function kindFor(floor, rng) {
  if (floor === 0) return "fight";
  const roll = rng.next();
  if (floor >= 5 && roll < 0.10) return "elite";
  if (roll < 0.22) return "event";
  if (roll < 0.33) return "shop";
  if (roll < 0.44) return "rest";
  return "fight";
}

export function reachableNodes(map, position) {
  if (!position) return map[0].map((n) => ({ floor: 0, index: n.index }));
  const node = map[position.floor][position.index];
  return node.next.map((index) => ({ floor: position.floor + 1, index }));
}
