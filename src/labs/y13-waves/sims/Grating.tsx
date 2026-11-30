import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot, pointerOnCanvas, polyline } from './canvasKit';
import { gratingCheck, gratingIntensityAt, gratingMaxOrder, gratingAngle, gratingSpacing, plainWavelengthRgb as wavelengthRgb } from './gratingMaths';
import { toCss } from './multiSlitMaths';

const SLITS = 6;
const GRAPH_STEPS = 700;
const GRAPH = { left: 36, rightMargin: 20, top: 40, bottomMargin: 47, baselineLift: 12 };
const MAX_LABEL_ORDER = 4;
const MAX_SHOWN_ORDER = 16;
const PICK_RADIUS_PX = 12;
const DASH_SPEED = 60;
const ANGLE_LABELS = [-90, -60, -30, 0, 30, 60, 90];

type Selection = number | null;

const graphGeometry = (width: number, height: number) => {
  const left = GRAPH.left;
  const right = width - GRAPH.rightMargin;
  const bottom = height - GRAPH.bottomMargin;

  return { left, right, top: GRAPH.top, mid: bottom - GRAPH.baselineLift, range: right - left };
};

const orderX = (width: number, height: number, angle: number) => {
  const { left, range } = graphGeometry(width, height);

  return left + (angle / Math.PI + 0.5) * range;
};

const rayGeometry = (width: number, height: number, angle: number) => {
  const gx = width * 0.3;
  const gy = height / 2;
  const radius = Math.min(width - gx - 120, height * 0.4);

  return { gx, gy, radius, ex: gx + radius * Math.cos(angle), ey: gy - radius * Math.sin(angle) };
};

const drawRays = ({ context, width, height }: CanvasFrame, nm: number, density: number, selected: Selection, seconds: number) => {
  clear(context, width, height);
  const spacing = gratingSpacing(density);
  const colour = toCss(wavelengthRgb(nm));
  const { gx, gy, radius } = rayGeometry(width, height, 0);
  const maxOrder = gratingMaxOrder(spacing, nm);

  context.lineDashOffset = -seconds * DASH_SPEED;
  line(context, 16, gy, gx, gy, colour, 4, [14, 10]);
  context.lineDashOffset = 0;
  for (let y = gy - 50; y <= gy + 50; y += 6) {
    context.fillStyle = '#a9b6d0';
    context.fillRect(gx - 2, y, 4, 3);
  }

  context.strokeStyle = palette.grid;
  context.lineWidth = 1;
  context.beginPath();
  context.arc(gx, gy, radius, -Math.PI / 2, Math.PI / 2);
  context.stroke();
  for (let order = -maxOrder; order <= maxOrder; order++) {
    const angle = gratingAngle(spacing, nm, order);
    if (angle === null) continue;

    const { ex, ey } = rayGeometry(width, height, angle);
    context.globalAlpha = order === 0 ? 1 : 0.85;
    context.lineDashOffset = -seconds * DASH_SPEED;
    line(context, gx, gy, ex, ey, colour, order === 0 ? 3.5 : 2.5, [12, 10]);
    context.lineDashOffset = 0;
    context.globalAlpha = 1;
    dot(context, ex, ey, 6, colour);
    if (selected === order) {
      context.strokeStyle = '#ffd27a';
      context.lineWidth = 2.5;
      context.beginPath();
      context.arc(ex, ey, 11, 0, 2 * Math.PI);
      context.stroke();
    }

    drawRichText(context, `n = ${order}${order ? ` (${((angle * 180) / Math.PI).toFixed(1)}°)` : ''}`, ex + 10, ey + 4, palette.ink, 12, 'left');
  }

  drawRichText(context, 'laser', 16, gy - 10, palette.ink, 12, 'left');
  drawRichText(context, 'grating', gx - 22, gy + 66, palette.ink, 12, 'left');
  drawRichText(context, `${maxOrder * 2 + 1} beams: orders −${maxOrder} … +${maxOrder}`, 16, 18, palette.muted, 12, 'left');
};

const drawGraph = ({ context, width, height }: CanvasFrame, nm: number, density: number, selected: Selection) => {
  clear(context, width, height);
  const spacing = gratingSpacing(density);
  const { left, right, top, mid, range } = graphGeometry(width, height);
  const maxShown = Math.min(gratingMaxOrder(spacing, nm), MAX_SHOWN_ORDER);
  const intensity = Array.from({ length: GRAPH_STEPS + 1 }, (_, j): [number, number] => {
    const angle = -Math.PI / 2 + (j / GRAPH_STEPS) * Math.PI;

    return [left + (range * j) / GRAPH_STEPS, mid - (mid - top) * gratingIntensityAt(SLITS, spacing, nm, angle)];
  });

  line(context, left, mid, right, mid, palette.axis, 1);
  polyline(context, intensity, '#8ddcff', 2.2);
  drawRichText(context, 'relative intensity', left, 22, '#d6eff9', 12, 'left');
  for (const degrees of ANGLE_LABELS) {
    const x = left + ((degrees + 90) / 180) * range;
    line(context, x, mid, x, mid + 5, palette.muted, 1);
    drawRichText(context, `${degrees}°`, x, mid + 20, palette.ink, 11, 'center');
  }

  drawRichText(context, 'angle θ', right, height - 8, palette.ink, 11, 'right');
  for (let order = -maxShown; order <= maxShown; order++) {
    const angle = gratingAngle(spacing, nm, order);
    if (angle === null) continue;

    const x = orderX(width, height, angle);
    line(context, x, top + 6, x, mid, 'rgba(251,183,129,.42)', 1, [3, 4]);
    if (Math.abs(order) <= MAX_LABEL_ORDER) drawRichText(context, order === 0 ? '0' : `${order > 0 ? '+' : ''}${order}`, x, top, '#ffcd9c', 11, 'center');
  }

  if (selected === null) return;

  const angle = gratingAngle(spacing, nm, selected);
  if (angle === null) return;

  const x = orderX(width, height, angle);
  context.fillStyle = 'rgba(255,210,122,.16)';
  context.fillRect(x - 10, top - 2, 20, mid - top + 2);
  line(context, x, top - 2, x, mid, '#ffd27a', 2);
};

