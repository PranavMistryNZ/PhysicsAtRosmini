import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useReducer, useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame } from '../../../simulation/drawing';
import { eng, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { FLUX_PRESETS, GRAPH_SECONDS, emfAt, fluxAt, sinePeakEmf, type FluxPreset } from './graphMaths';
import { Lines } from './Lines';

const BLUE = '#87bbec';
const PRESETS = [
  { value: 'trap', label: 'Ramp up, hold, ramp down' },
  { value: 'tri', label: 'Fast rise, slow fall' },
  { value: 'step', label: 'Switch on, off and reversed' },
  { value: 'sine', label: 'Rotating coil (sine)' },
  { value: 'custom', label: 'My own (drag the points)' },
];
const isPreset = (value: string): value is FluxPreset => PRESETS.some((preset) => preset.value === value);
const GRAB_SECONDS = 0.3;
const PLOT_TOP = 22;
const FLUX_RANGE = 5;
const MAX_POINT = 4.5;

export const GraphSim = () => {
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const [preset, setPreset] = useState<FluxPreset>('trap');
  const [turns, setTurns] = useState(50);
  const [isHidden, setIsHidden] = useState(false);
  const values = useRef<number[]>([...FLUX_PRESETS.trap]);
  const dragIndex = useRef(-1);
  const hover = useRef<number | undefined>(undefined);
  const layout = useRef({ x: 0, width: 1, height: 1 });

  const selectPreset = (next: FluxPreset) => {
    setPreset(next);
    if (next !== 'sine' && next !== 'custom') values.current = [...FLUX_PRESETS[next]];
  };

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const x = 58;
    const w = W - x - 16;
    const h = (H - 80) / 2;
    const y2 = PLOT_TOP + h + 38;
    layout.current = { x, width: w, height: h };
    const g1 = plotFrame(c, { x, y: PLOT_TOP, width: w, height: h }, { xMin: 0, xMax: GRAPH_SECONDS, yMin: -FLUX_RANGE, yMax: FLUX_RANGE }, { y: 'Φ (mWb)', formatY: (value) => `${value} mWb` });
    for (let t = 0; t <= GRAPH_SECONDS; t++) {
      drawRichText(c, `${t} s`, g1.toX(t), PLOT_TOP + h + 13, palette.muted, 10, 'center');
      line(c, g1.toX(t), PLOT_TOP, g1.toX(t), PLOT_TOP + h, palette.grid, 1);
    }

    const flux: [number, number][] = [];
    for (let t = 0; t <= GRAPH_SECONDS + 0.0001; t += 0.02) flux.push([t, fluxAt(t, preset, values.current)]);
    path(c, flux, g1.toX, g1.toY, BLUE, 2.6);
    if (preset !== 'sine') {
      values.current.forEach((value, i) => {
        c.fillStyle = palette.orange;
        c.beginPath();
        c.arc(g1.toX(i), g1.toY(value), dragIndex.current === i ? 9 : 7, 0, 7);
        c.fill();
        c.strokeStyle = '#10101b';
        c.lineWidth = 1.5;
        c.stroke();
      });
    }

    let peak = 0;
    for (let t = 0; t < GRAPH_SECONDS; t += 0.01) peak = Math.max(peak, Math.abs(emfAt(t, turns, preset, values.current)));
    const scale = nice(Math.max(peak * 1.15, 0.01));
    const g2 = plotFrame(c, { x, y: y2, width: w, height: h }, { xMin: 0, xMax: GRAPH_SECONDS, yMin: -scale, yMax: scale }, { y: 'ε (V)', x: 'time / s', formatY: (value) => eng(value, 'V', 2) });
    for (let t = 0; t <= GRAPH_SECONDS; t++) line(c, g2.toX(t), y2, g2.toX(t), y2 + h, palette.grid, 1);
    if (isHidden) {
      c.fillStyle = 'rgba(20,28,48,.92)';
      c.fillRect(x + 1, y2 + 1, w - 2, h - 2);
      drawRichText(c, 'Predict: sketch the emf graph, then press Reveal', x + w / 2, y2 + h / 2, palette.ink, 14, 'center', 'middle');
    } else {
      const emf: [number, number][] = [];
      for (let t = 0; t <= GRAPH_SECONDS + 0.0001; t += 0.005) emf.push([t, emfAt(Math.min(t, GRAPH_SECONDS - 0.0001), turns, preset, values.current)]);
      path(c, emf, g2.toX, g2.toY, palette.orange, 2.6);
    }

    if (hover.current !== undefined) line(c, g1.toX(hover.current), PLOT_TOP, g1.toX(hover.current), y2 + h, 'rgba(255,255,255,.35)', 1, [4, 4]);
  };

  const secondsAt = (event: PointerEvent<HTMLCanvasElement>) => Math.max(0, Math.min(GRAPH_SECONDS, ((event.nativeEvent.offsetX - layout.current.x) / layout.current.width) * GRAPH_SECONDS));
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    hover.current = secondsAt(event);
    if (dragIndex.current >= 0) {
      const value = FLUX_RANGE - ((event.nativeEvent.offsetY - PLOT_TOP) / layout.current.height) * 2 * FLUX_RANGE;
      values.current[dragIndex.current] = Math.max(-MAX_POINT, Math.min(MAX_POINT, Math.round(value * 2) / 2));
    }
    refresh();
  };
  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (preset === 'sine') return;

    const t = secondsAt(event);
    const index = Math.round(t);
    const { offsetY } = event.nativeEvent;
    if (Math.abs(t - index) >= GRAB_SECONDS || offsetY <= PLOT_TOP - 10 || offsetY >= PLOT_TOP + layout.current.height + 10) return;

    dragIndex.current = index;
    setPreset('custom');
    event.currentTarget.setPointerCapture(event.pointerId);
    move(event);
  };
  const stop = () => {
    dragIndex.current = -1;
    refresh();
  };

  const t = hover.current;
  const readout =
    t === undefined
      ? ['Move the pointer over the graphs to read values.']
      : [
          `$t$ = **${t.toFixed(2)} s**`,
          `$\\Phi$ = ${fluxAt(t, preset, values.current).toFixed(2)} mWb`,
          isHidden ? '$\\varepsilon$ = hidden' : `$\\varepsilon$ = **${eng(emfAt(Math.min(t, GRAPH_SECONDS - 0.0001), turns, preset, values.current), 'V', 3)}**`,
        ];
  const segments =
    preset === 'sine'
      ? [`$\\Phi = 3.0\\cos(2\\pi t/4)$ mWb. Peak emf = $N\\Phi _{\\text{max}}\\omega$ = ${eng(sinePeakEmf(turns), 'V', 3)}, at the instants when $\\Phi = 0$.`]
      : Array.from({ length: GRAPH_SECONDS }, (_, i) => {
          const gradient = (values.current[i + 1] ?? 0) - (values.current[i] ?? 0);

          return `${i}–${i + 1} s: $\\Delta \\Phi /\\Delta t$ = ${gradient.toFixed(1)} mWb s⁻¹ → $\\varepsilon$ = ${isHidden ? '?' : eng(-turns * gradient * 1e-3, 'V', 2)}`;
        });

  return (
    <div>
      <SimulationCanvas
        label="Flux against time graph with draggable points above the matching induced emf against time graph"
        height={{ wide: 420, narrow: 440 }}
        onDraw={draw}
        onPointerDown={onPointerDown}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
      />
      <ControlBar>
        <SelectControl label="Flux graph" value={preset} options={PRESETS} onChange={(value) => isPreset(value) && selectPreset(value)} />
        <SliderControl label="Turns, N" value={turns} text={`${turns}`} min={1} max={200} step={1} onChange={setTurns} />
        <FormControlLabel control={<Checkbox checked={isHidden} onChange={(event) => setIsHidden(event.target.checked)} />} label="Predict first (hide the ε–t graph)" />
        <Button variant="outlined" onClick={() => setIsHidden(false)}>
          Reveal ε–t graph
        </Button>
        <Readout>
          <Lines lines={readout} />
        </Readout>
        <Readout>
          <Lines lines={segments} />
        </Readout>
      </ControlBar>
    </div>
  );
};
