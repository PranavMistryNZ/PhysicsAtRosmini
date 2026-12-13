import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { clear, line } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { SimLegend } from '../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import type { Verdict } from './decayEquations';
import { bracketOf, checkEstimate, estimateWorking, newEstimate, remainingActivity, type EstimateMode, type EstimateQuestion } from './halfLifeEstimate';
import { GRAPH_HALF_LIVES, amountLeft } from './physics';
import { VerdictAlert } from './VerdictAlert';

const PLOT = { left: 52, right: 16, top: 20, bottom: 40 };
const CURVE_STEPS = 120;
const MARKER_RADIUS = 5;
const MODES = [
  ['remaining', 'Find the activity left'],
  ['time', 'Find the time'],
] as const;
const LEGEND = [
  { color: palette.cyan, label: 'decay curve' },
  { color: palette.yellow, label: 'whole half-lives either side' },
  { color: palette.orange, label: 'the value you are given' },
  { color: palette.green, label: 'exact answer (after you reveal it)' },
];

const dot = (context: CanvasRenderingContext2D, x: number, y: number, color: string) => {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, MARKER_RADIUS, 0, Math.PI * 2);
  context.fill();
};

const drawEstimate = ({ context, width, height }: CanvasFrame, question: EstimateQuestion, isRevealed: boolean) => {
  clear(context, width, height);
  const { start, time, isotope, mode } = question;
  const { before, after } = bracketOf(question);
  const { left, top } = PLOT;
  const right = width - PLOT.right;
  const bottom = height - PLOT.bottom;
  const toX = (halfLives: number) => left + (halfLives / GRAPH_HALF_LIVES) * (right - left);
  const toY = (amount: number) => bottom - (amount / start) * (bottom - top);
  const givenHalfLives = time / isotope.halfLife;
  const remaining = remainingActivity(question);

  line(context, left, top, left, bottom, palette.axis, 1.5);
  line(context, left, bottom, right, bottom, palette.axis, 1.5);
  for (let step = 0; step <= GRAPH_HALF_LIVES; step++) {
    line(context, toX(step), top, toX(step), bottom, palette.grid);
    drawRichText(context, fmt(step * isotope.halfLife), toX(step), bottom + 14, palette.muted, 10, 'center', 'alphabetic');
  }
  drawRichText(context, `time (${isotope.unit})`, right, bottom + 30, palette.ink, 11, 'right', 'alphabetic');
  drawRichText(context, 'activity (Bq)', left + 6, top + 4, palette.ink, 11, 'left', 'alphabetic');
  drawRichText(context, String(start), left - 6, toY(start) + 4, palette.muted, 10, 'right', 'alphabetic');

  context.strokeStyle = palette.cyan;
  context.lineWidth = 2.4;
  context.beginPath();
  for (let step = 0; step <= CURVE_STEPS; step++) {
    const halfLives = (GRAPH_HALF_LIVES * step) / CURVE_STEPS;
    const y = toY(amountLeft(start, halfLives, 1));
    if (step) context.lineTo(toX(halfLives), y);
    else context.moveTo(toX(halfLives), y);
  }
  context.stroke();

  for (const point of [before, after]) {
    line(context, toX(point.halfLives), bottom, toX(point.halfLives), toY(point.amount), palette.yellow, 1.2, [3, 3]);
    line(context, left, toY(point.amount), toX(point.halfLives), toY(point.amount), palette.yellow, 1.2, [3, 3]);
    dot(context, toX(point.halfLives), toY(point.amount), palette.yellow);
    drawRichText(context, `${fmt(point.amount)} Bq`, left + 6, toY(point.amount) - 5, palette.yellow, 10, 'left', 'alphabetic');
  }

  if (mode === 'remaining') line(context, toX(givenHalfLives), bottom, toX(givenHalfLives), top, palette.orange, 1.6, [5, 5]);
  else line(context, left, toY(remaining), right, toY(remaining), palette.orange, 1.6, [5, 5]);

  if (isRevealed) dot(context, toX(givenHalfLives), toY(remaining), palette.green);
};

export const HalfLifeEstimator = () => {
  const [question, setQuestion] = useState(() => newEstimate('remaining'));
  const [answer, setAnswer] = useState('');
  const [verdict, setVerdict] = useState<Verdict>();
  const [isRevealed, setIsRevealed] = useState(false);
  const { isotope, start, time, mode } = question;

  const ask = (nextMode: EstimateMode) => {
    setQuestion(newEstimate(nextMode));
    setAnswer('');
    setVerdict(undefined);
    setIsRevealed(false);
  };

  const prompt =
    mode === 'remaining'
      ? `A sample of ${isotope.name} (half-life ${isotope.halfLife} ${isotope.unit}) has an activity of ${start} Bq. Estimate its activity after ${time} ${isotope.unit}.`
      : `A sample of ${isotope.name} (half-life ${isotope.halfLife} ${isotope.unit}) has an activity of ${start} Bq. Its activity falls to ${fmt(remainingActivity(question))} Bq. Estimate how long this takes.`;
  const unit = mode === 'remaining' ? 'Bq' : isotope.unit;

  return (
    <div>
      <SegmentedControl
        label="Estimator question type"
        value={mode}
        options={MODES}
        onChange={ask}
      />
      <Typography sx={{ mb: 1 }}>{prompt}</Typography>
      <SimulationCanvas label="A decay curve with the two whole half-life points either side of the question marked" height={{ wide: 340, narrow: 280 }} onDraw={(frame) => drawEstimate(frame, question, isRevealed)} />
      <SimLegend items={LEGEND} />
      <Box sx={{ display: 'grid', gap: 1.5, mt: 1.5 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
          <TextField
            size="small"
            label={`Your estimate (${unit})`}
            value={answer}
            sx={{ width: 200 }}
            slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            onChange={(event) => setAnswer(event.target.value)}
          />
          <Button variant="contained" onClick={() => setVerdict(checkEstimate(question, answer))}>
            CHECK
          </Button>
          <Button variant="outlined" onClick={() => setIsRevealed(true)}>
            Show working
          </Button>
          <Button variant="outlined" onClick={() => ask(mode)}>
            New question →
          </Button>
        </Box>
        {verdict && <VerdictAlert verdict={verdict} />}
        {isRevealed && (
          <Box aria-live="polite" sx={{ display: 'grid', gap: 0.75 }}>
            {estimateWorking(question).map((working) => (
              <MathText key={working}>{working}</MathText>
            ))}
          </Box>
        )}
      </Box>
    </div>
  );
};
