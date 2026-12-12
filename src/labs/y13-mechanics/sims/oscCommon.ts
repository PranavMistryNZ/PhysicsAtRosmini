import type { Point } from '../../../simulation/drawing';

const COIL_COUNT = 9;
const COIL_WIDTH = 8;
const LEAD = 6;

/** A coil drawn between two points, with straight leads at each end. */
export const coil = (context: CanvasRenderingContext2D, from: Point, to: Point, color: string) => {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 4 * LEAD) return;

  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const body = length - 2 * LEAD;
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x1, y1);
  for (let i = 0; i < COIL_COUNT; i++) {
    const along = LEAD + (body * (i + 0.5)) / COIL_COUNT;
    const side = i % 2 ? COIL_WIDTH : -COIL_WIDTH;
    context.lineTo(x1 + ux * along - uy * side, y1 + uy * along + ux * side);
  }
  context.lineTo(x2, y2);
  context.stroke();
};
