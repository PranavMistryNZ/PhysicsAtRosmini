import { styled } from '@mui/material/styles';
import { Figure, type FigureProps } from './Figure';
import { palette } from '../../simulation/palette';

/** Drawing colours that need a darker form on the light theme. */
const LIGHT_RED = '#b3261e';
const LIGHT_YELLOW = '#9a6b00';
const LIGHT_GREEN = '#1b7f4c';
const LIGHT_CYAN = '#006987';
const LIGHT_ORANGE = '#a8521a';

/** Figures set palette colours as SVG attributes; CSS beats presentation attributes, so these darken them on the light theme. */
const LIGHT_FORMS = [
  [palette.red, LIGHT_RED],
  [palette.yellow, LIGHT_YELLOW],
  [palette.green, LIGHT_GREEN],
  [palette.cyan, LIGHT_CYAN],
  [palette.orange, LIGHT_ORANGE],
] as const;

const lightAttributeRules = Object.fromEntries(
  LIGHT_FORMS.flatMap(([dark, light]) => [
    [`& [fill="${dark}"]`, { fill: light }],
    [`& [stroke="${dark}"]`, { stroke: light }],
  ]),
);

/** The drawing classes the Modern physics figures use: axes, curves, fills and text. */
const Drawings = styled('div')(({ theme }) => ({
  color: theme.vars.palette.text.primary,
  '& .ax': { stroke: 'currentColor', strokeWidth: 1.2, opacity: 0.6, fill: 'none' },
  '& .c1': { stroke: 'var(--topic)', strokeWidth: 2.6, fill: 'none', strokeLinecap: 'round' },
  '& .c2': { stroke: palette.red, strokeWidth: 2.2, fill: 'none', strokeLinecap: 'round' },
  '& .c3': { stroke: palette.yellow, strokeWidth: 2.4, fill: 'none', strokeLinecap: 'round' },
  '& .thin': { strokeWidth: 1.8 },
  '& .dash': { strokeDasharray: '6 5' },
  '& .ring': { stroke: 'currentColor', strokeWidth: 1.2, fill: 'none', opacity: 0.5 },
  '& .guide': { stroke: 'currentColor', strokeWidth: 1, strokeDasharray: '3 4', opacity: 0.45, fill: 'none' },
  '& .f1': { fill: 'var(--topic)' },
  '& .f2': { fill: palette.red },
  '& .f3': { fill: palette.orange },
  '& .f3b': { fill: palette.yellow },
  '& .t1': { fill: 'var(--topic)' },
  '& .t2': { fill: palette.red },
  '& .t3': { fill: palette.yellow },
  '& .mu': { fill: 'currentColor', opacity: 0.75 },
  '& text': { fontFamily: 'inherit', fontSize: 12 },
  ...theme.applyStyles('light', {
    ...lightAttributeRules,
    '& .c2': { stroke: LIGHT_RED },
    '& .t2, & .f2': { fill: LIGHT_RED },
    '& .c3': { stroke: LIGHT_YELLOW },
    '& .t3, & .f3b': { fill: LIGHT_YELLOW },
  }),
}));

export const LabFigure = (props: FigureProps) => (
  <Drawings>
    <Figure {...props} />
  </Drawings>
);
