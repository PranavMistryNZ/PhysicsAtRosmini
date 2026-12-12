import Button from '@mui/material/Button';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { clear } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { clamp, dot, pointerOnCanvas } from './canvasKit';
import { TUBE_END_CORRECTION, TUBE_MAX_RECORDS, TUBE_SOUND_SPEED, TUBE_SPEED_TOLERANCE, tubeLoudness, tubeSpeed, tubeWorking } from './resonanceMaths';
import { WorkingSteps } from '../../../simulation/WorkingSteps';

const FORKS = [256, 384, 512];
const TUBE_WIDTH = 46;
const TUBE_TOP = 78;
const MIN_LENGTH = 3;
const MAX_LENGTH = 100;
const METAL = '#b9c4d8';
const GLASS = '#a9b6d0';

const lengthFromY = (y: number, height: number) => ((y - TUBE_TOP) / ((height - 14 - TUBE_TOP) / 1.05)) * 100;

const drawTube = ({ context, width, height }: CanvasFrame, fork: number, lengthCm: number, seconds: number) => {
  clear(context, width, height);
  const { loudness, wavelength } = tubeLoudness(fork, lengthCm);
  const length = lengthCm / 100;
  const left = width * 0.32;
  const bottom = height - 14;
  const scale = (bottom - TUBE_TOP) / 1.05;
  const waterY = TUBE_TOP + length * scale;
  const centre = left + TUBE_WIDTH / 2;

  context.fillStyle = 'rgba(80,150,230,.5)';
  context.fillRect(left, waterY, TUBE_WIDTH, bottom - waterY);
  context.strokeStyle = GLASS;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(left, TUBE_TOP);
  context.lineTo(left, bottom);
  context.lineTo(left + TUBE_WIDTH, bottom);
  context.lineTo(left + TUBE_WIDTH, TUBE_TOP);
  context.stroke();

  // Tuning fork above the tube: handle, U-shaped bend, two prongs pointing down.
  const gap = 9;
  const bendY = 24;
  const tipY = TUBE_TOP - 12;
  const vibration = 2.2 * Math.sin(seconds * 60);
  const metal = context.createLinearGradient(centre - gap - 4, 0, centre + gap + 4, 0);
  metal.addColorStop(0, '#8e9ab3');
  metal.addColorStop(0.5, '#eef2f8');
  metal.addColorStop(1, '#8e9ab3');
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeStyle = metal;
  context.lineWidth = 6;
  context.beginPath();
  context.moveTo(centre, 2);
  context.lineTo(centre, bendY - gap);
  context.stroke();
  context.fillStyle = METAL;
  context.beginPath();
  context.arc(centre, bendY - gap + 1, 4.5, 0, 7);
  context.fill();
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(centre - gap - vibration, tipY);
  context.lineTo(centre - gap, bendY);
  context.arc(centre, bendY, gap, Math.PI, 0, false);
  context.lineTo(centre + gap + vibration, tipY);
  context.stroke();
  context.lineCap = 'butt';
  context.lineJoin = 'miter';
  drawRichText(context, `${fork} Hz`, centre - gap - 10, bendY + 2, palette.yellow, 13, 'right');
  drawRichText(context, 'tuning fork', centre - gap - 10, bendY + 16, palette.muted, 11, 'right');

  context.strokeStyle = 'rgba(242,209,107,.75)';
  context.lineWidth = 1.3;
  for (const side of [-1, 1]) {
    const x = centre + side * (gap + 7);
    context.beginPath();
    context.moveTo(x, tipY - 14);
    context.lineTo(x + side * 4, tipY - 14);
    context.moveTo(x, tipY - 7);
    context.lineTo(x + side * 5, tipY - 7);
    context.stroke();
  }

  if (loudness > 0.15) {
    context.globalAlpha = loudness;
    const wavenumber = (2 * Math.PI) / wavelength;
    const displacementAt = (i: number) => {
      const y = TUBE_TOP + (i / 80) * (waterY - TUBE_TOP);

      return [y, 16 * loudness * Math.sin(wavenumber * (length - (y - TUBE_TOP) / scale))] as const;
    };
    const trace = (sign: number, swing: number, color: string, lineWidth: number, dash: number[]) => {
      context.beginPath();
      for (let i = 0; i <= 80; i++) {
        const [y, amplitude] = displacementAt(i);
        if (i) context.lineTo(centre + sign * amplitude * swing, y);
        else context.moveTo(centre + sign * amplitude * swing, y);
      }
      context.strokeStyle = color;
      context.setLineDash(dash);
      context.lineWidth = lineWidth;
      context.stroke();
      context.setLineDash([]);
    };

    for (const sign of [1, -1]) trace(sign, 1, 'rgba(243,164,108,.35)', 1.2, [3, 3]);
    trace(1, Math.cos(seconds * 4), palette.orange, 2.4, []);

    // The air column ends a little above the open top, so the antinode sits there.
    const antinodeY = TUBE_TOP - TUBE_END_CORRECTION * scale;
    dot(context, centre, antinodeY, 3.5, palette.orange);
    dot(context, centre, waterY, 3.5, palette.ink);
    drawRichText(context, 'A', left - 6, TUBE_TOP - 10, palette.orange, 12, 'right');
    drawRichText(context, 'N', left + TUBE_WIDTH + 10, waterY - 4, palette.ink, 12, 'left');
    context.globalAlpha = 1;
  }

  for (let ring = 0; ring < 3; ring++) {
    const age = (seconds * 0.9 + ring / 3) % 1;
    context.strokeStyle = `rgba(242,209,107,${(1 - age) * 0.7})`;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(centre, TUBE_TOP - 12, 4 + age * 26, 0.2 * Math.PI, 0.8 * Math.PI);
    context.stroke();
  }

  drawRichText(context, `L = ${lengthCm.toFixed(1)} cm`, left + TUBE_WIDTH + 10, (TUBE_TOP + waterY) / 2 - 8, palette.ink, 12, 'left');
  drawRichText(context, 'water', left + TUBE_WIDTH + 10, Math.min(bottom - 6, waterY + 16), palette.ink, 12, 'left');

  const meterX = width * 0.72;
  const meterHeight = height - 70;
  const meterTop = 40;
  const filled = meterHeight * loudness;
  context.strokeStyle = GLASS;
  context.lineWidth = 1;
  context.strokeRect(meterX, meterTop, 26, meterHeight);
  context.fillStyle = loudness > 0.9 ? palette.green : loudness > 0.4 ? palette.yellow : palette.blue;
  context.fillRect(meterX + 2, meterTop + meterHeight - filled, 22, filled);
  drawRichText(context, 'loudness', meterX + 13, meterTop - 8, palette.ink, 12, 'center');
  for (let cm = 0; cm <= 100; cm += 20) {
    const y = TUBE_TOP + (cm / 100) * scale;
    drawRichText(context, String(cm), left - 6, y + 4, palette.muted, 11, 'right');
    context.fillStyle = palette.muted;
    context.fillRect(left - 4, y, 4, 1);
  }
};

