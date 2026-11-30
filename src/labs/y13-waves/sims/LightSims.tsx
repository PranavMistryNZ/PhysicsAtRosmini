import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line, wavelengthColor } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { polyline } from './canvasKit';
import { colourName, frequencyTHz, phaseSummary, resultantAmplitude } from './lightMaths';

const EDGE = 12;
const REFERENCE_NM = 550;
const REFERENCE_PERIOD_PX = 105;
const FIELD_SPEED = 2.3;

const drawLight = ({ context, width, height }: CanvasFrame, nm: number, intensity: number, seconds: number) => {
  clear(context, width, height);
  const mid = height * 0.53;
  const amplitude = height * 0.31 * Math.sqrt(intensity);
  const period = REFERENCE_PERIOD_PX * (nm / REFERENCE_NM);
  const points: [number, number][] = [];
  line(context, EDGE, mid, width - EDGE, mid, palette.axis, 1, [4, 5]);
  for (let x = EDGE; x < width - EDGE; x += 2) points.push([x, mid - amplitude * Math.sin((2 * Math.PI * (x - EDGE)) / period - seconds * FIELD_SPEED)]);
  polyline(context, points, wavelengthColor(nm), 3);
  drawRichText(context, 'Electric-field amplitude (schematic)', EDGE, 20, palette.ink, 12);
  drawRichText(context, 'position →', Math.max(EDGE, width - 85), height - 12, palette.ink, 12);
};

export const LightProperties = () => {
  const [nm, setNm] = useState(REFERENCE_NM);
  const [percent, setPercent] = useState(70);
  const seconds = useRef(0);

  return (
    <div>
      <SimulationCanvas
        label="Animated electric-field wave with adjustable wavelength and intensity"
        height={{ wide: 190, narrow: 170 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawLight(frame, nm, percent / 100, seconds.current)}
      />
      <ControlBar>
        <SliderControl label="Wavelength" value={nm} text={`${nm} nm`} min={380} max={750} step={5} onChange={setNm} />
        <SliderControl label="Relative intensity" value={percent} text={`${percent}%`} min={10} max={100} step={5} onChange={setPercent} />
        <Readout>
          Approximate colour: <strong style={{ color: wavelengthColor(nm) }}>{colourName(nm)}</strong> · Frequency: <strong>{frequencyTHz(nm).toFixed(0)} THz</strong> · Relative intensity: <strong>{percent}%</strong>
        </Readout>
      </ControlBar>
    </div>
  );
};

const WAVE_CYCLES = 2;
const PHASE_SPEED = 1000 / 450;

const drawPhase = ({ context, width, height }: CanvasFrame, degrees: number, seconds: number) => {
  clear(context, width, height);
  const left = 18;
  const span = width - 36;
  const rows = [height * 0.23, height * 0.5, height * 0.78];
  const amplitude = Math.min(28, height * 0.1);
  const phi = (degrees * Math.PI) / 180;
  const waves: [number, number][][] = [[], [], []];

  rows.forEach((y) => line(context, left, y, left + span, y, palette.axis, 1, [4, 5]));
  ['Wave 1', 'Wave 2', 'Resultant'].forEach((name, row) => drawRichText(context, name, left, (rows[row] ?? 0) - 14, palette.ink, 12));
  for (let i = 0; i <= 420; i++) {
    const u = i / 420;
    const angle = 2 * Math.PI * WAVE_CYCLES * u - seconds * PHASE_SPEED;
    const first = Math.sin(angle);
    const second = Math.sin(angle - phi);
    [first, second, first + second].forEach((value, row) => waves[row]?.push([left + u * span, (rows[row] ?? 0) - amplitude * value]));
  }

  polyline(context, waves[0] ?? [], palette.orange, 2.8);
  polyline(context, waves[1] ?? [], palette.violet, 2.8);
  polyline(context, waves[2] ?? [], '#ffffff', 3.1);

  const crest = left + span * ((0.125 + seconds * PHASE_SPEED / (4 * Math.PI)) % 0.5);
  const shifted = crest + (degrees / 360) * (span / 2);
  [crest, shifted].forEach((x) => line(context, x, (rows[0] ?? 0) - amplitude - 10, x, (rows[1] ?? 0) + amplitude + 10, 'rgba(255,255,255,.25)', 1, [3, 4]));
  drawRichText(context, 'phase shift', Math.min(left + span - 70, (crest + shifted) / 2 - 24), (rows[1] ?? 0) - amplitude - 18, palette.ink, 11);
  drawRichText(context, 'position →', Math.max(left, left + span - 62), height - 10, palette.ink, 11);
};

export const PhaseSuperposition = () => {
  const [degrees, setDegrees] = useState(0);
  const seconds = useRef(0);
  const amplitude = resultantAmplitude(degrees);
  const { title, text } = phaseSummary(degrees);

  return (
    <div>
      <SimulationCanvas
        label="Animated superposition of two waves with adjustable relative phase"
        height={{ wide: 230, narrow: 220 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawPhase(frame, degrees, seconds.current)}
      />
      <ControlBar>
        <SliderControl label="Relative phase difference, φ" value={degrees} text={`${degrees}°`} min={0} max={360} step={5} onChange={setDegrees} />
        <Readout>
          {title}
          <br />
          Resultant amplitude: <strong>{amplitude.toFixed(2)} A</strong> (maximum 2 A)
          <br />
          {text}
        </Readout>
      </ControlBar>
    </div>
  );
};
