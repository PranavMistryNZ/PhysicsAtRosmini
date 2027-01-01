import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import { ControlBar, Readout } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { arrowHead, helix } from '../../../simulation/circuitDrawing';
import { Lines } from '../../../components/content/Lines';
import { lrCircuit } from './LrCircuit';
import { useLrCircuit } from './LrSim';

const CYAN = '#78d9f7';
const PINK = '#d99ac6';
const ORANGE = '#f0a66a';
const FIELD = '#8fd694';
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

const NOTES = {
  start: 'Press **A · on** to connect the battery.',
  rise: '**Switching on:** the current is rising, so the flux is growing and the coil induces a back emf that opposes the rise. As $\\mathrm{I}$ grows, more of $\\varepsilon$ goes to $\\mathrm{I}(R + r)$, so the back emf shrinks and the rise slows down.',
  steady: '**Steady:** the current has stopped changing, so the flux is constant and there is no back emf. All of $\\varepsilon$ drives the current through $R + r$: $\\mathrm{I} = \\varepsilon /(R + r)$.',
  fall: '**Switching off:** the battery is gone, so the current starts to fall and the flux collapses. The induced emf opposes the fall, so it keeps the current flowing the same way while it dies away.',
  done: '**Finished:** the current and the flux have gone; the stored energy $\\tfrac{1}{2}L\\mathrm{I}^{2}$ has become heat in $R$ and $r$.',
  open: '**Switch open:** no complete circuit, so no current and no flux.',
};

const stateNote = (circuit: typeof lrCircuit, fraction: number) => {
  if (!circuit.started) return NOTES.start;
  if (circuit.pos === 'A') return fraction < 0.99 ? NOTES.rise : NOTES.steady;
  if (circuit.pos === 'B') return fraction > 0.01 ? NOTES.fall : NOTES.done;

  return NOTES.open;
};

