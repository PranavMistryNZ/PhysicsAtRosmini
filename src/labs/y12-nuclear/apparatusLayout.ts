import type { FoilSize } from './goldFoil';
import type { Fault, PartId } from './rutherfordParts';

export const MAX_ANGLE = 160;
/** Half the angle by which the beam fans out before the foil when the collimator is missing. */
export const SPREAD_DEGREES = 8;
export const SCREEN_HALF = 11;

/** How well the scattering angle is known, as plus or minus degrees. */
export const angleUncertainty = (fault: Fault) => (fault === 'no-collimator' ? SPREAD_DEGREES : 2);

export type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Point = { readonly x: number; readonly y: number };

export type Layout = {
  readonly vessel: Rect;
  readonly block: Rect;
  readonly source: Rect;
  readonly collimatorPlates: readonly [Rect, Rect];
  readonly foil: Rect;
  readonly pivot: Point;
  readonly screen: Point;
  readonly tubeEnd: Point;
  /** Where each part answers a tap, tested in this order. */
  readonly hits: readonly (readonly [PartId, Rect])[];
};

const TAP_PADDING = 8;

const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

const grown = ({ x, y, w, h }: Rect) => rect(x - TAP_PADDING, y - TAP_PADDING, w + 2 * TAP_PADDING, h + 2 * TAP_PADDING);

const around = (centre: Point, half: number) => rect(centre.x - half, centre.y - half, 2 * half, 2 * half);

/** Top view of the apparatus. The beam runs left to right and the detector angle is measured from straight on. */
export const layoutApparatus = ({ width, height }: FoilSize, angleDegrees: number): Layout => {
  const middle = height / 2;
  const radius = Math.min(0.34 * height, 0.2 * width);
  const radians = (angleDegrees * Math.PI) / 180;
  const pivot = { x: width * 0.55, y: middle };
  const along = (distance: number) => ({ x: pivot.x + distance * Math.cos(radians), y: pivot.y - distance * Math.sin(radians) });
  const screen = along(radius);
  const tubeEnd = along(radius + 0.14 * height);

  const vessel = rect(width * 0.02, height * 0.04, width * 0.96, height * 0.92);
  const block = rect(width * 0.05, middle - height * 0.12, width * 0.13, height * 0.24);
  const source = around({ x: block.x + block.w * 0.5, y: middle }, 5);
  const gapHalf = height * 0.02;
  const plateX = width * 0.3;
  const plateWidth = width * 0.025;
  const plateReach = height * 0.17;
  const collimatorPlates: readonly [Rect, Rect] = [rect(plateX, middle - plateReach, plateWidth, plateReach - gapHalf), rect(plateX, middle + gapHalf, plateWidth, plateReach - gapHalf)];
  const foil = rect(pivot.x - 2, middle - height * 0.14, 4, height * 0.28);

  const tube = rect(Math.min(screen.x, tubeEnd.x), Math.min(screen.y, tubeEnd.y), Math.abs(tubeEnd.x - screen.x), Math.abs(tubeEnd.y - screen.y));
  const arm = around({ x: (pivot.x + screen.x) / 2, y: (pivot.y + screen.y) / 2 }, height * 0.04);
  const collimator = rect(plateX, middle - plateReach, plateWidth, 2 * plateReach);

  return {
    vessel,
    block,
    source,
    collimatorPlates,
    foil,
    pivot,
    screen,
    tubeEnd,
    hits: [
      ['screen', grown(tube)],
      ['foil', grown(foil)],
      ['mount', arm],
      ['collimator', grown(collimator)],
      ['source', grown(source)],
      ['shield', block],
      ['chamber', vessel],
    ],
  };
};

/** The point at `offset` (-1 to 1) across the ZnS screen, which lies square to the line from the foil. */
export const onScreen = ({ pivot, screen }: Layout, offset: number): Point => {
  const radius = Math.hypot(screen.x - pivot.x, screen.y - pivot.y);

  return { x: screen.x - ((screen.y - pivot.y) / radius) * offset * SCREEN_HALF, y: screen.y + ((screen.x - pivot.x) / radius) * offset * SCREEN_HALF };
};

export const partAt = ({ hits }: Layout, x: number, y: number): PartId | null =>
  hits.find(([, { x: left, y: top, w, h }]) => x >= left && x <= left + w && y >= top && y <= top + h)?.[0] ?? null;
