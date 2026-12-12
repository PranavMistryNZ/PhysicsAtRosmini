import { useRef, useState } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { coneMotion, coneRadians, coneWorking, type ConeParams } from './cone';
import { ActionButton, ButtonRow, MechReadout, ToggleBox } from './MechControls';
import { circle, G0, isNarrow, plain, TAU } from './mechCommon';

const DEFAULTS: ConeParams = { length: 1, degrees: 30, m: 0.5 };
const LEGEND = [
  { color: palette.red, label: 'Tension' },
  { color: palette.yellow, label: 'Weight' },
  { color: palette.green, label: 'Net force (towards the centre)' },
  { color: palette.cyan, label: 'Velocity' },
];

const readoutLines = (p: ConeParams) => {
  const d = coneMotion(p);

  return [
    `Vertical: $T\\cos\\theta = mg$, so $T$ = ${fixed(p.m * G0, 2)} ÷ cos ${p.degrees}° = **${fixed(d.tension, 2)} N**.`,
    `Horizontal: $T\\sin\\theta = mv^{2}/r$ = **${fixed(d.net, 2)} N** (the net force).`,
    `Radius $r = L\\sin\\theta$ = ${fixed(d.radius, 2)} m; speed $v = \\sqrt{gr\\tan\\theta}$ = **${fixed(d.speed, 2)} m s⁻¹**.`,
    `Period $T = 2\\pi\\sqrt{L\\cos\\theta/g}$ = **${fixed(d.period, 2)} s**. The mass cancels: change it and only the forces change.`,
  ];
};

const drawPendulum = (context: CanvasRenderingContext2D, lw: number, lh: number, p: ConeParams, phase: number) => {
  const d = coneMotion(p);
  const theta = coneRadians(p.degrees);
  const s = Math.min((lh - 90) / 1.55, (lw - 60) / 2.7);
  const px = lw / 2;
  const py = 34;
  const h = p.length * Math.cos(theta) * s;
  const rx = d.radius * s;
  const ry = rx * 0.26;
  const cyo = py + h;
  line(context, px - 40, py, px + 40, py, '#6c7894', 4);
  line(context, px, py, px, cyo, '#3a4868', 1.2, [5, 5]);
  context.strokeStyle = '#3a4868';
  context.lineWidth = 1.4;
  context.setLineDash([5, 5]);
  context.beginPath();
  context.ellipse(px, cyo, rx, ry, 0, 0, TAU);
  context.stroke();
  context.setLineDash([]);
  const bx = px + rx * Math.cos(phase);
  const by = cyo + ry * Math.sin(phase);
  line(context, px, py, bx, by, palette.ink, 1.6);
  arrow(context, bx, by, bx + (px - bx) * 0.55, by + (cyo - by) * 0.55, palette.green, 2.4);
  const tx = -Math.sin(phase) * rx;
  const ty = Math.cos(phase) * ry;
  const tl = Math.hypot(tx, ty) || 1;
  arrow(context, bx, by, bx + (tx / tl) * 38, by + (ty / tl) * 38, palette.cyan, 2.2);
  circle(context, bx, by, 9 + p.m * 3, palette.violet);
  context.strokeStyle = palette.muted;
  context.lineWidth = 1;
  context.beginPath();
  context.arc(px, py, 26, Math.PI / 2 - theta, Math.PI / 2);
  context.stroke();
  drawRichText(context, 'θ', px + 8, py + 44, palette.muted, 12);
  line(context, px, cyo, px + rx, cyo, palette.orange, 1.4);
  plain(context, `r = ${fixed(d.radius, 2)} m`, px + rx / 2, cyo + ry + 18, palette.orange, 11, 'center');
  plain(context, `L = ${fixed(p.length, 2)} m`, px + 48, py + 4, palette.muted, 11, 'left');
  plain(context, 'The bob moves in a horizontal circle', lw / 2, lh - 12, palette.muted, 10, 'center');
};

