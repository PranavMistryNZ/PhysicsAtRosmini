import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useRef, useState } from 'react';
import { ControlBar } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { usePersistentState } from '../../../progress/usePersistentState';
import { STREAK_KEY, parseStreak } from '../storage';
import { polyline } from './canvasKit';
import { PUZZLE_DESCRIPTION, envelopeAt, isFrequencyRight, newPuzzle, wavelengthOf, type Puzzle } from './harmonicsMaths';

const WALL = '#8a96b4';
const ENVELOPE = 'rgba(243,164,108,.35)';
const SAMPLES = 300;

const drawPuzzle = ({ context, width, height }: CanvasFrame, puzzle: Puzzle, seconds: number) => {
  clear(context, width, height);
  const x0 = 40;
  const x1 = width - 40;
  const mid = height / 2;
  const amplitude = height * 0.3;
  const xAt = (i: number) => x0 + (i / SAMPLES) * (x1 - x0);
  const shape = Array.from({ length: SAMPLES + 1 }, (_, i) => envelopeAt(puzzle.kind, puzzle.harmonic, i / SAMPLES));

  if (puzzle.kind === 'string') {
    context.fillStyle = WALL;
    context.fillRect(x0 - 8, mid - 30, 8, 60);
    context.fillRect(x1, mid - 30, 8, 60);
  } else {
    line(context, x0, mid - amplitude - 10, x1, mid - amplitude - 10, WALL, 3);
    line(context, x0, mid + amplitude + 10, x1, mid + amplitude + 10, WALL, 3);
    if (puzzle.kind === 'closed') line(context, x0, mid - amplitude - 13, x0, mid + amplitude + 13, WALL, 7);
  }

  for (const sign of [1, -1]) {
    context.setLineDash([4, 4]);
    polyline(context, shape.map((value, i) => [xAt(i), mid - sign * amplitude * value] as const), ENVELOPE, 1.4);
    context.setLineDash([]);
  }

  const swing = Math.cos(seconds * 3.2);
  let start = 0;
  for (let i = 1; i <= SAMPLES + 1; i++) {
    const isUp = (index: number) => (shape[index] ?? 0) >= 0;
    if (i !== SAMPLES + 1 && isUp(i) === isUp(start)) continue;
    const points = Array.from({ length: Math.min(SAMPLES, i) - start + 1 }, (_, k) => [xAt(start + k), mid - amplitude * (shape[start + k] ?? 0) * swing] as const);
    polyline(context, points, isUp(start) ? palette.orange : palette.blue, 2.8);
    start = i;
  }

  line(context, x0, mid, x1, mid, palette.grid, 1, [3, 4]);
  drawRichText(context, `L = ${puzzle.length.toFixed(1)} m`, width / 2, height - 6, palette.ink, 12, 'center');
  drawRichText(context, puzzle.kind === 'string' ? 'transverse displacement envelope' : 'air displacement envelope', 8, 14, palette.ink, 12, 'left');
};

type Feedback = { readonly isCorrect: boolean; readonly text: string };

const checkAnswer = (puzzle: Puzzle, harmonicText: string, frequencyText: string): Feedback & { readonly isMissing?: boolean } => {
  if (!harmonicText || !frequencyText) return { isCorrect: false, text: 'Enter both n and f first.', isMissing: true };

  const isHarmonicRight = Number(harmonicText) === puzzle.harmonic;
  const isFrequencyOk = isFrequencyRight(puzzle, Number(frequencyText));
  const isClosed = puzzle.kind === 'closed';
  const wavelength = fmt(wavelengthOf(puzzle.kind, puzzle.length, puzzle.harmonic));
  const how = isClosed ? `${puzzle.harmonic} quarter-wavelengths fit: λ = 4L/${puzzle.harmonic} = ${wavelength} m` : `${puzzle.harmonic} half-wavelengths fit: λ = 2L/${puzzle.harmonic} = ${wavelength} m`;

  if (isHarmonicRight && isFrequencyOk) return { isCorrect: true, text: `Correct! ${how}, so f = ${fmt(puzzle.frequency)} Hz.` };

  return {
    isCorrect: false,
    text: `${isHarmonicRight ? 'n is right' : 'Check n'}${isFrequencyOk ? ', f is right.' : ', check f.'} Here n = ${puzzle.harmonic}. ${how}, so f = v/λ = ${fmt(puzzle.frequency)} Hz.${isClosed ? ' (Closed pipe: n counts quarter-wavelengths and is always odd.)' : ''}`,
  };
};

export const HarmonicsTrainer = () => {
  const [puzzle, setPuzzle] = useState(() => newPuzzle(Math.random));
  const [harmonicText, setHarmonicText] = useState('');
  const [frequencyText, setFrequencyText] = useState('');
  const [feedback, setFeedback] = useState<Feedback>();
  const [streak, setStreak] = useState(0);
  const [best, setBest] = usePersistentState(STREAK_KEY, parseStreak, 0);
  const seconds = useRef(0);

  const nextPuzzle = () => {
    setPuzzle(newPuzzle(Math.random));
    setHarmonicText('');
    setFrequencyText('');
    setFeedback(undefined);
  };

  const check = () => {
    const result = checkAnswer(puzzle, harmonicText, frequencyText);
    setFeedback(result);
    if (result.isMissing) return;

    const nextStreak = result.isCorrect ? streak + 1 : 0;
    setStreak(nextStreak);
    if (nextStreak > best) setBest(nextStreak);
  };

  return (
    <div>
      <SimulationCanvas
        label="Random standing wave pattern to identify"
        height={{ wide: 190, narrow: 190 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawPuzzle(frame, puzzle, seconds.current)}
      />
      <p aria-live="polite">
        A <b>{PUZZLE_DESCRIPTION[puzzle.kind]}</b>, length <b>L = {puzzle.length.toFixed(1)} m</b>, {puzzle.kind === 'string' ? 'wave speed on the string' : 'speed of sound'} <b>v = {puzzle.speed} m s⁻¹</b>. Identify the harmonic number n and calculate the frequency.
      </p>
      <ControlBar>
        <h3>Your answer</h3>
        <TextField size="small" type="number" label="Harmonic number n" value={harmonicText} slotProps={{ htmlInput: { min: 1, max: 15, step: 1, inputMode: 'numeric' } }} onChange={(event) => setHarmonicText(event.target.value)} />
        <TextField size="small" type="number" label="Frequency (Hz)" value={frequencyText} slotProps={{ htmlInput: { step: 'any', inputMode: 'decimal' } }} onChange={(event) => setFrequencyText(event.target.value)} />
        <Button variant="contained" onClick={check}>
          Check
        </Button>
        <Button variant="outlined" onClick={nextPuzzle}>
          New pattern
        </Button>
        <p aria-live="polite" role={feedback?.isCorrect ? 'status' : undefined}>
          {feedback?.text}
        </p>
        <small>
          Streak: <b>{streak}</b> · Best: <b>{best}</b>
        </small>
      </ControlBar>
    </div>
  );
};
