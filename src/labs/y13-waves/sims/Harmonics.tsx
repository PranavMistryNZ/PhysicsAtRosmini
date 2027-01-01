import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import { useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import Box from '@mui/material/Box';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { clear, line } from '../../../simulation/drawing';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { dot, bracket, clamp, polyline } from './canvasKit';
import { EXPLANATIONS, RESONATOR_LABEL, WAVE_SPEED, allowedHarmonics, envelopeAt, frequencyOf, fundamentalsOf, harmonicName, harmonicNumber, harmonicsWorking, positionsOf, travellingWaves, wavelengthOf, type Resonator } from './harmonicsMaths';

type Context = CanvasFrame['context'];

const NODE = '#b9c5dd';
const ANTINODE = '#f1ab73';
const LOOP_UP = '#f1ab73';
const LOOP_DOWN = '#87bbec';
const HALF_COLOR = '#5fd39a';
const QUARTER_COLOR = '#f2d16b';
const MIN_LENGTH = 0.3;
const MAX_LENGTH = 2;
const AIR_COUNT = 46;
const WAVE_RATE = 3;

type View = 'standing' | 'travelling';

const INCIDENT_COLOR = '#ffb27a';
const REFLECTED_COLOR = '#8dc9fa';

const KIND_OPTIONS: readonly (readonly [Resonator, string])[] = [
  ['string', 'String'],
  ['open', 'Open pipe'],
  ['closed', 'Closed pipe'],
];

const VIEW_OPTIONS: readonly (readonly [View, string])[] = [
  ['standing', 'Standing wave'],
  ['travelling', 'Incident + reflected'],
];

const harmonicTerm = (n: number) => (n === 1 ? 'f₁' : `${n}f₁`);

const drawPipe = (context: Context, x0: number, x1: number, top: number, bottom: number, isClosed: boolean) => {
  context.fillStyle = 'rgba(124,153,191,.075)';
  context.fillRect(x0, top, x1 - x0, bottom - top);
  context.strokeStyle = '#a5b6d0';
  context.lineWidth = 6;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(x0, top);
  context.lineTo(x1, top);
  context.moveTo(x0, bottom);
  context.lineTo(x1, bottom);
  if (isClosed) {
    context.moveTo(x0, top);
    context.lineTo(x0, bottom);
  }
  context.stroke();
  context.lineCap = 'butt';

  if (!isClosed) return;
  for (let y = top + 7; y < bottom; y += 12) line(context, x0 - 7, y + 4, x0, y - 3, '#d99ac6', 1.3);
};

const drawAir = (context: Context, kind: Resonator, harmonic: number, x0: number, x1: number, mid: number, amplitude: number, seconds: number) => {
  const rows = [mid - amplitude * 0.55, mid - amplitude * 0.18, mid + amplitude * 0.18, mid + amplitude * 0.55];
  const span = x1 - x0;
  const spacing = span / (AIR_COUNT - 1);
  const waveNumber = kind === 'closed' ? (harmonic * Math.PI) / (2 * span) : (harmonic * Math.PI) / span;
  // Limits the displacement gradient so neighbouring particles keep their order.
  const travel = Math.min(14, spacing * 1.7, 0.55 / waveNumber);

  for (let j = 0; j < AIR_COUNT; j++) {
    const u = j / (AIR_COUNT - 1);
    const displacement = travel * envelopeAt(kind, harmonic, u) * Math.cos(seconds * WAVE_RATE);

    rows.forEach((rowY, r) => {
      const jitterX = 0.16 * Math.sin(seconds * 0.9 + j * 1.37 + r * 0.92);
      const jitterY = 0.22 * Math.cos(seconds * 0.8 + j * 0.71 + r * 1.41);
      const x = x0 + u * span + displacement + jitterX;
      dot(context, kind === 'closed' ? Math.max(x0 + 2, x) : x, rowY + jitterY, 1.25 + ((j + r) % 3) * 0.19, (j + r) % 4 === 0 ? 'rgba(164,223,255,.88)' : 'rgba(196,239,255,.78)');
    });
  }
  drawRichText(context, 'AIR PARTICLES ↔', x0 + 5, mid - 6, '#b8ebff', 11, 'left');
};

const drawDimension = (context: Context, xa: number, xb: number, y: number, label: string, color: string) => {
  bracket(context, xa, xb, y, color, 1.6);
  drawRichText(context, label, (xa + xb) / 2, y - 6, color, 12, 'center');
};

const drawStanding = ({ context, width, height }: CanvasFrame, kind: Resonator, step: number, length: number, showsAir: boolean, view: View, seconds: number) => {
  clear(context, width, height);
  const x0 = 38;
  const x1 = width - 32;
  const mid = height / 2;
  const amplitude = Math.min(75, height * 0.27);
  const harmonic = harmonicNumber(kind, step);
  const xAt = (u: number) => x0 + u * (x1 - x0);

  if (kind !== 'string') drawPipe(context, x0, x1, mid - amplitude - 12, mid + amplitude + 12, kind === 'closed');
  line(context, x0, mid, x1, mid, '#536078', 1, [4, 5]);

  const samples = Array.from({ length: 301 }, (_, i) => i / 300);
  const shape = samples.map((u) => amplitude * envelopeAt(kind, harmonic, u));
  polyline(context, samples.map((u, i) => [xAt(u), mid - (shape[i] ?? 0)]), '#5b6279', 1);
  polyline(context, samples.map((u, i) => [xAt(u), mid + (shape[i] ?? 0)]), '#5b6279', 1);

  // One colour per loop: the same colour is in phase, neighbours are in antiphase.
  let start = 0;
  for (let i = 1; i <= samples.length; i++) {
    const isUp = (index: number) => (shape[index] ?? 0) >= 0;
    if (i !== samples.length && isUp(i) === isUp(start)) continue;
    const points = samples.slice(start, Math.min(samples.length, i + 1)).map((u, k) => [xAt(u), mid - (shape[start + k] ?? 0) * Math.cos(seconds * WAVE_RATE)] as const);
    polyline(context, points, isUp(start) ? LOOP_UP : LOOP_DOWN, 3);
    start = i;
  }

  if (view === 'travelling') {
    const phase = seconds * WAVE_RATE;
    const waves = samples.map((u) => travellingWaves(kind, harmonic, u, phase));
    polyline(context, samples.map((u, i) => [xAt(u), mid - amplitude * (waves[i]?.incident ?? 0)]), INCIDENT_COLOR, 1.2);
    polyline(context, samples.map((u, i) => [xAt(u), mid - amplitude * (waves[i]?.reflected ?? 0)]), REFLECTED_COLOR, 1.2);
  }

  if (kind !== 'string' && showsAir) drawAir(context, kind, harmonic, x0, x1, mid, amplitude, seconds);

  const { nodes, antinodes } = positionsOf(kind, step);
  const labelY = mid + amplitude + 26;
  const mark = (u: number, label: string, color: string) => {
    dot(context, xAt(u), mid, 3.5, color);
    drawRichText(context, label, xAt(u) - 4, labelY, color, 12, 'left');
  };
  nodes.forEach((u) => mark(u, 'N', NODE));
  antinodes.forEach((u) => mark(u, 'A', ANTINODE));

  const wavelength = wavelengthOf(kind, length, harmonic);
  const nodeToNode = nodes.length >= 2 ? ([nodes[0], nodes[1]] as const) : antinodes.length >= 2 ? ([antinodes[0], antinodes[1]] as const) : undefined;
  if (nodeToNode) drawDimension(context, xAt(nodeToNode[0] ?? 0), xAt(nodeToNode[1] ?? 0), mid - amplitude - 38, `λ/2 = ${(wavelength / 2).toFixed(2)} m`, HALF_COLOR);

  // The last neighbouring node and antinode pair from the left.
  const all = [...nodes.map((u) => [u, 'N'] as const), ...antinodes.map((u) => [u, 'A'] as const)].sort((a, b) => a[0] - b[0]);
  for (let k = all.length - 1; k > 0; k--) {
    const upper = all[k];
    const lower = all[k - 1];
    if (!upper || !lower || upper[1] === lower[1]) continue;
    drawDimension(context, xAt(lower[0]), xAt(upper[0]), mid - amplitude - 18, `λ/4 = ${(wavelength / 4).toFixed(2)} m`, QUARTER_COLOR);
    break;
  }

  drawRichText(context, RESONATOR_LABEL[kind], x1, height - 18, '#bdcce1', 12, 'right');
  drawRichText(context, `L = ${length.toFixed(2)} m`, x0, height - 18, '#bdcce1', 12, 'left');
  drawRichText(context, `n = ${harmonic}`, Math.max(x0 + 100, (x0 + x1) / 2 - 18), height - 18, '#bdcce1', 12, 'left');
};

export const Harmonics = () => {
  const [kind, setKind] = useState<Resonator>('string');
  const [step, setStep] = useState(1);
  const [lengthText, setLengthText] = useState('1.00');
  const [showsAir, setShowsAir] = useState(false);
  const [view, setView] = useState<View>('standing');
  const seconds = useRef(0);
  const parsed = Number.parseFloat(lengthText);
  const length = Number.isFinite(parsed) ? clamp(parsed, MIN_LENGTH, MAX_LENGTH) : 1;
  const harmonic = harmonicNumber(kind, step);
  const wavelength = wavelengthOf(kind, length, harmonic);
  const { nodes, antinodes } = positionsOf(kind, step);
  const nodeWord = nodes.length === 1 ? 'node' : 'nodes';
  const antinodeWord = antinodes.length === 1 ? 'antinode' : 'antinodes';
  const denominator = kind === 'closed' ? 4 : 2;
  const allowed = allowedHarmonics(kind);
  const fundamentals = fundamentalsOf(length, WAVE_SPEED);

  return (
    <div>
      <p>
        <b>N</b> = <strong>Node</strong> (no displacement) · <b>A</b> = <strong>Antinode</strong> (maximum displacement)
      </p>
      <SimulationCanvas
        label="Animated displacement standing wave displaying nodes and antinodes"
        height={{ wide: 300, narrow: 280 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawStanding(frame, kind, step, length, showsAir, view, seconds.current)}
      />
      <ControlBar>
        <Box sx={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
          <SegmentedControl
            label="Resonator type"
            value={kind}
            options={KIND_OPTIONS}
            onChange={(next) => {
              setKind(next);
              setStep(1);
            }}
          />
          <SegmentedControl label="Show" value={view} options={VIEW_OPTIONS} onChange={setView} />
        </Box>
        <SliderControl label="Harmonic number" value={step} text={`n = ${harmonic}`} min={1} max={allowed.length} step={1} onChange={setStep} />
        <TextField
          size="small"
          type="number"
          label="Length (m)"
          value={lengthText}
          slotProps={{ htmlInput: { min: MIN_LENGTH, max: MAX_LENGTH, step: 0.05, inputMode: 'decimal' } }}
          onChange={(event) => setLengthText(event.target.value)}
        />
        <FormControlLabel control={<Checkbox checked={showsAir} onChange={(_, checked) => setShowsAir(checked)} />} label="Show air particle movement (pipes)" />
        <small>Select an open or closed pipe to view air particles oscillating along the tube.</small>
        <Readout>
          <strong>
            <MathText>{`$n = ${harmonic}$`}</MathText>
          </strong>{' '}
          ·{harmonicName(kind, harmonic)}
          <br />
          <MathText>{`$f_n = \\frac{nv}{${denominator}L} = ${frequencyOf(kind, length, WAVE_SPEED, harmonic).toFixed(1)}\\,\\mathrm{Hz}$`}</MathText>
          <br />
          <MathText>{`$n\\lambda = ${denominator}L \\quad \\Rightarrow \\; \\lambda = \\frac{${denominator}L}{n} = ${wavelength.toFixed(2)}\\,\\mathrm{m}$`}</MathText>
          <br />
          Allowed: {allowed.map((n, i) => (
            <span key={n}>
              {i > 0 && ', '}
              {n === harmonic ? <strong>{harmonicTerm(n)}</strong> : harmonicTerm(n)}
            </span>
          ))}
          {kind === 'closed' && <small> (no even harmonics: a closed end must be a node and an open end an antinode, so L must be an odd number of quarter wavelengths)</small>}
          <br />
          Same L and v: closed pipe f₁ = v/4L = {fundamentals.closed.toFixed(1)} Hz, open pipe f₁ = v/2L = {fundamentals.open.toFixed(1)} Hz (closed is half of open)
          <br />
          {nodes.length} {nodeWord} · {antinodes.length} {antinodeWord}
          <br />
          <MathText>{`Node to node: $\\lambda/2 = ${(wavelength / 2).toFixed(3)}\\,\\mathrm{m}$`}</MathText>
          <br />
          <MathText>{`Node to antinode: $\\lambda/4 = ${(wavelength / 4).toFixed(3)}\\,\\mathrm{m}$`}</MathText>
        </Readout>
        <WorkingSteps steps={harmonicsWorking(kind, length, WAVE_SPEED, harmonic)} />
      </ControlBar>
      <p>
        <small>
          Coloured curve: instantaneous displacement. Dashed: maximum displacement envelope. The N and A markers on the diagram identify displacement nodes and antinodes. Air particles, when shown, move horizontally, not along the coloured curve. At an open mouth they can extend a little beyond the pipe; at a closed wall they cannot. Loops alternate orange and blue: the same colour means in phase, and neighbouring loops are in antiphase. Green bracket = λ/2, yellow bracket = λ/4.
        </small>
      </p>
      <h3>What should you notice?</h3>
      <p>{EXPLANATIONS[kind]}</p>
    </div>
  );
};
