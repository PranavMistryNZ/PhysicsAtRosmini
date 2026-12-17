import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line, plotFrame } from '../../../simulation/drawing';
import { fmt, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { distanceAt, graphNote, positionAt, SCENARIOS, turnTime, velocityAt, type Journey } from './motionGraphsMaths';
import { EXAM_INK, examArrow, LABEL_GAP_PX, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { signed } from './signed';

const CURVE_POINTS = 120;
const TRACK_Y = 92;
const GRAPHS_TOP = 140;
const SCENARIO_OPTIONS = SCENARIOS.map(({ label }, index) => [String(index), label] as const);

type Graph = { readonly title: string; readonly label: string; readonly curve: (t: number) => number; readonly low: number; readonly high: number; readonly color: string; readonly shade: boolean };

type Area = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };

/** Exam-paper axes with no grid: thin ink lines and a labelled quantity and unit. */
const examAxes = (context: CanvasRenderingContext2D, { x, y, width, height }: Area, yMin: number, yMax: number, xMax: number, labels: { readonly y: string; readonly x: string }) => {
  const toX = (value: number) => x + (value / xMax) * width;
  const toY = (value: number) => y + ((yMax - value) / (yMax - yMin)) * height;
  const axisY = yMin < 0 && yMax > 0 ? toY(0) : y + height;
  line(context, x, axisY, x + width, axisY, EXAM_INK, STROKE_PX);
  line(context, x, y, x, y + height, EXAM_INK, STROKE_PX);
  drawRichText(context, labels.y, x + 4, y + 12, EXAM_INK, 12);
  drawRichText(context, labels.x, x + width - 3, axisY - 5, EXAM_INK, 10, 'right');

  return { toX, toY };
};

export const MotionGraphsLab = () => {
  const [journey, setJourney] = useState<Journey>({ vi: 0, a: 2, duration: 6 });
  const [scenario, setScenario] = useState<number | null>(2);
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [isShaded, setIsShaded] = useState(false);
  const [isTeaching, setIsTeaching] = useState(true);
  const [shownTime, setShownTime] = useState(0);
  const time = useRef(0);

  const change = (next: Journey, from: number | null = null) => {
    setJourney(next);
    setScenario(from);
    setIsRunning(false);
    setHasRun(false);
    time.current = 0;
    setShownTime(0);
  };

  const run = () => {
    time.current = 0;
    setShownTime(0);
    setIsRunning(true);
    setHasRun(true);
  };

  const advance = (dt: number) => {
    time.current = Math.min(journey.duration, time.current + dt);
    if (time.current >= journey.duration) {
      setIsRunning(false);
      setShownTime(time.current);
    }
  };

  const drawGraph = (context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, graph: Graph) => {
    const area = { x, y, width, height };
    const { toX, toY } = isTeaching
      ? plotFrame(context, area, { xMin: 0, xMax: journey.duration, yMin: graph.low, yMax: graph.high }, { y: graph.title, x: 't (s)' })
      : examAxes(context, area, graph.low, graph.high, journey.duration, { y: graph.label, x: 't (s)' });
    const tickInk = isTeaching ? palette.muted : EXAM_INK;
    const step = nice((graph.high - graph.low) / 4);
    for (let v = Math.ceil(graph.low / step) * step; v <= graph.high + 1e-9; v += step) drawRichText(context, fmt(v, 2), x - 6, toY(v) + 4, tickInk, 10, 'right');
    const tickEvery = journey.duration > 6 ? 2 : 1;
    for (let t = 0; t <= journey.duration + 1e-9; t += tickEvery) drawRichText(context, String(t), toX(t), y + height + 14, tickInk, 10, 'center');
    if (!hasRun) {
      drawRichText(context, 'press RUN', x + width / 2, y + height / 2, tickInk, 12, 'center');
      return;
    }
    const until = time.current;
    context.beginPath();
    context.moveTo(toX(0), toY(0));
    for (let i = 0; i <= CURVE_POINTS; i++) context.lineTo(toX((until * i) / CURVE_POINTS), toY(graph.curve((until * i) / CURVE_POINTS)));
    if (graph.shade && isTeaching) {
      context.lineTo(toX(until), toY(0));
      context.closePath();
      context.fillStyle = 'rgba(120, 217, 247, 0.25)';
      context.fill();
      drawRichText(context, 'area = displacement', x + width - 8, y + 16, palette.cyan, 10, 'right');
    }
    context.beginPath();
    for (let i = 0; i <= CURVE_POINTS; i++) {
      const t = (until * i) / CURVE_POINTS;
      if (i) context.lineTo(toX(t), toY(graph.curve(t)));
      else context.moveTo(toX(t), toY(graph.curve(t)));
    }
    context.strokeStyle = isTeaching ? graph.color : EXAM_INK;
    context.lineWidth = isTeaching ? 2.5 : STROKE_PX;
    context.stroke();
    if (!isTeaching) return;
    context.beginPath();
    context.arc(toX(until), toY(graph.curve(until)), 4.5, 0, Math.PI * 2);
    context.fillStyle = palette.ink;
    context.fill();
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const { vi, a, duration } = journey;
    const turn = turnTime(journey);
    const positions = [0, positionAt(journey, duration), ...(turn > 0 && turn < duration ? [positionAt(journey, turn)] : [])];
    let xMin = Math.min(...positions);
    let xMax = Math.max(...positions);
    if (xMax - xMin < 4) {
      const centre = (xMax + xMin) / 2;
      xMin = centre - 2;
      xMax = centre + 2;
    }
    const pad = (xMax - xMin) * 0.08;
    xMin -= pad;
    xMax += pad;

    const left = 40;
    const right = width - 30;
    const trackX = (x: number) => left + ((x - xMin) / (xMax - xMin)) * (right - left);
    const isStacked = width < NARROW_WIDTH_PX;
    const trackInk = isTeaching ? palette.axis : EXAM_INK;
    const textInk = isTeaching ? palette.muted : EXAM_INK;
    line(context, left, TRACK_Y, right, TRACK_Y, trackInk, isTeaching ? 2 : STROKE_PX);
    const tickStep = nice((xMax - xMin) / (isStacked ? 4 : 8));
    for (let x = Math.ceil(xMin / tickStep) * tickStep; x <= xMax; x += tickStep) {
      line(context, trackX(x), TRACK_Y, trackX(x), TRACK_Y + 6, trackInk, 1);
      drawRichText(context, `${fmt(x, 2)} m`, trackX(x), TRACK_Y + 20, textInk, 10, 'center');
    }
    const startInk = isTeaching ? palette.orange : EXAM_INK;
    line(context, trackX(0), TRACK_Y - 40, trackX(0), TRACK_Y, startInk, 1, [3, 4]);
    drawRichText(context, 'start', trackX(0) + 4, TRACK_Y - 32, startInk, 10);

    const t = time.current;
    const roverX = trackX(positionAt(journey, t));
    const v = velocityAt(journey, t);
    context.beginPath();
    context.roundRect(roverX - 17, TRACK_Y - 22, 34, 15, 4);
    if (isTeaching) {
      context.fillStyle = palette.blue;
      context.fill();
    } else {
      context.strokeStyle = EXAM_INK;
      context.lineWidth = STROKE_PX;
      context.stroke();
    }
    context.fillStyle = palette.ink;
    for (const wheel of [roverX - 10, roverX + 10]) {
      context.beginPath();
      context.arc(wheel, TRACK_Y - 5, 4.5, 0, Math.PI * 2);
      context.fill();
    }
    const scale = Math.min(7, (width - 80) / 60);
    if (Math.abs(v) > 0.05) {
      if (isTeaching) arrow(context, roverX, TRACK_Y - 34, roverX + v * scale, TRACK_Y - 34, palette.blue, 2.5, 8);
      else examArrow(context, roverX, TRACK_Y - 34, roverX + v * scale, TRACK_Y - 34);
      drawRichText(context, 'v', roverX + v * scale + Math.sign(v) * (isTeaching ? 8 : LABEL_GAP_PX), TRACK_Y - 30, isTeaching ? palette.blue : EXAM_INK, 11, 'center');
    }
    if (a !== 0) {
      if (isTeaching) arrow(context, roverX, TRACK_Y - 48, roverX + a * scale * 3, TRACK_Y - 48, palette.orange, 2, 7);
      else examArrow(context, roverX, TRACK_Y - 48, roverX + a * scale * 3, TRACK_Y - 48);
      drawRichText(context, 'a', roverX + a * scale * 3 + Math.sign(a) * (isTeaching ? 8 : LABEL_GAP_PX), TRACK_Y - 44, isTeaching ? palette.orange : EXAM_INK, 11, 'center');
    }

    const velocities = [vi, velocityAt(journey, duration), 0];
    let vLow = Math.min(...velocities);
    let vHigh = Math.max(...velocities);
    if (vHigh - vLow < 2) {
      vHigh += 1;
      vLow -= 1;
    }
    const dLow = Math.min(0, xMin + pad, ...positions);
    const dHigh = Math.max(1, ...positions);
    const vPad = (vHigh - vLow) * 0.1;
    const dPad = (dHigh - dLow) * 0.1;
    const graphs: Graph[] = [
      { title: isStacked ? 'd (m) · gradient = velocity' : 'd (m) · gradient = v', label: 'd (m)', curve: (at) => positionAt(journey, at), low: dLow - dPad, high: dHigh + dPad, color: palette.blue, shade: false },
      { title: isStacked ? 'v (m s⁻¹) · gradient = acceleration' : 'v (m s⁻¹) · gradient = a', label: 'v (m s⁻¹)', curve: (at) => velocityAt(journey, at), low: vLow - vPad, high: vHigh + vPad, color: palette.orange, shade: isShaded },
      { title: isStacked ? 'a (m s⁻²) · area = change in v' : 'a (m s⁻²)', label: 'a (m s⁻²)', curve: () => a, low: Math.min(0, a) - 1, high: Math.max(0, a) + 1, color: palette.green, shade: false },
    ];
    if (isStacked) {
      const graphHeight = (height - GRAPHS_TOP - 120) / 3;
      graphs.forEach((graph, i) => drawGraph(context, 50, GRAPHS_TOP + i * (graphHeight + 46), width - 70, graphHeight, graph));
    } else {
      const graphWidth = (width - 240) / 3;
      graphs.forEach((graph, i) => drawGraph(context, 50 + i * (graphWidth + 70), GRAPHS_TOP, graphWidth, height - GRAPHS_TOP - 40, graph));
    }
  };

  const { vi, a, duration } = journey;
  const shown = hasRun ? shownTime : 0;

  return (
    <div>
      <SegmentedControl
        label="Scenarios"
        value={scenario === null ? '' : String(scenario)}
        options={SCENARIO_OPTIONS}
        onChange={(choice) => change(SCENARIOS[Number(choice)]?.journey ?? journey, Number(choice))}
      />
      <SimulationCanvas
        label="A rover on a track above live distance-time, velocity-time and acceleration-time graphs"
        height={{ wide: 460, narrow: 720 }}
        isPaused={!isRunning}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setShownTime(time.current)}
      />
      <ControlBar>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>t = {shown.toFixed(2)} s</Typography>
        <SliderControl label="Starting velocity, vᵢ" value={vi} text={`${signed(vi, 0, true)} m s⁻¹`} min={-10} max={15} step={1} onChange={(next) => change({ ...journey, vi: next })} />
        <SliderControl label="Acceleration, a" value={a} text={`${signed(a, 1, true)} m s⁻²`} min={-4} max={4} step={0.5} onChange={(next) => change({ ...journey, a: next })} />
        <SliderControl label="Run time" value={duration} text={`${duration} s`} min={2} max={10} step={1} onChange={(next) => change({ ...journey, duration: next })} />
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={run}>RUN</Button>
          <Button variant={isShaded ? 'contained' : 'outlined'} aria-pressed={isShaded} onClick={() => setIsShaded((shaded) => !shaded)}>Shade area under v–t</Button>
        </div>
        <Readout>
          Time <strong>{shown.toFixed(2)} s</strong> · Velocity <strong>{signed(velocityAt(journey, shown), 1, true)} m s⁻¹</strong> · Displacement <strong>{signed(positionAt(journey, shown), 1, true)} m</strong> · Distance travelled{' '}
          <strong>{signed(distanceAt(journey, shown), 1)} m</strong>
        </Readout>
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{graphNote(journey)}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
