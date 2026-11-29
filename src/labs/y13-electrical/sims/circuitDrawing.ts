import { line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';

type Context = CanvasRenderingContext2D;
type Point = readonly [number, number];

export const WIRE = '#8fa3c4';
export const ROSE = '#ff9eb5';
export const GREEN = '#8fd694';
export const CORAL = '#ff8a7a';

export const dot = (context: Context, x: number, y: number, radius: number, color: string) => {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
};

export const circle = (context: Context, x: number, y: number, radius: number, color: string, width = 2) => {
  context.strokeStyle = color;
  context.lineWidth = width;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.stroke();
};

export const resistorH = (context: Context, x: number, y: number, width: number, label: string, color: string = palette.ink) => {
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.strokeRect(x, y - 8, width, 16);
  if (label) drawRichText(context, label, x + width / 2, y - 13, color, 12, 'center');
};

export const resistorV = (context: Context, x: number, y: number, height: number, label: string, color: string = palette.ink) => {
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.strokeRect(x - 8, y, 16, height);
  if (label) drawRichText(context, label, x + 14, y + height / 2, color, 12, 'left', 'middle');
};

/** A cell with its positive plate on top. */
export const cellV = (context: Context, x: number, y: number, label: string) => {
  line(context, x - 14, y - 5, x + 14, y - 5, palette.ink, 2.5);
  line(context, x - 7, y + 6, x + 7, y + 6, palette.ink, 4);
  if (label) drawRichText(context, label, x + 18, y + 4, palette.ink, 12);
};

export const arrowHead = (context: Context, x: number, y: number, angle: number, color: string, size = 8) => {
  context.fillStyle = color;
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.beginPath();
  context.moveTo(size, 0);
  context.lineTo(-size * 0.6, -size * 0.6);
  context.lineTo(-size * 0.6, size * 0.6);
  context.closePath();
  context.fill();
  context.restore();
};

/** A current marker: a chevron on a wire, outlined in the background colour. */
export const chevron = (context: Context, x: number, y: number, angle: number, color: string) => {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const [width, stroke] of [[9, palette.background], [4, color]] as const) {
    context.strokeStyle = stroke;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(-9, 0);
    context.lineTo(7, 0);
    context.stroke();
    context.beginPath();
    context.moveTo(0, -8);
    context.lineTo(9, 0);
    context.lineTo(0, 8);
    context.stroke();
  }
  context.restore();
};

const BRIGHTEST = 1;
const DIMMEST = 0.32;

const shade = (hex: string, energy: number) => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  const scale = DIMMEST + (BRIGHTEST - DIMMEST) * energy;

  return `rgb(${Math.round((red ?? 0) * scale)},${Math.round((green ?? 0) * scale)},${Math.round((blue ?? 0) * scale)})`;
};

/** Charges along a path, brighter and larger the more energy per coulomb they carry (values are the potential at each corner). */
export const energyDots = (context: Context, points: readonly Point[], values: readonly number[], phase: number, gap: number, low: number, high: number, base = '#ffdc6e') => {
  const lengths = points.slice(1).map(([x, y], index) => Math.hypot(x - (points[index]?.[0] ?? x), y - (points[index]?.[1] ?? y)));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  if (total <= 0) return;

  context.save();
  for (let distance = ((phase % gap) + gap) % gap; distance < total; distance += gap) {
    let walked = 0;
    for (const [index, length] of lengths.entries()) {
      if (walked + length < distance) {
        walked += length;
        continue;
      }
      const from = points[index] ?? [0, 0];
      const to = points[index + 1] ?? from;
      const along = length ? (distance - walked) / length : 0;
      const value = (values[index] ?? 0) + along * ((values[index + 1] ?? 0) - (values[index] ?? 0));
      const energy = high > low ? Math.max(0, Math.min(1, (value - low) / (high - low))) : 1;
      context.fillStyle = shade(base, energy);
      context.shadowColor = shade(base, 1);
      context.shadowBlur = 10 * energy;
      context.beginPath();
      context.arc(from[0] + along * (to[0] - from[0]), from[1] + along * (to[1] - from[1]), 2.2 + 1.8 * energy, 0, Math.PI * 2);
      context.fill();
      break;
    }
  }
  context.restore();
};
