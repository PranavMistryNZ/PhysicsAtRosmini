import type { PointerEvent } from 'react';

/** Where a pointer event is on its canvas, in CSS pixels from the top left. */
export const pointerPoint = (event: PointerEvent<HTMLCanvasElement>): readonly [number, number] => {
  const box = event.currentTarget.getBoundingClientRect();

  return [event.clientX - box.left, event.clientY - box.top];
};

/** Distance from a point to the segment between two points. */
export const distanceToSegment = (px: number, py: number, x1: number, y1: number, x2: number, y2: number) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;
  const along = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSquared));

  return Math.hypot(px - (x1 + along * dx), py - (y1 + along * dy));
};
