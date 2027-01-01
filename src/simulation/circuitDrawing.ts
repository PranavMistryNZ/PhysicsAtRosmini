import { line } from './drawing';
import { palette } from './palette';
import { drawRichText } from './richText';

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

/** Where the plates of `cellV` sit relative to its y, so wires can end on them. */
export const CELL_LONG_PLATE_OFFSET_PX = 5;
export const CELL_SHORT_PLATE_OFFSET_PX = 6;

/** A cell with its positive plate on top. */
export const cellV = (context: Context, x: number, y: number, label: string) => {
  line(context, x - 14, y - CELL_LONG_PLATE_OFFSET_PX, x + 14, y - CELL_LONG_PLATE_OFFSET_PX, palette.ink, 2.5);
  line(context, x - 7, y + CELL_SHORT_PLATE_OFFSET_PX, x + 7, y + CELL_SHORT_PLATE_OFFSET_PX, palette.ink, 4);
  if (label) drawRichText(context, label, x + 18, y + 4, palette.ink, 12);
};

/** A cell lying along a horizontal wire with its positive plate on the left. */
export const cellH = (context: Context, x: number, y: number) => {
  line(context, x - CELL_LONG_PLATE_OFFSET_PX, y - 14, x - CELL_LONG_PLATE_OFFSET_PX, y + 14, palette.ink, 2.5);
  line(context, x + CELL_SHORT_PLATE_OFFSET_PX, y - 7, x + CELL_SHORT_PLATE_OFFSET_PX, y + 7, palette.ink, 4);
};

const METER_RADIUS = 14;

/** An ammeter or voltmeter: a circle holding its letter. The background fill lets it sit on a wire. */
export const meter = (context: Context, x: number, y: number, letter: string, color: string = palette.ink) => {
  context.fillStyle = palette.background;
  context.beginPath();
  context.arc(x, y, METER_RADIUS, 0, Math.PI * 2);
  context.fill();
  circle(context, x, y, METER_RADIUS, color);
  drawRichText(context, letter, x, y, color, 13, 'center', 'middle');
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

const ARCH_STEPS = 90;
const ARCH_SKEW = 1.7;

/** The circuit symbol of an inductor drawn vertically: a row of arches from y0 to y1 centred on x. */
export const coilSymbolV = (context: Context, x: number, y0: number, y1: number, arches: number, color: string, width: number, halfWidth = 13) => {
  const start = -Math.PI / 2;
  const end = 2 * Math.PI * (arches - 1) + Math.PI / 2;
  const pitch = (y1 - y0) / (end - start + 2 * ARCH_SKEW);

  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineJoin = 'round';
  context.lineCap = 'round';
  context.beginPath();
  for (let k = 0; k <= arches * ARCH_STEPS; k++) {
    const angle = start + ((end - start) * k) / (arches * ARCH_STEPS);
    const px = x + halfWidth * Math.cos(angle);
    const py = y0 + pitch * (angle - start) + pitch * ARCH_SKEW * (Math.sin(angle) + 1);
    if (k) context.lineTo(px, py);
    else context.moveTo(px, py);
  }
  context.stroke();
};

const HELIX_STEPS_PER_TURN = 48;
const LEAD_LENGTH = 18;

/** A coil drawn as a helix: the back halves (behind) or the front halves, with lead wires at both ends on the front. */
export const helix = (context: Context, x0: number, length: number, cy: number, radius: number, turns: number, color: string, width: number, isFront: boolean) => {
  const steps = turns * HELIX_STEPS_PER_TURN;
  const tilt = Math.min(7, length / turns * 0.45);
  const at = (k: number) => {
    const angle = (k / steps) * turns * 2 * Math.PI;

    return { x: x0 + (length * k) / steps + tilt * Math.sin(angle), y: cy - radius * Math.cos(angle), depth: Math.sin(angle) };
  };

  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineCap = 'round';
  context.beginPath();
  let isDrawing = false;
  for (let k = 0; k <= steps; k++) {
    const { x, y, depth } = at(k);
    const isVisible = isFront ? depth >= 0 : depth < 0;
    if (!isVisible) {
      isDrawing = false;
    } else if (isDrawing) {
      context.lineTo(x, y);
    } else {
      context.moveTo(x, y);
      isDrawing = true;
    }
  }
  context.stroke();
  if (!isFront) return;

  const start = at(0);
  const end = at(steps);
  context.beginPath();
  context.moveTo(start.x, start.y);
  context.lineTo(start.x - LEAD_LENGTH, start.y);
  context.lineTo(start.x - LEAD_LENGTH, cy + radius + 16);
  context.moveTo(end.x, end.y);
  context.lineTo(end.x + LEAD_LENGTH, end.y);
  context.lineTo(end.x + LEAD_LENGTH, cy + radius + 16);
  context.stroke();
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
