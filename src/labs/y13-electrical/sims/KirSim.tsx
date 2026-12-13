import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { Lines } from '../../../components/content/Lines';
import { GREEN, ROSE, WIRE, arrowHead, cellV, chevron, dot, resistorV } from '../../../simulation/circuitDrawing';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { DEFAULT_CHOICES, arrowUp, junctionEquation, kirchhoffWorking, loopEquation, negativeCurrents, signedCurrents, solveCircuit, twoPlaces, type KirchhoffChoices } from './kirchhoffMaths';

const YELLOW = '#ffd76a';
const CYAN = palette.cyan;
const NARROW_CANVAS_PX = 520;

type Hit = { readonly x: number; readonly y: number; readonly radius: number; readonly flip: (choices: KirchhoffChoices) => KirchhoffChoices };

const flipArrow =
  (k: number) =>
  ({ d: [first, second, third], ...rest }: KirchhoffChoices): KirchhoffChoices => ({ ...rest, d: [k === 0 ? -first : first, k === 1 ? -second : second, k === 2 ? -third : third] });
const flipLeft = (choices: KirchhoffChoices): KirchhoffChoices => ({ ...choices, left: -choices.left });
const flipRight = (choices: KirchhoffChoices): KirchhoffChoices => ({ ...choices, right: -choices.right });

