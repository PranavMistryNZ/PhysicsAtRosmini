import { useRef, useState } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { G0, isNarrow, plain, TAU } from './mechCommon';
import { accelerationOf, advance, finalSpeed, finishTime, newRun, RACERS, type RollParams, type RollRun } from './roll';

const LEGEND = [
  { color: palette.yellow, label: 'Linear $E_k$' },
  { color: palette.cyan, label: 'Rotational $E_k$' },
  { color: palette.grey, label: '$E_p$ still to lose' },
];
const ORDINALS = ['st', 'nd', 'rd', 'th'];
const BAR_BACK = '#141c30';
const ROTATION_PER_METRE = 1 / 0.1;

const readoutLines = (p: RollParams) => {
  const h = p.length * Math.sin(p.theta);
  const lines = [`Height dropped $h$ = ${fixed(h, 2)} m. For $I = kmr^{2}$: $v = \\sqrt{2gh/(1+k)}$, $a = g\\sin\\theta/(1+k)$.`];
  RACERS.forEach((racer) => lines.push(`${racer.name} ($k$ = ${racer.k}): $v$ = ${fixed(finalSpeed(p, racer.k), 2)} m s⁻¹, time ${fixed(Math.sqrt((2 * p.length * (1 + racer.k)) / (G0 * Math.sin(p.theta))), 2)} s.`));

  return lines;
};

const drawRacer = (context: CanvasRenderingContext2D, geometry: { x: number; y: number; ang: number; radius: number }, k: number, color: string, travelled: number) => {
  const { x, y, ang, radius } = geometry;
  context.save();
  context.translate(x, y);
  if (k > 0) {
    context.rotate(travelled * ROTATION_PER_METRE);
    context.fillStyle = k === 1 ? 'transparent' : color;
    context.strokeStyle = color;
    context.lineWidth = k === 1 ? 4 : 2;
    context.beginPath();
    context.arc(0, 0, radius, 0, TAU);
    if (k !== 1) context.fill();
    context.stroke();
    line(context, 0, 0, radius, 0, '#0b1020', 2);
  } else {
    context.rotate(ang);
    context.fillStyle = color;
    context.fillRect(-radius, -radius, 2 * radius, 2 * radius);
  }
  context.restore();
};

const draw = ({ context, width, height }: CanvasFrame, run: RollRun, p: RollParams) => {
  clear(context, width, height);
  const narrow = isNarrow(width);
  const lane = (height - 20) / 4;
  const rw = narrow ? width - 30 : width * 0.66;
  RACERS.forEach((racer, i) => {
    const a = accelerationOf(p, racer.k);
    const tf = finishTime(p, racer.k);
    const t = Math.min(run.t, tf);
    const travelled = 0.5 * a * t * t;
    const fraction = travelled / p.length;
    const y0 = 10 + i * lane;
    const x0 = 16;
    const x1 = rw - 10;
    const visible = Math.min(p.theta, 0.6);
    const rise = Math.min(lane - 30, (x1 - x0) * Math.tan(visible));
    const ay = y0 + lane - rise - 14;
    const by = y0 + lane - 14;
    context.fillStyle = '#1e2840';
    context.beginPath();
    context.moveTo(x0, ay);
    context.lineTo(x1, by);
    context.lineTo(x0, by);
    context.closePath();
    context.fill();
    line(context, x0, ay, x1, by, '#5a6886', 2);
    const ang = Math.atan2(by - ay, x1 - x0);
    const radius = Math.min(13, lane * 0.18);
    const px = x0 + (x1 - x0) * fraction;
    const py = ay + (by - ay) * fraction;
    drawRacer(context, { x: px + Math.sin(ang) * radius, y: py - Math.cos(ang) * radius, ang, radius }, racer.k, racer.color, travelled);
    const place = run.finished.indexOf(i);
    plain(context, racer.name + (place >= 0 ? ` · ${fixed(tf, 2)} s (${place + 1}${ORDINALS[place]})` : ''), x0, y0 + 14, racer.color, 12);

    if (narrow) return;

    const barWidth = width * 0.3 - 30;
    const bx = width * 0.68;
    const barY = y0 + lane / 2 - 8;
    const linear = fraction / (1 + racer.k);
    const rotational = (fraction * racer.k) / (1 + racer.k);
    context.fillStyle = BAR_BACK;
    context.fillRect(bx, barY, barWidth, 16);
    context.fillStyle = palette.yellow;
    context.fillRect(bx, barY, barWidth * linear, 16);
    context.fillStyle = palette.cyan;
    context.fillRect(bx + barWidth * linear, barY, barWidth * rotational, 16);
    context.fillStyle = '#3a4560';
    context.fillRect(bx + barWidth * fraction, barY, barWidth * (1 - fraction), 16);
    plain(context, `rotation: ${Math.round((100 * racer.k) / (1 + racer.k))}% of the energy`, bx, barY + 30, palette.muted, 10);
  });
};

export const RollSim = () => {
  const [degrees, setDegrees] = useState(15);
  const [length, setLength] = useState(4);
  const run = useRef(newRun());
  const p: RollParams = { theta: (degrees * Math.PI) / 180, length };
  const [, setTick] = useState(0);
  const back = () => {
    run.current = newRun();
    setTick((n) => n + 1);
  };

  return (
    <div>
      <SimulationCanvas
        label="A hoop, a disc, a sphere and a sliding block racing down a slope, with energy bars"
        height={{ wide: 420, narrow: 520 }}
        onAdvance={(seconds) => advance(run.current, p, seconds)}
        onDraw={(frame) => draw(frame, run.current, p)}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl
          label="Slope angle"
          value={degrees}
          text={`${degrees}°`}
          min={5}
          max={40}
          step={1}
          onChange={(value) => {
            setDegrees(value);
            back();
          }}
        />
        <SliderControl
          label="Length of slope"
          value={length}
          text={`${fixed(length, 1)} m`}
          min={1}
          max={8}
          step={0.5}
          onChange={(value) => {
            setLength(value);
            back();
          }}
        />
        <ButtonRow>
          <ActionButton
            label="Race"
            onClick={() => {
              if (run.current.finished.length === RACERS.length) run.current = newRun();
              run.current.running = true;
            }}
          />
          <ActionButton label="Back to the start" onClick={back} />
        </ButtonRow>
        <MechReadout lines={readoutLines(p)} />
      </ControlBar>
    </div>
  );
};
