import type { Point } from '../../../simulation/drawing';

/**
 * Ray diagrams drawn by the student, in grid squares. The mirror or lens is the line x = 0 and the object stands on the
 * principal axis to its left, so a mirror sends rays back to the left and a lens lets them carry on to the right.
 */
export type Optic = 'plane' | 'concave' | 'convex' | 'converging' | 'diverging';

export type DiagramCase = { readonly optic: Optic; readonly objectDistance: number };

/** The ray leaves the object's tip, turns at `hit` on the line x = 0, and then passes through `through`. */
export type Ray = { readonly hit: Point; readonly through: Point };
export type Segment = readonly [Point, Point];

export type Nature = 'real' | 'virtual';
export type Orientation = 'upright' | 'inverted';
export type Size = 'magnified' | 'same size' | 'diminished';
export type Features = { readonly nature?: Nature; readonly orientation?: Orientation; readonly size?: Size };

export type Drawing = { readonly rays: readonly Ray[]; readonly dashes: readonly Segment[]; readonly image?: Point };

export type RayVerdict = { readonly isCorrect: boolean; readonly text: string };

export type DiagramVerdict = {
  readonly rays: readonly RayVerdict[];
  readonly raysText: string;
  readonly isImagePlaced: boolean;
  readonly imageText: string;
  readonly features: { readonly [Key in keyof Features]-?: boolean };
  readonly isDone: boolean;
};

export const OBJECT_HEIGHT = 2;
export const FOCAL_LENGTH = 4;
export const GRID_STEP = 0.5;
export const EYE: Point = [-8, -3];
/** A ray counts as seen if it passes this close to the eye's centre. */
export const EYE_RADIUS = 1.2;
export const RAYS_NEEDED = 2;

/** How far, in squares, a drawn line may miss the point it should pass through. */
const LINE_TOLERANCE = 0.4;
const IMAGE_TOLERANCE = 0.5;
const SAME_SIZE_MARGIN = 0.02;

/** Object distances whose images land on the grid and inside the drawing. */
const OBJECT_DISTANCES: Readonly<Record<Optic, readonly number[]>> = {
  plane: [4, 5, 6],
  concave: [12, 8, 6, 2],
  convex: [12, 4],
  converging: [12, 8, 6, 2],
  diverging: [12, 4],
};

export const isMirror = (optic: Optic) => optic !== 'converging' && optic !== 'diverging';

/** Signed focal length: positive for the converging kinds, infinite for a plane mirror. */
export const focalLength = (optic: Optic) => {
  switch (optic) {
    case 'plane':
      return Infinity;
    case 'concave':
    case 'converging':
      return FOCAL_LENGTH;
    case 'convex':
    case 'diverging':
      return -FOCAL_LENGTH;
  }
};

/** +1 when the outgoing rays travel right (lens), -1 when they come back left (mirror). */
export const outSide = (optic: Optic) => (isMirror(optic) ? -1 : 1);

export const objectTip = ({ objectDistance }: DiagramCase): Point => [-objectDistance, OBJECT_HEIGHT];

export const imageDistance = ({ optic, objectDistance }: DiagramCase) => 1 / (1 / focalLength(optic) - 1 / objectDistance);

export const imageTip = (diagram: DiagramCase): Point => {
  const distance = imageDistance(diagram);

  return [outSide(diagram.optic) * distance, (-OBJECT_HEIGHT * distance) / diagram.objectDistance];
};

export const trueFeatures = (diagram: DiagramCase): Required<Features> => {
  const distance = imageDistance(diagram);
  const magnification = Math.abs(distance) / diagram.objectDistance;
  const isSameSize = Math.abs(magnification - 1) < SAME_SIZE_MARGIN;
  const largerSize = magnification > 1 ? 'magnified' : 'diminished';

  return { nature: distance > 0 ? 'real' : 'virtual', orientation: distance > 0 ? 'inverted' : 'upright', size: isSameSize ? 'same size' : largerSize };
};

