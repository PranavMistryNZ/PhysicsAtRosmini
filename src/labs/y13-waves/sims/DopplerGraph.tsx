import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { clamp, dot, pointerOnCanvas, polyline } from './canvasKit';
import {
  MAX_KEPT_TRACES,
  MIN_TRACE_POINTS,
  REPEAT_DELAY,
  ROAD_HALF_LENGTH,
  SOUND_SPEED,
  comparisonTraces,
  cosineAt,
  heardAt,
  runRate,
  speedAt,
  topSpeed,
  traceLabel,
  type GraphSettings,
  type Trace,
  type TracePoint,
} from './dopplerGraphMaths';

const MAX_DISTANCE = 120;
const TRACE_COLOURS = ['#87bbec', '#c7a4ff', '#5fd39a', '#f2d16b'];
const ROAD = '#1a2036';
const ROAD_LINE = '#e6d27a';

type Run = { x: number; trace: TracePoint[]; kept: Trace[]; isRunning: boolean; wait: number };

const newRun = (): Run => ({ x: -ROAD_HALF_LENGTH, trace: [], kept: [], isRunning: true, wait: 0 });

const roadHeight = (height: number) => height * 0.36;
const roadY = (height: number) => roadHeight(height) * 0.28;

const distanceFromY = (y: number, height: number) => ((y - roadY(height) - 8) / (roadHeight(height) - roadY(height) - 20)) * MAX_DISTANCE;

const drawGraph = ({ context, width, height }: CanvasFrame, run: Run, settings: GraphSettings) => {
  clear(context, width, height);
  const { frequency, distance } = settings;
  const roadBottom = roadHeight(height);
  const ry = roadY(height);
  const oy = ry + 8 + (distance / MAX_DISTANCE) * (roadBottom - ry - 20);
  const X = (x: number) => 40 + ((x + ROAD_HALF_LENGTH) / (2 * ROAD_HALF_LENGTH)) * (width - 60);

  context.fillStyle = ROAD;
  context.fillRect(0, ry - 12, width, 24);
  line(context, 0, ry, width, ry, ROAD_LINE, 1, [12, 10]);

  const sourceX = X(run.x);
  const observerX = X(0);
  context.save();
  context.beginPath();
  context.rect(0, 0, width, roadBottom - 14);
  context.clip();
  for (let k = 1; k <= 6; k++) {
    const back = k * 40;
    const emitted = run.x - back * (speedAt(settings, run.x) / SOUND_SPEED);
    context.strokeStyle = `rgba(135,187,236,${0.5 - k * 0.07})`;
    context.lineWidth = 1;
    context.beginPath();
    context.arc(X(emitted), ry, (back / (2 * ROAD_HALF_LENGTH)) * (width - 60), 0, 7);
    context.stroke();
  }
  context.restore();

  line(context, sourceX, ry, observerX, oy, 'rgba(255,255,255,.4)', 1, [3, 4]);
  dot(context, sourceX, ry, 8, palette.orange);
  dot(context, observerX, oy, 7, palette.green);
  drawRichText(context, 'observer ↕ drag', observerX + 10, oy + 4, palette.ink, 12, 'left');
  drawRichText(context, 'source →', sourceX - 20, ry - 16, palette.ink, 12, 'left');
  drawRichText(context, `observer ${distance} m from road (vertical not to scale)`, 8, roadBottom - 4, palette.muted, 12, 'left');

  const left = 62;
  const right = width - 20;
  const bottom = height - 24;
  const top = roadBottom + 16;
  const XG = (x: number) => left + ((x + ROAD_HALF_LENGTH) / (2 * ROAD_HALF_LENGTH)) * (right - left);
  const high = (frequency * SOUND_SPEED) / (SOUND_SPEED - topSpeed(settings));
  const low = (frequency * SOUND_SPEED) / (SOUND_SPEED + topSpeed(settings));
  const pad = (high - low) * 0.12;
  const Y = (f: number) => bottom - ((f - (low - pad)) / (high - low + 2 * pad)) * (bottom - top);

  polyline(context, [[left, top], [left, bottom], [right, bottom]], palette.grid, 1);
  line(context, left, Y(frequency), right, Y(frequency), palette.muted, 1, [5, 5]);
  line(context, XG(0), top, XG(0), bottom, palette.muted, 1, [5, 5]);
  drawRichText(context, `${frequency} Hz`, left - 4, Y(frequency) + 4, palette.muted, 12, 'right');
  drawRichText(context, high.toFixed(0), left - 4, Y(high) + 4, palette.muted, 12, 'right');
  drawRichText(context, low.toFixed(0), left - 4, Y(low) + 4, palette.muted, 12, 'right');
  drawRichText(context, 'source position (m) · 0 = level with observer', (left + right) / 2, height - 6, palette.muted, 12, 'center');

  const project = (points: readonly TracePoint[]) => points.map(([x, f]) => [XG(x), Y(f)] as const);
  run.kept.forEach((kept, i) => {
    const colour = TRACE_COLOURS[i % TRACE_COLOURS.length] ?? palette.blue;
    context.globalAlpha = 0.7;
    polyline(context, project(kept.points), colour, 2);
    context.globalAlpha = 1;
    drawRichText(context, kept.label, right - 150, top + 12 + i * 14, colour, 12, 'left');
  });
  if (run.trace.length) polyline(context, project(run.trace), palette.orange, 3);
  else drawRichText(context, 'Press “Restart run” to draw the graph', (left + right) / 2, (top + bottom) / 2, palette.ink, 12, 'center');
};

