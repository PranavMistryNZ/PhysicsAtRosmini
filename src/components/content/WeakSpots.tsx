import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { NO_RATINGS, parseRatings, type Ratings } from '../../progress/ratings';
import { usePersistentState } from '../../progress/usePersistentState';
import { useLabPath } from '../layout/LabPath';
import { MathText } from './MathText';
import type { ScopeGroup } from './ScopeChecklist';
import { isAllRated, isRated, weakSpots } from './weakestRatings';

export type WeakSpotsProps = {
  /** Where the ratings are saved: the same key as the lab's `ScopeChecklist`. */
  readonly storageKey: string;
  readonly groups: readonly ScopeGroup[];
  /** Id of the element holding the checklist, which "Rate myself" scrolls to. */
  readonly checklistId: string;
  /** Text of the link to the exam set, which is at 'map/exam'. */
  readonly examLinkText: string;
};

const RATING_LABELS = { 0: 'Not yet', 1: 'Getting there' };

const emptyMessage = (groups: readonly ScopeGroup[], ratings: Ratings) => {
  if (!isRated(groups, ratings)) return 'Rate yourself in the course map further down this page and your three weakest areas will appear here.';
  if (!isAllRated(groups, ratings)) return 'Nothing rated below Confident so far. Rate the rest of the course map, or test yourself.';

  return 'You rated everything Confident. Prove it with a timed exam set.';
};

/** The three lowest self-ratings from the checklist, each linking to the section that teaches it. */
export const WeakSpots = ({ storageKey, groups, checklistId, examLinkText }: WeakSpotsProps) => {
  const labPath = useLabPath();
  const [ratings] = usePersistentState(storageKey, parseRatings, NO_RATINGS);
  const spots = weakSpots(groups, ratings);

  return (
    <Box aria-live="polite" sx={{ my: 2, p: '12px 14px', border: 1, borderColor: 'divider', borderRadius: 2, bgcolor: 'surface.inset', display: 'flex', flexDirection: 'column', gap: 0.75, alignItems: 'flex-start' }}>
      <Typography component="b" sx={{ fontWeight: 700 }}>
        {spots.length ? 'Start here today · your weakest areas' : 'Your revision list'}
      </Typography>
      {spots.map((spot) => (
        <Button key={spot.ratingId} component={RouterLink} to={`${labPath}/${spot.to}`} variant="outlined" sx={{ borderColor: spot.color, textAlign: 'left', textTransform: 'none' }}>
          <Typography component="i" sx={{ mr: 1, fontSize: 12 }}>
            {RATING_LABELS[spot.rating]}
          </Typography>
          <MathText>{spot.text}</MathText> →
        </Button>
      ))}
      {!spots.length && <Typography>{emptyMessage(groups, ratings)}</Typography>}
      {!spots.length && !isRated(groups, ratings) && (
        <Button size="small" variant="outlined" onClick={() => document.getElementById(checklistId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          Rate myself ↓
        </Button>
      )}
      {!spots.length && isRated(groups, ratings) && (
        <Button component={RouterLink} to={`${labPath}/map/exam`} size="small" variant="outlined">
          {examLinkText}
        </Button>
      )}
    </Box>
  );
};
