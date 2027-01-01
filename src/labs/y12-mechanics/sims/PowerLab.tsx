import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line, plotFrame } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { EXAM_INK, examArrow, LABEL_GAP_PX, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { lapseOf, liftFigures, liftHud, liftNote, type LiftSettings } from './powerMaths';
import { clamp, GRAVITY } from './signed';

const NARROW_CANVAS = 640;
const HANDLE_RADIUS = 24;
const DRAG_THRESHOLD = 4;
const MIN_HEIGHT = 1;
const MAX_HEIGHT = 10;
const BAR_ROWS = 3;

type Area = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };

/** Exam-paper axes from zero, with no grid: thin ink lines and a labelled quantity and unit. */
const examAxes = (context: CanvasRenderingContext2D, { x, y, width, height }: Area, xMax: number, yMax: number, labels: { readonly y: string; readonly x: string }) => {
  line(context, x, y + height, x + width, y + height, EXAM_INK, STROKE_PX);
  line(context, x, y, x, y + height, EXAM_INK, STROKE_PX);
  drawRichText(context, labels.y, x + 4, y + 12, EXAM_INK, 12);
  drawRichText(context, labels.x, x + width - 3, y + height - 5, EXAM_INK, 10, 'right');

  return { toX: (value: number) => x + (value / xMax) * width, toY: (value: number) => y + (1 - value / yMax) * height };
};

