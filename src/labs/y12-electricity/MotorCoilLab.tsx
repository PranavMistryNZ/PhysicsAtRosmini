import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear, line } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { SimLegend, type SimLegendItem } from '../../simulation/SimLegend';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import {
  advanceMotor,
  motorConnector,
  motorCurrentSign,
  sideCurrent,
  sideForce,
  sideForceNewtons,
  START_SPIN,
  turningFraction,
  type CoilSide,
  type MotorSetup,
} from './coil';
import { CoilHandPanel } from './CoilHandPanel';
import { CURRENT_IN_COLOR, CURRENT_OUT_COLOR, drawCoil3d, type CoilCircuit, drawCoilEndOn, endOnCentre, type CoilView } from './drawCoil';

const LENGTH_M = 0.1;
const MIN_FIELD_T = 0.1;
const MAX_FIELD_T = 1.0;
const MIN_AMPS = 0.5;
const MAX_AMPS = 5.0;
const MIN_TURNS = 1;
const MAX_TURNS = 50;
const DEFAULT_FIELD_T = 0.5;
const DEFAULT_AMPS = 2.0;
const DEFAULT_TURNS = 20;
const DEFAULT_FORCE_N = sideForceNewtons(DEFAULT_TURNS, DEFAULT_FIELD_T, DEFAULT_AMPS, LENGTH_M);
const WIDE_SPLIT = 0.57;
const NARROW_SPLIT = 0.54;

const SETUP_OPTIONS: readonly (readonly [MotorSetup, string])[] = [
  ['split', 'Split ring, DC supply'],
  ['slip', 'Slip rings, DC supply'],
  ['slip-ac', 'Slip rings, AC supply'],
];

const SETUP_NOTES: Record<MotorSetup, string | undefined> = {
  split: undefined,
  slip: 'Expect this coil to stop. Slip rings never reverse the current, so once a side passes the vertical its force turns the coil back: it swings and comes to rest at the vertical. To keep it turning, the current must reverse every half turn: use a split-ring commutator, or an AC supply.',
  'slip-ac': 'The AC supply reverses the current every half turn, in step with the coil, so it does the job of the commutator and the coil keeps turning. This is how an AC motor runs on slip rings.',
};

const VERTICAL_NOTES: Record<MotorSetup, string> = {
  split: 'Coil vertical: forces in line, no turning effect; the commutator reverses the current here.',
  slip: 'Coil vertical: forces in line, no turning effect; the coil stops here.',
  'slip-ac': 'Coil vertical: forces in line, no turning effect; the AC supply reverses the current here.',
};

const SIDE_OPTIONS: readonly (readonly [CoilSide, string])[] = [
  ['AB', 'Side AB'],
  ['CD', 'Side CD'],
];

const MOTOR_LEGEND: readonly SimLegendItem[] = [
  { color: CURRENT_OUT_COLOR, label: 'Current out of the page (dot)' },
  { color: CURRENT_IN_COLOR, label: 'Current into the page (cross)' },
  { color: palette.cyan, label: 'Field B' },
  { color: palette.red, label: 'Force F' },
];

