import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SelectControl } from '../../simulation/controls';
import { arrow, clear } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { CHARGE_RADIUS_PX, CHARGE_SETS, CHARGE_SET_OPTIONS, fieldAt, isChargeSet, traceFieldLine, type PointCharge } from './fieldLines';

const NARROW_PX = 640;
const TEST_HIT_PX = 20;
const CHARGE_HIT_PX = 22;
const DRAG_THRESHOLD_PX = 4;
const MIN_X = 0.04;
const MAX_X = 0.96;
const MIN_Y = 0.08;
const MAX_Y = 0.92;
const TEST_OPTIONS = [
  { value: '1', label: 'Positive test charge' },
  { value: '-1', label: 'Negative test charge' },
];

type Grab = { readonly kind: 'test' } | { readonly kind: 'charge'; readonly index: number };

const clampNumber = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const placeCharges = (charges: readonly PointCharge[], width: number, height: number) => charges.map((charge) => ({ ...charge, x: charge.x * width, y: charge.y * height }));

const chargeColor =(sign: number) => (sign > 0 ? palette.red : palette.blue);

const drawCharge = (context: CanvasRenderingContext2D, x: number, y: number, sign: number) => {
  context.fillStyle = chargeColor(sign);
  context.strokeStyle = palette.background;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(x, y, CHARGE_RADIUS_PX, 0, Math.PI * 2);
  context.fill();
  context.stroke();

  context.strokeStyle = '#fff';
  context.lineWidth = 2.5;
  context.beginPath();
  context.moveTo(x - CHARGE_RADIUS_PX * 0.45, y);
  context.lineTo(x + CHARGE_RADIUS_PX * 0.45, y);
  if (sign > 0) {
    context.moveTo(x, y - CHARGE_RADIUS_PX * 0.45);
    context.lineTo(x, y + CHARGE_RADIUS_PX * 0.45);
  }
  context.stroke();
};

const drawChevron = (context: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number) => {
  const size = 7;
  context.beginPath();
  context.moveTo(x + dx * size, y + dy * size);
  context.lineTo(x - dx * size - dy * size * 0.6, y - dy * size + dx * size * 0.6);
  context.moveTo(x + dx * size, y + dy * size);
  context.lineTo(x - dx * size + dy * size * 0.6, y - dy * size - dx * size * 0.6);
  context.stroke();
};

