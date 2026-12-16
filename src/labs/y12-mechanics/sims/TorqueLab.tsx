import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { clamp } from './signed';
import { isForceShown, overhangTorques, overhangWorking, PLANK_LENGTH, supportForces, torqueNote } from './torqueMaths';

type Mode = 'supports' | 'overhang';

const MODES = [
  ['supports', 'Two supports'],
  ['overhang', 'Overhang and tipping'],
] as const;

const MAX_PLANK_LENGTH = 4;
const MIN_OVERHANG = 0.2;
const OVERHANG_LIMIT = 0.1;
const DIMENSION_GAP = 24;

/** The largest force in the scene is drawn this fraction of the canvas height. */
const LONGEST_ARROW = 0.3;
const ARROW_WIDTH = 4;
const ARROW_HEAD = 14;
const FORCE_LABEL_SIZE = 14;

const GRID_STEP = 32;
const SIDE_MARGIN = 70;
const PLANK_THICKNESS = 14;
const TIP_ANGLE = 0.09;
const GRAB_RADIUS = 30;

type Handle<Target> = readonly [target: Target, x: number, y: number];

/** What the last draw recorded: the handles, and how to turn canvas x into metres along the plank. */
type DragGeometry<Target> = { readonly originX: number; readonly scale: number; readonly handles: readonly Handle<Target>[] };

const snap = (value: number, step: number, min: number, max: number) => clamp(Math.round(value / step) * step, min, max);

/** Drags the nearest handle the draw recorded, reporting the pointer as metres from the plank's left end. */
const usePlankDrag = <Target extends string>(onDrag: (target: Target, metres: number) => void) => {
  const geometry = useRef<DragGeometry<Target> | null>(null);
  const dragging = useRef<Target | null>(null);

  const pointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();

    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const handles = geometry.current?.handles ?? [];
    const { x, y } = pointer(event);
    const distanceTo = ([, handleX, handleY]: Handle<Target>) => Math.hypot(x - handleX, y - handleY);
    const nearest = handles.toSorted((a, b) => distanceTo(a) - distanceTo(b)).at(0);
    if (!nearest || distanceTo(nearest) >= GRAB_RADIUS) return;

    dragging.current = nearest[0];
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const target = dragging.current;
    const geo = geometry.current;
    if (!target || !geo) return;
    onDrag(target, (pointer(event).x - geo.originX) / geo.scale);
  };

  const onPointerUp = () => (dragging.current = null);

  return { geometry, pointerHandlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp } };
};

