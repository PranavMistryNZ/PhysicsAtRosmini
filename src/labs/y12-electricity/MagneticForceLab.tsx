import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../simulation/controls';
import { arrow, clear, line, type Point } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { texNumber } from '../../simulation/texNumber';
import type { AlignQuestion } from './alignHand';
import { fieldSymbols } from './fieldSymbols';
import { HandAligner } from './HandAligner';
import { flowDots } from './flowDots';
import {
  CURRENT_DIRECTION_OPTIONS,
  FIELD_DIRECTION_OPTIONS,
  MAX_CHARGE_FIELD_MT,
  MAX_CURRENT_A,
  MAX_FIELD_T,
  MAX_LENGTH_M,
  MAX_SPEED_MEGA,
  MIN_CHARGE_FIELD_MT,
  MIN_CURRENT_A,
  MIN_FIELD_T,
  MIN_LENGTH_M,
  MIN_SPEED_MEGA,
  MODE_OPTIONS,
  PARTICLE_OPTIONS,
  chargeReadings,
  forcePointsUp,
  isCurrentDirection,
  isMode,
  isParticle,
  wireForce,
  type CurrentDirection,
  type Mode,
} from './magneticForce';
import type { Particle } from './plates';

const WIRE_DOT_SPEED = 22;
const WIRE_DOT_GAP_PX = 26;
const FIRE_SPEED_PX_PER_S = 170;
const FIELD_WIDTH_M = 0.3;
const MAX_FIRE_DISTANCE_PX = 6000;
const PATH_STEPS = 220;
const ELECTRON_TO_PROTON_MASS = 1836;

