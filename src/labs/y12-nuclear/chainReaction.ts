import type { Random } from '../../simulation/random';

export type Core = { readonly width: number; readonly height: number; readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };

export type Nucleus = { x: number; y: number; isIntact: boolean };
export type Neutron = { x: number; y: number; vx: number; vy: number; isGone?: boolean };
export type Fragments = { x: number; y: number; dx: number; dy: number; age: number };

export type Reactor = { nuclei: Nucleus[]; neutrons: Neutron[]; fragments: Fragments[]; fissions: number; absorbed: number };

/** A control rod as x, y, width, height. */
export type Rod = readonly [number, number, number, number];

export const NEUTRON_SPEED = 150;
export const RODS = 5;
export const MAX_NEUTRONS = 500;
export const FRAGMENT_LIFE_S = 1.2;
const FISSION_RADIUS_SQUARED = 64;
const NEW_NEUTRON_OFFSET = 9;
const ROD_HALF_WIDTH = 6;

export const coreOf = (width: number, height: number): Core => ({ width, height, left: width * 0.06, right: width * 0.94, top: 26, bottom: height - 20 });

export const loadFuel = (core: Core, random: Random = Math.random): Reactor => {
  const spacing = Math.max(26, Math.min(36, core.width / 26));
  const nuclei: Nucleus[] = [];

  for (let x = core.left + spacing / 2; x < core.right; x += spacing) {
    for (let y = core.top + spacing / 2; y < core.bottom; y += spacing) {
      nuclei.push({ x: x + (random() - 0.5) * spacing * 0.5, y: y + (random() - 0.5) * spacing * 0.5, isIntact: true });
    }
  }

  return { nuclei, neutrons: [], fragments: [], fissions: 0, absorbed: 0 };
};

export const fireNeutron = (reactor: Reactor, core: Core, random: Random = Math.random) => {
  reactor.neutrons.push({ x: core.left - 4, y: (core.top + core.bottom) / 2 + (random() - 0.5) * 40, vx: NEUTRON_SPEED, vy: (random() - 0.5) * 30 });
};

export const controlRods = (core: Core, insertedPercent: number): readonly Rod[] => {
  if (insertedPercent <= 0) return [];

  return Array.from({ length: RODS }, (_rod, index): Rod => {
    const x = core.left + ((core.right - core.left) * (index + 1)) / (RODS + 1);

    return [x - ROD_HALF_WIDTH, core.top - 10, ROD_HALF_WIDTH * 2, (core.bottom - core.top + 10) * (insertedPercent / 100)];
  });
};

const isInside = ([x, y, width, height]: Rod, px: number, py: number) => px > x && px < x + width && py > y && py < y + height;

/** Moves every neutron on by one step. A neutron that meets a rod is absorbed; one that meets fuel splits it and sets 2 or 3 more free. */
export const stepReactor = (reactor: Reactor, core: Core, rods: readonly Rod[], seconds: number, random: Random = Math.random) => {
  const born: Neutron[] = [];

  for (const neutron of reactor.neutrons) {
    neutron.x += neutron.vx * seconds;
    neutron.y += neutron.vy * seconds;

    if (rods.some((rod) => isInside(rod, neutron.x, neutron.y))) {
      neutron.isGone = true;
      reactor.absorbed++;
      continue;
    }
    if (neutron.x < core.left - 30 || neutron.x > core.right + 10 || neutron.y < core.top - 10 || neutron.y > core.bottom + 10) {
      neutron.isGone = true;
      continue;
    }

    const hit = reactor.nuclei.find((nucleus) => nucleus.isIntact && (nucleus.x - neutron.x) ** 2 + (nucleus.y - neutron.y) ** 2 < FISSION_RADIUS_SQUARED);
    if (!hit) continue;

    hit.isIntact = false;
    neutron.isGone = true;
    reactor.fissions++;

    const released = random() < 0.5 ? 2 : 3;
    for (let index = 0; index < released && reactor.neutrons.length + born.length < MAX_NEUTRONS; index++) {
      const angle = random() * Math.PI * 2;
      born.push({ x: hit.x + Math.cos(angle) * NEW_NEUTRON_OFFSET, y: hit.y + Math.sin(angle) * NEW_NEUTRON_OFFSET, vx: Math.cos(angle) * NEUTRON_SPEED, vy: Math.sin(angle) * NEUTRON_SPEED });
    }

    const direction = random() * Math.PI;
    reactor.fragments.push({ x: hit.x, y: hit.y, dx: Math.cos(direction), dy: Math.sin(direction), age: 0 });
  }

  reactor.neutrons = reactor.neutrons.filter((neutron) => !neutron.isGone).concat(born);
  reactor.fragments = reactor.fragments.filter((fragment) => (fragment.age += seconds) < FRAGMENT_LIFE_S);
};
