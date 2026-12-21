import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useReducer, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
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
  distanceToSegment,
  FOCAL_LENGTH,
  isMirror,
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
import { aimDash, aimIncoming, aimOutgoing, dashStart, type Aim } from './rayGuide';
import { drawRayScene, drawRuler, type RayScene } from './rayScene';

type Group = 'plane' | 'curved' | 'lens';
type Tool = 'ray' | 'dash' | 'image';
/** A right-click menu at a page position, offering to delete the item under the pointer if there is one. */
type ContextMenu = { readonly left: number; readonly top: number; readonly index: number | undefined };
type Item ={ readonly kind: 'ray'; readonly ray: Ray } | { readonly kind: 'dash'; readonly dash: Segment } | { readonly kind: 'image'; readonly tip: Point };

const GROUP_OPTICS: Readonly<Record<Group, readonly Optic[]>> = { plane: ['plane'], curved: ['concave', 'convex'], lens: ['converging', 'diverging'] };
const OPTIC_NAMES: Readonly<Record<Optic, string>> = { plane: 'Plane mirror', concave: 'Concave mirror', convex: 'Convex mirror', converging: 'Converging lens', diverging: 'Diverging lens' };

/** A ruler this close to lining up with F, C, 2F, the centre or the axis, in canvas pixels, locks onto it. */
const SNAP_PX = 10;
/** On a small canvas the pixel reach would cover whole squares and pull a correct ray onto the wrong point. */
const MAX_SNAP_SQUARES = 0.3;
const DELETE_RADIUS_PX = 8;
const DELETE_OFFSET_PX = 16;
/** Larger than the drawn button, so a fingertip can hit it. */
const DELETE_REACH_PX = 16;
const MENU_REACH_PX = 12;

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
  ray: (optic) => `Press and drag: a ruler turns on the top of the object. Let go when it lines up, then drag again to aim the ${isMirror(optic) ? 'reflected' : 'refracted'} ray. The ruler locks on near F, C, 2F, the centre and parallel.`,
  dash: () => 'Press where the dashed line starts (a ray turning point snaps) and drag, to extend a ray back to a virtual image. Near a ray it lines up with it.',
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

/** Where each drawn item's delete button sits, in canvas pixels: beside a ray's number, a dashed line's middle or the image's top. */
const deleteButtons = ({ toCanvas }: RayScene, diagram: DiagramCase, items: readonly Item[]) =>
  items.map((item, index) => {
    const [x, y] = toCanvas(buttonAnchor(diagram, item));
    const at: Point = [x + DELETE_OFFSET_PX, y - DELETE_OFFSET_PX];

    return { index, at };
  });

