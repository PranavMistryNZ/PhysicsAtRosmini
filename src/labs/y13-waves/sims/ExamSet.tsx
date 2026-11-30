import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import { useEffect, useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { usePersistentState } from '../../../progress/usePersistentState';
import { examTasks, type ExamTask, type ExamTopic } from '../examData';
import { formatClock, markQuestion, type Grade } from '../examGrade';
import { shuffle } from '../quizSets';
import { EXAM_HISTORY_KEY, EXAM_LAST_KEY, NO_HISTORY, NO_LAST, parseHistory, parseLast } from '../storage';

const TIMED_MINUTES = 30;
const HISTORY_LIMIT = 12;
const TIMED_TOPICS: readonly ExamTopic[] = ['em', 'standing', 'doppler'];
const TOPIC_NAME: Record<ExamTopic, string> = { em: 'Interference', standing: 'Standing waves', doppler: 'Doppler' };
const PART_LETTERS = 'abc';

type Run = { readonly tasks: readonly ExamTask[]; readonly minutes: number };

const NO_TICKS: ReadonlySet<number> = new Set();

const randomTask = (topic: ExamTopic) => shuffle(examTasks.filter((task) => task.topic === topic))[0] ?? [];

const Home = ({ onStart }: { readonly onStart: (run: Run) => void }) => {
  const [last] = usePersistentState(EXAM_LAST_KEY, parseLast, NO_LAST);

  return (
    <>
      <p>
        <strong>Timed set:</strong> three questions, one from each topic, 30 minutes. Write full answers on paper or in the boxes. When you finish, mark yourself against the schedule.
      </p>
      <Button variant="contained" onClick={() => onStart({ tasks: TIMED_TOPICS.flatMap(randomTask), minutes: TIMED_MINUTES })}>
        Start timed set (30 min)
      </Button>
      {last.length > 0 && <p style={{ fontSize: 13 }}>Last timed set: {last.join(' · ')}</p>}
      <p>
        <strong>Or practise one question, untimed:</strong>
      </p>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 1 }}>
        {examTasks.map((task) => (
          <Button key={task.name} variant="outlined" onClick={() => onStart({ tasks: [task], minutes: 0 })} sx={{ justifyContent: 'flex-start', textAlign: 'left', textTransform: 'none' }}>
            <strong style={{ marginRight: 8 }}>{TOPIC_NAME[task.topic]}</strong> {task.name}
          </Button>
        ))}
      </Box>
    </>
  );
};

const clockText = (minutes: number, left: number, finished: boolean) => {
  if (!minutes) return 'Untimed practice';
  if (finished) return left >= 0 ? `Finished with ${formatClock(left)} to spare` : `Finished ${formatClock(left)} over time`;

  return left >= 0 ? `Time left ${formatClock(left)}` : `Over time by ${formatClock(left)}`;
};

