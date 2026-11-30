import { useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { polyline } from './canvasKit';
import { BEAT_PHASE_RATE, DISPLAY_WINDOW, beatFrequency, displayFrequencies, noteFrequency } from './beatsMaths';

const SAMPLES = 650;
const AMPLITUDE = 22;
const SIDE = 18;
const GUIDE = '#44506a';
const ENVELOPE = '#7cffb2';

const drawBeats = ({ context, width, height }: CanvasFrame, f1: number, f2: number, seconds: number) => {
  clear(context, width, height);
  const right = width - SIDE;
  const span = right - SIDE;
  const rows = { first: height * 0.19, second: height * 0.4, result: height * 0.75 };
  const { beat, first, second } = displayFrequencies(f1, f2);
  const phase = seconds * BEAT_PHASE_RATE;

  for (const y of Object.values(rows)) line(context, SIDE, y, right, y, GUIDE, 1, [4, 4]);
  drawRichText(context, 'wave 1', SIDE, rows.first - 27, palette.orange, 11, 'left');
  drawRichText(context, 'wave 2', SIDE, rows.second - 27, palette.blue, 11, 'left');
  drawRichText(context, 'resultant + envelope', SIDE, rows.result - 48, palette.ink, 11, 'left');

  const samples = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const u = i / SAMPLES;
    const t = u * DISPLAY_WINDOW;
    const x = SIDE + u * span;
    const a1 = Math.sin(2 * Math.PI * first * t + phase);
    const a2 = Math.sin(2 * Math.PI * second * t + phase);
    const envelope = Math.abs(2 * Math.cos(Math.PI * beat * t));

    return { x, a1, a2, envelope };
  });
  const trace = (pick: (sample: (typeof samples)[number]) => number) => samples.map((sample) => [sample.x, pick(sample)] as const);

  polyline(context, trace((s) => rows.first - AMPLITUDE * s.a1), palette.orange, 2);
  polyline(context, trace((s) => rows.second - AMPLITUDE * s.a2), palette.blue, 2);
  polyline(context, trace((s) => rows.result - AMPLITUDE * 0.9 * (s.a1 + s.a2)), palette.ink, 2.2);
  context.setLineDash([5, 4]);
  for (const sign of [1, -1]) polyline(context, trace((s) => rows.result - sign * AMPLITUDE * 0.9 * s.envelope), ENVELOPE, 1.4);
  context.setLineDash([]);
  drawRichText(context, 'envelope', right - 62, rows.result - AMPLITUDE * 1.15, ENVELOPE, 11, 'left');
  drawRichText(context, 'loud', right - 38, rows.result - AMPLITUDE * 1.75, palette.green, 10, 'left');
  drawRichText(context, 'quiet', right - 40, rows.result - 2, palette.green, 10, 'left');
  drawRichText(context, 'time →', right - 42, height - 10, palette.muted, 11, 'left');
};

export const BeatsLab = () => {
  const [f1, setF1] = useState(440);
  const [f2, setF2] = useState(444);
  const seconds = useRef(0);

  return (
    <div>
      <SimulationCanvas
        label="Animated beats graph showing two component waves, the resultant wave, and the envelope"
        height={{ wide: 260, narrow: 260 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawBeats(frame, f1, f2, seconds.current)}
      />
      <ControlBar>
        <SliderControl label="f₁" value={f1} text={`${f1.toFixed(1)} Hz`} min={430} max={450} step={0.5} onChange={setF1} />
        <SliderControl label="f₂" value={f2} text={`${f2.toFixed(1)} Hz`} min={430} max={450} step={0.5} onChange={setF2} />
        <Readout aria-live="polite">
          <MathText>{'$f_{\\text{beat}} =$'}</MathText> <strong>{beatFrequency(f1, f2).toFixed(1)} Hz</strong>
          <br />
          <MathText>{'$f_{\\text{note}} =$'}</MathText> <strong>{noteFrequency(f1, f2).toFixed(1)} Hz</strong>
        </Readout>
      </ControlBar>
      <p>
        <small>
          Top two traces: component waves with frequencies <MathText>$f_1$</MathText> and <MathText>$f_2$</MathText>. Bottom trace: their sum. The dashed curves show the beat envelope. This visual uses slowed component waves so the beat pattern is easy to see.
        </small>
      </p>
    </div>
  );
};
