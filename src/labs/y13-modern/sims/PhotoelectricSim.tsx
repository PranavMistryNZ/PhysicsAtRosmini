import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import type { PlotArea, Point } from '../../../simulation/drawing';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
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
  SATURATION_VOLTAGE,
  VOLTAGE_MAX,
  VOLTAGE_MIN,
  VOLTAGE_STEP,
  currentVoltageCurve,
  dragFrequency,
  dragIntensity,
  dragVoltage,
  maxKineticEnergy,
  photocurrent,
  photoelectricWorking,
  photonEnergy,
  stoppingVoltage,
  thresholdFrequency,
  thresholdWavelengthNm,
  wavelengthNm,
  fitLine,
  type RecordedPoint,
} from './photoelectric';
import {
  drawPhotoelectric,
  type GraphMode,
  type KeptCurve,
  type PhotoelectricHitAreas,
  type PhotoelectricScene,
  type Photoelectron,
  type YAxisQuantity,
} from './photoelectricDrawing';
import { SimLegend } from '../../../simulation/SimLegend';
import { WorkingSteps } from '../../../simulation/WorkingSteps';

const DEFAULT_FREQUENCY_UNITS = 7.5;
const DEFAULT_INTENSITY = 60;
const MAX_ELECTRONS = 300;
const EMISSION_RATE = 0.45;
const ELECTRON_SPEED = 0.55;
const SLOWEST_SPEED_ENERGY = 0.03;
const CURRENT_SMOOTHING_PER_SECOND = 10;
const RECORD_SCATTER = 0.008;
const FADED_METAL_NOTE = 'Faded: caesium, zinc, platinum (same slope, different threshold)';

const GRAPH_MODES = [
  ['frequency', 'Energy against frequency'],
  ['voltage', 'Current against voltage'],
] as const;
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
  { color: palette.yellow, label: 'Recorded points (frequency graph)' },
  { color: palette.red, label: 'Best-fit line / live I-V curve' },
  { color: '#8a96b0', label: `${FADED_METAL_NOTE} / kept I-V curves` },
];

const signed = (value: number) => `${value > 0 ? '+' : ''}${fixed(value, 2)}`;
const inArea = (area: PlotArea, x: number, y: number) => x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height;

const dragTargetAt = (areas: PhotoelectricHitAreas, x: number, y: number): DragTarget | undefined => {
  if (inArea(areas.lamp, x, y)) return 'lamp';
  if (inArea(areas.supply, x, y)) return 'supply';

  return undefined;
};

type DragTarget = NonNullable<PhotoelectricScene['drag']>;

/** Where a drag started and the settings at that moment, so the drag changes them by its distance. */
type ActiveDrag = {
  readonly target: DragTarget;
  readonly startX: number;
  readonly startY: number;
  readonly startFrequency: number;
  readonly startIntensity: number;
  readonly startVoltage: number;
};

type CurrentNoteInput = { readonly intensity: number; readonly voltage: number; readonly current: number };

