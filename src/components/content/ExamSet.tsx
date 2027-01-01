import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { usePersistentState, type Parse } from '../../progress/usePersistentState';
import type { ExamRecord } from '../../progress/summary';
import { ExamQuestion, Level } from './ExamQuestion';
import { countLevel, gradeFor, parseExamHistory, pickTimedSet, type ExamSetQuestion, type Grade } from './examPractice';
import { Lines } from './Lines';
import { MathText } from './MathText';

const MINUTES_PER_QUESTION = 10;
const SECONDS_PER_MINUTE = 60;
const HISTORY_LIMIT = 12;
const NO_HISTORY: ExamRecord[] = [];

const parseLast: Parse<readonly string[]> = (saved) => (Array.isArray(saved) ? saved.filter((entry): entry is string => typeof entry === 'string') : undefined);

type ExamSetProps<Topic extends string> = {
  readonly questions: readonly ExamSetQuestion<Topic>[];
  /** The timed set takes one question from each, in this order. */
  readonly topics: readonly Topic[];
  readonly topicNames: Readonly<Record<Topic, string>>;
  readonly lastKey: string;
  readonly historyKey: string;
};

type Run<Topic extends string> = { readonly questions: readonly ExamSetQuestion<Topic>[]; readonly minutes: number };

const clockText = (secondsLeft: number, minutes: number) => {
  if (!minutes) return 'Untimed practice';

  const m = Math.floor(Math.abs(secondsLeft) / SECONDS_PER_MINUTE);
  const s = String(Math.abs(secondsLeft) % SECONDS_PER_MINUTE).padStart(2, '0');

  return secondsLeft >= 0 ? `Time left ${m}:${s}` : `Over time by ${m}:${s}`;
};

const finishedText = (secondsLeft: number) => {
  const m = Math.floor(Math.abs(secondsLeft) / SECONDS_PER_MINUTE);
  const s = String(Math.abs(secondsLeft) % SECONDS_PER_MINUTE).padStart(2, '0');

  return secondsLeft >= 0 ? `Finished with ${m}:${s} to spare` : `Finished ${m}:${s} over time`;
};

type HomeProps<Topic extends string> = ExamSetProps<Topic> & { readonly onStart: (run: Run<Topic>) => void };

const Home = <Topic extends string>({ questions, topics, topicNames, lastKey, onStart }: HomeProps<Topic>) => {
  const [last] = usePersistentState<readonly string[] | undefined>(lastKey, parseLast, undefined);
  const timedMinutes = topics.length * MINUTES_PER_QUESTION;

  return (
    <Box>
      <Typography>
        <strong>Timed set:</strong> {topics.length} questions, one from each section, {timedMinutes} minutes. Write full answers on paper or in the boxes. When you finish, mark yourself against the schedule.
      </Typography>
      <Button variant="contained" sx={{ my: 1.5 }} onClick={() => onStart({ questions: pickTimedSet(questions, topics), minutes: timedMinutes })}>
        Start timed set ({timedMinutes} min)
      </Button>
      {last && <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>Last timed set: {last.join(' · ')}</Typography>}
      <Typography sx={{ mt: 1.5 }}>
        <strong>Or practise one question, untimed:</strong>
      </Typography>
      <Box sx={{ display: 'grid', gap: 0.75, mt: 1 }}>
        {questions.map((question) => (
          <Button key={question.name} variant="outlined" onClick={() => onStart({ questions: [question], minutes: 0 })} sx={{ justifyContent: 'flex-start', textAlign: 'left', textTransform: 'none' }}>
            <Typography component="span" sx={{ mr: 1.5, fontSize: 12, fontWeight: 700 }}>
              {topicNames[question.topic]}
            </Typography>
            <MathText>{question.name}</MathText>
          </Button>
        ))}
      </Box>
    </Box>
  );
};

type MarkingProps = { readonly question: ExamSetQuestion<string>; readonly ticks: readonly boolean[]; readonly onTick: (point: number, isTicked: boolean) => void };

const Marking = ({ question, ticks, onTick }: MarkingProps) => {
  const [a, m, e] = (['A', 'M', 'E'] as const).map((level) => countLevel(question.points, ticks, level));

  return (
    <Box sx={{ mt: 1.5 }}>
      <Typography>
        <strong>Mark your answer.</strong> Tick each point that is clearly in what you wrote.
      </Typography>
      {question.points.map((point, index) => (
        <FormControlLabel
          key={point.text}
          sx={{ display: 'flex', alignItems: 'center' }}
          control={<Checkbox checked={ticks[index] ?? false} onChange={(event) => onTick(index, event.target.checked)} />}
          label={
            <>
              <Level>{point.level}</Level> <MathText>{point.text}</MathText>
            </>
          }
        />
      ))}
      <Typography>
        A {a!.ticked}/{a!.total} · M {m!.ticked}/{m!.total} · E {e!.ticked}/{e!.total} → about <strong>{gradeFor(question.points, ticks)}</strong> for this question
      </Typography>
    </Box>
  );
};

