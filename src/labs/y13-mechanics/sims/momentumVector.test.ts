import { describe, expect, it } from 'vitest';
import { answerOf, checkDiagram, DEFAULT_CHANGE, DEFAULT_COLLISION, directionText, lengthOf, randomSetup, requiredArrows, solvedArrows, startingArrows, type Placed } from './momentumVector';

const seeded = (seed: number) => {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;

    return state / 4294967296;
  };
};

/** The two arrows laid nose to tail from `start`. */
const chain = (vecs: readonly [Placed['vec'], Placed['vec']], start: Placed['tail'] = [0, 0]): readonly [Placed, Placed] => [
  { tail: start, vec: vecs[0] },
  { tail: [start[0] + vecs[0][0], start[1] + vecs[0][1]], vec: vecs[1] },
];

describe('momentum change', () => {
  it('is p_f minus p_i, found by Pythagoras for perpendicular momenta', () => {
    const change = answerOf(DEFAULT_CHANGE);

    expect(change).toEqual([-6, 8]);
    expect(lengthOf(change)).toBe(10);
    expect(directionText(change)).toBe('53° north of west');
  });

  it('accepts a reversed p_i followed by p_f', () => {
    const [reversed, final] = requiredArrows(DEFAULT_CHANGE);

    expect(checkDiagram(DEFAULT_CHANGE, chain([reversed.vec, final.vec], [2, 1])).isCorrect).toBe(true);
  });

  it('says p_i is not reversed when the student leaves it as given', () => {
    const check = checkDiagram(DEFAULT_CHANGE, chain([DEFAULT_CHANGE.pi, DEFAULT_CHANGE.pf]));

    expect(check.problems.join(' ')).toContain('p_i is not reversed');
  });

  it('says the arrows are not nose to tail when they are apart', () => {
    const check = checkDiagram(DEFAULT_CHANGE, startingArrows(DEFAULT_CHANGE));

    expect(check.problems.join(' ')).toContain('not nose to tail');
    expect(check.resultant).toBeUndefined();
  });

  it('reports a wrong length separately from a wrong direction', () => {
    const [reversed, final] = requiredArrows(DEFAULT_CHANGE);

    expect(checkDiagram(DEFAULT_CHANGE, chain([reversed.vec, [0, 4]])).problems).toEqual(['p_f has the wrong length.']);
    expect(checkDiagram(DEFAULT_CHANGE, chain([reversed.vec, [8, 0]])).problems).toEqual(['p_f points in the wrong direction.']);
    expect(final.vec).toEqual([0, 8]);
  });
});

describe('2D collision', () => {
  it('finds the other body momentum so the triangle closes on the total', () => {
    expect(answerOf(DEFAULT_COLLISION)).toEqual([5, -4]);
  });

  it('wants the triangle to start at the tail of the total momentum', () => {
    const [a, b] = requiredArrows(DEFAULT_COLLISION);

    expect(checkDiagram(DEFAULT_COLLISION, chain([a.vec, b.vec])).isCorrect).toBe(true);
    expect(checkDiagram(DEFAULT_COLLISION, chain([a.vec, b.vec], [3, 3])).problems.join(' ')).toContain('Start the triangle');
  });

  it('flags p_B pointing the wrong way, the opposite of what closes the triangle', () => {
    const [a, b] = requiredArrows(DEFAULT_COLLISION);
    const wrongWay = checkDiagram(DEFAULT_COLLISION, chain([a.vec, [-b.vec[0], -b.vec[1]]]));

    expect(wrongWay.problems).toContain("p_B' points the wrong way.");
  });
});

describe('shown answer', () => {
  it.each([['change', DEFAULT_CHANGE], ['collision', DEFAULT_COLLISION]] as const)('lays the %s arrows nose to tail from the origin, ending at the answer', (_, setup) => {
    const solved = solvedArrows(setup);
    const [, second] = solved;
    const end = [second.tail[0] + second.vec[0], second.tail[1] + second.vec[1]];
    const total = setup.mode === 'change' ? answerOf(setup) : setup.pi;

    expect(checkDiagram(setup, solved).isCorrect).toBe(true);
    expect(end).toEqual(total);
  });
});

describe('random set-ups', () => {
  it.each([['change' as const], ['collision' as const]])('are usable and have whole-number momenta in %s mode', (mode) => {
    const random = seeded(7);

    for (let count = 0; count < 200; count++) {
      const setup = randomSetup(mode, random);
      const values = [...setup.pi, ...setup.pf, ...answerOf(setup)];

      expect(values.every(Number.isInteger)).toBe(true);
      expect(lengthOf(answerOf(setup))).toBeGreaterThan(0);
    }
  });
});
