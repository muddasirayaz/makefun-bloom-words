// Seeded random numbers so every board and screenshot is reproducible.
export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomInt(random, exclusiveMax) {
  return Math.floor(random() * exclusiveMax);
}

export function pick(random, items) {
  return items[randomInt(random, items.length)];
}
