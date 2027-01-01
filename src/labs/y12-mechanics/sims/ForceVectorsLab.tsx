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
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { addForces, addNote, resolveForce, RESOLVE_NOTE, type Pair } from './forceVectorsMaths';
import { angleArc, EXAM_INK, examArrow, LABEL_TEXT_PX, rightAngleMark, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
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
  const [isTeaching, setIsTeaching] = useState(true);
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
    if (isTeaching) {
      for (let x = 0; x < width; x += GRID_STEP) line(context, x, 0, x, height, palette.grid, 1);
      for (let y = 0; y < height; y += GRID_STEP) line(context, 0, y, width, y, palette.grid, 1);
    }
    const ink = (colour: string) => (isTeaching ? colour : EXAM_INK);
    const labelPx = (teachingPx: number) => (isTeaching ? teachingPx : LABEL_TEXT_PX);
    const vector = (x1: number, y1: number, x2: number, y2: number, colour: string, width: number, head: number) =>
      isTeaching ? arrow(context, x1, y1, x2, y2, colour, width, head) : examArrow(context, x1, y1, x2, y2);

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
      context.strokeStyle = ink(palette.axis);
      context.lineWidth = 1.5;
      context.fillRect(origin.x - 10, origin.y - 10, 20, 20);
      context.strokeRect(origin.x - 10, origin.y - 10, 20, 20);
    };

    if (mode === 'add') {
      const pa = at(sum.a);
      const pb = at(sum.b);
      const pr = at(sum.resultant);
      const hasAngle = sum.phi > 0.01 && sum.phi < 3.13 && f1 > 0 && f2 > 0;
      if (isTeaching) {
        context.save();
        context.globalAlpha = 0.55;
        arrow(context, pb.x, pb.y, pr.x, pr.y, palette.blue, 2, 8);
        context.restore();
        arrow(context, origin.x, origin.y, pb.x, pb.y, palette.pink, 3, 11);
      }
      vector(pa.x, pa.y, pr.x, pr.y, palette.pink, 2, 8);
      vector(origin.x, origin.y, pa.x, pa.y, palette.blue, 3, 11);
      if (sum.hasResultant) {
        if (isTeaching) resultantArrow(context, origin.x, origin.y, pr.x, pr.y, palette.orange, 4, 13);
        else examArrow(context, origin.x, origin.y, pr.x, pr.y);
      }
      if (hasEquilibrant && sum.hasResultant) {
        const pe = at([-sum.resultant[0], -sum.resultant[1]]);
        vector(origin.x, origin.y, pe.x, pe.y, palette.green, 3.5, 12);
        drawRichText(context, isTeaching ? `balancing force ${fmt(sum.size)} N` : 'F_eq', pe.x + (pe.x < origin.x ? -6 : 6), pe.y + (pe.y > origin.y ? 16 : -8), ink(palette.green), labelPx(12), pe.x < origin.x ? 'right' : 'left');
      }
      square();
      if (f1 > 0) drawRichText(context, isTeaching ? `F₁ ${f1} N` : 'F_1', (origin.x + pa.x) / 2, origin.y + 22, ink(palette.blue), labelPx(12), 'center');
      if (f2 > 0 && isTeaching) drawRichText(context, `F₂ ${f2} N`, (origin.x + pb.x) / 2 - 8, (origin.y + pb.y) / 2 - 8, palette.pink, 12, 'right');
      if (f2 > 0 && !isTeaching) drawRichText(context, 'F_2', (pa.x + pr.x) / 2 + 8, (pa.y + pr.y) / 2, EXAM_INK, LABEL_TEXT_PX);
      if (sum.hasResultant) drawRichText(context, isTeaching ? `R ${fmt(sum.size)} N` : 'F_net', pr.x + 8, pr.y - 8, ink(palette.orange), labelPx(13));
      if (isTeaching && hasAngle) {
        context.strokeStyle = palette.muted;
        context.lineWidth = 1.2;
        context.beginPath();
        context.arc(origin.x, origin.y, 30, -sum.phi, 0);
        context.stroke();
        drawRichText(context, `${angle}°`, origin.x + 36 * Math.cos(sum.phi / 2), origin.y - 36 * Math.sin(sum.phi / 2) + 4, palette.muted, 11);
      }
      if (!isTeaching && f1 > 0 && f2 > 0) {
        if (angle === 90) rightAngleMark(context, pa.x, pa.y, -1, 0, 0, -1);
        if (sum.hasResultant && sum.direction > 0.01) angleArc(context, origin.x, origin.y, 0, -(sum.direction * Math.PI) / 180, `${fmt(sum.direction, 0)}°`);
      }
      if (isTeaching) drawRichText(context, 'VECTOR ADDITION · TIP TO TAIL', 12, 20, palette.muted, 10);

      return;
    }

    const px = at([parts.x, 0]);
    const pt = at([parts.x, parts.y]);
    vector(origin.x, origin.y, px.x, px.y, palette.blue, 3, 11);
    vector(px.x, px.y, pt.x, pt.y, palette.pink, 3, 11);
    vector(origin.x, origin.y, pt.x, pt.y, palette.orange, 4, 13);
    if (parts.x > 8 && parts.y > 8) {
      if (isTeaching) {
        context.strokeStyle = palette.muted;
        context.lineWidth = 1.2;
        context.strokeRect(px.x - 10, px.y - 10, 10, 10);
      } else rightAngleMark(context, px.x, px.y, -1, 0, 0, -1);
    }
    if (parts.theta > 0.01) {
      if (isTeaching) {
        context.strokeStyle = palette.muted;
        context.beginPath();
        context.arc(origin.x, origin.y, 32, -parts.theta, 0);
        context.stroke();
        drawRichText(context, `θ ${theta}°`, origin.x + 40 * Math.cos(parts.theta / 2), origin.y - 40 * Math.sin(parts.theta / 2) + 4, palette.muted, 11);
      } else angleArc(context, origin.x, origin.y, 0, -parts.theta, `${theta}°`);
    }
    square();
    if (parts.x > 1) drawRichText(context, isTeaching ? `Fₓ = F cos θ = ${fmt(parts.x)} N` : 'F_x', (origin.x + px.x) / 2, origin.y + 22, ink(palette.blue), labelPx(12), 'center');
    if (parts.y > 1) drawRichText(context, isTeaching ? `Fᵧ = F sin θ = ${fmt(parts.y)} N` : 'F_y', px.x + 10, (px.y + pt.y) / 2, ink(palette.pink), labelPx(12));
    if (force > 0) drawRichText(context, isTeaching ? `F ${force} N` : 'F', (origin.x + pt.x) / 2 - 10, (origin.y + pt.y) / 2 - 10, ink(palette.orange), labelPx(13), 'right');
    if (isTeaching) drawRichText(context, 'RESOLVING INTO COMPONENTS', 12, 20, palette.muted, 10);
  };

  const [resultantX, resultantY] = sum.resultant;
  const addWorking = `Working: $R_{x} = F_{1} + F_{2}\\cos\\theta = ${f1} + ${f2}\\cos ${angle}^{\\circ} = ${fmt(resultantX)}\\,\\mathrm{N}$, $R_{y} = F_{2}\\sin\\theta = ${fmt(resultantY)}\\,\\mathrm{N}$, $R = \\sqrt{R_{x}^{2} + R_{y}^{2}} = \\sqrt{(${fmt(resultantX)})^{2} + (${fmt(resultantY)})^{2}} = ${fmt(sum.size)}\\,\\mathrm{N}$.`;
  const resolveWorking = `Working: $F_{x} = F\\cos\\theta = ${force}\\cos ${theta}^{\\circ} = ${fmt(parts.x)}\\,\\mathrm{N}$, $F_{y} = F\\sin\\theta = ${force}\\sin ${theta}^{\\circ} = ${fmt(parts.y)}\\,\\mathrm{N}$, check $\\sqrt{(${fmt(parts.x)})^{2} + (${fmt(parts.y)})^{2}} = ${fmt(parts.check)}\\,\\mathrm{N}$.`;

  return (
    <div>
      <SegmentedControl label="Lab mode" value={mode} options={MODES} onChange={setMode} />
      <SimulationCanvas label="Force vectors added tip to tail with the resultant" height={{ wide: 400, narrow: 320 }} onDraw={draw} />
      <ControlBar>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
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
            <Typography role="status" component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
              <MathText>{addWorking}</MathText>
            </Typography>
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
            <Typography role="status" component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
              <MathText>{resolveWorking}</MathText>
            </Typography>
            <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
              <MathText>{RESOLVE_NOTE}</MathText>
            </Typography>
          </>
        )}
      </ControlBar>
    </div>
  );
};
