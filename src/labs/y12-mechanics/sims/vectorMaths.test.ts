import { describe, expect, it } from 'vitest';
import { additionNote, directionText, randomParts, resultOf, vectorText } from './vectorMaths';

describe('vector addition equations', () => {
  it('adds and subtracts the parts of two vectors', () => {
    expect(resultOf({ ax: 3, ay: 0, bx: 0, by: 4 }, 'add')).toEqual({ bx: 0, by: 4, rx: 3, ry: 4 });
    expect(resultOf({ ax: 3, ay: 0, bx: 0, by: 4 }, 'sub')).toEqual({ bx: -0, by: -4, rx: 3, ry: -4 });
  });

  it('names directions and sizes the way the old lab did', () => {
    expect(directionText(3, 4)).toBe('53° north of east');
    expect(vectorText(3, 4)).toBe('5 m, 53° north of east');
    expect(additionNote({ ax: 3, ay: 0, bx: 0, by: 4 }, 'add')).toContain('At right angles');
  });

  it('never picks a zero vector at random', () => {
    for (let run = 0; run < 50; run++) {
      const { ax, ay, bx, by } = randomParts();

      expect((ax || ay) && (bx || by)).toBeTruthy();
    }
  });
});
