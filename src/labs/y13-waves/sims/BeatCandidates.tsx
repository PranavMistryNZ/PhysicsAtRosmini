import Button from '@mui/material/Button';
import { useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot } from './canvasKit';
import { REFERENCE_FREQUENCY } from './beatsMaths';

const SIDE = 24;
const HALF_RANGE = 12;
const LINE_Y = 90;
const TICK = 6;
const MARKER_RADIUS = 9;
const MIN_BEAT = 3;
const MAX_BEAT = 9;
const PLAIN = '​';

const drawCandidates = ({ context, width, height }: CanvasFrame, beat: number, isHigher: boolean, isRevealed: boolean) => {
  clear(context, width, height);
  const pixelsPerHertz = (width - 2 * SIDE) / (2 * HALF_RANGE);
  const toX = (hertz: number) => width / 2 + (hertz - REFERENCE_FREQUENCY) * pixelsPerHertz;
  const truth = REFERENCE_FREQUENCY + (isHigher ? beat : -beat);

  line(context, SIDE, LINE_Y, width - SIDE, LINE_Y, palette.muted, 1.5);
  for (let hertz = REFERENCE_FREQUENCY - HALF_RANGE; hertz <= REFERENCE_FREQUENCY + HALF_RANGE; hertz += 2) line(context, toX(hertz), LINE_Y - TICK, toX(hertz), LINE_Y + TICK, palette.muted, 1);

  dot(context, toX(REFERENCE_FREQUENCY), LINE_Y, MARKER_RADIUS, palette.blue);
  drawRichText(context, `${PLAIN}reference ${REFERENCE_FREQUENCY} Hz`, toX(REFERENCE_FREQUENCY), LINE_Y - 22, palette.blue, 12, 'center');

  for (const [hertz, name] of [[REFERENCE_FREQUENCY - beat, 'ref − beat'], [REFERENCE_FREQUENCY + beat, 'ref + beat']] as const) {
    const isTrue = isRevealed && hertz === truth;
    const color = isTrue ? palette.green : palette.orange;

    dot(context, toX(hertz), LINE_Y, MARKER_RADIUS, color);
    drawRichText(context, `${PLAIN}${hertz} Hz`, toX(hertz), LINE_Y + 30, color, 12, 'center');
    drawRichText(context, `${PLAIN}${isTrue ? 'the unknown' : name}`, toX(hertz), LINE_Y + 48, color, 12, 'center');
  }

  drawRichText(context, `${PLAIN}beats alone cannot say which one`, SIDE, 18, palette.ink, 12, 'left');
};

export const BeatCandidates = () => {
  const [beat, setBeat] = useState(5);
  const [isHigher, setIsHigher] = useState(() => Math.random() < 0.5);
  const [isRevealed, setIsRevealed] = useState(false);

  const newUnknown = () => {
    setIsHigher(Math.random() < 0.5);
    setIsRevealed(false);
  };

  return (
    <div>
      <SimulationCanvas
        label="Number line around the reference frequency showing the two possible frequencies of an unknown source, one above and one below"
        height={{ wide: 170, narrow: 170 }}
        onDraw={(frame) => drawCandidates(frame, beat, isHigher, isRevealed)}
      />
      <ControlBar>
        <SliderControl label="Beat frequency heard" value={beat} text={`${beat} Hz`} min={MIN_BEAT} max={MAX_BEAT} step={1} onChange={setBeat} />
        <div>
          <Button variant="outlined" onClick={() => setIsRevealed(true)}>
            Reveal the unknown
          </Button>{' '}
          <Button variant="outlined" onClick={newUnknown}>
            New unknown
          </Button>
        </div>
        <Readout aria-live="polite">
          The unknown is {REFERENCE_FREQUENCY - beat} Hz or {REFERENCE_FREQUENCY + beat} Hz.
          {isRevealed && (
            <>
              <br />
              It is <strong>{REFERENCE_FREQUENCY + (isHigher ? beat : -beat)} Hz</strong>.
            </>
          )}
        </Readout>
      </ControlBar>
    </div>
  );
};
