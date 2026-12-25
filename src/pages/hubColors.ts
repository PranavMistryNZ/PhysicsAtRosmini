import type { Theme } from '@mui/material/styles';
import type { YearId } from '../labs/catalog';

/** What a rail link, band or accent stands for. The year colours reuse the theme's own colours. */
export type HubColor = 'all' | 'y12' | 'y13' | 'schol' | 'progress' | 'teacher' | 'calculator';

/** Year 12 comes first everywhere, as on the year rail. */
export const YEAR_ORDER = [12, 13, 'schol'] as const satisfies readonly YearId[];

const YEAR_COLORS = { 12: 'y12', 13: 'y13', schol: 'schol' } as const satisfies Record<YearId, HubColor>;

export const yearColor = (year: YearId): HubColor => YEAR_COLORS[year];

export const hubColor = (theme: Theme, color: HubColor): string => {
  const { palette } = theme.vars;
  const colors = {
    all: palette.tone.merit,
    y12: palette.tone.warning,
    y13: palette.primary.main,
    schol: palette.secondary.main,
    progress: palette.info.main,
    teacher: palette.tone.excellence,
    calculator: palette.tone.achieved,
  };

  return colors[color];
};
