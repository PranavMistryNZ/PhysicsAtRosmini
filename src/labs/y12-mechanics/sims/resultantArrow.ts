const CHEVRON_SPREAD = 0.7;
const MIN_LENGTH = 1;

/** A resultant: a line with two arrowheads in the middle, so it is not mistaken for a vector being added. */
export const resultantArrow = (context: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string, width = 4, head = 11) => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const length = Math.hypot(dx, dy);
  if (length < MIN_LENGTH) return;
  const ux = dx / length;
  const uy = dy / length;
  const size = Math.min(head, length / 4);
  const middleX = (x0 + x1) / 2;
  const middleY = (y0 + y1) / 2;

  context.save();
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  context.moveTo(x0, y0);
  context.lineTo(x1, y1);
  context.stroke();
  for (const offset of [size * 0.4, -size * 0.4]) {
    const tipX = middleX + ux * (offset + size / 2);
    const tipY = middleY + uy * (offset + size / 2);
    context.beginPath();
    context.moveTo(tipX - ux * size - uy * size * CHEVRON_SPREAD, tipY - uy * size + ux * size * CHEVRON_SPREAD);
    context.lineTo(tipX, tipY);
    context.lineTo(tipX - ux * size + uy * size * CHEVRON_SPREAD, tipY - uy * size - ux * size * CHEVRON_SPREAD);
    context.stroke();
  }
  context.restore();
};
