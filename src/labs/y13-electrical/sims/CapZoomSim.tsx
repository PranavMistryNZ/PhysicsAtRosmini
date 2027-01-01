import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { ControlBar, Readout } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { eng } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WIRE, arrowHead } from '../../../simulation/circuitDrawing';
import { Lines } from '../../../components/content/Lines';
import { rcCircuit } from './RcCircuit';
import { useRcCircuit } from './RcSim';

const ELECTRON = '#7fb2ff';
const PLUS = '#ff8a7a';
const PUSH = '#8fd694';
const REPEL = '#ffb36b';
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const electron = (c: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
  c.fillStyle = ELECTRON;
  c.beginPath();
  c.arc(x, y, radius, 0, Math.PI * 2);
  c.fill();
  line(c, x - radius * 0.5, y, x + radius * 0.5, y, '#0b1020', 1.6);
};

const ion = (c: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
  c.strokeStyle = PLUS;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, radius, 0, Math.PI * 2);
  c.stroke();
  line(c, x - radius * 0.5, y, x + radius * 0.5, y, PLUS, 2);
  line(c, x, y - radius * 0.5, x, y + radius * 0.5, PLUS, 2);
};

const sideArrow = (c: CanvasRenderingContext2D, x1: number, y: number, x2: number, color: string) => {
  if (Math.abs(x2 - x1) < 2) return;
  line(c, x1, y, x2, y, color, 3);
  arrowHead(c, x2, y, x2 > x1 ? 0 : Math.PI, color, 7);
};

const ring = (c: CanvasRenderingContext2D, x: number, y: number) => {
  c.strokeStyle = '#fff';
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(x, y, 11, 0, Math.PI * 2);
  c.stroke();
};

