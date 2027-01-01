import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../simulation/controls';
import { WIRE } from '../../simulation/circuitDrawing';
import { arrow, clear, line, type Point } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { drawGrip } from '../../simulation/grip';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { texNumber } from '../../simulation/texNumber';
import { TEACHING_MINUS_COLOR, TEACHING_PLUS_COLOR } from './circuitStyle';
import { fieldSymbols } from './fieldSymbols';
import { flowDots } from './flowDots';
import { drawLamp } from './meterDrawing';
import {
  FIELD_DIRECTION_OPTIONS,
  MAX_FIELD_T,
  MAX_LENGTH_M,
  MAX_OHMS,
  MAX_SPEED,
  MIN_FIELD_T,
  MIN_LENGTH_M,
  MIN_OHMS,
  MIN_SPEED,
  PUSH_DIRECTION_OPTIONS,
  STAGE_OPTIONS,
  advanceRod,
  clampRod,
  currentIsUp,
  handMotion,
  rodReadings,
  type RodStage,
} from './slidingRod';

const START_POSITION = 0.35;
const DOT_SPEED = 40;
const MAX_DOT_AMPS = 4;
const DOT_GAP_PX = 26;
/** Fractions of the canvas width. */
const BULB_X = 0.08;
const SWITCH_OFFSET = 0.04;
const SWITCH_GAP = 0.06;
const FIELD_LEFT = 0.2;
const RAIL_END = 0.97;
const MOVING_FRAME_WIDTH = 0.25;
const SWITCH_OPEN_ANGLE = Math.PI / 6;
const ROD_GRAB_PX = 26;
const SWITCH_HIT_PX = 30;
/** The bulb is at full glow from this power up. */
const FULL_GLOW_WATTS = 0.5;
/** Each frame moves the shown hand speed this share of the way to the measured one, so a jerky drag still reads steadily. */
const HAND_SMOOTHING = 0.2;

const STAGE_NOTES: Record<RodStage, string> = {
  open: 'Switch open: the rod has voltage across it, but the circuit is not complete, so no current.',
  closed: 'Switch closed, bulb and rails still and outside the field: current flows and the bulb lights.',
  moving: 'Both sides move through the field and get + at the same end: the voltages cancel round the loop, so no current.',
};

type Motion = { readonly speed: number; readonly isPushedRight: boolean };
/** Where the pointer holds the rod, and how fast it has been moving it. */
type Grab = { target: number; speed: number; isPushedRight: boolean };
/** Where the last draw put the things a pointer can press, in CSS pixels. */
type Layout = { readonly width: number; readonly top: number; readonly bottom: number; readonly rodX: number; readonly switchX: number };

const drawCharges = (context: CanvasRenderingContext2D, x: number, top: number, bottom: number, isTopPlus: boolean) => {
  const [plusY, minusY] = isTopPlus ? [top + 16, bottom - 16] : [bottom - 16, top + 16];
  drawRichText(context, '+', x + 14, plusY, TEACHING_PLUS_COLOR, 16, 'center', 'middle');
  drawRichText(context, '−', x + 14, minusY, TEACHING_MINUS_COLOR, 16, 'center', 'middle');
};

