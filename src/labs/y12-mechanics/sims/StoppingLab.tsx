import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fmt, nice } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { dimensionLine, EXAM_INK, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { DECELERATION, distanceAt, hitSpeed, speedAt, stopOf, toKmh, type Road } from './stoppingMaths';

const ROADS = [
  ['dry', 'Dry road'],
  ['wet', 'Wet road'],
  ['icy', 'Icy road'],
] as const;
const DRIVERS = [
  [0.7, 'Alert 0.7 s'],
  [1.5, 'Tired 1.5 s'],
  [2.5, 'On a phone 2.5 s'],
] as const;
const DRIVER_OPTIONS = DRIVERS.map(([seconds, label]) => [String(seconds), label] as const);
const AFTER_STOP_SECONDS = 0.5;
const ROAD_LEFT = 56;
const CAR_WIDTH = 34;
const GAP_STEP = 5;

type Geometry = { readonly left: number; readonly right: number; readonly roadLength: number; readonly laneY: number; readonly gapX: number; readonly carX: number };

export const StoppingLab = () => {
  const [kmh, setKmh] = useState(50);
  const [reaction, setReaction] = useState(0.8);
  const [gap, setGap] = useState(40);
  const [road, setRoad] = useState<Road>('dry');
  const [isRunning, setIsRunning] = useState(false);
  const [isTeaching, setIsTeaching] = useState(true);
  const [shownTime, setShownTime] = useState(0);
  const time = useRef(0);
  const geometry = useRef<Geometry | null>(null);
  const drag = useRef<'gap' | 'car' | null>(null);
  const moved = useRef(false);
  const stop = stopOf(kmh, reaction, road, gap);
  const hitAt = gap < stop.stopping;
  const hit = hitSpeed(stop);

  const reset = () => {
    time.current = 0;
    setShownTime(0);
    setIsRunning(false);
  };

  const go = () => {
    time.current = 0;
    setShownTime(0);
    setIsRunning(true);
  };

  const advance = (dt: number) => {
    time.current = Math.min(stop.totalTime + AFTER_STOP_SECONDS, time.current + dt);
    if (time.current >= stop.totalTime + AFTER_STOP_SECONDS) {
      setIsRunning(false);
      setShownTime(time.current);
    }
  };

  const change = (apply: () => void) => {
    apply();
    reset();
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const t = time.current;
    const travelled = Math.min(distanceAt(stop, t), hitAt ? gap : Infinity);
    const isCrashed = hitAt && distanceAt(stop, t) >= gap && t > 0;
    const isNarrow = width < NARROW_WIDTH_PX;
    const roadLength = Math.max(160, stop.stopping * 1.15, gap * 1.1);
    const right = width - 20;
    const toX = (metres: number) => ROAD_LEFT + (metres / roadLength) * (right - ROAD_LEFT);
    const laneY = isNarrow ? 92 : 100;

    const ink = isTeaching ? palette.ink : EXAM_INK;
    const strokePx = isTeaching ? 2 : STROKE_PX;
    if (isTeaching) {
      context.fillStyle = palette.grid;
      context.fillRect(ROAD_LEFT - 44, laneY - 24, right - ROAD_LEFT + 44, 48);
      line(context, ROAD_LEFT - 44, laneY, right, laneY, palette.axis, 1, [10, 10]);
      const step = nice(roadLength / 8);
      for (let m = 0; m <= roadLength; m += step) {
        line(context, toX(m), laneY + 24, toX(m), laneY + 30, palette.axis, 1);
        drawRichText(context, `${m} m`, toX(m), laneY + 42, palette.muted, 9, 'center');
      }
      context.fillStyle = 'rgba(255,170,60,.22)';
      context.fillRect(toX(0), laneY - 24, toX(stop.thinking) - toX(0), 48);
      context.fillStyle = 'rgba(255,90,90,.2)';
      context.fillRect(toX(stop.thinking), laneY - 24, toX(stop.stopping) - toX(stop.thinking), 48);
      drawRichText(context, `thinking ${fmt(stop.thinking, 3)} m`, toX(0), laneY - 44, palette.yellow, 10);
      drawRichText(context, `braking ${fmt(stop.braking, 3)} m`, toX(stop.thinking), laneY - 30, palette.orange, 10);
    } else {
      line(context, ROAD_LEFT - 44, laneY + 24, right, laneY + 24, EXAM_INK, STROKE_PX);
      dimensionLine(context, toX(0), toX(stop.thinking), laneY + 44, `${fmt(stop.thinking, 3)} m`);
      dimensionLine(context, toX(stop.thinking), toX(stop.stopping), laneY + 44, `${fmt(stop.braking, 3)} m`);
    }

    context.fillStyle = isTeaching ? palette.red : ink;
    context.fillRect(toX(gap) - 4, laneY - 20, 8, 40);
    drawRichText(context, 'obstacle', toX(gap), laneY + 62, isTeaching ? palette.red : EXAM_INK, 10, 'center');
    const carX = toX(travelled);
    context.fillStyle = palette.background;
    context.strokeStyle = isCrashed && isTeaching ? palette.red : ink;
    context.lineWidth = strokePx;
    context.beginPath();
    context.roundRect(carX - CAR_WIDTH, laneY - 12, CAR_WIDTH, 24, 5);
    context.fill();
    context.stroke();
    if (isTeaching && t > stop.reaction && speedAt(stop, t) > 0.01) {
      context.fillStyle = palette.red;
      context.fillRect(carX - CAR_WIDTH - 2, laneY - 8, 3, 16);
    }
    geometry.current = { left: ROAD_LEFT, right, roadLength, laneY, gapX: toX(gap), carX };
    drawGrip(context, toX(gap), laneY - 26);
    drawRichText(context, 'drag the obstacle · click the car to start', right, laneY - 44, isTeaching ? palette.muted : EXAM_INK, 9, 'right');

    const graphTop = laneY + 84;
    const graphHeight = height - graphTop - 40;
    const graphRight = width - 16;
    const maxTime = Math.max(stop.totalTime * 1.12, 2);
    const maxSpeed = stop.speed * 1.15;
    const toT = (seconds: number) => ROAD_LEFT + (seconds / maxTime) * (graphRight - ROAD_LEFT);
    const toV = (speed: number) => graphTop + graphHeight - (speed / maxSpeed) * graphHeight;
    context.strokeStyle = isTeaching ? palette.axis : EXAM_INK;
    context.lineWidth = isTeaching ? 1 : STROKE_PX;
    if (isTeaching) {
      context.fillStyle = palette.grid;
      context.fillRect(ROAD_LEFT, graphTop, graphRight - ROAD_LEFT, graphHeight);
    }
    context.strokeRect(ROAD_LEFT, graphTop, graphRight - ROAD_LEFT, graphHeight);
    if (isTeaching) {
      context.fillStyle = 'rgba(255,170,60,.3)';
      context.fillRect(toT(0), toV(stop.speed), toT(stop.reaction) - toT(0), toV(0) - toV(stop.speed));
      context.fillStyle = 'rgba(255,90,90,.28)';
      context.beginPath();
      context.moveTo(toT(stop.reaction), toV(stop.speed));
      context.lineTo(toT(stop.totalTime), toV(0));
      context.lineTo(toT(stop.reaction), toV(0));
      context.closePath();
      context.fill();
    }
    context.strokeStyle = isTeaching ? palette.blue : EXAM_INK;
    context.lineWidth = isTeaching ? 2.5 : STROKE_PX;
    context.beginPath();
    context.moveTo(toT(0), toV(stop.speed));
    context.lineTo(toT(stop.reaction), toV(stop.speed));
    context.lineTo(toT(stop.totalTime), toV(0));
    context.stroke();
    drawRichText(context, 'v (m s⁻¹)', ROAD_LEFT, graphTop - 5, ink, 10);
    drawRichText(context, 't (s) →', graphRight, graphTop + graphHeight + 28, isTeaching ? palette.muted : EXAM_INK, 10, 'right');
    if (!isTeaching) return;

    drawRichText(context, fmt(stop.speed, 3), ROAD_LEFT - 4, toV(stop.speed) + 4, palette.muted, 9, 'right');
    drawRichText(context, '0', ROAD_LEFT - 4, toV(0) + 4, palette.muted, 9, 'right');
    drawRichText(context, 'area = thinking distance', toT(stop.reaction / 2), toV(stop.speed / 2), palette.yellow, 10, 'center');
    if (toT(stop.totalTime) - toT(stop.reaction) > 120) drawRichText(context, 'area = braking distance', toT(stop.reaction) + (toT(stop.totalTime) - toT(stop.reaction)) * 0.38, toV(0) - 10, palette.orange, 10, 'center');
    drawRichText(context, `${fmt(stop.reaction, 2)} s`, toT(stop.reaction), graphTop + graphHeight + 14, palette.yellow, 9, 'center');
    drawRichText(context, `${fmt(stop.totalTime, 3)} s`, toT(stop.totalTime), graphTop + graphHeight + 14, palette.orange, 9, 'center');
    if (t > 0) {
      const at = Math.min(t, stop.totalTime);
      line(context, toT(at), graphTop, toT(at), graphTop + graphHeight, palette.ink, 1, [4, 4]);
      context.beginPath();
      context.arc(toT(at), toV(speedAt(stop, at)), 5, 0, Math.PI * 2);
      context.fillStyle = palette.red;
      context.fill();
    }
  };

  const pointerPoint = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();

    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    const { x, y } = pointerPoint(event);
    if (!geo || Math.abs(y - geo.laneY) > 40) return;
    if (Math.abs(x - geo.gapX) < 20) drag.current = 'gap';
    else if (x > geo.carX - CAR_WIDTH - 8 && x < geo.carX + 8) drag.current = 'car';
    else return;
    moved.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo || !drag.current) return;
    moved.current = true;
    if (drag.current !== 'gap') return;
    const metres = ((pointerPoint(event).x - geo.left) / (geo.right - geo.left)) * geo.roadLength;
    change(() => setGap(Math.max(10, Math.min(160, Math.round(metres / GAP_STEP) * GAP_STEP))));
  };

  const onPointerUp = () => {
    if (drag.current === 'car' && !moved.current) {
      if (isRunning || time.current > 0) reset();
      else go();
    }
    drag.current = null;
  };

  const hud = () => {
    const t = shownTime;
    if (isRunning) return t < reaction ? `REACTING · t = ${t.toFixed(1)} s` : `BRAKING · v = ${fmt(toKmh(speedAt(stop, t)), 3)} km/h`;
    if (hitAt && t > 0 && distanceAt(stop, t) >= gap) return 'CRASH';

    return t > 0 ? 'STOPPED' : 'READY';
  };
  const half = (stop.speed / 2) ** 2 / (2 * stop.deceleration);

  return (
    <div>
      <SegmentedControl label="Road" value={road} options={ROADS} onChange={(next) => change(() => setRoad(next))} />
      <SimulationCanvas
        label="A car approaching an obstacle with thinking and braking zones marked, and a velocity time graph with the two areas shaded"
        height={{ wide: 460, narrow: 380 }}
        isPaused={!isRunning}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setShownTime(time.current)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
      />
      <ControlBar>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>{hud()}</Typography>
        <SliderControl label="Speed" value={kmh} text={`${kmh} km/h`} min={20} max={120} step={5} onChange={(next) => change(() => setKmh(next))} />
        <SliderControl label="Reaction time" value={reaction} text={`${reaction.toFixed(1)} s`} min={0.2} max={2.5} step={0.1} onChange={(next) => change(() => setReaction(next))} />
        <SliderControl label="Distance to the obstacle" value={gap} text={`${gap} m`} min={10} max={160} step={5} onChange={(next) => change(() => setGap(next))} />
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={() => { reset(); go(); }}>HAZARD!</Button>
          <Button variant="outlined" onClick={reset}>Reset</Button>
        </div>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <SegmentedControl label="Driver" value={String(reaction)} options={DRIVER_OPTIONS} onChange={(seconds) => change(() => setReaction(Number(seconds)))} />
        <Typography role="status" sx={{ gridColumn: '1 / -1', fontSize: 13, color: hitAt ? 'error.main' : 'success.main' }}>
          {hitAt ? `The car cannot stop in ${gap} m. It hits the obstacle at ${fmt(toKmh(hit), 3)} km/h (${fmt(hit, 3)} m s⁻¹).` : `Stops ${fmt(gap - stop.stopping, 3)} m before the obstacle.`}
        </Typography>
        <Readout>
          Stopping distance <strong>{fmt(stop.stopping, 3)} m</strong> · Thinking distance <strong>{fmt(stop.thinking, 3)} m</strong> · Braking distance <strong>{fmt(stop.braking, 3)} m</strong> · Time to stop{' '}
          <strong>{fmt(stop.totalTime, 3)} s</strong>
        </Readout>
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{`$d_{\\text{thinking}} = vt_{r} = ${fmt(stop.speed, 3)}\\times ${fmt(reaction, 2)} = ${fmt(stop.thinking, 3)}\\,\\mathrm{m}$. Braking: $v_{f}^{2} = v_{i}^{2} + 2ad$ with $v_{f}=0$ gives $d = \\frac{v^{2}}{2a} = \\frac{${fmt(stop.speed, 3)}^{2}}{2\\times ${DECELERATION[road]}} = ${fmt(stop.braking, 3)}\\,\\mathrm{m}$. At half this speed the braking distance would only be ${fmt(half, 3)} m: doubling the speed multiplies the braking distance by 4, but the thinking distance only by 2.`}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