export const randomCase = (optics: readonly Optic[], random: () => number = Math.random): DiagramCase => {
  const pick = <Item>(items: readonly Item[]) => {
    const item = items[Math.floor(random() * items.length)];
    if (item === undefined) throw new Error('pick a ray diagram case from an empty list');

    return item;
  };
  const optic = pick(optics);

  return { optic, objectDistance: pick(OBJECT_DISTANCES[optic]) };
};

export const snap = (value: number) => Math.round(value / GRID_STEP) * GRID_STEP;

/** Distance from `point` to the infinite line through `from` and `to`. */
export const distanceToLine = ([x, y]: Point, [x1, y1]: Point, [x2, y2]: Point) => Math.abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / Math.hypot(x2 - x1, y2 - y1);

export const distanceToSegment = (point: Point, [from, to]: Segment) => {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const along = ((point[0] - from[0]) * dx + (point[1] - from[1]) * dy) / (dx * dx + dy * dy);
  const t = Math.min(1, Math.max(0, along));

  return Math.hypot(point[0] - (from[0] + t * dx), point[1] - (from[1] + t * dy));
};

export type Mark = { readonly x: number; readonly label: string };

/** The points marked on the principal axis: F and C for a mirror, F and 2F on both sides of a lens, none for a plane mirror. */
export const marks = (optic: Optic): readonly Mark[] => {
  const f = focalLength(optic);
  if (!Number.isFinite(f)) return [];
  if (isMirror(optic)) {
    return [
      { x: -f, label: 'F' },
      { x: -2 * f, label: 'C' },
    ];
  }

  return [-1, 1].flatMap((side) => [
    { x: side * f, label: 'F' },
    { x: side * 2 * f, label: '2F' },
  ]);
};

export const isOnOutSide = (optic: Optic, [x]: Point) => outSide(optic) * x > 0;

type Rule = 'parallel' | 'focus' | 'centre' | 'curvature';

/** Which easy ray the incoming part is, if any. A plane mirror has none. */
const ruleOf = (diagram: DiagramCase, { hit }: Ray): Rule | undefined => {
  const f = focalLength(diagram.optic);
  if (!Number.isFinite(f)) return undefined;

  const tip = objectTip(diagram);
  if (Math.abs(hit[1] - tip[1]) < LINE_TOLERANCE) return 'parallel';
  if (Math.abs(hit[1]) < LINE_TOLERANCE) return 'centre';
  if (distanceToLine([-f, 0], tip, hit) < LINE_TOLERANCE) return 'focus';
  if (isMirror(diagram.optic) && distanceToLine([-2 * f, 0], tip, hit) < LINE_TOLERANCE) return 'curvature';

  return undefined;
};

const RULE_NAMES: Readonly<Record<Rule, string>> = { parallel: 'the parallel ray', focus: 'the focus ray', centre: 'the centre ray', curvature: 'the ray through C' };

const ruleText = (optic: Optic, rule: Rule) => {
  const isConverging = focalLength(optic) > 0;
  switch (rule) {
    case 'parallel':
      if (optic === 'converging') return 'A ray that comes in parallel to the principal axis bends through F on the far side.';
      if (optic === 'diverging') return 'A ray that comes in parallel to the principal axis spreads out as if it came from F on the object side.';
      return isConverging ? 'A ray that comes in parallel to the principal axis reflects back through F.' : 'A ray that comes in parallel to the principal axis reflects as if it came from F behind the mirror.';
    case 'focus':
      if (isConverging) return `A ray through F ${isMirror(optic) ? 'reflects' : 'comes out'} parallel to the principal axis.`;
      return `A ray aimed at F ${isMirror(optic) ? 'behind the mirror reflects' : 'on the far side comes out'} parallel to the principal axis.`;
    case 'centre':
      return isMirror(optic) ? 'A ray to the pole reflects at the same angle on the other side of the principal axis.' : 'A ray through the optical centre goes straight on without bending.';
    case 'curvature':
      return 'A ray through C meets the mirror square on, so it reflects straight back along itself.';
  }
};