export const SlidingRodLab = () => {
  const [stage, setStage] = useState<RodStage>('open');
  const [isFieldIntoPage, setIsFieldIntoPage] = useState(true);
  const [isPushedRight, setIsPushedRight] = useState(true);
  const [fieldT, setFieldT] = useState(0.5);
  const [speed, setSpeed] = useState(2);
  const [lengthM, setLengthM] = useState(0.4);
  const [ohms, setOhms] = useState(2);
  const [hand, setHand] = useState<Motion>();
  const position = useRef(START_POSITION);
  const seconds = useRef(0);
  const grab = useRef<Grab>(undefined);
  const layout = useRef<Layout>(undefined);

  const motion = hand ?? { speed, isPushedRight };
  const { volts, amps, force, power } = rodReadings(fieldT, motion.speed, lengthM, ohms, stage);
  const isUp = currentIsUp(isFieldIntoPage, motion.isPushedRight);
  const isMoving = stage === 'moving';
  const isSwitchClosed = stage !== 'open';

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const middleY = height / 2;
    const half = 40 + (lengthM / MAX_LENGTH_M) * (height / 2 - 70);
    const top = middleY - half;
    const bottom = middleY + half;
    const rodX = width * position.current;
    const bulbX = isMoving ? rodX - width * MOVING_FRAME_WIDTH : width * BULB_X;
    const railEnd = isMoving ? rodX : width * RAIL_END;
    const switchLeft = bulbX + width * SWITCH_OFFSET;
    const switchRight = switchLeft + width * SWITCH_GAP;
    const fieldLeft = isMoving ? 8 : width * FIELD_LEFT;
    const fieldRight = width * 0.99;
    const isNarrow = width < NARROW_WIDTH_PX;
    layout.current = { width, top, bottom, rodX, switchX: (switchLeft + switchRight) / 2 };

    context.fillStyle = palette.frameBorder;
    context.globalAlpha = 0.35;
    context.fillRect(fieldLeft, 8, fieldRight - fieldLeft, height - 16);
    context.globalAlpha = 1;
    fieldSymbols(context, fieldLeft, 8, fieldRight, height - 8, isFieldIntoPage, Math.max(34, width / 24));
    drawRichText(context, `B = ${fieldT.toFixed(2)} T ${isFieldIntoPage ? '⊗ into the page' : '⊙ out of the page'}`, fieldRight - 6, height - 14, palette.ink, 12, 'right');
    drawRichText(context, 'DRAG THE ROD TO PUSH IT · TAP THE SWITCH', 12, 22, palette.muted, 10);

    line(context, bulbX, top, switchLeft, top, WIRE, 4);
    line(context, switchRight, top, railEnd, top, WIRE, 4);
    line(context, bulbX, bottom, railEnd, bottom, WIRE, 4);
    line(context, bulbX, top, bulbX, bottom, WIRE, 4);

    // The switch lever is hinged at its left contact and lifts when open.
    const leverLength = switchRight - switchLeft;
    const leverAngle = isSwitchClosed ? 0 : SWITCH_OPEN_ANGLE;
    context.lineCap = 'round';
    line(context, switchLeft, top, switchLeft + leverLength * Math.cos(leverAngle), top - leverLength * Math.sin(leverAngle), palette.ink, 4);
    context.lineCap = 'butt';
    for (const contactX of [switchLeft, switchRight]) {
      context.fillStyle = palette.ink;
      context.beginPath();
      context.arc(contactX, top, 4, 0, Math.PI * 2);
      context.fill();
    }
    drawRichText(context, isSwitchClosed ? 'switch closed' : 'switch open', (switchLeft + switchRight) / 2, top - 22, palette.ink, 11, 'center');

    const glow = Math.min(1, Math.sqrt(power / FULL_GLOW_WATTS));
    if (glow > 0.02) {
      context.fillStyle = `rgba(255,200,60,${0.15 + 0.6 * glow})`;
      context.beginPath();
      context.arc(bulbX, middleY, 22 + 24 * glow, 0, Math.PI * 2);
      context.fill();
    }
    drawLamp(context, bulbX, middleY);
    drawRichText(context, 'bulb', bulbX + 20, middleY + 30, palette.ink, 12);

    // Conventional current runs round the loop: up or down the rod, back through the bulb.
    if (amps > 0) {
      const loop: Point[] = [
        [rodX, bottom],
        [rodX, top],
        [bulbX, top],
        [bulbX, bottom],
        [rodX, bottom],
      ];
      flowDots(context, isUp ? loop : loop.toReversed(), seconds.current * DOT_SPEED * Math.min(amps, MAX_DOT_AMPS) + 10, palette.orange, DOT_GAP_PX);
      arrow(context, rodX - 18, middleY + (isUp ? 14 : -14), rodX - 18, middleY + (isUp ? -14 : 14), palette.orange, 2.5, 8);
      drawRichText(context, 'I', rodX - 32, middleY + 4, palette.orange, 12);
    }

    context.lineCap = 'round';
    line(context, rodX, top, rodX, bottom, palette.ink, 8);
    context.lineCap = 'butt';
    drawGrip(context, rodX, middleY);
    drawRichText(context, 'L', rodX + 10, bottom + 24, palette.muted, 12);

    if (motion.speed <= 0) return;

    drawCharges(context, rodX, top, bottom, isUp);
    if (isMoving) drawCharges(context, bulbX, top, bottom, isUp);
    if (!isNarrow && stage !== 'closed') drawRichText(context, STAGE_NOTES[stage], 12, height - 34, palette.ink, 12);

    const pushSign = motion.isPushedRight ? 1 : -1;
    const pushWho = hand ? 'your hand' : 'push';
    arrow(context, rodX, top - 26, rodX + pushSign * 50, top - 26, palette.yellow, 3, 9);
    drawRichText(context, `v = ${motion.speed.toFixed(1)} m s⁻¹`, rodX + pushSign * 25, top - 34, palette.yellow, 12, 'center');
    const pushLength = Math.min(width * 0.18, Math.max(24, 24 + force * 120));
    arrow(context, rodX, middleY + 44, rodX + pushSign * pushLength, middleY + 44, palette.red, 3.5, 10);
    drawRichText(context, pushWho, rodX + pushSign * (pushLength + 6), middleY + 48, palette.red, 12, motion.isPushedRight ? 'left' : 'right');
    if (force <= 0) return;

    arrow(context, rodX, middleY - 44, rodX - pushSign * pushLength, middleY - 44, palette.red, 3.5, 10);
    drawRichText(context, isNarrow ? 'F' : 'F = BIL (opposes)', rodX - pushSign * (pushLength + 6), middleY - 40, palette.red, 12, motion.isPushedRight ? 'right' : 'left');
  };

  const advance = (deltaSeconds: number) => {
    seconds.current += deltaSeconds;
    const held = grab.current;
    if (!held) {
      position.current = advanceRod(position.current, isPushedRight, speed, deltaSeconds);
      return;
    }

    const measured = handMotion(position.current, held.target, deltaSeconds);
    held.speed += (measured.speed - held.speed) * HAND_SMOOTHING;
    if (measured.speed > 0) held.isPushedRight = measured.isPushedRight;
    position.current = held.target;
  };

  const pointerAt = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();

    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const placed = layout.current;
    if (!placed) return;

    const { x, y } = pointerAt(event);
    const isOnSwitch = !isMoving && Math.hypot(x - placed.switchX, y - placed.top) < SWITCH_HIT_PX;
    if (isOnSwitch) {
      setStage(isSwitchClosed ? 'open' : 'closed');
      return;
    }

    const isOnRod = Math.abs(x - placed.rodX) < ROD_GRAB_PX && y > placed.top - ROD_GRAB_PX && y < placed.bottom + ROD_GRAB_PX;
    if (!isOnRod) return;

    grab.current = { target: position.current, speed: 0, isPushedRight };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const placed = layout.current;
    if (!placed || !grab.current) return;

    grab.current.target = clampRod(pointerAt(event).x / placed.width);
  };

  const release = () => {
    grab.current = undefined;
    setHand(undefined);
  };

  const rodVoltage = `V = BvL = ${fieldT.toFixed(2)} \\times ${motion.speed.toFixed(1)} \\times ${lengthM.toFixed(2)} = ${texNumber(volts)}\\,\\mathrm{V}`;
  const closedWorking = `\\qquad I = \\frac{V}{R} = \\frac{${texNumber(volts)}}{${ohms.toFixed(1)}} = ${texNumber(amps)}\\,\\mathrm{A} \\\\ F = BIL = ${fieldT.toFixed(2)} \\times ${texNumber(amps)} \\times ${lengthM.toFixed(2)} = ${texNumber(force)}\\,\\mathrm{N} \\qquad Fv = ${texNumber(force)} \\times ${motion.speed.toFixed(1)} = ${texNumber(power)}\\,\\mathrm{W} = VI`;
  const noCurrentReason = isMoving ? '\\text{the voltages cancel round the loop}' : '\\text{the circuit is not complete}';
  const working = stage === 'closed' ? closedWorking : `\\qquad I = 0 \\quad (${noCurrentReason})`;
  const equation = `\\begin{gathered}${rodVoltage} ${working}\\end{gathered}`;

  return (
    <div>
      <SimulationCanvas
        label="A metal rod sliding along two rails in a magnetic field, joined through a switch and a bulb"
        height={{ wide: 380, narrow: 320 }}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setHand(grab.current && { speed: grab.current.speed, isPushedRight: grab.current.isPushedRight })}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={release}
        onPointerCancel={release}
      />
      <ControlBar>
        <SegmentedControl label="Stage" value={stage} options={STAGE_OPTIONS} onChange={setStage} />
        <SelectControl label="Field direction" value={isFieldIntoPage ? 'in' : 'out'} options={FIELD_DIRECTION_OPTIONS} onChange={(next) => setIsFieldIntoPage(next === 'in')} />
        <SelectControl label="Direction of motion" value={isPushedRight ? 'right' : 'left'} options={PUSH_DIRECTION_OPTIONS} onChange={(next) => setIsPushedRight(next === 'right')} />
        <SliderControl label="Field strength, B" value={fieldT} text={`${fieldT.toFixed(2)} T`} min={MIN_FIELD_T} max={MAX_FIELD_T} step={0.05} onChange={setFieldT} />
        <SliderControl label="Speed, v" value={speed} text={`${speed.toFixed(1)} m s⁻¹`} min={MIN_SPEED} max={MAX_SPEED} step={0.1} onChange={setSpeed} />
        <SliderControl label="Rod length, L" value={lengthM} text={`${lengthM.toFixed(2)} m`} min={MIN_LENGTH_M} max={MAX_LENGTH_M} step={0.01} onChange={setLengthM} />
        <SliderControl label="Bulb resistance, R" value={ohms} text={`${ohms.toFixed(1)} Ω`} min={MIN_OHMS} max={MAX_OHMS} step={0.5} onChange={setOhms} />
        <Readout>
          Voltage across the rod, BvL <strong>{fmt(volts)} V</strong> · Current <strong>{fmt(amps)} A</strong> · Opposing force, BIL <strong>{fmt(force)} N</strong> · Bulb power, VI = Fv{' '}
          <strong>{fmt(power)} W</strong>
        </Readout>
      </ControlBar>
      <Typography component="div" sx={{ mt: 1, overflowX: 'auto' }}>
        <MathText>{`$${equation}$`}</MathText>
      </Typography>
      <Typography component="p" sx={{ mt: 1 }}>
        {STAGE_NOTES[stage]}
        {stage === 'closed' ? ' The magnetic force on the rod points against the push, so your work becomes the energy that lights the bulb.' : ''}
      </Typography>
    </div>
  );
};
