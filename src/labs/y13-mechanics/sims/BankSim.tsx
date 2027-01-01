import { useState } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { arrow, clear } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText, drawRichTextOnBackdrop, plain as plainText } from '../../../simulation/richText';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { bankForces, bankWorking, CAR_MASS, designSpeed, FRICTION_THRESHOLD, MAX_SPEED, radiansOf, type BankParams } from './bank';
import { ActionButton, ButtonRow, MechReadout, ToggleBox } from './MechControls';
import { G0, isNarrow, panel, plain } from './mechCommon';

const DEFAULTS: BankParams = { degrees: 20, v: 18, r: 90 };
const NET_COLOUR = '#8fd694';
const NET_WIDTH = 4.5;
const NET_HEAD = 13;
const NET_OUTLINE = 5;
/** Half the car's drawn width plus a margin, in pixels. */
const CAR_CLEARANCE = 42;
/** Road depth below its centre on a narrow screen: below the low edge of the steepest bank. */
const NARROW_ROAD_DEPTH = 125;
const PANEL_GAP = 12;
const EXAM_LEGEND = [
  { color: palette.red, label: 'Weight' },
  { color: palette.cyan, label: 'Support force' },
  { color: NET_COLOUR, label: 'Net force (horizontal)' },
];
const FRICTION_LEGEND = [...EXAM_LEGEND, { color: palette.pink, label: 'Friction needed' }];

const readoutLines = (p: BankParams) => {
  const { centripetal, support, friction } = bankForces(p);
  const v0 = designSpeed(p.r, p.degrees);
  const needed = Math.abs(friction) < FRICTION_THRESHOLD ? '**No friction needed**: this is the design speed.' : `Friction needed: **${fixed(Math.abs(friction), 0)} N ${friction > 0 ? 'down' : 'up'} the slope** (μ ≥ ${fixed(Math.abs(friction) / support, 2)}).`;

  return [
    `Car mass 1000 kg. Needed centripetal force $mv^{2}/r$ = ${fixed(CAR_MASS * centripetal, 0)} N (horizontal, towards the centre).`,
    `Support force $N$ = ${fixed(support, 0)} N; weight = ${fixed(CAR_MASS * G0, 0)} N.`,
    needed,
    `Design speed for this bank: $v = \\sqrt{rg\\tan\\theta}$ = ${fixed(v0, 1)} m s⁻¹ (${fixed(v0 * 3.6, 0)} km h⁻¹).`,
  ];
};

