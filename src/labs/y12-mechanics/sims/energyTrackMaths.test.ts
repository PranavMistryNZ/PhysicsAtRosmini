import { describe, expect, it } from 'vitest';
import { advanceCart, energiesOf, newCart, trackNote } from './energyTrackMaths';

const run = (cart: ReturnType<typeof newCart>, seconds: number) => {
  cart.phase = 'run';
  for (let i = 0; i < seconds * 60 && cart.phase === 'run'; i++) advanceCart(cart, 1 / 60);
};

describe('energy track equations', () => {
  it('keeps the total energy constant with no friction and reaches sqrt(2gh) at the bottom', () => {
    const cart = newCart(50, 8, 0);
    run(cart, 6);
    const { potential, kinetic, heat } = energiesOf(cart);

    expect(potential + kinetic + heat).toBeCloseTo(cart.energy, 5);
    expect(cart.bottomSpeed).toBeCloseTo(Math.sqrt(2 * 9.8 * 8), 0);
  });

  it('turns energy into heat with friction and eventually stops', () => {
    const cart = newCart(50, 8, 5);
    run(cart, 200);

    expect(cart.heat).toBeGreaterThan(0);
    expect(cart.phase).toBe('done');
    expect(Number.isFinite(trackNote(cart).length)).toBe(true);
  });
});
