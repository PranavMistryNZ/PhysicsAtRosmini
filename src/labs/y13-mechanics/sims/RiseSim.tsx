import { useRef, useState } from 'react';
import { ControlBar, SelectControl, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { bar, circle, G0, isNarrow, plain } from './mechCommon';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { advance, ARC_ANGLE, middleForce, newRun, riseWorking, roadAt, roadEnd, type RiseParams, type RiseRun } from './rise';

const DEFAULTS: RiseParams = { dip: false, v: 15, r: 50, m: 1200 };
const LEGEND = [
  { color: palette.yellow, label: 'Weight, mg' },
  { color: palette.red, label: 'Support force from the road, N' },
];
const ROAD_STEPS = 80;
const BORDER = '#8a96b0';

const readoutLines = (p: RiseParams, top: number) => {
  const mid = middleForce(p);
  const ratio = Math.max(0, mid) / (p.m * G0);
  const vc = Math.sqrt(G0 * p.r);
  const centripetal = (p.m * p.v * p.v) / p.r;
  const lines = p.dip
    ? [
        'At the bottom of the dip the net force is **upwards**, towards the centre: $N - mg = mv^{2}/r$.',
        `$N = mg + mv^{2}/r$ = ${fixed(p.m * G0, 0)} + ${fixed(centripetal, 0)} = **${fixed(mid, 0)} N**.`,
        `The passengers feel **${fixed(ratio, 2)} times** their normal weight: heavier, because the road must push up harder than gravity pulls down.`,
      ]
    : [
        'At the top of the rise the net force is **downwards**, towards the centre: $mg - N = mv^{2}/r$.',
        `$N = mg - mv^{2}/r$ = ${fixed(p.m * G0, 0)} − ${fixed(centripetal, 0)} = **${fixed(Math.max(0, mid), 0)} N**${mid <= 0 ? ' (it cannot be negative: the car has left the road).' : '.'}`,
        `Maximum speed to stay on the road: $v_{\\text{max}} = \\sqrt{gr}$ = **${fixed(vc, 1)} m s⁻¹** (${Math.round(vc * 3.6)} km h⁻¹). ${p.v >= vc ? 'This car is going faster, so it leaves the road at the top and the passengers feel weightless.' : `The passengers feel **${fixed(ratio, 2)} times** their normal weight: lighter.`}`,
      ];
  lines.push(`Now: support force = ${fixed(Math.max(0, top), 0)} N. ${p.dip ? 'The mass cancels in how heavy you feel.' : 'The mass cancels in $v_{\\text{max}}$ and in how heavy you feel.'}`);

  return lines;
};

const topForce = (run: RiseRun, p: RiseParams) => {
  const onArc = !run.air && Math.abs(run.s) <= p.r * ARC_ANGLE;
  if (run.air) return 0;

  return onArc ? p.m * (G0 * Math.cos(run.s / p.r) + (p.dip ? 1 : -1) * ((p.v * p.v) / p.r)) : p.m * G0 * Math.cos(ARC_ANGLE);
};

const drawCar = (context: CanvasRenderingContext2D, px: number, py: number, rotation: number) => {
  context.save();
  context.translate(px, py);
  context.rotate(-rotation);
  context.fillStyle = palette.orange;
  context.fillRect(-20, -17, 40, 10);
  context.fillRect(-11, -25, 22, 9);
  for (const wheel of [-12, 12]) {
    circle(context, wheel, -5, 5, '#0b1020');
    context.strokeStyle = BORDER;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(wheel, -5, 5, 0, 2 * Math.PI);
    context.stroke();
  }
  context.restore();
};

const draw = ({ context, width, height }: CanvasFrame, run: RiseRun, p: RiseParams) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const end = roadEnd(p);
  const lw = narrow ? width : width * 0.66;
  const lh = narrow ? 300 : height;
  const xe = roadAt(p, end).x;
  const scale = (lw - 50) / (2 * xe);
  const sign = p.dip ? -1 : 1;
  const cx = lw / 2;
  const cy = p.dip ? lh * 0.34 : lh * 0.5;
  const toX = (x: number) => cx + x * scale;
  const toY = (y: number) => cy - sign * y * scale;
  const tracePath = () => {
    context.beginPath();
    for (let i = 0; i <= ROAD_STEPS; i++) {
      const q = roadAt(p, -end + (2 * end * i) / ROAD_STEPS);
      if (i) context.lineTo(toX(q.x), toY(q.y));
      else context.moveTo(toX(q.x), toY(q.y));
    }
  };
  tracePath();
  context.lineTo(toX(xe), lh);
  context.lineTo(toX(-xe), lh);
  context.closePath();
  context.fillStyle = '#141c30';
  context.fill();
  tracePath();
  context.strokeStyle = '#6c7894';
  context.lineWidth = 4;
  context.stroke();

  const centreY = toY(-p.r);
  if (Math.abs(centreY - cy) < lh * 1.2) line(context, toX(0), toY(0), toX(0), Math.max(8, Math.min(lh - 8, centreY)), '#3a4868', 1.2, [5, 5]);
  plain(context, `r = ${fixed(p.r, 0)} m`, toX(0) + 8, p.dip ? Math.max(20, cy - 60) : Math.min(lh - 30, cy + 96), palette.muted, 11);

  if (run.s < -end) run.s = -end;
  const air = run.air;
  const q = air ? { x: run.ax, y: run.ay, ang: -Math.atan2(G0 * run.t, p.v) } : roadAt(p, run.s);
  const N = topForce(run, p);
  const px = toX(q.x);
  const py = toY(q.y);
  const rotation = sign * q.ang;
  if (air) {
    context.strokeStyle = palette.yellow;
    context.setLineDash([4, 5]);
    context.lineWidth = 1.4;
    context.beginPath();
    for (let t = 0; t <= run.t; t += run.t / 20 || 1) {
      const xx = p.v * t;
      const yy = -0.5 * G0 * t * t;
      if (t) context.lineTo(toX(xx), toY(yy));
      else context.moveTo(toX(xx), toY(yy));
    }
    context.stroke();
    context.setLineDash([]);
  }
  drawCar(context, px, py, rotation);
  const k = 64 / Math.max(p.m * G0, p.m * (G0 + (p.dip ? 1 : -1) * ((p.v * p.v) / p.r)));
  const ux = Math.sin(rotation);
  const uy = -Math.cos(rotation);
  const weightTipY = py + uy * 14 + p.m * G0 * k;
  arrow(context, px + ux * 14, py + uy * 14, px + ux * 14, weightTipY, palette.yellow, 3);
  plain(context, 'mg', px + ux * 14 + 6, weightTipY, palette.yellow, 12, 'left');
  if (N > 0) {
    const tipX = px + ux * 14 - 10 + ux * N * k;
    const tipY = py + uy * 14 + uy * N * k;
    arrow(context, px + ux * 14 - 10, py + uy * 14, tipX, tipY, palette.red, 3);
    plain(context, 'N', tipX - 8, tipY, palette.red, 12, 'right');
  }
  if (air) plain(context, 'airborne: no support force', px, py - 44, palette.yellow, 11, 'center');
  plain(context, p.dip ? 'Through a dip: the centre of the circle is above the car' : 'Over a rise: the centre of the circle is below the car', lw / 2, lh - 10, palette.muted, 10, 'center');

  const bx = narrow ? width / 2 - 70 : lw + (width - lw) / 2 - 70;
  const by = narrow ? lh + 40 : 60;
  const bh = narrow ? height - lh - 90 : height - 130;
  if (!narrow) line(context, lw, 16, lw, height - 16, '#26324d', 1);
  const full = Math.max(p.m * G0, Math.max(0, middleForce(p))) * 1.15;
  bar(context, bx, by, 50, bh, (p.m * G0) / full, palette.yellow, 'mg', `${fixed((p.m * G0) / 1000, 1)} kN`);
  bar(context, bx + 90, by, 50, bh, Math.max(0, N) / full, palette.red, 'N', `${fixed(Math.max(0, N) / 1000, 1)} kN`);
  plain(context, 'Weight and support force', bx + 70, by - 26, palette.ink, 12, 'center');
};

