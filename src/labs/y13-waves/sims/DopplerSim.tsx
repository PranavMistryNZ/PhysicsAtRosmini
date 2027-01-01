import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear } from '../../../simulation/drawing';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText, drawRichTextOnBackdrop } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { clamp, dot, pointerOnCanvas } from './canvasKit';
import {
  AHEAD_LABEL,
  BEHIND_LABEL,
  EDGE_MARGIN,
  MAX_SPEED_FRACTION,
  SAME_LABEL,
  WAVE_SPEED_UNITS,
  circlePoint,
  circleVelocity,
  directionFromClick,
  dopplerWorking,
  emitPeriod,
  heardFrequency,
  speedTowards,
  type Direction,
  type Vector,
} from './dopplerMaths';
import { DopplerReadout, type Heard } from './DopplerReadout';

const SOURCE_COLOUR = '#f3a46c';
const NARROW_CANVAS = 600;
const MAX_STEP = 0.2;
const CIRCLE_RADIUS_RATIO = 0.3;
const GRAB_RADIUS = 16;
const CENTRE_SNAP_PX = 12;
const KEY_STEP = 0.02;
const OBSERVER_MARGIN = 0.04;
const SPEED_STEP = 5;
const INITIAL_FREQUENCY = 500;
const SOURCE_LABEL_OFFSET = 30;
const OBSERVER_LABEL_OFFSET = 14;

type Mode = 'line' | 'circle';
type Wavefront = { readonly position: Vector; readonly velocity: Vector; readonly time: number };
type Source = { x: number; angle: number; dir: Direction; emits: Wavefront[]; nextEmit: number; lastTime: number };
type Observer = { fx: number; fy: number; heard: Heard };
type Settings = { readonly frequency: number; readonly sourceSpeed: number; readonly soundSpeed: number; readonly mode: Mode };
type Shown = { readonly isMoving: boolean; readonly heard: readonly Heard[] };
type Size ={ readonly width: number; readonly height: number };

const MODE_OPTIONS = [
  ['line', 'Straight line'],
  ['circle', 'Circle'],
] as const;

const WASD_STEPS: Partial<Record<string, readonly [number, number]>> = { w: [0, -KEY_STEP], s: [0, KEY_STEP], a: [-KEY_STEP, 0], d: [KEY_STEP, 0] };
const DIRECTION_KEYS: Partial<Record<string, Direction>> = { ArrowLeft: -1, ArrowRight: 1, ' ': 0, ArrowDown: 0 };

const newSource = (): Source => ({ x: 0.5, angle: 0, dir: 0, emits: [], nextEmit: 0, lastTime: 0 });
const newObservers = (): Observer[] => [
  { fx: 0.82, fy: 0.5, heard: { frequency: INITIAL_FREQUENCY, towards: 0 } },
  { fx: 0.3, fy: 0.84, heard: { frequency: INITIAL_FREQUENCY, towards: 0 } },
];

/** Header text: bold-style title on one line, detail on the next when the picture is narrow. */
const drawSide = (context: CanvasRenderingContext2D, text: string, x: number, align: 'left' | 'right', isNarrow: boolean) => {
  const [title, detail] = text.split(' · ', 2).length === 2 ? [text.slice(0, text.indexOf(' · ')), text.slice(text.indexOf(' · ') + 3)] : [text, ''];
  if (!isNarrow || !detail) return drawRichText(context, text, x, 20, palette.ink, 12, align);

  drawRichText(context, title, x, 18, palette.ink, 12, align);
  drawRichText(context, detail, x, 33, palette.ink, 11, align);
};