export const PowerLab = () => {
  const [mass, setMass] = useState(50);
  const [height, setHeight] = useState(5);
  const [power, setPower] = useState(500);
  const [efficiency, setEfficiency] = useState(60);
  const [isTeaching, setIsTeaching] = useState(true);
  const settings: LiftSettings = { mass, height, power, efficiency };
  const latest = useRef(settings);
  latest.current = settings;
  const clock = useRef({ elapsed: 0, isRunning: false });
  const [, tick] = useState(0);
  const geometry = useRef<{ handleX: number; handleY: number; ground: number; perMetre: number; loadX: number; loadY: number; loadWidth: number } | null>(null);
  const drag = useRef<{ kind: 'handle' | 'load'; startX: number; startY: number; moved: boolean } | null>(null);

  const stop = () => {
    clock.current = { elapsed: 0, isRunning: false };
    tick((count) => count + 1);
  };
  const advance = (dt: number) => {
    const state = clock.current;
    const f = liftFigures(latest.current);
    state.elapsed = Math.min(f.time, state.elapsed + dt * lapseOf(f.time));
    if (state.elapsed >= f.time) state.isRunning = false;
  };

  const draw = ({ context, width, height: canvasHeight }: CanvasFrame) => {
    const p = latest.current;
    const f = liftFigures(p);
    const { elapsed } = clock.current;
    const done = elapsed / f.time;
    clear(context, width, canvasHeight);
    const isNarrow = width < NARROW_CANVAS;
    const craneX = isNarrow ? width * 0.2 : width * 0.12;
    const topY = 48;
    const ground = isNarrow ? canvasHeight * 0.36 : canvasHeight - 34;
    const perMetre = (ground - topY - 50) / 10;
    const groundWidth = isNarrow ? width * 0.4 : width * 0.3;
    if (isTeaching) {
      context.fillStyle = palette.grid;
      context.fillRect(10, ground, groundWidth, 20);
    } else line(context, 10, ground, 10 + groundWidth, ground, EXAM_INK, STROKE_PX);
    context.strokeStyle = isTeaching ? palette.axis : EXAM_INK;
    context.lineWidth = isTeaching ? 4 : STROKE_PX;
    context.beginPath();
    context.moveTo(craneX, ground);
    context.lineTo(craneX, topY);
    context.lineTo(craneX + 60, topY);
    context.stroke();
    context.fillStyle = palette.background;
    context.strokeStyle = isTeaching ? palette.muted : EXAM_INK;
    context.lineWidth = isTeaching ? 2 : STROKE_PX;
    context.fillRect(craneX + 48, topY - 2, 24, 18);
    context.strokeRect(craneX + 48, topY - 2, 24, 18);
    drawRichText(context, 'M', craneX + 60, topY + 11, isTeaching ? palette.orange : EXAM_INK, 10, 'center');
    const loadY = ground - 24 - p.height * perMetre * done;
    line(context, craneX + 60, topY + 16, craneX + 60, loadY, isTeaching ? palette.muted : EXAM_INK, isTeaching ? 1.5 : STROKE_PX);
    const loadWidth = 24 + p.mass * 0.12;
    context.fillStyle = palette.background;
    context.fillRect(craneX + 60 - loadWidth / 2, loadY, loadWidth, 24);
    context.strokeRect(craneX + 60 - loadWidth / 2, loadY, loadWidth, 24);
    drawRichText(context, `${p.mass} kg`, craneX + 60, loadY + 16, palette.ink, 10, 'center');
    const heightInk = isTeaching ? palette.pink : EXAM_INK;
    line(context, craneX + 100, ground - 24, craneX + 100, ground - 24 - p.height * perMetre, heightInk, 1, [4, 4]);
    drawRichText(context, `h = ${p.height} m`, craneX + 106, ground - 30, heightInk, 10);
    if (isTeaching) {
      arrow(context, craneX + 60, loadY - 6, craneX + 60, loadY - 50, palette.cyan, 3, 10);
      drawRichText(context, `F = ${fmt(p.mass * GRAVITY, 3)} N`, craneX + 52, loadY - 30, palette.cyan, 10, 'right');
    } else {
      examArrow(context, craneX + 60, loadY - 6, craneX + 60, loadY - 50);
      drawRichText(context, 'F', craneX + 60 - LABEL_GAP_PX, loadY - 30, EXAM_INK, 12, 'right');
    }
    geometry.current = { handleX: craneX + 100, handleY: ground - 24 - p.height * perMetre, ground, perMetre, loadX: craneX + 60, loadY, loadWidth };
    drawGrip(context, geometry.current.handleX, geometry.current.handleY);
    drawRichText(context, 'drag ● to set the height · click the load to lift', 12, ground + 14, isTeaching ? palette.muted : EXAM_INK, 9);

    const barsLeft = isNarrow ? 16 : width * 0.34;
    const barsTop = isNarrow ? ground + 40 : 34;
    const barsWidth = isNarrow ? width - 32 : width * 0.3;
    const barsHeight = isNarrow ? 120 : canvasHeight * 0.42;
    const barsMax = f.supplied * 1.05;
    const bars = isTeaching ?  [['energy supplied', f.supplied * done, palette.orange], ['gravitational Ep gained', f.work * done, palette.green], ['wasted (heat, sound)', f.waste * done, palette.red]] as const : [];
    bars.forEach(([label, value, color], i) => {
      const y = barsTop + (i * barsHeight) / BAR_ROWS;
      const rowHeight = barsHeight / BAR_ROWS - 12;
      context.fillStyle = palette.grid;
      context.fillRect(barsLeft, y, barsWidth, rowHeight);
      context.fillStyle = color;
      context.fillRect(barsLeft, y, (barsWidth * value) / barsMax, rowHeight);
      drawRichText(context, label, barsLeft, y - 3, palette.ink, 10);
      drawRichText(context, `${fmt(value, 3)} J`, barsLeft + barsWidth - 4, y + rowHeight - 5, palette.ink, 10, 'right');
    });

    const graphX = isNarrow ? 50 : barsLeft + (isTeaching ? barsWidth : 0) + 52;
    const graphY = isNarrow ? barsTop + (isTeaching ? barsHeight + 34 : 0) : 34;
    const graphArea = { x: graphX, y: graphY, width: width - 14 - graphX, height: (isNarrow ? canvasHeight - 22 : canvasHeight - 34) - graphY };
    const { toX, toY } = isTeaching
      ? plotFrame(context, graphArea, { xMin: 0, xMax: f.time, yMin: 0, yMax: barsMax }, { y: 'energy (J)', x: 't (s)' })
      : examAxes(context, graphArea, f.time, barsMax, { y: 'energy (J)', x: 't (s)' });
    line(context, toX(0), toY(0), toX(f.time), toY(f.supplied), isTeaching ? palette.orange : EXAM_INK, isTeaching ? 2.5 : STROKE_PX);
    line(context, toX(0), toY(0), toX(f.time), toY(f.work), isTeaching ? palette.green : EXAM_INK, isTeaching ? 2.5 : STROKE_PX);
    if (!isTeaching) {
      drawRichText(context, 'supplied', toX(f.time) - 6, toY(f.supplied) + 16, EXAM_INK, 11, 'right');
      drawRichText(context, 'useful', toX(f.time) - 6, toY(f.work) + 16, EXAM_INK, 11, 'right');

      return;
    }
    line(context, toX(f.time), toY(f.work), toX(f.time), toY(f.supplied), palette.red, 1, [4, 4]);
    drawRichText(context, `supplied: gradient = ${fmt(p.power, 3)} W`, graphX + 8, graphY + 16, palette.orange, 10);
    drawRichText(context, `useful: gradient = ${fmt(f.useful, 3)} W`, width - 20, graphY + (isNarrow ? canvasHeight - 22 : canvasHeight - 34) - graphY - 8, palette.green, 10, 'right');
    if (elapsed > 0) {
      context.fillStyle = palette.ink;
      [f.supplied * done, f.work * done].forEach((energy) => {
        context.beginPath();
        context.arc(toX(elapsed), toY(energy), 4, 0, Math.PI * 2);
        context.fill();
      });
    }
    drawRichText(context, liftHud(elapsed, clock.current.isRunning), 12, 16, palette.muted, 10);
  };

  const change = (set: (next: number) => void) => (next: number) => {
    set(next);
    stop();
  };
  const lift = () => {
    clock.current = { elapsed: 0, isRunning: true };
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
    if (Math.hypot(point.x - geo.handleX, point.y - geo.handleY) < HANDLE_RADIUS) drag.current = { kind: 'handle', startX: point.x, startY: point.y, moved: false };
    else if (Math.abs(point.x - geo.loadX) < geo.loadWidth / 2 + 8 && point.y > geo.loadY - 8 && point.y < geo.loadY + 32) drag.current = { kind: 'load', startX: point.x, startY: point.y, moved: false };
    else return;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    const state = drag.current;
    if (!geo || !state) return;
    const point = pointerPoint(event);
    if (Math.hypot(point.x - state.startX, point.y - state.startY) > DRAG_THRESHOLD) state.moved = true;
    if (state.moved && state.kind === 'handle') change(setHeight)(clamp(Math.round((geo.ground - 24 - point.y) / geo.perMetre), MIN_HEIGHT, MAX_HEIGHT));
  };
  const onPointerUp = () => {
    const state = drag.current;
    drag.current = null;
    if (state?.kind !== 'load' || state.moved) return;
    if (clock.current.isRunning || clock.current.elapsed > 0) stop();
    else lift();
  };
  const figures = liftFigures(settings);

  return (
    <div>
      <SimulationCanvas
        label="A motor lifting a load on a rope, with bars for energy supplied, gained and wasted, and an energy against time graph"
        height={{ wide: 460, narrow: 640 }}
        isPaused={!clock.current.isRunning}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => tick((count) => count + 1)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
      />
      <ControlBar>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <SliderControl label="Mass of the load" value={mass} text={`${mass} kg`} min={10} max={200} step={10} onChange={change(setMass)} />
        <SliderControl label="Height lifted" value={height} text={`${height} m`} min={1} max={10} step={1} onChange={change(setHeight)} />
        <SliderControl label="Power supplied to the motor" value={power} text={`${power} W`} min={100} max={2000} step={50} onChange={change(setPower)} />
        <SliderControl label="Efficiency of the motor" value={efficiency} text={`${efficiency} %`} min={20} max={100} step={5} onChange={change(setEfficiency)} />
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
          <Button variant="contained" onClick={lift}>LIFT</Button>
          <Button variant="outlined" onClick={stop}>Reset</Button>
        </div>
        <Readout>
          Work done on the load <strong>{fmt(figures.work, 3)} J</strong> · Useful power <strong>{fmt(figures.useful, 3)} W</strong> · Time taken <strong>{fmt(figures.time, 3)} s</strong> · Energy wasted <strong>{fmt(figures.waste, 3)} J</strong>
        </Readout>
        <Typography role="status" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{liftNote(settings)}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
