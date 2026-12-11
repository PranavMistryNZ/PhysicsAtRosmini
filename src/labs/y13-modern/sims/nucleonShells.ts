/** How many protons (or neutrons) each level holds, lowest first: 1s holds 2, 1p holds 6. */
export const SHELL_CAPACITIES = [2, 6] as const;

/** Light nuclei to step through, by the names used in `NUCLIDES` (`nuclideName`). Every one must exist there. */
export const SHELL_NUCLIDES = ['H-2', 'H-3', 'He-3', 'He-4', 'Li-6', 'Li-7', 'Be-9', 'B-11', 'C-12', 'N-14', 'O-16'] as const;

export type ShellNuclide = (typeof SHELL_NUCLIDES)[number];

/** Occupancy of each level for `count` identical nucleons, filling the lowest first. Throws if they do not fit. */
export const fillLevels = (count: number): readonly number[] => {
  let remaining = count;
  const levels = SHELL_CAPACITIES.map((capacity) => {
    const filled = Math.min(remaining, capacity);
    remaining -= filled;

    return filled;
  });
  if (remaining > 0) throw new RangeError(`fill levels: ${count} nucleons do not fit`);

  return levels;
};

/** True when every occupied level is full: 2 or 8 for these levels. */
export const isClosedShell = (count: number): boolean => fillLevels(count).every((filled, level) => filled === 0 || filled === SHELL_CAPACITIES[level]);
