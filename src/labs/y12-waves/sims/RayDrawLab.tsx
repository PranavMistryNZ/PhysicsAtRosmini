import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { useReducer, useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SelectControl } from '../../../simulation/controls';
import { arrow, line, type Point } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot, pointerOnCanvas } from './canvasKit';
import {
  checkDiagram,
  FOCAL_LENGTH,
  isMirror,
  isOnOutSide,
  objectTip,
  randomCase,
  snap,
  type DiagramCase,
  type DiagramVerdict,
  type Drawing,
  type Features,
  type Optic,
  type Ray,
  type Segment,
} from './rayDrawing';
import { drawRayScene, type RayScene } from './rayScene';

type Group = 'plane' | 'curved' | 'lens';
type Tool = 'ray' | 'dash' | 'image';
type Item = { readonly kind: 'ray'; readonly ray: Ray } | { readonly kind: 'dash'; readonly dash: Segment } | { readonly kind: 'image'; readonly tip: Point };

const GROUP_OPTICS: Readonly<Record<Group, readonly Optic[]>> = { plane: ['plane'], curved: ['concave', 'convex'], lens: ['converging', 'diverging'] };
const OPTIC_NAMES: Readonly<Record<Optic, string>> = { plane: 'Plane mirror', concave: 'Concave mirror', convex: 'Convex mirror', converging: 'Converging lens', diverging: 'Diverging lens' };

/** A tap this close to the mirror or lens line, in squares, picks the point where the ray turns. */
const LINE_REACH = 1;

const RAY = palette.cyan;
const DASH = palette.violet;
const IMAGE = palette.green;
const RIGHT = palette.green;
const WRONG = palette.red;

const NATURE_OPTIONS = [
  { value: '', label: 'Choose' },
  { value: 'real', label: 'Real' },
  { value: 'virtual', label: 'Virtual' },
] as const;
const ORIENTATION_OPTIONS = [
  { value: '', label: 'Choose' },
  { value: 'upright', label: 'Upright' },
  { value: 'inverted', label: 'Inverted' },
] as const;
const SIZE_OPTIONS = [
  { value: '', label: 'Choose' },
  { value: 'magnified', label: 'Magnified' },
  { value: 'same size', label: 'Same size' },
  { value: 'diminished', label: 'Diminished' },
] as const;

/** The option whose value was picked, or undefined for "Choose". */
const pickOption = <Value extends string>(options: readonly { readonly value: Value | '' }[], value: string) => options.find((option) => option.value === value)?.value || undefined;

const toDrawing = (items: readonly Item[]): Drawing => ({
  rays: items.flatMap((item) => (item.kind === 'ray' ? [item.ray] : [])),
  dashes: items.flatMap((item) => (item.kind === 'dash' ? [item.dash] : [])),
  image: items.findLast((item) => item.kind === 'image')?.tip,
});

const question = ({ optic, objectDistance }: DiagramCase) => {
  if (optic === 'plane') return `Plane mirror, object ${objectDistance} squares in front. Draw two rays from the top of the object that reflect into the eye, then the image.`;

  const where = isMirror(optic) ? 'in front of the mirror' : 'from the lens';
  return `${OPTIC_NAMES[optic]}, object ${objectDistance} squares ${where}, F ${FOCAL_LENGTH} squares away. Draw two of the easy rays from the top of the object, then the image.`;
};

const TOOL_HELP: Readonly<Record<Tool, (optic: Optic) => string>> = {
  ray: (optic) => `Tap the ${isMirror(optic) ? 'mirror' : 'lens'} line where the ray from the top of the object meets it, then tap a point the ${isMirror(optic) ? 'reflected' : 'refracted'} ray passes through.`,
  dash: () => 'Tap two points to draw a dashed line, to extend rays back to a virtual image.',
  image: () => 'Tap where the top of the image is.',
};

