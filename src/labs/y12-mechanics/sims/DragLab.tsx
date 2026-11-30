import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { bestAngle, runDrag, type DragFlight } from './dragMaths';

const WORKED = { kOverMass: 0.02, speed: 20, angle: 30 } as const;
const PAD = 36;
const one = (value: number) => value.toFixed(1);
const two = (value: number) => value.toFixed(2);

const drawPath = (context: CanvasRenderingContext2D, flight: DragFlight, toX: (x: number) => number, toY: (y: number) => number, color: string, dash: number[]) => {
  context.strokeStyle = color;
  context.lineWidth = 3;
  context.setLineDash(dash);
  context.beginPath();
  flight.points.forEach(([x, y], index) => (index ? context.lineTo(toX(x), toY(y)) : context.moveTo(toX(x), toY(y))));
  context.stroke();
  context.setLineDash([]);
};

export const DragLab = () => {
  const [kOverMass, setKOverMass] = useState<number>(WORKED.kOverMass);
  const [speed, setSpeed] = useState<number>(WORKED.speed);
  const [angle, setAngle] = useState<number>(WORKED.angle);
  const ideal = runDrag(speed, angle, 0);
  const real = runDrag(speed, angle, kOverMass);
  const best = bestAngle(speed, kOverMass);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const scale = Math.min((width - 2 * PAD) / Math.max(ideal.range, 1), (height - 2 * PAD) / Math.max(ideal.maxHeight, 1));
    const toX = (x: number) => PAD + x * scale;
    const toY = (y: number) => height - PAD - y * scale;
    line(context, 10, toY(0), width - 10, toY(0), palette.axis, 2);
    drawPath(context, ideal, toX, toY, palette.muted, [7, 6]);
    drawPath(context, real, toX, toY, palette.blue, []);
    drawRichText(context, `​no friction ${one(ideal.range)} m`, toX(ideal.range), toY(0) + 16, palette.muted, 11, 'center');
    drawRichText(context, `​with friction ${one(real.range)} m`, toX(real.range), toY(0) + 30, palette.blue, 11, 'center');
  };

  const note =
    kOverMass === 0
      ? 'No air resistance: the path is a symmetrical parabola, the time up equals the time down, and the ball lands at its launch speed.'
      : `With friction the range drops by ${(100 * (1 - real.range / ideal.range)).toFixed(0)}% and the peak is lower. The descent takes longer than the ascent, the path comes down more steeply than it went up, and the ball lands slower than it was launched. Compare these with the explain answers above.`;

  return (
    <div>
      <SimulationCanvas label="Two projectile paths: without air resistance (dashed) and with air resistance (solid)" height={{ wide: 320, narrow: 240 }} onDraw={draw} />
      <ControlBar>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>FRICTION MODEL</Typography>
        <SliderControl label="Air resistance, k/m" value={kOverMass} text={kOverMass === 0 ? '0 (none)' : `${kOverMass.toFixed(3)} m⁻¹`} min={0} max={0.1} step={0.002} onChange={setKOverMass} />
        <SliderControl label="Launch speed" value={speed} text={`${speed} m s⁻¹`} min={5} max={40} step={1} onChange={setSpeed} />
        <SliderControl label="Launch angle" value={angle} text={`${angle}°`} min={5} max={85} step={1} onChange={setAngle} />
        <Button
          variant="outlined"
          onClick={() => {
            setKOverMass(WORKED.kOverMass);
            setSpeed(WORKED.speed);
            setAngle(WORKED.angle);
          }}
        >
          Back to the worked example
        </Button>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 13, color: 'text.secondary' }}>
          k/m = 0 means no air resistance. A baseball is about 0.006 m⁻¹; a table-tennis ball about 0.15 m⁻¹. (What k means: see below.)
        </Typography>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>Readings · no friction → with friction</Typography>
        <Readout>
          Range <strong>{one(ideal.range)} → {one(real.range)} m</strong> · Max height <strong>{two(ideal.maxHeight)} → {two(real.maxHeight)} m</strong> · Time up / time down{' '}
          <strong>{two(real.timeUp)} s / {two(real.timeDown)} s</strong> · Landing speed <strong>{one(speed)} → {one(real.landingSpeed)} m s⁻¹</strong> · Best angle for range{' '}
          <strong>{best}°{kOverMass === 0 ? ' (no friction)' : ''}</strong>
        </Readout>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 13 }}>{note}</Typography>
      </ControlBar>
    </div>
  );
};
