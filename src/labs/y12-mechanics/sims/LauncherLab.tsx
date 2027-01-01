import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { advanceLaunch, energiesAt, FLAT_LENGTH, GRAPH_SECONDS, launcherHud, launcherNote, launchSpeed, newLaunch, predictedHeight, RAMP_ANGLE, storedEnergy, type LauncherSettings } from './launcherMaths';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { dimensionLine, EXAM_INK, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { clamp } from './signed';

type Surface = 'smooth' | 'rough';
const SURFACES: [Surface, string][] = [['smooth', 'Smooth (no friction)'], ['rough', 'Rough (friction)']];
const NARROW_CANVAS = 640;
const COILS = 12;
const DRAG_THRESHOLD = 4;
const MIN_COMPRESSION = 0.05;
const MAX_COMPRESSION = 0.25;
/** Room under the floor for the distance line when the energy bars are not drawn. */
const EXAM_FLOOR_MARGIN_PX = 44;

export const LauncherLab = () => {
  const [k, setK] = useState(120);
  const [x, setX] = useState(0.15);
  const [m, setM] = useState(0.3);
  const [surface, setSurface] = useState<Surface>('smooth');
  const [isTeaching, setIsTeaching] = useState(true);
  const tone = (color: string) => (isTeaching ? color : EXAM_INK);
  const weight = (teachingPx: number) => (isTeaching ? teachingPx : STROKE_PX);
  const settings: LauncherSettings = { k, x, m, isRough: surface === 'rough' };
  const launch = useRef(newLaunch(x));
  const latest = useRef(settings);
  latest.current = settings;
  const [, tick] = useState(0);
  const current = launch.current;
  const geometry = useRef<{ originX: number; scale: number; ballX: number; ballY: number; radius: number } | null>(null);
  const drag = useRef<{ startX: number; startY: number; moved: boolean } | null>(null);

  const reset = (nextX: number) => {
    launch.current = newLaunch(nextX);
    tick((count) => count + 1);
  };

  const fire = () => {
    launch.current = newLaunch(x);
    launch.current.isRunning = true;
    tick((count) => count + 1);
  };
  const pointerPoint = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();

    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo) return;
    const point = pointerPoint(event);
    if (Math.hypot(point.x - geo.ballX, point.y - geo.ballY) >= geo.radius + 16) return;
    drag.current = { startX: point.x, startY: point.y, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    const state = drag.current;
    if (!geo || !state) return;
    const point = pointerPoint(event);
    if (Math.hypot(point.x - state.startX, point.y - state.startY) > DRAG_THRESHOLD) state.moved = true;
    if (!state.moved) return;
    const next = clamp(Math.round(((geo.originX - point.x) / geo.scale) * 100) / 100, MIN_COMPRESSION, MAX_COMPRESSION);
    setX(next);
    reset(next);
  };
  const onPointerUp = () => {
    if (!drag.current) return;
    drag.current = null;
    if (launch.current.isRunning) reset(x);
    else fire();
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    const state = launch.current;
    const p = latest.current;
    const energy0 = storedEnergy(p);
    const hPred = predictedHeight(p);
    clear(context, width, height);
    const isNarrow = width < NARROW_CANVAS;
    const sceneHeight = !isTeaching ? height : isNarrow ? height * 0.46 : height * 0.55;
    const wallX = 18;
    const rise = Math.max(0.45, hPred * 1.25);
    const extent = 0.3 + FLAT_LENGTH + rise / Math.tan(RAMP_ANGLE) + 0.1;
    const scale = Math.min((width - 36) / extent, (sceneHeight - 56) / rise);
    const floor = sceneHeight - (isTeaching ? 14 : EXAM_FLOOR_MARGIN_PX);
    const wx = (metres: number) => wallX + (metres + 0.3) * scale;
    const rampEnd = (width - wx(FLAT_LENGTH)) / (scale * Math.cos(RAMP_ANGLE));
    const at = (s: number): [number, number] => (s <= FLAT_LENGTH ? [wx(s), floor] : [wx(FLAT_LENGTH + (s - FLAT_LENGTH) * Math.cos(RAMP_ANGLE)), floor - (s - FLAT_LENGTH) * Math.sin(RAMP_ANGLE) * scale]);
    const [endX, endY] = at(FLAT_LENGTH + rampEnd);

    if (isTeaching) {
      context.fillStyle = palette.grid;
      context.beginPath();
      context.moveTo(wx(-0.3), floor);
      context.lineTo(wx(FLAT_LENGTH), floor);
      context.lineTo(endX, endY);
      context.lineTo(endX, floor + 12);
      context.lineTo(wx(-0.3), floor + 12);
      context.closePath();
      context.fill();
    }
    context.strokeStyle = tone(p.isRough ? palette.red : palette.axis);
    context.lineWidth = weight(3);
    context.beginPath();
    context.moveTo(wx(-0.3), floor);
    context.lineTo(wx(FLAT_LENGTH), floor);
    context.lineTo(endX, endY);
    context.stroke();
    context.fillStyle = tone(palette.muted);
    context.fillRect(wallX - 6, floor - 40, 6, 40);

    const [bx, by] = at(state.s);
    const radius = 9 + p.m * 8;
    const nx = state.s <= FLAT_LENGTH ? 0 : -Math.sin(RAMP_ANGLE);
    const ny = state.s <= FLAT_LENGTH ? -1 : -Math.cos(RAMP_ANGLE);
    const isCompressed = state.s < 0 || (!state.isRunning && state.t === 0);
    context.strokeStyle = tone(palette.muted);
    context.lineWidth = weight(2);
    context.beginPath();
    context.moveTo(wallX, floor - radius);
    if (isCompressed) {
      const end = bx - radius;
      for (let i = 1; i <= COILS; i++) context.lineTo(wallX + ((end - wallX) * i) / COILS, floor - radius + (i < COILS ? (i % 2 ? -8 : 8) : 0));
    } else {
      context.lineTo(wx(0) - radius, floor - radius);
    }
    context.stroke();
    context.fillStyle = palette.orange;
    context.strokeStyle = tone(palette.muted);
    context.beginPath();
    context.arc(bx + nx * radius, by + ny * radius, radius, 0, Math.PI * 2);
    if (isTeaching) context.fill();
    context.stroke();
    geometry.current = { originX: wx(0), scale, ballX: bx + nx * radius, ballY: by + ny * radius, radius };
    if (!state.isRunning && state.t === 0) drawRichText(context, 'drag the ball back to compress the spring, then let go', wx(-0.3), floor - 52, tone(palette.muted), 9);
    drawRichText(context, p.isRough ? 'ROUGH FLOOR AND RAMP (friction)' : 'SMOOTH (no friction)', width - 12, 18, tone(p.isRough ? palette.red : palette.green), 11, 'right');

    if (!isTeaching) {
      dimensionLine(context, wx(0.2), wx(0.7), floor + 22, '0.5 m');
      return;
    }

    const highest = floor - state.maxHeight * scale;
    line(context, wx(FLAT_LENGTH), highest, width - 10, highest, palette.pink, 1, [4, 4]);
    if (state.maxHeight > 0.005) drawRichText(context, `highest point ${fmt(state.maxHeight, 3)} m`, width - 12, highest - 5, palette.pink, 10, 'right');
    line(context, wx(0.2), floor + 22, wx(0.7), floor + 22, palette.muted, 2);
    drawRichText(context, '0.5 m', wx(0.45), floor + 36, palette.muted, 9, 'center');

    const e = energiesAt(state, p);
    const top = sceneHeight + 56;
    const barsMax = energy0 * 1.02;
    const bars = [['spring Ep', e.spring, palette.violet], ['kinetic Ek', e.kinetic, palette.cyan], ['gravitational Ep', e.gravity, palette.green], ['heat (friction)', e.heat, palette.red]] as const;
    const barsWidth = isNarrow ? width - 32 : width * 0.34;
    const slot = (height - top - 12) / 4;
    bars.forEach(([label, value, color], i) => {
      const y = top + i * slot;
      const barHeight = slot - 14;
      context.fillStyle = palette.grid;
      context.fillRect(16, y, barsWidth, barHeight);
      context.fillStyle = color;
      context.fillRect(16, y, barsWidth * clamp(value / barsMax, 0, 1), barHeight);
      drawRichText(context, label, 16, y - 3, palette.ink, 10);
      drawRichText(context, `${fmt(value, 3)} J`, 16 + barsWidth - 4, y + barHeight - 4, palette.ink, 10, 'right');
    });
    if (!isNarrow) {
      const { toX, toY } = plotFrame(context, { x: 16 + barsWidth + 50, y: top, width: width - barsWidth - 80, height: height - top - 24 }, { xMin: 0, xMax: GRAPH_SECONDS, yMin: 0, yMax: barsMax }, { y: 'energy (J)', x: 't (0 to 14 s)', formatY: (value) => fmt(value, 2) });
      [palette.violet, palette.cyan, palette.green, palette.red].forEach((color, index) => path(context, state.history.map((q) => [q[0], q[index + 1] ?? 0]), toX, toY, color));
    }
    drawRichText(context, launcherHud(state), 12, 16, palette.muted, 10);
  };

  const control = (label: string, value: number, text: string, min: number, max: number, step: number, set: (next: number) => void, isX = false) => (
    <SliderControl
      label={label}
      value={value}
      text={text}
      min={min}
      max={max}
      step={step}
      onChange={(next) => {
        set(next);
        reset(isX ? next : x);
      }}
    />
  );

  return (
    <div>
      <SegmentedControl label="Surface" value={surface} options={SURFACES} onChange={(next) => { setSurface(next); reset(x); }} />
      <SimulationCanvas
        label="A ball launched by a compressed spring along a floor and up a ramp, with energy bars and an energy time graph"
        height={{ wide: 460, narrow: 520 }}
        isPaused={!current.isRunning}
        onDraw={draw}
        onAdvance={(dt) => advanceLaunch(launch.current, latest.current, dt)}
        onReadout={() => tick((count) => count + 1)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
      />
      <ControlBar>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        {control('Spring constant, k', k, `${k} N m⁻¹`, 40, 200, 10, setK)}
        {control('Compression, x', x, `${x.toFixed(2)} m`, 0.05, 0.25, 0.01, setX, true)}
        {control('Mass of the ball', m, `${m.toFixed(2)} kg`, 0.2, 1, 0.05, setM)}
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
          <Button variant="contained" onClick={fire}>FIRE</Button>
          <Button variant="outlined" onClick={() => reset(x)}>Reset</Button>
        </div>
        <Readout>
          Energy stored, ½kx² <strong>{fmt(storedEnergy(settings), 3)} J</strong> · Launch speed (no friction) <strong>{fmt(launchSpeed(settings), 3)} m s⁻¹</strong> · Predicted height (no friction) <strong>{fmt(predictedHeight(settings), 3)} m</strong> · Highest point reached{' '}
          <strong>{current.t > 0 ? `${fmt(current.maxHeight, 3)} m` : '–'}</strong>
        </Readout>
        <Typography role="status" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{launcherNote(settings)}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