const drawItems = (scene: RayScene, diagram: DiagramCase, drawing: Drawing, verdict: DiagramVerdict | undefined, isVirtualChosen: boolean) => {
  const { context, toX, toY, toCanvas, farEnd } = scene;
  const tip = objectTip(diagram);

  drawing.dashes.forEach(([from, to]) => line(context, ...toCanvas(from), ...toCanvas(to), DASH, 2, [6, 5]));

  drawing.rays.forEach((ray, index) => {
    const isCorrect = verdict?.rays[index]?.isCorrect;
    const rightOrWrong = isCorrect ? RIGHT : WRONG;
    const color = isCorrect === undefined ? RAY : rightOrWrong;
    const [hitX, hitY] = toCanvas(ray.hit);
    const [midX, midY] = toCanvas([(tip[0] + ray.hit[0]) / 2, (tip[1] + ray.hit[1]) / 2]);
    arrow(context, ...toCanvas(tip), midX, midY, color, 2, 8);
    line(context, midX, midY, hitX, hitY, color, 2);
    line(context, hitX, hitY, ...toCanvas(farEnd(ray.hit, ray.through)), color, 2);
    drawRichText(context, `${index + 1}`, midX, midY - 8, color, 12, 'center');
  });

  if (drawing.image === undefined) return;
  const [x, y] = toCanvas(drawing.image);
  if (isVirtualChosen) {
    line(context, x, toY(0), x, y, IMAGE, 3, [6, 5]);
    dot(context, x, y, 4, IMAGE);
  } else arrow(context, x, toY(0), x, y, IMAGE, 3, 9);
  // Below the axis for an upright image and below the tip for an inverted one, so it never sits on the object's label.
  const labelY = drawing.image[1] > 0 ? toY(0) + 30 : y + 16;
  drawRichText(context, 'image', toX(drawing.image[0]), labelY, IMAGE, 11, 'center');
};

