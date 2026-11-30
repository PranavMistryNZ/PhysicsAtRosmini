import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useMemo, useState } from 'react';
import { usePersistentState } from '../../../progress/usePersistentState';
import { CEO_QUESTIONS, type CeoSentence, type SentencePart } from '../answerPracticeData';
import { shuffle } from '../quizSets';
import { CEO_KEY, parseCeoScores } from '../storage';
import { RichLine } from './RichLine';

const NO_SCORES: Readonly<Record<string, number>> = {};
const CHOICES: readonly SentencePart[] = ['C', 'E', 'O', 'X'];
const NAMES: Readonly<Record<SentencePart, string>> = { C: 'C · Conceptualise', E: 'E · Execute', O: 'O · Outcomes', X: 'Leave out' };

export const CeoBuilder = () => {
  const [position, setPosition] = useState(0);
  const [picks, setPicks] = useState<Readonly<Record<number, SentencePart>>>({});
  const [isChecked, setIsChecked] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [, setScores] = usePersistentState(CEO_KEY, parseCeoScores, NO_SCORES);
  const question = CEO_QUESTIONS[position] ?? CEO_QUESTIONS[0]!;
  const rows = useMemo(() => shuffle(question.sentences.map((sentence, index) => ({ sentence, index }))), [question]);
  const missing = rows.filter(({ index }) => picks[index] === undefined).length;

  const next = () => {
    setPosition((position + 1) % CEO_QUESTIONS.length);
    setPicks({});
    setIsChecked(false);
  };
  const check = () => {
    if (missing) return setIsChecked(true);
    const score = rows.filter(({ sentence, index }) => picks[index] === sentence.part).length;
    setCorrect(score);
    setIsChecked(true);
    setScores((current) => ({ ...current, [position]: Math.max(current[position] ?? 0, score) }));
  };
  const part = (kind: SentencePart) => question.sentences.filter((sentence) => sentence.part === kind).map((sentence) => sentence.text).join(' ');
  const feedback = (sentence: CeoSentence, pick: SentencePart | undefined) => {
    if (pick === sentence.part && sentence.part !== 'X') return null;

    return (
      <Typography sx={{ fontSize: 13, mt: 0.5 }}>
        <strong>{pick === sentence.part ? 'Correct, leave it out.' : `This belongs in: ${NAMES[sentence.part]}.`}</strong> {sentence.note && <RichLine>{sentence.note}</RichLine>}
      </Typography>
    );
  };

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography sx={{ fontSize: 12, fontWeight: 700 }}>QUESTION {position + 1} OF {CEO_QUESTIONS.length} · {question.title.toUpperCase()}</Typography>
        <Button size="small" variant="outlined" onClick={next}>Next question</Button>
      </Box>
      <Typography>
        <strong>Question:</strong> <RichLine>{question.question}</RichLine>
      </Typography>
      <Typography sx={{ fontSize: 13 }}>
        Sort each sentence: does it belong in <strong>C</strong>, <strong>E</strong> or <strong>O</strong>? Two sentences contain wrong physics. Mark those <strong>✕ Leave out</strong>.
      </Typography>
      {rows.map(({ sentence, index }) => (
        <Box key={`${position}-${index}`} sx={{ p: 1.25, border: 1, borderColor: isChecked && !missing ? (picks[index] === sentence.part ? 'success.main' : 'error.main') : 'divider', borderRadius: 2 }}>
          <Typography><RichLine>{sentence.text}</RichLine></Typography>
          <ToggleButtonGroup exclusive size="small" value={picks[index] ?? null} disabled={isChecked && !missing} aria-label="Where does this sentence belong?" onChange={(_, value: SentencePart | null) => value && setPicks((current) => ({ ...current, [index]: value }))}>
            {CHOICES.map((choice) => (
              <ToggleButton key={choice} value={choice} aria-label={NAMES[choice]} title={NAMES[choice]}>
                {choice === 'X' ? '✕' : choice}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          {isChecked && !missing && feedback(sentence, picks[index])}
        </Box>
      ))}
      <Button variant="contained" sx={{ justifySelf: 'start' }} onClick={check}>CHECK MY ANSWER</Button>
      {isChecked && (missing ? (
        <Alert severity="info"><strong>Sort every sentence first.</strong> {missing} still to do.</Alert>
      ) : (
        <Alert severity="success" icon={false}>
          <strong>{correct} of {rows.length} sorted correctly.</strong> The finished answer reads:
          <p><strong>C · Conceptualise:</strong> <RichLine>{part('C')}</RichLine></p>
          <p><strong>E · Execute:</strong> <RichLine>{part('E')}</RichLine></p>
          <p><strong>O · Outcomes:</strong> <RichLine>{part('O')}</RichLine></p>
        </Alert>
      ))}
    </Box>
  );
};
