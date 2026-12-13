import { ball, box3d, line, roundLight } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { TAU } from './mechCommon';
import { RAMP_ANGLE, type Shape } from './roll';

/** Offset of the far face as a fraction of the radius, up and to the right, so each racer shows its depth. */
const DEPTH = { x: 0.5, y: -0.4 };
const MARKER = '#0b1020';
const DARK_FACE = 'rgba(0, 0, 0, 0.4)';
const INNER_WALL = 'rgba(0, 0, 0, 0.55)';
const HOLLOW_FILL_ALPHA = 0.45;
/** Radius of the hole in a hollow cylinder, as a fraction of its outer radius. */
const HOLE = 0.72;

const circle = (context: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
};

const polygon = (context: CanvasRenderingContext2D, points: readonly (readonly [number, number])[]) => {
  context.beginPath();
  points.forEach(([x, y]) => context.lineTo(x, y));
  context.closePath();
};

const fillFace = (context: CanvasRenderingContext2D, color: string | CanvasGradient, tint?: string, rule: CanvasFillRule = 'nonzero') => {
  context.fillStyle = color;
  context.fill(rule);
  if (tint == null) return;

  context.fillStyle = tint;
  context.fill(rule);
};

/** The hole through a hollow cylinder: its shaded inner wall, with the far opening showing the background. */
const drawHole = (context: CanvasRenderingContext2D, inner: number, dx: number, dy: number, color: string) => {
  context.save();
  circle(context, 0, 0, inner);
  context.clip();
  fillFace(context, color, INNER_WALL);
  circle(context, dx, dy, inner);
  fillFace(context, palette.background);
  context.restore();
};

/** A solid or hollow cylinder with its axis into the screen: far face, the side between the rims, then the lit near face. */
const drawCylinder = (context: CanvasRenderingContext2D, pixels: number, color: string, isHollow: boolean, turn: number) => {
  const dx = DEPTH.x * pixels;
  const dy = DEPTH.y * pixels;
  const depth = Math.hypot(dx, dy);
  const nx = (-dy / depth) * pixels;
  const ny = (dx / depth) * pixels;
  const side: [number, number][] = [[nx, ny], [nx + dx, ny + dy], [-nx + dx, -ny + dy], [-nx, -ny]];
  const inner = isHollow ? HOLE * pixels : 0;

  circle(context, dx, dy, pixels);
  fillFace(context, color, DARK_FACE);
  polygon(context, side);
  fillFace(context, color, DARK_FACE);

  context.beginPath();
  context.arc(0, 0, pixels, 0, TAU);
  if (isHollow) {
    context.moveTo(inner, 0);
    context.arc(0, 0, inner, 0, TAU);
  }
  fillFace(context, color, undefined, 'evenodd');
  fillFace(context, roundLight(context, 0, 0, pixels), undefined, 'evenodd');
  if (isHollow) drawHole(context, inner, dx, dy, color);

  context.rotate(turn);
  line(context, inner, 0, pixels, 0, MARKER, 2);
};

/** Light from the upper left; a hollow sphere is see-through with a solid shell. */
const drawSphere = (context: CanvasRenderingContext2D, pixels: number, color: string, isHollow: boolean, turn: number) => {
  context.globalAlpha = isHollow ? HOLLOW_FILL_ALPHA : 1;
  ball(context, 0, 0, pixels, color);
  context.globalAlpha = 1;
  if (isHollow) {
    circle(context, 0, 0, pixels);
    context.strokeStyle = color;
    context.lineWidth = 2.5;
    context.stroke();
  }
  context.rotate(turn);
  line(context, 0, 0, pixels, 0, isHollow ? color : MARKER, 2);
};

/** Draws a racer centred at (x, y); `turn` is its rotation in radians. */
export const drawRacer = (context: CanvasRenderingContext2D, x: number, y: number, shape: Shape, pixels: number, turn: number) => {
  context.save();
  context.translate(x, y);
  switch (shape.id) {
    case 'block':
      context.rotate(-RAMP_ANGLE);
      box3d(context, 0, 0, 2 * pixels, 2 * pixels, shape.color);
      break;
    case 'ring':
    case 'solid-cylinder':
      drawCylinder(context, pixels, shape.color, shape.id === 'ring', turn);
      break;
    default:
      drawSphere(context, pixels, shape.color, shape.id === 'hollow-sphere', turn);
  }
  context.restore();
};
