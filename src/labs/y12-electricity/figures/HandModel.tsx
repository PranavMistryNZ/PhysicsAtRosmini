import { handFaces, type HandMesh } from './handFaces';
import type { Vector3 } from './slapRule';

type HandModelProps = {
  readonly hand: HandMesh;
  /** Where the hand's x axis points: the fingers of the slap rule hand, along the field B. */
  readonly fingers: Vector3;
  /** Where the thumb points: the movement of positive charge. Must be at right angles to the fingers. */
  readonly thumb: Vector3;
  /** Screen position of the hand's middle, in SVG units. */
  readonly x: number;
  readonly y: number;
  /** Length of the hand's longest side, in SVG units. */
  readonly size: number;
  /** Turns the view about the vertical, then the horizontal, screen axis (radians), so a hand pointing into the screen is seen from the side. */
  readonly yaw?: number;
  readonly pitch?: number;
};

/** A shaded hand as plain SVG, drawn back to front. */
export const HandModel = ({ hand, fingers, thumb, x, y, size, yaw = 0, pitch = 0 }: HandModelProps) => (
  <g strokeWidth="0.6" strokeLinejoin="round">
    {handFaces(hand, fingers, thumb, yaw, pitch).map(({ corners, fill }) => {
      const path = corners.map(([px, py], index) => `${index ? 'L' : 'M'}${(x + px * size).toFixed(1)} ${(y - py * size).toFixed(1)}`).join('');

      return <path key={path} d={path} fill={fill} stroke={fill} />;
    })}
  </g>
);