export const LrZoomSim = () => {
  const circuit = useLrCircuit();
  const { pos, started, slow } = circuit;
  const fractionNow = clamp(Math.abs(circuit.current) / circuit.maxAmps, 0, 1);

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const k = lrCircuit;
    const amps = k.current;
    const fraction = clamp(Math.abs(amps) / k.maxAmps, 0, 1);
    const isA = k.pos === 'A';
    const isB = k.pos === 'B';
    const back = Math.abs(k.backEmf);
    const isNarrow = W < NARROW_WIDTH_PX;
    const cw = isNarrow ? W : W * 0.5;
    const cx = cw / 2;
    const cy = isNarrow ? 136 : H / 2;
    const length = Math.min(cw * 0.7, 320);
    const radius = 46;
    const x0 = cx - length / 2;
    helix(c, x0, length, cy, radius, 14, 'rgba(120,217,247,.35)', 2, false);
    const lines = Math.round(fraction * 6);
    for (let n = 0; n < lines; n++) {
      const y = cy - radius * 0.75 + ((n + 0.5) * (radius * 1.5)) / lines;
      line(c, x0 - 30, y, x0 + length + 30, y, 'rgba(143,214,148,.75)', 1.6);
      arrowHead(c, x0 + length + 30, y, 0, 'rgba(143,214,148,.9)', 6);
    }
    helix(c, x0, length, cy, radius, 14, CYAN, 2.6, true);
    drawRichText(c, 'field inside the coil (flux ∝ current)', cx, cy + radius + 18, FIELD, 11, 'center');

    const ya = cy - radius - 26;
    const span = length * 0.42;
    if (fraction > 0.01) {
      line(c, cx - (span * fraction) / 2, ya, cx + (span * fraction) / 2, ya, CYAN, 3);
      arrowHead(c, cx + (span * fraction) / 2, ya, 0, CYAN, 8);
      drawRichText(c, 'current I', isNarrow ? cx + span / 2 + 8 : cx - span / 2 - 8, ya + 4, CYAN, 11, isNarrow ? 'left' : 'right');
    }
    const share = back / k.emf;
    if (share > 0.02 && (isA || isB)) {
      const yb = ya - 22;
      const direction = isA ? -1 : 1;
      line(c, cx - (direction * span * share) / 2, yb, cx + (direction * span * share) / 2, yb, PINK, 3);
      arrowHead(c, cx + (direction * span * share) / 2, yb, direction > 0 ? 0 : Math.PI, PINK, 8);
      drawRichText(c, isA ? 'back emf (opposes the rise)' : 'induced emf (keeps it going)', isNarrow ? cx : cx - span / 2 - 8, isNarrow ? yb - 10 : yb + 4, PINK, 11, isNarrow ? 'center' : 'right');
    }
    drawRichText(c, isA ? (fraction < 0.99 ? 'flux growing' : 'flux steady') : isB ? (fraction > 0.01 ? 'flux collapsing' : 'flux gone') : 'no current, no flux', cx, isNarrow ? 14 : cy - radius - 62, palette.ink, 12, 'center');

    const bx = isNarrow ? 28 : cw + 40;
    const bw = (isNarrow ? W : W - cw) - (isNarrow ? 56 : 80);
    const by = isNarrow ? cy + radius + 70 : cy - 30;
    const bh = 34;
    drawRichText(c, isB ? 'with the battery removed, the coil is the source' : 'how the supply emf ε is shared', bx, by - 14, palette.ink, 12, 'left');
    c.strokeStyle = '#5d6b88';
    c.lineWidth = 1.2;
    c.strokeRect(bx, by, bw, bh);
    if (isA) {
      const drop = amps * (k.ohms + k.innerOhms);
      const wR = bw * clamp(drop / k.emf, 0, 1);
      c.fillStyle = 'rgba(240,166,106,.85)';
      c.fillRect(bx, by, wR, bh);
      c.fillStyle = 'rgba(217,154,198,.85)';
      c.fillRect(bx + wR, by, bw - wR, bh);
      drawRichText(c, `I(R + r) = ${drop.toFixed(2)} V`, bx, by + bh + 16, ORANGE, 11, 'left');
      drawRichText(c, `back emf = ${back.toFixed(2)} V`, bx + bw, by + bh + 16, PINK, 11, 'right');
      drawRichText(c, 'drives the current through the resistance', bx, by + bh + 32, palette.muted, 10, 'left');
      drawRichText(c, 'slows the change', bx + bw, by + bh + 32, palette.muted, 10, 'right');
      drawRichText(c, `ε = ${k.emf} V`, bx + bw, by - 14, palette.ink, 12, 'right');
    } else if (isB) {
      c.fillStyle = 'rgba(217,154,198,.85)';
      c.fillRect(bx, by, bw * clamp(back / k.emf, 0, 1), bh);
      drawRichText(c, `induced emf = I(R + r) = ${back.toFixed(2)} V`, bx, by + bh + 16, PINK, 11, 'left');
      drawRichText(c, 'it falls as the current dies away', bx, by + bh + 32, palette.muted, 10, 'left');
    } else drawRichText(c, 'switch open: no current', bx + bw / 2, by + bh / 2 + 4, palette.muted, 12, 'center');
  };

  return (
    <div>
      <SimulationCanvas
        label="Magnified coil with field lines that grow with the current, and a bar showing how the emf is shared between driving the current through the resistance and the back emf"
        height={{ wide: 300, narrow: 380 }}
        onDraw={draw}
        onAdvance={circuit.advance}
        onReadout={circuit.notify}
      />
      <ControlBar>
        <Typography component="span">Switch:</Typography>
        <Button variant="outlined" aria-pressed={pos === 'A'} onClick={() => circuit.switchTo('A')}>
          A · on
        </Button>
        <Button variant="outlined" aria-pressed={pos === 'B'} onClick={circuit.remove}>
          B · off
        </Button>
        <Button variant="outlined" aria-pressed={pos === 'none' && started} onClick={circuit.open}>
          C · open
        </Button>
        <Button variant="outlined" onClick={circuit.reset}>
          Reset
        </Button>
        <FormControlLabel control={<Checkbox checked={slow !== 1} onChange={(event) => circuit.setSlow(event.target.checked)} />} label="Slow motion (¼ speed)" />
        <Readout>
          <Lines lines={[stateNote(circuit, fractionNow)]} />
        </Readout>
      </ControlBar>
    </div>
  );
};
