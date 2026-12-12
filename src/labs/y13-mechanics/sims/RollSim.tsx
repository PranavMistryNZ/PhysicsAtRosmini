import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { pointerPoint } from './canvasPointer';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { isNarrow, plain, TAU } from './mechCommon';
import { advance, bottomSpeed, finishTime, MAX_HEIGHT, MIN_HEIGHT, newRun, progressAt, RAMP_ANGLE, rollWorking, SHAPES, winnerOf, type Racer, type RollRun, type Shape, type Winner } from './roll';

const LEGEND = [
  { color: palette.yellow, label: 'Linear $E_k$' },
  { color: palette.cyan, label: 'Rotational $E_k$' },
  { color: palette.grey, label: '$E_p$ still to lose' },
];
type ShapeId = (typeof SHAPES)[number]['id'];

const SHAPE_OPTIONS = SHAPES.map((shape): [ShapeId, string] => [shape.id, shape.name]);
const PREDICTION_OPTIONS: [Winner, string][] = [
  ['a', 'Racer A wins'],
  ['b', 'Racer B wins'],
  ['tie', 'Tie'],
];
const REFERENCE = { mass: 1, radius: 0.1 };
const MIN_RADIUS = 0.05;
const MAX_RADIUS = 0.2;
const GRAB_PX = 18;
const ROTATION_PER_METRE = 10;
const BAR_BACK = '#141c30';
const MARGIN = 20;
const BAR_WIDTH = 46;

type Layout = { readonly narrow: boolean; readonly lane: number; readonly pixelsPerMetre: number; readonly floors: readonly number[]; readonly left: number; readonly right: number };

const shapeOf = (id: ShapeId): Shape => SHAPES.find((shape) => shape.id === id) ?? SHAPES[0];

const layoutOf = (width: number, height: number): Layout => {
  const narrow = isNarrow(width);
  const lane = (height - MARGIN) / 2;
  const panel = narrow ? width : width * 0.66;
  const pixelsPerMetre = Math.min((panel - 2 * MARGIN) / (MAX_HEIGHT / Math.tan(RAMP_ANGLE)), (lane - 45) / MAX_HEIGHT);

  return { narrow, lane, pixelsPerMetre, floors: [MARGIN / 2 + lane - 12, MARGIN / 2 + 2 * lane - 12], left: MARGIN, right: panel - MARGIN };
};

const racerPixels = (radius: number) => 6 + ((radius - MIN_RADIUS) / (MAX_RADIUS - MIN_RADIUS)) * 8;

const drawRacer = (context: CanvasRenderingContext2D, x: number, y: number, shape: Shape, pixels: number, turn: number) => {
  context.save();
  context.translate(x, y);
  if (shape.k === 0) {
    context.rotate(-RAMP_ANGLE);
    context.fillStyle = shape.color;
    context.fillRect(-pixels, -pixels, 2 * pixels, 2 * pixels);
  } else {
    const isHollow = shape.id === 'ring' || shape.id === 'hollow-sphere';
    context.rotate(turn);
    context.fillStyle = shape.color;
    context.strokeStyle = shape.color;
    context.lineWidth = shape.id === 'ring' ? 4 : 2;
    context.beginPath();
    context.arc(0, 0, pixels, 0, TAU);
    if (!isHollow) context.fill();
    context.stroke();
    if (shape.id === 'hollow-sphere') {
      context.fillStyle = BAR_BACK;
      context.beginPath();
      context.arc(0, 0, pixels - 4, 0, TAU);
      context.fill();
    }
    line(context, 0, 0, pixels, 0, '#0b1020', 2);
  }
  context.restore();
};

