import { palette } from '../../simulation/palette';

const OUTER_RADIUS = 8;
const INNER_RADIUS = 3;

/** The round handle the isotope chart and the graph reader draw for the draggable marker. */
export const drawGrip = (context: CanvasRenderingContext2D, x: number, y: number) => {
  context.fillStyle = palette.background;
  context.strokeStyle = palette.orange;
  context.lineWidth = 2.5;
  context.beginPath();
  context.arc(x, y, OUTER_RADIUS, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.fillStyle = palette.orange;
  context.beginPath();
  context.arc(x, y, INNER_RADIUS, 0, Math.PI * 2);
  context.fill();
};
