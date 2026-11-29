import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SelectControl, SliderControl, type SelectOption } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { LIGHT_SPEED, MATERIALS, refract, refractionEquation, refractionVerdict, type Refraction } from './snell';

type Choice = { readonly top: number; readonly bottom: number; readonly incidence: number };

const OPTIONS: readonly SelectOption[] = MATERIALS.map(({ name, index }, i) => ({ value: String(i), label: `${name} (n = ${index.toFixed(2)})` }));
const RADIANS = Math.PI / 180;
const BASE_TINT = 0.05;
const TINT_PER_INDEX = 0.12;

const drawArc = (context: CanvasRenderingContext2D, cx: number, cy: number, radius: number, from: number, to: number, color: string) => {
  context.strokeStyle = color;
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(cx, cy, radius, from, to);
  context.stroke();
};

const drawRefraction = ({ context, width, height }: CanvasFrame, topName: string, bottomName: string, result: Refraction) => {
  const { n1, n2, incidence, isTotalInternal, refraction, critical } = result;
  clear(context, width, height);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width * 0.42, height * 0.46);
  const angle = incidence * RADIANS;
  const isNarrow = width < NARROW_WIDTH_PX;

  context.fillStyle = palette.cyan;
  context.globalAlpha = BASE_TINT + TINT_PER_INDEX * (n1 - 1);
  context.fillRect(0, 0, width, cy);
  context.globalAlpha = BASE_TINT + TINT_PER_INDEX * (n2 - 1);
  context.fillRect(0, cy, width, height - cy);
  context.globalAlpha = 1;
  line(context, 0, cy, width, cy, palette.axis, 2);
  drawRichText(context, `${topName} · n = ${n1.toFixed(2)}`, 12, 46, palette.ink, 13);
  drawRichText(context, `${bottomName} · n = ${n2.toFixed(2)}`, 12, height - 12, palette.ink, 13);
  line(context, cx, cy - radius - 10, cx, cy + radius + 10, palette.muted, 1, [5, 5]);
  drawRichText(context, 'normal', cx + 6, cy - radius, palette.muted, 11);

  const startX = cx - radius * Math.sin(angle);
  const startY = cy - radius * Math.cos(angle);
  line(context, startX, startY, cx, cy, palette.orange, 3);
  arrow(context, startX, startY, cx - (radius / 2) * Math.sin(angle), cy - (radius / 2) * Math.cos(angle), palette.orange, 3, 10);

  context.globalAlpha = isTotalInternal ? 1 : 0.3;
  line(context, cx, cy, cx + radius * Math.sin(angle), cy - radius * Math.cos(angle), palette.orange, isTotalInternal ? 3 : 2);
  context.globalAlpha = 1;

  if (refraction !== undefined) {
    const bent = refraction * RADIANS;
    line(context, cx, cy, cx + radius * Math.sin(bent), cy + radius * Math.cos(bent), palette.cyan, 3);
    arrow(context, cx + radius * 0.4 * Math.sin(bent), cy + radius * 0.4 * Math.cos(bent), cx + radius * 0.6 * Math.sin(bent), cy + radius * 0.6 * Math.cos(bent), palette.cyan, 3, 9);
    if (refraction > 0.5) {
      drawArc(context, cx, cy, 52, Math.PI / 2 - bent, Math.PI / 2, palette.cyan);
      drawRichText(context, `θ₂ = ${fmt(refraction, 3)}°`, cx + 58 * Math.sin(bent / 2) + 6, cy + 64 * Math.cos(bent / 2) + 4, palette.cyan, 12);
    }
  }
  if (incidence > 0.5) {
    drawArc(context, cx, cy, 44, -Math.PI / 2 - angle, -Math.PI / 2, palette.orange);
    const labelAngle = Math.min(angle + 0.35, 1.45);
    drawRichText(context, `θ₁ = ${incidence}°`, cx - 64 * Math.sin(labelAngle) - 4, cy - 64 * Math.cos(labelAngle) + 4, palette.orange, 12, 'right');
  }
  if (critical !== undefined) {
    const limit = critical * RADIANS;
    line(context, cx, cy, cx - radius * 0.8 * Math.sin(limit), cy - radius * 0.8 * Math.cos(limit), palette.yellow, 1.2, [2, 4]);
    drawRichText(context, 'critical angle', cx - radius * 0.82 * Math.sin(limit) - 4, cy - radius * 0.82 * Math.cos(limit), palette.yellow, 10, 'right');
  }
  drawRichText(context, isTotalInternal ? 'no refracted ray' : 'refracted ray', cx + 14, cy + radius * 0.95, isTotalInternal ? palette.red : palette.cyan, isNarrow ? 10 : 11);
};

export const SnellLab = () => {
  const [choice, setChoice] = useState<Choice>({ top: 2, bottom: 0, incidence: 40 });
  const top = MATERIALS[choice.top];
  const bottom = MATERIALS[choice.bottom];
  if (!top || !bottom) throw new Error(`SnellLab material ${choice.top}/${choice.bottom}`);
  const result = refract(top.index, bottom.index, choice.incidence);
  const verdict = refractionVerdict(result, top.name);
  const update = (change: Partial<Choice>) => setChoice({ ...choice, ...change });

  return (
    <div>
      <SimulationCanvas label="A light ray refracting at a boundary between two materials" height={{ wide: 320, narrow: 300 }} onDraw={(frame) => drawRefraction(frame, top.name, bottom.name, result)} />
      <ControlBar>
        <SelectControl label="Top material (where the ray starts)" value={String(choice.top)} options={OPTIONS} onChange={(value) => update({ top: Number(value) })} />
        <SelectControl label="Bottom material" value={String(choice.bottom)} options={OPTIONS} onChange={(value) => update({ bottom: Number(value) })} />
        <SliderControl label="Angle of incidence, θ₁" value={choice.incidence} text={`${choice.incidence}°`} min={0} max={89} step={1} onChange={(incidence) => update({ incidence })} />
        <Button variant="outlined" size="small" onClick={() => update({ top: choice.bottom, bottom: choice.top })}>
          Swap the materials
        </Button>
        <Readout>
          <MathText>{'Angle of refraction, $\\theta_{2}$:'}</MathText> <strong>{result.refraction === undefined ? 'none (TIR)' : `${fmt(result.refraction, 3)}°`}</strong>
          <br />
          Critical angle: <strong>{result.critical === undefined ? 'none: n₁ < n₂' : `${fmt(result.critical, 3)}°`}</strong>
          <br />
          Speed in top (m s⁻¹): <strong>{fmt(LIGHT_SPEED / top.index)}</strong>
          <br />
          Speed in bottom (m s⁻¹): <strong>{fmt(LIGHT_SPEED / bottom.index)}</strong>
        </Readout>
        <Alert severity={verdict.severity}>{verdict.text}</Alert>
        <MathText>{`$$${refractionEquation(result)}$$`}</MathText>
      </ControlBar>
    </div>
  );
};
