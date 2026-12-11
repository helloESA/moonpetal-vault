// Deterministic seeded randomness: a run is a seed, and the screenshot
// scenes pin theirs so the cover always shows the same rich fight.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  const next = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
}

export function seedFromQuery() {
  const params = new URLSearchParams(location.search);
  const raw = Number(params.get("seed"));
  return Number.isFinite(raw) && raw > 0 ? raw : Math.floor(Math.random() * 900000) + 1000;
}

export function shotFromQuery() {
  return new URLSearchParams(location.search).get("shot") || "";
}