const RunView = ({ run, onQuit }: { readonly run: Run; readonly onQuit: () => void }) => {
  const [left, setLeft] = useState(run.minutes * 60);
  const [finished, setFinished] = useState(false);
  const [ticks, setTicks] = useState<readonly ReadonlySet<number>[]>(() => run.tasks.map(() => new Set()));
  const [, setHistory] = usePersistentState(EXAM_HISTORY_KEY, parseHistory, NO_HISTORY);
  const [, setLast] = usePersistentState(EXAM_LAST_KEY, parseLast, NO_LAST);
  const saved = useRef(false);

  useEffect(() => {
    if (!run.minutes || finished) return;
    const timer = setInterval(() => setLeft((seconds) => seconds - 1), 1000);

    return () => clearInterval(timer);
  }, [run.minutes, finished]);

  const gradesFor = (all: readonly ReadonlySet<number>[]): Grade[] => run.tasks.map((task, index) => markQuestion(task.points, all[index] ?? NO_TICKS).grade);

  const save = (grades: readonly Grade[]) => {
    const entry = { d: new Date().toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' }), timed: run.minutes > 0, q: run.tasks.map((task) => task.name), g: grades };
    const replaceLast = saved.current;
    saved.current = true;
    setHistory((history) => [...(replaceLast ? history.slice(0, -1) : history), entry].slice(-HISTORY_LIMIT));
    if (run.minutes) setLast(run.tasks.map((task, index) => `${TOPIC_NAME[task.topic]}: ${grades[index]}`));
  };

  const finish = () => {
    setFinished(true);
    save(gradesFor(ticks));
  };

  const toggle = (question: number, point: number) => {
    const next = ticks.map((set, index) => {
      if (index !== question) return set;
      const copy = new Set(set);
      if (!copy.delete(point)) copy.add(point);

      return copy;
    });
    setTicks(next);
    save(gradesFor(next));
  };

  const grades = gradesFor(ticks);

  return (
    <>
      <Box sx={{ position: 'sticky', top: 0, zIndex: 3, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, py: 1, bgcolor: 'background.paper' }}>
        <strong style={{ marginRight: 'auto', color: left < 0 && run.minutes ? 'var(--mui-palette-tone-warning)' : undefined }}>{clockText(run.minutes, left, finished)}</strong>
        <Button variant="contained" onClick={finish} disabled={finished}>
          Finish and mark
        </Button>
        <Button variant="outlined" onClick={onQuit}>
          Quit
        </Button>
      </Box>
      {run.tasks.map((task, question) => (
        <Paper key={task.name} component="article" variant="outlined" sx={{ p: 2, mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, fontSize: 13, fontWeight: 700, mb: 1 }}>
            <span>QUESTION {question + 1}</span>
            <span>
              {TOPIC_NAME[task.topic]} · {task.name}
            </span>
          </Box>
          <p>
            <MathText>{task.context}</MathText>
          </p>
          {task.parts.map((part, index) => (
            <Box key={part.question} sx={{ mb: 1.5 }}>
              <p>
                <strong>({PART_LETTERS[index]})</strong> <MathText>{part.question}</MathText>
              </p>
              <TextField multiline minRows={3} fullWidth placeholder="Write your answer here, or on paper" slotProps={{ htmlInput: { 'aria-label': `Your answer to part ${PART_LETTERS[index]}` } }} />
              {finished && (
                <Paper variant="outlined" sx={{ p: 1.5, mt: 1 }}>
                  <strong>Model answer:</strong> <MathText>{part.model}</MathText>
                </Paper>
              )}
            </Box>
          ))}
          {finished && (
            <Paper variant="outlined" sx={{ p: 1.5 }}>
              <p>
                <strong>Mark your answer.</strong> Tick each point that is clearly in what you wrote.
              </p>
              {task.points.map((point, index) => (
                <FormControlLabel
                  key={point.text}
                  sx={{ display: 'flex', alignItems: 'flex-start', m: 0 }}
                  control={<Checkbox size="small" checked={ticks[question]?.has(index) ?? false} onChange={() => toggle(question, index)} />}
                  label={
                    <span>
                      <strong>{point.level}</strong> {point.text}
                    </span>
                  }
                />
              ))}
              <MarkingLine task={task} ticked={ticks[question] ?? NO_TICKS} />
            </Paper>
          )}
        </Paper>
      ))}
      {finished && (
        <Paper variant="outlined" sx={{ p: 1.5 }} aria-live="polite">
          <strong>Your marks:</strong> {grades.map((grade, index) => `Q${index + 1} ${grade}`).join(' · ')}. Reread the model answer for any point you could not tick, then try another set.
        </Paper>
      )}
    </>
  );
};

const MarkingLine = ({ task, ticked }: { readonly task: ExamTask; readonly ticked: ReadonlySet<number> }) => {
  const { grade, counts } = markQuestion(task.points, ticked);

  return (
    <p>
      A {counts.A.ticked}/{counts.A.total} · M {counts.M.ticked}/{counts.M.total} · E {counts.E.ticked}/{counts.E.total} → about <strong>{grade}</strong> for this question
    </p>
  );
};

/** Timed or untimed exam questions, with model answers and self-marking against the schedule. */
export const ExamSet = () => {
  const [run, setRun] = useState<Run | null>(null);

  return run ? <RunView key={run.tasks.map((task) => task.name).join()} run={run} onQuit={() => setRun(null)} /> : <Home onStart={setRun} />;
};
