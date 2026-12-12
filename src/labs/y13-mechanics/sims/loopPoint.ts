import { texNumber as n } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import type { LoopParams } from './loop';
import { G0 } from './mechCommon';

const DEGREES_PER_RADIAN = 180 / Math.PI;
const FULL_TURN_DEGREES = 360;
const SPEED_UNIT = '\\ \\text{m s}^{-1}';
const NEWTONS = '\\ \\text{N}';

/** Whether the car is at this point of the loop on the track, has already left the track before it, or never has the energy to climb this high. */
export type LoopReach = 'on' | 'left' | 'short';

/** Where on the loop the simple equations apply: weight and support force in line at the bottom and top, at right angles at the sides. */
export type LoopPlace = 'bottom' | 'side' | 'top' | 'between';

/** Forces on the car at angle `theta` round the loop, measured from the bottom in the direction of travel. Inward means toward the centre of the loop. */
export type LoopPoint = {
  readonly theta: number;
  readonly height: number;
  readonly speed: number;
  readonly weight: number;
  /** The resultant force toward the centre that moving in this circle needs, mv^2/r. */
  readonly centripetal: number;
  /** The support force the track must give: mv^2/r + mg cos(theta). Negative where the track would have to pull. */
  readonly normal: number;
  readonly reach: LoopReach;
};

/** The angle in whole degrees, from 0 up to 359. */
export const degreesOf = (theta: number) => ((Math.round(theta * DEGREES_PER_RADIAN) % FULL_TURN_DEGREES) + FULL_TURN_DEGREES) % FULL_TURN_DEGREES;

export const placeOf = (theta: number): LoopPlace => {
  const degrees = degreesOf(theta);
  if (degrees === 0) return 'bottom';
  if (degrees === 180) return 'top';

  return degrees === 90 || degrees === 270 ? 'side' : 'between';
};

/** The support force falls all the way to the top, so whether the car stays on the track up to a point is decided at that point, or at the top for points past it. */
const reachOf = ({ h, r }: LoopParams, theta: number): LoopReach => {
  const hardest = Math.min(theta, Math.PI);
  const normalPerWeight = (2 * h) / r - 2 + 3 * Math.cos(hardest);
  if (h > r && normalPerWeight < 0) return 'left';

  return h < r * (1 - Math.cos(hardest)) ? 'short' : 'on';
};

export const loopPointAt = (p: LoopParams, theta: number): LoopPoint => {
  const { h, r, m } = p;
  const height = r * (1 - Math.cos(theta));
  const speedSquared = Math.max(0, 2 * G0 * (h - height));
  const weight = m * G0;
  const centripetal = (m * speedSquared) / r;

  return { theta, height, speed: Math.sqrt(speedSquared), weight, centripetal, normal: centripetal + weight * Math.cos(theta), reach: reachOf(p, theta) };
};

const towardCentre: Record<LoopPlace, string> = {
  bottom: 'At the bottom the centre is straight up. $F_{N}$ points up, toward the centre, and the weight points down, away from it. Taking toward the centre as positive: $F_{N} - mg = \\frac{mv^{2}}{r}$.',
  side: 'At the side the centre is level with the car. $F_{N}$ is horizontal, toward the centre. The weight is vertical, along the track, so none of it points toward the centre: $F_{N} = \\frac{mv^{2}}{r}$.',
  top: 'At the top the centre is straight down. The track pushes down on the car, so $F_{N}$ and the weight both point toward the centre: $F_{N} + mg = \\frac{mv^{2}}{r}$.',
  between:
    'Split the weight into a part along the radius and a part along the track. The radius makes angle $\\theta$ with the downward vertical, so the part along the radius is $mg\\cos\\theta$, pointing away from the centre. Toward the centre: $F_{N} - mg\\cos\\theta = \\frac{mv^{2}}{r}$. Below the centre height $\\cos\\theta > 0$ and the weight pulls away from the centre; above it $\\cos\\theta < 0$ and the weight helps.',
};

