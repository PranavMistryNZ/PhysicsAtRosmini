import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { clamp, dot, pointerOnCanvas } from './canvasKit';
import {
  AHEAD_LABEL,
  BEHIND_LABEL,
  EDGE_MARGIN,
  SAME_LABEL,
  WAVE_SPEED_UNITS,
  directionFromClick,
  dopplerAhead,
  dopplerBehind,
  emitPeriod,
  wavelengthAhead,
  wavelengthBehind,
  wavelengthOf,
  type Direction,
} from './dopplerMaths';

const SOURCE_COLOUR = '#f3a46c';
const NARROW_CANVAS = 600;
const MAX_STEP = 0.2;

type Wavefront = { x: number; readonly time: number };
type Source = { x: number; dir: Direction; emits: Wavefront[]; nextEmit: number; lastTime: number; isAtEdge: boolean };
type Settings = { readonly frequency: number; readonly sourceSpeed: number; readonly soundSpeed: number };

const newSource = (): Source => ({ x: 0.5, dir: 0, emits: [], nextEmit: 0, lastTime: 0, isAtEdge: false });

/** Header text: bold-style title on one line, detail on the next when the picture is narrow. */
const drawSide = (context: CanvasRenderingContext2D, text: string, x: number, align: 'left' | 'right', isNarrow: boolean) => {
  const [title, detail] = text.split(' · ', 2).length === 2 ? [text.slice(0, text.indexOf(' · ')), text.slice(text.indexOf(' · ') + 3)] : [text, ''];
  if (!isNarrow || !detail) return drawRichText(context, text, x, 20, palette.ink, 12, align);

  drawRichText(context, title, x, 18, palette.ink, 12, align);
  drawRichText(context, detail, x, 33, palette.ink, 11, align);
};

const drawDoppler = ({ context, width, height }: CanvasFrame, source: Source, settings: Settings, seconds: number) => {
  const middle = height / 2;
  const scale = Math.min(width, height) / 5.5;
  const waveSpeed = WAVE_SPEED_UNITS * scale;
  const sourceSpeed = (settings.sourceSpeed / settings.soundSpeed) * waveSpeed;
  const step = seconds - source.lastTime;
  const dt = step < 0 || step > MAX_STEP ? 0 : step;
  source.lastTime = seconds;

  if (source.dir && settings.sourceSpeed > 0) {
    source.x += (source.dir * sourceSpeed * dt) / width;
    const margin = EDGE_MARGIN / width;
    if (source.x < margin || source.x > 1 - margin) {
      source.x = clamp(source.x, margin, 1 - margin);
      source.dir = 0;
      source.isAtEdge = true;
    }
  }

  source.nextEmit -= dt;
  while (source.nextEmit <= 0) {
    source.emits.push({ x: source.x, time: seconds + source.nextEmit });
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
    context.arc(front.x * width, middle, radius, 0, 2 * Math.PI);
    context.stroke();
  }
  context.restore();

  const x = source.x * width;
  const isMoving = source.dir !== 0 && settings.sourceSpeed > 0;
  dot(context, x, middle, 9, SOURCE_COLOUR);
  if (isMoving) {
    const a = source.dir;
    context.strokeStyle = SOURCE_COLOUR;
    context.lineWidth = 2.5;
    context.beginPath();
    context.moveTo(x + a * 14, middle);
    context.lineTo(x + a * 36, middle);
    context.moveTo(x + a * 29, middle - 6);
    context.lineTo(x + a * 36, middle);
    context.lineTo(x + a * 29, middle + 6);
    context.stroke();
  }
  drawRichText(context, 'SOURCE', x, middle - 16, '#ffc8a0', 12, 'center');

  const left = isMoving ? (source.dir > 0 ? BEHIND_LABEL : AHEAD_LABEL) : SAME_LABEL;
  const right = isMoving ? (source.dir > 0 ? AHEAD_LABEL : BEHIND_LABEL) : SAME_LABEL;
  const isNarrow = width < NARROW_CANVAS;
  drawSide(context, left, isNarrow ? 10 : 12, 'left', isNarrow);
  drawSide(context, right, width - (isNarrow ? 10 : 12), 'right', isNarrow);
  if (!isMoving) drawRichText(context, '◀ click left to move left   ·   click right to move right ▶', width / 2, height - 16, 'rgba(243,237,245,.75)', 13, 'center');
};

type ReadoutProps = { readonly settings: Settings; readonly dir: Direction; readonly isAtEdge: boolean };