const drawForces = (context: CanvasRenderingContext2D, frame: { width: number; height: number; lw: number; lh: number; narrow: boolean }, p: ConeParams, showComponents: boolean) => {
  const { width, height, lw, lh, narrow } = frame;
  const d = coneMotion(p);
  const theta = coneRadians(p.degrees);
  const ox = narrow ? width / 2 : lw + (width - lw) / 2;
  const oy = narrow ? lh + 150 : height * 0.52;
  const k = Math.min(70 / (d.tension || 1), (narrow ? 130 : Math.min(150, height * 0.36)) / (d.tension || 1));
  if (!narrow) line(context, lw, 16, lw, height - 16, '#26324d', 1);
  plain(context, 'Forces on the bob', ox, narrow ? lh + 16 : 26, palette.ink, 13, 'center');
  const tx = -Math.sin(theta) * d.tension * k;
  const ty = -Math.cos(theta) * d.tension * k;
  const wy = p.m * G0 * k;
  line(context, ox, oy, ox + tx * 2.2, oy + ty * 2.2, '#3a4868', 1.2, [4, 4]);
  if (showComponents) {
    line(context, ox, oy, ox, oy + ty, palette.red, 1.6, [5, 4]);
    line(context, ox, oy + ty, ox + tx, oy + ty, palette.red, 1.6, [5, 4]);
    plain(context, `T cos θ = ${fixed(d.tension * Math.cos(theta), 2)} N`, ox + 8, oy + ty / 2, palette.red, 10, 'left', 'middle');
    plain(context, `T sin θ = ${fixed(d.net, 2)} N`, ox + tx / 2, oy + ty - 9, palette.red, 10, 'center');
  }
  arrow(context, ox, oy, ox + tx, oy + ty, palette.red, 3);
  arrow(context, ox, oy, ox, oy + wy, palette.yellow, 3);
  arrow(context, ox, oy + wy + 26, ox - d.net * k, oy + wy + 26, palette.green, 3);
  plain(context, `net force = ${fixed(d.net, 2)} N, towards the centre`, ox, oy + wy + 46, palette.green, 11, 'center');
  plain(context, `tension T = ${fixed(d.tension, 2)} N`, ox + tx / 2 - 10, oy + ty / 2, palette.red, 11, 'right', 'middle');
  plain(context, `weight mg = ${fixed(p.m * G0, 2)} N`, ox + 8, oy + wy - 2, palette.yellow, 11);
  circle(context, ox, oy, 8, palette.violet);
};

export const ConeSim = () => {
  const [p, setP] = useState(DEFAULTS);
  const [playing, setPlaying] = useState(true);
  const [showComponents, setShowComponents] = useState(true);
  const phase = useRef(0);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const narrow = isNarrow(width);
    const lw = narrow ? width : width * 0.5;
    const lh = narrow ? 300 : height;
    drawPendulum(context, lw, lh, p, phase.current);
    drawForces(context, { width, height, lw, lh, narrow }, p, showComponents);
  };

  return (
    <div>
      <SimulationCanvas
        label="A bob on a string moving in a horizontal circle, beside a force diagram showing tension, weight and the net force"
        height={{ wide: 400, narrow: 620 }}
        onAdvance={(seconds) => {
          if (playing) phase.current += coneMotion(p).omega * seconds;
        }}
        onDraw={draw}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SliderControl label="String length, L" value={p.length} text={`${fixed(p.length, 2)} m`} min={0.4} max={1.5} step={0.05} onChange={(length) => setP({ ...p, length })} />
        <SliderControl label="Angle to the vertical, θ" value={p.degrees} text={`${p.degrees}°`} min={10} max={60} step={1} onChange={(degrees) => setP({ ...p, degrees })} />
        <SliderControl label="Mass of bob, m" value={p.m} text={`${fixed(p.m, 2)} kg`} min={0.1} max={2} step={0.05} onChange={(m) => setP({ ...p, m })} />
        <ButtonRow>
          <ActionButton label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)} />
        </ButtonRow>
        <ToggleBox label="Show the components of the tension" checked={showComponents} onChange={setShowComponents} />
        <MechReadout lines={readoutLines(p)} />
        <WorkingSteps steps={coneWorking(p)} />
      </ControlBar>
    </div>
  );
};
