import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import { useState, type ComponentType } from 'react';
import type { QuestionPart } from './papers/types';
import { RichText } from './RichText';

type PartSolverProps = {
  readonly part: QuestionPart;
  readonly diagrams: readonly ComponentType[];
  /** Bit i is set when marking point i is ticked. */
  readonly tickMask: number;
  readonly onTickMask: (mask: number) => void;
};

/** One part: hints one at a time, then the answer, then self-marking against the marking points. */
export const PartSolver = ({ part, diagrams, tickMask, onTickMask }: PartSolverProps) => {
  const [shownHints, setShownHints] = useState(0);
  const [isAnswerShown, setIsAnswerShown] = useState(false);
  const hasMoreHints = shownHints < part.hints.length;

  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 2, my: 2 }}>
      <Typography sx={{ fontWeight: 700 }}>
        <RichText>{part.label}</RichText>
      </Typography>
      <Typography sx={{ mt: 0.5 }}>
        <RichText>{part.task}</RichText>
      </Typography>
      {diagrams.map((Diagram, index) => (
        <Diagram key={index} />
      ))}
      <Typography sx={{ fontSize: 14, color: 'text.secondary', mt: 0.5 }}>Try it on paper first. Open a hint only when you are stuck.</Typography>

      {part.hints.slice(0, shownHints).map(({ title, body }) => (
        <Box key={title} sx={{ my: 1 }}>
          <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{title}</Typography>
          <Typography>
            <RichText>{body}</RichText>
          </Typography>
        </Box>
      ))}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, my: 1 }}>
        {hasMoreHints && (
          <Button variant="outlined" size="small" onClick={() => setShownHints(shownHints + 1)}>
            Next hint
          </Button>
        )}
        {!isAnswerShown && (
          <Button variant="contained" size="small" onClick={() => setIsAnswerShown(true)}>
            Show answer
          </Button>
        )}
      </Box>

      {isAnswerShown && (
        <Box>
          <Typography sx={{ fontWeight: 600, fontSize: 14 }}>Answer</Typography>
          <Typography>
            <RichText>{part.answer}</RichText>
          </Typography>
          <Typography sx={{ fontWeight: 600, fontSize: 14, mt: 1 }}>Mark yourself: tick each point you made</Typography>
          {part.marking.map((point, index) => {
            const bit = 1 << index;

            return (
              <FormControlLabel
                key={point}
                sx={{ display: 'flex' }}
                control={<Checkbox checked={(tickMask & bit) !== 0} onChange={() => onTickMask(tickMask ^ bit)} />}
                label={<RichText>{point}</RichText>}
              />
            );
          })}
        </Box>
      )}
    </Box>
  );
};