const drawLane = (context: CanvasRenderingContext2D, layout: Layout, index: number, racer: Racer, height: number, seconds: number, label: string, place: string) => {
  const { pixelsPerMetre: s, left, right } = layout;
  const floor = layout.floors[index] ?? 0;
  const rise = height * s;
  const run = rise / Math.tan(RAMP_ANGLE);
  const x1 = right;
  const x0 = x1 - run;
  const top = floor - rise;
  context.fillStyle = '#1e2840';
  context.beginPath();
  context.moveTo(x0, top);
  context.lineTo(x1, floor);
  context.lineTo(x0, floor);
  context.closePath();
  context.fill();
  line(context, x0, top, x1, floor, '#5a6886', 2);
  line(context, left, floor, x1, floor, '#4a5878', 1.5);

  const fraction = progressAt(racer.shape, height, seconds);
  const pixels = racerPixels(racer.radius);
  const travelled = fraction * (height / Math.sin(RAMP_ANGLE));
  const px = x0 + (x1 - x0) * fraction + Math.sin(RAMP_ANGLE) * pixels;
  const py = top + (floor - top) * fraction - Math.cos(RAMP_ANGLE) * pixels;
  drawRacer(context, px, py, racer.shape, pixels, (travelled * ROTATION_PER_METRE) / (pixels / 10));
  plain(context, `${label}: ${racer.shape.name}${place}`, left, floor - layout.lane + 28, racer.shape.color, 12);

  return { x: x0, y: top };
};

const drawBars = (context: CanvasRenderingContext2D, layout: Layout, racers: readonly Racer[], height: number, seconds: number) => {
  if (layout.narrow) return;

  const bx = layout.right + 40;
  const top = MARGIN + 10;
  const bh = layout.lane * 2 - 80;
  racers.forEach(({ shape }, i) => {
    const x = bx + i * (BAR_WIDTH + 30);
    const f = progressAt(shape, height, seconds);
    const linear = f / (1 + shape.k);
    const rotational = (f * shape.k) / (1 + shape.k);
    context.fillStyle = BAR_BACK;
    context.fillRect(x, top, BAR_WIDTH, bh);
    context.fillStyle = palette.yellow;
    context.fillRect(x, top + bh * (1 - linear), BAR_WIDTH, bh * linear);
    context.fillStyle = palette.cyan;
    context.fillRect(x, top + bh * (1 - linear - rotational), BAR_WIDTH, bh * rotational);
    context.fillStyle = '#3a4560';
    context.fillRect(x, top, BAR_WIDTH, bh * (1 - f));
    plain(context, i === 0 ? 'A' : 'B', x + BAR_WIDTH / 2, top + bh + 14, palette.ink, 12, 'center');
    plain(context, `${Math.round((100 * shape.k) / (1 + shape.k))}% rotational`, x + BAR_WIDTH / 2, top - 6, palette.muted, 9, 'center');
  });
};

const draw = ({ context, width, height }: CanvasFrame, run: RollRun, racers: readonly [Racer, Racer], rampHeight: number, result: string): Layout => {
  clear(context, width, height);
  const layout = layoutOf(width, height);
  const tops = racers.map((racer, i) => {
    const finish = finishTime(racer.shape, rampHeight);

    return drawLane(context, layout, i, racer, rampHeight, run.t, i === 0 ? 'A' : 'B', run.t >= finish ? ` (${fixed(finish, 2)} s)` : '');
  });
  const [first] = tops;
  if (first) {
    drawGrip(context, first.x, first.y);
    plain(context, `h = ${fixed(rampHeight, 2)} m (drag)`, first.x + 14, first.y + 4, palette.muted, 11);
  }
  drawBars(context, layout, racers, rampHeight, run.t);
  if (result) plain(context, result, width / 2, height - 6, palette.ink, 12, 'center');

  return layout;
};

const resultText = (run: RollRun, prediction: Winner | 'none', a: Shape, b: Shape, height: number) => {
  if (run.phase !== 'done') return '';

  const winner = winnerOf(a, b, height);
  const names = { a: `A (${a.name.toLowerCase()}) wins`, b: `B (${b.name.toLowerCase()}) wins`, tie: 'a tie' };

  return `Result: ${names[winner]}. ${prediction === winner ? 'Your prediction was right.' : 'Your prediction was wrong.'}`;
};

