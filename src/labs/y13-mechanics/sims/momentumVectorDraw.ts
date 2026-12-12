import { arrow, clear, line } from '../../../simulation/drawing';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { plain } from './mechCommon';
import { answerOf, ORIGIN, requiredArrows, type DiagramCheck, type MomentumSetup, type Placed, type Vec } from './momentumVector';

export const WORLD: { readonly xMin: number; readonly xMax: number; readonly yMin: number; readonly yMax: number } = { xMin: -12, xMax: 12, yMin: -9, yMax: 9 };
const ARROW_COLOURS = [palette.cyan, palette.orange] as const;
const TOTAL_COLOUR = palette.green;
const LABEL_OFFSET = 13;

export type Geometry = { readonly s: number; readonly ox: number; readonly oy: number };
export type MomentumDrawState = { readonly setup: MomentumSetup; readonly arrows: readonly [Placed, Placed]; readonly check: DiagramCheck | undefined; readonly isRevealed: boolean };

export const screenOf = ({ s, ox, oy }: Geometry, [x, y]: Vec): Vec => [ox + x * s, oy - y * s];

export const worldOf = ({ s, ox, oy }: Geometry, [px, py]: Vec): Vec => [(px - ox) / s, (oy - py) / s];

const labelArrow = (context: CanvasRenderingContext2D, geometry: Geometry, tail: Vec, vec: Vec, text: string, color: string) => {
  const [x1, y1] = screenOf(geometry, tail);
  const [x2, y2] = screenOf(geometry, [tail[0] + vec[0], tail[1] + vec[1]]);
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = (y2 - y1) / length;
  const ny = (x1 - x2) / length;
  drawRichText(context, text, (x1 + x2) / 2 + nx * LABEL_OFFSET, (y1 + y2) / 2 + ny * LABEL_OFFSET, color, 13, 'center', 'middle');
};

const drawGrid = (context: CanvasRenderingContext2D, geometry: Geometry) => {
  const { xMin, xMax, yMin, yMax } = WORLD;
  for (let x = xMin; x <= xMax; x++) line(context, ...screenOf(geometry, [x, yMin]), ...screenOf(geometry, [x, yMax]), x === 0 ? palette.axis : palette.grid, x === 0 ? 1.4 : 1);
  for (let y = yMin; y <= yMax; y++) line(context, ...screenOf(geometry, [xMin, y]), ...screenOf(geometry, [xMax, y]), y === 0 ? palette.axis : palette.grid, y === 0 ? 1.4 : 1);

  const [cornerX, cornerY] = screenOf(geometry, [xMin, yMax]);
  plain(context, '1 square = 1 kg m s⁻¹', cornerX + 6, cornerY + 14, palette.muted, 11);
  const [eastX, eastY] = screenOf(geometry, [xMax, 0]);
  plain(context, 'east', eastX - 4, eastY - 6, palette.muted, 10, 'right');
  const [northX, northY] = screenOf(geometry, [0, yMax]);
  plain(context, 'north', northX + 6, northY + 12, palette.muted, 10);
};

const drawDraggable = (context: CanvasRenderingContext2D, geometry: Geometry, placed: Placed, name: string, color: string) => {
  const [tailX, tailY] = screenOf(geometry, placed.tail);
  const [headX, headY] = screenOf(geometry, [placed.tail[0] + placed.vec[0], placed.tail[1] + placed.vec[1]]);
  drawGrip(context, tailX, tailY);
  drawGrip(context, headX, headY);
  arrow(context, tailX, tailY, headX, headY, color, 3.2, 14);
  labelArrow(context, geometry, placed.tail, placed.vec, name, color);
};

export const drawMomentumGrid = (context: CanvasRenderingContext2D, width: number, height: number, state: MomentumDrawState): Geometry => {
  clear(context, width, height);
  const { setup, arrows, check, isRevealed } = state;
  const s = Math.min(width / (WORLD.xMax - WORLD.xMin), height / (WORLD.yMax - WORLD.yMin));
  const geometry: Geometry = { s, ox: width / 2, oy: height / 2 };
  drawGrid(context, geometry);

  const [originX, originY] = screenOf(geometry, ORIGIN);
  if (setup.mode === 'collision') {
    const [totalX, totalY] = screenOf(geometry, setup.pi);
    arrow(context, originX, originY, totalX, totalY, TOTAL_COLOUR, 4, 12);
    labelArrow(context, geometry, ORIGIN, setup.pi, 'p_total', TOTAL_COLOUR);
  }

  const resultant = check?.resultant;
  if (resultant) {
    const [x1, y1] = screenOf(geometry, resultant.tail);
    const [x2, y2] = screenOf(geometry, [resultant.tail[0] + resultant.vec[0], resultant.tail[1] + resultant.vec[1]]);
    line(context, x1, y1, x2, y2, palette.yellow, 2, [6, 5]);
  }

  const names = requiredArrows(setup).map((required) => required.name);
  arrows.forEach((placed, index) => drawDraggable(context, geometry, placed, names[index] ?? '', ARROW_COLOURS[index] ?? palette.cyan));

  // In a collision the shown p_B' arrow already closes the triangle on p_total; a change needs its resultant drawn.
  if (isRevealed && setup.mode === 'change') {
    const answer = answerOf(setup);
    const [answerX, answerY] = screenOf(geometry, answer);
    arrow(context, originX, originY, answerX, answerY, TOTAL_COLOUR, 4.4, 13);
    labelArrow(context, geometry, ORIGIN, answer, 'Δp', TOTAL_COLOUR);
  }
  context.beginPath();
  context.arc(originX, originY, 3, 0, Math.PI * 2);
  context.fillStyle = palette.ink;
  context.fill();

  return geometry;
};