const todayText = () => new Date().toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' });

type AttemptProps<Topic extends string> = Pick<ExamSetProps<Topic>, 'topicNames' | 'lastKey' | 'historyKey'> & { readonly run: Run<Topic>; readonly onQuit: () => void };

const Attempt = <Topic extends string>({ run, topicNames, lastKey, historyKey, onQuit }: AttemptProps<Topic>) => {
  const { questions, minutes } = run;
  const [history, setHistory] = usePersistentState(historyKey, parseExamHistory, NO_HISTORY);
  const [, setLast] = usePersistentState<readonly string[] | undefined>(lastKey, parseLast, undefined);
  const [secondsLeft, setSecondsLeft] = useState(minutes * SECONDS_PER_MINUTE);
  const [isFinished, setIsFinished] = useState(false);
  const [ticks, setTicks] = useState<boolean[][]>(() => questions.map((question) => question.points.map(() => false)));
  const [saved, setSaved] = useState<{ readonly before: readonly ExamRecord[]; readonly date: string }>();

  useEffect(() => {
    if (!minutes || isFinished) return;

    const timer = setInterval(() => setSecondsLeft((left) => left - 1), 1000);

    return () => clearInterval(timer);
  }, [minutes, isFinished]);

  const grades = (all: boolean[][]): Grade[] => questions.map((question, index) => gradeFor(question.points, all[index]!));

  const save = (all: boolean[][], before: readonly ExamRecord[], date: string) => {
    const result = grades(all);
    const entry: ExamRecord = { d: date, timed: Boolean(minutes), q: questions.map((question) => question.name), g: result };

    setHistory([...before, entry].slice(-HISTORY_LIMIT));
    if (minutes) setLast(questions.map((question, index) => `${topicNames[question.topic]}: ${result[index]}`));
  };

  const finish = () => {
    const date = todayText();
    setIsFinished(true);
    setSaved({ before: history, date });
    save(ticks, history, date);
  };

  const tick = (question: number, point: number, isTicked: boolean) => {
    const next = ticks.map((row, rowIndex) => (rowIndex === question ? row.map((value, at) => (at === point ? isTicked : value)) : row));
    setTicks(next);
    if (saved) save(next, saved.before, saved.date);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 1 }}>
        <Typography component="span" sx={{ fontWeight: 700, color: secondsLeft < 0 && !isFinished ? 'error.main' : undefined }}>
          {isFinished && minutes ? finishedText(secondsLeft) : clockText(secondsLeft, minutes)}
        </Typography>
        <Button variant="contained" disabled={isFinished} onClick={finish}>
          Finish and mark
        </Button>
        <Button variant="outlined" onClick={onQuit}>
          Quit
        </Button>
      </Box>
      {questions.map((question, questionIndex) => (
        <ExamQuestion key={question.name} title={`QUESTION ${questionIndex + 1}`} subject={`${topicNames[question.topic]} · ${question.name}`}>
          <Typography>
            <MathText>{question.context}</MathText>
          </Typography>
          {question.parts.map((part, partIndex) => {
            const letter = 'abcd'[partIndex];

            return (
              <Box key={part.question} sx={{ mt: 1.5 }}>
                <Typography>
                  <strong>({letter})</strong> <MathText>{part.question}</MathText>
                </Typography>
                <TextField multiline minRows={3} fullWidth placeholder="Write your answer here, or on paper" slotProps={{ htmlInput: { 'aria-label': `Your answer to part ${letter}` } }} sx={{ mt: 0.75 }} />
                {isFinished && (
                  <Typography sx={{ mt: 0.75 }}>
                    <strong>Model answer:</strong> <Lines lines={[part.model]} />
                  </Typography>
                )}
              </Box>
            );
          })}
          {isFinished && <Marking question={question} ticks={ticks[questionIndex]!} onTick={(point, isTicked) => tick(questionIndex, point, isTicked)} />}
        </ExamQuestion>
      ))}
      {isFinished && (
        <Typography sx={{ mt: 1.5 }}>
          <strong>Your marks:</strong> {grades(ticks).map((grade, index) => `Q${index + 1} ${grade}`).join(' · ')}. Reread the model answer for any point you could not tick, then try another set.
        </Typography>
      )}
    </Box>
  );
};

/** Timed or single exam questions with self-marking against the schedule. Results go to the saved exam history. */
export const ExamSet = <Topic extends string>(props: ExamSetProps<Topic>) => {
  const [run, setRun] = useState<Run<Topic>>();

  return run ? <Attempt run={run} topicNames={props.topicNames} lastKey={props.lastKey} historyKey={props.historyKey} onQuit={() => setRun(undefined)} /> : <Home {...props} onStart={setRun} />;
};