export const RiseSim = () => {
  const [p, setP] = useState(DEFAULTS);
  const [playing, setPlaying] = useState(true);
  const run = useRef(newRun());
  const [, setTick] = useState(0);

  const change = (patch: Partial<RiseParams>) => {
    setP({ ...p, ...patch });
    run.current = newRun();
  };

  return (
    <div>
      <SimulationCanvas
        label="A car driving over a curved rise or through a dip, with weight and support force arrows and bars comparing the two forces"
        height={{ wide: 380, narrow: 560 }}
        onAdvance={(seconds) => playing && advance(run.current, p, seconds)}
        onReadout={() => setTick((n) => n + 1)}
        onDraw={(frame) => draw(frame, run.current, p)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SelectControl
          label="Road shape"
          value={p.dip ? 'dip' : 'rise'}
          options={[
            { value: 'rise', label: 'Over a rise' },
            { value: 'dip', label: 'Through a dip' },
          ]}
          onChange={(value) => change({ dip: value === 'dip' })}
        />
        <SliderControl label="Speed, v" value={p.v} text={`${fixed(p.v, 0)} m s⁻¹ (${Math.round(p.v * 3.6)} km h⁻¹)`} min={2} max={40} step={1} onChange={(v) => change({ v })} />
        <SliderControl label="Radius of the curve, r" value={p.r} text={`${fixed(p.r, 0)} m`} min={10} max={120} step={5} onChange={(r) => change({ r })} />
        <SliderControl label="Mass of car, m" value={p.m} text={`${fixed(p.m, 0)} kg`} min={600} max={2400} step={100} onChange={(m) => change({ m })} />
        <ButtonRow>
          <ActionButton label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)} />
        </ButtonRow>
        <MechReadout lines={readoutLines(p, topForce(run.current, p))} />
        <WorkingSteps steps={riseWorking(p)} />
      </ControlBar>
    </div>
  );
};
