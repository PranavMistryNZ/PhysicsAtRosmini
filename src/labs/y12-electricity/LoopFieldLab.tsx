import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../simulation/controls';
import { arrow, clear, line, path, plotFrame, type Point } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { texNumber } from '../../simulation/texNumber';
import { fieldSymbols } from './fieldSymbols';
import { FIELD_END, FIELD_START, LOOP_WIDTH, MAX_FIELD_T, MAX_LENGTH_M, MAX_POSITION, MAX_SPEED, MIN_FIELD_T, MIN_LENGTH_M, MIN_SPEED, START_POSITION, loopReadings } from './loopField';
import { FIELD_DIRECTION_OPTIONS } from './slidingRod';

const WINDOW_SECONDS = 10;
const MILLI = 1000;
const GRAPH_LEFT_PX = 56;
const GRAPH_RIGHT_MARGIN_PX = 16;
const GRAPH_BOTTOM_MARGIN_PX = 22;
const MIN_GRAPH_MILLIVOLTS = 5;
const GRAPH_HEADROOM = 1.2;
const MOVING_SPEED = 0.005;

type Simulation = {
  position: number;
  speed: number;
  isRunning: boolean;
  isDragging: boolean;
  lastPosition: number;
  seconds: number;
  history: Point[];
};

const restingSimulation = (): Simulation => ({ position: START_POSITION, speed: 0, isRunning: false, isDragging: false, lastPosition: START_POSITION, seconds: 0, history: [] });

