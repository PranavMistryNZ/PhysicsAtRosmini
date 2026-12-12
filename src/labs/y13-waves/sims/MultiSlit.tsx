import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { polyline } from './canvasKit';
import {
  GRAPH_HALF_ANGLE,
  SLIT_SPACING_WAVELENGTHS,
  VISIBLE_RANGE_NM,
  formatAngle,
  highestOrder,
  multiSlitIntensity,
  multiSlitReading,
  normalisedIntensity,
  orderAngle,
  slitSpacingMetres,
  toCss,
  wavelengthRgb,
  whiteLightReading,
} from './multiSlitMaths';

const GREEN = wavelengthRgb(550);
const GRAPH = { left: 46, top: 26, rightMargin: 14, bottomMargin: 30 };
const MAX_INTENSITY = 100;
const AXIS_LABEL_X = 12;
const STRIP_HEIGHT = { wide: 120, narrow: 90 };
const NARROW_PX = 560;
const ORDER_LINES = [-3, -2, -1, 0, 1, 2, 3];
const ANGLE_TICKS = [-60, -30, 0, 30, 60];
const SQRT_GRID = [1, 4, 10, 25, 50, 100];
const LINEAR_GRID = [25, 50, 75, 100];
const CURVE_STEPS = 900;

const drawGraph = ({ context, width, height }: CanvasFrame, slits: number, showTwo: boolean, isSqrt: boolean) => {
  clear(context, width, height);
  const { left, top } = GRAPH;
  const right = width - GRAPH.rightMargin;
  const bottom = height - GRAPH.bottomMargin;
  const toX = (theta: number) => left + ((theta + GRAPH_HALF_ANGLE) / (2 * GRAPH_HALF_ANGLE)) * (right - left);
  const toY = (value: number) => bottom - (isSqrt ? Math.sqrt(Math.max(0, value)) : value) * (bottom - top);
  const curve = (count: number) => Array.from({ length: CURVE_STEPS + 1 }, (_, i): [number, number] => {
    const theta = -GRAPH_HALF_ANGLE + (2 * GRAPH_HALF_ANGLE * i) / CURVE_STEPS;

    return [toX(theta), toY(multiSlitIntensity(count, theta) / MAX_INTENSITY)];
  });

  line(context, left, bottom, right, bottom, palette.axis, 1);
  for (const order of ORDER_LINES) {
    const theta = Math.asin(order / SLIT_SPACING_WAVELENGTHS);
    if (Math.abs(theta) > GRAPH_HALF_ANGLE) continue;

    line(context, toX(theta), top - 4, toX(theta), bottom, 'rgba(251,183,129,.45)', 1, [3, 4]);
    drawRichText(context, width < NARROW_PX ? String(order) : `n = ${order}`, toX(theta), top - 10, palette.orange, 11, 'center');
  }

  for (const angle of ANGLE_TICKS) {
    const x = toX((angle * Math.PI) / 180);
    line(context, x, bottom, x, bottom + 5, palette.muted, 1);
    drawRichText(context, `${angle}°`, x, bottom + 18, palette.muted, 11, 'center');
  }

  for (const value of isSqrt ? SQRT_GRID : LINEAR_GRID) {
    line(context, left, toY(value / MAX_INTENSITY), right, toY(value / MAX_INTENSITY), 'rgba(120,135,165,.25)', 1);
    drawRichText(context, String(value), left - 4, toY(value / MAX_INTENSITY) + 4, palette.muted, 10, 'right');
  }

  const main = curve(slits);
  context.beginPath();
  main.forEach(([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.lineTo(right, bottom);
  context.lineTo(left, bottom);
  context.closePath();
  context.fillStyle = toCss(GREEN, 1, 0.18);
  context.fill();
  polyline(context, main, toCss(GREEN), 2.4);
  if (showTwo && slits > 2) polyline(context, curve(2), 'rgba(220,228,240,.85)', 1.6);

  context.save();
  context.translate(AXIS_LABEL_X, (top + bottom) / 2);
  context.rotate(-Math.PI / 2);
  drawRichText(context, isSqrt ? 'intensity (one slit = 1) · √ scale' : 'intensity (one slit = 1)', 0, 0, palette.muted, 12, 'center');
  context.restore();
  drawRichText(context, 'angle θ', right, height - 4, palette.muted, 11, 'right');
};

const drawStrip = ({ context, width, height }: CanvasFrame, slits: number) => {
  clear(context, width, height);
  const left = GRAPH.left;
  const right = width - GRAPH.rightMargin;
  for (let x = left; x <= right; x++) {
    const theta = -GRAPH_HALF_ANGLE + (2 * GRAPH_HALF_ANGLE * (x - left)) / (right - left);
    const brightness = (multiSlitIntensity(slits, theta) / (slits * slits)) ** 0.5;
    context.fillStyle = toCss(GREEN, brightness);
    context.fillRect(x, 22, 1, height - 28);
  }

  drawRichText(context, `screen pattern · ${slits} slits`, width / 2, 15, palette.muted, 11, 'center');
};

export const MultiSlitGraph = () => {
  const [slits, setSlits] = useState(2);
  const [showTwo, setShowTwo] = useState(true);
  const [isSqrt, setIsSqrt] = useState(true);
  const { peak, versusTwo, subsidiary } = multiSlitReading(slits);

  return (
    <div>
      <SimulationCanvas label="Intensity against angle for N equally spaced slits; the principal maxima get narrower as N increases" height={{ wide: 330, narrow: 300 }} onDraw={(frame) => drawGraph(frame, slits, showTwo, isSqrt)} />
      <SimulationCanvas label="Fringe pattern on the screen for N slits" height={STRIP_HEIGHT} onDraw={(frame) => drawStrip(frame, slits)} />
      <ControlBar>
        <SliderControl label="Number of slits, N" value={slits} text={String(slits)} min={2} max={10} step={1} onChange={setSlits} />
        <FormControlLabel control={<Checkbox checked={showTwo} onChange={(_, checked) => setShowTwo(checked)} />} label="Show the 2-slit pattern for comparison" />
        <FormControlLabel control={<Checkbox checked={isSqrt} onChange={(_, checked) => setIsSqrt(checked)} />} label="Stretch low intensities (square-root axis)" />
        <Readout>
          <strong>{slits} slits</strong>, d = 4λ
          <br />
          Principal maxima at the same angles: sin θ = nλ/d (0°, ±14.5°, ±30°, ±48.6°)
          <br />
          Peak brightness ∝ N²: <strong>{peak}×</strong> one slit{versusTwo === null ? '' : ` (${versusTwo}× two slits)`}
          <br />
          Small subsidiary peaks between maxima: <strong>{subsidiary}</strong>
        </Readout>
      </ControlBar>
    </div>
  );
};

const WL_MARGIN = 16;
const WL_TOP = 44;
const WL_BOTTOM_MARGIN = 56;
const WAVELENGTH_STEP_NM = 4;
const MAX_LABELLED_ORDER = 4;
const SCREEN_ANGLE_TICKS = [-90, -60, -30, 0, 30, 60, 90];
const BASE_NM = 400;
const [SHORTEST_NM, LONGEST_NM] = VISIBLE_RANGE_NM;

type Aperture = 0 | 2 | 5;

const APERTURES: readonly (readonly [Aperture, string])[] = [
  [2, 'Double slit'],
  [5, '5 slits'],
  [0, 'Diffraction grating'],
];
const APERTURE_OPTIONS = APERTURES.map(([value, name]) => [String(value), name] as const);
const PRESET_OPTIONS = [100, 200, 300, 600].map((value) => [String(value), `${value} lines/mm${value === 200 ? ' (2024 exam)' : ''}`] as const);

const drawWhite = ({ context, width, height }: CanvasFrame, aperture: Aperture, density: number) => {
  context.fillStyle = '#05070f';
  context.fillRect(0, 0, width, height);
  const spacing = slitSpacingMetres(density);
  const right = width - WL_MARGIN;
  const bottom = height - WL_BOTTOM_MARGIN;
  const toX = (angle: number) => WL_MARGIN + ((angle + 90) / 180) * (right - WL_MARGIN);
  const centre = toX(0);
  const columns = Array.from({ length: Math.floor(right - WL_MARGIN) + 1 }, (_, i) => WL_MARGIN + i);
  const angleAt = (x: number) => (((x - WL_MARGIN) / (right - WL_MARGIN)) * 180 - 90) * (Math.PI / 180);

  if (aperture) {
    const wavelengths: number[] = [];
    for (let nm = BASE_NM; nm <= LONGEST_NM; nm += WAVELENGTH_STEP_NM) wavelengths.push(nm);
    const total = wavelengths.reduce<[number, number, number]>((sum, nm) => {
      const [r, g, b] = wavelengthRgb(nm);

      return [sum[0] + r, sum[1] + g, sum[2] + b];
    }, [0, 0, 0]);
    const inner = (0.6 * BASE_NM * 1e-9) / spacing;
    let strongest = 0;
    const pixels = columns.map((x) => {
      const sine = Math.sin(angleAt(x));
      const envelope = Math.cos(angleAt(x)) ** 0.5;
      const sum = [0, 0, 0];
      for (const nm of wavelengths) {
        const value = (() => {
          const phase = (Math.PI * spacing * sine) / (nm * 1e-9);
          return Math.abs(Math.sin(phase)) < 1e-9 ? 1 : (Math.sin(aperture * phase) / (aperture * Math.sin(phase))) ** 2;
        })();
        const [r, g, b] = wavelengthRgb(nm);
        sum[0] = (sum[0] ?? 0) + r * value;
        sum[1] = (sum[1] ?? 0) + g * value;
        sum[2] = (sum[2] ?? 0) + b * value;
      }

      const rgb = [((sum[0] ?? 0) / total[0]) * envelope, ((sum[1] ?? 0) / total[1]) * envelope, ((sum[2] ?? 0) / total[2]) * envelope] as const;
      if (Math.abs(sine) > inner) strongest = Math.max(strongest, ...rgb);

      return [x, rgb] as const;
    });
    const gain = Math.min(3, 0.95 / Math.max(strongest, 1e-6));
    for (const [x, rgb] of pixels) {
      context.fillStyle = toCss(rgb, gain);
      context.fillRect(x, WL_TOP, 1, bottom - WL_TOP);
    }
  } else {
    const maxOrder = highestOrder(spacing, BASE_NM);
    for (const x of columns) {
      const sine = Math.abs(Math.sin(angleAt(x)));
      const sum = [0, 0, 0];
      for (let order = 1; order <= maxOrder; order++) {
        const nm = (sine * spacing * 1e9) / order;
        if (nm < SHORTEST_NM || nm > LONGEST_NM) continue;

        const [r, g, b] = wavelengthRgb(nm);
        const weight = order ** -0.85;
        sum[0] = (sum[0] ?? 0) + r * weight;
        sum[1] = (sum[1] ?? 0) + g * weight;
        sum[2] = (sum[2] ?? 0) + b * weight;
      }

      if (sum[0] || sum[1] || sum[2]) {
        context.fillStyle = toCss([sum[0] ?? 0, sum[1] ?? 0, sum[2] ?? 0], 235 / 255);
        context.fillRect(x, WL_TOP, 1, bottom - WL_TOP);
      }
    }

    context.fillStyle = '#ffffff';
    context.fillRect(centre - 5, WL_TOP, 10, bottom - WL_TOP);
  }

  const orders = [0, ...Array.from({ length: Math.min(highestOrder(spacing, BASE_NM), MAX_LABELLED_ORDER) }, (_, i) => [i + 1, -(i + 1)]).flat()];
  const placed: { x: number; row: number; halfWidth: number }[] = [];
  for (const order of orders) {
    const violet = orderAngle(spacing, order, SHORTEST_NM);
    const red = orderAngle(spacing, order, LONGEST_NM);
    let x = centre;
    if (order !== 0 && violet !== null && red !== null) x = (toX(violet) + toX(red)) / 2;
    else if (order !== 0 && violet !== null) x = toX(violet) + (order > 0 ? 14 : -14);
    else if (order !== 0) continue;

    const text = order === 0 ? 'n = 0 (white)' : `n = ${order}`;
    const halfWidth = text.length * 3 + 5;
    const row = [0, 1].find((r) => !placed.some((p) => p.row === r && Math.abs(p.x - x) < p.halfWidth + halfWidth));
    if (row === undefined) continue;

    placed.push({ x, row, halfWidth });
    drawRichText(context, text, x, row ? WL_TOP - 21 : WL_TOP - 7, palette.orange, 11, 'center');
  }

  line(context, WL_MARGIN, height - 24, right, height - 24, palette.muted, 1);
  for (const angle of SCREEN_ANGLE_TICKS) {
    line(context, toX(angle), height - 28, toX(angle), height - 20, palette.muted, 1);
    drawRichText(context, `${angle}°`, toX(angle), height - 6, palette.muted, 11, 'center');
  }
};

export const WhiteLight = () => {
  const [aperture, setAperture] = useState<Aperture>(0);
  const [density, setDensity] = useState(300);
  const spacing = slitSpacingMetres(density);
  const reading = whiteLightReading(spacing);
  const micrometres = (spacing * 1e6).toFixed(2);

  return (
    <div>
      <SimulationCanvas
        label="White light passing through a grating: a white central maximum and a spectrum for each order, violet on the inside and red on the outside"
        height={{ wide: 250, narrow: 230 }}
        onDraw={(frame) => drawWhite(frame, aperture, density)}
      />
      <ControlBar>
        <SegmentedControl
          label="Choose what the light passes through"
          value={String(aperture)}
          options={APERTURE_OPTIONS}
          onChange={(value) => setAperture(APERTURES.find(([candidate]) => String(candidate) === value)?.[0] ?? 2)}
        />
        <SegmentedControl label="Choose a slit spacing" value={String(density)} options={PRESET_OPTIONS} onChange={(value) => setDensity(Number(value))} />
        <SliderControl label="Or set your own: slits (lines) per mm" value={density} text={`${density} lines/mm`} min={100} max={800} step={10} onChange={setDensity} />
        <Readout>
          {aperture ? (
            <>
              <strong>{aperture === 2 ? 'Double slit' : `${aperture} slits`}</strong>, d = {micrometres} µm
              <br />
              Centre: <strong>white</strong> (path difference 0 for every colour).
              <br />
              {aperture === 2
                ? 'The other fringes are broad, so the colours overlap: each fringe is blue/violet on its inner edge and red on its outer edge, and further out the colours mix back towards white.'
                : 'The fringes are narrower than for a double slit, so the colours start to separate, but they still overlap more than with a grating.'}
            </>
          ) : (
            <>
              <strong>Diffraction grating</strong>, d = {micrometres} µm
              <br />
              1st order: violet at <strong>{formatAngle(reading.firstViolet)}</strong>, red at <strong>{formatAngle(reading.firstRed)}</strong>
              <br />
              {reading.ordersOverlap
                ? `2nd and 3rd orders overlap: 2nd-order red (${formatAngle(reading.secondRed)}) is beyond 3rd-order violet (${formatAngle(reading.thirdViolet)}).`
                : `Highest complete spectrum: order ${reading.highestComplete}.`}
            </>
          )}
        </Readout>
      </ControlBar>
    </div>
  );
};

export { normalisedIntensity };
