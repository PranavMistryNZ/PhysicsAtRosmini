import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimLegend } from '../../../simulation/SimLegend';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { bracket, polyline } from './canvasKit';
import { phaseCaption, sweepPhase, sweepSecondsAt } from './phaseSweepMaths';

const LEGEND = [
  { color: palette.cyan, label: 'Wave 1 (reference)' },
  { color: palette.orange, label: 'Wave 2 (shifted by φ)' },
];

const MARGIN = 24;

const drawPhase = ({ context, width, height }: CanvasFrame, phaseDeg: number) => {
  clear(context, width, height);
  const cycles = width < NARROW_WIDTH_PX ? 1.5 : 2.5;
  const wavelength = (width - 2 * MARGIN) / cycles;
  const mid = height * 0.58;
  const amplitude = height * 0.28;
  const shift = (phaseDeg / 360) * wavelength;
  const wavePoints = (offset: number) =>
    Array.from({ length: Math.round(width - 2 * MARGIN) + 1 }, (_, i): [number, number] => [MARGIN + i, mid - amplitude * Math.sin(((i - offset) / wavelength) * 2 * Math.PI)]);

  line(context, MARGIN, mid, width - MARGIN, mid, palette.axis, 1, [3, 4]);
  polyline(context, wavePoints(0), palette.cyan, 2.5);
  polyline(context, wavePoints(shift), palette.orange, 2.5);

  // Matching crests: the first crest of Wave 1 and the crest of Wave 2 that started there.
  const crest1 = MARGIN + wavelength / 4;
  const crest2 = crest1 + shift;
  const crestY = mid - amplitude;
  const bracketY = crestY - 14;
  line(context, crest1, bracketY, crest1, mid + amplitude, palette.cyan, 1, [4, 4]);
  line(context, crest2, bracketY, crest2, mid + amplitude, palette.orange, 1, [4, 4]);
  if (shift < 1) return;

  bracket(context, crest1, crest2, bracketY, palette.yellow);
  drawRichText(context, `Δx = ${fmt(phaseDeg / 360, 2)} λ`, (crest1 + crest2) / 2, bracketY - 8, palette.yellow, 12, 'center');
};

export const PhaseSweep = () => {
  const seconds = useRef(0);
  const phase = useRef(0);
  const [shownPhase, setShownPhase] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const caption = phaseCaption(shownPhase);

  const choosePhase = (phaseDeg: number) => {
    setIsPaused(true);
    seconds.current = sweepSecondsAt(phaseDeg);
    phase.current = phaseDeg;
    setShownPhase(phaseDeg);
  };

  return (
    <div>
      <SimulationCanvas
        label="Two waves with the same wavelength on one set of axes. Wave 2 slides along as the phase difference grows from 0 to 360 degrees, pausing at every quarter cycle, with a bracket showing the gap between matching crests."
        height={{ wide: 260, narrow: 240 }}
        isPaused={isPaused}
        onAdvance={(delta) => {
          seconds.current += delta;
          phase.current = sweepPhase(seconds.current);
        }}
        onReadout={() => setShownPhase(phase.current)}
        onDraw={(frame) => drawPhase(frame, phase.current)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl label="Phase difference, φ" value={Math.round(shownPhase)} text={`${Math.round(shownPhase)}°`} min={0} max={360} step={5} onChange={choosePhase} />
        <div>
          <Button variant="outlined" size="small" onClick={() => setIsPaused(!isPaused)}>
            {isPaused ? 'Play the sweep' : 'Pause'}
          </Button>
        </div>
        <Readout>
          Phase difference: <strong>{Math.round(shownPhase)}°</strong> = <strong>{fmt(shownPhase / 180, 2)}π rad</strong>
          <br />
          Gap between matching crests: <strong>{fmt(shownPhase / 360, 2)} λ</strong>
        </Readout>
        {caption ? <Alert severity="info">{caption}</Alert> : null}
      </ControlBar>
    </div>
  );
};
