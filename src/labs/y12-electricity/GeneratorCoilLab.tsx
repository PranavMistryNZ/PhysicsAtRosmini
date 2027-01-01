import Button from '@mui/material/Button';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear, line, path, plotFrame, type Point } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { SimLegend, type SimLegendItem } from '../../simulation/SimLegend';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { chargePush, generatorVolts, sideVelocity, type CoilSide, type Connector } from './coil';
import { CoilHandPanel } from './CoilHandPanel';
import { CURRENT_IN_COLOR, CURRENT_OUT_COLOR, drawCoil3d, drawCoilEndOn, endOnCentre, type CoilView } from './drawCoil';

const LENGTH_M = 0.1;
const WIDTH_M = 0.08;
const MIN_FIELD_T = 0.1;
const MAX_FIELD_T = 1.0;
const MIN_TURNS = 1;
const MAX_TURNS = 50;
const MIN_TURNS_PER_SEC = 0.2;
const MAX_TURNS_PER_SEC = 2.0;
const DEFAULT_FIELD_T = 0.5;
const DEFAULT_TURNS = 20;
const DEFAULT_TURNS_PER_SEC = 0.5;
const TWO_PI = 2 * Math.PI;
const WINDOW_SECONDS = 6;
const MIN_GRAPH_VOLTS = 0.05;
const GRAPH_HEADROOM = 1.2;
const GRAPH_LEFT_PX = 56;
const GRAPH_RIGHT_MARGIN_PX = 16;
const GRAPH_BOTTOM_MARGIN_PX = 16;
const WIDE_SPLIT = 0.57;
const WIDE_VIEWS_FRAC = 0.68;
const NARROW_VIEWS_FRAC = 0.72;
const NARROW_COIL_SPLIT = 0.54;
const HAND_SMOOTHING = 0.2;
const MAX_DRAG_SPIN = 4 * Math.PI;
const FULL_GLOW_VOLTS = 0.5;
const ACTIVE_EPSILON = 1e-4;

const CONNECTOR_OPTIONS: readonly (readonly [Connector, string])[] = [
  ['slip', 'Slip rings (AC)'],
  ['split', 'Split-ring commutator (DC)'],
];

const SIDE_OPTIONS: readonly (readonly [CoilSide, string])[] = [
  ['AB', 'Side AB'],
  ['CD', 'Side CD'],
];

const GENERATOR_LEGEND: readonly SimLegendItem[] = [
  { color: CURRENT_OUT_COLOR, label: 'Current out of the page (dot)' },
  { color: CURRENT_IN_COLOR, label: 'Current into the page (cross)' },
  { color: palette.cyan, label: 'Field B' },
  { color: palette.yellow, label: 'Velocity v' },
];

const wrapAngle = (radians: number) => ((radians % TWO_PI) + TWO_PI) % TWO_PI;

const shortestAngleDiff = (to: number, from: number) => {
  const diff = wrapAngle(to - from);

  return diff > Math.PI ? diff - TWO_PI : diff;
};

const pointerInCanvas = (event: PointerEvent<HTMLCanvasElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();

  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
};

type GeneratorState = {
  angle: number;
  spin: number;
  targetAngle: number | undefined;
  seconds: number;
  history: Point[];
};