const TwoSupportLab = () => {
  const [plankMass, setPlankMass] = useState(20);
  const [supportB, setSupportB] = useState(4);
  const [cargoMass, setCargoMass] = useState(60);
  const [cargoAt, setCargoAt] = useState(1);
  const { geometry, pointerHandlers } = usePlankDrag<'cargo' | 'supportB'>((target, metres) => {
    if (target === 'cargo') setCargoAt(snap(metres, 0.1, 0, PLANK_LENGTH));
    else setSupportB(snap(metres, 0.1, 2, PLANK_LENGTH));
  });
  const supports = supportForces(plankMass, supportB, cargoMass, cargoAt);
  const { tips, plankWeight, cargoWeight, forceA, forceB } = supports;

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    for (let x = 0; x < width; x += GRID_STEP) line(context, x, 0, x, height, palette.grid, 1);
    for (let y = 0; y < height; y += GRID_STEP) line(context, 0, y, width, y, palette.grid, 1);
    const scale = (width - 2 * SIDE_MARGIN) / PLANK_LENGTH;
    const plankY = height * 0.5;
    const toX = (metres: number) => SIDE_MARGIN + metres * scale;
    const arrowScale = (height * LONGEST_ARROW) / Math.max(forceA, forceB, plankWeight, cargoWeight);
    const arrowLength = (force: number) => Math.max(20, force * arrowScale);
    const half = PLANK_THICKNESS / 2;

    for (const [metres, label] of [[0, 'A'], [supportB, 'B']] as const) {
      const x = toX(metres);
      context.fillStyle = palette.grid;
      context.strokeStyle = palette.axis;
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(x, plankY + half);
      context.lineTo(x - 16, plankY + half + 30);
      context.lineTo(x + 16, plankY + half + 30);
      context.closePath();
      context.fill();
      context.stroke();
      drawRichText(context, label, x, plankY + half + 46, palette.ink, 13, 'center');
    }
    line(context, SIDE_MARGIN - 40, plankY + half + 30, width - SIDE_MARGIN + 40, plankY + half + 30, palette.axis, 2);

    const rulerY = height - 26;
    line(context, toX(0), rulerY, toX(PLANK_LENGTH), rulerY, palette.axis, 1);
    for (let m = 0; m <= PLANK_LENGTH + 0.001; m += 0.5) line(context, toX(m), rulerY - (m % 1 === 0 ? 7 : 4), toX(m), rulerY, palette.axis, 1);
    for (let m = 0; m <= PLANK_LENGTH; m++) drawRichText(context, `${m} m`, toX(m), rulerY + 14, palette.muted, 10, 'center');

    const rotation = tips ? TIP_ANGLE : 0;
    const pivotX = toX(supportB);
    const pivotY = plankY + half;
    const rotate = (x: number, y: number) => ({
      x: pivotX + (x - pivotX) * Math.cos(rotation) - (y - pivotY) * Math.sin(rotation),
      y: pivotY + (x - pivotX) * Math.sin(rotation) + (y - pivotY) * Math.cos(rotation),
    });
    const cargoWidth = 24 + cargoMass * 0.3;
    const cargoHeight = 16 + cargoMass * 0.18;
    context.save();
    if (tips) {
      context.translate(pivotX, pivotY);
      context.rotate(rotation);
      context.translate(-pivotX, -pivotY);
    }
    context.fillStyle = palette.background;
    context.strokeStyle = palette.ink;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(toX(0), plankY - half, PLANK_LENGTH * scale, PLANK_THICKNESS, 3);
    context.fill();
    context.stroke();
    if (cargoMass > 0) {
      context.fillStyle = palette.red;
      context.beginPath();
      context.roundRect(toX(cargoAt) - cargoWidth / 2, plankY - half - cargoHeight, cargoWidth, cargoHeight, 4);
      context.fill();
      drawRichText(context, `${cargoMass} kg`, toX(cargoAt), plankY - half - cargoHeight / 2 + 4, palette.background, 11, 'center');
    }
    context.restore();

    const centre = rotate(toX(PLANK_LENGTH / 2), plankY);
    arrow(context, centre.x, centre.y, centre.x, centre.y + half + arrowLength(plankWeight), palette.pink, ARROW_WIDTH, ARROW_HEAD);
    drawRichText(context, `${fmt(plankWeight)} N`, centre.x + 10, centre.y + half + arrowLength(plankWeight) - 2, palette.pink, FORCE_LABEL_SIZE);
    if (cargoMass > 0) {
      const load = rotate(toX(cargoAt), plankY - half - cargoHeight / 2);
      const tail = arrowLength(cargoWeight) + cargoHeight / 2 + PLANK_THICKNESS;
      arrow(context, load.x, load.y, load.x, load.y + tail, palette.pink, ARROW_WIDTH, ARROW_HEAD);
      drawRichText(context, `${fmt(cargoWeight)} N`, load.x + 10, load.y + tail, palette.pink, FORCE_LABEL_SIZE);
    }
    if (tips) drawRichText(context, 'A lifts off', toX(0), plankY - 40, palette.red, 13, 'center');
    else {
      for (const [metres, force] of [[0, forceA], [supportB, forceB]] as const) {
        if (!isForceShown(force)) continue;
        const x = toX(metres);
        const tipY = plankY - half - arrowLength(force);
        arrow(context, x, plankY - half, x, tipY, palette.blue, ARROW_WIDTH, ARROW_HEAD);
        drawRichText(context, `${fmt(force)} N`, x - 10, tipY + 12, palette.blue, FORCE_LABEL_SIZE, 'right');
      }
    }
    const cargoTop = rotate(toX(cargoAt), plankY - half - cargoHeight);
    const supportGrip = { x: toX(supportB), y: plankY + half + 20 };
    const handles: Handle<'cargo' | 'supportB'>[] = [['supportB', supportGrip.x, supportGrip.y]];
    if (cargoMass > 0) handles.push(['cargo', cargoTop.x, cargoTop.y]);
    for (const [, x, y] of handles) drawGrip(context, x, y);
    geometry.current = { originX: toX(0), scale, handles };

    drawRichText(context, tips ? 'WARNING · TIPPING ABOUT B' : 'EQUILIBRIUM · Σ FORCE = 0 · Σ TORQUE = 0 · DRAG THE CARGO OR SUPPORT B', 12, 20, tips ? palette.red : palette.muted, 10);
  };

  return (
    <div>
      <SimulationCanvas label="A plank on two supports with a load, showing support forces. Drag the cargo or support B." height={{ wide: 360, narrow: 300 }} onDraw={draw} {...pointerHandlers} />
      <ControlBar>
        <SliderControl label="Plank mass" value={plankMass} text={`${plankMass} kg`} min={5} max={60} step={5} onChange={setPlankMass} />
        <SliderControl label="Support B position (from A)" value={supportB} text={`${supportB.toFixed(1)} m`} min={2} max={4} step={0.1} onChange={setSupportB} />
        <SliderControl label="Cargo mass" value={cargoMass} text={`${cargoMass} kg`} min={0} max={100} step={5} onChange={setCargoMass} />
        <SliderControl label="Cargo position (from A)" value={cargoAt} text={`${cargoAt.toFixed(1)} m`} min={0} max={4} step={0.1} onChange={setCargoAt} />
        <Readout>
          Support force A <strong>{tips ? '0 N (lifted)' : `${fmt(forceA)} N`}</strong> · Support force B <strong>{tips ? '—' : `${fmt(forceB)} N`}</strong> · Clockwise torque about A <strong>{fmt(supports.clockwise)} N m</strong> · Total weight{' '}
          <strong>{fmt(supports.totalWeight)} N</strong>
        </Readout>
        <Typography role="status" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          {torqueNote(supports, supportB, cargoAt)}
        </Typography>
      </ControlBar>
    </div>
  );
};

