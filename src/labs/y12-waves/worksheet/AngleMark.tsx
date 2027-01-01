import type { ReactNode } from 'react';
import { Label, type Point } from '../../../components/content/worksheet/Diagram';

const ARC_STEPS = 16;
const ARC_RADIUS = 30;
const MIN_LABEL_RADIUS = 45;
const MAX_LABEL_RADIUS = 85;
/** How far a label sits from both lines of a narrow angle. */
const LABEL_CLEARANCE = 14;
/** Puts the middle of the text, not its baseline, on the chosen point. */
const TEXT_DROP = 4;

type AngleMarkProps = {
  readonly center: Point;
  /** A point on one line of the angle, and a point on the other. */
  readonly first: Point;
  readonly second: Point;
  readonly children: ReactNode;
};

const unitToward = (center: Point, toward: Point): Point => {
  const dx = toward[0] - center[0];
  const dy = toward[1] - center[1];
  const length = Math.hypot(dx, dy);

  return [dx / length, dy / length];
};

/** A small arc across the angle between two lines, with its label on the bisector and pushed out far enough to clear both lines. */
export const AngleMark = ({ center, first, second, children }: AngleMarkProps) => {
  const [ux, uy] = unitToward(center, first);
  const [vx, vy] = unitToward(center, second);
  const start = Math.atan2(uy, ux);
  const sweep = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const labelRadius = Math.min(MAX_LABEL_RADIUS, Math.max(MIN_LABEL_RADIUS, LABEL_CLEARANCE / Math.sin(Math.abs(sweep) / 2)));
  const middle = start + sweep / 2;
  const arc = Array.from({ length: ARC_STEPS + 1 }, (_, step) => {
    const angle = start + (sweep * step) / ARC_STEPS;

    return `${center[0] + ARC_RADIUS * Math.cos(angle)},${center[1] + ARC_RADIUS * Math.sin(angle)}`;
  }).join(' ');

  return (
    <>
      <polyline points={arc} fill="none" stroke="currentColor" strokeWidth={1} />
      <Label x={center[0] + labelRadius * Math.cos(middle)} y={center[1] + labelRadius * Math.sin(middle) + TEXT_DROP}>
        {children}
      </Label>
    </>
  );
};
