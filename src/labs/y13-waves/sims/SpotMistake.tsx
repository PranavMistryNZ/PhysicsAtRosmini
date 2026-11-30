import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { usePersistentState } from '../../../progress/usePersistentState';
import { spotTasks, type SpotTask } from '../answerPracticeData';
import { shuffle } from '../quizSets';
import { SPOT_KEY, parseSpot } from '../storage';

type Run = { readonly order: readonly SpotTask[]; readonly position: number; readonly firstTime: number; readonly answered: number };

const startRun = (): Run => ({ order: shuffle(spotTasks), position: 0, firstTime: 0, answered: 0 });

type TaskProps = { readonly task: SpotTask; readonly onFound: (firstTime: boolean) => void };

const SpotTaskView = ({ task, onFound }: TaskProps) => {
  const [tries, setTries] = useState(0);
  const [solved, setSolved] = useState(false);
  const [clicked, setClicked] = useState<readonly number[]>([]);
  const [wrongPick, setWrongPick] = useState(false);

  const choose = (position: number) => {
    if (solved) return;
    setTries(tries + 1);
    setClicked([...clicked, position]);
    setWrongPick(position !== task.badIndex);
    if (position === task.badIndex) {
      setSolved(true);
      onFound(tries === 0);
    }
  };

  return (
    <>
      <p>
        <strong>Question:</strong> <MathText>{task.question}</MathText>
      </p>
      <p>A student wrote this. Click the sentence that contains the mistake.</p>
      <Box sx={{ display: 'grid', gap: 1 }}>
        {task.sentences.map((sentence, position) => (
          <Button
            key={sentence}
            variant="outlined"
            color={position === task.badIndex && solved ? 'success' : clicked.includes(position) ? 'inherit' : 'primary'}
            onClick={() => choose(position)}
            sx={{ justifyContent: 'flex-start', textAlign: 'left', textTransform: 'none', opacity: clicked.includes(position) && position !== task.badIndex ? 0.6 : 1 }}
          >
            <MathText>{sentence}</MathText>
          </Button>
        ))}
      </Box>
      {(solved || wrongPick) && (
        <Paper variant="outlined" sx={{ p: 1.5, mt: 1 }} aria-live="polite">
          {solved ? (
            <>
              <strong>Found it.</strong> <MathText>{task.fix}</MathText>
            </>
          ) : (
            <>
              <strong>That sentence is fine.</strong> Look again.
            </>
          )}
        </Paper>
      )}
    </>
  );
};

/** Click the one sentence of a student answer that holds a classic error. */
export const SpotMistake = () => {
  const [run, setRun] = useState(startRun);
  const [, setBest] = usePersistentState<number | null>(SPOT_KEY, parseSpot, null);
  const task = run.order[run.position];

  const found = (firstTime: boolean) => {
    const score = run.firstTime + (firstTime ? 1 : 0);
    setRun({ ...run, firstTime: score, answered: run.answered + 1 });
    setBest((best) => (firstTime ? Math.max(best ?? 0, score) : (best ?? 0)));
  };

  const next = () => setRun(run.position + 1 >= run.order.length ? startRun() : { ...run, position: run.position + 1 });

  return (
    <>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, my: 1 }}>
        <strong style={{ marginRight: 'auto' }}>
          Answer {run.position + 1} of {spotTasks.length} · found first time: {run.firstTime} / {run.answered}
        </strong>
        <Button size="small" variant="outlined" onClick={next}>
          Next answer
        </Button>
      </Box>
      {task && <SpotTaskView key={task.question} task={task} onFound={found} />}
    </>
  );
};
