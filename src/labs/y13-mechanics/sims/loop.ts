import { fixed } from '../../../simulation/format';
import { texNumber as n } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { G0, TAU } from './mechCommon';

export const RAMP_ANGLE = (50 * Math.PI) / 180;
/** The highest the car can be dragged, in loop radii. */
export const MAX_DROP_RATIO = 4;
/** Drop height, in loop radii, at which the car just gets round: v^2 = rg at the top. */
export const JUST_ROUND_RATIO = 2.5;
export const MIN_DROP = 1;
const TIME_SCALE = 0.7;
const STEP_SECONDS = 0.0005;
const TRAIL_SECONDS = 0.02;
const MIN_FLIGHT_SECONDS = 0.02;
/** From the loop to where the ramp line meets the ground, in loop radii. */
export const FLAT_RADII = 1.5;
/** Radius of the curve that joins the ramp to the flat, in loop radii. */
export const BEND_RADII = 0.8;
/** The flat run after the loop, in loop radii. */
export const EXIT_RADII = 1;
const NEGATIVE_TOLERANCE = 1e-9;
const CLOSE_FRACTION = 0.04;
const SPEED_UNIT = '\\ \\text{m s}^{-1}';

export type LoopParams = { readonly h: number; readonly r: number; readonly m: number };
export type LoopOutcome = 'made' | 'left' | 'back';
export type LoopPrediction = 'makes' | 'falls';
export type Flight = { x: number; y: number; vx: number; vy: number; t: number; trail: [number, number][] };
/** `u` is the distance along the track: negative before the loop (the ramp, then the flat), 0 at the bottom of the loop, 2 pi r on the way out. */
export type LoopRun = { u: number; v: number; isReleased: boolean; isFinished: boolean; outcome: LoopOutcome | undefined; free: Flight | undefined };

export const loopLength = (r: number) => TAU * r;

export const justRoundHeight = (r: number) => JUST_ROUND_RATIO * r;

export const criticalTopSpeed = (r: number) => Math.sqrt(G0 * r);

const bendRadius = (r: number) => BEND_RADII * r;

const bendLength = (r: number) => bendRadius(r) * RAMP_ANGLE;

/** Height of the top of the bend, where the straight ramp starts. */
const bendTop = (r: number) => bendRadius(r) * (1 - Math.cos(RAMP_ANGLE));

/** The straight flat between the bend and the loop: the bend starts short of the corner by R tan(angle / 2). */
export const flatLength = (r: number) => FLAT_RADII * r - bendRadius(r) * Math.tan(RAMP_ANGLE / 2);

const isOnBend = (r: number, u: number) => u < -flatLength(r) && u > -flatLength(r) - bendLength(r);

/** The track before the loop: position in metres from the bottom of the loop (y up) and the slope angle, which grows round the bend to the ramp angle. */
export const approachAt = (r: number, u: number) => {
  const flat = flatLength(r);
  if (u >= -flat) return { x: u, y: 0, slope: 0 };

  const bend = bendRadius(r);
  const slope = Math.min(RAMP_ANGLE, (-flat - u) / bend);
  const up = Math.max(0, -flat - bendLength(r) - u);

  return { x: -flat - bend * Math.sin(slope) - up * Math.cos(RAMP_ANGLE), y: bend * (1 - Math.cos(slope)) + up * Math.sin(RAMP_ANGLE), slope };
};

/** Where the car starts: the point before the loop at the drop height. */
export const startOf = ({ h, r }: LoopParams) => {
  if (h <= bendTop(r)) return -flatLength(r) - bendRadius(r) * Math.acos(1 - h / bendRadius(r));

  return -flatLength(r) - bendLength(r) - (h - bendTop(r)) / Math.sin(RAMP_ANGLE);
};

export const newRun = (p: LoopParams): LoopRun => ({ u: startOf(p), v: 0, isReleased: false, isFinished: false, outcome: undefined, free: undefined });

export const heightAt = (p: LoopParams, u: number) => {
  if (u <= 0) return approachAt(p.r, u).y;

  return u <= loopLength(p.r) ? p.r * (1 - Math.cos(u / p.r)) : 0;
};

/** Speed from energy conservation, with no friction. */
export const speedAt = (p: LoopParams, u: number) => Math.sqrt(Math.max(0, 2 * G0 * (p.h - heightAt(p, u))));

/** Normal force from the track: mg cos(slope) on the straights, plus mv^2/R on the bend and in the loop. */
export const supportForce = (p: LoopParams, u: number) => {
  const weight = p.m * G0;
  const speed = speedAt(p, u);
  if (u >= loopLength(p.r)) return weight;
  if (u > 0) return (p.m * speed * speed) / p.r + weight * Math.cos(u / p.r);

  const { slope } = approachAt(p.r, u);
  const turning = isOnBend(p.r, u) ? (p.m * speed * speed) / bendRadius(p.r) : 0;

  return weight * Math.cos(slope) + turning;
};

