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
import { CORAL, ROSE, WIRE, energyDots, resistorH } from './circuitDrawing';
import { Lines } from './Lines';
import { rcCircuit } from './RcCircuit';
import { TAU_ROWS, type SwitchPosition } from './rcMaths';

const YELLOW = '#ffd76a';
const ORANGE = '#f0a66a';
const CYAN = '#78d9f7';
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

type SwitchGeometry = { ax: number; byB: number; pvx: number; top: number; tip: readonly [number, number]; cyC: number };

export const useRcCircuit = () => {
  useSyncExternalStore(rcCircuit.subscribe, rcCircuit.getVersion);

  return rcCircuit;
};

export const RcSim = () => {
  const circuit = useRcCircuit();
  const geometry = useRef<SwitchGeometry | undefined>(undefined);
  const { emf, kiloOhms, microFarads, pos, started, hasMarkers } = circuit;
  const { tau, volts, current } = circuit;
  const { ohms, farads } = circuit.parts;
  const maxCurrent = emf / ohms;

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const k = rcCircuit;
    const vc = k.volts;
    const isNarrow = W < NARROW_WIDTH_PX;
    const cw = isNarrow ? W : Math.min(330, W * 0.38);
    const ch = isNarrow ? 210 : H;
    const L0 = 24;
    const R0 = cw - 42;
    const T0 = isNarrow ? 56 : 70;
    const B0 = isNarrow ? 180 : H - 70;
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

    const rx = pvx + (R0 - pvx) * 0.2;
    line(c, pvx, T0, rx, T0, WIRE, 2);
    resistorH(c, rx, T0, 40, 'R', palette.ink);
    line(c, rx + 40, T0, R0, T0, WIRE, 2);
    const cmid = (T0 + B0) / 2;
    line(c, R0, T0, R0, cmid - 8, WIRE, 2);
    line(c, R0, cmid + 8, R0, B0, WIRE, 2);
    line(c, R0 - 32, cmid - 8, R0 + 32, cmid - 8, palette.ink, 3);
    line(c, R0 - 32, cmid + 8, R0 + 32, cmid + 8, palette.ink, 3);
    drawRichText(c, 'C', R0 - 38, cmid, palette.ink, 12, 'right', 'middle');
    const fraction = clamp(Math.abs(vc) / Math.max(k.emf, 1), 0, 1);
    for (let n = 0; n < Math.round(fraction * 3); n++) {
      for (const side of [-1, 1]) {
        const x = R0 + side * (8.5 + n * 10.5);
        line(c, x - 3.2, cmid - 17, x + 3.2, cmid - 17, CORAL, 2.2);
        line(c, x, cmid - 20.2, x, cmid - 13.8, CORAL, 2.2);
        line(c, x - 3.2, cmid + 17, x + 3.2, cmid + 17, '#9fc6ff', 2.2);
      }
    }
    line(c, R0, B0, bx, B0, WIRE, 2);

    const isCharging = k.pos === 'A';
    const isOn = k.pos !== 'none';
    const left = isCharging ? k.emf : k.pos === 'B' ? 0 : vc;
    const wires: readonly [readonly (readonly [number, number])[], readonly number[], boolean][] = [
      [[[bx, B0], [bx, by + 6], [bx, by - 8], [bx, T0], [ax, T0]], [0, 0, k.emf, k.emf, k.emf], isCharging],
      [[[ax, B0], [ax, byB]], [0, 0], k.pos === 'B'],
      [[[pvx, T0], [rx, T0], [rx + 40, T0], [R0, T0], [R0, cmid - 8]], [left, left, vc, vc, vc], isOn],
      [[[R0, cmid + 8], [R0, B0], [ax, B0]], [0, 0, 0], isOn],
      [[[ax, B0], [bx, B0]], [0, 0], isCharging],
    ];
    for (const [points, values, isMoving] of wires) energyDots(c, points, values, isMoving ? k.dots : 0, 22, 0, k.emf);
    c.fillStyle = palette.background;
    c.fillRect(rx, T0 - 8, 40, 16);
    resistorH(c, rx, T0, 40, '', palette.ink);
    drawRichText(c, `${isCharging ? 'A: charging' : k.pos === 'B' ? 'B: discharging through R' : 'C: switch open'}  ·  click A, B or C on the switch`, (L0 + R0) / 2, isNarrow ? ch - 6 : B0 + 34, palette.muted, 11, 'center');

    const gx = isNarrow ? 54 : cw + 56;
    const gw = W - gx - 14;
    const gy = isNarrow ? ch + 14 : 22;
    const gh = (H - gy - 46) / 2;
    const tMax = 6 * k.tau;
    const voltsMax = nice(k.emf * 1.02);
    const currentMax = nice((k.emf / k.parts.ohms) * 1.02);
    const top = plotFrame(c, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax: tMax, yMin: -voltsMax, yMax: voltsMax }, { y: 'voltage', formatY: (value) => eng(value, 'V', 2) });
    const bottom = plotFrame(c, { x: gx, y: gy + gh + 26, width: gw, height: gh }, { xMin: 0, xMax: tMax, yMin: -currentMax, yMax: currentMax }, { y: 'current I (signed)', x: 'time', formatY: (value) => eng(value, 'A', 2) });
    if (k.started) {
      const t0 = Math.max(0, k.elapsed - tMax);
      const visible = k.samples.filter(([time]) => time >= t0);
      const shift = (to: (value: number) => number) => (time: number) => to(time - t0);
      for (const [time, label] of k.events) {
        if (time < t0) continue;
        const x = top.toX(time - t0);
        line(c, x, gy, x, gy + 2 * gh + 26, 'rgba(255,255,255,.22)', 1, [2, 4]);
        drawRichText(c, label === 'none' ? 'open' : label, x + 4, gy + gh + 20, palette.muted, 10);
      }
      for (let n = 1; n <= 6; n++) {
        const time = k.startedAt + n * k.tau;
        if (time >= t0 && time <= t0 + tMax) drawRichText(c, `${n}τ`, bottom.toX(time - t0), gy + 2 * gh + 40, palette.muted, 10, 'center');
      }
      path(c, visible.map(([time, volts]) => [time, volts]), shift(top.toX), top.toY, ROSE, 2.6);
      path(c, visible.map(([time, , volts]) => [time, volts]), shift(top.toX), top.toY, ORANGE, 2.2);
      path(c, visible.map(([time, , , amps]) => [time, amps]), shift(bottom.toX), bottom.toY, CYAN, 2.6);

      const seg = k.segment;
      if (k.hasMarkers && seg && seg.start + seg.tau >= t0 - 1e-9 * seg.tau) {
        const charging = seg.pos === 'A';
        const target = charging ? seg.emf + (seg.startVolts - seg.emf) * Math.exp(-1) : seg.startVolts * Math.exp(-1);
        const xs = top.toX(Math.max(seg.start, t0) - t0);
        const xt = top.toX(seg.start + seg.tau - t0);
        if (k.elapsed >= seg.start + seg.tau - 1e-9 * seg.tau) {
          line(c, xs, top.toY(target), xt, top.toY(target), YELLOW, 1.2, [5, 4]);
          line(c, xt, top.toY(target), xt, top.toY(0), YELLOW, 1.2, [5, 4]);
          drawRichText(c, charging ? '63%' : '37%', xt + 4, top.toY(target) - 4, YELLOW, 11);
        }
        if (charging && k.pos === 'A') line(c, xs, top.toY(k.emf), gx + gw, top.toY(k.emf), 'rgba(255,158,181,.6)', 1, [3, 4]);
      }
    } else drawRichText(c, 'Click A on the switch to charge the capacitor', gx + gw / 2, gy + gh / 2, palette.muted, 13, 'center', 'middle');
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
    if (target === 'B') circuit.discharge();
    if (target === 'none') circuit.open();
  };

  const note = () => {
    if (pos === 'none') return volts > 1e-6 ? 'Switch open: the capacitor holds its charge.' : 'Uncharged capacitor, no current.';
    if (pos === 'A') {
      if (circuit.t < 0.05 * tau) return 'Just switched on: $V_{C} \\approx 0$, so all of $\\varepsilon$ is across $R$ and the current is at its maximum.';
      if (circuit.t > 4.9 * tau) return 'Fully charged: $V_{C} = \\varepsilon$, $V_{R} = 0$, no current.';

      return 'Charging: $V_{C} + V_{R} = \\varepsilon$ at every instant. As $V_{C}$ rises, $V_{R}$ and $\\mathrm{I}$ fall.';
    }

    return circuit.t > 4.9 * tau ? 'Discharged: the stored energy has become heat in R.' : 'Discharging: the current has **reversed** and decays with $V_{C}$.';
  };

  return (
    <div>
      <SimulationCanvas
        label="RC circuit with a two-way switch and charges on the capacitor plates, beside graphs of voltages and current against time"
        height={{ wide: 400, narrow: 580 }}
        onDraw={draw}
        onAdvance={circuit.advance}
        onReadout={circuit.notify}
        onPointerDown={onPointerDown}
      />
      <ControlBar>
        <SliderControl label="Battery emf, ε" value={emf} text={`${emf} V`} min={1.5} max={24} step={0.5} onChange={(value) => circuit.setPart('emf', value)} />
        <SliderControl label="Resistance, R" value={kiloOhms} text={`${kiloOhms} kΩ`} min={1} max={100} step={1} onChange={(value) => circuit.setPart('kiloOhms', value)} />
        <SliderControl label="Capacitance, C" value={microFarads} text={`${microFarads} µF`} min={10} max={2200} step={10} onChange={(value) => circuit.setPart('microFarads', value)} />
        <Typography component="span">Switch:</Typography>
        <Button variant="outlined" aria-pressed={pos === 'A'} onClick={() => circuit.switchTo('A')}>
          A · charge
        </Button>
        <Button variant="outlined" aria-pressed={pos === 'B'} onClick={circuit.discharge}>
          B · discharge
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
              `Time constant: $\\tau = RC$ = ${eng(tau, 's', 3)} (max current $\\varepsilon /R$ = ${eng(maxCurrent, 'A', 3)})`,
              `Time since switching: $t$ = ${eng(circuit.t, 's', 3)} (${(circuit.t / tau).toFixed(2)}$\\tau$)`,
              `Capacitor: $V_{C}$ = ${eng(volts, 'V', 3)}, $Q = CV_{C}$ = ${eng(farads * volts, 'C', 3)}`,
              `Resistor: $V_{R}$ = ${eng(current * ohms, 'V', 3)}, $\\mathrm{I}$ = ${eng(current, 'A', 3)}`,
              `Energy stored: $\\tfrac{1}{2}CV_{C}^{2}$ = ${eng(0.5 * farads * volts * volts, 'J', 3)}`,
            ]}
          />
        </Readout>
        <Readout>
          <Lines lines={[note()]} />
        </Readout>
      </ControlBar>
    </div>
  );
};

