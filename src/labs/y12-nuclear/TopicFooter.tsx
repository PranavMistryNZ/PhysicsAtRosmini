import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { MathText } from '../../components/content/MathText';
import { useLabPath } from '../../components/layout/LabPath';
import { NO_RATINGS, parseRatings } from '../../progress/ratings';
import { usePersistentState } from '../../progress/usePersistentState';
import { SCOPE, examTip, ratingId, type ScopeTopic } from './scope';
import { RATINGS_KEY } from './storage';

const CONFIDENT = 2;

export type TopicFooterProps = {
  readonly topic: ScopeTopic;
  /** The open view, which picks the exam tip and where the link goes. */
  readonly view: string;
};

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** The topic checklist and the exam tip under each view. A tick saves Confident, and unticking removes the rating. */
export const TopicFooter = ({ topic, view }: TopicFooterProps) => {
  const labPath = useLabPath();
  const [ratings, setRatings] = usePersistentState(RATINGS_KEY, parseRatings, NO_RATINGS);
  const target = view === 'problems' ? 'check' : 'problems';

  const toggle = (id: string, isTicked: boolean) =>
    setRatings((current) => {
      const { [id]: previous, ...others } = current;

      return isTicked ? { ...current, [id]: CONFIDENT } : others;
    });

  return (
    <Box sx={{ display: 'grid', gap: 1.5, mt: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
      <Box component="section" aria-label="Topic checklist" sx={{ p: '12px 14px', border: 1, borderColor: 'divider', borderRadius: 2, bgcolor: 'surface.inset' }}>
        <Typography component="h3" sx={{ m: '0 0 8px', fontSize: 17, fontWeight: 700, color: 'var(--topic)' }}>
          Topic checklist
        </Typography>
        {SCOPE[topic].map(({ statement }, position) => {
          const id = ratingId(topic, position);

          return (
            <FormControlLabel
              key={id}
              sx={{ display: 'flex', alignItems: 'flex-start', m: 0 }}
              control={<Checkbox size="small" checked={ratings[id] === CONFIDENT} onChange={(event) => toggle(id, event.target.checked)} />}
              label={
                <Typography sx={{ fontSize: 14, pt: 0.6 }}>
                  I can <MathText>{lowerFirst(statement)}</MathText>
                </Typography>
              }
            />
          );
        })}
      </Box>
      <Box component="section" aria-label="Exam tip" sx={{ p: '12px 14px', border: 1, borderColor: 'divider', borderLeft: '6px solid var(--topic)', borderRadius: 2, bgcolor: 'surface.inset' }}>
        <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, color: 'var(--topic)' }}>EXAM TIP</Typography>
        <Typography sx={{ fontSize: 14, my: 1 }}>
          <MathText>{examTip(topic, view)}</MathText>
        </Typography>
        <Button component={RouterLink} to={`${labPath}/${topic}/${target}`} size="small" variant="outlined">
          {target === 'problems' ? 'Open the exam-style problems →' : 'Try the quick check →'}
        </Button>
      </Box>
    </Box>
  );
};
