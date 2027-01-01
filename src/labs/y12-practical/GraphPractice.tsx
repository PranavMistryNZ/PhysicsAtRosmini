import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { Note } from '../../components/content/Note';
import { Readout } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { expectedGradient, fitCase, GRAPH_CASES, graphCaseById, isAnswerAccepted, isGradientAccepted, type GraphCase, type GraphCaseId } from './graphCases';
import { drawDot, drawPanelAxes, panelX, panelY, PLAIN, splitPanels } from './panelDrawing';
import { NONLINEAR_TRANSFORMS, transformById, transformedLabel, type TransformId } from './plotter';

const STRAIGHT_ENOUGH = 0.995;
const Y_HEADROOM = 1.12;
const X_HEADROOM = 1.1;
const LEFT_MARGIN = 50;
const POINT_RADIUS = 6;
const TRANSFORM_OPTIONS = NONLINEAR_TRANSFORMS.map((transform) => [transform.id, transform.label] as const);
const CASE_OPTIONS = GRAPH_CASES.map((graphCase) => [graphCase.id, graphCase.buttonLabel] as const);

const typedNumber = (text: string) => {
  const value = parseFloat(text);

  return Number.isFinite(value) ? value : undefined;
};

const drawGraphs = ({ context, width, height }: CanvasFrame, graphCase: GraphCase, transformId: TransformId) => {
  clear(context, width, height);
  const { apply } = transformById(transformId);
  const fit = fitCase(graphCase, transformId);
  const yMax = Math.max(...graphCase.ys) * Y_HEADROOM;
  const rawXMax = Math.max(...graphCase.xs) * X_HEADROOM;
  const straightXMax = Math.max(...graphCase.xs.map(apply)) * X_HEADROOM;
  const { raw, straight } = splitPanels(width, height, LEFT_MARGIN, { xMax: rawXMax, yMax }, { xMax: straightXMax, yMax });
  const { xName, xUnit, yName, yUnit } = graphCase;
  const straightLabel = transformedLabel(transformId, xName);

  drawPanelAxes(context, raw, `1 · RAW: ${yName} (${yUnit}) against ${xName} (${xUnit})`, `${PLAIN}${xName} (${xUnit})`);
  drawPanelAxes(context, straight, `2 · TRANSFORMED: ${yName} against ${straightLabel}`, `${PLAIN}${straightLabel}`);

  context.save();
  context.beginPath();
  context.rect(straight.x0, straight.y0, straight.x1 - straight.x0, straight.y1 - straight.y0);
  context.clip();
  context.strokeStyle = palette.orange;
  context.lineWidth = 2.2;
  context.beginPath();
  context.moveTo(panelX(straight, 0), panelY(straight, fit.c));
  context.lineTo(panelX(straight, straightXMax), panelY(straight, fit.m * straightXMax + fit.c));
  context.stroke();
  context.restore();

  graphCase.xs.forEach((x, index) => {
    const y = graphCase.ys[index]!;
    drawDot(context, panelX(raw, x), panelY(raw, y), POINT_RADIUS, true);
    drawDot(context, panelX(straight, apply(x)), panelY(straight, y), POINT_RADIUS, true);
  });
};

const noteFor = (graphCase: GraphCase, transformId: TransformId, r2: number) => {
  if (r2 < STRAIGHT_ENOUGH) return 'Still curved: try another transform. A transform that linearises the data gives r² close to 1.';
  if (transformId !== graphCase.good) return 'Straight enough, but this transform does not match the equation. Try another.';

  return 'Straight line: this transform linearises the data, so the gradient of this line is the quantity you need. Read it from graph 2.';
};