export const DopplerGraph = () => {
  const [frequency, setFrequency] = useState(600);
  const [speed, setSpeed] = useState(30);
  const [distance, setDistance] = useState(10);
  const [isAccelerating, setIsAccelerating] = useState(false);
  const [shownX, setShownX] = useState(-ROAD_HALF_LENGTH);
  const run = useRef(newRun());
  const isDragging = useRef(false);
  const settings: GraphSettings = { frequency, speed, distance, isAccelerating };

  const restart = () => {
    run.current.x = -ROAD_HALF_LENGTH;
    run.current.trace = [];
    run.current.isRunning = true;
    run.current.wait = 0;
  };
  const change = (apply: () => void) => {
    apply();
    restart();
  };

  const advance = (delta: number) => {
    const current = run.current;
    if (!current.isRunning && current.wait > 0) {
      current.wait -= delta;
      if (current.wait <= 0) restart();
    }
    if (!current.isRunning) return;

    current.x += speedAt(settings, current.x) * delta * runRate(settings);
    current.trace.push([current.x, heardAt(settings, current.x)]);
    if (current.x >= ROAD_HALF_LENGTH) {
      current.x = ROAD_HALF_LENGTH;
      current.isRunning = false;
      current.wait = REPEAT_DELAY;
    }
  };

  const moveObserver = (event: PointerEvent<HTMLCanvasElement>) => {
    const [, y] = pointerOnCanvas(event);
    const box = event.currentTarget.getBoundingClientRect();
    if (y > roadHeight(box.height)) return false;

    change(() => setDistance(clamp(Math.round(distanceFromY(y, box.height)), 1, MAX_DISTANCE)));

    return true;
  };

  const x = shownX;
  const approach = (frequency * SOUND_SPEED) / (SOUND_SPEED - speed);
  const recede = (frequency * SOUND_SPEED) / (SOUND_SPEED + speed);
  const component = speedAt(settings, x) * cosineAt(x, distance);
  const angle = (Math.atan2(distance, -x) * 180) / Math.PI;

  return (
    <div>
      <SimulationCanvas
        label="Top: a sound source moving along a road past an observer. Bottom: graph of observed frequency against source position"
        height={{ wide: 440, narrow: 440 }}
        onAdvance={advance}
        onReadout={() => setShownX(run.current.x)}
        onDraw={(frame) => drawGraph(frame, run.current, settings)}
        onPointerDown={(event) => {
          isDragging.current = moveObserver(event);
          if (isDragging.current) event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => isDragging.current && moveObserver(event)}
        onPointerUp={() => (isDragging.current = false)}
        onPointerCancel={() => (isDragging.current = false)}
      />
      <ControlBar>
        <SliderControl label="Emitted frequency" value={frequency} text={`${frequency} Hz`} min={200} max={1000} step={10} onChange={(value) => change(() => setFrequency(value))} />
        <SliderControl label="Source speed" value={speed} text={`${speed} m/s`} min={5} max={80} step={1} onChange={(value) => change(() => setSpeed(value))} />
        <SliderControl label="Observer distance from road" value={distance} text={`${distance} m`} min={1} max={MAX_DISTANCE} step={1} onChange={(value) => change(() => setDistance(value))} />
        <FormControlLabel control={<Checkbox checked={isAccelerating} onChange={(_, checked) => change(() => setIsAccelerating(checked))} />} label="Source accelerates (speed rises steadily)" />
        <div>
          <Button variant="contained" onClick={restart}>
            Restart run
          </Button>{' '}
          <Button variant="outlined" onClick={() => run.current.trace.length > MIN_TRACE_POINTS && (run.current.kept = [...run.current.kept, { points: [...run.current.trace], label: traceLabel(settings) }].slice(-MAX_KEPT_TRACES))}>
            Keep this trace
          </Button>{' '}
          <Button variant="outlined" onClick={() => (run.current.kept = [])}>
            Clear traces
          </Button>{' '}
          <Button variant="outlined" onClick={() => (run.current.kept = [...comparisonTraces(settings)])}>
            Compare near &amp; far
          </Button>
        </div>
        <Readout aria-live="polite">
          Far approach: f′ = {frequency}×340/(340−{speed}) = <strong>{approach.toFixed(0)} Hz</strong>
          <br />
          Far recede: f′ = {frequency}×340/(340+{speed}) = <strong>{recede.toFixed(0)} Hz</strong>
          <br />
          Rise {(approach - frequency).toFixed(0)} Hz vs drop {(frequency - recede).toFixed(0)} Hz (not symmetric)
          <hr />
          Source at x = {x.toFixed(0)} m · angle to line of sight {angle.toFixed(0)}°
          <br />
          Speed {speedAt(settings, x).toFixed(1)} m/s · component towards observer {component.toFixed(1)} m/s{component < -0.05 && ' (moving away)'}
          <br />
          Heard now: <strong>{heardAt(settings, x).toFixed(0)} Hz</strong>
          {isAccelerating && (
            <>
              <br />
              <small>Accelerating: speed rises from 0.4× to 1.6× the slider value.</small>
            </>
          )}
        </Readout>
      </ControlBar>
      <p>
        <small>
          Top: plan view of the road; <b>drag the observer</b> up or down to move them closer to or further from the road. Bottom: frequency heard, plotted against the source&apos;s position when it emitted the sound. The dashed line is the emitted frequency f.
        </small>
      </p>
    </div>
  );
};
