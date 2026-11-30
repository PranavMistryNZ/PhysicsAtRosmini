import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { plainText } from '../../progress/plainText';
import { NO_RATINGS, parseRatings, type Rating } from '../../progress/ratings';
import { usePersistentState } from '../../progress/usePersistentState';
import { useLabPath } from '../layout/LabPath';
import { MathText } from './MathText';

export type ScopeItem = {
  /** The exact key saved in the ratings, for example '0.1' or 'atom.0'. Never a position. */
  readonly ratingId: string;
  /** Finishes "I can...". May hold $...$ maths. */
  readonly text: string;
  /** Short line shown under the text. May hold $...$ maths. */
  readonly note?: string;
  /** 'topic/view' of the section that teaches it. */
  readonly to: string;
};

export type ScopeGroup = {
  readonly title: string;
  readonly color?: string;
  readonly items: readonly ScopeItem[];
};

export type ScopeChecklistProps = {
  /** Where the ratings are saved, for example 'modern-scope'. */
  readonly storageKey: string;
  readonly groups: readonly ScopeGroup[];
};

const RATINGS: readonly { readonly rating: Rating; readonly label: string }[] = [
  { rating: 0, label: 'Not yet' },
  { rating: 1, label: 'Getting there' },
  { rating: 2, label: 'Confident' },
];

const CONFIDENT: Rating = 2;
const GETTING_THERE: Rating = 1;

export const ScopeChecklist = ({ storageKey, groups }: ScopeChecklistProps) => {
  const labPath = useLabPath();
  const [ratings, setRatings] = usePersistentState(storageKey, parseRatings, NO_RATINGS);
  const items = groups.flatMap((group) => group.items);
  const confident = items.filter((item) => ratings[item.ratingId] === CONFIDENT).length;
  const gettingThere = items.filter((item) => ratings[item.ratingId] === GETTING_THERE).length;
  const toGo = items.length - confident - gettingThere;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography aria-live="polite">
          {confident} confident · {gettingThere} getting there · {toGo} to go
        </Typography>
        <Button variant="outlined" size="small" onClick={() => setRatings({})}>
          Reset ratings
        </Button>
      </Box>
      <LinearProgress
        variant="determinate"
        value={items.length ? (100 * confident) / items.length : 0}
        aria-label="Confident share of the course"
        sx={{ my: 1.25, height: 10, borderRadius: 5 }}
      />

      {groups.map((group) => (
        <Box
          key={group.title}
          component="section"
          aria-label={group.title}
          sx={{ mt: 2, p: '12px 14px', border: 1, borderColor: 'divider', borderLeft: `6px solid ${group.color ?? 'var(--topic)'}`, borderRadius: 2, bgcolor: 'surface.inset' }}
        >
          <Typography component="h3" sx={{ m: '0 0 8px', fontSize: 17, fontWeight: 700, color: group.color ?? 'var(--topic)' }}>
            <MathText>{group.title}</MathText>
          </Typography>
          {group.items.map((item) => (
            <Box key={item.ratingId} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, py: 1.1, borderTop: 1, borderColor: 'divider' }}>
              <Typography sx={{ flex: '1 1 240px', fontSize: 14 }}>
                I can… <MathText>{item.text}</MathText>
                {item.note && (
                  <Typography component="small" sx={{ display: 'block', fontSize: 12, color: 'text.secondary' }}>
                    <MathText>{item.note}</MathText>
                  </Typography>
                )}
              </Typography>
              <Box role="group" aria-label={`Rate yourself: ${plainText(item.text)}`} sx={{ display: 'flex', gap: 0.4 }}>
                {RATINGS.map(({ rating, label }) => (
                  <Button
                    key={rating}
                    size="small"
                    variant={ratings[item.ratingId] === rating ? 'contained' : 'outlined'}
                    aria-pressed={ratings[item.ratingId] === rating}
                    onClick={() => setRatings((current) => ({ ...current, [item.ratingId]: rating }))}
                    sx={{ borderRadius: 4, fontSize: 12 }}
                  >
                    {label}
                  </Button>
                ))}
              </Box>
              <Button component={RouterLink} to={`${labPath}/${item.to}`} size="small" variant="contained" aria-label={`Go to the section for: ${plainText(item.text)}`}>
                Go
              </Button>
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
};
