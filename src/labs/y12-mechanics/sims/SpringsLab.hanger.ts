import { line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';

/** Mass of the empty hanger, and of each slotted mass added to it. */
export const SLOTTED_GRAMS = 50;

const EYE_RADIUS_PX = 4;
const ROD_ABOVE_STACK_PX = 12;
const DISC_RADIUS_PX = 22;
/** Height of a disc's top face as a fraction of its width, so it reads as seen slightly from above. */
const DISC_TILT = 0.28;
const DISC_FACE_PX = DISC_RADIUS_PX * DISC_TILT;
const SLOTTED_PX = 3;
const BASE_PX = 5;
const SLOT_HALF_WIDTH_PX = 2.5;
const HANGER_COLOR = palette.grey;
const SLOTTED_COLOR = palette.yellow;
const TOP_LIT = 'rgba(255,255,255,.25)';
const SLOT_SHADOW = 'rgba(0,0,0,.6)';
const RIM = 'rgba(0,0,0,.35)';

export type HangerSize = { readonly halfWidth: number; readonly height: number };

/** A short metal cylinder whose top face is centred on (cx, top): a shaded side, a lit top and, for slotted masses, the slot cut to the centre. */
const drawDisc = (context: CanvasRenderingContext2D, cx: number, top: number, thickness: number, color: string, isSlotted: boolean) => {
  const [left, right] = [cx - DISC_RADIUS_PX, cx + DISC_RADIUS_PX];
  const sideShade = context.createLinearGradient(left, 0, right, 0);
  sideShade.addColorStop(0, 'rgba(0,0,0,.45)');
  sideShade.addColorStop(0.35, 'rgba(255,255,255,.25)');
  sideShade.addColorStop(1, 'rgba(0,0,0,.55)');

  context.beginPath();
  context.ellipse(cx, top + thickness, DISC_RADIUS_PX, DISC_FACE_PX, 0, 0, Math.PI);
  context.ellipse(cx, top, DISC_RADIUS_PX, DISC_FACE_PX, 0, Math.PI, 0, true);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.fillStyle = sideShade;
  context.fill();

  context.beginPath();
  context.ellipse(cx, top, DISC_RADIUS_PX, DISC_FACE_PX, 0, 0, 2 * Math.PI);
  context.fillStyle = color;
  context.fill();
  context.fillStyle = TOP_LIT;
  context.fill();
  context.strokeStyle = RIM;
  context.lineWidth = 1;
  context.stroke();

  if (!isSlotted) return;

  context.fillStyle = SLOT_SHADOW;
  context.fillRect(cx - SLOT_HALF_WIDTH_PX, top, 2 * SLOT_HALF_WIDTH_PX, DISC_FACE_PX + thickness);
};

/**
 * A classroom mass hanger hung by its eye from (cx, eyeTop): a rod on a base plate, with 50 g slotted masses stacked on the base.
 * The hanger itself is 50 g, so `grams` is a multiple of 50 and at least 50. Returns the size it took, eye to base.
 */
export const drawMassHanger = (context: CanvasRenderingContext2D, cx: number, eyeTop: number, grams: number): HangerSize => {
  const slotted = grams / SLOTTED_GRAMS - 1;
  const rodTop = eyeTop + 2 * EYE_RADIUS_PX;
  const stackTop = rodTop + ROD_ABOVE_STACK_PX;
  const baseTop = stackTop + slotted * SLOTTED_PX;
  const bottom = baseTop + BASE_PX + DISC_FACE_PX;

  drawDisc(context, cx, baseTop, BASE_PX, HANGER_COLOR, false);
  for (let index = 1; index <= slotted; index++) drawDisc(context, cx, baseTop - index * SLOTTED_PX, SLOTTED_PX, SLOTTED_COLOR, true);
  line(context, cx, rodTop, cx, stackTop, HANGER_COLOR, 2.5);
  context.beginPath();
  context.arc(cx, eyeTop + EYE_RADIUS_PX, EYE_RADIUS_PX, 0, 2 * Math.PI);
  context.strokeStyle = HANGER_COLOR;
  context.lineWidth = 2;
  context.stroke();

  return { halfWidth: DISC_RADIUS_PX, height: bottom - eyeTop };
};
