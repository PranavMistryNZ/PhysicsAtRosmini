import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, line, plotFrame } from '../../../simulation/drawing';
import { eng } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { arrowHead, dot, helix } from '../../../simulation/circuitDrawing';
import { FLUX_LINKAGE_AXIS, MAX_AMPS, airInductance, coreField, effectiveMu, fieldLineCount, graphEnd, inductance, type IndCoil } from './indCoilMaths';
import { Lines } from '../../../components/content/Lines';

const COPPER = '#e08a4f';
const CORES = [
  { value: '10', label: 'Soft iron rod (effective μᵣ ≈ 10)' },
  { value: '30', label: 'Ferrite rod (effective μᵣ ≈ 30)' },
];
const BACK_EMF_RATE = 10;
const INSERT_STEP = 5;
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
const milliHenries = (value: number) => `${(value * 1e3).toPrecision(3)} mH`;

type Geometry = { x0: number; x1: number; length: number; cy: number; radius: number };

export const IndCoilSim = () => {
  const [coreMu, setCoreMu] = useState(10);
  const [insertedPercent, setInsertedPercent] = useState(0);
  const [turns, setTurns] = useState(200);
  const [areaCm2, setAreaCm2] = useState(5);
  const [lengthCm, setLengthCm] = useState(20);
  const [amps, setAmps] = useState(1);
  const geometry = useRef<Geometry | undefined>(undefined);
  const grab = useRef<number | undefined>(undefined);
  const coil: IndCoil = { coreMu, inserted: insertedPercent / 100, turns, areaM2: areaCm2 * 1e-4, lengthM: lengthCm * 1e-2, amps };
  const henries = inductance(coil);
  const air = airInductance(coil);
  const mu = effectiveMu(coil);

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const isNarrow = W < NARROW_WIDTH_PX + 40;
    const sw = isNarrow ? W : W * 0.5;
    const sh = isNarrow ? 300 : H;
    const cy = sh / 2 - 6;
    const length = 70 + ((coil.lengthM - 0.1) / 0.3) * (sw - (isNarrow ? 150 : 190));
    const radius = 20 + ((Math.sqrt(areaCm2) - 1) / (Math.sqrt(10) - 1)) * (isNarrow ? 44 : 62);
    const cx = sw / 2 - 10;
    const x0 = cx - length / 2;
    const x1 = cx + length / 2;
    geometry.current = { x0, x1, length, cy, radius };

    const rings = clamp(Math.round(turns / 12), 4, 34);
    helix(c, x0, length, cy, radius, rings, 'rgba(224,138,79,.38)', rings > 24 ? 1.2 : 1.8, false);
    const coreColor = coreMu > 20 ? '#7c6aa8' : '#8b8f99';
    const inX = x0 + length * (1 - coil.inserted);
    c.fillStyle = coreColor;
    c.globalAlpha = 0.25;
    c.fillRect(inX, cy - radius * 0.7, x1 - inX + (1 - coil.inserted) * length, radius * 1.4);
    c.globalAlpha = 1;
    if (coil.inserted > 0) {
      c.globalAlpha = 0.65;
      c.fillRect(inX, cy - radius * 0.7, x1 - inX, radius * 1.4);
      c.globalAlpha = 1;
    }
    c.strokeStyle = coreColor;
    c.setLineDash([4, 3]);
    c.strokeRect(inX, cy - radius * 0.7, length, radius * 1.4);
    c.setLineDash([]);
    const gripX = inX + length - 14;
    for (let k = -1; k <= 1; k++) line(c, gripX + k * 4, cy - 8, gripX + k * 4, cy + 8, 'rgba(255,255,255,.6)', 1.5);
    drawRichText(c, `${coreMu > 20 ? 'ferrite' : 'iron'} core · ${insertedPercent}% in`, cx, cy + radius + 56, palette.muted, 10, 'center');
    if (coil.inserted === 0) drawRichText(c, 'drag the core into the coil ←', isNarrow ? cx : Math.min(inX + length / 2, W - 80), isNarrow ? cy - radius - 30 : cy - radius * 0.7 - 8, palette.muted, 10, 'center');

    const lines = fieldLineCount(coil);
    for (let k = 0; k < lines; k++) {
      const y = cy - radius * 0.85 + ((k + 0.5) * (radius * 1.7)) / lines;
      line(c, x0 - 26, y, x1 + 26, y, 'rgba(143,214,148,.8)', 1.5);
      arrowHead(c, x1 + 26, y, 0, 'rgba(143,214,148,.9)', 5);
    }
    helix(c, x0, length, cy, radius, rings, COPPER, rings > 24 ? 1.6 : 2.4, true);
    drawRichText(c, `N = ${turns} turns`, cx, cy - radius - 14, COPPER, 11, 'center');
    line(c, x0, cy + radius + 22, x1, cy + radius + 22, palette.muted, 1);
    line(c, x0, cy + radius + 17, x0, cy + radius + 27, palette.muted, 1);
    line(c, x1, cy + radius + 17, x1, cy + radius + 27, palette.muted, 1);
    drawRichText(c, `l = ${lengthCm} cm`, cx, cy + radius + 38, palette.muted, 11, 'center');

    const gx = isNarrow ? 62 : sw + 56;
    const gy = isNarrow ? sh + 44 : 58;
    const gw = W - gx - 18;
    const gh = isNarrow ? H - sh - 80 : H - 98;
    drawRichText(c, 'NΦ = L I   (gradient = L)', gx + gw / 2, gy - 28, palette.ink, 14, 'center');
    drawRichText(c, `L = ${milliHenries(henries)}${coil.inserted > 0 ? `   (air core: ${milliHenries(air)})` : ''}`, gx + gw / 2, gy - 9, palette.cyan, 12, 'center');
    const g = plotFrame(c, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax: MAX_AMPS, yMin: 0, yMax: FLUX_LINKAGE_AXIS }, { y: 'NΦ', formatY: (value) => eng(value, 'Wb', 2) });
    drawRichText(c, '0', gx, gy + gh + 13, palette.muted, 10, 'center');
    drawRichText(c, '2 A', gx + gw, gy + gh + 13, palette.muted, 10, 'right');
    drawRichText(c, 'current ', gx + gw / 2 - 4, gy + gh + 13, palette.muted, 10, 'right');
    drawRichText(c, 'I', gx + gw / 2 - 4, gy + gh + 13, palette.muted, 10, 'left');
    c.save();
    c.beginPath();
    c.rect(gx, gy, gw, gh);
    c.clip();
    if (coil.inserted > 0) {
      const [ia, na] = graphEnd(air);
      line(c, g.toX(0), g.toY(0), g.toX(ia), g.toY(na), palette.muted, 1.5, [5, 4]);
      drawRichText(c, 'air core', g.toX(ia) - 6, g.toY(na) - 8, palette.muted, 10, 'right');
    }
    const [ie, ne] = graphEnd(henries);
    line(c, g.toX(0), g.toY(0), g.toX(ie), g.toY(ne), palette.cyan, 2.6);
    c.restore();
    if (henries * MAX_AMPS > FLUX_LINKAGE_AXIS) drawRichText(c, 'off the top: steeper than this scale shows', gx + gw - 6, gy + 16, palette.cyan, 11, 'right');
    if (henries * amps <= FLUX_LINKAGE_AXIS) dot(c, g.toX(amps), g.toY(henries * amps), 5, palette.yellow);
  };

  const insertFrom = (x: number) => {
    const geo = geometry.current;
    if (!geo || grab.current === undefined) return;

    setInsertedPercent(Math.round(clamp(1 - (x - grab.current - geo.x0) / geo.length, 0, 1) * (100 / INSERT_STEP)) * INSERT_STEP);
  };
  const isOnCore = ({ offsetX, offsetY }: PointerEvent<HTMLCanvasElement>['nativeEvent']) => {
    const geo = geometry.current;

    return geo !== undefined && Math.abs(offsetY - geo.cy) < geo.radius + 10 && offsetX > geo.x0 - 10 && offsetX < geo.x1 + geo.length + 10;
  };
  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo || !isOnCore(event.nativeEvent)) return;

    grab.current = event.nativeEvent.offsetX - (geo.x0 + geo.length * (1 - coil.inserted));
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const stop = () => (grab.current = undefined);

  return (
    <div>
      <SimulationCanvas
        label="Side view of a coil with field lines and a sliding iron core, beside a graph of flux linkage against current"
        height={{ wide: 360, narrow: 640 }}
        onDraw={draw}
        onPointerDown={onPointerDown}
        onPointerMove={(event) => insertFrom(event.nativeEvent.offsetX)}
        onPointerUp={stop}
        onPointerCancel={stop}
      />
      <ControlBar>
        <SelectControl label="Core material" value={String(coreMu)} options={CORES} onChange={(value) => setCoreMu(Number(value))} />
        <SliderControl label="Core inserted" value={insertedPercent} text={`${insertedPercent} %`} min={0} max={100} step={5} onChange={setInsertedPercent} />
        <SliderControl label="Turns, N" value={turns} text={`${turns}`} min={50} max={400} step={10} onChange={setTurns} />
        <SliderControl label="Coil area, A" value={areaCm2} text={`${areaCm2.toFixed(1)} cm²`} min={1} max={10} step={0.5} onChange={setAreaCm2} />
        <SliderControl label="Coil length, l" value={lengthCm} text={`${lengthCm} cm`} min={10} max={40} step={1} onChange={setLengthCm} />
        <SliderControl label="Current, I" value={amps} text={`${amps.toFixed(1)} A`} min={0} max={2} step={0.1} onChange={setAmps} />
        <Readout>
          <Lines
            lines={[
              `**Inductance** $L$ = ${eng(henries, 'H', 3)} (${coil.inserted > 0 ? `×${(henries / air).toFixed(0)} the air-core value` : 'air core'})`,
              `**Flux linkage** $N\\Phi = L\\mathrm{I}$ = ${eng(henries * amps, 'Wb', 3)} (at $\\mathrm{I}$ = ${amps.toFixed(1)} A)`,
              `**Field inside** $B$ = ${eng(coreField(coil), 'T', 3)} ($\\mu _{r}$ (effective) = ${mu.toFixed(mu < 10 ? 2 : 0)})`,
              `**Energy stored** $\\tfrac{1}{2}L\\mathrm{I}^{2}$ = ${eng(0.5 * henries * amps * amps, 'J', 3)}`,
              `**Back emf** $L\\Delta \\mathrm{I}/\\Delta t$ = ${eng(henries * BACK_EMF_RATE, 'V', 3)} (if $\\mathrm{I}$ changes at 10 A s⁻¹)`,
            ]}
          />
        </Readout>
      </ControlBar>
    </div>
  );
};
