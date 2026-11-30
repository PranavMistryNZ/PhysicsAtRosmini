import { describe, expect, it } from 'vitest';
import type { ScopeGroup } from './ScopeChecklist';
import { isAllRated, isRated, weakSpots } from './weakestRatings';

const groups: readonly ScopeGroup[] = [
  {
    title: 'First',
    items: [
      { ratingId: 'a.0', text: 'one', to: 'x/one' },
      { ratingId: 'a.1', text: 'two', to: 'x/two' },
      { ratingId: 'a.2', text: 'three', to: 'x/three' },
      { ratingId: 'a.3', text: 'four', to: 'x/four' },
    ],
  },
];

describe('weak spots', () => {
  it('lists nothing before any rating and the lowest ratings first after', () => {
    expect(isRated(groups, {})).toBe(false);
    expect(weakSpots(groups, {})).toEqual([]);

    const spots = weakSpots(groups, { 'a.0': 1, 'a.1': 0, 'a.2': 2 });

    expect(spots.map((spot) => spot.ratingId)).toEqual(['a.1', 'a.0']);
  });

  it('shows at most three and knows when everything is rated', () => {
    const everything = { 'a.0': 0, 'a.1': 0, 'a.2': 0, 'a.3': 0 } as const;

    expect(weakSpots(groups, everything)).toHaveLength(3);
    expect(isAllRated(groups, everything)).toBe(true);
  });
});
