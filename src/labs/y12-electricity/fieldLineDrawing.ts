import type { Point } from '../../simulation/drawing';

const CHEVRON_SIZE_PX = 7;
const FIRST_CHEVRON = 14;
const CHEVRON_EVERY = 60;
const CHEVRON_LOOKAHEAD = 2;
const CHEVRON_TAIL = 6;

/** An arrow head with its tip at (x, y), pointing along the unit vector (dx, dy). */
export const drawChevron = (context: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, size = CHEVRON_SIZE_PX) => {
  context.beginPath();
  context.moveTo(x + dx * size, y + dy * size);
  context.lineTo(x - dx * size - dy * size * 0.6, y - dy * size + dx * size * 0.6);
  context.moveTo(x + dx * size, y + dy * size);
  context.lineTo(x - dx * size + dy * size * 0.6, y - dy * size - dx * size * 0.6);
  context.stroke();
};

/** Strokes a traced field line, then marks its direction with chevrons along it. direction is 1 for a line traced along the field, -1 against it. */
export const drawFieldLine = (context: CanvasRenderingContext2D, points: readonly Point[], direction: 1 | -1) => {
  context.beginPath();
  points.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.stroke();

  for (let index = FIRST_CHEVRON; index < points.length - CHEVRON_TAIL; index += CHEVRON_EVERY) {
    const [x, y] = points[index] ?? [0, 0];
    const [nextX, nextY] = points[index + CHEVRON_LOOKAHEAD] ?? [0, 0];
    const length = Math.hypot(nextX - x, nextY - y) || 1;
    drawChevron(context, x, y, (direction * (nextX - x)) / length, (direction * (nextY - y)) / length);
  }
};
