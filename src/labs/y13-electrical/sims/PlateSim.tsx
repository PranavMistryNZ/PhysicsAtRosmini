import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, line, plotFrame } from '../../../simulation/drawing';
import { eng, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { ROSE, WIRE, arrowHead, dot } from '../../../simulation/circuitDrawing';
import { Lines } from '../../../components/content/Lines';
import { DIELECTRICS, plateCapacitance, plateReadings } from './plateMaths';

const YELLOW = '#ffd76a';
const MODES = [
  { value: 'conn', label: 'Connected: V fixed' },
  { value: 'disc', label: 'Disconnected: Q fixed' },
];
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const sticky = (value: number, axis: number) => (value > axis || value < axis * 0.12 || !axis ? nice(value * 1.6) : axis);

export const PlateSim = () => {
  const [mode, setMode] = useState('conn');
  const [material, setMaterial] = useState('3.5');
  const [inserted, setInserted] = useState(0);
  const [areaCm2, setAreaCm2] = useState(200);
  const [gapMm, setGapMm] = useState(2);
  const [batteryVolts, setBatteryVolts] = useState(12);
  const [trapped, setTrapped] = useState<number | undefined>();
  const axes = useRef({ charge: 0, volts: 0 });
  const slab = useRef({ left: 0, right: 0, top: 0, height: 1 });
  const isDragging = useRef(false);

  const isConnected = mode === 'conn';
  const setup = { relativePermittivity: Number(material), inserted: inserted / 100, areaM2: areaCm2 * 1e-4, gapM: gapMm * 1e-3 };
  const k = plateReadings(setup, batteryVolts, isConnected ? undefined : trapped);
  const name = DIELECTRICS.find(({ value }) => value === material)?.name ?? '';

  const changeMode = (value: string) => {
    setMode(value);
    setTrapped(value === 'disc' ? plateCapacitance(setup) * batteryVolts : undefined);
  };

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const isNarrow = W < NARROW_WIDTH_PX + 40;
    const sw = isNarrow ? W : W * 0.5;
    const sh = isNarrow ? 320 : H;
    const f = setup.inserted;
    const ph = clamp(Math.sqrt(setup.areaM2 / 0.06) * (sh - 124), 60, sh - 124);
    const gap = clamp((setup.gapM / 0.008) * (sw * 0.62), 30, sw * 0.66);
    const cx = sw / 2 + 10;
    const cy = sh / 2 + 6;
    const lx = cx - gap / 2;
    const rx = cx + gap / 2;
    const pT = cy - ph / 2;
    const pB = cy + ph / 2;
    const yIn = pT + f * ph;
    slab.current = { left: lx, right: rx, top: pT, height: ph };

    const slabColor = setup.relativePermittivity > 20 ? '120,180,255' : '255,158,181';
    const outTop = Math.max(24, pT - (1 - f) * ph);
    c.fillStyle = `rgba(${slabColor},.10)`;
    c.fillRect(lx + 3, outTop, gap - 6, pT - outTop);
    c.strokeStyle = `rgba(${slabColor},.55)`;
    c.lineWidth = 1;
    c.setLineDash([4, 3]);
    c.strokeRect(lx + 3, outTop, gap - 6, yIn - outTop);
    c.setLineDash([]);
    if (f > 0) {
      c.fillStyle = `rgba(${slabColor},.22)`;
      c.fillRect(lx + 3, pT, gap - 6, yIn - pT);
    }
    for (let i = -1; i <= 1; i++) line(c, cx - 12, outTop + 8 + i * 4, cx + 12, outTop + 8 + i * 4, 'rgba(255,255,255,.6)', 1.5);
    drawRichText(c, `${name} · εr ≈ ${setup.relativePermittivity} · ${inserted}% in`, cx, outTop - 8, ROSE, 11, 'center');
    if (f === 0) drawRichText(c, 'drag the dielectric down ↓', cx, pT - 12, palette.muted, 10, 'center');
    c.fillStyle = '#c9ced9';
    c.fillRect(lx - 6, pT, 6, ph);
    c.fillRect(rx, pT, 6, ph);

    axes.current = { charge: sticky(k.charge, axes.current.charge), volts: sticky(k.volts, axes.current.volts) };
    const count = clamp(Math.round((k.charge / axes.current.charge) * 22), 1, 26);
    const total = f * setup.relativePermittivity + (1 - f);
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) / count) * total;
      const fraction = u < f * setup.relativePermittivity ? u / setup.relativePermittivity : f + (u - f * setup.relativePermittivity);
      drawRichText(c, '+', lx - 14, pT + fraction * ph, '#ff8a7a', 13, 'center', 'middle');
      drawRichText(c, '−', rx + 14, pT + fraction * ph, '#87bbec', 15, 'center', 'middle');
    }
    const lines = clamp(Math.round((k.field / (axes.current.volts / setup.gapM)) * 12), 1, 14);
    for (let i = 0; i < lines; i++) {
      const y = pT + ((i + 0.5) * ph) / lines;
      line(c, lx + 2, y, rx - 8, y, 'rgba(255,215,106,.55)', 1.3);
      arrowHead(c, rx - 6, y, 0, 'rgba(255,215,106,.8)', 5);
    }

    const by = pB + 24;
    line(c, lx - 3, pB, lx - 3, by, WIRE, 2);
    line(c, rx + 3, pB, rx + 3, by, WIRE, 2);
    line(c, lx - 3, by, cx - 24, by, WIRE, 2);
    line(c, cx + 16, by, rx + 3, by, WIRE, 2);
    line(c, cx - 24, by, cx - 12, by, WIRE, 2);
    line(c, cx - 12, by - 10, cx - 12, by + 10, palette.ink, 2.5);
    line(c, cx - 4, by - 5, cx - 4, by + 5, palette.ink, 4);
    if (isConnected) line(c, cx - 4, by, cx + 16, by, WIRE, 2);
    else {
      line(c, cx - 4, by, cx + 2, by, WIRE, 2);
      line(c, cx + 2, by, cx + 16, by - 12, palette.orange, 2.5);
      drawRichText(c, 'open', cx + 20, by - 14, palette.orange, 10);
    }
    drawRichText(c, `d = ${gapMm.toFixed(1)} mm`, cx, by + 22, palette.muted, 11, 'center');

    const gx = isNarrow ? 62 : sw + 56;
    const gy = isNarrow ? sh + 44 : 58;
    const gw = W - gx - 18;
    const gh = isNarrow ? H - sh - 80 : H - 98;
    drawRichText(c, 'V = (1/C) Q   (gradient = 1/C)', gx + gw / 2, gy - 28, palette.ink, 14, 'center');
    const { toX, toY } = plotFrame(c, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax: axes.current.charge, yMin: 0, yMax: axes.current.volts }, { y: 'V', formatY: (value) => eng(value, 'V', 2) });
    drawRichText(c, '0', gx, gy + gh + 13, palette.muted, 10, 'center');
    drawRichText(c, eng(axes.current.charge, 'C', 2), gx + gw, gy + gh + 13, palette.muted, 10, 'right');
    drawRichText(c, 'charge Q', gx + gw / 2, gy + gh + 13, palette.muted, 10, 'center');
    const end = (capacitance: number) => {
      const q = Math.min(axes.current.charge, axes.current.volts * capacitance);

      return [q, q / capacitance] as const;
    };
    c.fillStyle = 'rgba(255,158,181,.28)';
    c.beginPath();
    c.moveTo(toX(0), toY(0));
    c.lineTo(toX(k.charge), toY(k.volts));
    c.lineTo(toX(k.charge), toY(0));
    c.closePath();
    c.fill();
    line(c, toX(0), toY(k.volts), toX(k.charge), toY(k.volts), 'rgba(255,255,255,.25)', 1, [3, 3]);
    if (f > 0) {
      const [qa, va] = end(k.airCapacitance);
      line(c, toX(0), toY(0), toX(qa), toY(va), palette.muted, 1.5, [5, 4]);
      drawRichText(c, 'air only', toX(qa) + 6, toY(va) + 12, palette.muted, 10);
    }
    const [qe, ve] = end(k.capacitance);
    line(c, toX(0), toY(0), toX(qe), toY(ve), ROSE, 2.6);
    drawRichText(c, `C = ${eng(k.capacitance, 'F', 3)}${f > 0 ? `   (air only: ${eng(k.airCapacitance, 'F', 3)})` : ''}`, gx + gw / 2, gy - 9, ROSE, 12, 'center');
    dot(c, toX(k.charge), toY(k.volts), 5, YELLOW);
    drawRichText(c, 'area = ½QV', toX(k.charge * 0.66), toY(k.volts * 0.28), palette.ink, 11, 'center');
    drawRichText(c, `= ${eng(k.energy, 'J', 3)}`, toX(k.charge * 0.66), toY(k.volts * 0.28) + 14, palette.ink, 11, 'center');
  };

  const setFromPointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const { top, height } = slab.current;
    setInserted(Math.round(clamp((event.nativeEvent.offsetY - top) / height, 0, 1) * 20) * 5);
  };
  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const { left, right, top, height } = slab.current;
    const { offsetX, offsetY } = event.nativeEvent;
    if (offsetX < left - 10 || offsetX > right + 10 || offsetY > top + height + 6) return;

    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    setFromPointer(event);
  };

  const fill =
    inserted === 0
      ? '$\\varepsilon _{r}$ = 1 (air)'
      : inserted === 100
        ? `$\\varepsilon _{r}$ = ${setup.relativePermittivity} (gap filled with the dielectric)`
        : `gap ${inserted}% filled: it acts like $\\varepsilon _{r}$ ≈ ${(1 - setup.inserted + setup.inserted * setup.relativePermittivity).toFixed(2)}`;
  const note = isConnected
    ? `**Connected:** the battery holds $V$ at ${batteryVolts} V. Changing $C$ changes $Q = CV$: the dot slides sideways along the graph as charge flows to or from the battery.`
    : `**Disconnected:** $Q$ is trapped at ${eng(k.charge, 'C', 3)}. Changing $C$ changes $V = Q/C$: the dot moves straight up or down the graph, and the stored energy $Q^{2}/2C$ changes.`;

  return (
    <div>
      <SimulationCanvas
        label="Side view of two charged parallel plates with field lines and a sliding dielectric, beside a voltage against charge graph"
        height={{ wide: 360, narrow: 620 }}
        onDraw={draw}
        onPointerDown={onPointerDown}
        onPointerMove={(event) => isDragging.current && setFromPointer(event)}
        onPointerUp={() => (isDragging.current = false)}
        onPointerCancel={() => (isDragging.current = false)}
      />
      <ControlBar>
        <SelectControl label="Battery" value={mode} options={MODES} onChange={changeMode} />
        <SelectControl label="Dielectric material" value={material} options={DIELECTRICS} onChange={setMaterial} />
        <SliderControl label="Dielectric inserted" value={inserted} text={`${inserted} %`} min={0} max={100} step={5} onChange={setInserted} />
        <SliderControl label="Plate area, A" value={areaCm2} text={`${areaCm2} cm²`} min={50} max={600} step={10} onChange={setAreaCm2} />
        <SliderControl label="Gap, d" value={gapMm} text={`${gapMm.toFixed(1)} mm`} min={0.5} max={8} step={0.1} onChange={setGapMm} />
        {isConnected && <SliderControl label="Battery voltage" value={batteryVolts} text={`${batteryVolts} V`} min={1} max={24} step={1} onChange={setBatteryVolts} />}
        <Readout>
          <Lines
            lines={[
              `$C = \\dfrac{\\varepsilon _{0}\\varepsilon _{r}A}{d}$ = **${eng(k.capacitance, 'F', 3)}**`,
              fill,
              `$Q$ = ${eng(k.charge, 'C', 3)} · $V$ = ${eng(k.volts, 'V', 3)}`,
              `Field between plates $E = V/d$ = ${eng(k.field, 'V m⁻¹', 3)}`,
              `Energy stored $\\tfrac{1}{2}QV$ = **${eng(k.energy, 'J', 3)}**`,
            ]}
          />
        </Readout>
        <Readout>
          <Lines lines={[note]} />
        </Readout>
      </ControlBar>
    </div>
  );
};
