import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import { useRef, useSyncExternalStore, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame } from '../../../simulation/drawing';
import { eng, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { ROSE, WIRE, coilSymbolV, energyDots } from '../../../simulation/circuitDrawing';
import { Lines } from '../../../components/content/Lines';
import { lrCircuit } from './LrCircuit';
import { lrWorking } from './lrMaths';
import { TAU_ROWS, type SwitchPosition } from './rcMaths';

const YELLOW = '#ffd76a';
const ORANGE = '#f0a66a';
const CYAN = '#78d9f7';
const PINK = '#d99ac6';

type SwitchGeometry = { ax: number; byB: number; pvx: number; top: number; tip: readonly [number, number]; cyC: number };

export const useLrCircuit = () => {
  useSyncExternalStore(lrCircuit.subscribe, lrCircuit.getVersion);

  return lrCircuit;
};

const note = (circuit: typeof lrCircuit) => {
  const { pos, t, tau, current } = circuit;
  if (pos === 'none') return circuit.started ? 'Switch open: no complete circuit, so no current and no flux.' : 'The circuit is open: no current, no flux, nothing stored.';
  if (pos === 'A') {
    if (t < 0.05 * tau) return 'Just switched on: $\\mathrm{I}$ ≈ 0 but changing fastest, so the back emf $\\approx \\varepsilon$ and $V_{R} \\approx 0$.';
    if (t > 4.9 * tau) return `Steady: no change in current, so no back emf. $V_{L} = \\mathrm{I}r$ = ${eng(current * circuit.innerOhms, 'V', 3)}.`;

    return 'Current rising: $\\varepsilon = \\mathrm{I}(R + r) + L\\Delta \\mathrm{I}/\\Delta t$. As $\\mathrm{I}$ grows, the back emf falls.';
  }

  return t > 4.9 * tau ? 'Current has decayed; the stored energy has become heat in R and r.' : 'Battery removed. The collapsing flux induces an emf that keeps the current flowing the **same way**, so $V_{L}$ has reversed sign.';
};

export const LrSim = () => {
  const circuit = useLrCircuit();
  const geometry = useRef<SwitchGeometry | undefined>(undefined);
  const { emf, henries, ohms, innerOhms, pos, started, hasMarkers, tau, current } = circuit;
  const { maxAmps, backEmf } = circuit;

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const k = lrCircuit;
    const amps = k.current;
    const isNarrow = W < NARROW_WIDTH_PX;
    const cw = isNarrow ? W : Math.min(330, W * 0.38);
    const ch = isNarrow ? 200 : H;
    const L0 = 24;
    const R0 = cw - 34;
    const T0 = isNarrow ? 54 : 70;
    const B0 = isNarrow ? 175 : H - 70;
    c.lineCap = 'round';
    const bx = L0 + 10;
    const by = (T0 + B0) / 2;
    line(c, bx, T0, bx, by - 14, WIRE, 2);
    line(c, bx, by + 14, bx, B0, WIRE, 2);
    line(c, bx - 14, by - 8, bx + 14, by - 8, palette.ink, 2.5);
    line(c, bx - 7, by + 6, bx + 7, by + 6, palette.ink, 4);
    drawRichText(c, `ε = ${k.emf} V`, bx + 18, by + 4, palette.ink, 12);

    const sx = L0 + (R0 - L0) * 0.42;
    const ax = sx - 20;
    const pvx = sx + 20;
    const byB = T0 + 30;
    const cyC = T0 - 30;
    line(c, bx, T0, ax, T0, WIRE, 2);
    line(c, ax, byB, ax, B0, WIRE, 2);
    c.fillStyle = palette.ink;
    for (const [x, y] of [[ax, T0], [ax, byB], [pvx, T0], [ax, cyC]] as const) {
      c.beginPath();
      c.arc(x, y, 3.5, 0, Math.PI * 2);
      c.fill();
    }
    drawRichText(c, 'A', ax - 6, T0 - 6, ROSE, 12, 'right');
    drawRichText(c, 'B', ax - 12, byB + 4, ROSE, 12, 'right');
    drawRichText(c, 'C', ax - 12, cyC + 4, ROSE, 12, 'right');
    drawRichText(c, '(open)', ax - 26, cyC + 4, palette.muted, 10, 'right');
    const tip: readonly [number, number] = k.pos === 'A' ? [ax + 2, T0] : k.pos === 'B' ? [ax + 2, byB - 2] : [ax + 2, cyC + 2];
    line(c, pvx, T0, tip[0], tip[1], ROSE, 3);
    geometry.current = { ax, byB, pvx, top: T0, tip, cyC };

    const rx = pvx + (R0 - pvx) * 0.25;
    line(c, pvx, T0, rx, T0, WIRE, 2);
    c.strokeStyle = palette.ink;
    c.lineWidth = 2;
    c.strokeRect(rx, T0 - 8, 40, 16);
    drawRichText(c, 'R', rx + 20, T0 - 14, palette.ink, 12, 'center');
    line(c, rx + 40, T0, R0, T0, WIRE, 2);

    const iy1 = T0 + 18;
    const iy2 = B0 - 18;
    line(c, R0, T0, R0, iy1, WIRE, 2);
    c.setLineDash([4, 3]);
    c.strokeStyle = '#6f7f9a';
    c.lineWidth = 1;
    c.strokeRect(R0 - 26, iy1 - 4, 52, iy2 - iy1 + 8);
    c.setLineDash([]);
    const coilTop = iy1;
    const coilBottom = (iy1 + iy2) / 2 + 6;
    coilSymbolV(c, R0, coilTop, coilBottom, 6, CYAN, 2.4, 12);
    const rHeight = Math.min(40, iy2 - coilBottom - 16);
    const ry0 = (coilBottom + iy2) / 2 - rHeight / 2;
    drawRichText(c, 'L', R0 - 34, (coilTop + coilBottom) / 2, CYAN, 12, 'right', 'middle');
    drawRichText(c, 'r', R0 - 34, ry0 + rHeight / 2, palette.ink, 12, 'right', 'middle');
    line(c, R0, coilBottom, R0, ry0, WIRE, 2);
    line(c, R0, ry0 + rHeight, R0, B0, WIRE, 2);
    line(c, R0, B0, bx, B0, WIRE, 2);

    const isA = k.pos === 'A';
    const isB = k.pos === 'B';
    const isOn = k.pos !== 'none';
    const topVolts = isA ? k.emf - amps * k.ohms : isB ? -amps * k.ohms : 0;
    const middleVolts = amps * k.innerOhms;
    const leftVolts = isA ? k.emf : 0;
    const low = isB ? topVolts : 0;
    const high = low + k.emf;
    const wires: readonly [readonly (readonly [number, number])[], readonly number[], boolean][] = [
      [[[bx, B0], [bx, by + 6], [bx, by - 8], [bx, T0], [ax, T0]], [0, 0, k.emf, k.emf, k.emf], isA],
      [[[ax, B0], [ax, byB]], [0, 0], isB],
      [[[pvx, T0], [rx, T0], [rx + 40, T0], [R0, T0], [R0, iy1], [R0, coilBottom], [R0, iy2], [R0, B0]], [leftVolts, leftVolts, topVolts, topVolts, topVolts, middleVolts, 0, 0], isOn],
      [[[R0, B0], [ax, B0]], [0, 0], isOn],
      [[[ax, B0], [bx, B0]], [0, 0], isA],
    ];
    for (const [points, values, isMoving] of wires) energyDots(c, points, values, isMoving ? k.dots : 0, 22, low, high);
    for (const [x, y, w, h] of [[rx, T0 - 8, 40, 16], [R0 - 8, ry0, 16, rHeight]] as const) {
      c.fillStyle = palette.background;
      c.fillRect(x, y, w, h);
      c.strokeStyle = palette.ink;
      c.lineWidth = 2;
      c.strokeRect(x, y, w, h);
    }
    drawRichText(c, `${isA ? 'A: battery on' : isB ? 'B: battery removed' : 'C: switch open'}  ·  click A, B or C`, (L0 + R0) / 2, isNarrow ? ch + 2 : B0 + 34, palette.muted, 11, 'center');

    const gx = isNarrow ? 54 : cw + 50;
    const gw = W - gx - 14;
    const gy = isNarrow ? ch + 20 : 22;
    const gh = (H - gy - 46) / 2;
    const tMax = 6 * k.tau;
    const currentMax = nice(k.maxAmps * 1.05);
    const voltsMax = nice(k.emf * 1.02);
    const top = plotFrame(c, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax: tMax, yMin: -voltsMax, yMax: voltsMax }, { y: 'voltage', formatY: (value) => eng(value, 'V', 2) });
    const bottom = plotFrame(c, { x: gx, y: gy + gh + 26, width: gw, height: gh }, { xMin: 0, xMax: tMax, yMin: 0, yMax: currentMax }, { y: 'current I', x: 'time', formatY: (value) => eng(value, 'A', 2) });
    const t0 = Math.max(0, k.elapsed - tMax);
    for (let n = 1; n <= 6; n++) {
      const time = k.startedAt + n * k.tau;
      if (!k.started || time < t0 || time > t0 + tMax) continue;

      const x = bottom.toX(time - t0);
      line(c, x, gy, x, gy + gh, palette.grid, 1);
      line(c, x, gy + gh + 26, x, gy + 2 * gh + 26, palette.grid, 1);
      drawRichText(c, `${n}τ`, x, gy + 2 * gh + 40, palette.muted, 10, 'center');
    }
    if (k.started) {
      const visible = k.samples.filter(([time]) => time >= t0);
      const shift = (to: (value: number) => number) => (time: number) => to(time - t0);
      for (const [time, label] of k.events) {
        if (time < t0) continue;
        const x = bottom.toX(time - t0);
        line(c, x, gy, x, gy + 2 * gh + 26, 'rgba(255,255,255,.22)', 1, [2, 4]);
        drawRichText(c, label === 'none' ? 'open' : label, x + 4, gy + gh + 20, palette.muted, 10);
      }
      c.save();
      c.beginPath();
      c.rect(gx, gy, gw, 2 * gh + 26);
      c.clip();
      path(c, visible.map(([time, amps]) => [time, amps]), shift(bottom.toX), bottom.toY, CYAN, 2.6);
      path(c, visible.map(([time, , volts]) => [time, volts]), shift(top.toX), top.toY, ORANGE, 2.4);
      path(c, visible.map(([time, , , volts]) => [time, volts]), shift(top.toX), top.toY, PINK, 2.4);
      c.restore();

      const seg = k.segment;
      if (k.hasMarkers && seg && seg.start + seg.tau >= t0 - 1e-9 * seg.tau) {
        const isOnSegment = seg.pos === 'A';
        const target = isOnSegment ? seg.maxAmps + (seg.startAmps - seg.maxAmps) * Math.exp(-1) : seg.startAmps * Math.exp(-1);
        const xs = bottom.toX(Math.max(seg.start, t0) - t0);
        const xt = bottom.toX(seg.start + seg.tau - t0);
        if (k.elapsed >= seg.start + seg.tau - 1e-9 * seg.tau) {
          line(c, xs, bottom.toY(target), xt, bottom.toY(target), YELLOW, 1.2, [5, 4]);
          line(c, xt, bottom.toY(target), xt, gy + 2 * gh + 26, YELLOW, 1.2, [5, 4]);
          drawRichText(c, isOnSegment ? '63%' : '37%', xt + 4, bottom.toY(target) - 4, YELLOW, 11);
        }
        if (isOnSegment && k.pos === 'A') line(c, xs, bottom.toY(k.maxAmps), gx + gw, bottom.toY(k.maxAmps), 'rgba(120,217,247,.6)', 1, [3, 4]);
      }
    } else drawRichText(c, 'Click A on the switch to connect the battery', gx + gw / 2, gy + gh / 2, palette.muted, 13, 'center', 'middle');
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const g = geometry.current;
    if (!g) return;
    const { offsetX: x, offsetY: y } = event.nativeEvent;
    const near = (px: number, py: number) => Math.hypot(x - px, y - py);
    const isOpenHit = near(g.ax, g.cyC) < 14 || near(g.pvx, g.top) < 16 || near(g.tip[0], g.tip[1]) < 14 || (x > g.ax - 4 && x < g.pvx + 4 && y > g.cyC - 6 && y < g.byB + 4);
    let target: SwitchPosition | undefined;
    if (near(g.ax, g.top) < 14) target = 'A';
    else if (near(g.ax, g.byB) < 14) target = 'B';
    else if (isOpenHit) target = 'none';
    if (!target || target === circuit.pos) return;

    if (target === 'A') circuit.switchTo('A');
    if (target === 'B') circuit.remove();
    if (target === 'none') circuit.open();
  };

  return (
    <div>
      <SimulationCanvas
        label="LR circuit diagram with a two-way switch beside graphs of current and voltages against time"
        height={{ wide: 400, narrow: 560 }}
        onDraw={draw}
        onAdvance={circuit.advance}
        onReadout={circuit.notify}
        onPointerDown={onPointerDown}
      />
      <small>
        <span style={{ color: CYAN }}>■</span> Current, I · <span style={{ color: ORANGE }}>■</span> Resistor voltage, V<sub>R</sub> · <span style={{ color: PINK }}>■</span> Inductor terminal voltage, V<sub>L</sub>
      </small>
      <ControlBar>
        <SliderControl label="Battery emf, ε" value={emf} text={`${emf} V`} min={1.5} max={24} step={0.5} onChange={(value) => circuit.setPart('emf', value)} />
        <SliderControl label="Inductance, L" value={henries} text={`${henries.toFixed(1)} H`} min={0.1} max={10} step={0.1} onChange={(value) => circuit.setPart('henries', value)} />
        <SliderControl label="Resistor, R" value={ohms} text={`${ohms} Ω`} min={1} max={100} step={1} onChange={(value) => circuit.setPart('ohms', value)} />
        <SliderControl label="Inductor resistance, r" value={innerOhms} text={`${innerOhms} Ω`} min={0} max={50} step={1} onChange={(value) => circuit.setPart('innerOhms', value)} />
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
        <FormControlLabel control={<Checkbox checked={hasMarkers} onChange={(event) => circuit.setMarkers(event.target.checked)} />} label="τ markers" />
        <Button variant="contained" onClick={circuit.reset}>
          Reset
        </Button>
        <Readout>
          <Lines
            lines={[
              `Time constant: $\\tau = L/(R + r)$ = ${eng(tau, 's', 3)} ($\\mathrm{I}_{\\text{max}} = \\varepsilon /(R + r)$ = ${eng(maxAmps, 'A', 3)})`,
              `Time since switching: $t$ = ${eng(circuit.t, 's', 3)} (${(circuit.t / tau).toFixed(2)}$\\tau$)`,
              `Current: $\\mathrm{I}$ = ${eng(current, 'A', 3)}, $V_{R} = \\mathrm{I}R$ = ${eng(current * ohms, 'V', 3)}`,
              `Inductor: $V_{L}$ = ${eng(circuit.inductorVolts, 'V', 3)}, back emf = ${eng(backEmf, 'V', 3)}`,
              `Energy stored: $\\tfrac{1}{2}L\\mathrm{I}^{2}$ = ${eng(0.5 * henries * current * current, 'J', 3)}, $\\Delta \\mathrm{I}/\\Delta t$ = ${eng(backEmf / henries, 'A s⁻¹', 3)}`,
              `Flux: $\\Phi = L\\mathrm{I}$ = ${eng(henries * current, 'Wb', 3)} (at $\\mathrm{I}_{\\text{max}}$: ${eng(henries * maxAmps, 'Wb', 3)})`,
            ]}
          />
        </Readout>
        <Readout>
          <Lines lines={[note(circuit)]} />
        </Readout>
        <WorkingSteps steps={lrWorking(circuit)} />
      </ControlBar>
    </div>
  );
};

