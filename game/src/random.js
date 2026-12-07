// The Clockmaker's Attic: deterministic randomness for the painted scene.
// One job: a seeded generator so dust motes and lamp flicker land the same
// way in every screenshot run. Nothing else reads Math.random.

// Mulberry32: small, fast, and stable across browsers.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a value in [min, max) from a seeded generator.
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

// Pick one entry from a list with a seeded generator.
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
