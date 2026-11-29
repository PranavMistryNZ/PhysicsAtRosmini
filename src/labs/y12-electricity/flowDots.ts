import type { Point } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';

const DEFAULT_GAP_PX = 24;
const DOT_RADIUS_PX = 3;

/** Dots that move along a polyline to show conventional current. A bigger phase moves them further. */
export const flowDots = (context: CanvasRenderingContext2D, points: readonly Point[], phase: number, color: string = palette.orange, gap = DEFAULT_GAP_PX) => {
  let total = 0;
  const segments = points.slice(1).map((end, index) => {
    const start = points[index] ?? end;
    const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
    const segment = { start, end, length, offset: total };
    total += length;

    return segment;
  });
  if (total < 1) return;

  context.fillStyle = color;
  for (let distance = ((phase % gap) + gap) % gap; distance < total; distance += gap) {
    const segment = segments.find((candidate) => distance <= candidate.offset + candidate.length);
    if (!segment) continue;

    const fraction = (distance - segment.offset) / (segment.length || 1);
    context.beginPath();
    context.arc(segment.start[0] + (segment.end[0] - segment.start[0]) * fraction, segment.start[1] + (segment.end[1] - segment.start[1]) * fraction, DOT_RADIUS_PX, 0, Math.PI * 2);
    context.fill();
  }
};
