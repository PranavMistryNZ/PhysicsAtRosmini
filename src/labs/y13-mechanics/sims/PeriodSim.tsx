import { useRef, useState } from 'react';
import { ControlBar, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame } from '../../../simulation/drawing';
import { fixed, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { isNarrow, plain, TAU } from './mechCommon';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { changeMode, clearReadings, gradientOf, MIN_FIT_POINTS, newRun, periodOf, periodWorking, RANGES, record, setMystery, type PeriodMode, type PeriodRun } from './period';

const MODE_OPTIONS = [
  { value: 'spring', label: 'Mass on a spring: find k' },
  { value: 'pend', label: 'Pendulum: find g' },
];
const RECENT_READINGS = 6;

const fitLines = (run: PeriodRun, mode: PeriodMode) => {
  const spring = mode === 'spring';
  const { pts } = run;
  if (!pts.length && run.mystery) return [`Mystery set! Record readings to find ${spring ? 'the spring constant.' : '$g$ on this planet.'}`];
  if (!pts.length && run.reveal) return [`${run.reveal} Record new readings, or press **Mystery** again.`];
  if (pts.length < MIN_FIT_POINTS) return ['Record at least three readings to draw the line of best fit.'];

  const gradient = gradientOf(pts);
  const value = (4 * Math.PI * Math.PI) / gradient;
  const trueValue = spring ? `${run.k} N m⁻¹` : `${run.g} m s⁻²`;

  return [
    `Gradient of the best-fit line through the origin = **${fixed(gradient, 3)}${spring ? ' s² kg⁻¹' : ' s² m⁻¹'}**.`,
    `${spring ? `$k = 4\\pi^{2}/\\text{gradient}$ = **${fixed(value, 1)} N m⁻¹**` : `$g = 4\\pi^{2}/\\text{gradient}$ = **${fixed(value, 2)} m s⁻²**`}${run.mystery ? ' (mystery value hidden: press **Clear** to reveal it)' : ` (true value: ${trueValue})`}`,
  ];
};

const draw = ({ context, width, height }: CanvasFrame, run: PeriodRun, mode: PeriodMode, x: number) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const spring = mode === 'spring';
  const T = periodOf(mode, x, run);
  const lw = narrow ? width : width * 0.32;
  const ox = lw / 2;
  const midY = narrow ? 110 : height * 0.4;
  const phase = (TAU * run.t) / T;

  if (spring) {
    const top = 16;
    const my = midY + Math.cos(phase) * 30;
    context.strokeStyle = '#9aa6bd';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(ox, top);
    for (let i = 0; i <= 12; i++) context.lineTo(ox + (i % 2 ? 10 : -10) * (i > 0 && i < 12 ? 1 : 0), top + 8 + ((my - 18 - top - 8) * i) / 12);
    context.lineTo(ox, my - 16);
    context.stroke();
    line(context, ox - 34, top, ox + 34, top, '#6c7894', 4);
    const size = 12 + x * 14;
    context.fillStyle = palette.violet;
    context.fillRect(ox - size, my - 16, 2 * size, 26);
  } else {
    const length = Math.min(narrow ? 120 : height * 0.5, 30 + x * 90);
    const angle = 0.25 * Math.cos(phase);
    line(context, ox - 34, 16, ox + 34, 16, '#6c7894', 4);
    const bx = ox + Math.sin(angle) * length;
    const by = 16 + Math.cos(angle) * length;
    line(context, ox, 16, bx, by, '#9aa6bd', 2);
    context.fillStyle = palette.violet;
    context.beginPath();
    context.arc(bx, by, 10, 0, TAU);
    context.fill();
  }
  const watchY = narrow ? midY + 70 : height * 0.72;
  context.fillStyle = '#141c30';
  context.fillRect(ox - 70, watchY, 140, 46);
  context.strokeStyle = '#3a4560';
  context.strokeRect(ox - 70, watchY, 140, 46);
  plain(context, `${run.last ? fixed(run.last.t10, 2) : '0.00'} s`, ox, watchY + 30, '#ffd76a', 22, 'center');
  plain(context, '10 oscillations', ox, watchY + 62, palette.muted, 10, 'center');

  const gx = narrow ? 50 : lw + 50;
  const gy = narrow ? 280 : 30;
  const gw = narrow ? width - 70 : width - lw - 70;
  const gh = narrow ? height - gy - 40 : height - 80;
  const xMax = spring ? 1 : 2;
  const yMax = nice(Math.max(1, ...run.pts.map((q) => q.T * q.T)) * 1.1);
  const { toX, toY } = plotFrame(context, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax, yMin: 0, yMax }, { y: '​T² (s²)', x: spring ? '​m (kg)' : '​l (m)', formatY: (v) => fixed(v, 1) });
  for (let i = 1; i <= 4; i++) plain(context, fixed((xMax * i) / 4, 2), toX((xMax * i) / 4), gy + gh + 13, palette.muted, 10, 'center');
  run.pts.forEach((q) => {
    context.fillStyle = palette.cyan;
    context.beginPath();
    context.arc(toX(q.x), toY(q.T * q.T), 4.5, 0, TAU);
    context.fill();
  });
  if (run.pts.length >= MIN_FIT_POINTS) path(context, [[0, 0], [xMax, gradientOf(run.pts) * xMax]], toX, toY, palette.yellow, 2);
};

export const PeriodSim = () => {
  const [mode, setMode] = useState<PeriodMode>('spring');
  const [x, setX] = useState<number>(RANGES.spring.start);
  const run = useRef(newRun());
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  const range = RANGES[mode];
  const rows = run.current.pts.slice(-RECENT_READINGS).map((q) => `${mode === 'spring' ? `m = ${fixed(q.x, 2)} kg` : `l = ${fixed(q.x, 2)} m`}: 10T = ${fixed(q.T * 10, 2)} s, T = ${fixed(q.T, 3)} s, T² = ${fixed(q.T * q.T, 3)} s²`);

  return (
    <div>
      <SimulationCanvas
        label="An oscillator with a stopwatch, and a graph of period squared against mass or length with a line of best fit"
        height={{ wide: 380, narrow: 560 }}
        onAdvance={(seconds) => (run.current.t += seconds)}
        onReadout={refresh}
        onDraw={(frame) => draw(frame, run.current, mode, x)}
      />
      <ControlBar>
        <SelectControl
          label="Experiment"
          value={mode}
          options={MODE_OPTIONS}
          onChange={(value) => {
            changeMode(run.current);
            setMode(value as PeriodMode);
            setX(RANGES[value as PeriodMode].start);
          }}
        />
        <SliderControl label={mode === 'spring' ? 'Mass, m' : 'Length, l'} value={x} text={mode === 'spring' ? `${fixed(x, 2)} kg` : `${fixed(x, 2)} m`} min={range.min} max={range.max} step={range.step} onChange={setX} />
        <ButtonRow>
          <ActionButton label="Time 10 oscillations" onClick={() => (record(run.current, mode, x, Math.random), refresh())} />
          <ActionButton label="Clear" onClick={() => (clearReadings(run.current, mode), refresh())} />
          <ActionButton label="Mystery spring / planet" onClick={() => (setMystery(run.current, mode, Math.random), refresh())} />
        </ButtonRow>
        <MechReadout lines={rows.length ? rows : ['Readings appear here.']} />
        <MechReadout lines={fitLines(run.current, mode)} />
        {run.current.pts.length >= MIN_FIT_POINTS && <WorkingSteps steps={periodWorking(run.current.pts, mode)} />}
      </ControlBar>
    </div>
  );
};
