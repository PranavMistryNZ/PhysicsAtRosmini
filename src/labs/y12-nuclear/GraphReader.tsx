import Button from '@mui/material/Button';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { GRAPH_HALF_LIVES, amountLeft, graphTimeLimit, halfLivesElapsed } from './physics';
import { drawGrip } from '../../simulation/grip';
import { isAtEnd, played, withHalfLife, withTime, type GraphMarker } from './graphMarker';

const DEFAULT_START = 800;
const DEFAULT_HALF_LIFE_H = 4;
const PLOT = { left: 56, right: 18, top: 18, bottom: 40 };
const CURVE_STEPS = 200;
const NOTE = '$N = N_{0}\\left(\\tfrac{1}{2}\\right)^{n}$ where $n = \\frac{t}{\\tau}$. Half-life is an average, so the curve is smooth for a large sample but a small sample would show random jumps.';

export const GraphReader = () => {
  const [start, setStart] = useState(DEFAULT_START);
  const [marker, setMarker] = useState<GraphMarker>({ time: 0, halfLife: DEFAULT_HALF_LIFE_H });
  const [isPlaying, setIsPlaying] = useState(false);
  const live = useRef(marker);
  const plotWidth = useRef({ left: PLOT.left, width: 1 });
  const isDragging = useRef(false);

  const update = (next: GraphMarker) => {
    live.current = next;
    setMarker(next);
  };

  const moveTo = (event: PointerEvent<HTMLCanvasElement>) => {
    const { left, width } = plotWidth.current;
    const fraction = Math.min(1, Math.max(0, (event.nativeEvent.offsetX - left) / width));
    setIsPlaying(false);
    update(withTime(live.current, fraction * graphTimeLimit(live.current.halfLife)));
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const { left, width } = plotWidth.current;
    if (event.nativeEvent.offsetX < left || event.nativeEvent.offsetX > left + width) return;
    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTo(event);
  };

  const stopDragging = () => {
    isDragging.current = false;
  };

  const play = () => {
    if (isAtEnd(live.current)) update(withTime(live.current, 0));
    setIsPlaying((current) => !current);
  };

  const reset = () => {
    setIsPlaying(false);
    update(withTime(live.current, 0));
  };

  const advance = (dt: number) => {
    live.current = played(live.current, dt);
  };

  const publish = () => {
    setMarker(live.current);
    if (isAtEnd(live.current)) setIsPlaying(false);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const { time, halfLife } = live.current;
    const duration = graphTimeLimit(halfLife);
    const left = PLOT.left;
    const right = width - PLOT.right;
    const top = PLOT.top;
    const bottom = height - PLOT.bottom;
    plotWidth.current = { left, width: right - left };
    const toX = (t: number) => left + (t / duration) * (right - left);
    const toY = (count: number) => bottom - (count / start) * (bottom - top);

    context.strokeStyle = palette.grid;
    context.lineWidth = 1;
    context.beginPath();
    for (let step = 1; step <= GRAPH_HALF_LIVES; step++) {
      context.moveTo(toX(step * halfLife), top);
      context.lineTo(toX(step * halfLife), bottom);
    }
    for (let step = 1; step <= GRAPH_HALF_LIVES - 1; step++) {
      context.moveTo(left, toY(start / 2 ** step));
      context.lineTo(right, toY(start / 2 ** step));
    }
    context.stroke();

    context.strokeStyle = palette.axis;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(left, top);
    context.lineTo(left, bottom);
    context.lineTo(right, bottom);
    context.stroke();
    for (let step = 1; step <= GRAPH_HALF_LIVES; step++) drawRichText(context, `${step}τ`, toX(step * halfLife), bottom + 16, palette.muted, 10, 'center', 'alphabetic');
    drawRichText(context, 'time (h)', right, bottom + 30, palette.muted, 10, 'right', 'alphabetic');
    drawRichText(context, String(start), left - 6, toY(start) + 4, palette.muted, 10, 'right', 'alphabetic');

    context.strokeStyle = palette.cyan;
    context.lineWidth = 2.6;
    context.beginPath();
    for (let step = 0; step <= CURVE_STEPS; step++) {
      const t = (duration * step) / CURVE_STEPS;
      if (step) context.lineTo(toX(t), toY(amountLeft(start, t, halfLife)));
      else context.moveTo(toX(t), toY(amountLeft(start, t, halfLife)));
    }
    context.stroke();

    const count = amountLeft(start, time, halfLife);
    context.setLineDash([5, 5]);
    context.strokeStyle = palette.orange;
    context.lineWidth = 1.4;
    context.beginPath();
    context.moveTo(toX(time), bottom);
    context.lineTo(toX(time), toY(count));
    context.lineTo(left, toY(count));
    context.stroke();
    context.setLineDash([]);
    drawGrip(context, toX(time), toY(count));
    drawRichText(context, 'drag along the time axis or press Play', left + 8, top + 14, palette.muted, 10, 'left', 'alphabetic');
  };

  const count = amountLeft(start, marker.time, marker.halfLife);

  return (
    <div>
      <SimulationCanvas
        label="A decay curve of count against time with a draggable marker"
        height={{ wide: 420, narrow: 340 }}
        isPaused={!isPlaying}
        onDraw={draw}
        onAdvance={advance}
        onReadout={publish}
        onPointerDown={onPointerDown}
        onPointerMove={(event) => isDragging.current && moveTo(event)}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
      />
      <ControlBar>
        <SliderControl label="Starting count, N₀" value={start} text={String(start)} min={50} max={1000} step={50} onChange={setStart} />
        <SliderControl
          label="Half-life, τ"
          value={marker.halfLife}
          text={`${marker.halfLife} h`}
          min={1}
          max={12}
          step={1}
          onChange={(halfLife) => update(withHalfLife(live.current, halfLife))}
        />
        <Button size="small" variant="contained" aria-pressed={isPlaying} onClick={play}>
          {isPlaying ? 'Pause' : 'Play'}
        </Button>
        <Button size="small" variant="outlined" onClick={reset}>
          Reset
        </Button>
        <Readout>
          Time <strong>{fmt(marker.time)} h</strong> · Half-lives elapsed, n <strong>{fmt(halfLivesElapsed(marker.time, marker.halfLife))}</strong> · Count remaining, N{' '}
          <strong>{fmt(count)}</strong> · Share left <strong>{Math.round((100 * count) / start)}%</strong>
          <br />
          <MathText>{NOTE}</MathText>
        </Readout>
      </ControlBar>
    </div>
  );
};
