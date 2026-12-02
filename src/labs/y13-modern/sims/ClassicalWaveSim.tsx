import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { palette } from '../../../simulation/palette';
import { SimulationCanvas } from '../../../simulation/SimulationCanvas';
import { fixed } from '../../../simulation/format';
import { ESCAPE_ENERGY, advanceRun, energyRate, newRun, predictedDelay, type WaveRun } from './classicalWave';
import { drawWaves } from './classicalWaveDrawing';
import { SimLegend } from '../../../simulation/SimLegend';

const DEFAULT_AMPLITUDE = 3;
const DEFAULT_FREQUENCY = 0.6;
const LONG_DELAY_SECONDS = 100;

const LEGEND = [
  { color: palette.cyan, label: 'Balls (electrons) gaining energy' },
  { color: palette.yellow, label: 'Escaped balls' },
  { color: '#b98a56', label: 'Energy well (metal): its rim is the escape energy' },
];

type Tally = { readonly escaped: number; readonly meanKinetic: number; readonly firstEscape: number | undefined; readonly since: number };

const tallyOf = (run: WaveRun): Tally => ({ escaped: run.escaped, meanKinetic: run.escaped ? run.kineticTotal / run.escaped : 0, firstEscape: run.firstEscape, since: run.since });

const DelayText = ({ amplitude, frequency, tally }: { amplitude: number; frequency: number; tally: Tally }) => {
  const delay = predictedDelay(amplitude, frequency);
  if (delay === Infinity) return (
    <>
      <strong>No waves:</strong> no energy is delivered, so nothing escapes.
    </>
  );

  const delayText = fixed(delay, delay >= LONG_DELAY_SECONDS ? 0 : 1);
  const progress = tally.firstEscape === undefined ? ` (waiting: ${fixed(tally.since, 0)} s so far).` : ` (first escape here: ${fixed(tally.firstEscape, 1)} s).`;

  return (
    <>
      Wave model predicts a delay of about <strong>{delayText} s</strong> before the first ball escapes{progress}
    </>
  );
};

export const ClassicalWaveSim = () => {
  const [amplitude, setAmplitude] = useState(DEFAULT_AMPLITUDE);
  const [frequency, setFrequency] = useState(DEFAULT_FREQUENCY);
  const run = useRef<WaveRun>(newRun(Math.random));
  const [tally, setTally] = useState(() => tallyOf(run.current));

  const reset = () => {
    run.current = newRun(Math.random);
    setTally(tallyOf(run.current));
  };

  const rate = energyRate(amplitude, frequency);

  return (
    <div>
      <SimulationCanvas
        label="Water waves passing under a floating plank that rises and falls. Balls in an energy well on the plank bounce higher as they gain energy and fly out over the rim when they reach the escape energy."
        height={{ wide: 400, narrow: 420 }}
        onAdvance={(seconds) => advanceRun(run.current, seconds, amplitude, frequency, Math.random)}
        onReadout={() => setTally(tallyOf(run.current))}
        onDraw={({ context, width, height }) => drawWaves(context, width, height, amplitude, run.current)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl
          label="Wave amplitude (brightness)"
          value={amplitude}
          text={fixed(amplitude, 1)}
          min={0}
          max={10}
          step={0.5}
          onChange={(value) => {
            setAmplitude(value);
            reset();
          }}
        />
        <SliderControl
          label="Wave frequency"
          value={frequency}
          text={`${fixed(frequency, 2)} Hz`}
          min={0.2}
          max={1.5}
          step={0.05}
          onChange={(value) => {
            setFrequency(value);
            reset();
          }}
        />
        <Box sx={{ gridColumn: '1 / -1' }}>
          <Button variant="outlined" size="small" onClick={reset}>
            Reset balls
          </Button>
        </Box>
        <Readout>
          Amplitude {fixed(amplitude, 1)}, so intensity ∝ amplitude² = <strong>{fixed(amplitude ** 2, 1)}</strong> units; frequency {fixed(frequency, 2)} Hz.
          <br />
          Energy reaching each ball: <strong>{fixed(rate, 1)} units per second</strong>. A ball needs {ESCAPE_ENERGY} units to escape.
          <br />
          <DelayText amplitude={amplitude} frequency={frequency} tally={tally} />
          <br />
          Escaped: <strong>{tally.escaped}</strong>
          {tally.escaped ? (
            <>
              ; average kinetic energy of escaped balls: <strong>{fixed(tally.meanKinetic, 1)} units</strong> (grows with amplitude²).
            </>
          ) : (
            '.'
          )}
        </Readout>
      </ControlBar>
    </div>
  );
};