/** The wavefront now passing the observer is the one whose radius best matches the distance; its source motion sets the pitch. */
const heardAt = (emits: readonly Wavefront[], observer: Vector, seconds: number, waveSpeed: number, settings: Settings): Heard => {
  const mismatch = (front: Wavefront) => Math.abs((seconds - front.time) * waveSpeed - Math.hypot(observer.x - front.position.x, observer.y - front.position.y));
  const arriving = emits.reduce<Wavefront | undefined>((best, front) => (best && mismatch(best) <= mismatch(front) ? best : front), undefined);
  if (!arriving) return { frequency: settings.frequency, towards: 0 };

  const { position, velocity } = arriving;

  return { frequency: heardFrequency(settings.frequency, settings.soundSpeed, velocity, position, observer), towards: speedTowards(velocity, position, observer) };
};

const drawArrow = (context: CanvasRenderingContext2D, from: Vector, unit: Vector) => {
  const tip = { x: from.x + unit.x * 36, y: from.y + unit.y * 36 };
  const base = { x: from.x + unit.x * 29, y: from.y + unit.y * 29 };

  context.strokeStyle = SOURCE_COLOUR;
  context.lineWidth = 2.5;
  context.beginPath();
  context.moveTo(from.x + unit.x * 14, from.y + unit.y * 14);
  context.lineTo(tip.x, tip.y);
  context.moveTo(base.x - unit.y * 6, base.y + unit.x * 6);
  context.lineTo(tip.x, tip.y);
  context.lineTo(base.x + unit.y * 6, base.y - unit.x * 6);
  context.stroke();
};

const drawDoppler = ({ context, width, height }: CanvasFrame, source: Source, observers: readonly Observer[], settings: Settings, seconds: number, activeObserver: number | undefined) => {
  const middle = height / 2;
  const scale = Math.min(width, height) / 5.5;
  const waveSpeed = WAVE_SPEED_UNITS * scale;
  const sourceSpeed = (settings.sourceSpeed / settings.soundSpeed) * waveSpeed;
  const isCircle = settings.mode === 'circle';
  const circleRadius = height * CIRCLE_RADIUS_RATIO;
  const centre = { x: width / 2, y: middle };
  const step = seconds - source.lastTime;
  const dt = step < 0 || step > MAX_STEP ? 0 : step;
  source.lastTime = seconds;

  if (isCircle) {
    source.angle += (sourceSpeed / circleRadius) * dt;
  } else if (source.dir && settings.sourceSpeed > 0) {
    source.x += (source.dir * sourceSpeed * dt) / width;
    const margin = EDGE_MARGIN / width;
    if (source.x < margin || source.x > 1 - margin) {
      source.x = clamp(source.x, margin, 1 - margin);
      source.dir = 0;
    }
  }

  const isMoving = settings.sourceSpeed > 0 && (isCircle || source.dir !== 0);
  const position = isCircle ? circlePoint(centre, circleRadius, source.angle) : { x: source.x * width, y: middle };
  const velocity = isCircle ? circleVelocity(settings.sourceSpeed, source.angle) : { x: source.dir * settings.sourceSpeed, y: 0 };

  source.nextEmit -= dt;
  while (source.nextEmit <= 0) {
    source.emits.push({ position, velocity: isMoving ? velocity : { x: 0, y: 0 }, time: seconds + source.nextEmit });
    source.nextEmit += emitPeriod(settings.frequency);
  }
  const maxRadius = Math.hypot(width, height) + 20;
  source.emits = source.emits.filter((front) => (seconds - front.time) * waveSpeed < maxRadius);

  clear(context, width, height);
  context.save();
  context.beginPath();
  context.rect(0, 0, width, height);
  context.clip();
  context.lineWidth = 1.5;
  context.strokeStyle = 'rgba(130,190,245,.65)';
  for (const front of source.emits) {
    const radius = (seconds - front.time) * waveSpeed;
    if (radius <= 0) continue;

    context.beginPath();
    context.arc(front.position.x, front.position.y, radius, 0, 2 * Math.PI);
    context.stroke();
  }
  context.restore();

  if (isCircle) {
    context.setLineDash([4, 6]);
    context.strokeStyle = palette.grey;
    context.lineWidth = 1;
    context.beginPath();
    context.arc(centre.x, centre.y, circleRadius, 0, 2 * Math.PI);
    context.stroke();
    context.setLineDash([]);
  }

  observers.forEach((observer, index) => {
    const at = { x: observer.fx * width, y: observer.fy * height };
    observer.heard = heardAt(source.emits, at, seconds, waveSpeed, settings);

    if (index === activeObserver) {
      context.strokeStyle = palette.ink;
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(at.x, at.y, GRAB_RADIUS, 0, 2 * Math.PI);
      context.stroke();
    }
    drawGrip(context, at.x, at.y);
    drawRichTextOnBackdrop(context, String(index + 1), at.x, at.y - OBSERVER_LABEL_OFFSET - 4, palette.ink, 12, palette.background, 'center');
  });

  dot(context, position.x, position.y, 9, SOURCE_COLOUR);
  if (isMoving) drawArrow(context, position, { x: velocity.x / settings.sourceSpeed, y: velocity.y / settings.sourceSpeed });
  drawRichTextOnBackdrop(context, 'SOURCE', position.x, position.y + SOURCE_LABEL_OFFSET, '#ffc8a0', 12, palette.background, 'center');

  const isNarrow = width < NARROW_CANVAS;
  if (isCircle) {
    drawRichTextOnBackdrop(context, 'Drag an observer to the centre of the circle', width / 2, 20, palette.ink, 12, palette.background, 'center');

    return;
  }

  const left = isMoving ? (source.dir > 0 ? BEHIND_LABEL : AHEAD_LABEL) : SAME_LABEL;
  const right = isMoving ? (source.dir > 0 ? AHEAD_LABEL : BEHIND_LABEL) : SAME_LABEL;
  drawSide(context, left, isNarrow ? 10 : 12, 'left', isNarrow);
  drawSide(context, right, width - (isNarrow ? 10 : 12), 'right', isNarrow);
  if (!isMoving) drawRichText(context, '◀ click left to move left   ·   click right to move right ▶', width / 2, height - 16, 'rgba(243,237,245,.75)', 13, 'center');
};