const solvedNormal = (place: LoopPlace, { centripetal, weight, normal, theta }: LoopPoint) => {
  if (place === 'bottom') return `$F_{N} = \\frac{mv^{2}}{r} + mg = ${n(centripetal)} + ${n(weight)} = ${n(normal)}${NEWTONS}$`;
  if (place === 'top') return `$F_{N} = \\frac{mv^{2}}{r} - mg = ${n(centripetal)} - ${n(weight)} = ${n(normal)}${NEWTONS}$`;
  if (place === 'side') return `$F_{N} = \\frac{mv^{2}}{r} = ${n(normal)}${NEWTONS}$`;

  return `$F_{N} = \\frac{mv^{2}}{r} + mg\\cos\\theta = ${n(centripetal)} + ${n(weight)} \\times ${n(Math.cos(theta), 3)} = ${n(normal)}${NEWTONS}$`;
};

const alongTrack = (place: LoopPlace, { theta }: LoopPoint) => {
  if (place === 'bottom' || place === 'top') return 'The weight is at right angles to the track here, so no force acts along the track: the speed is not changing at this instant.';

  const isClimbing = theta < Math.PI;
  const effect = isClimbing ? 'against the motion, slowing the car' : 'with the motion, speeding the car up';
  if (place === 'side') return `All of the weight acts along the track, ${effect}: the tangential acceleration is $g = ${n(G0)}\\ \\text{m s}^{-2}$. The resultant force is not toward the centre here.`;

  return `The part of the weight along the track, $mg\\sin\\theta$, acts ${effect}: $a = g\\left|\\sin\\theta\\right| = ${n(G0 * Math.abs(Math.sin(theta)))}\\ \\text{m s}^{-2}$. So the resultant force is not toward the centre: only its part along the radius is $\\frac{mv^{2}}{r}$.`;
};

/** Exam working for the forces on the car at angle `theta` round the loop. */
export const pointWorking = (p: LoopParams, theta: number): WorkingStep[] => {
  const { h, r, m } = p;
  const point = loopPointAt(p, theta);
  const place = placeOf(theta);
  const angle = `${degreesOf(theta)}^{\\circ}`;
  const heightStep = { title: 'Height of this point', text: `$h_{\\theta} = r(1 - \\cos\\theta) = ${n(r)} \\times (1 - \\cos ${angle}) = ${n(point.height)}\\ \\text{m}$ above the bottom of the loop.` };
  const energy = `With no friction, energy is conserved from the start: $mgh = mgh_{\\theta} + \\tfrac{1}{2}mv^{2}$, so $v = \\sqrt{2g(h - h_{\\theta})}$.`;
  if (point.reach === 'short') return [heightStep, { title: 'Speed from energy', text: `${energy} Here $h - h_{\\theta} = ${n(h)} - ${n(point.height)}$ is negative: the car never has the energy to get this high. It stops lower down and rolls back.` }];

  const speedStep = { title: 'Speed from energy', text: `${energy} $v = \\sqrt{2 \\times ${n(G0)} \\times (${n(h)} - ${n(point.height)})} = ${n(point.speed)}${SPEED_UNIT}$` };
  const centripetalStep = {
    title: 'Resultant needed toward the centre',
    text: `To move in a circle the forces must add to a resultant toward the centre of $\\frac{mv^{2}}{r} = \\frac{${n(m)} \\times ${n(point.speed)}^{2}}{${n(r)}} = ${n(point.centripetal)}${NEWTONS}$. This is not an extra force: it is what the weight and $F_{N}$ add up to along the radius.`,
  };
  const forcesStep = { title: 'Forces toward the centre', text: towardCentre[place] };
  const solved = solvedNormal(place, point);
  if (point.reach === 'left') {
    return [heightStep, speedStep, centripetalStep, forcesStep, { title: 'Support force', text: `${solved}. A track can only push, so $F_{N}$ cannot be negative: the car has already left the track before this point and is flying as a projectile.` }];
  }

  const normalStep = { title: 'Support force', text: `${solved}, which is ${n(point.normal / point.weight)} times the weight. This is the apparent weight the riders feel.` };

  return [heightStep, speedStep, centripetalStep, forcesStep, normalStep, { title: 'Along the track', text: alongTrack(place, point) }];
};
