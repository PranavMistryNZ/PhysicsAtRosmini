import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { clamp, pointerOnCanvas } from './canvasKit';
import { pulseDuration, pulseReadings, ropeEndX, ropeHeight, type PulseMode, type Rope } from './pulsesMaths';

const BOUNDARY_GRAB_PX = 16;
const SOURCE_GRAB_PX = 20;
const DRAG_START_PX = 4;
const SIDE_MARGIN = 0.04;
const ROPE_PX = 3;

type Settings = { readonly mode: PulseMode; readonly ratio: number; readonly height: number; readonly start: number; readonly boundary: number };
type Layout = { readonly width: number; readonly centreY: number };
type Grab = { readonly kind: 'boundary' | 'start' | 'rope'; readonly x: number; readonly y: number; moved: boolean };
type Run = { seconds: number; isRunning: boolean };

const ropeOf = (settings: Settings, width: number): Rope => ({ mode: settings.mode, width, start: settings.start, boundary: settings.boundary, ratio: settings.ratio });

const stroke = (context: CanvasRenderingContext2D, rope: Rope, from: number, to: number, centreY: number, amplitude: number, seconds: number, thickness: number, color: string) => {
  context.strokeStyle = color;
  context.lineWidth = thickness;
  context.lineJoin = 'round';
  context.setLineDash([]);
  context.beginPath();
  for (let x = from; x <= to; x += 2) {
    const y = centreY - amplitude * ropeHeight(rope, x, seconds);
    if (x === from) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.stroke();
};

const drawRope = ({ context, width, height }: CanvasFrame, settings: Settings, run: Run, layout: { current: Layout | undefined }) => {
  clear(context, width, height);
  const rope = ropeOf(settings, width);
  const centreY = height / 2;
  const left = width * SIDE_MARGIN;
  const end = ropeEndX(rope);
  const amplitude = settings.height * height * 0.2;
  const boundary = settings.boundary * width;
  const start = settings.start * width;
  layout.current = { width, centreY };

  if (settings.mode === 'bnd') {
    // A slower rope is heavier (mass per metre goes as 1/v²), so it is drawn thicker; a faster one thinner.
    const thickness = clamp(ROPE_PX / settings.ratio ** 1.5, 1.5, 14);
    const rightRope = settings.ratio < 1 ? 'heavier rope' : settings.ratio > 1 ? 'lighter rope' : 'same rope';
    stroke(context, rope, left, boundary, centreY, amplitude, run.seconds, ROPE_PX, palette.ink);
    stroke(context, rope, boundary, end, centreY, amplitude, run.seconds, thickness, palette.pink);
    line(context, boundary, 10, boundary, height - 10, palette.orange, 1.5, [5, 5]);
    drawGrip(context, boundary, centreY - height * 0.3);
    drawRichText(context, 'rope 1 · speed v₁', left, 18, palette.ink, 11);
    drawRichText(context, `${rightRope} · speed ${fmt(settings.ratio, 2)} v₁`, end, 18, palette.pink, 11, 'right');
  } else {
    stroke(context, rope, left, end, centreY, amplitude, run.seconds, ROPE_PX, palette.ink);
    if (settings.mode === 'fixed') {
      context.fillStyle = palette.axis;
      context.fillRect(end, centreY - 40, 8, 80);
    } else {
      context.strokeStyle = palette.muted;
      context.lineWidth = 2;
      context.beginPath();
      context.arc(end + 4, centreY, 6, 0, 2 * Math.PI);
      context.stroke();
    }
    drawGrip(context, start, centreY);
    drawRichText(context, 'rope', left, 18, palette.muted, 11);
  }
  drawRichText(context, run.isRunning ? 'pulse travelling…' : 'click the rope to send a pulse · drag ● to move the start', 12, height - 10, palette.muted, 9);
};

const MODES: readonly (readonly [PulseMode, string])[] = [
  ['fixed', 'Fixed end'],
  ['free', 'Free end'],
  ['bnd', 'Boundary between ropes'],
];

export const Pulses = () => {
  const [settings, setSettings] = useState<Settings>({ mode: 'fixed', ratio: 0.5, height: 0.8, start: 0.12, boundary: 0.5 });
  const run = useRef<Run>({ seconds: 0, isRunning: false });
  const layout = useRef<Layout>(undefined);
  const grab = useRef<Grab>(undefined);
  const update = (change: Partial<Settings>) => setSettings({ ...settings, ...change });
  const stop = () => (run.current = { seconds: 0, isRunning: false });
  const send = () => (run.current = { seconds: 0, isRunning: true });
  const readings = pulseReadings(settings.mode, settings.ratio);

  const advance = (delta: number) => {
    if (!run.current.isRunning || !layout.current) return;

    const duration = pulseDuration(ropeOf(settings, layout.current.width));
    run.current.seconds += delta;
    if (run.current.seconds > duration) run.current = { seconds: duration, isRunning: false };
  };

  const startGrab = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!layout.current) return;

    const [x, y] = pointerOnCanvas(event);
    const { width, centreY } = layout.current;
    const isBoundary = settings.mode === 'bnd' && Math.abs(x - settings.boundary * width) < BOUNDARY_GRAB_PX;
    const isStart = settings.mode !== 'bnd' && Math.hypot(x - settings.start * width, y - centreY) < SOURCE_GRAB_PX;

    grab.current = { kind: isBoundary ? 'boundary' : isStart ? 'start' : 'rope', x, y, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveGrab = (event: PointerEvent<HTMLCanvasElement>) => {
    const held = grab.current;
    if (!held || !layout.current) return;

    const [x, y] = pointerOnCanvas(event);
    if (Math.hypot(x - held.x, y - held.y) > DRAG_START_PX) held.moved = true;
    if (!held.moved) return;
    if (held.kind === 'boundary') update({ boundary: clamp(x / layout.current.width, 0.25, 0.75) });
    if (held.kind === 'start') update({ start: clamp(x / layout.current.width, SIDE_MARGIN, 0.45) });
  };

  const endGrab = () => {
    if (grab.current && !grab.current.moved && grab.current.kind === 'rope') send();
    grab.current = undefined;
  };

  return (
    <div>
      <SegmentedControl
        label="Boundary"
        value={settings.mode}
        options={MODES}
        onChange={(mode) => {
          stop();
          update({ mode });
        }}
      />
      <SimulationCanvas
        label="A pulse travelling along a rope, reflecting from an end or a boundary"
        height={{ wide: 340, narrow: 260 }}
        onAdvance={advance}
        onDraw={(frame) => drawRope(frame, settings, run.current, layout)}
        onPointerDown={startGrab}
        onPointerMove={moveGrab}
        onPointerUp={endGrab}
        onPointerCancel={endGrab}
      />
      <ControlBar>
        <SliderControl label="Speed in the right-hand rope (relative to the left)" value={settings.ratio * 100} text={`${fmt(settings.ratio, 2)} × v₁`} min={30} max={200} step={10} onChange={(percent) => update({ ratio: percent / 100 })} />
        <SliderControl label="Pulse height" value={settings.height} text={fmt(settings.height, 1)} min={0.4} max={1} step={0.1} onChange={(height) => update({ height })} />
        <div>
          <Button variant="contained" size="small" sx={{ mr: 1 }} onClick={send}>
            SEND PULSE
          </Button>
          <Button variant="outlined" size="small" onClick={stop}>
            Reset
          </Button>
        </div>
        <Readout>
          Phase change on reflection: <strong>{readings.phase}</strong>
          <br />
          Reflected amplitude (ratio): <strong>{fmt(readings.reflected, 2)}</strong>
          <br />
          Transmitted amplitude (ratio): <strong>{readings.transmitted === undefined ? '–' : fmt(readings.transmitted, 2)}</strong>
          <br />
          Speed on the right: <strong>{readings.speed ?? `${fmt(settings.ratio, 2)} × v₁`}</strong>
          <Typography variant="body2" sx={{ mt: 1 }}>
            {readings.note}
          </Typography>
        </Readout>
      </ControlBar>
    </div>
  );
};