/** What energy conservation says will happen: it gets round at 2.5r, leaves the track above the centre height, and rolls back below it. */
export const expectedOutcome = ({ h, r }: Pick<LoopParams, 'h' | 'r'>): LoopOutcome => {
  if (h >= justRoundHeight(r)) return 'made';

  return h > r ? 'left' : 'back';
};

const leaveTrack = (run: LoopRun, p: LoopParams) => {
  const phi = run.u / p.r;
  const speed = speedAt(p, run.u);
  run.outcome = 'left';
  run.free = { x: p.r * Math.sin(phi), y: -p.r * Math.cos(phi), vx: speed * Math.cos(phi), vy: speed * Math.sin(phi), t: 0, trail: [] };
};

const trackStep = (run: LoopRun, p: LoopParams, dt: number) => {
  const end = loopLength(p.r);
  const isInLoop = run.u > 0 && run.u < end;
  const downhill = run.u <= 0 ? G0 * Math.sin(approachAt(p.r, run.u).slope) : 0;
  const acceleration = isInLoop ? -G0 * Math.sin(run.u / p.r) : downhill;
  run.v += acceleration * dt;
  run.u += run.v * dt;

  if (run.u > end + EXIT_RADII * p.r) Object.assign(run, { v: 0, isFinished: true });
  if (run.outcome === undefined && run.u >= end) run.outcome = 'made';
  if (run.outcome === undefined && run.u > 0 && run.v < 0) run.outcome = 'back';
  if (run.outcome === undefined && run.u > 0 && run.u < end && supportForce(p, run.u) < -NEGATIVE_TOLERANCE * p.m * G0) leaveTrack(run, p);
};

const flightStep = (run: LoopRun, p: LoopParams, free: Flight, dt: number) => {
  free.t += dt;
  free.vy -= G0 * dt;
  free.x += free.vx * dt;
  free.y += free.vy * dt;
  if (free.t >= (free.trail.length + 1) * TRAIL_SECONDS) free.trail.push([free.x, free.y]);
  if (free.t > MIN_FLIGHT_SECONDS && Math.hypot(free.x, free.y) >= p.r) run.isFinished = true;
};

export const advance = (run: LoopRun, p: LoopParams, seconds: number) => {
  let remaining = seconds * TIME_SCALE;
  while (remaining > 0 && run.isReleased && !run.isFinished) {
    const dt = Math.min(STEP_SECONDS, remaining);
    remaining -= dt;
    if (run.free) flightStep(run, p, run.free, dt);
    else trackStep(run, p, dt);
  }
};

export const predictionVerdict = (prediction: LoopPrediction, outcome: LoopOutcome) => ((prediction === 'makes') === (outcome === 'made') ? 'Your prediction was right.' : 'Your prediction was wrong.');

export const outcomeLine = (p: LoopParams, outcome: LoopOutcome) => {
  const topSpeed = criticalTopSpeed(p.r);
  if (outcome === 'made') return `The car made it round. At the top it needed at least $\\sqrt{rg}$ = ${fixed(topSpeed, 1)} m s⁻¹ and had ${fixed(Math.sqrt(2 * G0 * (p.h - 2 * p.r)), 1)} m s⁻¹.`;
  if (outcome === 'left') return `The car left the track: before the top the support force would have had to be negative (the top needs ${fixed(topSpeed, 1)} m s⁻¹).`;

  return 'The car never got above the centre height, so the support force stayed positive and it rolled back down.';
};

/** How close the student's drop height is to the smallest one that gets round. */
export const challengeFeedback = (p: LoopParams, outcome: LoopOutcome) => {
  const minimum = justRoundHeight(p.r);
  const gap = fixed(Math.abs(p.h - minimum), 2);
  if (outcome !== 'made') return `Too low: ${gap} m short of the smallest drop that works. Raise it and try again.`;
  if (p.h - minimum <= CLOSE_FRACTION * minimum) return `Spot on: only ${gap} m above the smallest drop that works, 2.5 r = ${fixed(minimum, 2)} m.`;

  return `It got round, with ${gap} m to spare. Lower the drop and try again.`;
};

