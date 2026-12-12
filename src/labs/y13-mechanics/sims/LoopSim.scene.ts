import { line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { approachAt, BEND_RADII, EXIT_RADII, FLAT_RADII, loopLength, MAX_DROP_RATIO, RAMP_ANGLE, type LoopParams } from './loop';
import { G0, isNarrow, plain, TAU } from './mechCommon';

const SCENE_HEIGHT_NARROW = 330;
export const MARGIN = 30;
const GROUND_GAP = 24;
const LONGEST_ARROW = 90;
/** The force arrows start this far from the track, at the middle of the car. */
export const CAR_LIFT = 10;
export const LEVEL_COLOUR = '#3a4868';
const TRACK_COLOUR = '#5a6886';
const RAMP_RUN_RATIO = MAX_DROP_RATIO / Math.tan(RAMP_ANGLE);
const TEXT_GAP = 36;
const LINE_GAP = 20;
/** Room above the inspected loop for the grip and arrow labels at the top. */
const INSPECT_HEADROOM = 50;
/** Width kept for the side text beside the inspected loop. */
const SIDE_TEXT_WIDTH = 300;
/** Widths of the inspected loop scene in loop radii: some flat and ramp before the loop, the loop, and the exit. */
const INSPECT_WIDE_WIDTHS = 3;
const INSPECT_NARROW_WIDTHS = 2.4;
/** Room outside the loop on a narrow canvas for the grip and the weight label when the car is at the side. */
const CAR_SIDE_ROOM = 60;
/** On a narrow canvas the text starts this far under the ground, clear of the weight label below the car at the bottom. */
const NARROW_TEXT_DROP = 76;

export type Scene = { readonly scale: number; readonly cx: number; readonly gy: number; readonly radius: number; readonly isNarrow: boolean; readonly width: number };
export type Spot = { readonly x: number; readonly y: number; readonly tilt: number; readonly nx: number; readonly ny: number };
/** A line of side text. `isMaths` typesets it: single letters in italics, `_N` as a subscript. */
export type SceneLine = { readonly text: string; readonly color: string; readonly isMaths?: boolean };

export const sceneOf = (width: number, height: number, p: LoopParams): Scene => {
  const narrow = isNarrow(width);
  const sceneHeight = narrow ? SCENE_HEIGHT_NARROW : height;
  const fitHeight = (sceneHeight - 2 * GROUND_GAP - 10) / (MAX_DROP_RATIO + 0.3);
  const fitWidth = (width - 2 * MARGIN) / (FLAT_RADII + RAMP_RUN_RATIO + 1 + 1.4);
  const radius = Math.min(fitHeight, fitWidth);

  return { scale: radius / p.r, cx: MARGIN + (FLAT_RADII + RAMP_RUN_RATIO) * radius, gy: sceneHeight - GROUND_GAP, radius, isNarrow: narrow, width };
};

/** A larger loop for inspecting forces, with the side text beside it (under it on a narrow canvas). Only the foot of the ramp shows. */
export const inspectSceneOf = (width: number, height: number, p: LoopParams): Scene => {
  const narrow = isNarrow(width);
  const sceneHeight = narrow ? SCENE_HEIGHT_NARROW : height;
  const fitHeight = (sceneHeight - GROUND_GAP - INSPECT_HEADROOM) / 2;
  const radius = narrow ? Math.min(fitHeight, (width - 2 * MARGIN - CAR_SIDE_ROOM) / INSPECT_NARROW_WIDTHS) : Math.min(fitHeight, (width - SIDE_TEXT_WIDTH - 2 * MARGIN) / INSPECT_WIDE_WIDTHS);
  const cx = narrow ? width - MARGIN - CAR_SIDE_ROOM - radius : width - SIDE_TEXT_WIDTH - TEXT_GAP - radius;

  return { scale: radius / p.r, cx, gy: sceneHeight - GROUND_GAP, radius, isNarrow: narrow, width };
};

/** Where the car's wheels touch the track on screen, which way it tilts, and the screen direction pointing away from the track surface. */
export const spotAt = (scene: Scene, p: LoopParams, u: number): Spot => {
  const { scale, cx, gy, radius } = scene;
  if (u <= 0) {
    const { x, y, slope } = approachAt(p.r, u);

    return { x: cx + x * scale, y: gy - y * scale, tilt: slope, nx: Math.sin(slope), ny: -Math.cos(slope) };
  }
  if (u < loopLength(p.r)) {
    const phi = u / p.r;

    return { x: cx + radius * Math.sin(phi), y: gy - radius + radius * Math.cos(phi), tilt: -phi, nx: -Math.sin(phi), ny: -Math.cos(phi) };
  }

  return { x: cx + (u - loopLength(p.r)) * scale, y: gy, tilt: 0, nx: 0, ny: -1 };
};

/** The angle round the loop, from the bottom in the direction of travel, of the point on the loop nearest a screen position. */
export const angleOnLoop = ({ cx, gy, radius }: Scene, x: number, y: number) => {
  const angle = Math.atan2(x - cx, y - (gy - radius));

  return (angle + TAU) % TAU;
};

export const drawCar = (context: CanvasRenderingContext2D, x: number, y: number, tilt: number) => {
  context.save();
  context.translate(x, y);
  context.rotate(tilt);
  context.fillStyle = '#d9534f';
  context.fillRect(-14, -16, 28, 14);
  context.fillStyle = '#111';
  context.beginPath();
  context.arc(-8, 0, 4, 0, TAU);
  context.arc(8, 0, 4, 0, TAU);
  context.fill();
  context.restore();
};

export const drawTrack = (context: CanvasRenderingContext2D, { cx, gy, radius, width }: Scene, isTopLabelled: boolean) => {
  line(context, 8, gy, width - 8, gy, '#2a3550', 2);
  context.strokeStyle = TRACK_COLOUR;
  context.lineWidth = 6;
  context.beginPath();
  context.moveTo(cx - (FLAT_RADII + RAMP_RUN_RATIO) * radius, gy - MAX_DROP_RATIO * radius);
  // The ramp and the flat meet at this corner; arcTo rounds it with the same bend the car follows.
  context.arcTo(cx - FLAT_RADII * radius, gy, cx, gy, BEND_RADII * radius);
  context.lineTo(cx + EXIT_RADII * radius, gy);
  context.stroke();
  context.beginPath();
  context.arc(cx, gy - radius, radius, 0, TAU);
  context.stroke();
  if (isTopLabelled) plain(context, 'top of loop', cx, gy - 2 * radius - 12, palette.muted, 10, 'center');
};

export const kilonewtons = (newtons: number) => `${fixed(newtons / 1000, 1)} kN`;

/** One scale for every force arrow: the largest force on the loop, at the bottom, gets the longest arrow. */
export const pixelsPerNewton = (p: LoopParams, longestArrow = LONGEST_ARROW) => longestArrow / (p.m * G0 * ((2 * p.h) / p.r + 1));

/** A label just beyond an arrow tip, on the side the arrow points to. */
export const tipLabel = (context: CanvasRenderingContext2D, text: string, tipX: number, tipY: number, dx: number, dy: number, color: string) => {
  const isSideways = Math.abs(dx) > 0.5;
  const align = isSideways ? (dx > 0 ? 'left' : 'right') : 'right';

  plain(context, text, tipX + (isSideways ? dx * 8 : -8), tipY + (isSideways ? 0 : dy * 8), color, 11, align, 'middle');
};

/** The value lines beside the loop (under the scene on a narrow canvas), and a hint on how to use the canvas. */
export const drawSideText = (context: CanvasRenderingContext2D, scene: Scene, height: number, lines: readonly SceneLine[], hint: string | undefined) => {
  const { cx, gy, radius } = scene;
  const textX = scene.isNarrow ? MARGIN : cx + radius + TEXT_GAP;
  const textY = scene.isNarrow ? gy + NARROW_TEXT_DROP : 44;
  lines.forEach(({ text, color, isMaths }, index) => (isMaths ? drawRichText : plain)(context, text, textX, textY + index * LINE_GAP, color, isMaths ? 13 : 12, 'left'));
  if (hint) plain(context, hint, textX, scene.isNarrow ? textY + lines.length * LINE_GAP : height - 14, palette.muted, 10, 'left');
};
