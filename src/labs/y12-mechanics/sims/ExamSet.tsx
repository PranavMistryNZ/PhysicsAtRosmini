import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { usePersistentState } from '../../../progress/usePersistentState';
import { EXAM_QUESTIONS, EXAM_TOPIC_NAMES, type ExamTopic, type TimedQuestion } from '../answerPracticeData';
import { clockText, gradeOf, levelCounts } from '../examMaths';
import { shuffle } from '../quizSets';
import { EXAM_HISTORY_KEY, EXAM_LAST_KEY, parseExamHistory, parseExamLast } from '../storage';
import { RichLine } from './RichLine';

const TIMED_SECONDS = 30 * 60;
const TIMED_TOPICS: readonly ExamTopic[] = ['mot', 'for', 'mom'];
const HISTORY_LIMIT = 12;
const NO_LINES: readonly string[] = [];
const NO_HISTORY: ReturnType<typeof parseExamHistory> = [];

type Session = { readonly questions: readonly TimedQuestion[]; readonly isTimed: boolean };

const timedSet = (): readonly TimedQuestion[] =>
  TIMED_TOPICS.flatMap((topic) => shuffle(EXAM_QUESTIONS.filter((question) => question.topic === topic)).slice(0, 1));

export const ExamSet = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [ticks, setTicks] = useState<readonly ReadonlySet<number>[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(TIMED_SECONDS);
  const [last, setLast] = usePersistentState(EXAM_LAST_KEY, parseExamLast, NO_LINES);
  const [, setHistory] = usePersistentState(EXAM_HISTORY_KEY, parseExamHistory, NO_HISTORY);
  const isRunning = session?.isTimed === true && !isFinished;

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => setSecondsLeft((seconds) => seconds - 1), 1000);

    return () => clearInterval(timer);
  }, [isRunning]);

  const start = (questions: readonly TimedQuestion[], isTimed: boolean) => {
    setSession({ questions, isTimed });
    setTicks(questions.map(() => new Set<number>()));
    setSecondsLeft(TIMED_SECONDS);
    setIsFinished(false);
  };
  const gradesOf = (all: readonly ReadonlySet<number>[]) => (session?.questions ?? []).map((question, index) => gradeOf(question, all[index] ?? new Set()));
  const finish = () => {
    if (!session) return;
    const grades = gradesOf(ticks);
    const entry = { d: new Date().toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' }), timed: session.isTimed, q: session.questions.map((question) => question.name), g: grades };
    setIsFinished(true);
    setHistory((current) => [...current, entry].slice(-HISTORY_LIMIT));
    if (session.isTimed) setLast(session.questions.map((question, index) => `${EXAM_TOPIC_NAMES[question.topic]}: ${grades[index]}`));
  };
  const toggle = (question: number, point: number) => {
    const next = ticks.map((set, index) => {
      if (index !== question) return set;
      const copy = new Set(set);
      if (!copy.delete(point)) copy.add(point);

      return copy;
    });
    setTicks(next);
    if (isFinished) setHistory((current) => [...current.slice(0, -1), ...current.slice(-1).map((entry) => ({ ...entry, g: gradesOf(next) }))]);
  };

  if (!session) {
    return (
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        <Button variant="contained" sx={{ justifySelf: 'start' }} onClick={() => start(timedSet(), true)}>START TIMED SET (30 MIN)</Button>
        {last.length > 0 && <Typography sx={{ fontSize: 13 }}>Last timed set: {last.join(' · ')}</Typography>}
        <Typography sx={{ fontSize: 13 }}>Or practise one question, untimed:</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {EXAM_QUESTIONS.map((question) => (
            <Button key={question.name} size="small" variant="outlined" onClick={() => start([question], false)}>
              {EXAM_TOPIC_NAMES[question.topic]}: {question.name}
            </Button>
          ))}
        </Box>
      </Box>
    );
  }

  const grades = gradesOf(ticks);

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {session.isTimed && (
        <Typography sx={{ fontWeight: 700 }} aria-live="off">
          {secondsLeft >= 0 ? `Time left ${clockText(secondsLeft)}` : `Over time by ${clockText(secondsLeft)}`}
        </Typography>
      )}
      {session.questions.map((question, number) => (
        <Box key={question.name} sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: 2, display: 'grid', gap: 1 }}>
          <Typography sx={{ fontWeight: 700 }}>Q{number + 1} · {EXAM_TOPIC_NAMES[question.topic]} · {question.name}</Typography>
          <Typography><RichLine>{question.context}</RichLine></Typography>
          {question.parts.map((part, index) => (
            <Box key={part.prompt} sx={{ display: 'grid', gap: 0.75 }}>
              <Typography>({String.fromCharCode(97 + index)}) <RichLine>{part.prompt}</RichLine></Typography>
              <TextField multiline minRows={2} size="small" label="Your answer (not saved)" />
              {isFinished && <Typography sx={{ fontSize: 13 }}><strong>Model answer:</strong> <RichLine>{part.model}</RichLine></Typography>}
            </Box>
          ))}
          {isFinished && (
            <Box sx={{ display: 'grid' }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Tick the marking points you made.</Typography>
              {question.points.map((point, index) => (
                <FormControlLabel
                  key={point.text}
                  control={<Checkbox size="small" checked={ticks[number]?.has(index) ?? false} onChange={() => toggle(number, index)} />}
                  label={<Typography sx={{ fontSize: 13 }}><strong>{point.level}</strong> <RichLine>{point.text}</RichLine></Typography>}
                />
              ))}
              <Typography>
                {levelCounts(question, ticks[number] ?? new Set()).map(({ level, got, of }) => `${level} ${got}/${of}`).join(' · ')} → about <strong>{grades[number]}</strong>
              </Typography>
            </Box>
          )}
        </Box>
      ))}
      {isFinished && <Typography sx={{ fontWeight: 700 }}>Your marks: {grades.map((grade, index) => `Q${index + 1} ${grade}`).join(' · ')}</Typography>}
      <Box sx={{ display: 'flex', gap: 1 }}>
        {!isFinished && <Button variant="contained" onClick={finish}>FINISH AND MARK</Button>}
        <Button variant="outlined" onClick={() => setSession(null)}>{isFinished ? 'Back' : 'Quit'}</Button>
      </Box>
    </Box>
  );
};
