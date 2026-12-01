// A small seeded generator (mulberry32) so a screenshot seed replays the same sky:
// the same seed always deals the same seeds and meteors in the same order.
export function createRandom(seed) {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    },
    range(min, max) {
      return min + this.next() * (max - min);
    },
    pickChance(chance) {
      return this.next() < chance;
    },
  };
}