const loudnessNote = (loudness: number) => (loudness > 0.9 ? '· RESONANCE!' : loudness > 0.4 ? '· getting close…' : '');

export const ResonanceTube = () => {
  const [fork, setFork] = useState(512);
  const [lengthCm, setLengthCm] = useState(10);
  const [records, setRecords] = useState<readonly number[]>([]);
  const seconds = useRef(0);
  const isDragging = useRef(false);
  const { loudness } = tubeLoudness(fork, lengthCm);
  const sorted = [...records].sort((a, b) => a - b);
  const result = tubeSpeed(fork, records);

  const chooseLength = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerOnCanvas(event);
    const box = event.currentTarget.getBoundingClientRect();
    const left = box.width * 0.32;
    if (x < left - 40 || x > left + 86 || y < 70 || y > box.height - 8) return false;

    setLengthCm(clamp(lengthFromY(y, box.height), MIN_LENGTH, MAX_LENGTH));

    return true;
  };

  return (
    <div>
      <SimulationCanvas
        label="Resonance tube with adjustable air column and a loudness meter"
        height={{ wide: 300, narrow: 300 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawTube(frame, fork, lengthCm, seconds.current)}
        onPointerDown={(event) => {
          isDragging.current = chooseLength(event);
          if (isDragging.current) event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => isDragging.current && chooseLength(event)}
        onPointerUp={() => (isDragging.current = false)}
        onPointerCancel={() => (isDragging.current = false)}
      />
      <ControlBar>
        <SegmentedControl
          label="Tuning fork"
          value={String(fork)}
          options={FORKS.map((hertz) => [String(hertz), `${hertz} Hz`] as const)}
          onChange={(value) => {
            setFork(Number(value));
            setRecords([]);
          }}
        />
        <SliderControl label="Air column length" value={lengthCm} text={`${lengthCm.toFixed(1)} cm`} min={MIN_LENGTH} max={MAX_LENGTH} step={0.1} onChange={setLengthCm} />
        <div>
          <Button variant="contained" onClick={() => setRecords((old) => [...old, lengthCm].slice(-TUBE_MAX_RECORDS))}>
            Record this length
          </Button>{' '}
          <Button variant="outlined" onClick={() => setRecords([])}>
            Clear
          </Button>
        </div>
        <Readout aria-live="polite">
          Loudness: <strong>{Math.round(loudness * 100)}%</strong> {loudnessNote(loudness)}
          {sorted.length > 0 && (
            <>
              <br />
              Recorded: {sorted.map((cm) => `${cm.toFixed(1)} cm`).join(', ')}
            </>
          )}
          {result ? (
            <>
              <br />
              λ = 2(L₂ − L₁) = {result.wavelength.toFixed(3)} m
              <br />v = fλ = <strong>{result.speed.toFixed(0)} m/s</strong>
              <br />
              <small>
                {Math.abs(result.speed - TUBE_SOUND_SPEED) > TUBE_SPEED_TOLERANCE
                  ? "That's far from 343 m/s. Are both readings at true peaks, and are they the first two?"
                  : 'Great. That matches 343 m/s (air at about 20 °C).'}
              </small>
            </>
          ) : (
            <>
              <br />
              <small>Find and record the first two loud positions.</small>
            </>
          )}
        </Readout>
        <WorkingSteps steps={tubeWorking(fork)} />
      </ControlBar>
      <p>
        <small>
          <b>Drag the water</b> up or down, or click at a height in the tube, to change the length of the air column. The loudness meter peaks at resonance.
        </small>
      </p>
    </div>
  );
};
