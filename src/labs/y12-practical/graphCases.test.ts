import { describe, expect, it } from 'vitest';
import { expectedGradient, fitCase, GRAPH_CASES, isAnswerAccepted, isGradientAccepted } from './graphCases';

describe('graph practice cases', () => {
  it.each(GRAPH_CASES)('$id gives a straight line with its own transform', (graphCase) => {
    expect(fitCase(graphCase, graphCase.good).r2).toBeGreaterThan(0.99);
  });

  it('accepts a gradient within 5% and rejects one further away', () => {
    const [graphCase] = GRAPH_CASES;
    const gradient = expectedGradient(graphCase!);

    expect(isGradientAccepted(graphCase!, gradient * 1.04)).toBe(true);
    expect(isGradientAccepted(graphCase!, gradient * 1.1)).toBe(false);
  });

  it('works the answer from the typed gradient when there is one', () => {
    const fall = GRAPH_CASES.find((graphCase) => graphCase.id === 'fall')!;

    expect(isAnswerAccepted(fall, 0.5, 0.25)).toBe(true);
    expect(isAnswerAccepted(fall, 0.5, undefined)).toBe(false);
  });
});