export const DopplerSim = () => {
  const [frequency, setFrequency] = useState(INITIAL_FREQUENCY);
  const [speedSetting, setSpeedSetting] = useState(90);
  const [soundSpeed, setSoundSpeed] = useState(340);
  const [mode, setMode] = useState<Mode>('line');
  const [shown, setShown] = useState<Shown>(() => ({ isMoving: false, heard: newObservers().map((observer) => observer.heard) }));
  const source = useRef(newSource());
  const observers = useRef(newObservers());
  const size = useRef<Size>({ width: 1, height: 1 });
  const seconds = useRef(0);
  const dragging = useRef<number | undefined>(undefined);
  const active = useRef(0);
  const isFocused = useRef(false);
  const maxSpeed = Math.floor((MAX_SPEED_FRACTION * soundSpeed) / SPEED_STEP) * SPEED_STEP;
  const sourceSpeed = Math.min(speedSetting, maxSpeed);
  const settings: Settings = { frequency, sourceSpeed, soundSpeed, mode };

  const changeMode = (next: Mode) => {
    source.current = newSource();
    setMode(next);
  };

  const place = (index: number, fx: number, fy: number) => {
    const observer = observers.current[index];
    if (!observer) return;

    const { width, height } = size.current;
    const isAtCentre = Math.hypot((fx - 0.5) * width, (fy - 0.5) * height) < CENTRE_SNAP_PX;
    observer.fx = isAtCentre ? 0.5 : clamp(fx, OBSERVER_MARGIN, 1 - OBSERVER_MARGIN);
    observer.fy = isAtCentre ? 0.5 : clamp(fy, OBSERVER_MARGIN, 1 - OBSERVER_MARGIN);
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerOnCanvas(event);
    const { width, height } = size.current;
    const grabbed = observers.current.findIndex((observer) => Math.hypot(observer.fx * width - x, observer.fy * height - y) < GRAB_RADIUS);

    if (grabbed >= 0) {
      dragging.current = grabbed;
      active.current = grabbed;
      event.currentTarget.setPointerCapture(event.pointerId);

      return;
    }
    if (mode === 'line') source.current.dir = directionFromClick(x, source.current.x * width);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (dragging.current === undefined) return;

    const [x, y] = pointerOnCanvas(event);
    place(dragging.current, x / size.current.width, y / size.current.height);
  };

  const stopDragging = () => {
    dragging.current = undefined;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const dir = DIRECTION_KEYS[event.key];
    const choice = Number(event.key) - 1;
    const nudge = WASD_STEPS[event.key.toLowerCase()];
    const observer = observers.current[active.current];

    if (dir !== undefined) source.current.dir = dir;
    else if (observers.current[choice]) active.current = choice;
    else if (nudge && observer) place(active.current, observer.fx + nudge[0], observer.fy + nudge[1]);
    else return;

    event.preventDefault();
  };

  const draw = (frame: CanvasFrame) => {
    size.current = { width: frame.width, height: frame.height };
    drawDoppler(frame, source.current, observers.current, settings, seconds.current, isFocused.current ? active.current : undefined);
  };

  return (
    <div>
      <div
        tabIndex={0}
        role="group"
        aria-label="Doppler picture: left and right arrow keys move the source and Space stops it. Keys 1 and 2 choose an observer and W, A, S, D move the chosen observer."
        onKeyDown={onKeyDown}
        onFocus={() => (isFocused.current = true)}
        onBlur={() => (isFocused.current = false)}
      >
        <SimulationCanvas
          label="Sound source emitting circular wavefronts, with two draggable observers. In straight-line mode, click left or right of the source to move it that way, or on the source to stop it. In circle mode the source goes round a circle."
          height={{ wide: 320, narrow: 280 }}
          onAdvance={(delta) => (seconds.current += delta)}
          onReadout={() => setShown({ isMoving: sourceSpeed > 0 && (mode === 'circle' || source.current.dir !== 0), heard: observers.current.map((observer) => observer.heard) })}
          onDraw={draw}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={stopDragging}
          onPointerCancel={stopDragging}
        />
      </div>
      <ControlBar>
        <SegmentedControl label="Source motion" value={mode} options={MODE_OPTIONS} onChange={changeMode} />
        <SliderControl label="Emitted frequency" value={frequency} text={`${frequency} Hz`} min={200} max={1000} step={20} onChange={setFrequency} />
        <SliderControl label="Source speed" value={sourceSpeed} text={`${sourceSpeed} m/s`} min={0} max={maxSpeed} step={SPEED_STEP} onChange={setSpeedSetting} />
        <SliderControl label="Speed of sound" value={soundSpeed} text={`${soundSpeed} m/s`} min={300} max={360} step={5} onChange={setSoundSpeed} />
        <Readout aria-live="polite">
          <DopplerReadout emitted={frequency} soundSpeed={soundSpeed} sourceSpeed={sourceSpeed} isMoving={shown.isMoving} heard={shown.heard} />
        </Readout>
        <WorkingSteps steps={dopplerWorking(frequency, soundSpeed, sourceSpeed, shown.heard[0]?.towards ?? 0)} />
      </ControlBar>
      <p>
        <small>
          Blue: wavefronts, each a circle centred on where the source was when it was emitted. Orange: the source. Drag the observers (1 and 2) anywhere. Keyboard: select the picture, use ← and → to move the source and Space to stop it, press 1 or 2 to choose an observer and W, A, S, D to move it. Schematic, not to scale; the frequency setting changes the wavefront spacing for display only. The source stays slower than sound.
        </small>
      </p>
    </div>
  );
};
