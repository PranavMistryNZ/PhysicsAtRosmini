import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRef, useState } from 'react';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimLegend } from '../../../simulation/SimLegend';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { bracket, dot, polyline } from './canvasKit';
import { REFERENCE_POINTS, phaseCaption, radiansText, sweepPhase, sweepSecondsAt, type ReferencePoint } from './phaseSweepMaths';

const LEGEND = [
  { color: palette.cyan, label: 'Wave 1 (reference)' },
  { color: palette.orange, label: 'Wave 2 (shifted by φ)' },
];

const MARGIN = 24;
const LABEL_GAP = 14;
const FULL_WIDTH = { gridColumn: '1 / -1' };

const drawPhase = ({ context, width, height }: CanvasFrame, phaseDeg: number, reference: ReferencePoint) => {
  clear(context, width, height);
  // Enough cycles that the matching point on Wave 2 stays on screen for every reference point and phase.
  const cycles = width < NARROW_WIDTH_PX ? 2 : 3;
  const wavelength = (width - 2 * MARGIN) / cycles;
  const mid = height * 0.58;
  const amplitude = height * 0.28;
  const shift = (phaseDeg / 360) * wavelength;
  const heightAt = (x: number, offset: number) => mid - amplitude * Math.sin(((x - MARGIN - offset) / wavelength) * 2 * Math.PI);
  const wavePoints = (offset: number) => Array.from({ length: Math.round(width - 2 * MARGIN) + 1 }, (_, i): [number, number] => [MARGIN + i, heightAt(MARGIN + i, offset)]);

  line(context, MARGIN, mid, width - MARGIN, mid, palette.axis, 1, [3, 4]);
  // Wave 1 is wider, so it still shows round Wave 2 when they line up.
  polyline(context, wavePoints(0), palette.cyan, 6);
  polyline(context, wavePoints(shift), palette.orange, 2.5);

  const point1 = MARGIN + (reference.cycleDeg / 360) * wavelength;
  const point2 = point1 + shift;
  const bracketY = mid - amplitude - LABEL_GAP;
  line(context, point1, bracketY, point1, mid + amplitude, palette.cyan, 1, [4, 4]);
  line(context, point2, bracketY, point2, mid + amplitude, palette.orange, 1, [4, 4]);
  dot(context, point1, heightAt(point1, 0), 5, palette.cyan);
  dot(context, point2, heightAt(point2, shift), 5, palette.orange);
  if (shift < 1) return;

  bracket(context, point1, point2, bracketY, palette.yellow);
  drawRichText(context, `Δx = ${fmt(phaseDeg / 360, 2)} λ`, (point1 + point2) / 2, bracketY - 8, palette.yellow, 12, 'center');
};

export const PhaseSweep = () => {
  const seconds = useRef(0);
  const phase = useRef(0);
  const [shownPhase, setShownPhase] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reference, setReference] = useState<ReferencePoint>(REFERENCE_POINTS[0]);
  const roundedPhase = Math.round(shownPhase);
  const caption = phaseCaption(shownPhase);

  const choosePhase = (phaseDeg: number) => {
    setIsPaused(true);
    seconds.current = sweepSecondsAt(phaseDeg);
    phase.current = phaseDeg;
    setShownPhase(phaseDeg);
  };

  const chooseReference = (value: string) => setReference(REFERENCE_POINTS.find((point) => point.value === value) ?? reference);

  return (
    <div>
      <SimulationCanvas
        label="Two waves with the same wavelength on one set of axes. Wave 2 slides along as the phase difference grows from 0 to 360 degrees, pausing at every quarter cycle, with a bracket showing the gap between the chosen matching points."
        height={{ wide: 260, narrow: 240 }}
        isPaused={isPaused}
        onAdvance={(delta) => {
          seconds.current += delta;
          phase.current = sweepPhase(seconds.current);
        }}
        onReadout={() => setShownPhase(phase.current)}
        onDraw={(frame) => drawPhase(frame, phase.current, reference)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl label="Phase difference, φ" value={roundedPhase} text={`${roundedPhase}°`} min={0} max={360} step={5} onChange={choosePhase} />
        <Box sx={FULL_WIDTH}>
          <SelectControl label="Measure from" value={reference.value} options={REFERENCE_POINTS} onChange={chooseReference} />
        </Box>
        <Box sx={FULL_WIDTH}>
          <Button variant="outlined" size="small" onClick={() => setIsPaused(!isPaused)}>
            {isPaused ? 'Play the sweep' : 'Pause'}
          </Button>
        </Box>
        <Readout>
          Phase difference: <strong>{roundedPhase}°</strong> = <strong>{radiansText(shownPhase)}</strong>
          <br />
          Gap between matching points: <strong>{fmt(shownPhase / 360, 2)} λ</strong>
        </Readout>
        {caption ? (
          <Alert severity="info" sx={FULL_WIDTH}>
            {caption}
          </Alert>
        ) : null}
      </ControlBar>
    </div>
  );
};
