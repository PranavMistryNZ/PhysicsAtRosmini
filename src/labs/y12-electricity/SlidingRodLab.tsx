import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../simulation/controls';
import { arrow, clear, line, type Point } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { texNumber } from '../../simulation/texNumber';
import { fieldSymbols } from './fieldSymbols';
import { flowDots } from './flowDots';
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
  advanceRod,
  currentIsUp,
  rodReadings,
} from './slidingRod';

const START_POSITION = 0.35;
const DOT_SPEED = 40;
const MAX_DOT_AMPS = 4;
const DOT_GAP_PX = 26;

export const SlidingRodLab = () => {
  const [isFieldIntoPage, setIsFieldIntoPage] = useState(true);
  const [isPushedRight, setIsPushedRight] = useState(true);
  const [fieldT, setFieldT] = useState(0.5);
  const [speed, setSpeed] = useState(2);
  const [lengthM, setLengthM] = useState(0.4);
  const [ohms, setOhms] = useState(2);
  const [, setTick] = useState(0);
  const position = useRef(START_POSITION);
  const seconds = useRef(0);

  const { volts, amps, force, power } = rodReadings(fieldT, speed, lengthM, ohms);
  const isUp = currentIsUp(isFieldIntoPage, isPushedRight);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const middleY = height / 2;
    const half = 40 + (lengthM / MAX_LENGTH_M) * (height / 2 - 70);
    const top = middleY - half;
    const bottom = middleY + half;
    const resistorX = width * 0.1;
    const railEnd = width * 0.97;
    const rodX = width * position.current;
    const fieldLeft = width * 0.2;
    const fieldRight = width * 0.99;
    const isNarrow = width < NARROW_WIDTH_PX;

    context.fillStyle = palette.frameBorder;
    context.globalAlpha = 0.35;
    context.fillRect(fieldLeft, 8, fieldRight - fieldLeft, height - 16);
    context.globalAlpha = 1;
    fieldSymbols(context, fieldLeft, 8, fieldRight, height - 8, isFieldIntoPage, Math.max(34, width / 24));
    drawRichText(context, `B = ${fieldT.toFixed(2)} T ${isFieldIntoPage ? '⊗ into the page' : '⊙ out of the page'}`, fieldRight - 6, height - 14, palette.ink, 12, 'right');

    line(context, resistorX, top, railEnd, top, palette.muted, 4);
    line(context, resistorX, bottom, railEnd, bottom, palette.muted, 4);
    line(context, resistorX, top, resistorX, bottom, palette.muted, 4);
    context.fillStyle = palette.orange;
    context.globalAlpha = 0.15 + Math.min(0.6, power * 0.6);
    context.fillRect(resistorX - 10, middleY - 30, 20, 60);
    context.globalAlpha = 1;
    context.strokeStyle = palette.orange;
    context.lineWidth = 2;
    context.strokeRect(resistorX - 10, middleY - 30, 20, 60);
    drawRichText(context, 'R', resistorX + 16, middleY + 4, palette.orange, 13);

    // Conventional current runs round the loop: up or down the rod, back through the resistor.
    const loop: Point[] = [
      [rodX, bottom],
      [rodX, top],
      [resistorX, top],
      [resistorX, bottom],
      [rodX, bottom],
    ];
    flowDots(context, isUp ? loop : loop.toReversed(), seconds.current * DOT_SPEED * Math.min(amps, MAX_DOT_AMPS) + 10, palette.cyan, DOT_GAP_PX);
    if (amps > 0) {
      arrow(context, rodX - 18, middleY + (isUp ? 14 : -14), rodX - 18, middleY + (isUp ? -14 : 14), palette.cyan, 2.5, 8);
      drawRichText(context, 'I', rodX - 32, middleY + 4, palette.cyan, 12);
    }

    context.lineCap = 'round';
    line(context, rodX, top, rodX, bottom, palette.ink, 8);
    context.lineCap = 'butt';
    drawRichText(context, 'L', rodX + 10, bottom + 24, palette.muted, 12);

    if (speed <= 0) return;

    const pushSign = isPushedRight ? 1 : -1;
    arrow(context, rodX, top - 26, rodX + pushSign * 50, top - 26, palette.green, 3, 9);
    drawRichText(context, `v = ${speed.toFixed(1)} m s⁻¹`, rodX + pushSign * 25, top - 34, palette.green, 12, 'center');
    const pushLength = Math.min(width * 0.18, Math.max(24, 24 + force * 120));
    arrow(context, rodX, middleY + 44, rodX + pushSign * pushLength, middleY + 44, palette.green, 3.5, 10);
    drawRichText(context, 'push', rodX + pushSign * (pushLength + 6), middleY + 48, palette.green, 12, isPushedRight ? 'left' : 'right');
    if (force <= 0) return;

    arrow(context, rodX, middleY - 44, rodX - pushSign * pushLength, middleY - 44, palette.red, 3.5, 10);
    drawRichText(context, isNarrow ? 'F' : 'F = BIL (opposes)', rodX - pushSign * (pushLength + 6), middleY - 40, palette.red, 12, isPushedRight ? 'right' : 'left');
  };

  const equation = `\\begin{gathered}V = BvL = ${fieldT.toFixed(2)} \\times ${speed.toFixed(1)} \\times ${lengthM.toFixed(2)} = ${texNumber(volts)}\\,\\mathrm{V} \\qquad I = \\frac{V}{R} = \\frac{${texNumber(volts)}}{${ohms.toFixed(1)}} = ${texNumber(amps)}\\,\\mathrm{A} \\\\ F = BIL = ${fieldT.toFixed(2)} \\times ${texNumber(amps)} \\times ${lengthM.toFixed(2)} = ${texNumber(force)}\\,\\mathrm{N} \\qquad Fv = ${texNumber(force)} \\times ${speed.toFixed(1)} = ${texNumber(power)}\\,\\mathrm{W} = VI\\end{gathered}`;

  return (
    <div>
      <SimulationCanvas
        label="A metal rod sliding along two rails in a magnetic field"
        height={{ wide: 380, narrow: 320 }}
        onDraw={draw}
        onAdvance={(dt) => {
          seconds.current += dt;
          position.current = advanceRod(position.current, isPushedRight, speed, dt);
        }}
        onReadout={() => setTick((tick) => tick + 1)}
      />
      <ControlBar>
        <SelectControl label="Field direction" value={isFieldIntoPage ? 'in' : 'out'} options={FIELD_DIRECTION_OPTIONS} onChange={(next) => setIsFieldIntoPage(next === 'in')} />
        <SelectControl label="Direction of motion" value={isPushedRight ? 'right' : 'left'} options={PUSH_DIRECTION_OPTIONS} onChange={(next) => setIsPushedRight(next === 'right')} />
        <SliderControl label="Field strength, B" value={fieldT} text={`${fieldT.toFixed(2)} T`} min={MIN_FIELD_T} max={MAX_FIELD_T} step={0.05} onChange={setFieldT} />
        <SliderControl label="Speed, v" value={speed} text={`${speed.toFixed(1)} m s⁻¹`} min={MIN_SPEED} max={MAX_SPEED} step={0.1} onChange={setSpeed} />
        <SliderControl label="Rod length, L" value={lengthM} text={`${lengthM.toFixed(2)} m`} min={MIN_LENGTH_M} max={MAX_LENGTH_M} step={0.01} onChange={setLengthM} />
        <SliderControl label="Resistance, R" value={ohms} text={`${ohms.toFixed(1)} Ω`} min={MIN_OHMS} max={MAX_OHMS} step={0.5} onChange={setOhms} />
        <Readout>
          Induced voltage, BvL <strong>{fmt(volts)} V</strong> · Current, V/R <strong>{fmt(amps)} A</strong> · Opposing force, BIL <strong>{fmt(force)} N</strong> · Power, VI = Fv{' '}
          <strong>{fmt(power)} W</strong>
        </Readout>
      </ControlBar>
      <Typography component="div" sx={{ mt: 1, overflowX: 'auto' }}>
        <MathText>{`$${equation}$`}</MathText>
      </Typography>
      <Typography component="p" sx={{ mt: 1 }}>
        The magnetic force on the rod always points against the push. To keep the speed constant you must push with an equal force, and your work becomes the energy delivered to the resistor.
      </Typography>
    </div>
  );
};