const yourDropStep = ({ h, r }: LoopParams): WorkingStep => {
  const title = 'Your drop height';
  const justRound = justRoundHeight(r);
  const topSquared = 2 * G0 * (h - 2 * r);
  const topSpeed = `$v_{t} = \\sqrt{2g(h - 2r)} = \\sqrt{2 \\times ${n(G0)} \\times (${n(h)} - ${n(2 * r)})} = ${n(Math.sqrt(Math.max(topSquared, 0)))}${SPEED_UNIT}$`;
  if (h >= justRound) return { title, text: `$h = ${n(h)}\\ \\text{m}$ is at least $2.5r = ${n(justRound)}\\ \\text{m}$. Speed at the top ${topSpeed}, which is at least the critical $${n(criticalTopSpeed(r))}${SPEED_UNIT}$, so the car stays on the track and gets round.` };
  if (h >= 2 * r) return { title, text: `$h = ${n(h)}\\ \\text{m}$ is below $2.5r = ${n(justRound)}\\ \\text{m}$. If it stayed on the track, the speed at the top would be ${topSpeed}, below the critical $${n(criticalTopSpeed(r))}${SPEED_UNIT}$. The weight alone is more than the centripetal force needed, so $F_{N}$ would be negative: the car leaves the track before the top.` };
  if (h > r) return { title, text: `$h = ${n(h)}\\ \\text{m}$ is below the loop diameter $2r = ${n(2 * r)}\\ \\text{m}$, so the car cannot reach the top. Above the centre height the support force becomes negative first, so it leaves the track.` };

  return { title, text: `$h = ${n(h)}\\ \\text{m}$ is no more than the loop radius $r = ${n(r)}\\ \\text{m}$. The car stops below the centre height, where $F_{N}$ is still positive, and rolls back down.` };
};

/** Exam working for a car released from drop height h into a loop of radius r. */
export const loopWorking = (p: LoopParams): WorkingStep[] => {
  const { h, r, m } = p;
  const weight = m * G0;
  const topSpeed = criticalTopSpeed(r);
  const topKinetic = 0.5 * m * topSpeed * topSpeed;
  const topPotential = m * G0 * 2 * r;
  const entrySpeed = Math.sqrt(5 * G0 * r);
  const justRound = justRoundHeight(r);
  const bottomSpeedSquared = 2 * G0 * h;
  const bottomForce = (m * bottomSpeedSquared) / r + weight;

  return [
    { title: 'Critical speed at the top', text: `At the top the weight and $F_{N}$ both point to the centre. The least speed has $F_{N} = 0$, so the weight alone is the centripetal force: $mg = \\frac{mv^{2}}{r}$, so $v = \\sqrt{rg} = \\sqrt{${n(r)} \\times ${n(G0)}} = ${n(topSpeed)}${SPEED_UNIT}$.` },
    { title: 'Energy at the top', text: `$E_{k} = \\tfrac{1}{2}mv^{2} = \\tfrac{1}{2} \\times ${n(m)} \\times ${n(topSpeed)}^{2} = ${n(topKinetic)}\\ \\text{J}$ and $E_{p} = mgh = ${n(m)} \\times ${n(G0)} \\times ${n(2 * r)} = ${n(topPotential)}\\ \\text{J}$, because the top is $2r$ above the bottom.` },
    { title: 'Entry speed from energy', text: `$E_{k}$ at the bottom = $E_{k}$ top + $E_{p}$ top = ${n(topKinetic)} + ${n(topPotential)} = ${n(topKinetic + topPotential)}\\ \\text{J}$, so $v_{b} = \\sqrt{\\frac{2E_{k}}{m}} = ${n(entrySpeed)}${SPEED_UNIT}$ (that is $\\sqrt{5rg}$).` },
    {
      title: 'Normal force',
      text: `On the flat approach the car is in equilibrium: $F_{N} = mg = ${n(weight)}\\ \\text{N}$. At the bottom of your loop $v_{b} = \\sqrt{2gh} = ${n(Math.sqrt(bottomSpeedSquared))}${SPEED_UNIT}$ and the net force points up to the centre: $F_{N} - mg = \\frac{mv^{2}}{r}$, so $F_{N} = \\frac{mv^{2}}{r} + mg = ${n(bottomForce - weight)} + ${n(weight)} = ${n(bottomForce)}\\ \\text{N}$, which is ${n(bottomForce / weight)} times the weight and the largest on the loop. At the top of the critical case $F_{N} = 0$.`,
    },
    { title: 'Drop height', text: `$mgh = \\tfrac{1}{2}mv_{b}^{2}$, so $h = \\frac{v_{b}^{2}}{2g} = \\frac{${n(entrySpeed)}^{2}}{2 \\times ${n(G0)}} = ${n(justRound)}\\ \\text{m}$, which is $2.5r$. The loop diameter is $2r = ${n(2 * r)}\\ \\text{m}$: the drop must be more than the diameter because the car still has kinetic energy at the top.` },
    yourDropStep(p),
    { title: 'Sense check', text: 'The mass cancels in $mg = \\frac{mv^{2}}{r}$ and in $mgh = \\tfrac{1}{2}mv^{2}$, so the critical speed and the minimum drop height do not depend on the mass. Only the forces in newtons do.' },
  ];
};