const OverhangLab = () => {
  const [plankMass, setPlankMass] = useState(30);
  const [plankLength, setPlankLength] = useState(3);
  const [overhangSetting, setOverhang] = useState(1);
  const [loadMass, setLoadMass] = useState(60);
  const [loadSetting, setLoadAt] = useState(0.2);
  const maxOverhang = Math.floor((plankLength / 2 - OVERHANG_LIMIT) * 10) / 10;
  const overhang = Math.min(overhangSetting, maxOverhang);
  const loadAt = Math.min(loadSetting, overhang);
  const plank = overhangTorques(plankMass, plankLength, overhang, loadMass, loadAt);
  const { tips, plankWeight, loadWeight, centreArm, tippingDistance } = plank;
  const canTip = tippingDistance < overhang;
  const { geometry, pointerHandlers } = usePlankDrag<'load' | 'edge'>((target, metres) => {
    if (target === 'load') setLoadAt(snap(metres - (plankLength - overhang), 0.05, 0, overhang));
    else setOverhang(snap(plankLength - metres, 0.1, MIN_OVERHANG, maxOverhang));
  });

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    for (let x = 0; x < width; x += GRID_STEP) line(context, x, 0, x, height, palette.grid, 1);
    for (let y = 0; y < height; y += GRID_STEP) line(context, 0, y, width, y, palette.grid, 1);
    const scale = (width - 2 * SIDE_MARGIN) / MAX_PLANK_LENGTH;
    const plankY = height * 0.5;
    const half = PLANK_THICKNESS / 2;
    const startX = SIDE_MARGIN;
    const edgeX = startX + (plankLength - overhang) * scale;
    const pivotY = plankY + half;
    const dimensionY = height - DIMENSION_GAP;
    const arrowScale = (height * LONGEST_ARROW) / Math.max(plankWeight, loadWeight);
    const arrowLength = (force: number) => Math.max(20, force * arrowScale);
    const rotation = tips ? TIP_ANGLE : 0;
    const rotate = (x: number, y: number) => ({
      x: edgeX + (x - edgeX) * Math.cos(rotation) - (y - pivotY) * Math.sin(rotation),
      y: pivotY + (x - edgeX) * Math.sin(rotation) + (y - pivotY) * Math.cos(rotation),
    });

    context.fillStyle = palette.grid;
    context.strokeStyle = palette.axis;
    context.lineWidth = 1.5;
    const benchHeight = dimensionY + DIMENSION_GAP / 2 - pivotY;
    context.fillRect(startX - 40, pivotY, edgeX - startX + 40, benchHeight);
    context.strokeRect(startX - 40, pivotY, edgeX - startX + 40, benchHeight);
    drawRichText(context, 'bench edge (pivot)', edgeX - 8, dimensionY - 30, palette.ink, 12, 'right');

    const loadWidth = 24 + loadMass * 0.3;
    const loadHeight = 16 + loadMass * 0.18;
    const loadX = edgeX + loadAt * scale;
    context.save();
    context.translate(edgeX, pivotY);
    context.rotate(rotation);
    context.translate(-edgeX, -pivotY);
    context.fillStyle = palette.background;
    context.strokeStyle = palette.ink;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(startX, plankY - half, plankLength * scale, PLANK_THICKNESS, 3);
    context.fill();
    context.stroke();
    context.fillStyle = palette.red;
    context.beginPath();
    context.roundRect(loadX - loadWidth / 2, plankY - half - loadHeight, loadWidth, loadHeight, 4);
    context.fill();
    drawRichText(context, `${loadMass} kg`, loadX, plankY - half - loadHeight / 2 + 4, palette.background, 11, 'center');
    context.restore();

    const centre = rotate(startX + (plankLength / 2) * scale, plankY);
    arrow(context, centre.x, centre.y, centre.x, centre.y + half + arrowLength(plankWeight), palette.pink, ARROW_WIDTH, ARROW_HEAD);
    drawRichText(context, `${fmt(plankWeight)} N`, centre.x + 10, centre.y + half + arrowLength(plankWeight) - 2, palette.pink, FORCE_LABEL_SIZE);
    const centreX = startX + (plankLength / 2) * scale;
    for (const [fromX, toX, text, color] of [[centreX, edgeX, `x = ${fmt(centreArm)} m`, palette.blue], [edgeX, loadX, `d = ${fmt(loadAt)} m`, palette.red]] as const) {
      line(context, fromX, dimensionY, toX, dimensionY, color, 1.5);
      line(context, fromX, dimensionY - 5, fromX, dimensionY + 5, color, 1.5);
      line(context, toX, dimensionY - 5, toX, dimensionY + 5, color, 1.5);
      drawRichText(context, text, (fromX + toX) / 2, dimensionY - 8, color, 11, 'center');
    }

    const load = rotate(loadX, plankY - half - loadHeight / 2);
    const tail = arrowLength(loadWeight) + loadHeight / 2 + PLANK_THICKNESS;
    arrow(context, load.x, load.y, load.x, load.y + tail, palette.pink, ARROW_WIDTH, ARROW_HEAD);
    drawRichText(context, `${fmt(loadWeight)} N`, load.x + 10, load.y + tail, palette.pink, FORCE_LABEL_SIZE);

    const loadTop = rotate(loadX, plankY - half - loadHeight);
    const handles: Handle<'load' | 'edge'>[] = [
      ['edge', edgeX, pivotY],
      ['load', loadTop.x, loadTop.y],
    ];
    for (const [, x, y] of handles) drawGrip(context, x, y);
    geometry.current = { originX: startX, scale, handles };

    drawRichText(context, tips ? 'TIPS ABOUT THE EDGE' : 'BALANCED · DRAG THE LOAD OR THE BENCH EDGE', 12, 20, tips ? palette.red : palette.muted, 10);
  };

  return (
    <div>
      <SimulationCanvas label="A plank overhanging a bench edge with a load moving out along the overhang. Drag the load or the bench edge." height={{ wide: 360, narrow: 300 }} onDraw={draw} {...pointerHandlers} />
      <ControlBar>
        <SliderControl label="Plank mass" value={plankMass} text={`${plankMass} kg`} min={10} max={60} step={5} onChange={setPlankMass} />
        <SliderControl label="Plank length" value={plankLength} text={`${plankLength.toFixed(1)} m`} min={2} max={MAX_PLANK_LENGTH} step={0.5} onChange={setPlankLength} />
        <SliderControl label="Overhang past the edge" value={overhang} text={`${overhang.toFixed(1)} m`} min={MIN_OVERHANG} max={maxOverhang} step={0.1} onChange={setOverhang} />
        <SliderControl label="Load mass" value={loadMass} text={`${loadMass} kg`} min={5} max={100} step={5} onChange={setLoadMass} />
        <SliderControl label="Load distance d from the edge" value={loadAt} text={`${loadAt.toFixed(2)} m`} min={0} max={overhang} step={0.05} onChange={setLoadAt} />
        <Readout>
          <MathText>{'Tipping distance $d_{\\max}$'}</MathText> <strong>{fmt(tippingDistance)} m</strong> · <strong>{tips ? 'The plank tips.' : 'The plank stays balanced.'}</strong> {canTip ? '' : 'The load cannot tip it, even at the end of the plank.'}
        </Readout>
        <Typography component="div" role="status" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          {overhangWorking(plank, loadAt).map((text) => (
            <div key={text}>
              <MathText>{text}</MathText>
            </div>
          ))}
        </Typography>
      </ControlBar>
    </div>
  );
};

export const TorqueLab = () => {
  const [mode, setMode] = useState<Mode>('supports');

  return (
    <div>
      <SegmentedControl label="Torque lab mode" value={mode} options={MODES} onChange={setMode} />
      {mode === 'supports' ? <TwoSupportLab /> : <OverhangLab />}
    </div>
  );
};