const draw = ({ context, width, height }: CanvasFrame, p: BankParams) => {
  clear(context, width, height);
  const theta = radiansOf(p.degrees);
  const { centripetal, support, friction } = bankForces(p);
  const narrow = isNarrow(width);
  const lw = narrow ? width : width * 0.58;
  const base = narrow ? 230 : height * 0.62;
  const cx = lw * 0.55;
  const len = lw * 0.8;
  const dx = (Math.cos(theta) * len) / 2;
  const dy = (Math.sin(theta) * len) / 2;
  // On a narrow screen the vector diagram sits below the road, so the road stops above it.
  const roadBottom = narrow ? base + NARROW_ROAD_DEPTH : height;
  context.fillStyle = '#2a3348';
  context.beginPath();
  context.moveTo(cx - dx, base + dy);
  context.lineTo(cx + dx, base - dy);
  context.lineTo(cx + dx, roadBottom);
  context.lineTo(cx - dx, roadBottom);
  context.closePath();
  context.fill();
  context.strokeStyle = '#8a96b0';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(cx - dx, base + dy);
  context.lineTo(cx + dx, base - dy);
  context.stroke();
  plain(context, '← to the centre of the curve', 12, 20, palette.muted, 12);

  const ux = Math.cos(theta);
  const uy = -Math.sin(theta);
  const nx = -Math.sin(theta);
  const ny = -Math.cos(theta);
  const carX = cx + nx * 26;
  const carY = base + ny * 26;
  context.save();
  context.translate(carX, carY);
  context.rotate(-theta);
  context.fillStyle = '#3d6fb6';
  context.fillRect(-34, -22, 68, 40);
  context.fillStyle = '#9fc3ff';
  context.fillRect(-24, -18, 48, 14);
  context.fillStyle = '#111';
  context.fillRect(-36, 14, 16, 10);
  context.fillRect(20, 14, 16, 10);
  context.fillStyle = '#ff5c5c';
  context.fillRect(-32, 4, 8, 5);
  context.fillRect(24, 4, 8, 5);
  context.restore();

  const fs = (narrow ? 70 : Math.min(110, height * 0.26)) / (CAR_MASS * G0);
  const weight = CAR_MASS * G0;
  arrow(context, carX, carY, carX, carY + weight * fs, palette.red, 3);
  drawRichText(context, 'mg', carX + 6, carY + weight * fs, palette.red, 13);
  arrow(context, carX, carY, carX + nx * support * fs, carY + ny * support * fs, palette.cyan, 3);
  drawRichText(context, 'N', carX + nx * support * fs + 8, carY + ny * support * fs + 4, palette.cyan, 13);
  if (Math.abs(friction) > FRICTION_THRESHOLD) {
    const fdx = -ux * friction * fs;
    const fdy = -uy * friction * fs;
    arrow(context, carX, carY, carX + fdx, carY + fdy, palette.pink, 3);
    plain(context, 'friction', carX + fdx + (fdx < 0 ? -52 : 6), carY + fdy + 16, palette.pink, 12);
  }
  if (centripetal > 0.01) {
    const netTipX = carX - CAR_MASS * centripetal * fs;
    // Drawn over the car body, so a dark outline keeps it visible against the paint.
    arrow(context, carX, carY, netTipX, carY, palette.background, NET_WIDTH + NET_OUTLINE, NET_HEAD + NET_OUTLINE);
    arrow(context, carX, carY, netTipX, carY, NET_COLOUR, NET_WIDTH, NET_HEAD);
    // Beyond the tip and clear of the car body, so a short arrow does not put the label on the car.
    const labelX = Math.min(netTipX, carX - CAR_CLEARANCE) - 6;
    drawRichTextOnBackdrop(context, plainText('net force'), labelX, carY + 4, NET_COLOUR, 12, palette.background, 'right');
  }

  const panelLeft = narrow ? 10 : lw + 10;
  const panelTop = narrow ? roadBottom + PANEL_GAP : 20;
  const vx0 = narrow ? width / 2 + 40 : lw + (width - lw) * 0.62;
  const vy0 = panelTop + 50;
  const fs2 = narrow ? fs : Math.min(((height - 150) / weight) * 0.9, fs * 1.6);
  panel(context, panelLeft, panelTop, width - panelLeft - 10, height - panelTop - 10);
  plain(context, 'Vector sum (nose to tail)', panelLeft + 12, panelTop + 20, palette.ink, 12);
  let x = vx0;
  let y = vy0;
  arrow(context, x, y, x, y + weight * fs2, palette.red, 2.6);
  y += weight * fs2;
  arrow(context, x, y, x + nx * support * fs2, y + ny * support * fs2, palette.cyan, 2.6);
  x += nx * support * fs2;
  y += ny * support * fs2;
  if (Math.abs(friction) > FRICTION_THRESHOLD) {
    arrow(context, x, y, x - ux * friction * fs2, y - uy * friction * fs2, palette.pink, 2.6);
    x += -ux * friction * fs2;
    y += -uy * friction * fs2;
  }
  arrow(context, vx0, vy0, x, y, NET_COLOUR, 3.2);
  drawRichText(context, 'mg', vx0 + 6, vy0 + (weight * fs2) / 2, palette.red, 12);
  plain(context, 'resultant = net force', (vx0 + x) / 2, vy0 - 10, NET_COLOUR, 11, 'center');
};

export const BankSim = () => {
  const [p, setP] = useState(DEFAULTS);
  const [vStep, setVStep] = useState(1);
  // The exam only asks about the design speed, so other speeds and friction are an opt-in extension.
  const [isBeyondExam, setIsBeyondExam] = useState(false);
  const shown = isBeyondExam ? p : { ...p, v: designSpeed(p.r, p.degrees) };
  const goAtDesignSpeed = () => {
    setVStep(0.1);
    setP({ ...p, v: Math.min(MAX_SPEED, designSpeed(p.r, p.degrees)) });
  };

  return (
    <div>
      <SimulationCanvas
        label="Rear view of a car on a banked road with weight, support force and any friction needed, and a vector diagram showing the horizontal net force"
        height={{ wide: 360, narrow: 520 }}
        onDraw={(frame) => draw(frame, shown)}
      />
      <SimLegend items={isBeyondExam ? FRICTION_LEGEND : EXAM_LEGEND} />
      <ControlBar>
        <SliderControl label="Bank angle, θ" value={p.degrees} text={`${p.degrees}°`} min={0} max={45} step={1} onChange={(degrees) => setP({ ...p, degrees })} />
        <SliderControl label="Radius of the curve, r" value={p.r} text={`${p.r} m`} min={20} max={200} step={5} onChange={(r) => setP({ ...p, r })} />
        {isBeyondExam && <SliderControl label="Speed, v" value={p.v} text={`${p.v} m s⁻¹`} min={0} max={MAX_SPEED} step={vStep} onChange={(v) => setP({ ...p, v })} />}
        <ButtonRow>
          <ToggleBox
            label="Beyond the exam: other speeds, with friction"
            checked={isBeyondExam}
            onChange={(checked) => {
              setIsBeyondExam(checked);
              if (checked) goAtDesignSpeed();
            }}
          />
          {isBeyondExam && <ActionButton label="Go at the design speed" onClick={goAtDesignSpeed} />}
        </ButtonRow>
        <MechReadout lines={readoutLines(shown)} />
        <WorkingSteps steps={bankWorking(shown)} />
      </ControlBar>
    </div>
  );
};
