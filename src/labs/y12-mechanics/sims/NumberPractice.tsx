import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { markAnswer, PRACTICE_TYPES, practiceQuestion, questionPrompt, type PracticeType, type Verdict } from './numbersMaths';
import { SegmentedControl } from '../../../simulation/SegmentedControl';

export const NumberPractice = () => {
  const [type, setType] = useState<PracticeType>('mix');
  const [question, setQuestion] = useState(() => practiceQuestion('mix'));
  const [mantissa, setMantissa] = useState('');
  const [power, setPower] = useState('');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [isShowingWorking, setIsShowingWorking] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [asked, setAsked] = useState(0);
  const [right, setRight] = useState(0);

  const next = (nextType: PracticeType) => {
    setQuestion(practiceQuestion(nextType));
    setMantissa('');
    setPower('');
    setVerdict(null);
    setIsShowingWorking(false);
    setIsAnswered(false);
  };
  const check = () => {
    const result = markAnswer(question, parseFloat(mantissa), parseInt(power, 10));
    setVerdict(result);
    if (result.tone === 'info' || isAnswered) return;
    setIsAnswered(true);
    setAsked((count) => count + 1);
    if (result.isRight) setRight((count) => count + 1);
  };
  const onEnter = (event: { key: string }) => {
    if (event.key === 'Enter') check();
  };

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <SegmentedControl label="Question type" value={type} options={PRACTICE_TYPES.map(([id, name]) => [id, name])} onChange={(nextType) => { setType(nextType); next(nextType); }} />
      <Typography aria-live="polite" sx={{ fontSize: 18, fontWeight: 700 }}>{questionPrompt(question)}</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <TextField size="small" type="number" value={mantissa} slotProps={{ htmlInput: { step: 'any', inputMode: 'decimal', 'aria-label': 'Number part' } }} onChange={(event) => setMantissa(event.target.value)} onKeyDown={onEnter} />
        <span>× 10</span>
        <TextField size="small" type="number" value={power} sx={{ width: 90 }} slotProps={{ htmlInput: { step: 1, inputMode: 'numeric', 'aria-label': 'Power of ten' } }} onChange={(event) => setPower(event.target.value)} onKeyDown={onEnter} />
        <span>{question.unit}</span>
      </Box>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button variant="contained" onClick={check}>CHECK</Button>
        <Button variant="outlined" onClick={() => setIsShowingWorking(true)}>Show working</Button>
        <Button variant="outlined" onClick={() => next(type)}>New question</Button>
      </Box>
      {verdict && <Alert severity={verdict.tone === 'ok' ? 'success' : verdict.tone === 'bad' ? 'error' : 'info'}>{verdict.text}</Alert>}
      {isShowingWorking && (
        <Box>
          {question.working.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </Box>
      )}
      <Typography sx={{ fontSize: 13 }}>Score {right} / {asked}</Typography>
    </Box>
  );
};
