import type { Theme } from '@mui/material/styles';

/** What a rail link, band or accent stands for. The year colours reuse the theme's own colours. */
export type HubColor = 'all' | 'y12' | 'y13' | 'progress' | 'teacher';

/** Year 12 comes first everywhere, as on the year rail. */
export const YEAR_ORDER = [12, 13] as const;

export const levelOf = (year: number) => `NCEA Level ${year - 10}`;

export const yearColor = (year: number): HubColor => (year === 12 ? 'y12' : 'y13');

export const hubColor = (theme: Theme, color: HubColor): string => {
  const { palette } = theme.vars;
  const colors = {
    all: palette.tone.merit,
    y12: palette.tone.warning,
    y13: palette.primary.main,
    progress: palette.info.main,
    teacher: palette.tone.excellence,
  };

  return colors[color];
};