export const GeneratorCoilLab = () => {
  const [isRunning, setIsRunning] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [connector, setConnector] = useState<Connector>('slip');
  const [handSide, setHandSide] = useState<CoilSide>('AB');
  const [fieldT, setFieldT] = useState(DEFAULT_FIELD_T);
  const [turns, setTurns] = useState(DEFAULT_TURNS);
  const [turnsPerSec, setTurnsPerSec] = useState(DEFAULT_TURNS_PER_SEC);
  const [, setTick] = useState(0);

  const sim = useRef<GeneratorState>({ angle: 0, spin: DEFAULT_TURNS_PER_SEC * TWO_PI, targetAngle: undefined, seconds: 0, history: [] });
  const endOnView = useRef<CoilView | undefined>(undefined);

  const current = sim.current;
  const activeSpin = isRunning || isDragging ? current.spin : 0;
  const volts = generatorVolts(turns, fieldT, LENGTH_M, WIDTH_M, current.angle, activeSpin, connector);
  const angleDeg = Math.round((current.angle * 180) / Math.PI) % 360;
  const vAcross = Math.abs(activeSpin) * (WIDTH_M / 2) * Math.abs(Math.cos(current.angle));
  const handVel = sideVelocity(handSide, current.angle, activeSpin);
  const hasAcross = Math.abs(activeSpin) > ACTIVE_EPSILON && Math.abs(handVel.across) >= ACTIVE_EPSILON;
  const handThumb = hasAcross ? ([0, handVel.across > 0 ? 1 : -1, 0] as const) : undefined;

  const advance = (seconds: number) => {
    const state = sim.current;
    if (isRunning) {
      state.spin = turnsPerSec * TWO_PI;
      state.angle = wrapAngle(state.angle + state.spin * seconds);
    } else if (isDragging && state.targetAngle !== undefined) {
      const delta = shortestAngleDiff(state.targetAngle, state.angle);
      const rawSpin = seconds > 0 ? Math.max(-MAX_DRAG_SPIN, Math.min(MAX_DRAG_SPIN, delta / seconds)) : 0;
      state.spin += (rawSpin - state.spin) * HAND_SMOOTHING;
      state.angle = state.targetAngle;
    } else {
      state.spin = 0;
    }

    if (!isRunning && !isDragging && state.history.length === 0) return;

    const { output } = generatorVolts(turns, fieldT, LENGTH_M, WIDTH_M, state.angle, state.spin, connector);
    state.seconds += seconds;
    state.history.push([state.seconds, output]);
    while (state.history.length > 0 && (state.history[0]?.[0] ?? state.seconds) < state.seconds - WINDOW_SECONDS) state.history.shift();
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const viewsHeight = height * (isNarrow ? NARROW_VIEWS_FRAC : WIDE_VIEWS_FRAC);
    const view3d: CoilView = isNarrow
      ? { x: 0, y: 0, width, height: viewsHeight * NARROW_COIL_SPLIT }
      : { x: 0, y: 0, width: width * WIDE_SPLIT, height: viewsHeight };
    const viewEnd: CoilView = isNarrow
      ? { x: 0, y: viewsHeight * NARROW_COIL_SPLIT, width, height: viewsHeight * (1 - NARROW_COIL_SPLIT) }
      : { x: width * WIDE_SPLIT, y: 0, width: width * (1 - WIDE_SPLIT), height: viewsHeight };
    endOnView.current = viewEnd;

    if (isNarrow) line(context, 0, viewEnd.y, width, viewEnd.y, palette.grid, 1);
    else line(context, viewEnd.x, 0, viewEnd.x, viewsHeight, palette.grid, 1);
    line(context, 0, viewsHeight, width, viewsHeight, palette.grid, 1);

    const state = sim.current;
    const spin = isRunning || isDragging ? state.spin : 0;
    const isMoving = Math.abs(spin) > ACTIVE_EPSILON;
    const velAB = sideVelocity('AB', state.angle, spin);
    const velCD = sideVelocity('CD', state.angle, spin);
    const drawnVolts = generatorVolts(turns, fieldT, LENGTH_M, WIDTH_M, state.angle, spin, connector);
    // Positive coil voltage pushes + charges in AB towards A (+z), which is opposite to the A->B->C->D sense.
    const currentSign = Math.abs(drawnVolts.coil) < ACTIVE_EPSILON ? 0 : drawnVolts.coil > 0 ? -1 : 1;
    const glow = Math.min(1, Math.sqrt(Math.abs(drawnVolts.output) / FULL_GLOW_VOLTS));

    const picture = {
      angle: state.angle,
      connector,
      currentSign: currentSign as 1 | -1 | 0,
      sideArrows: isMoving ? { AB: velAB.direction, CD: velCD.direction } : { AB: undefined, CD: undefined },
      sideArrowKind: 'velocity' as const,
      handSide,
      chargeEnds: isMoving ? { AB: chargePush('AB', state.angle, spin), CD: chargePush('CD', state.angle, spin) } : undefined,
      circuit: { kind: 'bulb' as const, glow },
      isConnectorLabelled: true,
    };

    drawCoil3d(context, view3d, picture);
    drawCoilEndOn(context, viewEnd, picture);

    const graphArea = {
      x: GRAPH_LEFT_PX,
      y: viewsHeight + 12,
      width: width - GRAPH_LEFT_PX - GRAPH_RIGHT_MARGIN_PX,
      height: height - viewsHeight - 12 - GRAPH_BOTTOM_MARGIN_PX,
    };
    const peakExpected = turns * fieldT * LENGTH_M * WIDTH_M * turnsPerSec * TWO_PI;
    const largest = Math.max(peakExpected, ...state.history.map(([, value]) => Math.abs(value)));
    const limit = Math.max(MIN_GRAPH_VOLTS, largest * GRAPH_HEADROOM);
    const lastSecond = Math.max(state.seconds, WINDOW_SECONDS);
    const { toX, toY } = plotFrame(
      context,
      graphArea,
      { xMin: lastSecond - WINDOW_SECONDS, xMax: lastSecond, yMin: -limit, yMax: limit },
      { y: 'V', x: 't', formatY: (value) => `${fmt(value, 2)} V` },
    );
    line(context, graphArea.x, toY(0), graphArea.x + graphArea.width, toY(0), palette.axis, 1.5);
    path(context, state.history, toX, toY, palette.orange, 2);
  };

  const angleFromPointer = (x: number, y: number, view: CoilView) => {
    const [cx, cy] = endOnCentre(view);

    return wrapAngle(Math.atan2(-(y - cy), x - cx));
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const view = endOnView.current;
    if (!view || event.button !== 0) return;

    const { x, y } = pointerInCanvas(event);
    const isInside = x >= view.x && x <= view.x + view.width && y >= view.y && y <= view.y + view.height;
    if (!isInside) return;

    const target = angleFromPointer(x, y, view);
    setIsRunning(false);
    setIsDragging(true);
    sim.current.angle = target;
    sim.current.targetAngle = target;
    sim.current.spin = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
    setTick((tick) => tick + 1);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const view = endOnView.current;
    if (!isDragging || !view) return;

    const { x, y } = pointerInCanvas(event);
    sim.current.targetAngle = angleFromPointer(x, y, view);
    setTick((tick) => tick + 1);
  };

  const endDrag = () => {
    if (!isDragging) return;
    sim.current.targetAngle = undefined;
    sim.current.spin = 0;
    setIsDragging(false);
  };

  return (
    <div>
      <CoilHandPanel side={handSide} thumb={handThumb} thumbLabel="Thumb: v" palmLabel="Palm: + charges pushed" />
      <SimulationCanvas
        label="3D and end-on views of a turning generator coil and an output voltage graph"
        height={{ wide: 560, narrow: 760 }}
        isPaused={!isRunning && !isDragging}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setTick((tick) => tick + 1)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <SimLegend items={GENERATOR_LEGEND} />
      <ControlBar>
        <SegmentedControl label="Connector" value={connector} options={CONNECTOR_OPTIONS} onChange={setConnector} />
        <SegmentedControl label="Hand on side" value={handSide} options={SIDE_OPTIONS} onChange={setHandSide} />
        <SliderControl label="Field strength, B" value={fieldT} text={`${fieldT.toFixed(2)} T`} min={MIN_FIELD_T} max={MAX_FIELD_T} step={0.05} onChange={setFieldT} />
        <SliderControl label="Turns, N" value={turns} text={`${turns}`} min={MIN_TURNS} max={MAX_TURNS} step={1} onChange={setTurns} />
        <SliderControl
          label="Turning speed"
          value={turnsPerSec}
          text={`${turnsPerSec.toFixed(1)} turns/s`}
          min={MIN_TURNS_PER_SEC}
          max={MAX_TURNS_PER_SEC}
          step={0.1}
          onChange={setTurnsPerSec}
        />
        <div>
          <Button size="small" variant={isRunning ? 'outlined' : 'contained'} onClick={() => setIsRunning((running) => !running)}>
            {isRunning ? 'Stop' : 'Start'}
          </Button>
        </div>
        <Readout>
          Angle to field <strong>{angleDeg}°</strong> · Coil voltage <strong>{fmt(volts.coil, 2)} V</strong> · Output voltage <strong>{fmt(volts.output, 2)} V</strong>
          <br />
          Each side: V = BvL with v the speed across the field: {turns} turns × 2 sides × {fieldT.toFixed(2)} T × {vAcross.toFixed(2)} m s⁻¹ × {LENGTH_M.toFixed(2)} m ={' '}
          <strong>{fmt(Math.abs(volts.coil), 2)} V</strong>
        </Readout>
      </ControlBar>
    </div>
  );
};
