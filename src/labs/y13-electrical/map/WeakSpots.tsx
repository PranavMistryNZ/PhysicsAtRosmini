import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { useLabPath } from '../../../components/layout/LabPath';
import { MathText } from '../../../components/content/MathText';
import { NO_RATINGS, parseRatings } from '../../../progress/ratings';
import { usePersistentState } from '../../../progress/usePersistentState';
import { isAllRated, isRated, weakSpots } from '../mapMaths';
import { SCOPE_KEY } from '../storage';

export const COURSE_MAP_ID = 'course-map';

const RATING_LABELS = { 0: 'Not yet', 1: 'Getting there' };

const emptyMessage = (ratings: Parameters<typeof isRated>[0]) => {
  if (!isRated(ratings)) return 'Rate yourself in the course map further down this page and your three weakest areas will appear here.';
  if (!isAllRated(ratings)) return 'Nothing rated below Confident so far. Rate the rest of the course map, or test yourself.';

  return 'You rated everything Confident. Prove it with a timed exam set.';
};

/** The three lowest self-ratings from the course map, each linking to the section that teaches it. */
export const WeakSpots = () => {
  const labPath = useLabPath();
  const [ratings] = usePersistentState(SCOPE_KEY, parseRatings, NO_RATINGS);
  const spots = weakSpots(ratings);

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
      {!spots.length && <Typography>{emptyMessage(ratings)}</Typography>}
      {!spots.length && !isRated(ratings) && (
        <Button size="small" variant="outlined" onClick={() => document.getElementById(COURSE_MAP_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          Rate myself ↓
        </Button>
      )}
      {!spots.length && isRated(ratings) && (
        <Button component={RouterLink} to={`${labPath}/map/exam`} size="small" variant="outlined">
          0.5 Exam set →
        </Button>
      )}
    </Box>
  );
};
