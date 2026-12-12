import { useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line, wavelengthColor } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText, drawRichTextOnBackdrop } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { MAX_FRACTION, READOUT_LINE_NM, REST_LINES_NM, frequencyOf, observedWavelength, shiftKindOf, type ShiftKind } from './redShift';

const MIN_NM = 290;
const MAX_NM = 900;
const SIDE_MARGIN = 14;
const BAR_HEIGHT = 40;
const EMITTED_BAR_TOP = 28;
const OBSERVED_BAR_TOP = 112;
const TICK_STEP_NM = 100;
const LINE_WIDTH = 3;
const CANVAS_HEIGHT = 196;
const PERCENT = 100;
const CAR_FRACTION = '0.0000001';

const SHIFT_TEXT: Record<ShiftKind, string> = {
  red: 'red shift: moving away',
  blue: 'blue shift: moving towards',
  none: 'no shift: not moving along the line of sight',
};

/** The speed of light is fixed, so a longer wavelength means a lower frequency. */
const FREQUENCY_CHANGE: Record<ShiftKind, string> = { red: 'lower', blue: 'higher', none: 'unchanged' };

const drawSpectrum =(context: CanvasRenderingContext2D, left: number, right: number, top: number, linesNm: readonly number[]) => {
  const nmToX = (nm: number) => left + ((nm - MIN_NM) / (MAX_NM - MIN_NM)) * (right - left);

  for (let x = left; x < right; x++) {
    context.fillStyle = wavelengthColor(MIN_NM + ((x - left) / (right - left)) * (MAX_NM - MIN_NM));
    context.fillRect(x, top, 1, BAR_HEIGHT);
  }
  for (const nm of linesNm) line(context, nmToX(nm), top, nmToX(nm), top + BAR_HEIGHT, palette.background, LINE_WIDTH);
};

const drawRedShift = ({ context, width, height }: CanvasFrame, fraction: number) => {
  const right = width - SIDE_MARGIN;
  const nmToX = (nm: number) => SIDE_MARGIN + ((nm - MIN_NM) / (MAX_NM - MIN_NM)) * (right - SIDE_MARGIN);
  const axisY = OBSERVED_BAR_TOP + BAR_HEIGHT + 16;

  clear(context, width, height);
  drawRichText(context, 'EMITTED (star at rest)', SIDE_MARGIN, EMITTED_BAR_TOP - 8, palette.ink, 12);
  drawSpectrum(context, SIDE_MARGIN, right, EMITTED_BAR_TOP, REST_LINES_NM);

  drawRichText(context, 'OBSERVED (star moving)', SIDE_MARGIN, OBSERVED_BAR_TOP - 8, palette.ink, 12);
  drawSpectrum(
    context,
    SIDE_MARGIN,
    right,
    OBSERVED_BAR_TOP,
    REST_LINES_NM.map((nm) => observedWavelength(nm, fraction)),
  );

  for (let nm = Math.ceil(MIN_NM / TICK_STEP_NM) * TICK_STEP_NM; nm <= MAX_NM; nm += TICK_STEP_NM) {
    line(context, nmToX(nm), OBSERVED_BAR_TOP + BAR_HEIGHT, nmToX(nm), OBSERVED_BAR_TOP + BAR_HEIGHT + 4, palette.axis, 1);
    drawRichText(context, String(nm), nmToX(nm), axisY, palette.muted, 11, 'center');
  }
  drawRichTextOnBackdrop(context, 'wavelength (nm)', width / 2, axisY + 17, palette.muted, 12, palette.background, 'center');
};

export const RedShiftSim = () => {
  const [percent, setPercent] = useState(10);
  const fraction = percent / PERCENT;
  const shiftKind = shiftKindOf(fraction);
  const seenNm = observedWavelength(READOUT_LINE_NM, fraction);
  const restFrequency = frequencyOf(READOUT_LINE_NM);
  const seenFrequency = frequencyOf(seenNm);
  const frequencyChange = FREQUENCY_CHANGE[shiftKind];
  const sign = percent > 0 ? '+' : '';

  return (
    <div>
      <SimulationCanvas
        label="Two spectrum bars, emitted and observed, with the same four dark absorption lines. The observed lines move right when the star moves away and left when it moves towards us."
        height={{ wide: CANVAS_HEIGHT, narrow: CANVAS_HEIGHT }}
        onDraw={(frame) => drawRedShift(frame, fraction)}
      />
      <ControlBar>
        <SliderControl label="Speed of the star (negative = towards us)" value={percent} text={`${sign}${percent}% of c`} min={-MAX_FRACTION * PERCENT} max={MAX_FRACTION * PERCENT} step={1} onChange={setPercent} />
        <Readout aria-live="polite">
          The {READOUT_LINE_NM} nm line is seen at <strong>{seenNm.toFixed(1)} nm</strong>: a shift of {seenNm - READOUT_LINE_NM >= 0 ? '+' : ''}
          {(seenNm - READOUT_LINE_NM).toFixed(1)} nm, so <strong>{SHIFT_TEXT[shiftKind]}</strong>.
          <br />
          Observed frequency is <strong>{frequencyChange}</strong> ({(seenFrequency / 1e14).toFixed(2)}×10¹⁴ Hz, was {(restFrequency / 1e14).toFixed(2)}×10¹⁴ Hz) because the speed of light is unchanged.
          <br />
          Fractional shift v/c = <strong>{fraction.toFixed(2)}</strong>. A car at 30 m/s has v/c = {CAR_FRACTION}: far too small to see.
        </Readout>
      </ControlBar>
      <p>
        <small>
          Each bar is a spectrum with dark absorption lines. The shift uses λ′ = λ(1 + v/c), which is only the low-speed approximation; it fails for speeds close to c. Positive speed means moving away.
        </small>
      </p>
    </div>
  );
};
