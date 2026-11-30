import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { isForceShown, PLANK_LENGTH, supportForces, torqueNote } from './torqueMaths';

const GRID_STEP = 32;
const SIDE_MARGIN = 70;
const PLANK_THICKNESS = 14;
const TIP_ANGLE = 0.09;

export const TorqueLab = () => {
  const [plankMass, setPlankMass] = useState(20);
  const [supportB, setSupportB] = useState(4);
  const [cargoMass, setCargoMass] = useState(60);
  const [cargoAt, setCargoAt] = useState(1);
  const supports = supportForces(plankMass, supportB, cargoMass, cargoAt);
  const { tips, plankWeight, cargoWeight, forceA, forceB } = supports;

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    for (let x = 0; x < width; x += GRID_STEP) line(context, x, 0, x, height, palette.grid, 1);
    for (let y = 0; y < height; y += GRID_STEP) line(context, 0, y, width, y, palette.grid, 1);
    const scale = (width - 2 * SIDE_MARGIN) / PLANK_LENGTH;
    const plankY = height * 0.5;
    const toX = (metres: number) => SIDE_MARGIN + metres * scale;
    const arrowScale = (height * 0.3) / (160 * 9.8);
    const arrowLength = (force: number) => Math.max(14, force * arrowScale);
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
    arrow(context, centre.x, centre.y, centre.x, centre.y + arrowLength(plankWeight), palette.pink, 3, 10);
    drawRichText(context, `${fmt(plankWeight)} N`, centre.x + 8, centre.y + arrowLength(plankWeight) - 2, palette.pink, 11);
    if (cargoMass > 0) {
      const load = rotate(toX(cargoAt), plankY - half - cargoHeight / 2);
      const tail = arrowLength(cargoWeight) + cargoHeight / 2 + PLANK_THICKNESS;
      arrow(context, load.x, load.y, load.x, load.y + tail, palette.pink, 3, 10);
      drawRichText(context, `${fmt(cargoWeight)} N`, load.x + 8, load.y + tail, palette.pink, 11);
    }
    if (tips) drawRichText(context, 'A lifts off', toX(0), plankY - 40, palette.red, 13, 'center');
    else {
      for (const [metres, force] of [[0, forceA], [supportB, forceB]] as const) {
        if (!isForceShown(force)) continue;
        const x = toX(metres) - 22;
        arrow(context, x, plankY + half + 28, x, plankY + half + 28 - arrowLength(force) - 30, palette.blue, 3, 10);
        drawRichText(context, `${fmt(force)} N`, x - 6, plankY - arrowLength(force) + 4, palette.blue, 12, 'right');
      }
    }
    drawRichText(context, tips ? 'WARNING · TIPPING ABOUT B' : 'EQUILIBRIUM · Σ FORCE = 0 · Σ TORQUE = 0', 12, 20, tips ? palette.red : palette.muted, 10);
  };

  return (
    <div>
      <SimulationCanvas label="A plank on two supports with a load, showing support forces" height={{ wide: 360, narrow: 300 }} onDraw={draw} />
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
