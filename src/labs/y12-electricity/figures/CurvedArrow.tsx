import { ArrowHead } from './Arrow';

type Point = readonly [number, number];

type CurvedArrowProps = {
  /** The cubic Bezier through these four points. */
  readonly points: readonly [Point, Point, Point, Point];
  readonly tone: 'field' | 'force' | 'motion';
};

const TONE_CLASS = { field: 'c4 thin', force: 'c2 thin', motion: 'c3 thin' } as const;
/** How far a head centred on a point reaches past it. */
export const HALF_HEAD = 4.5;

/** A cubic curve with a head sitting on its middle, pointing along the curve from the first to the last point. */
export const CurvedArrow = ({ points: [[x0, y0], [x1, y1], [x2, y2], [x3, y3]], tone }: CurvedArrowProps) => {
  const middle = [(x0 + 3 * x1 + 3 * x2 + x3) / 8, (y0 + 3 * y1 + 3 * y2 + y3) / 8] as const;
  const [slopeX, slopeY] = [x3 + x2 - x1 - x0, y3 + y2 - y1 - y0];
  const length = Math.hypot(slopeX, slopeY);
  const direction = [slopeX / length, slopeY / length] as const;
  const tip = [middle[0] + direction[0] * HALF_HEAD, middle[1] + direction[1] * HALF_HEAD] as const;

  return (
    <>
      <path className={TONE_CLASS[tone]} d={`M${x0} ${y0}C${x1} ${y1} ${x2} ${y2} ${x3} ${y3}`} />
      <ArrowHead tip={tip} direction={direction} tone={tone} />
    </>
  );
};