export const MagneticForceLab = () => {
  const [mode, setMode] = useState<Mode>('wire');
  const [isFieldIntoPage, setIsFieldIntoPage] = useState(true);
  const [direction, setDirection] = useState<CurrentDirection>('right');
  const [particle, setParticle] = useState<Particle>('electron');
  const [fieldT, setFieldT] = useState(0.4);
  const [amps, setAmps] = useState(3);
  const [lengthM, setLengthM] = useState(0.25);
  const [speedMega, setSpeedMega] = useState(2);
  const [chargeFieldMilliTesla, setChargeFieldMilliTesla] = useState(0.2);
  const [, setTick] = useState(0);
  const seconds = useRef(0);
  const fireSeconds = useRef(0);
  const isFired = useRef(false);

  // Any change to the set-up puts a fired charge back at the start.
  const change = <T,>(setter: (value: T) => void) => (value: T) => {
    isFired.current = false;
    setter(value);
  };

  const isUp = forcePointsUp(mode, isFieldIntoPage, direction, particle);
  const charge = chargeReadings(chargeFieldMilliTesla, speedMega, particle);
  const force = mode === 'wire' ? wireForce(fieldT, amps, lengthM) : charge.force;
  const fieldWords = isFieldIntoPage ? 'into the page' : 'out of the page';
  // The thumb follows the movement of positive charge, so it points against an electron's velocity.
  const positiveChargeMoves = particle === 'proton' ? 'right' : 'left';
  const handProblem: AlignQuestion = { field: isFieldIntoPage ? 'in' : 'out', current: mode === 'wire' ? direction : positiveChargeMoves };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const fieldLeft = mode === 'wire' ? width * 0.08 : width * 0.3;
    const fieldRight = width * 0.96;
    const fieldTop = 30;
    const fieldBottom = height - 14;
    const middleY = height / 2;
    context.fillStyle = palette.frameBorder;
    context.globalAlpha = 0.35;
    context.fillRect(fieldLeft, fieldTop, fieldRight - fieldLeft, fieldBottom - fieldTop);
    context.globalAlpha = 1;
    fieldSymbols(context, fieldLeft, fieldTop, fieldRight, fieldBottom, isFieldIntoPage, Math.max(34, width / 24));
    const shownField = mode === 'wire' ? `${fieldT.toFixed(2)} T ` : `${(charge.fieldT * 1000).toFixed(2)} mT `;
    drawRichText(context, `B = ${shownField}${isFieldIntoPage ? '⊗ into the page' : '⊙ out of the page'}`, fieldRight - 6, fieldBottom - 6, palette.ink, 12, 'right');

    if (mode === 'wire') {
      const half = (lengthM / 0.5) * (fieldRight - fieldLeft) * 0.45;
      const middleX = (fieldLeft + fieldRight) / 2;
      const isRight = direction === 'right';
      line(context, 0, middleY, width, middleY, palette.muted, 2, [4, 4]);
      line(context, middleX - half, middleY, middleX + half, middleY, palette.ink, 6);
      const ends: Point[] = isRight
        ? [
            [0, middleY],
            [width, middleY],
          ]
        : [
            [width, middleY],
            [0, middleY],
          ];
      flowDots(context, ends, seconds.current * WIRE_DOT_SPEED * amps, palette.cyan, WIRE_DOT_GAP_PX);
      drawRichText(context, `L = ${lengthM.toFixed(2)} m in the field`, middleX, middleY + (isUp ? 46 : -38), palette.muted, 11, 'center');
      const arrowStart = middleX + (isRight ? -half : half);
      arrow(context, arrowStart, middleY - 14, arrowStart + (isRight ? 60 : -60), middleY - 14, palette.cyan, 2.5, 8);
      drawRichText(context, `I = ${amps.toFixed(1)} A`, arrowStart, middleY + (isUp ? 26 : -24), palette.cyan, 12, isRight ? 'right' : 'left');
      const arrowLength = Math.min(height / 2 - 50, Math.max(30, 30 + force * 60));
      arrow(context, middleX, middleY, middleX, middleY + (isUp ? -arrowLength : arrowLength), palette.orange, 4, 12);
      drawRichText(context, `F = ${fmt(force)} N`, middleX + 10, middleY + (isUp ? -arrowLength + 8 : arrowLength - 4), palette.orange, 13);
      return;
    }

    // A charge enters from the left, curves in a half circle inside the field, and leaves.
    const pixelsPerMetre = (fieldRight - fieldLeft) / FIELD_WIDTH_M;
    const radiusPx = charge.radius * pixelsPerMetre;
    const startX = 10;
    const startY = middleY + (isUp ? 1 : -1) * Math.min(radiusPx, height / 2 - 40);
    const sideSign = isUp ? -1 : 1;
    const distanceTravelled = isFired.current ? fireSeconds.current * FIRE_SPEED_PX_PER_S : 0;
    const approachPx = fieldLeft - startX;
    const arcPx = Math.PI * radiusPx;
    const positionAfter = (distance: number): Point => {
      if (distance <= approachPx) return [startX + distance, startY];

      const intoField = distance - approachPx;
      if (intoField <= arcPx) {
        const angle = intoField / radiusPx;
        return [fieldLeft + radiusPx * Math.sin(angle), startY + sideSign * radiusPx * (1 - Math.cos(angle))];
      }

      return [fieldLeft - (intoField - arcPx), startY + sideSign * 2 * radiusPx];
    };
    const chargeColor = particle === 'electron' ? palette.cyan : palette.orange;
    context.strokeStyle = chargeColor;
    context.lineWidth = 2;
    context.beginPath();
    for (let step = 0; step <= PATH_STEPS; step++) {
      const [x, y] = positionAfter((distanceTravelled * step) / PATH_STEPS);
      if (step) context.lineTo(x, y);
      else context.moveTo(x, y);
    }
    context.stroke();

    const [x, y] = positionAfter(distanceTravelled);
    context.fillStyle = chargeColor;
    context.beginPath();
    context.arc(x, y, 9, 0, Math.PI * 2);
    context.fill();
    drawRichText(context, particle === 'electron' ? '−' : '+', x, y + 4, palette.background, 13, 'center');
    if (!isFired.current) {
      arrow(context, startX + 16, startY, startX + 70, startY, palette.muted, 2, 8);
      drawRichText(context, 'v', startX + 44, startY - 10, palette.muted, 12, 'center');
      drawRichText(context, 'press FIRE', startX, startY + 30, palette.muted, 11);
    }

    // The force points to the centre of the circle while the charge is on the half circle.
    const angle = (distanceTravelled - approachPx) / radiusPx;
    if (x >= fieldLeft && distanceTravelled > approachPx && angle <= Math.PI && x < width - 4 && y > 0 && y < height) {
      const centerY = startY + sideSign * radiusPx;
      const toCenter = Math.hypot(fieldLeft - x, centerY - y) || 1;
      arrow(context, x, y, x + ((fieldLeft - x) / toCenter) * 40, y + ((centerY - y) / toCenter) * 40, palette.green, 3, 9);
    }
    if (x > width + 20 || y < -20 || y > height + 20 || x < -20) isFired.current &&= distanceTravelled < MAX_FIRE_DISTANCE_PX;
    drawRichText(context, 'green arrow: magnetic force (towards the centre)', 8, height - 6, palette.muted, 10);
  };

  const wireEquation = `F = BIL = ${fieldT.toFixed(2)} \\times ${amps.toFixed(1)} \\times ${lengthM.toFixed(2)} = ${texNumber(force)}\\,\\mathrm{N}`;
  const chargeEquation = `F = Bqv = ${texNumber(charge.fieldT)} \\times 1.60 \\times 10^{-19} \\times ${texNumber(charge.speed)} = ${texNumber(force)}\\,\\mathrm{N}`;
  const upWord = isUp ? 'up' : 'down';
  const wireNote = `Slap rule: fingers ${fieldWords} (B), thumb along the movement of positive charge (conventional current I, to the ${direction}): your palm pushes ${upWord}.`;
  const chargeNote =
    (particle === 'electron'
      ? `Slap rule as if it were a positive charge: fingers ${fieldWords}, thumb along its movement (to the right), palm pushes ${isUp ? 'down' : 'up'}. The electron is negative, so the force is reversed: ${upWord}.`
      : `Slap rule: fingers ${fieldWords}, thumb along the movement of positive charge (the proton's velocity, to the right): palm pushes ${upWord}.`) +
    ` The force is always at 90° to the velocity, so the charge curves round at constant speed (path radius ${fmt(charge.radius)} m${particle === 'proton' ? `: a proton is ${ELECTRON_TO_PROTON_MASS} times heavier than an electron, so it hardly curves` : ''}).`;

  return (
    <div>
      <HandAligner problem={handProblem} />
      <SimulationCanvas
        label="A magnetic field region with a current-carrying wire or a moving charge"
        height={{ wide: 400, narrow: 340 }}
        onDraw={draw}
        onAdvance={(dt) => {
          seconds.current += dt;
          if (isFired.current) fireSeconds.current += dt;
        }}
        onReadout={() => setTick((tick) => tick + 1)}
      />
      <ControlBar>
        <SelectControl
          label="What moves"
          value={mode}
          options={MODE_OPTIONS}
          onChange={(next) => {
            if (isMode(next)) change(setMode)(next);
          }}
        />
        <SelectControl label="Field direction" value={isFieldIntoPage ? 'in' : 'out'} options={FIELD_DIRECTION_OPTIONS} onChange={(next) => change(setIsFieldIntoPage)(next === 'in')} />
        {mode === 'wire' ? (
          <>
            <SliderControl label="Field strength, B" value={fieldT} text={`${fieldT.toFixed(2)} T`} min={MIN_FIELD_T} max={MAX_FIELD_T} step={0.05} onChange={change(setFieldT)} />
            <SliderControl label="Current, I" value={amps} text={`${amps.toFixed(1)} A`} min={MIN_CURRENT_A} max={MAX_CURRENT_A} step={0.5} onChange={change(setAmps)} />
            <SliderControl label="Length in the field, L" value={lengthM} text={`${lengthM.toFixed(2)} m`} min={MIN_LENGTH_M} max={MAX_LENGTH_M} step={0.01} onChange={change(setLengthM)} />
            <SelectControl
              label="Current direction"
              value={direction}
              options={CURRENT_DIRECTION_OPTIONS}
              onChange={(next) => {
                if (isCurrentDirection(next)) setDirection(next);
              }}
            />
          </>
        ) : (
          <>
            <SelectControl
              label="Particle"
              value={particle}
              options={PARTICLE_OPTIONS}
              onChange={(next) => {
                if (isParticle(next)) change(setParticle)(next);
              }}
            />
            <SliderControl label="Speed, v" value={speedMega} text={`${speedMega.toFixed(1)} × 10⁶ m s⁻¹`} min={MIN_SPEED_MEGA} max={MAX_SPEED_MEGA} step={0.5} onChange={change(setSpeedMega)} />
            <SliderControl
              label="Field strength for the charge (mT)"
              value={chargeFieldMilliTesla}
              text={`${chargeFieldMilliTesla.toFixed(2)} mT`}
              min={MIN_CHARGE_FIELD_MT}
              max={MAX_CHARGE_FIELD_MT}
              step={0.05}
              onChange={change(setChargeFieldMilliTesla)}
            />
            <Button
              size="small"
              variant="contained"
              onClick={() => {
                isFired.current = true;
                fireSeconds.current = 0;
              }}
            >
              FIRE
            </Button>
          </>
        )}
        <Readout>
          Force <strong>{fmt(force)} N</strong> · Direction <strong>{isUp ? 'up the page ↑' : 'down the page ↓'}</strong>
        </Readout>
      </ControlBar>
      <Typography component="div" sx={{ mt: 1, overflowX: 'auto' }}>
        <MathText>{`$${mode === 'wire' ? wireEquation : chargeEquation}$`}</MathText>
      </Typography>
      <Typography component="p" sx={{ mt: 1 }}>
        {mode === 'wire' ? wireNote : chargeNote}
      </Typography>
    </div>
  );
};