/** Order whose beam end or graph line is nearest the pointer, or null when none is close. */
const pickOrder = (positions: readonly { order: number; distance: number }[]): Selection => {
  const nearest = positions.reduce<{ order: number; distance: number } | null>((best, entry) => (best === null || entry.distance < best.distance ? entry : best), null);

  return nearest !== null && nearest.distance <= PICK_RADIUS_PX ? nearest.order : null;
};

const ordersOf = (density: number, nm: number) => {
  const spacing = gratingSpacing(density);
  const maxOrder = gratingMaxOrder(spacing, nm);

  return Array.from({ length: 2 * maxOrder + 1 }, (_, i) => i - maxOrder).flatMap((order) => {
    const angle = gratingAngle(spacing, nm, order);

    return angle === null ? [] : [{ order, angle }];
  });
};

export const Grating = () => {
  const [nm, setNm] = useState(550);
  const [density, setDensity] = useState(600);
  const [selected, setSelected] = useState<Selection>(null);
  const seconds = useRef(0);
  const spacing = gratingSpacing(density);
  const maxOrder = gratingMaxOrder(spacing, nm);
  const first = gratingCheck(spacing, nm, 1);
  const stillAllowed = selected !== null && Math.abs(selected) <= maxOrder;
  const check = stillAllowed ? gratingCheck(spacing, nm, selected) : null;

  const toggle = (order: Selection) => setSelected(order === null || order === selected ? null : order);
  const pickOnRays = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerOnCanvas(event);
    const { width, height } = event.currentTarget.getBoundingClientRect();
    toggle(pickOrder(ordersOf(density, nm).map(({ order, angle }) => {
      const { ex, ey } = rayGeometry(width, height, angle);

      return { order, distance: Math.hypot(x - ex, y - ey) };
    })));
  };
  const pickOnGraph = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const [x] = pointerOnCanvas(event);
    const { width, height } = event.currentTarget.getBoundingClientRect();
    toggle(pickOrder(ordersOf(density, nm).map(({ order, angle }) => ({ order, distance: Math.abs(x - orderX(width, height, angle)) }))));
  };

  return (
    <div>
      <SimulationCanvas
        label="Animated laser beam passing through a grating and splitting into beams at each order. Click a bright spot to check its order and angle."
        height={{ wide: 260, narrow: 260 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawRays(frame, nm, density, selected, seconds.current)}
        onPointerDown={pickOnRays}
      />
      <SimulationCanvas
        label="Simulated multi-slit diffraction grating intensity showing bright orders at angles determined by wavelength and slit spacing. Click a bright order to check it."
        height={{ wide: 310, narrow: 310 }}
        onDraw={(frame) => drawGraph(frame, nm, density, stillAllowed ? selected : null)}
        onPointerDown={pickOnGraph}
      />
      <ControlBar>
        <SliderControl label="Light wavelength" value={nm} text={`${nm} nm`} min={400} max={700} step={10} onChange={setNm} />
        <SliderControl label="Grating lines per mm" value={density} text={`${density} lines/mm`} min={200} max={1200} step={100} onChange={setDensity} />
        <Readout>
          Slit separation: <strong>{(spacing * 1e6).toFixed(3)} µm</strong>
          <br />
          First-order angle: <strong>{first === null ? 'not possible' : `${first.degrees.toFixed(1)}°`}</strong>
          <br />
          Highest physically allowed order: <strong>{maxOrder}</strong> (on each side).
          {check === null || selected === null ? (
            <>
              <br />
              <small>Click a bright spot in either picture to check it.</small>
            </>
          ) : (
            <>
              <hr />
              Selected bright spot: <strong>n = {selected}</strong> at <strong>θ = {check.degrees.toFixed(1)}°</strong>
              <br />
              Check: d sin θ = {(spacing * 1e6).toFixed(3)} µm × {check.sine.toFixed(3)} = <strong>{check.pathNm.toFixed(0)} nm</strong> = {selected} × {nm} nm = nλ ✓
              <br />
              <small>
                {selected === 0 ? 'The central maximum: the path difference between neighbouring slits is 0.' : `The path difference between neighbouring slits is ${Math.abs(selected)}λ, so the waves arrive in phase.`} Click the spot again to clear.
              </small>
            </>
          )}
        </Readout>
      </ControlBar>
    </div>
  );
};