export const RayDrawLab = () => {
  const [group, setGroup] = useState<Group>('curved');
  const [diagram, setDiagram] = useState(() => randomCase(GROUP_OPTICS.curved));
  const [tool, setTool] = useState<Tool>('ray');
  const [items, setItems] = useState<readonly Item[]>([]);
  const [features, setFeatures] = useState<Features>({});
  const [verdict, setVerdict] = useState<DiagramVerdict>();
  const [hint, setHint] = useState<string>();
  /** The first tap of a ray or dashed line, waiting for the second. */
  const [pending, setPending] = useState<Point>();
  const pointer = useRef<Point>(undefined);
  const scene = useRef<RayScene>(undefined);
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const drawing = toDrawing(items);

  const edit = (change: () => void) => {
    change();
    setVerdict(undefined);
    setHint(undefined);
  };

  const startDiagram = (next: DiagramCase) => {
    setDiagram(next);
    setItems([]);
    setFeatures({});
    setPending(undefined);
    setVerdict(undefined);
    setHint(undefined);
  };

  const draw = (frame: CanvasFrame) => {
    const current = drawRayScene(frame, diagram);
    scene.current = current;
    drawItems(current, diagram, drawing, verdict, features.nature === 'virtual');
    if (pending === undefined) return;

    const { context, toCanvas } = current;
    const color = tool === 'dash' ? DASH : RAY;
    if (tool === 'ray') line(context, ...toCanvas(objectTip(diagram)), ...toCanvas(pending), RAY, 2);
    dot(context, ...toCanvas(pending), 5, color);
    if (pointer.current) line(context, ...toCanvas(pending), ...toCanvas(pointer.current), color, 1.5, [3, 4]);
  };

  const gridPoint = (event: PointerEvent<HTMLCanvasElement>): Point | undefined => {
    const [x, y] = scene.current?.toWorld(pointerOnCanvas(event)) ?? [];
    if (x === undefined || y === undefined) return undefined;

    return [snap(x), snap(y)];
  };

  const tapRay = ([x, y]: Point) => {
    const element = isMirror(diagram.optic) ? 'mirror' : 'lens';
    if (pending === undefined) {
      if (Math.abs(x) > LINE_REACH) return setHint(`Start on the ${element} line: tap where the ray from the top of the object meets it.`);
      return edit(() => setPending([0, y]));
    }
    if (!isOnOutSide(diagram.optic, [x, y])) return setHint(isMirror(diagram.optic) ? 'A mirror sends the ray back: tap a point in front of the mirror.' : 'The ray carries on through the lens: tap a point on the far side.');

    const ray: Ray = { hit: pending, through: [x, y] };
    edit(() => {
      setItems([...items, { kind: 'ray', ray }]);
      setPending(undefined);
    });
  };

  const tapDash = (point: Point) => {
    if (pending === undefined) return edit(() => setPending(point));
    if (point[0] === pending[0] && point[1] === pending[1]) return;

    const dash: Segment = [pending, point];
    edit(() => {
      setItems([...items, { kind: 'dash', dash }]);
      setPending(undefined);
    });
  };

  const tap = (event: PointerEvent<HTMLCanvasElement>) => {
    const point = gridPoint(event);
    if (point === undefined) return;

    if (tool === 'ray') tapRay(point);
    else if (tool === 'dash') tapDash(point);
    else if (point[1] === 0) setHint('The image stands on the principal axis: tap where its top is.');
    else edit(() => setItems([...items, { kind: 'image', tip: point }]));
  };

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (pending === undefined) return;
    pointer.current = gridPoint(event);
    refresh();
  };

  const chooseGroup = (next: Group) => {
    setGroup(next);
    startDiagram(randomCase(GROUP_OPTICS[next]));
  };

  const chooseTool = (next: Tool) => {
    setTool(next);
    setPending(undefined);
  };

  const undo = () =>
    edit(() => {
      if (pending !== undefined) setPending(undefined);
      else setItems(items.slice(0, -1));
    });

  const clearAll = () =>
    edit(() => {
      setItems([]);
      setPending(undefined);
    });

  const check = () => {
    setVerdict(checkDiagram(diagram, drawing, features));
    setHint(undefined);
  };

  const setFeature =(change: Features) => edit(() => setFeatures({ ...features, ...change }));
  const mark = (isRight: boolean | undefined) => {
    if (isRight === undefined) return '';
    return isRight ? ' ✓' : ' ✗';
  };

  return (
    <div>
      <SegmentedControl
        label="Mirror or lens"
        value={group}
        options={[
          ['plane', 'Plane mirror'],
          ['curved', 'Curved mirror'],
          ['lens', 'Lens'],
        ]}
        onChange={chooseGroup}
      />
      <Alert severity="info" sx={{ mb: 1 }}>
        {question(diagram)}
      </Alert>
      <SegmentedControl
        label="Drawing tool"
        value={tool}
        options={[
          ['ray', 'Ray'],
          ['dash', 'Dashed line'],
          ['image', 'Image'],
        ]}
        onChange={chooseTool}
      />
      <SimulationCanvas
        label={`Ray diagram to draw: ${question(diagram)} ${TOOL_HELP[tool](diagram.optic)}`}
        height={{ wide: 400, narrow: 300 }}
        onDraw={draw}
        onPointerDown={tap}
        onPointerMove={move}
      />
      <SimLegend
        items={[
          { color: RAY, label: 'your rays' },
          { color: DASH, label: 'dashed extensions' },
          { color: IMAGE, label: 'image' },
        ]}
      />
      <ControlBar>
        <Readout>{hint ?? TOOL_HELP[tool](diagram.optic)}</Readout>
        <Button variant="outlined" size="small" onClick={undo}>
          Undo
        </Button>
        <Button variant="outlined" size="small" onClick={clearAll}>
          Clear
        </Button>
        <Button variant="outlined" size="small" onClick={() => startDiagram(randomCase(GROUP_OPTICS[group]))}>
          New diagram
        </Button>
        <SelectControl label={`Real or virtual${mark(verdict?.features.nature)}`} value={features.nature ?? ''} options={NATURE_OPTIONS} onChange={(value) => setFeature({ nature: pickOption(NATURE_OPTIONS, value) })} />
        <SelectControl label={`Upright or inverted${mark(verdict?.features.orientation)}`} value={features.orientation ?? ''} options={ORIENTATION_OPTIONS} onChange={(value) => setFeature({ orientation: pickOption(ORIENTATION_OPTIONS, value) })} />
        <SelectControl label={`Size${mark(verdict?.features.size)}`} value={features.size ?? ''} options={SIZE_OPTIONS} onChange={(value) => setFeature({ size: pickOption(SIZE_OPTIONS, value) })} />
        <Button variant="contained" size="small" onClick={check}>
          Check
        </Button>
        {verdict && (
          <Alert severity={verdict.isDone ? 'success' : 'warning'}>
            {verdict.isDone && <strong>Well done: rays, image and description all correct. Try a new diagram. </strong>}
            {verdict.rays.map(({ text }, index) => (
              <div key={`${index}-${text}`}>
                Ray {index + 1}: {text}
              </div>
            ))}
            <div>{verdict.raysText}</div>
            <div>{verdict.imageText}</div>
          </Alert>
        )}
      </ControlBar>
    </div>
  );
};
