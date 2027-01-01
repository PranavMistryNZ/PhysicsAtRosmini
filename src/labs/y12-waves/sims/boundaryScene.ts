import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import type { CanvasFrame } from '../../../simulation/SimulationCanvas';

/** World units from the top of the canvas to the bottom. The boundary is y = 0, in the middle. */
const VIEW_HEIGHT = 10;
export const VIEW_HALF_HEIGHT = VIEW_HEIGHT / 2;

export type Medium = { readonly name: string; readonly color: string; readonly alpha: number };

export type Scene = {
  readonly context: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
  /** Canvas pixels per world unit. */
  readonly scale: number;
  readonly halfWidth: number;
  readonly toX: (x: number) => number;
  readonly toY: (y: number) => number;
};

/** Clears the canvas and draws the two media, the boundary and a dashed normal at x = 0, in world units centred on the canvas. */
export const drawBoundaryScene = ({ context, width, height }: CanvasFrame, top: Medium, bottom: Medium): Scene => {
  const scale = height / VIEW_HEIGHT;
  const middleY = height / 2;
  clear(context, width, height);

  for (const [medium, y] of [[top, 0], [bottom, middleY]] as const) {
    context.fillStyle = medium.color;
    context.globalAlpha = medium.alpha;
    context.fillRect(0, y, width, middleY);
  }
  context.globalAlpha = 1;
  line(context, 0, middleY, width, middleY, palette.axis, 2);
  line(context, width / 2, 0, width / 2, height, palette.muted, 1, [5, 5]);
  drawRichText(context, 'normal', width / 2 + 6, 16, palette.muted, 11);
  drawRichText(context, top.name, 12, middleY - 10, palette.ink, 13);
  drawRichText(context, bottom.name, 12, middleY + 22, palette.ink, 13);

  return { context, width, height, scale, halfWidth: width / 2 / scale,toX: (x) => width / 2 + x * scale, toY: (y) => middleY + y * scale };
};

/** Runs a drawing with everything outside one medium clipped away. */
export const inMedium = ({ context, width, height }: Scene, medium: 'top' | 'bottom', draw: () => void) => {
  context.save();
  context.beginPath();
  context.rect(0, medium === 'top' ? 0 : height / 2, width, height / 2);
  context.clip();
  draw();
  context.restore();
};
