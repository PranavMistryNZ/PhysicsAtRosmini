import { describe, expect, it } from 'vitest';
import { advanceFlight, energiesAt, hangingSpring, newFlight, springboard, type SpringboardSettings } from './springsMaths';

describe('hanging spring equations', () => {
  it('doubles the extension but quadruples the stored energy when the mass doubles', () => {
    const one = hangingSpring(200, 1);
    const two = hangingSpring(200, 2);

    expect(two.extension).toBeCloseTo(one.extension * 2);
    expect(two.energy).toBeCloseTo(one.energy * 4);
  });

  it('stores no energy with no mass', () => {
    expect(hangingSpring(200, 0)).toEqual({ force: 0, extension: 0, energy: 0 });
  });
});

const board: SpringboardSettings = { springs: 4, stiffness: 5000, mass: 60, extra: 0.05 };

const flyToTop = (settings: SpringboardSettings) => {
  const flight = { ...newFlight(), isRunning: true };
  for (let i = 0; i < 2000 && flight.isRunning; i++) advanceFlight(flight, settings, 0.01);

  return flight;
};

describe('springboard equations', () => {
  it('shares the weight between the springs so more springs compress less', () => {
    const four = springboard({ ...board, extra: 0 });
    const eight = springboard({ ...board, springs: 8, extra: 0 });

    expect(four.restCompression * 4 * board.stiffness).toBeCloseTo(board.mass * 9.8);
    expect(eight.restCompression).toBeCloseTo(four.restCompression / 2);
  });

  it('multiplies the energy of one spring by the number of springs', () => {
    const { energyPerSpring, totalEnergy } = springboard(board);

    expect(totalEnergy).toBeCloseTo(4 * energyPerSpring);
    expect(energyPerSpring).toBeCloseTo(0.5 * 5000 * springboard(board).compression ** 2);
  });

  it('rises to the height where the total stored energy equals m g h', () => {
    const { height, totalEnergy } = springboard(board);

    expect(height).toBeCloseTo(totalEnergy / (60 * 9.8));
    expect(flyToTop(board).height).toBeCloseTo(height, 2);
  });

  it('does not leave the board when pushed down only a little', () => {
    expect(springboard({ ...board, extra: 0 }).leavesBoard).toBe(false);
    expect(springboard(board).leavesBoard).toBe(true);
  });

  it('turns all the elastic energy into gravitational energy at the top', () => {
    const top = flyToTop(board);
    const { elastic, kinetic, gravitational } = energiesAt(top, board);

    expect(elastic).toBe(0);
    expect(kinetic).toBe(0);
    expect(gravitational).toBeCloseTo(springboard(board).totalEnergy);
  });
});