const DopplerReadout = ({ settings: { frequency: f, sourceSpeed: vs, soundSpeed: v }, dir, isAtEdge }: ReadoutProps) => {
  if (dir && vs > 0) {
    const side = dir > 0 ? 'right' : 'left';
    const other = dir > 0 ? 'left' : 'right';

    return (
      <>
        Moving <strong>{side}</strong> at {vs} m/s
        <br />
        Ahead ({side}): f′ = {f}×{v}/({v}−{vs}) = <strong>{dopplerAhead(f, v, vs).toFixed(1)} Hz</strong>, λ′ = {wavelengthAhead(f, v, vs).toFixed(3)} m
        <br />
        Behind ({other}): f′ = {f}×{v}/({v}+{vs}) = <strong>{dopplerBehind(f, v, vs).toFixed(1)} Hz</strong>, λ′ = {wavelengthBehind(f, v, vs).toFixed(3)} m
      </>
    );
  }
  if (dir) {
    return (
      <>
        Source speed is 0 m/s, so the source stays put.
        <br />
        Everyone hears <strong>{f} Hz</strong> (λ = {wavelengthOf(f, v).toFixed(3)} m). Raise the source speed to see the Doppler effect.
      </>
    );
  }

  return (
    <>
      {isAtEdge && 'The source reached the edge and stopped. '}Source stationary: the wavefronts become evenly spaced again.
      <br />
      Everyone hears <strong>{f} Hz</strong> (λ = {wavelengthOf(f, v).toFixed(3)} m). Click left or right of the source to move it.
    </>
  );
};

export const DopplerSim = () => {
  const [frequency, setFrequency] = useState(500);
  const [sourceSpeed, setSourceSpeed] = useState(90);
  const [soundSpeed, setSoundSpeed] = useState(340);
  const [shown, setShown] = useState({ dir: 0 as Direction, isAtEdge: false });
  const source = useRef(newSource());
  const seconds = useRef(0);
  const settings = { frequency, sourceSpeed, soundSpeed };

  const setDirection = (dir: Direction) => {
    source.current.dir = dir;
    source.current.isAtEdge = false;
    setShown({ dir, isAtEdge: false });
  };

  const syncShown = () => {
    const { dir, isAtEdge } = source.current;
    setShown((old) => (old.dir === dir && old.isAtEdge === isAtEdge ? old : { dir, isAtEdge }));
  };

  const onClick = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x] = pointerOnCanvas(event);
    setDirection(directionFromClick(x, source.current.x * event.currentTarget.getBoundingClientRect().width));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const choice: Partial<Record<string, Direction>> = { ArrowLeft: -1, ArrowRight: 1, ' ': 0, ArrowDown: 0 };
    const dir = choice[event.key];
    if (dir === undefined) return;

    event.preventDefault();
    setDirection(dir);
  };

  return (
    <div>
      <div tabIndex={0} role="group" aria-label="Doppler picture: use the left and right arrow keys to move the source and Space to stop it" onKeyDown={onKeyDown}>
        <SimulationCanvas
          label="Sound source emitting circular wavefronts. Click left or right of the source to move it that way, or on the source to stop it; wavefronts bunch up in the direction it moves."
          height={{ wide: 320, narrow: 280 }}
          onAdvance={(delta) => (seconds.current += delta)}
          onReadout={syncShown}
          onDraw={(frame) => drawDoppler(frame, source.current, settings, seconds.current)}
          onPointerDown={onClick}
        />
      </div>
      <ControlBar>
        <SliderControl label="Emitted frequency" value={frequency} text={`${frequency} Hz`} min={200} max={1000} step={20} onChange={setFrequency} />
        <SliderControl label="Source speed" value={sourceSpeed} text={`${sourceSpeed} m/s`} min={0} max={150} step={5} onChange={setSourceSpeed} />
        <SliderControl label="Speed of sound" value={soundSpeed} text={`${soundSpeed} m/s`} min={300} max={360} step={5} onChange={setSoundSpeed} />
        <Readout aria-live="polite">
          <DopplerReadout settings={settings} dir={shown.dir} isAtEdge={shown.isAtEdge} />
          <br />
          <MathText>{"$$f'=f\\,\\frac{v_w}{v_w\\pm v_s}$$"}</MathText>
        </Readout>
      </ControlBar>
      <p>
        <small>
          Blue: wavefronts, each a circle centred on where the source was when it was emitted. Orange: the source. Keyboard: select the picture, then use ← and → to move and Space to stop. Schematic, not to scale; the frequency setting changes the wavefront spacing for display only.
        </small>
      </p>
    </div>
  );
};