export const GraphPractice = () => {
  const [caseId, setCaseId] = useState<GraphCaseId>('fall');
  const [transformId, setTransformId] = useState<TransformId>('x');
  const [gradientText, setGradientText] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [message, setMessage] = useState('');
  const [work, setWork] = useState('');
  const graphCase = graphCaseById(caseId);
  const fit = fitCase(graphCase, transformId);
  const straightLabel = transformedLabel(transformId, graphCase.xName);
  const intercept = `${fit.c < 0 ? '−' : '+'} ${Math.abs(fit.c).toPrecision(2)}`;

  const chooseCase = (next: GraphCaseId) => {
    setCaseId(next);
    setTransformId('x');
    setGradientText('');
    setAnswerText('');
    setMessage('');
    setWork('');
  };

  const chooseTransform = (next: TransformId) => {
    setTransformId(next);
    setMessage('');
  };

  const checkGradient = () => {
    const typed = typedNumber(gradientText);

    if (typed === undefined) return setMessage('Type the gradient from your straight line first.');
    if (transformId !== graphCase.good) return setMessage('That gradient comes from a curve. Choose the transform that makes graph 2 straight, then read the gradient.');

    setMessage(
      isGradientAccepted(graphCase, typed)
        ? 'Gradient accepted (within 5% of the line of best fit). Now use it to find the unknown.'
        : 'Not within 5% of the line of best fit. The gradient is the change in y ÷ the change in the transformed x, read from the straight line on graph 2 (with units).',
    );
  };

  const checkAnswer = () => {
    const typedGradient = typedNumber(gradientText);
    const answer = typedNumber(answerText);

    if (answer === undefined) return setMessage('Type your answer first.');

    const gradientAdvice = typedGradient === undefined ? ' Type your gradient first to use it here.' : ' Use the gradient you typed.';

    setMessage(isAnswerAccepted(graphCase, answer, typedGradient) ? 'Correct (within 2%). Check the unit on your answer.' : `Not quite. ${graphCase.answerHint}${gradientAdvice}`);
  };

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <SimulationCanvas label="Raw data on graph 1 and transformed data with a line of best fit on graph 2" height={{ wide: 420, narrow: 560 }} onDraw={(frame) => drawGraphs(frame, graphCase, transformId)} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <Box sx={{ display: 'grid', gap: 1.5, alignContent: 'start' }}>
          <SegmentedControl label="Case" value={caseId} options={CASE_OPTIONS} onChange={chooseCase} />
          <SegmentedControl label="Transform the x-values" value={transformId} options={TRANSFORM_OPTIONS} onChange={chooseTransform} />
          <TextField size="small" type="number" label="Gradient of your straight line (units left off)" placeholder="e.g. 0.00177" value={gradientText} slotProps={{ htmlInput: { step: 'any' } }} onChange={(event) => setGradientText(event.target.value)} />
          <Box>
            <Button variant="contained" size="small" onClick={checkGradient}>
              Check gradient
            </Button>
          </Box>
          <TextField size="small" type="number" label={graphCase.answerLabel} value={answerText} slotProps={{ htmlInput: { step: 'any' } }} onChange={(event) => setAnswerText(event.target.value)} />
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button variant="contained" size="small" onClick={checkAnswer}>
              Check answer
            </Button>
            <Button variant="outlined" size="small" onClick={() => setWork(graphCase.work(expectedGradient(graphCase)))}>
              Show worked steps
            </Button>
          </Box>
          <Note role="status">{message}</Note>
          {work && (
            <Note>
              <MathText>{work}</MathText>
            </Note>
          )}
        </Box>
        <Box sx={{ display: 'grid', gap: 1, alignContent: 'start' }}>
          <Readout>
            r² of the line: <strong>{fit.r2.toFixed(4)}</strong>
            <br />
            Line of best fit:{' '}
            <strong>
              {graphCase.yName} = {fit.m.toPrecision(3)} × {straightLabel} {intercept}
            </strong>
            <br />
            Transform in use: <strong>{straightLabel}</strong>
          </Readout>
          <Note>
            {graphCase.name}. {noteFor(graphCase, transformId, fit.r2)}
          </Note>
        </Box>
      </Box>
    </Box>
  );
};
