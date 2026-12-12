import { box3d, line } from '../../../simulation/drawing';
import { TAU } from './mechCommon';
import { RAMP_ANGLE, type Shape } from './roll';

/** Offset of the far face as a fraction of the radius, up and to the right, so each racer shows its depth. */
const DEPTH = { x: 0.5, y: -0.4 };
const MARKER = '#0b1020';
const DARK_FACE = 'rgba(0, 0, 0, 0.4)';
const FAR_RIM_ALPHA = 0.45;
const HOLLOW_FILL_ALPHA = 0.3;

const circle = (context: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
};

const polygon = (context: CanvasRenderingContext2D, points: readonly (readonly [number, number])[]) => {
  context.beginPath();
  points.forEach(([x, y]) => context.lineTo(x, y));
  context.closePath();
};

const fillFace = (context: CanvasRenderingContext2D, color: string, tint?: string) => {
  context.fillStyle = color;
  context.fill();
  if (tint == null) return;

  context.fillStyle = tint;
  context.fill();
};

/** A cylinder or ring with its axis into the screen: far rim, the side between the rims, then the near face. */
const drawWheel = (context: CanvasRenderingContext2D, pixels: number, color: string, isRing: boolean, turn: number) => {
  const dx = DEPTH.x * pixels;
  const dy = DEPTH.y * pixels;
  const depth = Math.hypot(dx, dy);
  const nx = (-dy / depth) * pixels;
  const ny = (dx / depth) * pixels;
  const side: [number, number][] = [[nx, ny], [nx + dx, ny + dy], [-nx + dx, -ny + dy], [-nx, -ny]];

  context.strokeStyle = color;
  if (isRing) {
    context.globalAlpha = FAR_RIM_ALPHA;
    context.lineWidth = 3;
    circle(context, dx, dy, pixels);
    context.stroke();
    line(context, nx, ny, nx + dx, ny + dy, color, 3);
    line(context, -nx, -ny, -nx + dx, -ny + dy, color, 3);
    context.globalAlpha = 1;
    context.lineWidth = 4;
    circle(context, 0, 0, pixels);
    context.stroke();
  } else {
    circle(context, dx, dy, pixels);
    fillFace(context, color, DARK_FACE);
    polygon(context, side);
    fillFace(context, color, DARK_FACE);
    circle(context, 0, 0, pixels);
    fillFace(context, color);
  }
  context.rotate(turn);
  line(context, 0, 0, pixels, 0, isRing ? color : MARKER, 2);
};

/** Light from the upper left; a hollow sphere is see-through with a solid shell. */
const drawSphere = (context: CanvasRenderingContext2D, pixels: number, color: string, isHollow: boolean, turn: number) => {
  const light = context.createRadialGradient(-0.35 * pixels, -0.4 * pixels, 0.1 * pixels, 0, 0, pixels);
  light.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
  light.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
  light.addColorStop(1, 'rgba(0, 0, 0, 0.45)');

  circle(context, 0, 0, pixels);
  context.globalAlpha = isHollow ? HOLLOW_FILL_ALPHA : 1;
  context.fillStyle = color;
  context.fill();
  context.globalAlpha = 1;
  context.fillStyle = light;
  context.fill();
  context.strokeStyle = color;
  context.lineWidth = isHollow ? 2.5 : 1;
  context.stroke();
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
      drawWheel(context, pixels, shape.color, shape.id === 'ring', turn);
      break;
    default:
      drawSphere(context, pixels, shape.color, shape.id === 'hollow-sphere', turn);
  }
  context.restore();
};
