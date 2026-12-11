import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useState, type PointerEvent } from 'react';
import { MathText } from '../../components/content/MathText';
import { Note } from '../../components/content/Note';
import { Readout } from '../../simulation/controls';
import { clear, line } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { EXPERIMENTS, rawXMax, rawYMax, reading, type Experiment } from './experiments';
import { NONLINEAR_TRANSFORMS, fitLine, transformById, transformedLabel, type TransformId } from './plotter';

type Reading = { readonly x: number; readonly y: number; readonly included: boolean };
type Panel = { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number; readonly xMax: number; readonly yMax: number };

const NARROW_PX = 640;
const READINGS_PER_TAKE = 6;
const HIT_RADIUS = 12;
const GOOD_FIT = 0.995;
const MIN_READINGS_FOR_VERDICT = 4;
const PLAIN = '​';

/** The raw graph on the left (on top when narrow) and the transformed graph beside it. */
const panelsFor = (width: number, height: number, experiment: Experiment, transformId: TransformId): { readonly raw: Panel; readonly straight: Panel } => {
  const transform = transformById(transformId);
  const yMax = rawYMax(experiment);
  const xMaxStraight = Math.max(...experiment.domain.map(transform.apply)) * 1.08;
  const rawMax = { xMax: rawXMax(experiment), yMax };
  const straightMax = { xMax: xMaxStraight, yMax };

  if (width < NARROW_PX) {
    const split = Math.round(height / 2) + 4;

    return {
      raw: { x0: 46, x1: width - 14, y0: 26, y1: split - 34, ...rawMax },
      straight: { x0: 46, x1: width - 14, y0: split + 26, y1: height - 34, ...straightMax },
    };
  }

  const mid = width / 2;

  return {
    raw: { x0: 46, x1: mid - 18, y0: 26, y1: height - 36, ...rawMax },
    straight: { x0: mid + 40, x1: width - 14, y0: 26, y1: height - 36, ...straightMax },
  };
};

const toX = (panel: Panel, value: number) => panel.x0 + (value / panel.xMax) * (panel.x1 - panel.x0);
const toY = (panel: Panel, value: number) => panel.y1 - (value / panel.yMax) * (panel.y1 - panel.y0);
const isInside = (panel: Panel, x: number, y: number) => x >= panel.x0 && x <= panel.x1 && y >= panel.y0 && y <= panel.y1;

const drawPanelAxes = (context: CanvasRenderingContext2D, panel: Panel, title: string, xLabel: string) => {
  context.strokeStyle = palette.axis;
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(panel.x0, panel.y0);
  context.lineTo(panel.x0, panel.y1);
  context.lineTo(panel.x1, panel.y1);
  context.stroke();
  drawRichText(context, `${PLAIN}${title}`, panel.x0, panel.y0 - 10, palette.ink, 11);
  drawRichText(context, xLabel, panel.x1, panel.y1 + 24, palette.muted, 10, 'right');
};

const dot = (context: CanvasRenderingContext2D, x: number, y: number, radius: number, filled: boolean) => {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = filled ? palette.cyan : palette.background;
  context.fill();
  context.strokeStyle = palette.cyan;
  context.lineWidth = 2;
  context.stroke();
};

