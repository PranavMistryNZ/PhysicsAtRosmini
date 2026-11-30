import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { usePersistentState } from '../../../progress/usePersistentState';
import { ceoTasks, type CeoPart, type CeoSentence, type CeoTask } from '../answerPracticeData';
import { shuffle } from '../quizSets';
import { CEO_KEY, NO_CEO, parseCeo } from '../storage';

const PICKS: readonly CeoPart[] = ['C', 'E', 'O', 'X'];

const PART_NAME: Record<CeoPart, string> = { C: 'C · Conceptualise', E: 'E · Execute', O: 'O · Outcomes', X: 'Leave out' };

type Checked = { readonly correct: number };

const CeoTaskView = ({ task, index, onNext }: { readonly task: CeoTask; readonly index: number; readonly onNext: () => void }) => {
  const [sentences] = useState(() => shuffle(task.sentences));
  const [picks, setPicks] = useState<readonly (CeoPart | undefined)[]>(() => sentences.map(() => undefined));
  const [checked, setChecked] = useState<Checked | null>(null);
  const [missing, setMissing] = useState(0);
  const [, setScores] = usePersistentState(CEO_KEY, parseCeo, NO_CEO);

  const pick = (position: number, part: CeoPart) => setPicks((current) => current.map((existing, at) => (at === position ? part : existing)));

  const check = () => {
    const unsorted = picks.filter((part) => part === undefined).length;
    setMissing(unsorted);
    if (unsorted) return;

    const correct = sentences.filter((sentence, position) => picks[position] === sentence.part).length;
    setChecked({ correct });
    setScores((scores) => ({ ...scores, [index]: Math.max(scores[index] ?? 0, correct) }));
  };

  const joined = (part: CeoPart) => task.sentences.filter((sentence) => sentence.part === part).map((sentence) => sentence.text).join(' ');

  const feedback = (sentence: CeoSentence, position: number) => {
    const right = picks[position] === sentence.part;
    if (right && sentence.part !== 'X') return null;

    return (
      <>
        <strong>{right ? 'Correct, leave it out.' : `This belongs in: ${PART_NAME[sentence.part]}.`}</strong> {sentence.why && <MathText>{sentence.why}</MathText>}
      </>
    );
  };

  return (
    <>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, my: 1 }}>
        <strong style={{ marginRight: 'auto' }}>
          Question {index + 1} of {ceoTasks.length} · {task.title}
        </strong>
        <Button size="small" variant="outlined" onClick={onNext}>
          Next question
        </Button>
      </Box>
      <p>
        <strong>Question:</strong> <MathText>{task.question}</MathText>
      </p>
      <p>
        Sort each sentence: does it belong in <strong>C</strong>, <strong>E</strong> or <strong>O</strong>? Two sentences contain wrong physics. Mark those <strong>✕ Leave out</strong>.
      </p>
      {sentences.map((sentence, position) => (
        <Paper key={sentence.text} variant="outlined" sx={{ p: 1.5, mb: 1, borderLeft: checked ? `4px solid ${picks[position] === sentence.part ? 'var(--mui-palette-tone-achieved)' : 'var(--mui-palette-tone-warning)'}` : undefined }}>
          <MathText>{sentence.text}</MathText>
          <Box role="group" sx={{ display: 'flex', gap: 1, mt: 1 }}>
            {PICKS.map((part) => (
              <Button
                key={part}
                size="small"
                variant={picks[position] === part ? 'contained' : 'outlined'}
                aria-pressed={picks[position] === part}
                aria-label={PART_NAME[part]}
                title={PART_NAME[part]}
                disabled={checked !== null}
                onClick={() => pick(position, part)}
              >
                {part === 'X' ? '✕' : part}
              </Button>
            ))}
          </Box>
          {checked && <Box sx={{ mt: 1, fontSize: 14 }}>{feedback(sentence, position)}</Box>}
        </Paper>
      ))}
      <Button variant="contained" onClick={check} disabled={checked !== null}>
        Check my answer
      </Button>
      {missing > 0 && !checked && (
        <Paper variant="outlined" sx={{ p: 1.5, mt: 1 }} aria-live="polite">
          <strong>Sort every sentence first.</strong> {missing} still to do.
        </Paper>
      )}
      {checked && (
        <Paper variant="outlined" sx={{ p: 1.5, mt: 1 }} aria-live="polite">
          <strong>
            {checked.correct} of {sentences.length} sorted correctly.
          </strong>{' '}
          The finished answer reads:
          {(['C', 'E', 'O'] as const).map((part) => (
            <p key={part}>
              <strong>{PART_NAME[part]}:</strong> <MathText>{joined(part)}</MathText>
            </p>
          ))}
        </Paper>
      )}
    </>
  );
};

/** Sorts the sentences of a model answer into C, E and O, with two wrong ones left out. */
export const CeoBuilder = () => {
  const [index, setIndex] = useState(0);

  const task = ceoTasks[index];

  return task && <CeoTaskView key={index} task={task} index={index} onNext={() => setIndex((current) => (current + 1) % ceoTasks.length)} />;
};