export const CapZoomSim = () => {
  const circuit = useRcCircuit();
  const { pos, started, volts, current, emf, slow } = circuit;

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const k = rcCircuit;
    const fill = clamp(k.volts / k.emf, 0, 1);
    const isNarrow = W < NARROW_WIDTH_PX;
    const cx = W / 2;
    const gap = Math.min(170, W * (isNarrow ? 0.34 : 0.22));
    const ph = isNarrow ? 170 : 200;
    const cy = isNarrow ? 138 : H / 2 - 10;
    const lx = cx - gap / 2;
    const rx = cx + gap / 2;
    const pt = cy - ph / 2;
    const pb = cy + ph / 2;
    const pw = 12;
    c.fillStyle = '#c9ced9';
    c.fillRect(lx - pw, pt, pw, ph);
    c.fillRect(rx, pt, pw, ph);
    drawRichText(c, '+ plate', lx - pw / 2, pt - 10, PLUS, 12, 'center');
    drawRichText(c, '− plate', rx + pw / 2, pt - 10, ELECTRON, 12, 'center');

    const xL = 12;
    const xR = W - 12;
    line(c, xL, cy, lx - pw, cy, WIRE, 3);
    line(c, rx + pw, cy, xR, cy, WIRE, 3);
    drawRichText(c, isNarrow ? 'to +' : 'to the + terminal', xL + 2, cy + 22, palette.muted, 11);
    drawRichText(c, isNarrow ? 'from −' : 'from the − terminal', xR - 2, cy + 22, palette.muted, 11, 'right');
    const spacing = 28;
    const offset = ((-circuit.dots % spacing) + spacing) % spacing;
    const exX = rx + pw + (isNarrow ? 34 : 46);
    for (let x = xL + offset; x < lx - pw - 6; x += spacing) electron(c, x, cy, 5.5);
    for (let x = rx + pw + 6 + offset; x < xR; x += spacing) if (Math.abs(x - exX) >= 12) electron(c, x, cy, 5.5);

    const count = Math.round(fill * 12);
    for (let n = 0; n < count; n++) {
      const y = pt + ((n + 0.5) * ph) / count;
      electron(c, rx - 9, y, 6);
      ion(c, lx + 9, y, 6);
    }
    const fieldLines = Math.round(fill * 7);
    for (let n = 0; n < fieldLines; n++) {
      const y = pt + ((n + 0.5) * ph) / fieldLines;
      line(c, lx + 20, y, rx - 20, y, 'rgba(255,215,106,.45)', 1.2);
      arrowHead(c, rx - 20, y, 0, 'rgba(255,215,106,.7)', 5);
    }

    electron(c, exX, cy, 8);
    ring(c, exX, cy);
    const strength = isNarrow ? 70 : 84;
    const push = k.pos === 'A' ? strength : 0;
    const repulsion = strength * fill;
    let ex = exX;
    let yArrow = cy - 26;
    let yRepel = cy - 62;
    if (isNarrow) {
      ex = cx + 10;
      const y0 = pb + 112;
      drawRichText(c, 'forces on the circled electron', cx, y0 - 36, palette.ink, 12, 'center');
      electron(c, ex, y0 + 30, 8);
      ring(c, ex, y0 + 30);
      yRepel = y0;
      yArrow = y0 + 30;
    }
    const labelX = isNarrow ? cx : exX + strength + 14;
    const align = isNarrow ? 'center' : 'left';
    if (push > 0) {
      sideArrow(c, ex + 12 + push, yArrow, ex + 12, PUSH);
      drawRichText(c, 'push from the supply (ε)', labelX, isNarrow ? yArrow + 28 : yArrow + 4, PUSH, 12, align);
    } else drawRichText(c, k.pos === 'B' ? 'no supply in the loop (switch at B)' : 'switch open: no complete circuit', labelX, isNarrow ? yArrow + 28 : yArrow + 4, palette.muted, 12, align);
    if (repulsion > 1) {
      sideArrow(c, ex - 4, yRepel, ex + repulsion, REPEL);
      drawRichText(c, 'repulsion from the charge on the plate (V_C)', labelX, isNarrow ? yRepel - 12 : yRepel + 4, REPEL, 12, align);
    }
    const net = push - repulsion;
    const yNet = isNarrow ? yArrow + 62 : cy + 40;
    drawRichText(c, Math.abs(net) > 2 ? 'net push' : 'net push = 0: balanced, no current', labelX, isNarrow ? yNet + 20 : yNet + 4, palette.ink, 12, align);
    if (Math.abs(net) > 2) sideArrow(c, ex + net / 2, yNet, ex - net / 2, net > 0 ? PUSH : REPEL);

    const threshold = (0.025 * k.emf) / k.parts.ohms;
    const direction = k.current > threshold ? 'left' : k.current < -threshold ? 'right' : 'none';
    drawRichText(c, direction === 'none' ? 'no flow' : `electron flow ${direction === 'left' ? '←' : '→'}`, cx, pb + 24, ELECTRON, 12, 'center');
    if (direction !== 'none') drawRichText(c, `conventional current I ${direction === 'left' ? '→' : '←'}`, cx, pb + 42, palette.muted, 11, 'center');
    drawRichText(c, 'no charge crosses the gap', cx, pt - 28, palette.muted, 10, 'center');
  };

  const fillNow = clamp(volts / emf, 0, 1);
  let note = 'Press **Charge (A)** to start.';
  if (started && pos === 'A') {
    note =
      fillNow > 0.995
        ? '**Charged:** $V_{C} = \\varepsilon$. The repulsion from the charge on the plate now balances the push from the supply, so $V_{R} = \\varepsilon - V_{C} = 0$ and the current has stopped.'
        : `**Charging:** push from the supply $\\varepsilon$ = ${emf} V, opposed by $V_{C}$ = ${volts.toFixed(2)} V. Net $V_{R} = \\varepsilon - V_{C}$ = ${(emf - volts).toFixed(2)} V, so $\\mathrm{I} = V_{R}/R$ = ${eng(current, 'A', 3)}. More charge on the plate means more repulsion, so the current keeps falling.`;
  } else if (started && pos === 'B') {
    note = '**Discharging:** with the supply gone, nothing pushes electrons on. The repulsion from the charge on the plate drives them back off it, round through $R$, so the current reverses and dies away as the charge (and $V_{C}$) falls.';
  } else if (started) {
    note = `**Switch open:** no complete circuit, so no current. The charge stays on the plates and $V_{C}$ = ${volts.toFixed(2)} V stays.`;
  }

  return (
    <div>
      <SimulationCanvas
        label="Magnified capacitor plates with electrons arriving along the leads, showing the push from the supply and the repulsion from charge already on the plate"
        height={{ wide: 330, narrow: 470 }}
        onDraw={draw}
        onAdvance={circuit.advance}
        onReadout={circuit.notify}
      />
      <ControlBar>
        <Button variant="contained" onClick={() => circuit.switchTo('A')}>
          Charge (A)
        </Button>
        <Button variant="contained" onClick={circuit.discharge}>
          Discharge (B)
        </Button>
        <Button variant="outlined" onClick={circuit.open}>
          Open (C)
        </Button>
        <Button variant="outlined" onClick={circuit.reset}>
          Reset
        </Button>
        <FormControlLabel control={<Checkbox checked={slow !== 1} onChange={(event) => circuit.setSlow(event.target.checked)} />} label="Slow motion (¼ speed)" />
        <Readout>
          <Lines lines={[note]} />
        </Readout>
      </ControlBar>
    </div>
  );
};