const currentNote = ({ intensity, voltage, current }: CurrentNoteInput) => {
  if (intensity <= 0) return ' (no light)';
  if (voltage >= SATURATION_VOLTAGE) return ' (saturation: every emitted electron is collected)';
  if (voltage >= 0) return ' (below saturation: some emitted electrons miss the collector)';
  if (current === 0) return ' (every electron is turned back)';

  return ` (only electrons faster than ${fixed(-voltage, 2)} eV reach the collector)`;
};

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
  const [graphMode, setGraphMode] = useState<GraphMode>('frequency');
  const [yAxis, setYAxis] = useState<YAxisQuantity>('ev');
  const [frequencyUnits, setFrequencyUnits] = useState(DEFAULT_FREQUENCY_UNITS);
  const [intensity, setIntensity] = useState(DEFAULT_INTENSITY);
  const [voltage, setVoltage] = useState(0);
  const [points, setPoints] = useState<readonly RecordedPoint[]>([]);
  const [keptCurves, setKeptCurves] = useState<readonly KeptCurve[]>([]);
  const [dragState, setDragState] = useState<{ readonly target: DragTarget; readonly pointer: Point } | undefined>(undefined);
  const dragRef = useRef<ActiveDrag | undefined>(undefined);
  const run = useRef({ electrons: [] as Photoelectron[], emitted: 0, current: 0, clock: 0, areas: undefined as PhotoelectricHitAreas | undefined });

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

  const keepCurve = () => {
    const label = `${intensity}%, ${Number(frequencyUnits.toFixed(2))} × 10¹⁴ Hz`;
    setKeptCurves((existing) => [
      ...existing,
      {
        points: currentVoltageCurve(kinetic, intensity),
        label,
        saturation: photocurrent(kinetic, intensity, VOLTAGE_MAX),
      },
    ]);
  };

  const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const areas = run.current.areas;
    if (!areas) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;

    const target = dragTargetAt(areas, x, y);
    if (target) {
      dragRef.current = {
        target,
        startX: x,
        startY: y,
        startFrequency: frequencyUnits,
        startIntensity: intensity,
        startVoltage: voltage,
      };
      setDragState({ target, pointer: [x, y] });
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.style.cursor = 'grabbing';
      return;
    }

    if (graphMode !== 'frequency' || !inArea(areas.graph, x, y)) return;

    const clicked = Math.max(FREQUENCY_MIN, Math.min(FREQUENCY_MAX, ((x - areas.graph.x) / areas.graph.width) * FREQUENCY_MAX));
    const rounded = Number(clicked.toFixed(2));
    setFrequencyUnits(rounded);
    recordPoint(rounded * FREQUENCY_UNIT);
  };

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const active = dragRef.current;

    if (active) {
      const deltaX = x - active.startX;
      const deltaY = y - active.startY;
      setDragState({ target: active.target, pointer: [x, y] });

      if (active.target === 'lamp') {
        setFrequencyUnits(dragFrequency(active.startFrequency, deltaX));
        setIntensity(dragIntensity(active.startIntensity, deltaY));
      } else {
        setVoltage(dragVoltage(active.startVoltage, deltaX));
      }
      return;
    }

    const areas = run.current.areas;
    if (!areas) return;

    const isDraggable = dragTargetAt(areas, x, y) !== undefined;
    const isGraphClick = graphMode === 'frequency' && inArea(areas.graph, x, y);
    event.currentTarget.style.cursor = isDraggable ? 'grab' : isGraphClick ? 'crosshair' : '';
  };

  const endDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;

    dragRef.current = undefined;
    setDragState(undefined);
    event.currentTarget.style.cursor = '';
  };

  const handlePointerLeave = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) event.currentTarget.style.cursor = '';
  };

  return (
    <>
      <SimulationCanvas
        label="Circuit diagram of a vacuum photocell: a lamp shines on a curved emitter plate, electrons cross to the collector plate, a microammeter is in series with the tube, a voltmeter is across it and a variable d.c. supply completes the circuit. Drag the lamp to change frequency and brightness, or drag the variable d.c. supply to change collector voltage. Beside it is a graph of maximum kinetic energy or stopping voltage versus frequency, or photocurrent versus collector voltage."
        height={{ wide: 470, narrow: 770 }}
        onAdvance={advance}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={handlePointerLeave}
        onDraw={({ context, width, height }) => {
          const state = run.current;
          state.areas = drawPhotoelectric(context, width, height, width < NARROW_WIDTH_PX, {
            metal,
            frequency,
            intensity,
            voltage,
            graph: graphMode,
            yAxis,
            points,
            keptCurves,
            electrons: state.electrons,
            current: state.current,
            clock: state.clock,
            drag: dragState?.target,
            dragPointer: dragState?.pointer,
          });
        }}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SegmentedControl<GraphMode> label="Graph" value={graphMode} options={GRAPH_MODES} onChange={setGraphMode} />
        <SelectControl
          label="Emitter plate metal"
          value={String(workFunction)}
          options={metalOptions}
          onChange={(value) => {
            run.current.electrons = [];
            setWorkFunction(Number(value));
          }}
        />
        {graphMode === 'frequency' && (
          <SelectControl label="Vertical axis" value={yAxis} options={Y_AXIS_OPTIONS} onChange={(value) => setYAxis(value as YAxisQuantity)} />
        )}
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
          {graphMode === 'frequency' ? (
            <Button variant="contained" size="small" onClick={() => recordPoint(frequency)}>
              Record point
            </Button>
          ) : (
            <Button variant="contained" size="small" onClick={keepCurve}>
              Keep curve
            </Button>
          )}
          <Button variant="outlined" size="small" onClick={() => setVoltage(kinetic > 0 ? stoppingVoltage(kinetic) : 0)}>
            Find stopping voltage
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              setPoints([]);
              setKeptCurves([]);
            }}
          >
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
              {currentNote({ intensity, voltage, current })}.
            </>
          ) : (
            <>
              <strong>No electrons are emitted</strong>: <MathText>{'$hf < \\phi$'}</MathText>. Brighter light will not help.
            </>
          )}
        </Readout>
        <WorkingSteps steps={photoelectricWorking(frequency, workFunction)} />
        {graphMode === 'frequency' && (
          <Readout sx={{ borderLeftColor: palette.yellow }}>
            <FitReadout points={points} workFunction={workFunction} yAxis={yAxis} />
          </Readout>
        )}
      </ControlBar>
    </>
  );
};