export const LoopFieldLab = () => {
  const [isFieldIntoPage, setIsFieldIntoPage] = useState(true);
  const [fieldT, setFieldT] = useState(0.5);
  const [moveSpeed, setMoveSpeed] = useState(0.12);
  const [lengthM, setLengthM] = useState(0.12);
  const [, setTick] = useState(0);
  const simulation = useRef<Simulation>(restingSimulation());
  const canvasWidth = useRef(900);
  const height = useRef(520);

  const sim = simulation.current;
  const { volts, amps, force, state, isAnticlockwise } = loopReadings(sim.position, sim.speed, fieldT, lengthM, isFieldIntoPage);
  const hasVoltage = Math.abs(volts) > 1e-6;
  const millivolts = Math.abs(volts) * MILLI;
  const turnWords = isAnticlockwise ? 'anticlockwise' : 'clockwise';

  const advance = (dt: number) => {
    const current = simulation.current;
    if (current.isRunning) {
      current.speed = moveSpeed;
      current.position += current.speed * dt;
      if (current.position >= MAX_POSITION) {
        current.position = MAX_POSITION;
        current.isRunning = false;
      }
    } else {
      current.speed = current.isDragging ? current.speed * 0.6 + ((current.position - current.lastPosition) / dt) * 0.4 : 0;
    }
    current.lastPosition = current.position;

    if (!current.isRunning && !current.isDragging && current.history.length === 0) return;

    const { volts: nowVolts } = loopReadings(current.position, current.speed, fieldT, lengthM, isFieldIntoPage);
    current.seconds += dt;
    current.history.push([current.seconds, nowVolts * MILLI]);
    while (current.history.length > 0 && (current.history[0]?.[0] ?? current.seconds) < current.seconds - WINDOW_SECONDS) current.history.shift();
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    canvasWidth.current = width;
    const isNarrow = width < NARROW_WIDTH_PX;
    const current = simulation.current;
    const fieldHeight = isNarrow ? height * 0.5 : height * 0.56;
    const middleY = fieldHeight / 2 + 10;
    const fieldLeft = FIELD_START * width;
    const fieldRight = FIELD_END * width;

    context.fillStyle = palette.frameBorder;
    context.globalAlpha = 0.35;
    context.fillRect(fieldLeft, 24, fieldRight - fieldLeft, fieldHeight - 24);
    context.globalAlpha = 1;
    fieldSymbols(context, fieldLeft, 24, fieldRight, fieldHeight, isFieldIntoPage, 34);
    drawRichText(context, isFieldIntoPage ? 'FIELD INTO THE PAGE ⊗' : 'FIELD OUT OF THE PAGE ⊙', (fieldLeft + fieldRight) / 2, 44, palette.ink, 12, 'center');

    const loopLeft = current.position * width;
    const loopWidth = LOOP_WIDTH * width;
    const loopHeight = lengthM * width * (isNarrow ? 0.9 : 1);
    const loopTop = middleY - loopHeight / 2;
    context.strokeStyle = palette.ink;
    context.lineWidth = 4;
    context.strokeRect(loopLeft, loopTop, loopWidth, loopHeight);

    const loopMiddleX = loopLeft + loopWidth / 2;
    if (hasVoltage) {
      const turn = isAnticlockwise ? 1 : -1;
      const reach = 14;
      arrow(context, loopMiddleX + turn * reach, loopTop, loopMiddleX - turn * reach, loopTop, palette.orange, 2.5, 8);
      arrow(context, loopLeft, middleY - turn * reach, loopLeft, middleY + turn * reach, palette.orange, 2.5, 8);
      arrow(context, loopMiddleX - turn * reach, loopTop + loopHeight, loopMiddleX + turn * reach, loopTop + loopHeight, palette.orange, 2.5, 8);
      arrow(context, loopLeft + loopWidth, middleY + turn * reach, loopLeft + loopWidth, middleY - turn * reach, palette.orange, 2.5, 8);

      const against = current.speed > 0 ? -1 : 1;
      const forceLength = Math.min(70, Math.max(18, force * 4000));
      arrow(context, loopMiddleX, middleY, loopMiddleX + against * forceLength, middleY, palette.red, 3.5, 10);
      drawRichText(context, 'F opposes the motion', loopMiddleX, middleY + 22, palette.red, 11, 'center');
    }
    if (Math.abs(current.speed) > MOVING_SPEED) {
      const along = current.speed > 0 ? 1 : -1;
      arrow(context, loopMiddleX, loopTop - 16, loopMiddleX + along * 44, loopTop - 16, palette.yellow, 3, 9);
      drawRichText(context, 'v', loopMiddleX + along * 22, loopTop - 24, palette.yellow, 12, 'center');
    }
    drawRichText(context, state, 8, 18, palette.ink, 12);
    drawRichText(context, 'drag the loop through the field, or press Move', width / 2, fieldHeight + 14, palette.muted, 11, 'center');

    const area = { x: GRAPH_LEFT_PX, y: fieldHeight + 30, width: width - GRAPH_LEFT_PX - GRAPH_RIGHT_MARGIN_PX, height: height - GRAPH_BOTTOM_MARGIN_PX - fieldHeight - 30 };
    const largestMillivolts = Math.max(fieldT * lengthM * moveSpeed * MILLI, ...current.history.map(([, value]) => Math.abs(value)));
    const limit = Math.max(MIN_GRAPH_MILLIVOLTS, largestMillivolts * GRAPH_HEADROOM);
    const lastSecond = Math.max(current.seconds, WINDOW_SECONDS);
    const { toX, toY } = plotFrame(context, area, { xMin: lastSecond - WINDOW_SECONDS, xMax: lastSecond, yMin: -limit, yMax: limit }, { y: 'induced voltage (mV)', x: 'time →', formatY: (value) => fmt(value, 2) });
    line(context, area.x, toY(0), area.x + area.width, toY(0), palette.axis, 1.5);
    path(context, current.history, toX, toY, palette.orange, 2);
  };

  const hasLoopAt = (x: number, y: number) => {
    const width = canvasWidth.current;
    const left = simulation.current.position * width;
    const isNarrow = width < NARROW_WIDTH_PX;
    const halfHeight = (lengthM * width * (isNarrow ? 0.9 : 1)) / 2;
    const middleY = (isNarrow ? 0.25 : 0.28) * height.current + 10;

    return x >= left && x <= left + LOOP_WIDTH * width && Math.abs(y - middleY) <= halfHeight + 6;
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const { offsetX, offsetY } = event.nativeEvent;
    if (!hasLoopAt(offsetX, offsetY)) return;

    simulation.current.isRunning = false;
    simulation.current.isDragging = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!simulation.current.isDragging) return;

    simulation.current.position = Math.min(MAX_POSITION, Math.max(0, event.nativeEvent.offsetX / canvasWidth.current - LOOP_WIDTH / 2));
  };

  const stopDragging = () => {
    simulation.current.isDragging = false;
  };

  const isCutting = state === 'ENTERING' || state === 'LEAVING';
  const notes = {
    cutting: `Only one vertical side of the loop is cutting field lines, so $V = BvL = B \\times v \\times L = ${texNumber(millivolts)}\\,\\mathrm{mV}$. The loop is a complete circuit, so a current flows (${turnWords}). That current feels a force $F = BIL$ which opposes the motion: you must do work to keep the loop moving, and that work becomes electrical energy.`,
    inside:
      'Both vertical sides are cutting field lines. Each has the same induced voltage, but they push current in opposite directions round the loop, so they cancel: no net voltage, no current and no force. (The amount of field through the loop is not changing.)',
    outside: 'The loop is outside the field. No field lines are being cut, so there is no induced voltage.',
  };
  const note = isCutting ? notes.cutting : state === 'FULLY INSIDE' ? notes.inside : notes.outside;

  return (
    <div>
      <SimulationCanvas
        label="A wire loop that can be dragged through a region of magnetic field, with a graph of the induced voltage"
        height={{ wide: 520, narrow: 480 }}
        onDraw={(frame) => {
          height.current = frame.height;
          draw(frame);
        }}
        onAdvance={advance}
        onReadout={() => setTick((tick) => tick + 1)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
      />
      <ControlBar>
        <SelectControl label="Field direction" value={isFieldIntoPage ? 'in' : 'out'} options={FIELD_DIRECTION_OPTIONS} onChange={(next) => setIsFieldIntoPage(next === 'in')} />
        <SliderControl label="Field strength, B" value={fieldT} text={`${fieldT.toFixed(2)} T`} min={MIN_FIELD_T} max={MAX_FIELD_T} step={0.05} onChange={setFieldT} />
        <SliderControl label="Speed when you press Move, v" value={moveSpeed} text={`${moveSpeed.toFixed(2)} m s⁻¹`} min={MIN_SPEED} max={MAX_SPEED} step={0.01} onChange={setMoveSpeed} />
        <SliderControl label="Height of the loop in the field, L" value={lengthM} text={`${lengthM.toFixed(2)} m`} min={MIN_LENGTH_M} max={MAX_LENGTH_M} step={0.01} onChange={setLengthM} />
        <Button
          size="small"
          variant="contained"
          onClick={() => {
            simulation.current = { ...restingSimulation(), isRunning: true };
          }}
        >
          MOVE
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={() => {
            simulation.current = restingSimulation();
          }}
        >
          Reset
        </Button>
        <Readout>
          Induced voltage, BvL <strong>{fmt(millivolts)} mV</strong> · Induced current (2 Ω loop){' '}
          <strong>{hasVoltage ? `${fmt(Math.abs(amps) * MILLI)} mA ${turnWords}` : '0 mA'}</strong> · Magnetic force on the loop{' '}
          <strong>{hasVoltage ? `${fmt(force, 2)} N, against the motion` : '0 N'}</strong> · Where is the loop? <strong>{state}</strong>
        </Readout>
      </ControlBar>
      <Typography component="p" sx={{ mt: 1 }}>
        <MathText>{note}</MathText>
      </Typography>
    </div>
  );
};
