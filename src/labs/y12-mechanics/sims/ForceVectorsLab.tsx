import ToggleButton from '@mui/material/ToggleButton';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { addForces, addNote, resolveForce, RESOLVE_NOTE, type Pair } from './forceVectorsMaths';
import { resultantArrow } from './resultantArrow';
import { SegmentedControl } from '../../../simulation/SegmentedControl';

const MODES = [
  ['add', 'Add two forces'],
  ['comp', 'Resolve one force'],
] as const;
const GRID_STEP = 32;
const MIN_SPAN = 200;

type Mode = (typeof MODES)[number][0];

export const ForceVectorsLab = () => {
  const [mode, setMode] = useState<Mode>('add');
  const [f1, setF1] = useState(300);
  const [f2, setF2] = useState(400);
  const [angle, setAngle] = useState(90);
  const [hasEquilibrant, setHasEquilibrant] = useState(false);
  const [force, setForce] = useState(500);
  const [theta, setTheta] = useState(30);
  const sum = addForces(f1, f2, angle);
  const parts = resolveForce(force, theta);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    for (let x = 0; x < width; x += GRID_STEP) line(context, x, 0, x, height, palette.grid, 1);
    for (let y = 0; y < height; y += GRID_STEP) line(context, 0, y, width, y, palette.grid, 1);

    const points: Pair[] =
      mode === 'add'
        ? [[0, 0], sum.a, sum.b, sum.resultant, ...(hasEquilibrant ? [[-sum.resultant[0], -sum.resultant[1]] as Pair] : [])]
        : [[0, 0], [parts.x, 0], [parts.x, parts.y], [0, parts.y]];
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const span = Math.max(maxX - minX, maxY - minY, MIN_SPAN);
    const scale = Math.min((width - 160) / Math.max(maxX - minX, span * 0.5), (height - 90) / Math.max(maxY - minY, span * 0.35));
    const cx = (width - (maxX - minX) * scale) / 2 - minX * scale;
    const cy = (height + (maxY - minY) * scale) / 2 + minY * scale + 8;
    const at = ([x, y]: Pair) => ({ x: cx + x * scale, y: cy - y * scale });
    const origin = at([0, 0]);
    const square = () => {
      context.fillStyle = palette.background;
      context.strokeStyle = palette.axis;
      context.lineWidth = 1.5;
      context.fillRect(origin.x - 10, origin.y - 10, 20, 20);
      context.strokeRect(origin.x - 10, origin.y - 10, 20, 20);
    };

    if (mode === 'add') {
      const pa = at(sum.a);
      const pb = at(sum.b);
      const pr = at(sum.resultant);
      context.save();
      context.globalAlpha = 0.55;
      arrow(context, pb.x, pb.y, pr.x, pr.y, palette.blue, 2, 8);
      context.restore();
      arrow(context, pa.x, pa.y, pr.x, pr.y, palette.pink, 2, 8);
      arrow(context, origin.x, origin.y, pa.x, pa.y, palette.blue, 3, 11);
      arrow(context, origin.x, origin.y, pb.x, pb.y, palette.pink, 3, 11);
      if (sum.hasResultant) resultantArrow(context, origin.x, origin.y, pr.x, pr.y, palette.orange, 4, 13);
      if (hasEquilibrant && sum.hasResultant) {
        const pe = at([-sum.resultant[0], -sum.resultant[1]]);
        arrow(context, origin.x, origin.y, pe.x, pe.y, palette.green, 3.5, 12);
        drawRichText(context, `balancing force ${fmt(sum.size)} N`, pe.x + (pe.x < origin.x ? -6 : 6), pe.y + (pe.y > origin.y ? 16 : -8), palette.green, 12, pe.x < origin.x ? 'right' : 'left');
      }
      square();
      if (f1 > 0) drawRichText(context, `F₁ ${f1} N`, (origin.x + pa.x) / 2, origin.y + 22, palette.blue, 12, 'center');
      if (f2 > 0) drawRichText(context, `F₂ ${f2} N`, (origin.x + pb.x) / 2 - 8, (origin.y + pb.y) / 2 - 8, palette.pink, 12, 'right');
      if (sum.hasResultant) drawRichText(context, `R ${fmt(sum.size)} N`, pr.x + 8, pr.y - 8, palette.orange, 13);
      if (sum.phi > 0.01 && sum.phi < 3.13 && f1 > 0 && f2 > 0) {
        context.strokeStyle = palette.muted;
        context.lineWidth = 1.2;
        context.beginPath();
        context.arc(origin.x, origin.y, 30, -sum.phi, 0);
        context.stroke();
        drawRichText(context, `${angle}°`, origin.x + 36 * Math.cos(sum.phi / 2), origin.y - 36 * Math.sin(sum.phi / 2) + 4, palette.muted, 11);
      }
      drawRichText(context, 'VECTOR ADDITION · TIP TO TAIL', 12, 20, palette.muted, 10);

      return;
    }

    const px = at([parts.x, 0]);
    const pt = at([parts.x, parts.y]);
    arrow(context, origin.x, origin.y, px.x, px.y, palette.blue, 3, 11);
    arrow(context, px.x, px.y, pt.x, pt.y, palette.pink, 3, 11);
    arrow(context, origin.x, origin.y, pt.x, pt.y, palette.orange, 4, 13);
    if (parts.x > 8 && parts.y > 8) {
      context.strokeStyle = palette.muted;
      context.lineWidth = 1.2;
      context.strokeRect(px.x - 10, px.y - 10, 10, 10);
    }
    if (parts.theta > 0.01) {
      context.strokeStyle = palette.muted;
      context.beginPath();
      context.arc(origin.x, origin.y, 32, -parts.theta, 0);
      context.stroke();
      drawRichText(context, `θ ${theta}°`, origin.x + 40 * Math.cos(parts.theta / 2), origin.y - 40 * Math.sin(parts.theta / 2) + 4, palette.muted, 11);
    }
    square();
    if (parts.x > 1) drawRichText(context, `Fₓ = F cos θ = ${fmt(parts.x)} N`, (origin.x + px.x) / 2, origin.y + 22, palette.blue, 12, 'center');
    if (parts.y > 1) drawRichText(context, `Fᵧ = F sin θ = ${fmt(parts.y)} N`, px.x + 10, (px.y + pt.y) / 2, palette.pink, 12);
    if (force > 0) drawRichText(context, `F ${force} N`, (origin.x + pt.x) / 2 - 10, (origin.y + pt.y) / 2 - 10, palette.orange, 13, 'right');
    drawRichText(context, 'RESOLVING INTO COMPONENTS', 12, 20, palette.muted, 10);
  };

  return (
    <div>
      <SegmentedControl label="Lab mode" value={mode} options={MODES} onChange={setMode} />
      <SimulationCanvas label="Force vectors added tip to tail with the resultant" height={{ wide: 400, narrow: 320 }} onDraw={draw} />
      <ControlBar>
        {mode === 'add' ? (
          <>
            <SliderControl label="Force F₁ (along the x-axis)" value={f1} text={`${f1} N`} min={0} max={600} step={10} onChange={setF1} />
            <SliderControl label="Force F₂" value={f2} text={`${f2} N`} min={0} max={600} step={10} onChange={setF2} />
            <SliderControl label="Angle between them" value={angle} text={`${angle}°`} min={0} max={180} step={5} onChange={setAngle} />
            <ToggleButton size="small" value="equilibrant" selected={hasEquilibrant} onChange={() => setHasEquilibrant((shown) => !shown)} sx={{ gridColumn: '1 / -1', justifySelf: 'start' }}>
              Show the balancing force
            </ToggleButton>
            <Readout>
              Resultant, R <strong>{fmt(sum.size)} N</strong> · Direction from F₁ <strong>{sum.hasResultant ? `${fmt(sum.direction, 2)}°` : '–'}</strong> · Horizontal part <strong>{fmt(sum.resultant[0])} N</strong> · Vertical part{' '}
              <strong>{fmt(sum.resultant[1])} N</strong>
            </Readout>
            <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
              <MathText>{addNote(angle, hasEquilibrant)}</MathText>
            </Typography>
          </>
        ) : (
          <>
            <SliderControl label="Force F" value={force} text={`${force} N`} min={0} max={600} step={10} onChange={setForce} />
            <SliderControl label="Angle above horizontal, θ" value={theta} text={`${theta}°`} min={0} max={90} step={1} onChange={setTheta} />
            <Readout>
              Horizontal, <MathText>{'$F_{x}$'}</MathText> <strong>{fmt(parts.x)} N</strong> · Vertical, <MathText>{'$F_{y}$'}</MathText> <strong>{fmt(parts.y)} N</strong> · Check: <MathText>{'$\\sqrt{F_{x}^{2} + F_{y}^{2}}$'}</MathText>{' '}
              <strong>{fmt(parts.check)} N</strong>
            </Readout>
            <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
              <MathText>{RESOLVE_NOTE}</MathText>
            </Typography>
          </>
        )}
      </ControlBar>
    </div>
  );
};