/** The charging and discharging table: the row nearest the current time is marked. */
export const RcTable = () => {
  const circuit = useRcCircuit();
  const { tau } = circuit;
  const { emf, ohms } = circuit.parts;
  const maxCurrent = emf / ohms;
  const nowRow = circuit.pos === 'none' ? -1 : Math.round(circuit.t / tau);
  const percent = (value: number) => `${Math.round(value * 1000) / 10}%`;

  return (
    <div style={{ overflowX: 'auto' }}>
      <table>
        <thead>
          <tr>
            <th rowSpan={2}>Time t</th>
            <th rowSpan={2}>e^(-t/τ)</th>
            <th colSpan={2}>Charging</th>
            <th colSpan={2}>Discharging</th>
          </tr>
          <tr>
            <th>V_C = V_max(1 − e^(-t/τ))</th>
            <th>I = I_max e^(-t/τ)</th>
            <th>V_C = V_0 e^(-t/τ)</th>
            <th>I = −I_max e^(-t/τ)</th>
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
                <td>{eng(emf * (1 - decay), 'V', 3)}</td>
                <td>{eng(maxCurrent * decay, 'A', 3)}</td>
                <td>{eng(emf * decay, 'V', 3)}</td>
                <td>−{eng(maxCurrent * decay, 'A', 3)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
