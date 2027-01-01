import { describe, expect, it } from 'vitest';
import { G0 } from './mechCommon';
import { apparentGravity, FULL_RADIUS, initialStation, inertiaOf, kineticOf, omegaOf, START_OMEGA, WALK_SPEED, withRadius } from './station';

describe('space station', () => {
  it('gives Earth gravity at the rim at the start', () => {
    expect(apparentGravity(initialStation())).toBeCloseTo(G0, 8);
  });

  it('raises the spin when the crew move to the hub because L is conserved', () => {
    const station = initialStation();
    const crewAtHub = { ...station, crew: station.crew.map(() => 0) };

    expect(omegaOf(crewAtHub)).toBeGreaterThan(START_OMEGA);
    expect(omegaOf(crewAtHub) * inertiaOf(crewAtHub)).toBeCloseTo(START_OMEGA * inertiaOf(station), 6);
  });

  it('quarters I and quadruples omega and kinetic energy when the radius is halved', () => {
    const start = initialStation();
    const halved = withRadius(start, FULL_RADIUS / 2);

    expect(inertiaOf(halved) / inertiaOf(start)).toBeCloseTo(0.25, 10);
    expect(omegaOf(halved) / omegaOf(start)).toBeCloseTo(4, 10);
    expect(kineticOf(halved) / kineticOf(start)).toBeCloseTo(4, 10);
  });

  it('feels no gravity at the hub', () => {
    expect(apparentGravity({ ...initialStation(), astronaut: 0 })).toBe(0);
  });

  it('feels lighter walking against the spin', () => {
    const station = initialStation();
    const walking = { ...station, isWalkingAgainstSpin: true };
    const speed = omegaOf(station) * station.astronaut - WALK_SPEED;

    expect(apparentGravity(walking)).toBeCloseTo((speed * speed) / station.astronaut, 10);
    expect(apparentGravity(walking)).toBeLessThan(apparentGravity(station));
  });
});