const buttonAnchor = (diagram: DiagramCase, item: Item): Point => {
  switch (item.kind) {
    case 'ray': {
      const tip = objectTip(diagram);
      return [(tip[0] + item.ray.hit[0]) / 2, (tip[1] + item.ray.hit[1]) / 2];
    }
    case 'dash': {
      const [from, to] = item.dash;
      return [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    }
    case 'image':
      return item.tip;
  }
};

/** The drawn item nearest `point`, if one passes within `reach` squares of it; the latest wins a tie. */
const itemNear = ({ farEnd }: RayScene, diagram: DiagramCase, items: readonly Item[], point: Point, reach: number) => {
  const tip = objectTip(diagram);
  const distanceTo = (item: Item) => {
    switch (item.kind) {
      case 'ray': {
        const { hit, through } = item.ray;
        return Math.min(distanceToSegment(point, [tip, hit]), distanceToSegment(point, [hit, farEnd(hit, through)]));
      }
      case 'dash':
        return distanceToSegment(point, item.dash);
      case 'image':
        return distanceToSegment(point, [[item.tip[0], 0], item.tip]);
    }
  };
  const close = items.map((item, index) => ({ index, distance: distanceTo(item) })).filter(({ distance }) => distance < reach);

  return close.toSorted((first, second) => first.distance - second.distance || second.index - first.index)[0]?.index;
};

/** What the context menu calls an item: rays by their drawn number. */
const itemName = (items: readonly Item[], index: number) => {
  const item = items[index];
  if (item?.kind === 'ray') return `ray ${items.slice(0, index + 1).filter(({ kind }) => kind === 'ray').length}`;

  return item?.kind === 'dash' ? 'dashed line' : 'image';
};

const drawDeleteButton =(context: CanvasRenderingContext2D, [x, y]: Point) => {
  dot(context, x, y, DELETE_RADIUS_PX, palette.background);
  context.strokeStyle = palette.red;
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(x, y, DELETE_RADIUS_PX, 0, 2 * Math.PI);
  context.stroke();
  const arm = DELETE_RADIUS_PX * 0.45;
  line(context, x - arm, y - arm, x + arm, y + arm, palette.red, 1.5);
  line(context, x - arm, y + arm, x + arm, y - arm, palette.red, 1.5);
};

export const RayDrawLab = () => {
  const [group, setGroup] = useState<Group>('curved');
  const [diagram, setDiagram] = useState(() => randomCase(GROUP_OPTICS.curved));
  const [tool, setTool] = useState<Tool>('ray');
  const [items, setItems] = useState<readonly Item[]>([]);
  const [features, setFeatures] = useState<Features>({});
  const [verdict, setVerdict] = useState<DiagramVerdict>();
  const [hint, setHint] = useState<string>();
  /** Where the ray turns, or where the dashed line starts, waiting for the rest of the line. */
  const [pending, setPending] = useState<Point>();
  const pointer = useRef<Point>(undefined);
  const isPressed = useRef(false);
  const [menu, setMenu] = useState<ContextMenu>();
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

  /** How close, in squares, a ruler must come to lining up before it locks on. */
  const reach = () => Math.min(MAX_SNAP_SQUARES, SNAP_PX / (scene.current?.scale ?? 1));

  const aimAt = (point: Point): Aim | undefined => {
    if (tool === 'ray') return pending === undefined ? aimIncoming(diagram, point, reach()) : aimOutgoing(diagram, pending, point, reach());
    if (tool === 'dash' && pending !== undefined) return aimDash(diagram, drawing.rays, pending, point, reach());

    return undefined;
  };

  const draw = (frame: CanvasFrame) => {
    const current = drawRayScene(frame, diagram);
    scene.current = current;
    drawItems(current, diagram, drawing, verdict, features.nature === 'virtual');

    const { context, toCanvas, farEnd } = current;
    const isAiming = isPressed.current || pending !== undefined;
    const aim = isAiming && pointer.current ? aimAt(pointer.current) : undefined;
    if (aim) drawRuler(current, aim);

    const tip = objectTip(diagram);
    if (tool === 'ray' && pending === undefined && aim) line(context, ...toCanvas(tip), ...toCanvas(aim.to), RAY, 2);
    if (tool === 'ray' && pending !== undefined) {
      line(context, ...toCanvas(tip), ...toCanvas(pending), RAY, 2);
      if (aim) line(context, ...toCanvas(pending), ...toCanvas(farEnd(pending, aim.to)), RAY, 2);
    }
    if (tool === 'dash' && aim) line(context, ...toCanvas(aim.from), ...toCanvas(aim.to), DASH, 2, [6, 5]);
    if (pending !== undefined) dot(context, ...toCanvas(pending), 5, tool === 'dash' ? DASH : RAY);

    // Hidden while dragging, so they never sit on the ruler.
    if (isPressed.current) return;
    deleteButtons(current, diagram, items).forEach(({ at }) => drawDeleteButton(context, at));
    const cancelAt = pendingButton(current);
    if (cancelAt) drawDeleteButton(context, cancelAt);
  };

  const deleteItem = (deleted: number) => edit(() => setItems(items.filter((_item, index) => index !== deleted)));
  const dropPending = () => edit(() => setPending(undefined));

  /** The button that drops a half-drawn ray or dashed line. */
  const pendingButton = ({ toCanvas }: RayScene): Point | undefined => {
    if (pending === undefined) return undefined;

    const [x, y] = toCanvas(pending);
    return [x + DELETE_OFFSET_PX, y + DELETE_OFFSET_PX];
  };

  /** Deletes the item, or drops the half-drawn line, whose button is at `point`. True when it did. */
  const pressDeleteButton = (point: Point) => {
    const current = scene.current;
    if (current === undefined) return false;

    const isOn = (at: Point) => Math.hypot(at[0] - point[0], at[1] - point[1]) < DELETE_REACH_PX;
    const cancelAt = pendingButton(current);
    if (cancelAt && isOn(cancelAt)) {
      dropPending();
      return true;
    }

    const pressed = deleteButtons(current, diagram, items).findLast(({ at }) => isOn(at));
    if (pressed === undefined) return false;

    deleteItem(pressed.index);
    return true;
  };

  const worldPoint = (event: MouseEvent<HTMLCanvasElement>) => scene.current?.toWorld(pointerOnCanvas(event));

  const finishRay = (point: Point) => {
    const aim = aimAt(point);
    if (aim === undefined) return setHint(pending === undefined ? 'Drag away from the top of the object to aim the ray.' : 'Drag further from the point where the ray turns to aim it.');
    if (pending === undefined) return edit(() => setPending(aim.to));

    const ray: Ray = { hit: pending, through: aim.to };
    edit(() => {
      setItems([...items, { kind: 'ray', ray }]);
      setPending(undefined);
    });
  };

  /** A tap without a drag leaves the start in place, so a second tap can finish the line. */
  const finishDash = (point: Point) => {
    const aim = aimAt(point);
    if (aim === undefined) return;

    const dash: Segment = [aim.from, aim.to];
    edit(() => {
      setItems([...items, { kind: 'dash', dash }]);
      setPending(undefined);
    });
  };

  const openMenu = (event: MouseEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const current = scene.current;
    const point = worldPoint(event);
    if (current === undefined || point === undefined) return;

    const index = itemNear(current, diagram, items, point, MENU_REACH_PX / current.scale);
    setMenu({ left: event.clientX, top: event.clientY, index });
  };

  const choose = (action: () => void) => {
    setMenu(undefined);
    action();
  };

  const press = (event: PointerEvent<HTMLCanvasElement>) => {
    // The right button opens the context menu instead.
    if (event.button !== 0) return;

    const point = worldPoint(event);
    if (point === undefined || pressDeleteButton(pointerOnCanvas(event))) return;

    if (tool === 'image') {
      const tip: Point = [snap(point[0]), snap(point[1])];
      if (tip[1] === 0) return setHint('The image stands on the principal axis: tap where its top is.');
      // A new image moves the old one, so only one image and one delete button are ever shown.
      return edit(() => setItems([...items.filter((item) => item.kind !== 'image'), { kind: 'image', tip }]));
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    isPressed.current = true;
    pointer.current = point;
    if (tool === 'dash' && pending === undefined) edit(() => setPending(dashStart(diagram, drawing.rays, point, reach())));
    else refresh();
  };

  // A mouse shows the ruler while it hovers once a line is started; a finger only while it is down.
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isPressed.current && pending === undefined) return;

    pointer.current = worldPoint(event);
    refresh();
  };

  const release = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isPressed.current) return;

    isPressed.current = false;
    const point = worldPoint(event);
    if (point === undefined) return;

    if (tool === 'ray') finishRay(point);
    else finishDash(point);
  };

  const stopPointer = () => {
    isPressed.current = false;
    pointer.current = undefined;
    refresh();
  };

  const leave = () => {
    if (!isPressed.current) stopPointer();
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

  const menuIndex = menu?.index;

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
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={stopPointer}
        onPointerLeave={leave}
        onContextMenu={openMenu}
      />
      <Menu open={menu !== undefined} onClose={() => setMenu(undefined)} anchorReference="anchorPosition" anchorPosition={menu}>
        {menuIndex !== undefined && <MenuItem onClick={() => choose(() => deleteItem(menuIndex))}>Delete {itemName(items, menuIndex)}</MenuItem>}
        {pending !== undefined && <MenuItem onClick={() => choose(dropPending)}>Drop the half-drawn line</MenuItem>}
        <MenuItem disabled={items.length === 0 && pending === undefined} onClick={() => choose(undo)}>
          Undo
        </MenuItem>
        <MenuItem disabled={items.length === 0 && pending === undefined} onClick={() => choose(clearAll)}>
          Clear all
        </MenuItem>
      </Menu>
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
