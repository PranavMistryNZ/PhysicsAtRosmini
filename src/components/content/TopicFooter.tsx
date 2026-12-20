import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { NO_RATINGS, parseRatings, type RatedStatement } from '../../progress/ratings';
import { usePersistentState } from '../../progress/usePersistentState';
import { useLabPath } from '../layout/LabPath';
import { MathText } from './MathText';

const CONFIDENT = 2;

export type TopicFooterProps = {
  /** Where the lab saves its ratings. */
  readonly ratingsKey: string;
  /** The "I can..." statements of this topic. A tick saves Confident under the statement id. */
  readonly statements: readonly RatedStatement[];
  /** The exam tip for the open view. May hold $...$ maths. */
  readonly tip: string;
  readonly topic: string;
  /** The open view, which picks where the link goes. */
  readonly view: string;
  /** The view holding both the quick check and the problems, when the topic has one. The link goes there, and the practice view itself shows none. */
  readonly practice?: string;
};

type FooterLink = { readonly target: string; readonly label: string };

const linkFor = (view: string, practice: string | undefined): FooterLink | undefined => {
  if (practice === undefined) return view === 'problems' ? { target: 'check', label: 'Try the quick check →' } : { target: 'problems', label: 'Open the exam-style problems →' };

  return view === practice ? undefined : { target: practice, label: 'Open the practice questions →' };
};

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** The topic checklist and the exam tip under each view. A tick saves Confident, and unticking removes the rating. */
export const TopicFooter = ({ ratingsKey, statements, tip, topic, view, practice }: TopicFooterProps) => {
  const labPath = useLabPath();
  const [ratings, setRatings] = usePersistentState(ratingsKey, parseRatings, NO_RATINGS);
  const link = linkFor(view, practice);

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
        {statements.map(({ id, text }) => (
          <FormControlLabel
            key={id}
            sx={{ display: 'flex', alignItems: 'flex-start', m: 0 }}
            control={<Checkbox size="small" checked={ratings[id] === CONFIDENT} onChange={(event) => toggle(id, event.target.checked)} />}
            label={
              <Typography sx={{ fontSize: 14, pt: 0.6 }}>
                I can <MathText>{lowerFirst(text)}</MathText>
              </Typography>
            }
          />
        ))}
      </Box>
      <Box component="section" aria-label="Exam tip" sx={{ p: '12px 14px', border: 1, borderColor: 'divider', borderLeft: '6px solid var(--topic)', borderRadius: 2, bgcolor: 'surface.inset' }}>
        <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, color: 'var(--topic)' }}>EXAM TIP</Typography>
        <Typography sx={{ fontSize: 14, my: 1 }}>
          <MathText>{tip}</MathText>
        </Typography>
        {link && (
          <Button component={RouterLink} to={`${labPath}/${topic}/${link.target}`} size="small" variant="outlined">
            {link.label}
          </Button>
        )}
      </Box>
    </Box>
  );
};
