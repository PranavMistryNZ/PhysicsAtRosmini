import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import { useRef, useState } from 'react';
import { Lines } from '../../../components/content/Lines';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line, path, plotFrame, type Point } from '../../../simulation/drawing';
import { eng, fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { GRAVITY, acceleration, current, gravityPower, heatPower, magneticForce, step, terminalSpeed, timeConstant, type RailsParams, type RailsState } from './railsMaths';

const RAIL_SPACING_METRES = 0.5;
/** Slope length the rod covers before it wraps back to the top, in metres. */
const TRACK_METRES = 12;
const CANVAS_HEIGHT = 300;
/** Arrow length in pixels for a force equal to the rod's weight. */
const WEIGHT_ARROW_PX = 90;
/** The v-t graph shows this many time constants at least. */
const MIN_GRAPH_TAUS = 5;
const GRAPH_HEADROOM = 1.15;
const ROD_RADIUS_PX = 9;

type Motion = RailsState & { readonly distance: number };

const REST: Motion = { time: 0, speed: 0, distance: 0 };

const drawSlope = (context: CanvasRenderingContext2D, area: { width: number; height: number }, params: RailsParams, motion: Motion) => {
  const { width, height } = area;
  const { theta, kilograms } = params;
  const baseY = height - 30;
  const run = Math.min(width - 40, (height - 80) / Math.tan(theta));
  const rise = run * Math.tan(theta);
  const top: Point = [20, baseY - rise];
  const bottom: Point = [20 + run, baseY];

  line(context, ...top, ...bottom, palette.grey, 3);
  line(context, ...bottom, 20, baseY, palette.axis, 1.5);
  drawRichText(context, 'θ', bottom[0] - 34, baseY - 6, palette.muted, 12);

  const along: Point = [Math.cos(theta), Math.sin(theta)];
  const fraction = 0.08 + 0.84 * ((motion.distance / TRACK_METRES) % 1);
  const surface: Point = [top[0] + (bottom[0] - top[0]) * fraction, top[1] + (bottom[1] - top[1]) * fraction];
  const centre: Point = [surface[0] + along[1] * ROD_RADIUS_PX, surface[1] - along[0] * ROD_RADIUS_PX];

  context.fillStyle = palette.orange;
  context.beginPath();
  context.arc(...centre, ROD_RADIUS_PX, 0, 2 * Math.PI);
  context.fill();

  const pxPerNewton = WEIGHT_ARROW_PX / (kilograms * GRAVITY);
  const gravityPx = kilograms * GRAVITY * Math.sin(theta) * pxPerNewton;
  const magneticPx = magneticForce(params, motion.speed) * pxPerNewton;
  arrow(context, ...centre, centre[0] + along[0] * gravityPx, centre[1] + along[1] * gravityPx, palette.green);
  arrow(context, ...centre, centre[0] - along[0] * magneticPx, centre[1] - along[1] * magneticPx, palette.red);

  drawRichText(context, 'mg sin θ', centre[0] + along[0] * gravityPx + 6, centre[1] + along[1] * gravityPx + 14, palette.green, 11);
  drawRichText(context, 'F_B', centre[0] - along[0] * magneticPx - 8, centre[1] - along[1] * magneticPx - 8, palette.red, 11);
};

const drawGraph = (context: CanvasRenderingContext2D, area: { x: number; width: number; height: number }, params: RailsParams, history: readonly Point[], time: number) => {
  const terminal = terminalSpeed(params);
  const xMax = Math.max(MIN_GRAPH_TAUS * timeConstant(params), time);
  const { toX, toY } = plotFrame(
    context,
    { x: area.x + 36, y: 24, width: area.width - 56, height: area.height - 60 },
    { xMin: 0, xMax, yMin: 0, yMax: terminal * GRAPH_HEADROOM },
    { y: 'v (m/s)', x: 't (s)', formatY: (value) => fmt(value, 2), formatX: (value) => fmt(value, 2) },
  );

  line(context, toX(0), toY(terminal), toX(xMax), toY(terminal), palette.yellow, 1.5, [6, 5]);
  drawRichText(context, 'v_t', toX(xMax) - 4, toY(terminal) - 6, palette.yellow, 11, 'right');
  path(context, history, toX, toY, palette.cyan);
};

export const RailsSim = () => {
  const [degrees, setDegrees] = useState(30);
  const [tesla, setTesla] = useState(0.8);
  const [ohms, setOhms] = useState(2);
  const [kilograms, setKilograms] = useState(0.3);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const motion = useRef<Motion>(REST);
  const history = useRef<Point[]>([[0, 0]]);
  const [speed, setSpeed] = useState(0);

  const params: RailsParams = { theta: (degrees * Math.PI) / 180, field: isFlipped ? -tesla : tesla, ohms, kilograms, metres: RAIL_SPACING_METRES };
  const terminal = terminalSpeed(params);
  const isAtTerminal = speed >= 0.99 * terminal;

  const readoutLines = [
    `$v$ = **${eng(speed, 'm/s')}**, $a$ = **${eng(acceleration(params, speed), 'm/s$^2$')}**, $I$ = **${eng(current(params, speed), 'A')}**, terminal speed $v_t$ = **${eng(terminal, 'm/s')}**`,
    `Gravity power $mgv\\sin\\theta$ = **${eng(gravityPower(params, speed), 'W')}**, heat power $I^2R$ = **${eng(heatPower(params, speed), 'W')}**${isAtTerminal ? ' (equal: no more speeding up)' : ''}`,
  ];

  const advance = (seconds: number) => {
    const next = step(motion.current, params, seconds);
    motion.current = { ...next, distance: motion.current.distance + ((motion.current.speed + next.speed) / 2) * seconds };
    history.current.push([next.time, next.speed]);
  };

  const reset = () => {
    motion.current = REST;
    history.current = [[0, 0]];
    setSpeed(0);
    setIsRunning(false);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const half = width / 2;
    drawSlope(context, { width: half, height }, params, motion.current);
    drawGraph(context, { x: half, width: half, height }, params, history.current, motion.current.time);
  };

  return (
    <div>
      <SimulationCanvas
        label="A rod sliding down inclined rails through a magnetic field, with its weight and magnetic force arrows, and a graph of its speed against time levelling off at terminal speed."
        height={{ wide: CANVAS_HEIGHT, narrow: CANVAS_HEIGHT }}
        isPaused={!isRunning}
        onAdvance={advance}
        onDraw={draw}
        onReadout={() => setSpeed(motion.current.speed)}
      />
      <ControlBar>
        <SliderControl label="Slope angle, $\theta$" value={degrees} text={`${degrees}°`} min={5} max={60} step={1} onChange={setDegrees} />
        <SliderControl label="Field, $B$" value={tesla} text={`${tesla.toFixed(2)} T`} min={0.2} max={2} step={0.05} onChange={setTesla} />
        <SliderControl label="Resistance, $R$" value={ohms} text={`${ohms.toFixed(1)} Ω`} min={0.5} max={10} step={0.5} onChange={setOhms} />
        <SliderControl label="Rod mass, $m$"value={kilograms} text={`${kilograms.toFixed(2)} kg`} min={0.05} max={1} step={0.05} onChange={setKilograms} />
        <FormControlLabel control={<Switch checked={isFlipped} onChange={(event) => setIsFlipped(event.target.checked)} />} label="Flip field direction" />
        <div>
          <Button variant="contained" size="small" sx={{ mr: 1 }} onClick={() => setIsRunning(!isRunning)}>
            {isRunning ? 'Pause' : 'Start'}
          </Button>
          <Button variant="outlined" size="small" onClick={reset}>
            Reset
          </Button>
        </div>
        <Readout>
          <Lines lines={readoutLines} />
        </Readout>
      </ControlBar>
    </div>
  );
};
