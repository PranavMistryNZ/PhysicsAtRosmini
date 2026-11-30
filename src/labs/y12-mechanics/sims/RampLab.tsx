import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { rampForces, rampNote, SLOPE_LENGTH } from './rampMaths';
import { clamp } from './signed';

const WEIGHT_PIXELS = 100;
const MAX_ANGLE = 60;
const BLOCK_SIZE = 40;

type Run = { distance: number; speed: number; isRunning: boolean };
type Geometry = { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number; readonly px: number; readonly py: number };

export const RampLab = () => {
  const [angle, setAngle] = useState(30);
  const [mass, setMass] = useState(4);
  const [friction, setFriction] = useState(0.2);
  const [showComponents, setShowComponents] = useState(true);
  const [, setTick] = useState(0);
  const run = useRef<Run>({ distance: 0, speed: 0, isRunning: false });
  const geometry = useRef<Geometry | null>(null);
  const drag = useRef<'top' | 'block' | null>(null);
  const moved = useRef(false);
  const forces = rampForces(mass, angle, friction);
  const refresh = () => setTick((tick) => tick + 1);

  const reset = () => {
    run.current = { distance: 0, speed: 0, isRunning: false };
    refresh();
  };
  const release = () => {
    run.current = { distance: 0, speed: 0, isRunning: true };
    refresh();
  };
  const change = (apply: () => void) => {
    apply();
    reset();
  };

  const advance = (dt: number) => {
    const state = run.current;
    if (!forces.slides) {
      state.isRunning = false;
      return;
    }
    state.speed += forces.acceleration * dt;
    state.distance = Math.min(SLOPE_LENGTH, state.distance + state.speed * dt);
    if (state.distance >= SLOPE_LENGTH) state.isRunning = false;
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const { angle: theta, weight, along, into, friction: held, slides } = forces;
    const isNarrow = width < NARROW_WIDTH_PX;
    const slopePixels = Math.min((width * (isNarrow ? 0.8 : 0.5)) / Math.max(Math.cos(theta), 0.5), (height * 0.5) / Math.max(Math.sin(theta), 0.25));
    const dx = Math.cos(theta);
    const dy = Math.sin(theta);
    const x0 = Math.max(44, width * 0.1);
    const y0 = height - 110 - slopePixels * dy;
    const x1 = x0 + slopePixels * dx;
    const y1 = y0 + slopePixels * dy;

    context.fillStyle = palette.grid;
    context.strokeStyle = palette.axis;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x0, y0);
    context.lineTo(x1, y1);
    context.lineTo(x0, y1);
    context.closePath();
    context.fill();
    context.stroke();
    line(context, x0 - 10, y1, x1 + 30, y1, palette.axis, 1);
    context.strokeStyle = palette.muted;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(x1, y1, 34, Math.PI, Math.PI + theta);
    context.stroke();
    drawRichText(context, `θ = ${angle}°`, x1 - 96, y1 - 7, palette.ink, 11);

    const nx = Math.sin(theta);
    const ny = -Math.cos(theta);
    const along0 = (0.14 + (0.5 * run.current.distance) / SLOPE_LENGTH) * slopePixels;
    const px = x0 + dx * along0 + (nx * BLOCK_SIZE) / 2;
    const py = y0 + dy * along0 + (ny * BLOCK_SIZE) / 2;
    context.save();
    context.translate(px, py);
    context.rotate(theta);
    context.fillStyle = palette.background;
    context.strokeStyle = palette.ink;
    context.lineWidth = 2;
    context.fillRect(-BLOCK_SIZE / 2, -BLOCK_SIZE / 2, BLOCK_SIZE, BLOCK_SIZE);
    context.strokeRect(-BLOCK_SIZE / 2, -BLOCK_SIZE / 2, BLOCK_SIZE, BLOCK_SIZE);
    context.restore();
    geometry.current = { x0, y0, x1, y1, px, py };
    drawGrip(context, x0, y0);
    drawRichText(context, 'drag the top corner ● to tilt the ramp · click the block to release it', 14, height - 10, palette.muted, 9);

    const ks = WEIGHT_PIXELS / weight;
    arrow(context, px, py, px, py + weight * ks, palette.orange, 3.5, 11);
    drawRichText(context, `mg ${fmt(weight, 3)} N`, px + 6, py + weight * ks + 14, palette.orange, 11);
    arrow(context, px, py, px + nx * into * ks, py + ny * into * ks, palette.green, 3.5, 11);
    drawRichText(context, `N ${fmt(into, 3)} N`, px + nx * into * ks + 6, py + ny * into * ks - 4, palette.green, 11);
    if (held > 0.05) {
      arrow(context, px, py, px - dx * held * ks, py - dy * held * ks, palette.pink, 3.5, 11);
      const labelX = px - dx * held * ks - 6;
      const fits = labelX > 120;
      drawRichText(context, `friction ${fmt(held, 3)} N`, fits ? labelX : 4, py - dy * held * ks - 22, palette.pink, 11, fits ? 'right' : 'left');
    }
    if (showComponents) {
      context.save();
      context.globalAlpha = 0.65;
      arrow(context, px, py, px + dx * along * ks, py + dy * along * ks, palette.orange, 2.5, 9);
      arrow(context, px, py, px - nx * into * ks, py - ny * into * ks, palette.orange, 2.5, 9);
      context.restore();
      drawRichText(context, 'mg sin θ', px + dx * along * ks + 6, py + dy * along * ks + 4, palette.orange, 10);
      const labelX = px - nx * into * ks - 8;
      const fits = labelX > 60;
      drawRichText(context, 'mg cos θ', fits ? labelX : px - nx * into * ks + 10, py - ny * into * ks + (fits ? 4 : 16), palette.orange, 10, fits ? 'right' : 'left');
    }
    if (!isNarrow) {
      const tx = width * 0.8;
      const ty = height * 0.2;
      const kk = Math.min(1.6, (height * 0.55) / 100) * ks;
      drawRichText(context, 'COMPONENTS OF THE WEIGHT', tx - 90, ty - 14, palette.muted, 10);
      const ax = tx + dx * along * kk;
      const ay = ty + dy * along * kk;
      context.save();
      context.globalAlpha = 0.65;
      arrow(context, tx, ty, ax, ay, palette.orange, 2.5, 9);
      arrow(context, ax, ay, tx, ty + weight * kk, palette.orange, 2.5, 9);
      context.restore();
      arrow(context, tx, ty, tx, ty + weight * kk, palette.orange, 3.5, 11);
      drawRichText(context, `mg sin θ = ${fmt(along, 3)} N`, ax + 8, ay - 4, palette.orange, 10);
      drawRichText(context, `mg cos θ = ${fmt(into, 3)} N`, (ax + tx) / 2 + 12, (ay + ty + weight * kk) / 2 + 12, palette.orange, 10);
      drawRichText(context, `mg = ${fmt(weight, 3)} N`, tx - 8, ty + (weight * kk) / 2, palette.orange, 10, 'right');
      context.strokeStyle = palette.muted;
      context.lineWidth = 1.2;
      context.beginPath();
      context.arc(tx, ty + weight * kk, 26, -Math.PI / 2, -Math.PI / 2 + theta);
      context.stroke();
      drawRichText(context, 'θ', tx + 8, ty + weight * kk - 32, palette.ink, 11);
    }
    drawRichText(context, slides ? `SLIDING · v = ${fmt(run.current.speed, 3)} m s⁻¹` : 'STAYS PUT: friction can hold it', 14, 22, slides ? palette.red : palette.green, 12);
  };

  const pointerPoint = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();

    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo) return;
    const { x, y } = pointerPoint(event);
    if (Math.hypot(x - geo.x0, y - geo.y0) < 26) drag.current = 'top';
    else if (Math.hypot(x - geo.px, y - geo.py) < 30) drag.current = 'block';
    else return;
    moved.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo || !drag.current) return;
    moved.current = true;
    if (drag.current !== 'top') return;
    const { x, y } = pointerPoint(event);
    change(() => setAngle(clamp(Math.round((Math.atan2(geo.y1 - y, geo.x1 - x) * 180) / Math.PI), 0, MAX_ANGLE)));
  };

  const onPointerUp = () => {
    if (drag.current === 'block' && !moved.current) {
      if (run.current.isRunning || run.current.distance > 0) reset();
      else release();
    }
    drag.current = null;
  };

  return (
    <div>
      <SimulationCanvas
        label="A block on a ramp with weight, support force, friction and the two components of the weight"
        height={{ wide: 460, narrow: 420 }}
        isPaused={!run.current.isRunning}
        onDraw={draw}
        onAdvance={advance}
        onReadout={refresh}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
      />
      <ControlBar>
        <SliderControl label="Angle of the slope" value={angle} text={`${angle}°`} min={0} max={MAX_ANGLE} step={1} onChange={(next) => change(() => setAngle(next))} />
        <SliderControl label="Mass" value={mass} text={`${mass} kg`} min={1} max={10} step={1} onChange={(next) => change(() => setMass(next))} />
        <SliderControl label="Friction coefficient, μ" value={friction} text={friction.toFixed(2)} min={0} max={0.8} step={0.05} onChange={(next) => change(() => setFriction(next))} />
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={release}>RELEASE</Button>
          <Button variant="outlined" onClick={reset}>Reset</Button>
          <ToggleButton size="small" value="components" selected={showComponents} onChange={() => setShowComponents((shown) => !shown)}>
            Show components
          </ToggleButton>
        </div>
        <Readout>
          Net force down slope <strong>{fmt(forces.net, 3)} N</strong> · Acceleration <strong>{fmt(forces.acceleration, 3)} m s⁻²</strong> · Along slope, mg sin θ <strong>{fmt(forces.along, 3)} N</strong> · Into slope, mg cos θ{' '}
          <strong>{fmt(forces.into, 3)} N</strong> · Friction <strong>{fmt(forces.friction, 3)} N</strong>
        </Readout>
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{rampNote(forces)}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