const wrapAngle = (radians: number) => ((radians % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

const pointerInCanvas = (event: PointerEvent<HTMLCanvasElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();

  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
};

const motorNote = (angle: number, setup: MotorSetup) => {
  const alignment = Math.abs(Math.cos(angle));
  if (alignment >= 0.92) return 'Coil along the field: biggest turning effect.';
  if (alignment <= 0.15) return VERTICAL_NOTES[setup];
  return 'Sides AB and CD still feel the full force F = NBIL, but the turning effect shrinks as the coil nears vertical.';
};

export const MotorCoilLab = () => {
  const [isRunning, setIsRunning] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [setup, setSetup] = useState<MotorSetup>('split');
  const [handSide, setHandSide] = useState<CoilSide>('AB');
  const [fieldT, setFieldT] = useState(DEFAULT_FIELD_T);
  const [amps, setAmps] = useState(DEFAULT_AMPS);
  const [turns, setTurns] = useState(DEFAULT_TURNS);
  const [, setTick] = useState(0);

  const motor = useRef({ angle: 0, spin: 0 });
  const endOnView = useRef<CoilView | undefined>(undefined);

  const forceN = sideForceNewtons(turns, fieldT, amps, LENGTH_M);
  const { angle } = motor.current;
  const currentSign = motorCurrentSign(angle, setup);
  const turning = turningFraction(angle, currentSign);
  const angleDeg = Math.round((angle * 180) / Math.PI) % 360;
  const handThumb = sideCurrent(handSide, currentSign);
  const setupNote = SETUP_NOTES[setup];

  const advance = (seconds: number) => {
    if (!isRunning || isDragging) return;

    const current = motor.current;
    const sign = motorCurrentSign(current.angle, setup);
    const drive = turningFraction(current.angle, sign) * (forceN / DEFAULT_FORCE_N);
    motor.current = advanceMotor(current, drive, seconds);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const view3d: CoilView = isNarrow
      ? { x: 0, y: 0, width, height: height * NARROW_SPLIT }
      : { x: 0, y: 0, width: width * WIDE_SPLIT, height };
    const viewEnd: CoilView = isNarrow
      ? { x: 0, y: height * NARROW_SPLIT, width, height: height * (1 - NARROW_SPLIT) }
      : { x: width * WIDE_SPLIT, y: 0, width: width * (1 - WIDE_SPLIT), height };
    endOnView.current = viewEnd;

    if (isNarrow) line(context, 0, viewEnd.y, width, viewEnd.y, palette.grid, 1);
    else line(context, viewEnd.x, 0, viewEnd.x, height, palette.grid, 1);

    const drawAngle = motor.current.angle;
    const sign = motorCurrentSign(drawAngle, setup);
    const circuit: CoilCircuit = { kind: setup === 'slip-ac' ? 'ac' : 'dc' };
    const picture = {
      angle: drawAngle,
      connector: motorConnector(setup),
      circuit,
      isConnectorLabelled: true,
      currentSign: sign,
      sideArrows: { AB: sideForce('AB', sign), CD: sideForce('CD', sign) },
      sideArrowKind: 'force' as const,
      handSide,
    };

    drawCoil3d(context, view3d, picture);
    drawCoilEndOn(context, viewEnd, picture);
  };

  const changeSetup = (next: MotorSetup) => {
    setSetup(next);
    motor.current = { ...motor.current, spin: Math.max(motor.current.spin, START_SPIN) };
  };

  const setAngleFromPointer =(x: number, y: number, view: CoilView) => {
    const [cx, cy] = endOnCentre(view);
    motor.current = { angle: wrapAngle(Math.atan2(-(y - cy), x - cx)), spin: 0 };
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const view = endOnView.current;
    if (!view || event.button !== 0) return;

    const { x, y } = pointerInCanvas(event);
    const isInside = x >= view.x && x <= view.x + view.width && y >= view.y && y <= view.y + view.height;
    if (!isInside) return;

    setIsRunning(false);
    setIsDragging(true);
    setAngleFromPointer(x, y, view);
    event.currentTarget.setPointerCapture(event.pointerId);
    setTick((tick) => tick + 1);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const view = endOnView.current;
    if (!isDragging || !view) return;

    const { x, y } = pointerInCanvas(event);
    setAngleFromPointer(x, y, view);
    setTick((tick) => tick + 1);
  };

  const endDrag = () => {
    if (!isDragging) return;
    setIsDragging(false);
  };

  return (
    <div>
      <CoilHandPanel side={handSide} thumb={handThumb} thumbLabel="Thumb: I" palmLabel="Palm: F" />
      <SimulationCanvas
        label="3D and end-on views of a DC motor coil turning in a magnetic field"
        height={{ wide: 440, narrow: 640 }}
        isPaused={!isRunning && !isDragging}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setTick((tick) => tick + 1)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <SimLegend items={MOTOR_LEGEND} />
      <ControlBar>
        <SegmentedControl label="Connector and supply" value={setup} options={SETUP_OPTIONS} onChange={changeSetup} />
        <SegmentedControl label="Hand on side" value={handSide} options={SIDE_OPTIONS} onChange={setHandSide} />
        <SliderControl label="Field strength, B" value={fieldT} text={`${fieldT.toFixed(2)} T`} min={MIN_FIELD_T} max={MAX_FIELD_T} step={0.05} onChange={setFieldT} />
        <SliderControl label="Current, I" value={amps} text={`${amps.toFixed(1)} A`} min={MIN_AMPS} max={MAX_AMPS} step={0.5} onChange={setAmps} />
        <SliderControl label="Turns, N" value={turns} text={`${turns}`} min={MIN_TURNS} max={MAX_TURNS} step={1} onChange={setTurns} />
        <div>
          <Button
            size="small"
            variant={isRunning ? 'outlined' : 'contained'}
            onClick={() => {
              if (!isRunning) motor.current = { ...motor.current, spin: START_SPIN };
              setIsRunning((running) => !running);
            }}
          >
            {isRunning ? 'Stop' : 'Start'}
          </Button>
        </div>
        <Readout>
          Angle to field <strong>{angleDeg}°</strong> · Force per side, F = NBIL <strong>{fmt(forceN, 2)} N</strong> (L = 0.10 m, width = 0.08 m) · Turning effect{' '}
          <strong>{Math.round(Math.abs(turning) * 100)}%</strong> · Current in AB <strong>{currentSign === 1 ? 'A to B' : 'B to A'}</strong>
        </Readout>
      </ControlBar>
      <Typography component="p" sx={{ mt: 1 }}>
        {motorNote(angle, setup)}
      </Typography>
      {setupNote && (
        <Typography component="p" sx={{ mt: 1 }}>
          <strong>{setupNote}</strong>
        </Typography>
      )}
    </div>
  );
};
