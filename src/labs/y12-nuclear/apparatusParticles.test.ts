import { describe, expect, it } from 'vitest';
import type { Random } from '../../simulation/random';
import { layoutApparatus } from './apparatusLayout';
import { emitParticles, sampleDeflection, stepParticle, type Particle } from './apparatusParticles';
import type { Fault } from './rutherfordParts';

const SIZE = { width: 900, height: 420 };
const FRAME = 1 / 60;

/** A small seeded generator (mulberry32), so every run draws the same values. */
const seeded = (seed: number): Random => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

  return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
};

const meanAbsolute = (values: readonly number[]) => values.reduce((total, value) => total + Math.abs(value), 0) / values.length;

/** Runs the whole experiment and returns how many particles met the screen, and how many got past the foil plane. */
const run = (fault: Fault, screenAngle: number, seconds: number) => {
  const random = seeded(7);
  const layout = layoutApparatus(SIZE, screenAngle);
  let particles: Particle[] = [];
  let hits = 0;
  let pastFoil = 0;

  for (let frame = 0; frame < seconds / FRAME; frame++) {
    const flying: Particle[] = [];

    for (const particle of [...particles, ...emitParticles(layout, fault, FRAME, random)]) {
      const wasBefore = !particle.pastFoil;
      const fate = stepParticle(particle, layout, fault, FRAME, random);

      if (wasBefore && particle.pastFoil) pastFoil++;
      if (fate.kind === 'flying') flying.push(particle);
      if (fate.kind === 'hit') hits++;
    }
    particles = flying;
  }

  return { hits, pastFoil };
};

describe('Rutherford apparatus deflection sampling', () => {
  it('sends most particles almost straight through and a few back, both up and down', () => {
    const random = seeded(1);
    const angles = Array.from({ length: 4000 }, () => sampleDeflection('none', random));
    const straight = angles.filter((angle) => Math.abs(angle) < 5).length;
    const back = angles.filter((angle) => Math.abs(angle) > 120);

    expect(straight / angles.length).toBeGreaterThan(0.85);
    expect(back.length).toBeGreaterThan(0);
    expect(back.length / angles.length).toBeLessThan(0.02);
    expect(angles.some((angle) => angle > 0)).toBe(true);
    expect(angles.some((angle) => angle < 0)).toBe(true);
  });

  it('spreads a thick foil wider than a thin one and never sends a particle back', () => {
    const [thinRandom, thickRandom] = [seeded(2), seeded(2)];
    const thin = Array.from({ length: 3000 }, () => sampleDeflection('none', thinRandom));
    const thick = Array.from({ length: 3000 }, () => sampleDeflection('thick-foil', thickRandom));

    expect(meanAbsolute(thick)).toBeGreaterThan(meanAbsolute(thin));
    expect(thick.some((angle) => Math.abs(angle) > 120)).toBe(false);
  });
});

describe('Rutherford apparatus particles', () => {
  it('counts a particle that flies onto the screen, at the middle of it', () => {
    const layout = layoutApparatus(SIZE, 60);
    const heading = Math.PI / 3;
    const particle: Particle = { ...layout.pivot, vx: 500 * Math.cos(heading), vy: -500 * Math.sin(heading), travelled: 0, range: Infinity, pastFoil: true };

    const fate = stepParticle(particle, layout, 'none', 0.4, seeded(1));

    expect(fate.kind).toBe('hit');
    expect(fate.kind === 'hit' ? Math.abs(fate.offset) : 1).toBeLessThan(0.05);
  });

  it('does not count a particle that flies away from the screen', () => {
    const layout = layoutApparatus(SIZE, 60);
    const particle: Particle = { ...layout.pivot, vx: 500, vy: 0, travelled: 0, range: Infinity, pastFoil: true };

    expect(stepParticle(particle, layout, 'none', 0.4, seeded(1)).kind).not.toBe('hit');
  });

  it('stops a particle that reaches the chamber wall', () => {
    const layout = layoutApparatus(SIZE, 60);
    const particle: Particle = { ...layout.pivot, vx: 500, vy: 0, travelled: 0, range: Infinity, pastFoil: true };

    expect(stepParticle(particle, layout, 'none', 2, seeded(1)).kind).toBe('lost');
  });

  it('counts more particles straight through than at 90 degrees, and some at the back', () => {
    const [straight, side, back] = [0, 90, 150].map((angle) => run('none', angle, 60).hits);

    expect(straight).toBeGreaterThan(side ?? 0);
    expect(back).toBeGreaterThan(0);
  });

  it('lets no particle reach the foil or the screen when air is let in', () => {
    const { hits, pastFoil } = run('air', 0, 20);

    expect([hits, pastFoil]).toEqual([0, 0]);
  });

  it('fans the beam out before the foil without the collimator', () => {
    const layout = layoutApparatus(SIZE, 0);
    const headings = (fault: Fault) => emitParticles(layout, fault, 1, seeded(3)).map(({ vy }) => Math.abs(vy));

    expect(Math.max(...headings('none'))).toBeCloseTo(0);
    expect(Math.max(...headings('no-collimator'))).toBeGreaterThan(10);
  });

  it('counts stray particles at the back angle when the lead shield is removed', () => {
    expect(run('no-shield', 150, 60).hits).toBeGreaterThan(5 * run('none', 150, 60).hits);
  });

  it('counts a thick foil on the screen only near straight through', () => {
    expect(run('thick-foil', 150, 60).hits).toBe(0);
  });
});
