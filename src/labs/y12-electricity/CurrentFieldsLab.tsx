import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../simulation/controls';
import { arrow, clear } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { CORE_OPTIONS, MAX_CURRENT_A, MAX_TURNS, MIN_CURRENT_A, MIN_TURNS, SHAPE_OPTIONS, isCore, isShape, solenoidStrength, wireField, type Core, type Shape } from './currentFields';
import { fieldAt, traceFieldLine, type PointCharge } from './fieldLines';

const WIRE_RING_RADII_PX = [26, 46, 72, 104, 142, 188, 244];
const CHEVRON_ANGLES = [0.4, 2.5, 4.6];
const COMPASS_RADIUS_PX = 18;
const COMPASS_HIT_PX = 26;
const WIRE_HIT_PX = 20;
const LINES_PER_END = 14;
const MICRO = 1e6;

type Grab = 'compass' | 'body';

const drawChevron = (context: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, size: number) => {
  context.beginPath();
  context.moveTo(x - dx * size - dy * size * 0.7, y - dy * size + dx * size * 0.7);
  context.lineTo(x, y);
  context.lineTo(x - dx * size + dy * size * 0.7, y - dy * size - dx * size * 0.7);
  context.stroke();
};

const drawCompass = (context: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number) => {
  const sideX = -dy;
  const sideY = dx;
  const half = 15;
  const wide = 5;
  context.fillStyle = palette.background;
  context.strokeStyle = palette.muted;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(x, y, COMPASS_RADIUS_PX, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  for (const [tip, color] of [
    [1, palette.red],
    [-1, palette.muted],
  ] as const) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(x + dx * half * tip, y + dy * half * tip);
    context.lineTo(x + sideX * wide, y + sideY * wide);
    context.lineTo(x - sideX * wide, y - sideY * wide);
    context.closePath();
    context.fill();
  }
};

/** Where the coil is drawn, for drawing and for clicking on it. */
const coilBounds = (width: number, height: number) => {
  const length = Math.min(width * 0.42, 360);

  return { left: width / 2 - length / 2, right: width / 2 + length / 2, length, halfHeight: Math.min(height * 0.16, 56) };
};

