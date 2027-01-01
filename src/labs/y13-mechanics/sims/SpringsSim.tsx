import { useRef, useState } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { plain, TAU } from './mechCommon';
import { arrangements, NATURAL_LENGTH, springsWorking, type SpringParams } from './springs';

const LEGEND = [
  { color: palette.cyan, label: 'Spring' },
  { color: palette.violet, label: 'Mass' },
  { color: palette.green, label: 'Period' },
];
const DEFAULTS: SpringParams = { k: 20, m: 0.5, A: 0.05 };
const WORKING_OPTIONS = [
  ['0', 'One spring'],
  ['1', 'Parallel'],
  ['2', 'Series'],
] as const;

const spring = (context: CanvasRenderingContext2D, x: number, y1: number, y2: number, color: string) => {
  const coils = 9;
  const start = y1 + 6;
  const end = y2 - 6;
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x, y1);
  context.lineTo(x, start);
  for (let i = 0; i < coils; i++) context.lineTo(x + (i % 2 ? 9 : -9), start + ((end - start) * (i + 0.5)) / coils);
  context.lineTo(x, end);
  context.lineTo(x, y2);
  context.stroke();
};

const readoutLines = (p: SpringParams, t: number) => {
  const [single, parallel, series] = arrangements(p, t);
  if (!single || !parallel || !series) return [];

  return [
    `Each spring has $k$ = ${fixed(p.k, 0)} N m⁻¹ and each arrangement carries ${fixed(p.m, 2)} kg.`,
    `**Parallel:** $k = k_1 + k_2$ = ${fixed(2 * p.k, 0)} N m⁻¹. Stretch at rest ${fixed(parallel.rest * 100, 1)} cm; $T$ = **${fixed(parallel.T, 2)} s**.`,
    `**Single:** $k$ = ${fixed(p.k, 0)} N m⁻¹. Stretch at rest ${fixed(single.rest * 100, 1)} cm; $T = 2\\pi\\sqrt{m/k}$ = **${fixed(single.T, 2)} s**.`,
    `**Series:** $1/k = 1/k_1 + 1/k_2$, so $k$ = ${fixed(p.k / 2, 1)} N m⁻¹. Stretch at rest ${fixed(series.rest * 100, 1)} cm; $T$ = **${fixed(series.T, 2)} s**.`,
    'The series period is always √2 × the single period, and the parallel period is the single period ÷ √2.',
  ];
};

const draw = ({ context, width, height }: CanvasFrame, p: SpringParams, t: number) => {
  clear(context, width, height);
  const systems = arrangements(p, t);
  const top = 46;
  const maxLength = Math.max(...systems.map((q) => q.springsInLine * NATURAL_LENGTH + q.rest + p.A)) + 0.12;
  const scale = (height - top - 56) / maxLength;
  const columnWidth = width / 3;
  line(context, 10, top, width - 10, top, '#6c7894', 4);
  systems.forEach((q, i) => {
    const cx = columnWidth * (i + 0.5);
    const bottom = top + q.y * scale;
    const equilibrium = top + (q.springsInLine * NATURAL_LENGTH + q.rest) * scale;
    plain(context, q.name, cx, 22, palette.ink, 13, 'center');
    line(context, cx - columnWidth * 0.36, equilibrium, cx + columnWidth * 0.36, equilibrium, '#3a4868', 1.2, [5, 5]);
    plain(context, 'equilibrium', cx + columnWidth * 0.36, equilibrium - 5, palette.muted, 9, 'right');
    if (i === 0) spring(context, cx, top, bottom, palette.cyan);
    else if (i === 1) {
      spring(context, cx - 16, top, bottom, palette.cyan);
      spring(context, cx + 16, top, bottom, palette.cyan);
      line(context, cx - 22, bottom, cx + 22, bottom, '#8a96b0', 3);
    } else {
      const middle = top + (bottom - top) / 2;
      spring(context, cx, top, middle, palette.cyan);
      spring(context, cx, middle, bottom, palette.orange);
      context.fillStyle = '#8a96b0';
      context.beginPath();
      context.arc(cx, middle, 3, 0, TAU);
      context.fill();
    }
    const blockWidth = 20 + p.m * 10;
    context.fillStyle = palette.violet;
    context.fillRect(cx - blockWidth / 2, bottom, blockWidth, blockWidth * 0.8);
    plain(context, `k = ${fixed(q.stiffness, 1)} N m⁻¹`, cx, height - 30, palette.orange, 11, 'center');
    plain(context, `T = ${fixed(q.T, 2)} s`, cx, height - 12, palette.green, 12, 'center');
    if (i) line(context, columnWidth * i, top + 8, columnWidth * i, height - 8, '#26324d', 1);
  });
};

export const SpringsSim = () => {
  const [p, setP] = useState(DEFAULTS);
  const [running, setRunning] = useState(true);
  const [which, setWhich] = useState<0 | 1 | 2>(1);
  const time = useRef(0);
  const [, setTick] = useState(0);

  return (
    <div>
      <SimulationCanvas
        label="Three mass and spring systems oscillating side by side: a single spring, two springs in parallel and two springs in series"
        height={{ wide: 420, narrow: 560 }}
        isPaused={!running}
        onAdvance={(seconds) => (time.current += seconds)}
        onReadout={() => setTick((n) => n + 1)}
        onDraw={(frame) => draw(frame, p, time.current)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl label="Spring constant of each spring, k" value={p.k} text={`${fixed(p.k, 0)} N m⁻¹`} min={10} max={60} step={1} onChange={(k) => setP({ ...p, k })} />
        <SliderControl label="Mass, m" value={p.m} text={`${fixed(p.m, 2)} kg`} min={0.2} max={1.5} step={0.05} onChange={(m) => setP({ ...p, m })} />
        <SliderControl label="Amplitude, A" value={p.A * 100} text={`${fixed(p.A * 100, 0)} cm`} min={2} max={10} step={1} onChange={(cm) => setP({ ...p, A: cm / 100 })} />
        <ButtonRow>
          <ActionButton label={running ? 'Pause' : 'Play'} onClick={() => setRunning(!running)} />
          <ActionButton label="Release together" onClick={() => (time.current = 0)} />
        </ButtonRow>
        <MechReadout lines={readoutLines(p, time.current)} />
        <SegmentedControl label="Show working for" value={String(which)} options={WORKING_OPTIONS} onChange={(index) => setWhich(Number(index) as 0 | 1 | 2)} />
        <WorkingSteps steps={springsWorking(p, which)} />
      </ControlBar>
    </div>
  );
};
