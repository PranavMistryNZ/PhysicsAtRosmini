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

/** Toward the centre as positive: how the forces add along the radius, then that solved for the support force. */
const RADIAL_ALGEBRA: Record<LoopPlace, { readonly balance: string; readonly solved?: string }> = {
  bottom: { balance: 'F_N - mg = mv²/r', solved: 'F_N = mv²/r + mg' },
  side: { balance: 'F_N = mv²/r' },
  top: { balance: 'F_N + mg = mv²/r', solved: 'F_N = mv²/r - mg' },
  between: { balance: 'F_N - mg cos θ = mv²/r', solved: 'F_N = mv²/r + mg cos θ' },
};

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

const maths = (text: string, color: string): SceneLine => ({ text, color, isMaths: true });

/** The numbers put into the solved support force equation. */
const substituted = (place: LoopPlace, { centripetal, weight, theta }: LoopPoint) => {
  const resultant = kilonewtons(centripetal);
  const mg = kilonewtons(weight);
  if (place === 'bottom') return `= ${resultant} + ${mg}`;
  if (place === 'top') return `= ${resultant} - ${mg}`;

  return `= ${resultant} + ${mg} × (${fixed(Math.cos(theta), 2)})`;
};

const alongTrackLine = (place: LoopPlace, theta: number) => {
  if (place === 'bottom' || place === 'top') return 'Along the track: no force, speed steady here';

  return `Along the track: mg sin θ ${theta < Math.PI ? 'slows the car' : 'speeds the car up'}`;
};

/** The working for the forces at this point, step by step, as drawn beside the loop. */
const sideLines = (point: LoopPoint): SceneLine[] => {
  const { theta, reach } = point;
  const place = placeOf(theta);
  const angle = maths(`θ = ${degreesOf(theta)}° from the bottom`, palette.muted);
  const energy = maths('v² = 2g(h - r(1 - cos θ))', palette.yellow);
  if (reach === 'short') return [angle, energy, { text: 'v² comes out negative: the car never gets this high', color: palette.red }];

  const { balance, solved } = RADIAL_ALGEBRA[place];
  const forces = [
    angle,
    energy,
    maths(`v = ${fixed(point.speed, 1)} m s⁻¹`, palette.yellow),
    maths(`mg = ${kilonewtons(point.weight)}`, palette.red),
    maths(`mv²/r = ${kilonewtons(point.centripetal)}`, NET_COLOUR),
    { text: 'Toward the centre as positive:', color: palette.muted },
    maths(balance, palette.ink),
    ...(solved ? [maths(solved, palette.cyan), maths(substituted(place, point), palette.cyan)] : []),
  ];
  if (reach === 'left') {
    const leftNote = point.normal < 0 ? 'F_N < 0, but the track cannot pull: the car has left it' : 'F_N fell below zero before here: the car has left the track';

    return [...forces, maths(`F_N = ${kilonewtons(point.normal)}`, palette.cyan), maths(leftNote, palette.red)];
  }

  return [...forces, maths(`F_N = ${kilonewtons(point.normal)} = ${fixed(point.normal / point.weight, 2)} mg`, palette.cyan), maths(alongTrackLine(place, theta), palette.muted)];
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
