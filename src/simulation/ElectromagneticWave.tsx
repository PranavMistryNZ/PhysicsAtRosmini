import { useRef } from 'react';
import { arrow, clear, line } from './drawing';
import { palette } from './palette';
import { drawRichText } from './richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from './SimulationCanvas';

type Context = CanvasFrame['context'];
type Point = readonly [number, number];

const WAVES_PER_SECOND = 0.5;
const STEPS = 240;
const HATCH_EVERY = 6;

// Oblique view: the z axis points out of the screen, drawn down and to the left.
const Z_DX = -0.55;
const Z_DY = 0.4;

/** Field strength from -1 to 1 at fraction u along the wave. E and B rise and fall together, and the pattern moves towards +x. */
export const fieldAt = (u: number, cycles: number, seconds: number) => Math.sin(2 * Math.PI * (cycles * u - WAVES_PER_SECOND * seconds));

/** A point on the field curve and the point on the x axis it grows from. */
type Sample = { readonly base: Point; readonly tip: Point };

const fill = (context: Context, samples: readonly Sample[], color: string) => {
  const curve = samples.map(({ tip }) => tip);
  context.fillStyle = color;
  context.globalAlpha = 0.22;
  context.beginPath();
  curve.forEach(([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)));
  samples.toReversed().forEach(({ base: [x, y] }) => context.lineTo(x, y));
  context.fill();

  context.globalAlpha = 0.55;
  samples.forEach(({ base, tip }, i) => i % HATCH_EVERY === 0 && line(context, base[0], base[1], tip[0], tip[1], color, 1));
  context.globalAlpha = 1;
  context.strokeStyle = color;
  context.lineWidth = 2.2;
  context.beginPath();
  curve.forEach(([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.stroke();
};

const drawWave = ({ context, width, height }: CanvasFrame, seconds: number) => {
  clear(context, width, height);
  const isNarrow = width < NARROW_WIDTH_PX;
  const left = isNarrow ? 56 : 90;
  const right = width - 30;
  const mid = height * 0.5;
  const amplitude = height * (isNarrow ? 0.26 : 0.3);
  const depth = amplitude * 1.1;
  const cycles = isNarrow ? 1.5 : 2;

  const electric: Sample[] = [];
  const magnetic: Sample[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const base: Point = [left + (i / STEPS) * (right - left), mid];
    const strength = fieldAt(i / STEPS, cycles, seconds);
    electric.push({ base, tip: [base[0], mid - amplitude * strength] });
    magnetic.push({ base, tip: [base[0] + Z_DX * depth * strength, mid + Z_DY * depth * strength] });
  }

  fill(context, magnetic, palette.green);
  fill(context, electric, palette.blue);

  arrow(context, left, mid, right + 18, mid, palette.ink, 1.6);
  drawRichText(context, 'x', right + 14, mid + 18, palette.ink, 14, 'center');
  arrow(context, left, mid, left, mid - amplitude - 22, palette.red, 1.6);
  drawRichText(context, 'y', left - 10, mid - amplitude - 18, palette.red, 14, 'center');
  arrow(context, left, mid, left + Z_DX * (depth + 20), mid + Z_DY * (depth + 20), palette.cyan, 1.6);
  drawRichText(context, 'z', Math.max(10, left + Z_DX * (depth + 30)), mid + Z_DY * (depth + 30) + 6, palette.cyan, 14, 'center');

  // The zero-width space draws each label as plain words, so single letters are not set as maths.
  const labelX = isNarrow ? left + 10 : left + 40;
  drawRichText(context, isNarrow ? '​electric field' : '​electric field (up and down)', labelX, 22, palette.blue, 12, 'left');
  drawRichText(context, isNarrow ? '​magnetic field' : '​magnetic field (in and out)', labelX, height - 12, palette.green, 12, 'left');

  const travelY = isNarrow ? height - 16 : 18;
  const travelLength = isNarrow ? 44 : 104;
  arrow(context, right - travelLength, travelY, right - 6, travelY, palette.yellow, 2);
  drawRichText(context, isNarrow ? '​wave' : '​wave travels', right - travelLength - 6, travelY + 4, palette.yellow, 11, 'right');
};

/** Animated linearly polarised electromagnetic wave: the electric field oscillates along y and the magnetic field along z, in phase, while the wave travels along x. */
export const ElectromagneticWave = () => {
  const seconds = useRef(0);

  return (
    <SimulationCanvas
      label="Animation of an electromagnetic wave: the electric field oscillates up and down and the magnetic field oscillates in and out, at right angles to each other and in step, while the wave travels to the right"
      height={{ wide: 280, narrow: 240 }}
      onAdvance={(delta) => (seconds.current += delta)}
      onDraw={(frame) => drawWave(frame, seconds.current)}
    />
  );
};
