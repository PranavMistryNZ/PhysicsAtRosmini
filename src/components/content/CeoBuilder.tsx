import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { usePersistentState } from '../../progress/usePersistentState';
import { MathText } from './MathText';
import { ceoAnswerPart, countSorted, parseBuilderBest, shuffle, type CeoPart, type CeoQuestion } from './examPractice';

const NO_BEST: Record<string, number> = {};
const PICKS: readonly CeoPart[] = ['C', 'E', 'O', 'X'];
const PART_NAMES: Readonly<Record<CeoPart, string>> = { C: 'C · Conceptualise', E: 'E · Execute', O: 'O · Outcomes', X: 'Leave out' };

type QuestionCardProps = { readonly question: CeoQuestion; readonly index: number; readonly total: number; readonly storageKey: string; readonly onNext: () => void };

const QuestionCard = ({ question, index, total, storageKey, onNext }: QuestionCardProps) => {
  const [, setBest] = usePersistentState(storageKey, parseBuilderBest, NO_BEST);
  const [order] = useState(() => shuffle(question.sentences.map((_, position) => position)));
  const [picks, setPicks] = useState<(CeoPart | undefined)[]>(() => question.sentences.map(() => undefined));
  const [isChecked, setIsChecked] = useState(false);
  const [missing, setMissing] = useState(0);
  const sorted = countSorted(question.sentences, picks);

  const check = () => {
    const unsorted = picks.filter((pick) => !pick).length;
    setMissing(unsorted);
    if (unsorted) return;

    setIsChecked(true);
    setBest((current) => ({ ...current, [index]: Math.max(current[index] ?? 0, sorted) }));
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1 }}>
        <Typography component="span" sx={{ fontWeight: 700 }}>
          Question {index + 1} of {total} · {question.title}
        </Typography>
        <Button variant="outlined" size="small" onClick={onNext}>
          Next question
        </Button>
      </Box>
      <Typography sx={{ my: 1 }}>
        <strong>Question:</strong> <MathText>{question.question}</MathText>
      </Typography>
      <Typography sx={{ fontSize: 13, color: 'text.secondary', my: 1 }}>
        Sort each sentence: does it belong in <strong>C</strong>, <strong>E</strong> or <strong>O</strong>? Two sentences contain wrong physics. Mark those <strong>✕ Leave out</strong>.
      </Typography>
      {order.map((position) => {
        const sentence = question.sentences[position]!;
        const pick = picks[position];
        const isRight = pick === sentence.part;

        return (
          <Box key={position} sx={{ my: 1, p: 1.25, border: 1, borderColor: isChecked ? (isRight ? 'success.main' : 'error.main') : 'divider', borderRadius: 1 }}>
            <Typography>
              <MathText>{sentence.text}</MathText>
            </Typography>
            <Box role="group" sx={{ display: 'flex', gap: 0.5, mt: 0.75 }}>
              {PICKS.map((part) => (
                <Button
                  key={part}
                  size="small"
                  variant={pick === part ? 'contained' : 'outlined'}
                  aria-pressed={pick === part}
                  aria-label={PART_NAMES[part]}
                  title={PART_NAMES[part]}
                  disabled={isChecked}
                  onClick={() => setPicks((current) => current.map((existing, at) => (at === position ? part : existing)))}
                >
                  {part === 'X' ? '✕' : part}
                </Button>
              ))}
            </Box>
            {isChecked && (!isRight || sentence.part === 'X') && (
              <Typography sx={{ mt: 0.75, fontSize: 14 }}>
                <strong>{isRight ? 'Correct, leave it out.' : `This belongs in: ${PART_NAMES[sentence.part]}.`}</strong> {sentence.why && <MathText>{sentence.why}</MathText>}
              </Typography>
            )}
          </Box>
        );
      })}
      {!isChecked && (
        <Button variant="contained" onClick={check}>
          Check my answer
        </Button>
      )}
      {!isChecked && missing > 0 && (
        <Typography sx={{ mt: 1 }}>
          <strong>Sort every sentence first.</strong> {missing} still to do.
        </Typography>
      )}
      {isChecked && (
        <Box sx={{ mt: 1.5, p: 1.5, border: 1, borderColor: 'divider', borderRadius: 1 }}>
          <strong>
            {sorted} of {question.sentences.length} sorted correctly.
          </strong>{' '}
          The finished answer reads:
          {(['C', 'E', 'O'] as const).map((part) => (
            <Typography key={part} sx={{ mt: 1 }}>
              <strong>{PART_NAMES[part]}:</strong> <MathText>{ceoAnswerPart(question, part)}</MathText>
            </Typography>
          ))}
        </Box>
      )}
    </Box>
  );
};

type CeoBuilderProps = { readonly questions: readonly CeoQuestion[]; readonly storageKey: string };

/** Sorts the sentences of a model answer into Conceptualise, Execute and Outcomes, and keeps the best score per question. */
export const CeoBuilder = ({ questions, storageKey }: CeoBuilderProps) => {
  const [index, setIndex] = useState(0);

  return <QuestionCard key={index} question={questions[index]!} index={index} total={questions.length} storageKey={storageKey} onNext={() => setIndex((current) => (current + 1) % questions.length)} />;
};