export const CurrentFieldsLab = () => {
  const [shape, setShape] = useState<Shape>('wire');
  const [amps, setAmps] = useState(3);
  const [turns, setTurns] = useState(20);
  const [core, setCore] = useState<Core>('air');
  const [compass, setCompass] = useState({ x: 0.72, y: 0.3 });
  const [size, setSize] = useState({ width: 900, height: 420 });
  const grab = useRef<{ target: Grab; hasMoved: boolean } | undefined>(undefined);

  const centerX = size.width / 2;
  const centerY = size.height / 2;
  const compassX = compass.x * size.width;
  const compassY = compass.y * size.height;
  const { left, right, halfHeight } = coilBounds(size.width, size.height);
  const sign = amps > 0 ? 1 : -1;
  const isOut = amps > 0;
  const hasCurrent = amps !== 0;
  // The coil's ends act like a positive and a negative charge: the side the field leaves is the N pole.
  const polesOf = (leftX: number, rightX: number, y: number): readonly PointCharge[] => [
    { x: leftX, y, sign },
    { x: rightX, y, sign: sign > 0 ? -1 : 1 },
  ];
  const poles = polesOf(left, right, centerY);
  const isInsideCoil = compassX > left && compassX < right && Math.abs(compassY - centerY) < halfHeight;

  const wire = wireField(amps, compassX - centerX, compassY - centerY);
  let direction = wire.direction;
  if (shape === 'solenoid' && hasCurrent) {
    const [fieldX, fieldY] = isInsideCoil ? [-sign, 0] : fieldAt(poles, compassX, compassY);
    const length = Math.hypot(fieldX, fieldY) || 1;
    direction = [fieldX / length, fieldY / length];
  }

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    if (width !== size.width || height !== size.height) setSize({ width, height });
    const middleX = width / 2;
    const middleY = height / 2;

    if (shape === 'wire') {
      const strength = Math.abs(amps) / 5;
      if (hasCurrent) {
        context.strokeStyle = palette.cyan;
        context.lineWidth = 1.6;
        WIRE_RING_RADII_PX.forEach((radius, ring) => {
          context.globalAlpha = Math.min(1, Math.max(0.12, 0.25 + strength * 0.75 - ring * 0.07));
          context.beginPath();
          context.arc(middleX, middleY, radius, 0, Math.PI * 2);
          context.stroke();
          for (const angle of CHEVRON_ANGLES) {
            drawChevron(context, middleX + radius * Math.cos(angle), middleY + radius * Math.sin(angle), sign * Math.sin(angle), -sign * Math.cos(angle), 7);
          }
        });
        context.globalAlpha = 1;
      }
      context.fillStyle = palette.background;
      context.strokeStyle = palette.orange;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(middleX, middleY, 14, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      if (hasCurrent && isOut) {
        context.fillStyle = palette.orange;
        context.beginPath();
        context.arc(middleX, middleY, 4, 0, Math.PI * 2);
        context.fill();
      } else if (hasCurrent) {
        context.beginPath();
        context.moveTo(middleX - 7, middleY - 7);
        context.lineTo(middleX + 7, middleY + 7);
        context.moveTo(middleX + 7, middleY - 7);
        context.lineTo(middleX - 7, middleY + 7);
        context.stroke();
      }
      context.fillStyle = palette.background;
      context.globalAlpha = 0.85;
      context.fillRect(middleX - 84, height - 44, 168, 16);
      context.globalAlpha = 1;
      drawRichText(context, !hasCurrent ? 'no current' : isOut ? 'current out of the page ⊙' : 'current into the page ⊗', middleX, height - 32, palette.orange, 10, 'center');
    } else {
      const { left: coilLeft, right: coilRight, length, halfHeight: coilHalf } = coilBounds(width, height);
      if (hasCurrent) {
        const placed = polesOf(coilLeft, coilRight, middleY);
        const source = placed.find((pole) => pole.sign > 0);
        context.globalAlpha = Math.min(1, Math.max(0.25, 0.3 + ((Math.abs(amps) * turns) / 200) * 0.7 * (core === 'iron' ? 3 : 1)));
        context.strokeStyle = palette.cyan;
        context.lineWidth = 1.6;
        context.lineJoin = 'round';
        for (let i = 0; source && i < LINES_PER_END; i++) {
          const angle = ((i + 0.5) / LINES_PER_END) * Math.PI * 2;
          if (Math.cos(angle) * (source.x < middleX ? -1 : 1) <= 0.05) continue;

          context.beginPath();
          traceFieldLine(placed, source, angle, width, height, 1).forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
          context.stroke();
        }
        context.globalAlpha = 1;
      }
      context.fillStyle = core === 'iron' ? palette.muted : palette.background;
      context.fillRect(coilLeft, middleY - coilHalf, length, 2 * coilHalf);
      context.strokeStyle = palette.muted;
      context.lineWidth = 1;
      context.strokeRect(coilLeft, middleY - coilHalf, length, 2 * coilHalf);
      if (hasCurrent) {
        for (const fraction of [-0.5, 0, 0.5]) {
          arrow(context, sign > 0 ? coilRight - 8 : coilLeft + 8, middleY + fraction * coilHalf, sign > 0 ? coilLeft + 8 : coilRight - 8, middleY + fraction * coilHalf, palette.cyan, 1.6, 8);
        }
      }
      const drawnTurns = Math.min(turns, 26);
      context.strokeStyle = palette.orange;
      context.lineWidth = 2.5;
      for (let turn = 0; turn < drawnTurns; turn++) {
        const x = coilLeft + ((turn + 0.5) * length) / drawnTurns;
        context.beginPath();
        context.moveTo(x - 3, middleY + coilHalf + 5);
        context.lineTo(x + 3, middleY - coilHalf - 5);
        context.stroke();
      }
      if (hasCurrent) {
        const arrowX = coilLeft + length * 0.5 + 20;
        arrow(context, arrowX, middleY + sign * (coilHalf + 26), arrowX, middleY - sign * (coilHalf + 26), palette.orange, 2.5, 9);
        drawRichText(context, 'current on the front of the coil', arrowX + 8, middleY + coilHalf + 24, palette.orange, 9);
        drawRichText(context, sign > 0 ? 'N' : 'S', coilLeft - 22, middleY + 7, sign > 0 ? palette.red : palette.blue, 20, 'center');
        drawRichText(context, sign > 0 ? 'S' : 'N', coilRight + 22, middleY + 7, sign > 0 ? palette.blue : palette.red, 20, 'center');
      }
    }

    drawCompass(context, compassX, compassY, direction[0], direction[1]);
    drawRichText(context, 'compass', compassX, compassY + 32, palette.muted, 9, 'center');
    drawRichText(context, `drag the compass · click the ${shape === 'wire' ? 'wire' : 'coil'} to reverse the current`, 12, height - 10, palette.muted, 9);
  };

  const isOnBody = (x: number, y: number) => (shape === 'wire' ? Math.hypot(x - centerX, y - centerY) < WIRE_HIT_PX : x > left && x < right && Math.abs(y - centerY) < halfHeight + 8);

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const { offsetX, offsetY } = event.nativeEvent;
    const target: Grab | undefined = Math.hypot(offsetX - compassX, offsetY - compassY) < COMPASS_HIT_PX ? 'compass' : isOnBody(offsetX, offsetY) ? 'body' : undefined;
    if (!target) return;

    grab.current = { target, hasMoved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (grab.current?.target !== 'compass') return;

    grab.current.hasMoved = true;
    setCompass({ x: Math.min(0.96, Math.max(0.04, event.nativeEvent.offsetX / size.width)), y: Math.min(0.92, Math.max(0.08, event.nativeEvent.offsetY / size.height)) });
  };

  const onPointerUp = () => {
    if (grab.current?.target === 'body' && !grab.current.hasMoved) setAmps((current) => -current);
    grab.current = undefined;
  };

  const directionText = !hasCurrent ? 'no field' : shape === 'wire' ? (isOut ? 'anticlockwise' : 'clockwise') : `N pole on the ${sign > 0 ? 'left' : 'right'}`;
  const strengthText = shape === 'wire' ? `${fmt(wire.tesla * MICRO, 3)} µT at ${fmt(wire.distance, 3)} mm` : hasCurrent ? `${fmt(solenoidStrength(amps, turns, core), 3)} × (1 A, 20 turns, air)` : '0';
  const wireNote = hasCurrent
    ? `Right-hand grip rule: point your right thumb along the current (${isOut ? 'out of the page, towards you' : 'into the page, away from you'}) and your fingers curl the way the field goes: ${directionText}. The circles are drawn further apart away from the wire because the field gets weaker with distance. Move the compass further out to check.`
    : 'No current, so no magnetic field around the wire. The compass just points north.';
  const solenoidNote = hasCurrent
    ? `A solenoid's field looks like a bar magnet's: out of the N end, round the outside and back into the S end, with a strong uniform field inside. Grip rule for solenoids: curl your right fingers the way the current goes round the coil and your thumb points to the N pole (${sign > 0 ? 'left' : 'right'}). The electromagnet gets stronger with more current, more turns, or an iron core.`
    : 'No current, so the coil is not a magnet.';

  return (
    <div>
      <SimulationCanvas
        label="Magnetic field lines around a current-carrying wire or a solenoid, with a movable compass"
        height={{ wide: 420, narrow: 400 }}
        onDraw={draw}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (grab.current = undefined)}
      />
      <ControlBar>
        <SelectControl
          label="Shape"
          value={shape}
          options={SHAPE_OPTIONS}
          onChange={(next) => {
            if (isShape(next)) setShape(next);
          }}
        />
        <SliderControl label="Current (negative = reversed)" value={amps} text={`${amps.toFixed(1)} A`} min={MIN_CURRENT_A} max={MAX_CURRENT_A} step={0.5} onChange={setAmps} />
        {shape === 'solenoid' && (
          <>
            <SliderControl label="Number of turns" value={turns} text={`${turns} turns`} min={MIN_TURNS} max={MAX_TURNS} step={1} onChange={setTurns} />
            <SelectControl
              label="Core"
              value={core}
              options={CORE_OPTIONS}
              onChange={(next) => {
                if (isCore(next)) setCore(next);
              }}
            />
          </>
        )}
        <Button size="small" onClick={() => setAmps((current) => -current)}>
          Reverse the current
        </Button>
        <Readout>
          Field direction <strong>{directionText}</strong> · Field strength <strong>{strengthText}</strong>
        </Readout>
      </ControlBar>
      <Typography component="p" sx={{ mt: 1 }}>
        {shape === 'wire' ? wireNote : solenoidNote}
      </Typography>
    </div>
  );
};
