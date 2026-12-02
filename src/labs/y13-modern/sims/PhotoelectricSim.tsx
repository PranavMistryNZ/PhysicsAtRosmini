import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { SimulationCanvas, NARROW_WIDTH_PX } from '../../../simulation/SimulationCanvas';
import { palette } from '../../../simulation/palette';
import { fixed, sci } from '../../../simulation/format';
import { ELEMENTARY_CHARGE } from './constants';
import {
  DEFAULT_METAL,
  FREQUENCY_MAX,
  FREQUENCY_MIN,
  FREQUENCY_STEP,
  FREQUENCY_UNIT,
  METALS,
  VOLTAGE_MAX,
  VOLTAGE_MIN,
  VOLTAGE_STEP,
  maxKineticEnergy,
  photocurrent,
  photonEnergy,
  stoppingVoltage,
  thresholdFrequency,
  thresholdWavelengthNm,
  wavelengthNm,
  fitLine,
  type RecordedPoint,
} from './photoelectric';
import { drawPhotoelectric, type GraphArea, type Photoelectron, type YAxisQuantity } from './photoelectricDrawing';
import { SimLegend } from '../../../simulation/SimLegend';

const DEFAULT_FREQUENCY_UNITS = 7.5;
const DEFAULT_INTENSITY = 60;
const MAX_ELECTRONS = 300;
const EMISSION_RATE = 0.45;
const ELECTRON_SPEED = 0.55;
const SLOWEST_SPEED_ENERGY = 0.03;
const CURRENT_SMOOTHING_PER_SECOND = 10;
const RECORD_SCATTER = 0.008;
const FADED_METAL_NOTE = 'Faded: caesium, zinc, platinum (same slope, different threshold)';

const Y_AXIS_OPTIONS = [
  // Native dropdown options are plain text, so subscripts are Unicode characters.
  { value: 'ev', label: 'Eₖ₍ₘₐₓ₎ in eV' },
  { value: 'j', label: 'Eₖ₍ₘₐₓ₎ in J' },
  { value: 'v', label: 'Stopping voltage Vₛ' },
];

const metalOptions = METALS.map(({ name, workFunction }) => ({ value: String(workFunction), label: `${name} (${workFunction} eV)` }));

const LEGEND = [
  { color: palette.cyan, label: 'Photoelectrons' },
  { color: '#ff9eb5', label: 'Electrons turned back' },
  { color: palette.yellow, label: 'Recorded points' },
  { color: palette.red, label: 'Best-fit line' },
  { color: '#8a96b0', label: FADED_METAL_NOTE },
];

const signed = (value: number) => `${value > 0 ? '+' : ''}${fixed(value, 2)}`;

type FitReadoutProps = { readonly points: readonly RecordedPoint[]; readonly workFunction: number; readonly yAxis: YAxisQuantity };

/** The fit is in eV; each vertical axis reads its gradient and intercept in its own unit. */
const FitReadout = ({ points, workFunction, yAxis }: FitReadoutProps) => {
  const fit = fitLine(points.filter((point) => point.workFunction === workFunction && !point.isZero));
  if (!fit) return <>Record two or more points for this metal (at different wavelengths) to draw the line.</>;

  const inJoules = yAxis === 'j';
  const scale = inJoules ? ELEMENTARY_CHARGE : 1;
  const gradientUnit = { ev: 'eV s', j: 'J s', v: 'V s' }[yAxis];
  const gradientMeaning = inJoules ? '$h$ (Planck’s constant)' : '$h/e$, so $h$ = gradient × $e$ = ';
  const interceptText = inJoules ? sci(fit.intercept * scale) : fixed(fit.intercept, 2);
  const interceptUnit = { ev: 'eV', j: 'J', v: 'V' }[yAxis];

  return (
    <>
      Best-fit line: gradient = <strong>{sci(fit.gradient * scale)} {gradientUnit}</strong>
      <MathText>{` = ${gradientMeaning}`}</MathText>
      {!inJoules && <strong>{sci(fit.gradient * ELEMENTARY_CHARGE)} J s</strong>}.
      <br />
      <MathText>{`$x$-intercept: threshold frequency $f_{0}$ = `}</MathText>
      <strong>{sci(fit.thresholdFrequency)} Hz</strong>.
      <br />
      <MathText>{yAxis === 'v' ? `$y$-intercept: $-\\phi/e$ = ` : `$y$-intercept: $-\\phi$ = `}</MathText>
      <strong>
        {interceptText} {interceptUnit}
      </strong>
      <MathText>{`, so the work function is ${fixed(-fit.intercept, 2)} eV.`}</MathText>
    </>
  );
};