const plusMinus = (c: CanvasRenderingContext2D, x: number, y: number, sign: number) => {
  const color = sign > 0 ? '#ff8a7a' : '#87bbec';
  c.fillStyle = 'rgba(7,11,23,.85)';
  c.beginPath();
  c.arc(x, y, 8, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = color;
  c.lineWidth = 1.4;
  c.stroke();
  line(c, x - 4, y, x + 4, y, color, 2);
  if (sign > 0) line(c, x, y - 4, x, y + 4, color, 2);
};

const loopArc = (c: CanvasRenderingContext2D, x: number, y: number, radius: number, isClockwise: boolean, color: string, label: string) => {
  const start = isClockwise ? -Math.PI / 2 + 0.45 : -Math.PI / 2 - 0.45;
  const end = isClockwise ? start + 1.75 * Math.PI : start - 1.75 * Math.PI;
  c.save();
  c.strokeStyle = color;
  c.lineWidth = 2;
  c.setLineDash([5, 4]);
  c.beginPath();
  c.arc(x, y, radius, start, end, !isClockwise);
  c.stroke();
  c.restore();
  arrowHead(c, x + radius * Math.cos(end), y + radius * Math.sin(end), end + (isClockwise ? Math.PI / 2 : -Math.PI / 2), color, 9);
  if (radius < 30) drawRichText(c, label, x, y, color, 12, 'center', 'middle');
  else {
    drawRichText(c, label, x, y - 5, color, 12, 'center', 'middle');
    drawRichText(c, 'ΣV = 0', x, y + 12, color, 12, 'center', 'middle');
  }
};

type KirSimProps = { readonly children?: ReactNode };

/** The explorer, then its children, then the method table that follows the student's choices. */
export const KirSim = ({ children }: KirSimProps) => {
  const [e1, setE1] = useState(12);
  const [r1, setR1] = useState(4);
  const [e2, setE2] = useState(6);
  const [r2, setR2] = useState(2);
  const [r3, setR3] = useState(6);
  const [choices, setChoices] = useState(DEFAULT_CHOICES);
  const hits = useRef<readonly Hit[]>([]);

  const circuit = { e1, e2, r1, r2, r3 };
  const real = solveCircuit(circuit);
  const values = signedCurrents(circuit, choices);
  const junction = junctionEquation(values, choices);
  const left = loopEquation('left', circuit, values, choices);
  const right = loopEquation('right', circuit, values, choices);
  const negatives = negativeCurrents(values);
  const charging = `${real.i2 > 1e-6 ? ' Cell 2 is being charged: current really flows down into its + terminal.' : ''}${real.i1 < -1e-6 ? ' Cell 1 is being charged: current really flows down into its + terminal.' : ''}`;
  const names = negatives.map((k) => `$\\mathrm{I}_${k + 1}$`).join(' and ');
  const negativeText = negatives.length
    ? ` ${names} ${negatives.length > 1 ? 'are' : 'is'} negative: ${negatives.length > 1 ? 'those currents really flow' : 'that current really flows'} against ${negatives.length > 1 ? 'their arrows' : 'its arrow'}. The sign tells you the true direction.`
    : ' All three currents are positive, so every arrow points the way the current really flows.';

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const isNarrow = W < NARROW_CANVAS_PX;
    const cx = W / 2;
    const reach = Math.min(260, W * 0.36);
    const xl = isNarrow ? 62 : Math.max(50, cx - reach);
    const xr = isNarrow ? W - 62 : Math.min(W - 50, cx + reach);
    const T = 44;
    const B = H - 44;
    const rTop = T + (B - T) * 0.12;
    const rH = (B - T) * 0.22;
    const rBot = rTop + rH;
    const yArrow = T + (B - T) * 0.86;
    const yCell = T + (B - T) * 0.6;
    const found: Hit[] = [];

    line(c, xl, T, xr, T, WIRE, 2);
    line(c, xl, B, xr, B, WIRE, 2);
    for (const x of [xl, xr]) {
      line(c, x, B, x, yCell + 7, WIRE, 2);
      cellV(c, x, yCell, '');
      line(c, x, yCell - 5, x, rBot, WIRE, 2);
      resistorV(c, x, rTop, rH, '', palette.ink);
      line(c, x, T, x, rTop, WIRE, 2);
    }
    drawRichText(c, isNarrow ? 'ε₁' : `ε₁ = ${e1} V`, xl - 20, yCell + 4, palette.ink, 12, 'right');
    drawRichText(c, isNarrow ? 'R₁' : `R₁ = ${r1} Ω`, xl - 14, rTop + rH / 2, palette.ink, 12, 'right', 'middle');
    drawRichText(c, isNarrow ? 'ε₂' : `ε₂ = ${e2} V`, xr + 20, yCell + 4, palette.ink, 12);
    drawRichText(c, isNarrow ? 'R₂' : `R₂ = ${r2} Ω`, xr + 14, rTop + rH / 2, palette.ink, 12, 'left', 'middle');
    line(c, cx, T, cx, rTop, WIRE, 2);
    resistorV(c, cx, rTop, rH, '', palette.ink);
    line(c, cx, rBot, cx, B, WIRE, 2);
    drawRichText(c, isNarrow ? 'R₃' : `R₃ = ${r3} Ω`, cx + 14, rTop + rH / 2, palette.ink, 12, 'left', 'middle');
    dot(c, cx, T, 5, palette.ink);
    dot(c, cx, B, 5, palette.ink);
    drawRichText(c, `X  (+${real.topVolts.toFixed(2)} V)`, cx, T - 12, GREEN, 12, 'center');
    drawRichText(c, 'Y  (0 V)', cx, B + 20, palette.muted, 12, 'center');

    // current arrows
    const arrows = [[xl, YELLOW, 'right'], [xr, CYAN, 'left'], [cx, ROSE, 'left']] as const;
    arrows.forEach(([x, color, align], k) => {
      chevron(c, x, yArrow, arrowUp(k, choices) ? -Math.PI / 2 : Math.PI / 2, color);
      const name = `I${'₁₂₃'[k]}`;
      drawRichText(c, isNarrow ? name : `${name} = ${twoPlaces(values[k] ?? 0)} A`, x + (align === 'right' ? -14 : 14), yArrow, color, 12, align, 'middle');
      found.push({ x, y: yArrow, radius: 18, flip: flipArrow(k) });
    });

    // voltage loops
    const radius = isNarrow ? 24 : Math.max(26, Math.min(48, (cx - xl) * 0.22, (B - T) * 0.2));
    const yLoop = T + (B - T) * 0.4;
    const xLeft = isNarrow ? (xl + cx) / 2 + 4 : (xl + cx) / 2;
    const xRight = isNarrow ? (cx + xr) / 2 + 10 : cx + (xr - cx) * 0.56;
    loopArc(c, xLeft, yLoop, radius, choices.left > 0, GREEN, isNarrow ? 'left' : 'left loop');
    loopArc(c, xRight, yLoop, radius, choices.right > 0, palette.violet, isNarrow ? 'right' : 'right loop');
    found.push({ x: xLeft, y: yLoop, radius: radius + 12, flip: flipLeft }, { x: xRight, y: yLoop, radius: radius + 12, flip: flipRight });
    drawRichText(c, 'click an arrow or a loop to reverse it', isNarrow ? 8 : 14, H - 8, palette.muted, 11);

    // + and - on cells and resistors
    for (const x of [xl + 18, xr - 18]) {
      plusMinus(c, x, yCell - 13, 1);
      plusMinus(c, x, yCell + 14, -1);
    }
    [[xl + 18, 0], [xr - 18, 1], [cx + 18, 2]].forEach(([x = 0, k = 0]) => {
      const up = arrowUp(k, choices);
      plusMinus(c, x, rBot - 2, up ? 1 : -1);
      plusMinus(c, x, rTop + 2, up ? -1 : 1);
    });
    hits.current = found;
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const { offsetX, offsetY } = event.nativeEvent;
    const hit = hits.current.filter(({ x, y, radius }) => Math.hypot(x - offsetX, y - offsetY) <= radius).sort((a, b) => a.radius - b.radius)[0];
    if (hit) setChoices(hit.flip(choices));
  };

  const row = (name: string, rule: string, equation: { tex: string; numbers: string; sum: number }) => (
    <tr>
      <th scope="row">
        <b>{name}</b>
        <br />
        <MathText>{rule}</MathText>
      </th>
      <td>
        <MathText>{`$${equation.tex}$`}</MathText>
      </td>
      <td>
        = {equation.numbers} = {twoPlaces(equation.sum)} ✓
      </td>
    </tr>
  );

  return (
    <div>
      <SimulationCanvas label="Two cells and three resistors joined at junctions X and Y, with clickable current and loop arrows" height={{ wide: 380, narrow: 380 }} onDraw={draw} onPointerDown={onPointerDown} />
      <ControlBar>
        <SliderControl label="Cell 1, ε₁" value={e1} text={`${e1} V`} min={0} max={24} step={0.5} onChange={setE1} />
        <SliderControl label="R₁" value={r1} text={`${r1.toFixed(1)} Ω`} min={0.5} max={20} step={0.5} onChange={setR1} />
        <SliderControl label="Cell 2, ε₂" value={e2} text={`${e2.toFixed(1)} V`} min={0} max={24} step={0.5} onChange={setE2} />
        <SliderControl label="R₂" value={r2} text={`${r2.toFixed(1)} Ω`} min={0.5} max={20} step={0.5} onChange={setR2} />
        <SliderControl label="R₃" value={r3} text={`${r3.toFixed(1)} Ω`} min={0.5} max={20} step={0.5} onChange={setR3} />
      </ControlBar>
      <ControlBar>
        <Typography component="span">Reverse:</Typography>
        {[0, 1, 2].map((k) => (
          <Button key={k} variant="outlined" onClick={() => setChoices(flipArrow(k))}>
            <MathText>{`$\\mathrm{I}_${k + 1}$`}</MathText>
          </Button>
        ))}
        <Button variant="outlined" onClick={() => setChoices(flipLeft(choices))}>
          left loop
        </Button>
        <Button variant="outlined" onClick={() => setChoices(flipRight(choices))}>
          right loop
        </Button>
        <Button variant="contained" onClick={() => setChoices(DEFAULT_CHOICES)}>
          Reset
        </Button>
        <WorkingSteps steps={kirchhoffWorking(circuit, choices)} />
      </ControlBar>
      <Readout>
        <div style={{ overflowX: 'auto' }}>
        <table>
          <tbody>
            <tr>
              <th scope="row">
                <b>Your currents</b>
              </th>
              <td colSpan={2}>
                I₁ = <strong>{twoPlaces(values[0])} A</strong> · I₂ = <strong>{twoPlaces(values[1])} A</strong> · I₃ = <strong>{twoPlaces(values[2])} A</strong>
              </td>
            </tr>
            {row('Junction Y', '$\\Sigma \\mathrm{I} = 0$, in +, out −', junction)}
            {row('Left loop', `$\\Sigma V = 0$, ${left.isClockwise ? 'clockwise' : 'anticlockwise'}`, left)}
            {row('Right loop', `$\\Sigma V = 0$, ${right.isClockwise ? 'clockwise' : 'anticlockwise'}`, right)}
          </tbody>
        </table>
        </div>
        {charging &&<p>{charging.trim()}</p>}
      </Readout>

      {children}

      <div style={{ overflowX: 'auto' }}>
      <table>
        <thead>
          <tr>
            <th>Step</th>
            <th>Equation</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              1 <b>Draw a current arrow in each branch.</b> Any direction will do. If you guess wrong, that current just comes out negative.
            </td>
            <td>no equation yet</td>
          </tr>
          <tr>
            <td>
              2 <b>Mark + and − on every component.</b> Cells: the long plate is +. Resistors: + where your current arrow goes in, − where it comes out.
            </td>
            <td>no equation yet</td>
          </tr>
          <tr>
            <td>
              <Lines lines={[`3 **Junction Y: $\\Sigma \\mathrm{I} = 0$.** Count currents arriving at Y as + and leaving as −. With your arrows, ${junction.words}.`]} />
            </td>
            <td>
              <MathText>{`$${junction.tex}$`}</MathText>
            </td>
          </tr>
          <tr>
            <td>
              <Lines lines={[`4 **Left loop: $\\Sigma V = 0$, ${left.isClockwise ? 'clockwise' : 'anticlockwise'}.** ${left.words}`]} />
            </td>
            <td>
              <MathText>{`$${left.tex}$`}</MathText>
            </td>
          </tr>
          <tr>
            <td>
              <Lines lines={[`5 **Right loop: $\\Sigma V = 0$, ${right.isClockwise ? 'clockwise' : 'anticlockwise'}.** ${right.words}`]} />
            </td>
            <td>
              <MathText>{`$${right.tex}$`}</MathText>
            </td>
          </tr>
          <tr>
            <td>
              <Lines lines={[`6 **Solve the three equations.** A negative answer means that current really flows against your arrow. Your equations are still correct: the minus sign takes care of it.${negativeText}${charging}`]} />
            </td>
            <td>
              <MathText>{`$\\mathrm{I}_1=${twoPlaces(values[0])}\\ \\text{A},\\ \\mathrm{I}_2=${twoPlaces(values[1])}\\ \\text{A},\\ \\mathrm{I}_3=${twoPlaces(values[2])}\\ \\text{A}$`}</MathText>
            </td>
          </tr>
          <tr>
            <td>
              ? <b>Does the direction you choose matter? Try it.</b> Click any current arrow or loop in the diagram (or use the buttons under it) and watch rows 3 to 6 change. Reversing a <strong>loop</strong> flips the sign of every term in that
              loop's equation: it's the same equation multiplied by −1, and −0 = 0. Reversing a <strong>current arrow</strong> flips the sign of that current wherever it appears, and its answer comes out negative. Either way, the physics doesn't
              change: the real currents are the same, only the signs in your working change.
            </td>
            <td>
              <MathText>{'$-(\\Sigma V) = 0 \\;\\Leftrightarrow\\; \\Sigma V = 0$'}</MathText>
            </td>
          </tr>
        </tbody>
      </table>
      </div>
    </div>
  );
};
