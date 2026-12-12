import { arrow, clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import type { CanvasFrame } from '../../../simulation/SimulationCanvas';
import type { LoopParams } from './loop';
import { CAR_LIFT, drawCar, drawSideText, drawTrack, inspectSceneOf, kilonewtons, LEVEL_COLOUR, pixelsPerNewton, spotAt, tipLabel, type Scene, type SceneLine, type Spot } from './LoopSim.scene';
import { degreesOf, loopPointAt, placeOf, type LoopPlace, type LoopPoint } from './loopPoint';
import { circle, plain } from './mechCommon';

export const NET_COLOUR = palette.green;
const ANGLE_MARK_RADIUS = 20;
const ANGLE_LABEL_GAP = 10;
/** The support force and the resultant both lie along the radius, so they are drawn this far either side of it. */
const SIDE_STEP = 7;
/** The grip sits outside the loop, clear of the arrows that point to the centre. */
const GRIP_OUT = 22;
const SHORTEST_LABELLED = 14;
const COMPONENT_DASH = [4, 3];
/** The largest force, the support force at the bottom, reaches this share of the way to the centre. */
const LONGEST_ARROW_SHARE = 0.7;

const RADIAL_EQUATION: Record<LoopPlace, string> = {
  bottom: 'FN - mg = mv²/r',
  side: 'FN = mv²/r',
  top: 'FN + mg = mv²/r',
  between: 'FN - mg cos θ = mv²/r',
};

const REACH_NOTE = {
  left: 'The car left the track before here',
  short: 'The car never gets this high',
} as const;

const dashedArrow = (context: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, label: string) => {
  context.setLineDash(COMPONENT_DASH);
  arrow(context, x, y, x + dx, y + dy, palette.red, 1.4, 7);
  context.setLineDash([]);
  if (Math.hypot(dx, dy) > SHORTEST_LABELLED) plain(context, label, x + dx * 1.1, y + dy * 1.1 + 4, palette.red, 10, dx < 0 ? 'right' : 'left', 'middle');
};

/** Weight, its parts along the radius and along the track, the support force and the resultant toward the centre. */
const drawForces = (context: CanvasRenderingContext2D, point: LoopPoint, spot: Spot, scale: number) => {
  const x = spot.x + spot.nx * CAR_LIFT;
  const y = spot.y + spot.ny * CAR_LIFT;
  const weightLength = point.weight * scale;
  arrow(context, x, y, x, y + weightLength, palette.red, 2.6);
  plain(context, `mg = ${kilonewtons(point.weight)}`, x + 8, y + weightLength + 6, palette.red, 11, 'left', 'middle');
  if (point.reach !== 'on') return;

  // The weight (straight down on screen) split along the outward normal and along the track. At the bottom, top and sides one part is the whole weight, already drawn.
  if (placeOf(point.theta) === 'between') {
    const alongNormal = weightLength * spot.ny;
    const radialX = spot.nx * alongNormal;
    const radialY = spot.ny * alongNormal;
    dashedArrow(context, x, y, radialX, radialY, 'mg cos θ');
    dashedArrow(context, x, y, -radialX, weightLength - radialY, 'mg sin θ');
  }

  const sideX = -spot.ny * SIDE_STEP;
  const sideY = spot.nx * SIDE_STEP;
  const normalTipX = x - sideX + spot.nx * point.normal * scale;
  const normalTipY = y - sideY + spot.ny * point.normal * scale;
  arrow(context, x - sideX, y - sideY, normalTipX, normalTipY, palette.cyan, 2.6);
  tipLabel(context, `FN = ${kilonewtons(point.normal)}`, normalTipX, normalTipY, spot.nx, spot.ny, palette.cyan);

  const netTipX = x + sideX + spot.nx * point.centripetal * scale;
  const netTipY = y + sideY + spot.ny * point.centripetal * scale;
  arrow(context, x + sideX, y + sideY, netTipX, netTipY, NET_COLOUR, 2.6);
};

const drawAngle = (context: CanvasRenderingContext2D, { cx, gy, radius }: Scene, spot: Spot, theta: number) => {
  const centreY = gy - radius;
  line(context, cx, centreY, cx, centreY + radius, LEVEL_COLOUR, 1.2, [5, 5]);
  line(context, cx, centreY, spot.x, spot.y, LEVEL_COLOUR, 1.2, [5, 5]);
  circle(context, cx, centreY, 3, palette.muted);

  // Down on screen is a quarter turn in canvas angles, and the car moves anticlockwise on screen.
  const down = Math.PI / 2;
  context.strokeStyle = palette.muted;
  context.lineWidth = 1.2;
  context.beginPath();
  context.arc(cx, centreY, ANGLE_MARK_RADIUS, down, down - theta, true);
  context.stroke();
  const middle = down - theta / 2;
  const labelRadius = ANGLE_MARK_RADIUS + ANGLE_LABEL_GAP;
  plain(context, 'θ', cx + labelRadius * Math.cos(middle), centreY + labelRadius * Math.sin(middle), palette.muted, 11, 'center', 'middle');
};

const sideLines = (point: LoopPoint): SceneLine[] => {
  const angle = { text: `θ = ${degreesOf(point.theta)}° from the bottom`, color: palette.muted };
  const weight = { text: `Fw = mg = ${kilonewtons(point.weight)}`, color: palette.red };
  if (point.reach !== 'on') return [angle, weight, { text: REACH_NOTE[point.reach], color: palette.red }];

  return [
    angle,
    { text: `speed v = ${fixed(point.speed, 1)} m s⁻¹`, color: palette.yellow },
    { text: `FN = ${kilonewtons(point.normal)} = ${fixed(point.normal / point.weight, 2)} mg`, color: palette.cyan },
    weight,
    { text: `net toward centre = mv²/r = ${kilonewtons(point.centripetal)}`, color: NET_COLOUR },
    { text: `toward centre: ${RADIAL_EQUATION[placeOf(point.theta)]}`, color: palette.ink },
  ];
};

/** The car held at angle `theta` round the loop, with every force on it and how they add toward the centre. */
export const drawInspect = ({ context, width, height }: CanvasFrame, p: LoopParams, theta: number, sceneOut: { current: Scene }) => {
  clear(context, width, height);
  const scene = inspectSceneOf(width, height, p);
  sceneOut.current = scene;
  drawTrack(context, scene, false);

  const point = loopPointAt(p, theta);
  const spot = spotAt(scene, p, theta * p.r);
  drawAngle(context, scene, spot, theta);
  drawCar(context, spot.x, spot.y, spot.tilt);
  drawGrip(context, spot.x - spot.nx * GRIP_OUT, spot.y - spot.ny * GRIP_OUT);
  drawForces(context, point, spot, pixelsPerNewton(p, scene.radius * LONGEST_ARROW_SHARE));
  drawSideText(context, scene, height, sideLines(point), 'Drag the car round the loop to see the forces at any point');
};
