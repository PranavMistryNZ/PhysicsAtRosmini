import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { grade, MARK_ROWS, type MarkLevel } from './marking';

const LEVELS: readonly { readonly level: MarkLevel; readonly title: string }[] = [
  { level: 'A', title: 'Achieved' },
  { level: 'M', title: 'Merit' },
  { level: 'E', title: 'Excellence' },
];

const GRADE_NAMES = { N: 'Not achieved yet', A: 'Achieved', M: 'Merit', E: 'Excellence' } as const;

type MarkSheetProps = { readonly earned: ReadonlySet<string> };

/** The rows of the standard, ticked as the work earns them. */
export const MarkSheet = ({ earned }: MarkSheetProps) => (
  <Box component="aside" aria-label="Mark sheet" sx={{ display: 'grid', gap: 1.5 }}>
    <Typography variant="subtitle1">
      Working at: <strong>{GRADE_NAMES[grade(earned)]}</strong>
    </Typography>
    {LEVELS.map(({ level, title }) => (
      <Box key={level}>
        <Typography variant="subtitle2">{title}</Typography>
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 0.5 }}>
          {MARK_ROWS.filter((row) => row.level === level).map(({ id, text }) => (
            <Typography key={id} component="li" variant="body2" sx={{ color: earned.has(id) ? 'success.main' : 'text.secondary' }}>
              <span role="img" aria-label={earned.has(id) ? 'Earned' : 'Not earned'}>{earned.has(id) ? '✓' : '○'}</span> {text}
            </Typography>
          ))}
        </Box>
      </Box>
    ))}
  </Box>
);
