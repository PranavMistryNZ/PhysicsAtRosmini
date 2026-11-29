import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { polyline } from './canvasKit';
import { WAVE_SHIFT_PRESETS, resultantAmplitude, shiftInWavelengths, superpositionVerdict, superposedHeights, wavelengthLabel } from './superpositionMaths';

const ROWS = [
  { at: 0.22, label: 'Wave 1', color: palette.cyan },
  { at: 0.42, label: 'Wave 2', color: palette.yellow },
  { at: 0.74, label: 'Resultant', color: palette.ink },
] as const;

const drawWaves = ({ context, width, height }: CanvasFrame, shiftDeg: number, seconds: number) => {
  clear(context, width, height);
  const isNarrow = width < NARROW_WIDTH_PX;
  const left = isNarrow ? 74 : 120;
  const cycles = isNarrow ? 1.5 : 2.5;
  const amplitude = height * 0.06;

  ROWS.forEach(({ at, label, color }, row) => {
    const y = height * at;
    line(context, left, y, width - 8, y, palette.axis, 1, [3, 4]);
    drawRichText(context, label, 8, y + 4, color, 12);

    const points = Array.from({ length: Math.round(width - 8 - left) + 1 }, (_, i): [number, number] => {
      const heights = superposedHeights((cycles * i) / (width - 8 - left), seconds, shiftDeg);
      const value = [heights.first, heights.second, heights.sum][row] ?? 0;

      return [left + i, y - amplitude * value];
    });
    polyline(context, points, color, row === 2 ? 3 : 2);
  });
};

export const Superposition = () => {
  const [shift, setShift] = useState(0);
  const seconds = useRef(0);
  const verdict = superpositionVerdict(shift);
  const pathText = wavelengthLabel(shift) ?? fmt(shiftInWavelengths(shift), 2);

  return (
    <div>
      <SimulationCanvas label="Two waves and their sum" height={{ wide: 260, narrow: 280 }} onAdvance={(delta) => (seconds.current += delta)} onDraw={(frame) => drawWaves(frame, shift, seconds.current)} />
      <ControlBar>
        <SliderControl label="Wave 2 shifted by" value={shift} text={`${shift}°`} min={0} max={360} step={5} onChange={setShift} />
        <div>
          {WAVE_SHIFT_PRESETS.map((preset) => (
            <Button key={preset} size="small" variant="outlined" sx={{ mr: 0.75 }} onClick={() => setShift(preset)}>
              {`${preset}°`}
            </Button>
          ))}
        </div>
        <Readout>
          Same as a path difference of: <strong>{pathText} λ</strong>
          <br />
          Resultant amplitude: <strong>{fmt(resultantAmplitude(shift), 2)} A</strong>
        </Readout>
        <Alert severity={verdict.severity}>{verdict.text}</Alert>
      </ControlBar>
    </div>
  );
};