export const FieldLinesLab = () => {
  const [setName, setSetName] = useState<string>('dipole');
  const [charges, setCharges] = useState<readonly PointCharge[]>(CHARGE_SETS.dipole);
  const [test, setTest] = useState({ x: 0.5, y: 0.2 });
  const [testSign, setTestSign] = useState<1 | -1>(1);
  const [size, setSize] = useState({ width: 1, height: 1 });
  const grab = useRef<{ target: Grab; startX: number; startY: number; hasMoved: boolean } | undefined>(undefined);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    if (width !== size.width || height !== size.height) setSize({ width, height });
    const placed = placeCharges(charges, width, height);
    const positives = placed.filter((charge) => charge.sign > 0);
    const sources = positives.length ? positives : placed;
    const direction = positives.length ? 1 : -1;
    const perCharge = width < NARROW_PX ? 10 : 14;

    context.strokeStyle = palette.cyan;
    context.lineWidth = 1.6;
    context.lineJoin = 'round';
    for (const source of sources) {
      for (let i = 0; i < perCharge; i++) {
        const points = traceFieldLine(placed, source, ((i + 0.5) / perCharge) * Math.PI * 2, width, height, direction);
        context.beginPath();
        points.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
        context.stroke();
        for (let j = 14; j < points.length - 6; j += 60) {
          const [px, py] = points[j] ?? [0, 0];
          const [qx, qy] = points[j + 2] ?? [0, 0];
          const length = Math.hypot(qx - px, qy - py) || 1;
          drawChevron(context, px, py, (direction * (qx - px)) / length, (direction * (qy - py)) / length);
        }
      }
    }
    placed.forEach((charge) => drawCharge(context, charge.x, charge.y, charge.sign));

    const testX = test.x * width;
    const testY = test.y * height;
    const [fieldX, fieldY] = fieldAt(placed, testX, testY);
    const magnitude = Math.hypot(fieldX, fieldY) || 1e-9;
    const arrowLength = clampNumber(22 + Math.log10(magnitude * 1e5 + 1) * 26, 22, 100);
    const tipX = testX + (testSign * fieldX * arrowLength) / magnitude;
    const tipY = testY + (testSign * fieldY * arrowLength) / magnitude;
    arrow(context, testX, testY, tipX, tipY, palette.orange, 3.5, 11);
    context.fillStyle = chargeColor(testSign);
    context.strokeStyle = palette.ink;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(testX, testY, 7, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    drawRichText(context, testSign > 0 ? '+ test charge' : '− test charge', testX + 12, testY + 18, palette.ink, 10);
    drawRichText(context, 'F', tipX + 6, tipY - 4, palette.orange, 12);
    drawRichText(context, 'drag the charges and the test charge · click a charge to change its sign', 12, height - 10, palette.muted, 9);

  };

  const pointerPosition = (event: PointerEvent<HTMLCanvasElement>) => [event.nativeEvent.offsetX, event.nativeEvent.offsetY] as const;

  const hit = (x: number, y: number): Grab | undefined => {
    const { width, height } = size;
    if (Math.hypot(x - test.x * width, y - test.y * height) < TEST_HIT_PX) return { kind: 'test' };

    const index = charges.findIndex((charge) => Math.hypot(x - charge.x * width, y - charge.y * height) < CHARGE_HIT_PX);

    return index < 0 ? undefined : { kind: 'charge', index };
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerPosition(event);
    const target = hit(x, y);
    if (!target) return;

    grab.current = { target, startX: x, startY: y, hasMoved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerPosition(event);
    const current = grab.current;
    if (!current) {
      event.currentTarget.style.cursor = hit(x, y) ? 'pointer' : '';
      return;
    }

    if (Math.hypot(x - current.startX, y - current.startY) > DRAG_THRESHOLD_PX) current.hasMoved = true;
    if (!current.hasMoved) return;

    const { width, height } = size;
    const moved = { x: clampNumber(x / width, MIN_X, MAX_X), y: clampNumber(y / height, MIN_Y, MAX_Y) };
    const { target } = current;
    if (target.kind === 'test') setTest(moved);
    else setCharges((all) => all.map((charge, index) => (index === target.index ? { ...charge, ...moved } : charge)));
  };

  const onPointerUp = () => {
    const current = grab.current;
    grab.current = undefined;
    if (!current || current.hasMoved || current.target.kind === 'test') return;

    const { index } = current.target;
    setCharges((all) => all.map((charge, position) => (position === index ? { ...charge, sign: charge.sign > 0 ? -1 : 1 } : charge)));
    setSetName('');
  };

  const { width, height } = size;
  const placed = placeCharges(charges, width, height);
  const [fieldX, fieldY] = fieldAt(placed, test.x * width, test.y * height);
  const strength = Math.hypot(fieldX, fieldY) * 1e4;
  const angle = Math.round(((Math.atan2(-fieldY, fieldX) * 180) / Math.PI + 360) % 360);
  const nearest = placed.reduce((best, charge) => (Math.hypot(test.x * width - charge.x, test.y * height - charge.y) < Math.hypot(test.x * width - best.x, test.y * height - best.y) ? charge : best));
  const nearestSign = nearest.sign;
  const isPositiveTest = testSign > 0;
  const isRepelled = nearestSign * testSign > 0;

  return (
    <div>
      <SimulationCanvas
        label="Electric field lines around one or two point charges, with a test charge and the force on it"
        height={{ wide: 420, narrow: 400 }}
        onDraw={draw}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (grab.current = undefined)}
      />
      <ControlBar>
        <SelectControl
          label="Charges"
          value={setName}
          options={setName ? CHARGE_SET_OPTIONS : [{ value: '', label: 'Custom' }, ...CHARGE_SET_OPTIONS]}
          onChange={(next) => {
            if (!isChargeSet(next)) return;
            setSetName(next);
            setCharges(CHARGE_SETS[next]);
          }}
        />
        <SelectControl label="Test charge" value={String(testSign)} options={TEST_OPTIONS} onChange={(next) => setTestSign(next === '-1' ? -1 : 1)} />
        <Readout>
          Force on the test charge <strong>{isPositiveTest ? 'along the field' : 'opposite to the field'}</strong> · Field direction <strong>{angle}° (anticlockwise from →)</strong> · Field strength{' '}
          <strong>{fmt(strength, 2)} (relative)</strong>
        </Readout>
      </ControlBar>
      <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 1 }}>
        The field arrows point away from positive charges and towards negative charges. Where the lines are close together the field is strong: move the test charge closer to a charge and the force
        arrow grows. A {isPositiveTest ? 'positive' : 'negative'} test charge is pushed {isPositiveTest ? 'along' : 'against'} the field line through it, so here it is{' '}
        {isRepelled ? 'repelled from' : 'attracted to'} the nearest charge.
      </Typography>
    </div>
  );
};
