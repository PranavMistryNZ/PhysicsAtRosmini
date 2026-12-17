import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line, path, plotFrame, type Point } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { accelerationOf, advanceBox, forcesOn, FRICTION, newtonNote, RUN_SECONDS, type Surface } from './newtonMaths';
import { resultantArrow } from './resultantArrow';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { drawArrowLabel, EXAM_INK, examArrow, examAxes, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { clamp, GRAVITY } from './signed';

const SURFACES = [
  ['ice', 'Ice'],
  ['wood', 'Wood'],
  ['carpet', 'Carpet'],
] as const;
const PIXELS_PER_METRE = 46;
const MAX_PUSH = 80;

type Run = { time: number; distance: number; speed: number; isRunning: boolean; history: { t: number; v: number; a: number }[] };
type Geometry = { readonly cx: number; readonly cy: number; readonly bw: number; readonly bh: number; readonly ks: number; readonly tip: number };

const freshRun = (): Run => ({ time: 0, distance: 0, speed: 0, isRunning: false, history: [] });

export const NewtonLab = () => {
  const [surface, setSurface] = useState<Surface>('wood');
  const [mass, setMass] = useState(4);
  const [push, setPush] = useState(30);
  const [isTeaching, setIsTeaching] = useState(true);
  const [, setTick] = useState(0);
  const run = useRef<Run>(freshRun());
  const geometry = useRef<Geometry | null>(null);
  const drag = useRef<'push' | 'box' | null>(null);
  const moved = useRef(false);
  const refresh = () => setTick((tick) => tick + 1);

  const reset = () => {
    run.current = freshRun();
    refresh();
  };
  const start = () => {
    run.current = { ...freshRun(), isRunning: true };
    refresh();
  };
  const change = (apply: () => void) => {
    apply();
    if (!run.current.isRunning) reset();
  };

  const advance = (dt: number) => {
    const state = run.current;
    const next = advanceBox(mass, push, surface, state.speed, state.distance, dt);
    state.speed = next.speed;
    state.distance = next.distance;
    state.time += dt;
    state.history.push({ t: state.time, v: state.speed, a: accelerationOf(mass, push, surface, state.speed) });
    if (state.time >= RUN_SECONDS) state.isRunning = false;
  };

  const state = run.current;
  const forces = forcesOn(mass, push, surface, state.speed);
  const acceleration = state.time === 0 ? Math.max(0, forces.net / mass) : accelerationOf(mass, push, surface, state.speed);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const sceneHeight = isNarrow ? height * 0.5 : height * 0.58;
    const floor = sceneHeight - 96;
    const bw = 56 + mass * 3;
    const bh = 40 + mass * 2.2;
    const bx = width * (isNarrow ? 0.42 : 0.36);
    const offset = bx - state.distance * PIXELS_PER_METRE;

    if (isTeaching) {
      context.fillStyle = palette.grid;
      context.fillRect(0, floor, width, 62);
      const first = Math.floor(-offset / PIXELS_PER_METRE) - 1;
      const last = Math.ceil((width - offset) / PIXELS_PER_METRE) + 1;
      for (let k = first; k <= last; k++) {
        const x = offset + k * PIXELS_PER_METRE;
        line(context, x, 0, x, floor, palette.grid, 1);
        line(context, x, floor, x, floor + (k % 2 ? 6 : 10), palette.axis, 1);
        if (k >= 0 && k % 2 === 0 && Math.abs(x - bx) > 34) drawRichText(context, `${k} m`, x, floor + 22, palette.muted, 9, 'center');
      }
      if (offset > -10 && offset < width + 10) {
        line(context, offset, 40, offset, floor, palette.green, 2, [5, 4]);
        drawRichText(context, 'START', offset + 5, 50, palette.green, 10);
      }
      drawRichText(context, `distance ${fmt(state.distance, 3)} m`, 10, floor + 54, palette.muted, 10);
      drawRichText(context, `${surface.toUpperCase()} · μ = ${FRICTION[surface]}`, width - 10, floor + 54, palette.muted, 10, 'right');
    }
    line(context, 0, floor, width, floor, isTeaching ? palette.axis : EXAM_INK, isTeaching ? 2 : STROKE_PX);

    context.fillStyle = palette.background;
    context.strokeStyle = palette.ink;
    context.lineWidth = isTeaching ? 2 : STROKE_PX;
    context.beginPath();
    context.roundRect(bx - bw / 2, floor - bh, bw, bh, 4);
    context.fill();
    context.stroke();
    drawRichText(context, `${mass} kg`, bx - bw / 2 + 6, floor - 7, palette.ink, 11);

    const cy = floor - bh / 2;
    const ks = isNarrow ? 1 : 1.5;
    const weightLength = 22 + mass * 1.6;
    const tip = bx + bw / 2 + push * ks + 6;
    const verticalLength = bh / 2 + weightLength;
    if (isTeaching) {
      if (push > 0) {
        arrow(context, bx, cy, tip, cy, palette.blue, 3.5, 11);
        drawRichText(context, `push ${push} N`, tip + 8, cy + 4, palette.blue, 11);
      }
      if (forces.friction > 0.05) {
        const end = bx - bw / 2 - forces.friction * ks - 6;
        arrow(context, bx, cy, end, cy, palette.pink, 3.5, 11);
        drawRichText(context, isNarrow ? `f ${fmt(forces.friction, 3)} N` : `friction ${fmt(forces.friction, 3)} N`, end - 8, cy + 4, palette.pink, 11, 'right');
      }
      arrow(context, bx, cy, bx, cy + verticalLength, palette.orange, 3, 10);
      drawRichText(context, `weight ${fmt(mass * GRAVITY, 3)} N`, bx, cy + verticalLength + 14, palette.orange, 10, 'center');
      arrow(context, bx, cy, bx, cy - verticalLength, palette.green, 3, 10);
      drawRichText(context, `support ${fmt(mass * GRAVITY, 3)} N`, bx, cy - verticalLength - 6, palette.green, 10, 'center');
    } else {
      if (push > 0) {
        examArrow(context, bx, cy, tip, cy);
        drawArrowLabel(context, 'F_push', bx, cy, 1, 0, tip - bx);
      }
      if (forces.friction > 0.05) {
        const length = bw / 2 + forces.friction * ks + 6;
        examArrow(context, bx, cy, bx - length, cy);
        drawArrowLabel(context, 'F_f', bx, cy, -1, 0, length);
      }
      examArrow(context, bx, cy, bx, cy + verticalLength);
      drawArrowLabel(context, 'F_g', bx, cy, 0, 1, verticalLength);
      examArrow(context, bx, cy, bx, cy - verticalLength);
      drawArrowLabel(context, 'F_N', bx, cy, 0, -1, verticalLength);
    }
    context.fillStyle = palette.ink;
    context.beginPath();
    context.arc(bx, cy, 4, 0, Math.PI * 2);
    context.fill();
    geometry.current = { cx: bx, cy, bw, bh, ks, tip };
    drawGrip(context, tip, cy);
    if (isTeaching) {
      drawRichText(context, 'drag the arrow tip to change the push · click the box to start or stop', width - 10, floor + 40, palette.muted, 9, 'right');

      const netY = floor + 84;
      drawRichText(context, 'NET FORCE', 10, netY - 10, palette.muted, 10);
      if (Math.abs(forces.net) > 0.05) {
        resultantArrow(context, 10, netY + 6, 10 + forces.net * ks + 4, netY + 6, palette.red, 4, 11);
        drawRichText(context, `${fmt(forces.net, 3)} N →`, 22 + forces.net * ks, netY + 10, palette.red, 11);
      } else drawRichText(context, '0 N: balanced, no acceleration', 10, netY + 10, palette.green, 11);
      if (state.speed > 0.05) {
        arrow(context, width - 150, 30, width - 150 + Math.min(130, state.speed * 6), 30, palette.violet, 2.5, 9);
        drawRichText(context, `v = ${fmt(state.speed, 3)} m s⁻¹`, width - 150, 22, palette.violet, 10);
      }
    }

    const graphTop = sceneHeight + 34;
    const speedPoints: Point[] = state.history.map(({ t, v }) => [t, v]);
    const accelerationPoints: Point[] = state.history.map(({ t, a }) => [t, a]);
    const maxSpeed = Math.max(2, ...state.history.map(({ v }) => v * 1.15));
    const maxAcceleration = Math.max(1, (push / mass) * 1.2);
    const graph = (x: number, y: number, w: number, h: number, points: Point[], yMax: number, label: string, color: string) => {
      context.save();
      context.beginPath();
      context.rect(x, y, w, h);
      context.clip();
      const area = { x, y, width: w, height: h };
      const range = { xMin: 0, xMax: RUN_SECONDS, yMin: 0, yMax };
      const { toX, toY } = isTeaching ? plotFrame(context, area, range, { y: label, formatY: (value) => fmt(value, 2) }) : examAxes(context, area, range, { y: label });
      path(context, points.map(([t, value]) => [t, Math.min(value, yMax)] as const), toX, toY, isTeaching ? color : EXAM_INK);
      context.restore();
    };
    if (isNarrow) {
      const graphHeight = (height - graphTop - 56) / 2;
      graph(46, graphTop, width - 60, graphHeight, speedPoints, maxSpeed, 'v (m s⁻¹)', palette.blue);
      graph(46, graphTop + graphHeight + 30, width - 60, graphHeight, accelerationPoints, maxAcceleration, 'a (m s⁻²)', palette.red);
    } else {
      const graphHeight = height - graphTop - 24;
      const middle = width / 2;
      graph(46, graphTop, middle - 60, graphHeight, speedPoints, maxSpeed, 'v (m s⁻¹)', palette.blue);
      graph(middle + 40, graphTop, width - middle - 54, graphHeight, accelerationPoints, maxAcceleration, 'a (m s⁻²)', palette.red);
    }
    if (isTeaching) drawRichText(context, `t (0 to ${RUN_SECONDS} s) →`, width - 14, height - 6, palette.muted, 10, 'right');
  };

  const pointerPoint = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();

    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo) return;
    const { x, y } = pointerPoint(event);
    if (Math.hypot(x - geo.tip, y - geo.cy) < 24) drag.current = 'push';
    else if (Math.abs(x - geo.cx) < geo.bw / 2 && Math.abs(y - geo.cy) < geo.bh / 2) drag.current = 'box';
    else return;
    moved.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo || !drag.current) return;
    moved.current = true;
    change(() => setPush(clamp(Math.round((pointerPoint(event).x - geo.cx - geo.bw / 2 - 6) / geo.ks), 0, MAX_PUSH)));
  };

  const onPointerUp = () => {
    if (drag.current === 'box' && !moved.current) {
      if (run.current.isRunning) reset();
      else start();
    }
    drag.current = null;
  };

  const hud = state.isRunning ? `PUSHING · t = ${state.time.toFixed(1)} s` : state.time >= RUN_SECONDS ? 'FINISHED' : 'READY';

  return (
    <div>
      <SegmentedControl label="Surface" value={surface} options={SURFACES} onChange={(next) => change(() => setSurface(next))} />
      <SimulationCanvas
        label="A box pushed along a floor with its force arrows, and graphs of velocity and acceleration against time"
        height={{ wide: 460, narrow: 640 }}
        isPaused={!state.isRunning}
        onDraw={draw}
        onAdvance={advance}
        onReadout={refresh}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
      />
      <ControlBar>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>{hud}</Typography>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <SliderControl label="Push force" value={push} text={`${push} N`} min={0} max={MAX_PUSH} step={1} onChange={(next) => change(() => setPush(next))} />
        <SliderControl label="Mass of the box" value={mass} text={`${mass} kg`} min={1} max={20} step={1} onChange={(next) => change(() => setMass(next))} />
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={start}>PUSH</Button>
          <Button variant="outlined" onClick={reset}>Reset</Button>
        </div>
        <Readout>
          Net force <strong>{fmt(forces.net, 3)} N</strong> · Acceleration <strong>{fmt(acceleration, 3)} m s⁻²</strong> · Friction <strong>{fmt(forces.friction, 3)} N</strong> · Speed{' '}
          <strong>{fmt(state.speed, 3)} m s⁻¹</strong>
        </Readout>
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{newtonNote(mass, push, surface, state.speed, forces.friction, forces.net)}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