export const ExperimentLab = () => {
  const [experimentId, setExperimentId] = useState(EXPERIMENTS[0]!.id);
  const [transformId, setTransformId] = useState<TransformId>('x');
  const [readings, setReadings] = useState<readonly Reading[]>([]);
  const [seed, setSeed] = useState(1);

  const experiment = EXPERIMENTS.find((candidate) => candidate.id === experimentId)!;
  const transform = transformById(transformId);
  const included = readings.filter((point) => point.included);
  const fit = fitLine(included.map((point) => ({ X: transform.apply(point.x), y: point.y })), false);
  const isGood = fit !== undefined && fit.r2 >= GOOD_FIT && readings.length >= MIN_READINGS_FOR_VERDICT;
  const isRightTransform = isGood && transformId === experiment.good;

  const chooseExperiment = (id: string) => {
    setExperimentId(id);
    setReadings([]);
    setSeed(1);
    setTransformId('x');
  };

  const readingAt = (x: number, withSeed: number): Reading => ({ x: +x.toFixed(2), y: reading(experiment, x, withSeed), included: true });
  const snap = (x: number) => Math.round(x / experiment.step) * experiment.step;

  const takeSix = () => {
    const [low, high] = experiment.domain;
    const added = Array.from({ length: READINGS_PER_TAKE }, (_, index) => readingAt(snap(+(low + ((high - low) * index) / (READINGS_PER_TAKE - 1)).toFixed(2)), seed + index));

    setReadings([...readings, ...added]);
    setSeed(seed + READINGS_PER_TAKE);
  };

  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const { raw } = panelsFor(bounds.width, bounds.height, experiment, transformId);

    const hit = readings.findLastIndex((point) => Math.hypot(x - toX(raw, point.x), y - toY(raw, point.y)) < HIT_RADIUS);
    if (hit >= 0) return setReadings(readings.map((point, index) => (index === hit ? { ...point, included: !point.included } : point)));
    if (!isInside(raw, x, y)) return;

    const [low, high] = experiment.domain;
    const value = ((x - raw.x0) / (raw.x1 - raw.x0)) * raw.xMax;
    setReadings([...readings, readingAt(Math.min(high, Math.max(low, snap(value))), seed)]);
    setSeed(seed + 1);
  };

  const onDraw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const { raw, straight } = panelsFor(width, height, experiment, transformId);
    const xName = experiment.xName;

    drawPanelAxes(context, raw, `1 · RAW: ${experiment.yName} (${experiment.yUnit}) against ${xName} (${experiment.xUnit})`, `${xName} (${experiment.xUnit})`);
    drawPanelAxes(context, straight, `2 · TRANSFORMED: ${experiment.yName} against ${transformedLabel(transformId, xName)}`, transformedLabel(transformId, xName));

    // The true curve as a faint guide on the raw graph.
    const [low, high] = experiment.domain;
    context.strokeStyle = palette.grid;
    context.lineWidth = 1.5;
    context.setLineDash([5, 5]);
    context.beginPath();
    for (let step = 0; step <= 120; step++) {
      const x = low + ((high - low) * step) / 120;
      if (step) context.lineTo(toX(raw, x), toY(raw, experiment.law(x)));
      else context.moveTo(toX(raw, x), toY(raw, experiment.law(x)));
    }
    context.stroke();
    context.setLineDash([]);

    if (fit) {
      context.save();
      context.beginPath();
      context.rect(straight.x0, straight.y0, straight.x1 - straight.x0, straight.y1 - straight.y0);
      context.clip();
      line(context, toX(straight, 0), toY(straight, fit.c), toX(straight, straight.xMax), toY(straight, fit.m * straight.xMax + fit.c), palette.orange, 2.2);
      context.restore();
    }

    readings.forEach((point) => {
      dot(context, toX(raw, point.x), toY(raw, point.y), 6, point.included);
      if (!point.included) drawRichText(context, `${PLAIN}✕`, toX(raw, point.x) + 9, toY(raw, point.y) + 4, palette.red, 11);
      if (fit && point.included) dot(context, toX(straight, transform.apply(point.x)), toY(straight, point.y), 5, true);
    });
    if (!readings.length) drawRichText(context, `${PLAIN}click the left graph to take a reading`, raw.x0 + 8, raw.y0 + 30, palette.muted, 11);
  };

  let verdict = 'Still curved: try a different transform.';
  if (!fit) verdict = 'Take at least two readings.';
  else if (isRightTransform) verdict = 'Straight line: this transform works. The gradient now means something.';
  else if (isGood) verdict = 'Straight enough, but the theory and the transform do not match: check the shape again.';

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <SegmentedControl label="Experiment" value={experimentId} options={EXPERIMENTS.map((candidate) => [candidate.id, shortName(candidate)] as const)} onChange={chooseExperiment} />
      <SimulationCanvas
        label="Two graphs: raw data on the left, the transformed data with a line of best fit on the right"
        height={{ wide: 420, narrow: 600 }}
        onDraw={onDraw}
        onPointerUp={onPointerUp}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <Box sx={{ display: 'grid', gap: 1, alignContent: 'start' }}>
          <SegmentedControl label="Transform the x-values" value={transformId} options={NONLINEAR_TRANSFORMS.map((option) => [option.id, option.label] as const)} onChange={setTransformId} />
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button variant="contained" size="small" onClick={takeSix}>
              Take 6 readings
            </Button>
            <Button variant="outlined" size="small" onClick={() => setReadings(readings.slice(0, -1))}>
              Undo last
            </Button>
            <Button variant="outlined" size="small" onClick={() => setReadings(readings.map((point) => ({ ...point, included: true })))}>
              Include all
            </Button>
            <Button variant="outlined" size="small" onClick={() => chooseExperiment(experimentId)}>
              Clear
            </Button>
          </Box>
          <Note role="status">{verdict}</Note>
          {isRightTransform && fit && <Note><MathText>{experiment.meaning(fit.m)}</MathText></Note>}
        </Box>
        <Box sx={{ display: 'grid', gap: 1, alignContent: 'start' }}>
          <Readout>
            Readings used: <strong>{included.length} of {readings.length} included</strong>
            <br />
            Transform chosen: <strong>{transform.label}{transformId === experiment.good ? ' (choice)' : ''}</strong>
            <br />
            r² (straightness): <strong>{fit ? fmt(fit.r2, 4) : '–'}</strong>
            <br />
            Gradient of the line: <strong>{fit ? `${fmt(fit.m, 3)} ${experiment.yUnit} per ${transformedLabel(transformId, experiment.xUnit)}` : '–'}</strong>
          </Readout>
          <Note>
            {experiment.name}: the true law is shown as a dashed curve on the raw graph. Choose the transform you think linearises the data, then check the straight line. Exclude a point that is clearly an outlier, and watch how the gradient changes.
          </Note>
        </Box>
      </Box>
    </Box>
  );
};

const shortName = (experiment: Experiment) => ({ light: 'Light and distance', pend: 'Pendulum length', brake: 'Braking distance', current: 'Current and resistance' })[experiment.id] ?? experiment.name;
