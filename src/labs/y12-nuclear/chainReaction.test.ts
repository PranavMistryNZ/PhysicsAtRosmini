import { describe, expect, it } from 'vitest';
import { controlRods, coreOf, loadFuel, stepReactor, type Reactor } from './chainReaction';

const core = coreOf(900, 420);
const lone = (x: number, y: number): Reactor => ({ nuclei: [{ x, y, isIntact: true }], neutrons: [{ x: x - 2, y, vx: 150, vy: 0 }], fragments: [], fissions: 0, absorbed: 0 });

describe('chain reaction lab', () => {
  it('splits a nucleus a neutron meets and sets two neutrons free on a low roll', () => {
    const reactor = lone(300, 200);

    stepReactor(reactor, core, [], 0.001, () => 0.1);

    expect([reactor.fissions, reactor.neutrons.length, reactor.nuclei[0]?.isIntact]).toEqual([1, 2, false]);
  });

  it('sets three neutrons free on a high roll', () => {
    const reactor = lone(300, 200);

    stepReactor(reactor, core, [], 0.001, () => 0.9);

    expect(reactor.neutrons).toHaveLength(3);
  });

  it('absorbs a neutron that reaches a control rod instead of splitting the fuel behind it', () => {
    const [rod] = controlRods(core, 100);
    if (!rod) throw new Error('no rod');
    const reactor = lone(rod[0] + 8, 200);
    reactor.neutrons = [{ x: rod[0] - 1, y: 200, vx: 150, vy: 0 }];

    stepReactor(reactor, core, controlRods(core, 100), 0.02, () => 0.1);

    expect([reactor.absorbed, reactor.fissions, reactor.neutrons.length]).toEqual([1, 0, 0]);
  });

  it('has no rods when none are inserted and rods that reach further the more are inserted', () => {
    expect([controlRods(core, 0).length, (controlRods(core, 100)[0]?.[3] ?? 0) > (controlRods(core, 50)[0]?.[3] ?? 0)]).toEqual([0, true]);
  });

  it('fills the core with intact fuel', () => {
    expect(loadFuel(core, () => 0.5).nuclei.every((nucleus) => nucleus.isIntact)).toBe(true);
  });
});