/** Dashed lines along the ray's line that reach the virtual image. */
const hasExtension = (ray: Ray, dashes: readonly Segment[], image: Point) =>
  dashes.some((dash) => dash.every((end) => distanceToLine(end, ray.hit, ray.through) < LINE_TOLERANCE) && distanceToSegment(image, dash) < IMAGE_TOLERANCE);

const BEHIND: Readonly<Record<Optic, string>> = {
  plane: 'behind the mirror',
  concave: 'behind the mirror',
  convex: 'behind the mirror',
  converging: 'on the object side',
  diverging: 'on the object side',
};

export const checkRay = (diagram: DiagramCase, ray: Ray, dashes: readonly Segment[]): RayVerdict => {
  const { optic } = diagram;
  const image = imageTip(diagram);
  const isAimedAtImage = distanceToLine(image, ray.hit, ray.through) < LINE_TOLERANCE;
  let name = 'it reflects into the eye';

  if (optic === 'plane') {
    if (!isAimedAtImage) return { isCorrect: false, text: 'The angle of reflection must equal the angle of incidence. Draw the normal and compare the angles.' };
    if (distanceToLine(EYE, ray.hit, ray.through) > EYE_RADIUS) return { isCorrect: false, text: 'This ray reflects correctly, but it misses the eye. Choose a different point on the mirror.' };
  } else {
    const rule = ruleOf(diagram, ray);
    if (rule === undefined) {
      const text = isAimedAtImage ? 'This ray is right, but it is not one of the easy rays. Use rays you can draw without knowing the answer.' : 'Start with one of the easy rays: parallel to the principal axis, through F, or through the centre.';
      return { isCorrect: false, text };
    }
    if (!isAimedAtImage) return { isCorrect: false, text: ruleText(optic, rule) };
    name = rule === 'centre' && isMirror(optic) ? 'the ray to the pole' : RULE_NAMES[rule];
  }

  const isVirtual = imageDistance(diagram) < 0;
  if (isVirtual && !hasExtension(ray, dashes, image)) return { isCorrect: false, text: `Good ray. The image is virtual, so extend this ray back ${BEHIND[optic]} as a dashed line until it reaches the image.` };

  return { isCorrect: true, text: `Correct: ${name}.` };
};

/** Correct rays turning at the same point are one ray drawn twice. */
const countDistinctCorrect = (rays: readonly Ray[], verdicts: readonly RayVerdict[]) => new Set(rays.filter((_ray, index) => verdicts[index]?.isCorrect).map(({ hit }) => hit[1])).size;

export const checkDiagram = (diagram: DiagramCase, drawing: Drawing, features: Features): DiagramVerdict => {
  const rays = drawing.rays.map((ray) => checkRay(diagram, ray, drawing.dashes));
  const correctRays = countDistinctCorrect(drawing.rays, rays);
  const raysText = correctRays >= RAYS_NEEDED ? `${correctRays} correct rays.` : `${correctRays} of the ${RAYS_NEEDED} correct rays needed.`;

  const image = imageTip(diagram);
  const isImagePlaced = drawing.image !== undefined && Math.hypot(drawing.image[0] - image[0], drawing.image[1] - image[1]) < IMAGE_TOLERANCE;
  const imageMissing = drawing.image === undefined ? 'Place the image: choose Image, then tap where its top is.' : 'The image is not where the rays meet. Put its top where the rays (or their dashed extensions) cross.';
  const imageText = isImagePlaced ? 'Image in the right place.' : imageMissing;

  const truth = trueFeatures(diagram);
  const featureMarks = { nature: features.nature === truth.nature, orientation: features.orientation === truth.orientation, size: features.size === truth.size };
  const isDone = correctRays >= RAYS_NEEDED && isImagePlaced && Object.values(featureMarks).every(Boolean);

  return { rays, raysText, isImagePlaced, imageText, features: featureMarks, isDone };
};
