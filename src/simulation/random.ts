export type Random = () => number;

/** A standard normal value by the Box-Muller method. */
export const gauss = (random: Random = Math.random) => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

/** A Poisson count. Large means switch to a rounded normal, since the exact method needs exp(-mean) and underflows. */
export const poisson = (mean: number, random: Random = Math.random) => {
  if (mean > LARGE_MEAN) return Math.max(0, Math.round(mean + Math.sqrt(mean) * gauss(random)));

  const limit = Math.exp(-mean);
  let count = 0;
  for (let product = random(); product > limit; product *= random()) count++;

  return count;
};

const LARGE_MEAN = 30;

/** A small seeded generator (mulberry32), so a test draws the same values every run. */
export const seeded = (seed: number): Random => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

  return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
};
