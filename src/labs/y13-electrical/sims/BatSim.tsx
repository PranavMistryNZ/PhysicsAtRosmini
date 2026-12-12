import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line, plotFrame } from '../../../simulation/drawing';
import { eng, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { COMPARE_CELLS, batteryReadings, batteryWorking, dotSpeed, fitLine, mysteryCell, parallelResistance, type Point } from './batteryMaths';
import { CORAL, GREEN, WIRE, arrowHead, cellV, chevron, dot, energyDots, resistorV } from './circuitDrawing';

const YELLOW = '#ffd76a';
const DOT_GAP_PX = 24;
const DOT_PHASE_PER_SECOND = 60;

type Mystery = { readonly emf: number; readonly internal: number };

export const BatSim = () => {
  const [emf, setEmf] = useState(6);
  const [internal, setInternal] = useState(1.5);
  const [load, setLoad] = useState(5);
  const [load2, setLoad2] = useState(10);
  const [hasSecond, setHasSecond] = useState(false);
  const [compare, setCompare] = useState(false);
  const [points, setPoints] = useState<readonly Point[]>([]);
  const [mystery, setMystery] = useState<Mystery | undefined>();
  const [answer, setAnswer] = useState('');
  const phase = useRef(0);

  const externalLoad = hasSecond ? parallelResistance(load, load2) : load;
  const cell = { emf: mystery?.emf ?? emf, internal: mystery?.internal ?? internal, load: externalLoad };
  const { current, volts, lost } = batteryReadings(cell);
  const fit = fitLine(points);

  const changeEmf = (value: number) => {
    setEmf(value);
    setPoints([]);
  };
  const changeInternal = (value: number) => {
    setInternal(value);
    setPoints([]);
  };
  const toggleMystery = () => {
    if (!mystery) {
      setMystery(mysteryCell());
      setPoints([]);
      setAnswer('');
      return;
    }
    setEmf(mystery.emf);
    setInternal(mystery.internal);
    setAnswer(`Answer: ε = ${mystery.emf.toFixed(1)} V, r = ${mystery.internal.toFixed(1)} Ω`);
    setMystery(undefined);
  };

  const advance = (seconds: number) => {
    phase.current += seconds * DOT_PHASE_PER_SECOND * dotSpeed(cell);
  };

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const isNarrow = W < NARROW_WIDTH_PX;
    const cw = isNarrow ? W * 0.7 : Math.min(320, W * 0.36);
    const ch = isNarrow ? 300 : H;
    const L0 = 28;
    const R0 = cw - 20;
    const T0 = 46;
    const B0 = ch - 46;
    const bx = L0 + 30;
    const by1 = T0 + 40;
    const by2 = B0 - 40;
    const mid = (T0 + B0) / 2;

    // battery box
    c.setLineDash([5, 4]);
    c.strokeStyle = '#6f7f9a';
    c.lineWidth = 1.2;
    c.strokeRect(bx - 30, by1 - 10, 60, by2 - by1 + 20);
    c.setLineDash([]);
    drawRichText(c, 'battery', bx, by1 - 16, palette.muted, 11, 'center');
    const cy = by1 + (by2 - by1) * 0.3;
    line(c, bx, by1, bx, cy - 6, WIRE, 2);
    cellV(c, bx, cy, mystery ? 'ε = ?' : 'ε');
    const rTop = (by1 + by2) / 2 + 10;
    const rBottom = rTop + (by2 - by1) * 0.3;
    line(c, bx, cy + 7, bx, rTop, WIRE, 2);
    resistorV(c, bx, rTop, rBottom - rTop, mystery ? 'r = ?' : 'r', CORAL);
    line(c, bx, rBottom, bx, by2, WIRE, 2);
    line(c, bx, by1 - 10, bx, T0, WIRE, 2);
    line(c, bx, by2 + 10, bx, B0, WIRE, 2);

    // ammeter
    const ax = (L0 + R0) / 2 + 10;
    line(c, bx, T0, ax - 14, T0, WIRE, 2);
    c.strokeStyle = palette.ink;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(ax, T0, 14, 0, Math.PI * 2);
    c.stroke();
    drawRichText(c, 'A', ax, T0, palette.ink, 13, 'center', 'middle');
    line(c, ax + 14, T0, R0, T0, WIRE, 2);

    // load
    line(c, R0, T0, R0, mid - 30, WIRE, 2);
    resistorV(c, R0, mid - 30, 60, '', GREEN);
    line(c, R0 - 16, mid + 24, R0 + 16, mid - 24, GREEN, 1.8);
    arrowHead(c, R0 + 16, mid - 24, Math.atan2(-48, 32), GREEN, 7);
    drawRichText(c, 'R', R0 - 24, mid, GREEN, 12, 'right', 'middle');
    line(c, R0, mid + 30, R0, B0, WIRE, 2);
    line(c, R0, B0, bx, B0, WIRE, 2);

    // second load behind a switch, in parallel with the first
    const x2 = ax + 14 + (R0 - ax - 14) * 0.4;
    const switchTop = T0 + 14;
    const switchBottom = T0 + 34;
    dot(c, x2, T0, 3.5, WIRE);
    line(c, x2, T0, x2, switchTop, WIRE, 2);
    line(c, x2, switchTop, hasSecond ? x2 : x2 + 14, hasSecond ? switchBottom : switchBottom - 4, hasSecond ? GREEN : CORAL, 2.4);
    line(c, x2, switchBottom, x2, mid - 30, WIRE, 2);
    resistorV(c, x2, mid - 30, 60, '', GREEN);
    drawRichText(c, 'R₂', x2 - 10, mid, GREEN, 12, 'right', 'middle');
    drawRichText(c, hasSecond ? 'closed' : 'open', x2 + 8, switchBottom - 14, palette.muted, 10);
    line(c, x2, mid + 30, x2, B0, WIRE, 2);
    dot(c, x2, B0, 3.5, WIRE);

    // voltmeter
    const vx = bx + 58;
    const meter = '#6f7f9a';
    line(c, bx, by1 - 6, vx, by1 - 6, meter, 1.4);
    line(c, bx, by2 + 6, vx, by2 + 6, meter, 1.4);
    line(c, vx, by1 - 6, vx, mid - 14, meter, 1.4);
    line(c, vx, mid + 14, vx, by2 + 6, meter, 1.4);
    c.strokeStyle = palette.ink;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(vx, mid, 14, 0, Math.PI * 2);
    c.stroke();
    drawRichText(c, 'V', vx, mid, palette.ink, 13, 'center', 'middle');
    drawRichText(c, `${current.toFixed(2)} A`, ax, T0 - 22, YELLOW, 12, 'center');
    drawRichText(c, `${volts.toFixed(2)} V`, vx + 20, mid + 4, YELLOW, 12);

    // charges coloured by energy per coulomb
    const lowest = -lost;
    energyDots(
      c,
      [[bx, T0], [R0, T0], [R0, mid - 30], [R0, mid + 30], [R0, B0], [bx, B0], [bx, rBottom], [bx, rTop], [bx, cy + 7], [bx, cy - 6], [bx, T0]],
      [volts, volts, volts, 0, 0, 0, 0, lowest, lowest, volts, volts],
      phase.current,
      DOT_GAP_PX,
      lowest,
      volts,
      YELLOW,
    );
    chevron(c, (bx + ax - 14) / 2, T0, 0, YELLOW);
    drawRichText(c, 'I', (bx + ax - 14) / 2, T0 - 14, YELLOW, 13, 'center');
    drawRichText(c, 'charge energy: low to high, small to large dots', L0, B0 + 30, palette.muted, 10);

    // energy bars
    const barX = isNarrow ? cw + 10 : cw + 18;
    const barW = isNarrow ? W - cw - 24 : 38;
    const barT = isNarrow ? 40 : 60;
    const barB = isNarrow ? ch - 40 : H - 50;
    const emfMax = mystery ? 12 : Math.max(12, cell.emf);
    const heightEmf = ((barB - barT) * cell.emf) / emfMax;
    const heightVolts = (heightEmf * volts) / cell.emf;
    c.fillStyle = GREEN;
    c.fillRect(barX, barB - heightVolts, barW, heightVolts);
    c.fillStyle = CORAL;
    c.fillRect(barX, barB - heightEmf, barW, heightEmf - heightVolts);
    c.strokeStyle = palette.muted;
    c.lineWidth = 1;
    c.strokeRect(barX, barB - heightEmf, barW, heightEmf);
    drawRichText(c, 'V', barX + barW / 2, barB - heightVolts / 2, '#0c1a0e', 11, 'center', 'middle');
    if (heightEmf - heightVolts > 14) drawRichText(c, 'Ir', barX + barW / 2, barB - heightVolts - (heightEmf - heightVolts) / 2, '#240905', 11, 'center', 'middle');
    drawRichText(c, mystery ? 'ε = ?' : 'ε', barX + barW / 2, barB - heightEmf - 6, palette.ink, 11, 'center');
    drawRichText(c, 'energy per', barX + barW / 2, barB - heightEmf - 50, palette.muted, 10, 'center');
    drawRichText(c, 'coulomb', barX + barW / 2, barB - heightEmf - 38, palette.muted, 10, 'center');
    drawRichText(c, 'V = E/Q', barX + barW / 2, barB - heightEmf - 22, palette.ink, 12, 'center');
    drawRichText(c, 'ε = V + Ir', barX + barW / 2, barB + 18, palette.ink, 12, 'center');

    // graph
    const gx = isNarrow ? 78 : barX + barW + 84;
    const gy = isNarrow ? ch + 14 : 24;
    const gw = W - gx - 16;
    const gh = isNarrow ? H - ch - 50 : H - 60;
    const currentMax = nice((cell.emf / (0.2 + cell.internal)) * 1.05);
    const voltsMax = mystery ? 12 : nice(cell.emf * 1.05);
    const { toX, toY } = plotFrame(c, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax: currentMax, yMin: 0, yMax: voltsMax }, { y: '', x: 'current I', formatY: (value) => eng(value, 'V', 2) });
    c.fillStyle = palette.background;
    c.fillRect(gx + 2, gy + 1, Math.min(gw - 4, 330), 20);
    drawRichText(c, 'Terminal voltage:  V = ε − Ir', gx + 6, gy + 15, palette.ink, 14);
    drawRichText(c, '0', gx, gy + gh + 13, palette.muted, 10, 'center');
    drawRichText(c, eng(currentMax, 'A', 2), gx + gw, gy + gh + 13, palette.muted, 10, 'right');

    if (compare && !mystery) {
      for (const { internal: r, color, tag } of COMPARE_CELLS) {
        const iEnd = Math.min(currentMax, cell.emf / r);
        line(c, toX(0), toY(cell.emf), toX(iEnd), toY(cell.emf - r * iEnd), color, 2, [7, 5]);
        const label = `r = ${r} Ω (${tag})`;
        if (cell.emf / r <= currentMax) drawRichText(c, label, toX(iEnd) + 6, toY(0) - 10, color, 12);
        else drawRichText(c, label, gx + gw - 4, toY(cell.emf - r * currentMax) - 8, color, 12, 'right');
        const there = cell.emf - r * current;
        if (there > 0) dot(c, toX(current), toY(there), 4, color);
      }
      line(c, toX(current), gy, toX(current), gy + gh, 'rgba(255,255,255,.35)', 1, [3, 4]);
      const iOwn = Math.min(currentMax, cell.emf / cell.internal);
      line(c, toX(0), toY(cell.emf), toX(iOwn), toY(cell.emf - cell.internal * iOwn), 'rgba(255,255,255,.8)', 2.4);
      drawRichText(c, `your battery (r = ${cell.internal.toFixed(1)} Ω)`, toX(iOwn * 0.5) + 8, toY(cell.emf - cell.internal * iOwn * 0.5) + 16, palette.ink, 12);
    }
    if (fit) {
      const zero = -fit.intercept / fit.gradient;
      const iFit = Math.min(currentMax, zero > 0 ? zero : currentMax);
      line(c, toX(0), toY(fit.intercept), toX(iFit), toY(fit.intercept + fit.gradient * iFit), GREEN, 2, [6, 4]);
    }
    for (const [x, y] of points) dot(c, toX(x), toY(y), 4.5, YELLOW);

    const emfShown = mystery ? fit?.intercept : cell.emf;
    if (emfShown !== undefined && emfShown > 0 && emfShown <= voltsMax) {
      const ye = toY(emfShown);
      line(c, gx, ye, gx + gw, ye, 'rgba(143,214,148,.45)', 1.2, [6, 5]);
      drawRichText(c, `${mystery ? 'ε ≈ ' : 'ε = '}${emfShown.toFixed(mystery ? 2 : 1)} V`, gx - 10, ye, GREEN, 12, 'right', 'middle');
      drawRichText(c, 'emf (V when I = 0)', gx + gw - 6, ye - 6, GREEN, 11, 'right');
    } else if (mystery) drawRichText(c, 'ε = ?', gx - 10, toY(voltsMax / 2), GREEN, 12, 'right', 'middle');

    c.strokeStyle = palette.ink;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(toX(current), toY(volts), 6, 0, Math.PI * 2);
    c.stroke();
  };

  const fitText = fit
    ? `Best-fit line through ${points.length} points: intercept gives ε ≈ ${fit.intercept.toFixed(2)} V, gradient gives r ≈ ${(-fit.gradient).toFixed(2)} Ω${mystery ? '. Press Reveal answer to check.' : ''}`
    : `Recorded points: ${points.length}. Record at least 3 readings at different loads to fit a line.`;

  return (
    <div>
      <SimulationCanvas label="A battery with internal resistance driving a variable load, with its terminal voltage graph" height={{ wide: 400, narrow: 640 }} onDraw={draw} onAdvance={advance} />
      <ControlBar>
        {!mystery && <SliderControl label="emf ε" value={emf} text={`${emf.toFixed(1)} V`} min={1.5} max={12} step={0.5} onChange={changeEmf} />}
        {!mystery && <SliderControl label="Internal resistance r" value={internal} text={`${internal.toFixed(1)} Ω`} min={0.1} max={5} step={0.1} onChange={changeInternal} />}
        <SliderControl label="Load resistance R" value={load} text={`${load.toFixed(1)} Ω`} min={0.2} max={30} step={0.2} onChange={setLoad} />
        <SliderControl label="Second load R₂" value={load2} text={`${load2.toFixed(1)} Ω`} min={0.2} max={30} step={0.2} onChange={setLoad2} />
        <FormControlLabel control={<Checkbox checked={hasSecond} onChange={(event) => setHasSecond(event.target.checked)} />} label="Close switch: R₂ in parallel" />
        <Button variant="outlined" onClick={() => setPoints([...points, [current, volts]])}>
          Record reading
        </Button>
        <Button variant="outlined" onClick={() => setPoints([])}>
          Clear graph
        </Button>
        <Button variant="outlined" onClick={toggleMystery}>
          {mystery ? 'Reveal answer' : 'Mystery battery'}
        </Button>
        <FormControlLabel control={<Checkbox checked={compare} onChange={(event) => setCompare(event.target.checked)} />} label="Compare batteries" />
        <Readout>
          Total external R = <strong>{externalLoad.toFixed(2)} Ω</strong>
          {hasSecond ? ' (R and R₂ in parallel)' : ''} · total R with r = {(externalLoad + cell.internal).toFixed(2)} Ω
          <br />
          Current I = <strong>{current.toFixed(3)} A</strong> · terminal voltage V = <strong>{volts.toFixed(2)} V</strong>
          <br />
          {mystery ? 'Lost volts Ir = ? (find r first)' : `Lost volts Ir = ${lost.toFixed(2)} V (ε = ${cell.emf.toFixed(1)} V = V + Ir ✓)`}
          <br />
          Power to load VI = {eng(volts * current, 'W', 3)}
          {mystery ? '' : ` · wasted in battery I²r = ${eng(current * current * cell.internal, 'W', 3)}`}
          {compare && !mystery && (
            <>
              <br />
              <strong>Same emf, different r, at I = {current.toFixed(2)} A:</strong>
              <br />
              <span style={{ color: palette.ink }}>●</span> your battery, r = {cell.internal.toFixed(1)} Ω: V = {volts.toFixed(2)} V
              {COMPARE_CELLS.map(({ internal: r, color }) => {
                const there = cell.emf - r * current;

                return (
                  <span key={r}>
                    <br />
                    <span style={{ color }}>●</span> r = {r} Ω: V = {there > 0 ? `${there.toFixed(2)} V` : '0 V (it cannot supply this current)'}
                  </span>
                );
              })}
            </>
          )}
        </Readout>
        <Readout>
          {fitText}
          {answer && (
            <>
              <br />
              {answer}
            </>
          )}
        </Readout>
        {!mystery && <WorkingSteps steps={batteryWorking(emf, internal, load, load2)} />}
      </ControlBar>
    </div>
  );
};