export const PhotoelectricSim = () => {
  const [workFunction, setWorkFunction] = useState(DEFAULT_METAL.workFunction);
  const [yAxis, setYAxis] = useState<YAxisQuantity>('ev');
  const [frequencyUnits, setFrequencyUnits] = useState(DEFAULT_FREQUENCY_UNITS);
  const [intensity, setIntensity] = useState(DEFAULT_INTENSITY);
  const [voltage, setVoltage] = useState(0);
  const [points, setPoints] = useState<readonly RecordedPoint[]>([]);
  const run = useRef({ electrons: [] as Photoelectron[], emitted: 0, current: 0, clock: 0, graph: undefined as GraphArea | undefined });

  const metal = METALS.find((candidate) => candidate.workFunction === workFunction) ?? DEFAULT_METAL;
  const frequency = frequencyUnits * FREQUENCY_UNIT;
  const photon = photonEnergy(frequency);
  const kinetic = maxKineticEnergy(frequency, workFunction);
  const current = photocurrent(kinetic, intensity, voltage);

  const recordPoint = (recordedFrequency: number) => {
    const recordedKinetic = maxKineticEnergy(recordedFrequency, workFunction);
    const isZero = recordedKinetic <= 0;
    const measured = isZero ? 0 : Math.max(0, recordedKinetic + (Math.random() - 0.5) * RECORD_SCATTER);

    setPoints((existing) => [...existing, { frequency: recordedFrequency, kinetic: measured, workFunction, isZero }]);
  };

  const advance = (seconds: number) => {
    const state = run.current;
    if (kinetic > 0) {
      state.emitted += seconds * intensity * EMISSION_RATE;
      while (state.emitted >= 1) {
        state.emitted -= 1;
        state.electrons.push({ x: 0, y: Math.random(), startEnergy: kinetic * Math.random() * 0.97 + 0.03 * kinetic, direction: 1 });
      }
    }

    state.electrons.forEach((electron) => {
      const energy = electron.startEnergy + voltage * electron.x;
      if (energy <= 0 && electron.direction > 0) electron.direction = -1;
      electron.x += electron.direction * Math.sqrt(Math.max(energy, SLOWEST_SPEED_ENERGY)) * ELECTRON_SPEED * seconds;
      if (electron.direction < 0 && voltage > 0 && electron.startEnergy + voltage * electron.x > 0.05) electron.direction = 1;
    });
    state.electrons = state.electrons.filter((electron) => electron.x > -0.02 && electron.x < 1).slice(-MAX_ELECTRONS);

    state.current += (current - state.current) * (1 - Math.exp(-seconds * CURRENT_SMOOTHING_PER_SECOND));
    state.clock += seconds;
  };

  const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const graph = run.current.graph;
    if (!graph) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (x < graph.x || x > graph.x + graph.width || y < graph.y || y > graph.y + graph.height) return;

    const clicked = Math.max(FREQUENCY_MIN, Math.min(FREQUENCY_MAX, ((x - graph.x) / graph.width) * FREQUENCY_MAX));
    const rounded = Number(clicked.toFixed(2));
    setFrequencyUnits(rounded);
    recordPoint(rounded * FREQUENCY_UNIT);
  };

  return (
    <div>
      <SimulationCanvas
        label="Circuit diagram of a vacuum photocell: a lamp shines on the emitter plate, electrons cross to the collector, a microammeter is in series with the tube, a voltmeter is across it and a variable d.c. supply completes the circuit. Beside it is a graph of maximum kinetic energy versus frequency."
        height={{ wide: 470, narrow: 770 }}
        onAdvance={advance}
        onPointerDown={handlePointerDown}
        onDraw={({ context, width, height }) => {
          const state = run.current;
          state.graph = drawPhotoelectric(context, width, height, width < NARROW_WIDTH_PX, {
            metal,
            frequency,
            intensity,
            voltage,
            yAxis,
            points,
            electrons: state.electrons,
            current: state.current,
            clock: state.clock,
          });
        }}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SelectControl
          label="Emitter plate metal"
          value={String(workFunction)}
          options={metalOptions}
          onChange={(value) => {
            run.current.electrons = [];
            setWorkFunction(Number(value));
          }}
        />
        <SelectControl label="Vertical axis" value={yAxis} options={Y_AXIS_OPTIONS} onChange={(value) => setYAxis(value as YAxisQuantity)} />
        <SliderControl
          label="Frequency, f"
          value={frequencyUnits}
          text={`${fixed(frequencyUnits, 2)} ×10¹⁴ Hz  ·  λ = ${fixed(wavelengthNm(frequency), 0)} nm`}
          min={FREQUENCY_MIN}
          max={FREQUENCY_MAX}
          step={FREQUENCY_STEP}
          onChange={setFrequencyUnits}
        />
        <SliderControl label="Brightness (intensity)" value={intensity} text={`${intensity}%`} min={0} max={100} step={5} onChange={setIntensity} />
        <SliderControl label="Collector voltage, V" value={voltage} text={`${signed(voltage)} V`} min={VOLTAGE_MIN} max={VOLTAGE_MAX} step={VOLTAGE_STEP} onChange={setVoltage} />
        <Box sx={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button variant="contained" size="small" onClick={() => recordPoint(frequency)}>
            Record point
          </Button>
          <Button variant="outlined" size="small" onClick={() => setVoltage(kinetic > 0 ? stoppingVoltage(kinetic) : 0)}>
            Find stopping voltage
          </Button>
          <Button variant="outlined" size="small" onClick={() => setPoints([])}>
            Clear graph
          </Button>
        </Box>
        <Readout>
          <MathText>{`Photon: $f = c/\\lambda$ = ${sci(frequency)} Hz; $E = hf$ = ${sci(photon * ELEMENTARY_CHARGE)} J = `}</MathText>
          <strong>{fixed(photon, 2)} eV</strong>.
          <br />
          <MathText>{`Work function $\\phi$ = ${workFunction} eV; threshold $f_{0}$ = ${sci(thresholdFrequency(workFunction))} Hz ($\\lambda_{0}$ = ${fixed(thresholdWavelengthNm(workFunction), 0)} nm).`}</MathText>
          <br />
          {kinetic > 0 ? (
            <>
              <MathText>{`$E_{k(\\text{max})} = hf - \\phi$ = `}</MathText>
              <strong>{fixed(kinetic, 2)} eV</strong>
              <MathText>{` = ${sci(kinetic * ELEMENTARY_CHARGE)} J, so the stopping voltage is ${fixed(kinetic, 2)} V.`}</MathText>
              <br />
              <strong>Energy spread:</strong>{' '}
              <MathText>
                {
                  'each electron leaves the metal with a kinetic energy from 0 up to $E_{k(\\text{max})}$. Electrons from deeper in the metal lose energy on the way out, and the fastest electrons come from the surface with no loss. Only the fastest need the full stopping voltage, so the current falls gradually as the collector voltage is made more negative.'
                }
              </MathText>
              <br />
              Current: {fixed(current, 2)} µA
              {voltage < 0 ? (current === 0 ? ' (every electron is turned back)' : ` (only electrons faster than ${fixed(-voltage, 2)} eV reach the collector)`) : ' (every electron is collected)'}.
            </>
          ) : (
            <>
              <strong>No electrons are emitted</strong>: <MathText>{'$hf < \\phi$'}</MathText>. Brighter light will not help.
            </>
          )}
        </Readout>
        <Readout sx={{ borderLeftColor: palette.yellow }}>
          <FitReadout points={points} workFunction={workFunction} yAxis={yAxis} />
        </Readout>
      </ControlBar>
    </div>
  );
};
