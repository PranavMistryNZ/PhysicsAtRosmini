import { useRef, useState } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line, path, plotFrame } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { REST_KHZ, batTrace, batWorking, swingOffset, swingPeriod, swingVelocity, type BatCall } from './batSwingMaths';

const CALL_OPTIONS = [
  ['fixed', 'Fixed pitch'],
  ['lowers', 'Lowers its call'],
] as const;

const CALL_COLOUR = palette.orange;
const ECHO_COLOUR = palette.cyan;
const LEGEND = [
  { color: CALL_COLOUR, label: 'Call the bat sends' },
  { color: ECHO_COLOUR, label: 'Echo the bat hears' },
];

const LONGEST_ROPE_M = 3;
const PLAN_SHARE = 0.5;
const PIVOT_Y = 24;
const WALL_MARGIN = 30;
const GRAPH_LEFT = 56;
const PERIODS_SHOWN = 2;
const TRACE_SAMPLES = 240;
const SPAN_SHARE = 0.03;
const VELOCITY_ARROW_PX_PER_MS = 12;

type Swing = { readonly length: number; readonly amplitude: number; readonly call: BatCall };

const drawBat = (context: CanvasRenderingContext2D, x: number, y: number) => {
  context.fillStyle = palette.violet;
  context.beginPath();
  context.ellipse(x, y, 7, 11, 0, 0, 2 * Math.PI);
  context.fill();

  for (const side of [-1, 1]) {
    context.beginPath();
    context.moveTo(x + side * 5, y - 6);
    context.lineTo(x + side * 26, y - 14);
    context.lineTo(x + side * 20, y);
    context.lineTo(x + side * 12, y + 6);
    context.closePath();
    context.fill();

    context.beginPath();
    context.moveTo(x + side * 2, y - 9);
    context.lineTo(x + side * 6, y - 18);
    context.lineTo(x + side * 7, y - 8);
    context.closePath();
    context.fill();
  }
};

const drawPlan = (context: CanvasRenderingContext2D, width: number, planHeight: number, { length, amplitude }: Swing, seconds: number) => {
  const pixelsPerMetre = (planHeight - PIVOT_Y - 40) / LONGEST_ROPE_M;
  const pivotX = width * 0.4;
  const offset = swingOffset(length, amplitude, seconds);
  const batX = pivotX + offset * pixelsPerMetre;
  const batY = PIVOT_Y + Math.sqrt(length * length - offset * offset) * pixelsPerMetre;
  const wallX = width - WALL_MARGIN;

  context.fillStyle = palette.grid;
  context.fillRect(wallX, 8, 10, planHeight - 16);
  drawRichText(context, 'wall', wallX + 5, planHeight - 2, palette.muted, 12, 'center');

  line(context, pivotX - 24, PIVOT_Y, pivotX + 24, PIVOT_Y, palette.axis, 3);
  line(context, pivotX, PIVOT_Y, batX, batY, palette.muted, 2);
  drawBat(context, batX, batY + 12);
  arrow(context, batX, batY + 40, batX + swingVelocity(length, amplitude, seconds) * VELOCITY_ARROW_PX_PER_MS, batY + 40, palette.green);
};

const drawSwing = ({ context, width, height }: CanvasFrame, swing: Swing, seconds: number) => {
  clear(context, width, height);

  const planHeight = height * PLAN_SHARE;
  drawPlan(context, width, planHeight, swing, seconds);

  const windowSeconds = PERIODS_SHOWN * swingPeriod(swing.length);
  const span = REST_KHZ * SPAN_SHARE;
  const area = { x: GRAPH_LEFT, y: planHeight + 16, width: width - GRAPH_LEFT - 20, height: height - planHeight - 44 };
  const range = { xMin: seconds - windowSeconds, xMax: seconds, yMin: REST_KHZ - span, yMax: REST_KHZ + span };
  const { toX, toY } = plotFrame(context, area, range, { y: 'frequency (kHz)', x: 'time', formatY: (value) => fixed(value, 1) });

  line(context, area.x, toY(REST_KHZ), area.x + area.width, toY(REST_KHZ), palette.muted, 1, [5, 5]);
  drawRichText(context, `f0 = ${REST_KHZ} kHz`, area.x + area.width - 4, toY(REST_KHZ) - 4, palette.muted, 11, 'right');

  const trace = batTrace(swing.call, swing.length, swing.amplitude, range.xMin, seconds, TRACE_SAMPLES);
  path(context, trace.call, toX, toY, CALL_COLOUR);
  path(context, trace.echo, toX, toY, ECHO_COLOUR);
};

export const BatSwingSim = () => {
  const [length, setLength] = useState(2);
  const [amplitude, setAmplitude] = useState(0.6);
  const [call, setCall] = useState<BatCall>('fixed');
  const [shownTime, setShownTime] = useState(0);
  const seconds = useRef(0);
  const swing: Swing = { length, amplitude, call };

  return (
    <div>
      <SimulationCanvas
        label="A bat swinging on a rope towards and away from a wall, above a graph of the pitch of its call and of the echo it hears"
        height={{ wide: 440, narrow: 440 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onReadout={() => setShownTime(seconds.current)}
        onDraw={(frame) => drawSwing(frame, swing, seconds.current)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SegmentedControl label="Bat's call" value={call} options={CALL_OPTIONS} onChange={setCall} />
        <SliderControl label="Rope length, L" value={length} text={`${fixed(length, 1)} m`} min={1} max={3} step={0.1} onChange={setLength} />
        <SliderControl label="Swing amplitude, A" value={amplitude} text={`${fixed(amplitude, 1)} m`} min={0.2} max={1} step={0.1} onChange={setAmplitude} />
        <WorkingSteps steps={batWorking(call, swingVelocity(length, amplitude, shownTime))} />
      </ControlBar>
    </div>
  );
};
