import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useState } from 'react';
import { Note } from '../../components/content/Note';
import { Readout } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { SHAPE_EXPLANATION, SHAPE_KINDS, SHAPE_X_RANGE, shapeValue, shapeYMax, type ShapeKind } from './shapes';

const PLAIN = '​';
const SAMPLE_XS = [1, 1.6, 2.3, 3, 4, 5, 6.2, 7.5, 8.6, 10];
const SCATTER_SEED = 3;
const SCATTER = 0.03;
const PROMPT = 'Choose the relationship that matches the shape.';

/** A repeatable "random" error between -1 and 1 for each seed. */
const rnd = (seed: number) => {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;

  return (value - Math.floor(value)) * 2 - 1;
};

const labelOf = (kind: ShapeKind) => SHAPE_KINDS.find((candidate) => candidate.kind === kind)!.label;

const drawShape = ({ context, width, height }: CanvasFrame, kind: ShapeKind, isAnswered: boolean) => {
  clear(context, width, height);
  const [xLow, xHigh] = SHAPE_X_RANGE;
  const x0 = 46;
  const x1 = width - 18;
  const y0 = 16;
  const y1 = height - 34;
  const yMax = shapeYMax(kind);
  const toX = (x: number) => x0 + ((x - xLow) / (xHigh - xLow)) * (x1 - x0);
  const toY = (value: number) => y1 - (Math.min(value, yMax) / yMax) * (y1 - y0);

  context.strokeStyle = palette.axis;
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(x0, y0);
  context.lineTo(x0, y1);
  context.lineTo(x1, y1);
  context.stroke();
  drawRichText(context, `${PLAIN}x (independent variable)`, x1, y1 + 26, palette.muted, 10, 'right');
  drawRichText(context, `${PLAIN}y (dependent variable)`, x0 + 6, y0 + 12, palette.muted, 10);

  context.strokeStyle = palette.cyan;
  context.lineWidth = 2.4;
  context.beginPath();
  for (let step = 0; step <= 160; step++) {
    const x = xLow + ((xHigh - xLow) * step) / 160;
    if (step) context.lineTo(toX(x), toY(shapeValue(kind, x)));
    else context.moveTo(toX(x), toY(shapeValue(kind, x)));
  }
  context.stroke();

  context.fillStyle = palette.cyan;
  SAMPLE_XS.forEach((x) => {
    context.beginPath();
    context.arc(toX(x), toY(shapeValue(kind, x) * (1 + SCATTER * rnd(SCATTER_SEED + x * 7))), 4.5, 0, Math.PI * 2);
    context.fill();
  });

  const caption = isAnswered ? `shape: ${labelOf(kind)}` : 'which relationship matches this graph?';
  drawRichText(context, `${PLAIN}${caption}`, x0 + 10, y0 + 30, isAnswered ? palette.orange : palette.muted, 11);
};

export const ShapeMatcher = () => {
  const [kind, setKind] = useState<ShapeKind>('x2');
  const [feedback, setFeedback] = useState<string>();
  const [score, setScore] = useState({ right: 0, rounds: 0 });
  const isAnswered = feedback !== undefined;

  const answer = (choice: ShapeKind) => {
    if (isAnswered) return;

    const isRight = choice === kind;
    setScore({ right: score.right + (isRight ? 1 : 0), rounds: score.rounds + 1 });
    setFeedback(isRight ? `Correct. ${SHAPE_EXPLANATION[kind]}` : `Not quite. The graph is ${labelOf(kind)}. ${SHAPE_EXPLANATION[kind]}`);
  };

  const next = () => {
    setKind(SHAPE_KINDS[Math.floor(Math.random() * SHAPE_KINDS.length)]!.kind);
    setFeedback(undefined);
  };

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <SimulationCanvas label="A curve of y against x with data points, to be matched to one of five relationships" height={{ wide: 420, narrow: 360 }} onDraw={(frame) => drawShape(frame, kind, isAnswered)} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignContent: 'start' }}>
          {SHAPE_KINDS.map((option) => (
            <Button key={option.kind} variant="outlined" size="small" disabled={isAnswered} onClick={() => answer(option.kind)}>
              {option.label}
            </Button>
          ))}
          <Button variant="contained" size="small" onClick={next}>
            New graph
          </Button>
        </Box>
        <Box sx={{ display: 'grid', gap: 1 }}>
          <Readout>
            Score: <strong>{score.rounds ? `${score.right} of ${score.rounds} correct` : '–'}</strong>
          </Readout>
          <Note role="status">{feedback ?? PROMPT}</Note>
        </Box>
      </Box>
    </Box>
  );
};