/** The switching on and off table: the row nearest the current time is marked. */
export const LrTable = () => {
  const circuit = useLrCircuit();
  const { tau, maxAmps, emf } = circuit;
  const nowRow = circuit.pos === 'none' ? -1 : Math.round(circuit.t / tau);
  const percent = (value: number) => `${Math.round(value * 1000) / 10}%`;

  return (
    <div style={{ overflowX: 'auto' }}>
      <table>
        <thead>
          <tr>
            <th rowSpan={2}>Time t</th>
            <th rowSpan={2}>e^(-t/τ)</th>
            <th colSpan={2}>Switch on (A)</th>
            <th colSpan={2}>Switch off (B)</th>
          </tr>
          <tr>
            <th>I = I_max(1 − e^(-t/τ))</th>
            <th>back emf = ε e^(-t/τ)</th>
            <th>I = I_max e^(-t/τ)</th>
            <th>induced emf = ε e^(-t/τ)</th>
          </tr>
        </thead>
        <tbody>
          {TAU_ROWS.map((n) => {
            const decay = Math.exp(-n);

            return (
              <tr key={n} style={n === nowRow ? { background: 'rgba(255,215,106,.18)' } : undefined}>
                <td>
                  <b>{n ? `${n}τ` : '0'}</b> <small>{eng(n * tau, 's', 2)}</small>
                </td>
                <td>
                  <small>
                    {decay.toFixed(3)} ({percent(decay)})
                  </small>
                </td>
                <td>{eng(maxAmps * (1 - decay), 'A', 3)}</td>
                <td>{eng(emf * decay, 'V', 3)}</td>
                <td>{eng(maxAmps * decay, 'A', 3)}</td>
                <td>{eng(emf * decay, 'V', 3)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
