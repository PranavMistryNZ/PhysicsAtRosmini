import { useRef, useState } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ActionButton, ButtonRow, MechReadout, ToggleBox } from './MechControls';
import { bar, circle, isNarrow, plain, TAU } from './mechCommon';
import { advance, ARMS_IN, ARMS_OUT, inertiaAt, newRun, startingMomentum, type SpinRun } from './spin';

const DEFAULT_REV = 1;

const readoutLines = (run: SpinRun, friction: boolean) => {
  const i = inertiaAt(run.d);
  const w = run.L / i;
  const E = (run.L * run.L) / (2 * i);

  return [
    `Rotational inertia $I$ = 1.0 + 2 × 2.0 × ${fixed(run.d, 2)}² = **${fixed(i, 2)} kg m²**.`,
    `Angular momentum $L$ = **${fixed(run.L, 2)} kg m² s⁻¹**${friction ? ' (falling: friction is an external torque)' : ' (constant: no external torque)'}.`,
    `$\\omega = L/I$ = **${fixed(w, 2)} rad s⁻¹** = ${fixed(w / TAU, 2)} rev s⁻¹.`,
    `$E_{k} = \\tfrac{1}{2}I\\omega^{2}$ = **${fixed(E, 1)} J**.`,
  ];
};

const draw = ({ context, width, height }: CanvasFrame, run: SpinRun) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const { d } = run;
  const i = inertiaAt(d);
  const w = run.L / i;
  const E = (run.L * run.L) / (2 * i);
  const lw = narrow ? width : width * 0.5;
  const cx = lw / 2;
  const cy = narrow ? 160 : height / 2;
  const s = (narrow ? 130 : Math.min(lw, height) / 2 - 30) / 0.9;
  context.strokeStyle = 'rgba(120,217,247,.12)';
  context.lineWidth = 1;
  for (let r = 0.2; r <= 0.9; r += 0.2) {
    context.beginPath();
    context.arc(cx, cy, r * s, 0, TAU);
    context.stroke();
  }
  for (const offset of [0, Math.PI]) {
    const a = run.th + offset;
    const hx = cx + Math.cos(a) * d * s;
    const hy = cy + Math.sin(a) * d * s;
    line(context, cx + Math.cos(a) * 16, cy + Math.sin(a) * 16, hx, hy, '#e0b48a', 7);
    circle(context, hx, hy, 11, '#d4a24a');
    context.strokeStyle = '#8a6a2a';
    context.lineWidth = 2;
    context.stroke();
  }
  context.fillStyle = palette.violet;
  context.beginPath();
  context.ellipse(cx, cy, 24, 17, run.th, 0, TAU);
  context.fill();
  circle(context, cx + Math.cos(run.th + Math.PI / 2) * 4, cy + Math.sin(run.th + Math.PI / 2) * 4, 10, '#3a2a1a');
  plain(context, 'view from above', 10, 18, palette.muted, 11);

  const bx = narrow ? 20 : lw + 30;
  const by = narrow ? 340 : 50;
  const bw = narrow ? (width - 60) / 4 - 14 : Math.min(70, (width - lw - 60) / 4 - 14);
  const bh = narrow ? height - by - 50 : height - 130;
  const L0 = startingMomentum(2);
  const items = [
    { label: '​I', fraction: i / inertiaAt(ARMS_OUT), value: `${fixed(i, 2)} kg m²`, color: palette.cyan },
    { label: 'ω', fraction: w / (L0 / inertiaAt(ARMS_IN)), value: `${fixed(w, 1)} rad s⁻¹`, color: palette.yellow },
    { label: 'L', fraction: run.L / L0, value: `${fixed(run.L, 1)} kg m² s⁻¹`, color: palette.green },
    { label: 'E_k', fraction: E / ((L0 * L0) / (2 * inertiaAt(ARMS_IN))), value: `${fixed(E, 0)} J`, color: palette.red },
  ];
  items.forEach((item, k) => bar(context, bx + k * (bw + 14), by, bw, bh, item.fraction, item.color, item.label, item.value));
};

export const SpinSim = () => {
  const [rev, setRev] = useState(DEFAULT_REV);
  const [friction, setFriction] = useState(false);
  const run = useRef(newRun(DEFAULT_REV));
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  return (
    <div>
      <SimulationCanvas
        label="Top view of a spinning skater holding masses at arm's length, with bars for rotational inertia, angular velocity, angular momentum and kinetic energy"
        height={{ wide: 380, narrow: 560 }}
        onAdvance={(seconds) => advance(run.current, seconds, friction)}
        onReadout={refresh}
        onDraw={(frame) => draw(frame, run.current)}
      />
      <ControlBar>
        <SliderControl
          label="Distance of the masses from the axis"
          value={run.current.d}
          text={`${fixed(run.current.d, 2)} m`}
          min={ARMS_IN}
          max={ARMS_OUT}
          step={0.01}
          onChange={(d) => {
            Object.assign(run.current, { d, target: undefined });
            refresh();
          }}
        />
        <SliderControl
          label="Starting spin (arms out)"
          value={rev}
          text={`${fixed(rev, 1)} rev s⁻¹`}
          min={0.2}
          max={2}
          step={0.1}
          onChange={(value) => {
            setRev(value);
            run.current.L = startingMomentum(value);
          }}
        />
        <ButtonRow>
          <ActionButton label="Pull in" onClick={() => (run.current.target = ARMS_IN)} />
          <ActionButton label="Push out" onClick={() => (run.current.target = ARMS_OUT)} />
        </ButtonRow>
        <ToggleBox label="Add friction from the ice (a small external torque)" checked={friction} onChange={setFriction} />
        <MechReadout lines={readoutLines(run.current, friction)} />
      </ControlBar>
    </div>
  );
};