export const RollSim = () => {
  const [shapeA, setShapeA] = useState<ShapeId>(SHAPES[0].id);
  const [shapeB, setShapeB] = useState<ShapeId>(SHAPES[3].id);
  const [massA, setMassA] = useState(REFERENCE.mass);
  const [radiusA, setRadiusA] = useState(REFERENCE.radius);
  const [height, setHeight] = useState(1);
  const [prediction, setPrediction] = useState<Winner | 'none'>('none');
  const run = useRef(newRun());
  const layout = useRef<Layout>(layoutOf(600, 400));
  const isDragging = useRef(false);
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const a: Racer = { shape: shapeOf(shapeA), mass: massA, radius: radiusA };
  const b: Racer = { shape: shapeOf(shapeB), ...REFERENCE };
  const racers: readonly [Racer, Racer] = [a, b];
  const back = () => {
    run.current = newRun();
    refresh();
  };
  const change = (apply: () => void) => {
    apply();
    back();
  };
  const release = () => {
    run.current = { t: 0, phase: 'run' };
    refresh();
  };

  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (run.current.phase !== 'ready') return;

    const [x, y] = pointerPoint(event);
    const { right, floors, pixelsPerMetre } = layout.current;
    const topY = (floors[0] ?? 0) - height * pixelsPerMetre;
    const topX = right - (height * pixelsPerMetre) / Math.tan(RAMP_ANGLE);
    if (Math.hypot(x - topX, y - topY) > GRAB_PX) return;

    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging.current) return;

    const [, y] = pointerPoint(event);
    const { floors, pixelsPerMetre } = layout.current;
    const dragged = ((floors[0] ?? 0) - y) / pixelsPerMetre;
    setHeight(Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, Math.round(dragged * 20) / 20)));
  };
  const endDrag = () => {
    isDragging.current = false;
  };

  const lines = [
    prediction === 'none' && run.current.phase === 'ready' ? 'Predict the winner first, then press Release.' : resultText(run.current, prediction, a.shape, b.shape, height),
    `Height $h$ = ${fixed(height, 2)} m. Racer A: $v$ = ${fixed(bottomSpeed(a.shape, height), 2)} m s⁻¹ at the bottom; racer B: $v$ = ${fixed(bottomSpeed(b.shape, height), 2)} m s⁻¹.`,
  ].filter((text) => text !== '');

  return (
    <div>
      <SimulationCanvas
        label="Two objects rolling down the same ramp side by side, with a stacked energy bar for each showing potential, linear and rotational kinetic energy"
        height={{ wide: 420, narrow: 520 }}
        onAdvance={(seconds) => advance(run.current, a.shape, b.shape, height, seconds)}
        onReadout={refresh}
        onDraw={(frame) => {
          layout.current = draw(frame, run.current, racers, height, resultText(run.current, prediction, a.shape, b.shape, height));
        }}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SegmentedControl label="Racer A" value={shapeA} options={SHAPE_OPTIONS} onChange={(id) => change(() => setShapeA(id))} />
        <SegmentedControl label="Racer B (1 kg, 0.10 m)" value={shapeB} options={SHAPE_OPTIONS} onChange={(id) => change(() => setShapeB(id))} />
        <SegmentedControl label="Predict the winner" value={prediction} options={PREDICTION_OPTIONS} onChange={(choice) => change(() => setPrediction(choice))} />
        <SliderControl label="Racer A mass" value={massA} text={`${fixed(massA, 1)} kg`} min={0.2} max={5} step={0.1} onChange={(value) => change(() => setMassA(value))} />
        <SliderControl label="Racer A radius" value={radiusA} text={`${fixed(radiusA, 2)} m`} min={MIN_RADIUS} max={MAX_RADIUS} step={0.01} onChange={(value) => change(() => setRadiusA(value))} />
        <SliderControl label="Ramp height" value={height} text={`${fixed(height, 2)} m`} min={MIN_HEIGHT} max={MAX_HEIGHT} step={0.05} onChange={(value) => change(() => setHeight(value))} />
        <ButtonRow>
          <ActionButton label="Release" isDisabled={prediction === 'none'} onClick={release} />
          <ActionButton label="Back to the top" onClick={back} />
        </ButtonRow>
        <MechReadout lines={lines} />
        <WorkingSteps steps={rollWorking(a, b, height)} />
      </ControlBar>
    </div>
  );
};
