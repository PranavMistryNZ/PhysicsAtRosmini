import { useRef } from 'react';
import { clear } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot } from './canvasKit';

const EMIT_PERIOD = 0.6;
const FRONT_LIFE = 3;
const FRONT_SPEED = 32;
const MOVING_SPEED_RATIO = 0.55;

/** Source position at a time: fixed, or sweeping across the middle of the picture and starting again. */
const sourceAt = (width: number, loop: number, seconds: number, isMoving: boolean) => (isMoving ? width / 2 - width * 0.32 + ((seconds % loop) / loop) * 2 * width * 0.32 : width / 2);

const drawIntro = ({ context, width, height }: CanvasFrame, isMoving: boolean, seconds: number) => {
  clear(context, width, height);
  const middle = height / 2;
  const scale = Math.min(width, height * 2.2) / 300;
  const speed = FRONT_SPEED * scale;
  const travel = isMoving ? MOVING_SPEED_RATIO * speed : 0;
  const loop = (2 * width * 0.32) / Math.max(travel, 1e-6);

  for (let k = 0; k < Math.ceil(FRONT_LIFE / EMIT_PERIOD) + 1; k++) {
    const emitted = Math.floor(seconds / EMIT_PERIOD) * EMIT_PERIOD - k * EMIT_PERIOD;
    const age = seconds - emitted;
    if (age < 0 || age > FRONT_LIFE) continue;
    if (isMoving && Math.floor(emitted / loop) !== Math.floor(seconds / loop)) continue;

    context.strokeStyle = `rgba(135,187,236,${1 - age / FRONT_LIFE})`;
    context.lineWidth = 1.8;
    context.beginPath();
    context.arc(sourceAt(width, loop, emitted, isMoving), middle, age * speed, 0, 7);
    context.stroke();
  }

  const x = sourceAt(width, loop, seconds, isMoving);
  dot(context, x, middle, 6, palette.orange);
  if (isMoving) {
    context.strokeStyle = palette.orange;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x + 10, middle);
    context.lineTo(x + 30, middle);
    context.moveTo(x + 24, middle - 5);
    context.lineTo(x + 30, middle);
    context.lineTo(x + 24, middle + 5);
    context.stroke();
  }

  for (const [observerX, text] of [
    [width * 0.08, isMoving ? 'lower f' : 'same f'],
    [width * 0.92, isMoving ? 'higher f' : 'same f'],
  ] as const) {
    dot(context, observerX, middle, 6, palette.green);
    drawRichText(context, text, observerX, middle - 14, palette.ink, 12, 'center');
  }
};

type DopplerIntroProps = { readonly isMoving: boolean; readonly label: string };

const DopplerIntro = ({ isMoving, label }: DopplerIntroProps) => {
  const seconds = useRef(0);

  return <SimulationCanvas label={label} height={{ wide: 150, narrow: 150 }} onAdvance={(delta) => (seconds.current += delta)} onDraw={(frame) => drawIntro(frame, isMoving, seconds.current)} />;
};

export const StationaryWavefronts = () => <DopplerIntro isMoving={false} label="Animated circular wavefronts spreading evenly from a stationary source" />;

export const MovingWavefronts = () => <DopplerIntro isMoving label="Animated wavefronts bunching in front of a source moving right and spreading out behind it" />;
