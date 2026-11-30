import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { useLabPath } from '../../../components/layout/LabPath';
import { MathText } from '../../../components/content/MathText';
import { NO_RATINGS, parseRatings } from '../../../progress/ratings';
import { usePersistentState } from '../../../progress/usePersistentState';
import { ratingId, SCOPE, SCOPE_TOPICS, TOPIC_NAMES } from '../scope';
import { RATINGS_KEY } from '../storage';

const WEAKEST_SHOWN = 3;
const CONFIDENT = 2;
const NOT_YET = 0;

/** The lowest-rated statements, so a student knows where to start. */
export const WeakAreas = () => {
  const labPath = useLabPath();
  const [ratings] = usePersistentState(RATINGS_KEY, parseRatings, NO_RATINGS);
  const all = SCOPE_TOPICS.flatMap((topic) => SCOPE[topic].map((item, position) => ({ topic, text: item.statement, to: item.to, rating: ratings[ratingId(topic, position)] })));
  const rated = all.filter((item) => item.rating !== undefined);
  const weak = rated
    .filter((item) => (item.rating ?? CONFIDENT) < CONFIDENT)
    .sort((a, b) => (a.rating ?? 0) - (b.rating ?? 0))
    .slice(0, WEAKEST_SHOWN);

  const message = !rated.length
    ? 'Rate yourself in the course map further down this page and your three weakest areas will appear here.'
    : rated.length < all.length
      ? 'Nothing rated below Confident so far. Rate the rest of the course map, or test yourself.'
      : 'You rated everything Confident. Prove it with a timed exam set.';

  return (
    <Box aria-live="polite" sx={{ display: 'grid', gap: 1, p: '10px 14px', border: 1, borderColor: 'divider', borderRadius: 2 }}>
      <Typography component="b">{weak.length ? 'Start here today · your weakest areas' : 'Your revision list'}</Typography>
      {weak.length ? (
        weak.map((item) => (
          <Button key={`${item.topic}/${item.text}`} component={RouterLink} to={`${labPath}/${item.to}`} variant="outlined" sx={{ justifyContent: 'flex-start', textAlign: 'left', textTransform: 'none' }}>
            <i>{item.rating === NOT_YET ? 'Not yet' : 'Getting there'} · {TOPIC_NAMES[item.topic]}</i>&nbsp;<MathText>{item.text}</MathText> →
          </Button>
        ))
      ) : (
        <>
          <span>{message}</span>
          {rated.length === all.length && (
            <Button component={RouterLink} to={`${labPath}/map/exam`} size="small" variant="outlined" sx={{ justifySelf: 'start' }}>
              Exam set →
            </Button>
          )}
        </>
      )}
    </Box>
  );
};
