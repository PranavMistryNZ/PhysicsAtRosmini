import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { fmt } from '../../simulation/format';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { HISTORY_INTERVAL_S, MAX_HALF_LIFE_S, MAX_NUCLEI, MIN_HALF_LIFE_S, MIN_NUCLEI, countAlive, decayStep, labDuration } from './halfLife';
import { amountLeft, halfLivesElapsed } from './physics';

const DEFAULT_HALF_LIFE_S = 5;
const DEFAULT_NUCLEI = 400;
const HALF_LIFE_MARKS = 3;
const TIME_GRID_LINES = 6;
const COUNT_GRID_LINES = 4;
const CURVE_STEPS = 120;
const NARROW_GRAPH_LEFT = 50;

type Run = { alive: boolean[]; history: [number, number][]; seconds: number };

const newRun = (nuclei: number): Run => ({ alive: Array.from({ length: nuclei }, () => true), history: [[0, nuclei]], seconds: 0 });

export const HalfLifeLab = () => {
  const [halfLife, setHalfLife] = useState(DEFAULT_HALF_LIFE_S);
  const [nuclei, setNuclei] = useState(DEFAULT_NUCLEI);
  const [isRunning, setIsRunning] = useState(false);
  const [readout, setReadout] = useState({ seconds: 0, left: DEFAULT_NUCLEI });
  const run = useRef(newRun(DEFAULT_NUCLEI));

  const publish = () => setReadout({ seconds: run.current.seconds, left: countAlive(run.current.alive) });

  const restart = (nextNuclei: number) => {
    run.current = newRun(nextNuclei);
    setIsRunning(false);
    setReadout({ seconds: 0, left: nextNuclei });
  };

  const advance = (dt: number) => {
    const state = run.current;
    const limit = labDuration(halfLife);
    if (state.seconds >= limit) return;

    state.seconds += dt;
    decayStep(state.alive, halfLife, dt);

    const lastTime = state.history.at(-1)?.[0] ?? 0;
    if (state.seconds - lastTime >= HISTORY_INTERVAL_S) state.history.push([state.seconds, countAlive(state.alive)]);
    if (state.seconds >= limit) setIsRunning(false);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const { alive, history } = run.current;
    const total = alive.length;
    const duration = labDuration(halfLife);
    const isNarrow = width < NARROW_WIDTH_PX;
    const gridWidth = isNarrow ? width - 20 : width * 0.38;
    const gridHeight = isNarrow ? height * 0.42 : height - 30;
    const columns = Math.ceil(Math.sqrt(total * (gridWidth / gridHeight)));
    const rows = Math.ceil(total / columns);
    const cell = Math.min(gridWidth / columns, gridHeight / rows);

    alive.forEach((isAlive, index) => {
      context.fillStyle = isAlive ? palette.orange : palette.grid;
      context.beginPath();
      context.arc(12 + (index % columns) * cell + cell / 2, 16 + Math.floor(index / columns) * cell + cell / 2, Math.max(1.5, cell * 0.36), 0, Math.PI * 2);
      context.fill();
    });

    const left = isNarrow ? NARROW_GRAPH_LEFT : width * 0.46;
    const right = width - 16;
    const top = isNarrow ? height * 0.5 : 26;
    const bottom = height - 36;
    const toX = (time: number) => left + (time / duration) * (right - left);
    const toY = (count: number) => bottom - (count / total) * (bottom - top);

    context.strokeStyle = palette.grid;
    context.lineWidth = 1;
    context.beginPath();
    for (let step = 0; step <= TIME_GRID_LINES; step++) {
      context.moveTo(toX(step * halfLife), top);
      context.lineTo(toX(step * halfLife), bottom);
      drawRichText(context, String(step * halfLife), toX(step * halfLife), bottom + 14, palette.muted, 10, 'center', 'alphabetic');
    }
    for (let step = 0; step <= COUNT_GRID_LINES; step++) {
      const count = (total * step) / COUNT_GRID_LINES;
      context.moveTo(left, toY(count));
      context.lineTo(right, toY(count));
      drawRichText(context, String(Math.round(count)), left - 6, toY(count) + 4, palette.muted, 10, 'right', 'alphabetic');
    }
    context.stroke();

    context.strokeStyle = palette.axis;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(left, top);
    context.lineTo(left, bottom);
    context.lineTo(right, bottom);
    context.stroke();
    drawRichText(context, 'time (s)', right, bottom + 28, palette.ink, 11, 'right', 'alphabetic');
    drawRichText(context, 'nuclei left', left + 6, top + 12, palette.ink, 11, 'left', 'alphabetic');

    context.strokeStyle = palette.muted;
    context.setLineDash([5, 5]);
    context.lineWidth = 1.5;
    context.beginPath();
    for (let step = 0; step <= CURVE_STEPS; step++) {
      const time = (duration * step) / CURVE_STEPS;
      const y = toY(amountLeft(total, time, halfLife));
      if (step) context.lineTo(toX(time), y);
      else context.moveTo(toX(time), y);
    }
    context.stroke();
    context.setLineDash([]);

    context.strokeStyle = palette.orange;
    context.lineWidth = 2.2;
    context.beginPath();
    history.forEach(([time, count], index) => (index ? context.lineTo(toX(time), toY(count)) : context.moveTo(toX(time), toY(count))));
    context.stroke();

    context.strokeStyle = palette.yellow;
    context.lineWidth = 1.2;
    context.setLineDash([2, 3]);
    for (let mark = 1; mark <= HALF_LIFE_MARKS; mark++) {
      const y = toY(total / 2 ** mark);
      context.beginPath();
      context.moveTo(left, y);
      context.lineTo(toX(mark * halfLife), y);
      context.lineTo(toX(mark * halfLife), bottom);
      context.stroke();
    }
    context.setLineDash([]);
    drawRichText(context, 'dashed: ideal curve · yellow guides: each half-life', left + 6, top + 26, palette.muted, 10, 'left', 'alphabetic');
  };

  const halfLives = halfLivesElapsed(readout.seconds, halfLife);

  return (
    <div>
      <SimulationCanvas
        label="A grid of nuclei decaying beside a graph of the number left against time"
        height={{ wide: 400, narrow: 520 }}
        isPaused={!isRunning}
        onDraw={draw}
        onAdvance={advance}
        onReadout={publish}
      />
      <ControlBar>
        <SliderControl
          label="Half-life"
          value={halfLife}
          text={`${halfLife} s`}
          min={MIN_HALF_LIFE_S}
          max={MAX_HALF_LIFE_S}
          step={1}
          onChange={(next) => {
            setHalfLife(next);
            restart(nuclei);
          }}
        />
        <SliderControl
          label="Number of nuclei to start with"
          value={nuclei}
          text={String(nuclei)}
          min={MIN_NUCLEI}
          max={MAX_NUCLEI}
          step={100}
          onChange={(next) => {
            setNuclei(next);
            restart(next);
          }}
        />
        <Button size="small" variant="contained" onClick={() => setIsRunning((current) => !current)}>
          {isRunning ? 'PAUSE' : 'START'}
        </Button>
        <Button size="small" variant="outlined" onClick={() => restart(nuclei)}>
          Reset
        </Button>
        <Readout>
          Time <strong>{readout.seconds.toFixed(1)} s</strong> · Nuclei left <strong>{readout.left}</strong> · Half-lives passed <strong>{halfLives.toFixed(2)}</strong> · Expected{' '}
          <strong>{fmt(Math.round(amountLeft(nuclei, readout.seconds, halfLife)))}</strong>
        </Readout>
      </ControlBar>
      <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 1 }}>
        With fewer nuclei the curve is more ragged: randomness shows more in small samples. Real samples contain billions of billions of nuclei, so they follow the curve exactly.
      </Typography>
    </div>
  );
};
