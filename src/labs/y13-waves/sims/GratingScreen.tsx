import { useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { dot } from './canvasKit';
import { gratingAngle, gratingSpacing, plainWavelengthRgb } from './gratingMaths';
import { completeSpectra, flatScreenPosition, flatScreenSpots, gratingScreenWorking, screenCount, smallAngleErrorPercent, smallAnglePosition, spectraOverlap } from './gratingScreenMaths';
import { toCss } from './multiSlitMaths';

const SCREEN_HALF_WIDTH_M = 1;
const DISTANCE_MAX_M = 1.2;
const GRATING_LIFT_PX = 28;
const TOP_MARGIN_PX = 44;
const SIDE_MARGIN_PX = 24;
const WHITE_STEP_NM = 10;
const WHITE_NM = Array.from({ length: 31 }, (_, i) => 400 + i * WHITE_STEP_NM);
const NINETY_COLOUR = 'rgba(251,183,129,.7)';

type ScreenShape = 'flat' | 'curved';
type LightKind = 'one' | 'white';
type Spot = { readonly order: number; readonly theta: number; readonly colour: string; readonly radius: number };

const SHAPES: readonly (readonly [ScreenShape, string])[] = [
  ['flat', 'Flat screen'],
  ['curved', 'Curved screen'],
];
const LIGHTS: readonly (readonly [LightKind, string])[] = [
  ['one', 'One colour'],
  ['white', 'White light'],
];

const spotsFor = (spacing: number, nm: number, light: LightKind): Spot[] => {
  const spectrumOrders = completeSpectra(spacing) + 1;
  const orders = light === 'white' ? spectrumOrders : screenCount(spacing, nm).lastOrderOnScreen;
  const wavelengths = light === 'white' ? WHITE_NM : [nm];

  return Array.from({ length: 2 * orders + 1 }, (_, i) => i - orders).flatMap((order) => {
    if (order === 0) return [{ order, theta: 0, colour: light === 'white' ? '#ffffff' : toCss(plainWavelengthRgb(nm)), radius: 7 }];

    return wavelengths.flatMap((wavelength) => {
      const theta = gratingAngle(spacing, wavelength, order);
      const isOnScreen = theta !== null && Math.abs(theta) < Math.PI / 2 - 1e-6;

      return isOnScreen ? [{ order, theta, colour: toCss(plainWavelengthRgb(wavelength)), radius: light === 'white' ? 3.5 : 6 }] : [];
    });
  });
};

const drawScreen = ({ context, width, height }: CanvasFrame, shape: ScreenShape, light: LightKind, nm: number, density: number, distance: number) => {
  clear(context, width, height);
  const spacing = gratingSpacing(density);
  const gx = width / 2;
  const gy = height - GRATING_LIFT_PX;
  const pxPerMetre = Math.min((width / 2 - SIDE_MARGIN_PX) / SCREEN_HALF_WIDTH_M, (gy - TOP_MARGIN_PX) / DISTANCE_MAX_M);
  const screenPx = distance * pxPerMetre;
  const edgePx = SCREEN_HALF_WIDTH_M * pxPerMetre;
  const isFlat = shape === 'flat';
  const where = (theta: number): [number, number] => (isFlat ? [gx + flatScreenPosition(screenPx, theta), gy - screenPx] : [gx + screenPx * Math.sin(theta), gy - screenPx * Math.cos(theta)]);

  line(context, gx - width / 2 + 8, gy, gx + width / 2 - 8, gy, NINETY_COLOUR, 1.5, [6, 5]);
  drawRichText(context, 'θ = 90°', 12, gy - 8, '#ffcd9c', 12, 'left');
  if (isFlat) {
    line(context, gx - edgePx, gy - screenPx, gx + edgePx, gy - screenPx, palette.axis, 3);
  } else {
    context.strokeStyle = palette.axis;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(gx, gy, screenPx, -Math.PI, 0);
    context.stroke();
  }

  const spots = spotsFor(spacing, nm, light);
  const offScreen = (spot: Spot) => isFlat && Math.abs(flatScreenPosition(screenPx, spot.theta)) > edgePx;
  const hiddenOrders = (side: number) => [...new Set(spots.filter((spot) => offScreen(spot) && Math.sign(spot.order) === side).map((spot) => Math.abs(spot.order)))];

  context.globalCompositeOperation = light === 'white' ? 'lighter' : 'source-over';
  for (const spot of spots) {
    if (offScreen(spot)) continue;

    const [x, y] = where(spot.theta);
    if (light === 'one') line(context, gx, gy, x, y, spot.colour, 1.2, [6, 6]);
    dot(context, x, y, spot.radius, spot.colour);
  }

  context.globalCompositeOperation = 'source-over';
  for (const side of [-1, 1]) {
    const hidden = hiddenOrders(side);
    if (!hidden.length) continue;

    const tipX = gx + side * (edgePx + 14);
    const labelY = gy - screenPx - 14;
    arrow(context, gx + side * edgePx, gy - screenPx, tipX, gy - screenPx, '#ffd27a', 2.5);
    drawRichText(context, `n = ${side > 0 ? '+' : '−'}${Math.min(...hidden)}${hidden.length > 1 ? ` to ${side > 0 ? '+' : '−'}${Math.max(...hidden)}` : ''} off screen`, gx + side * edgePx, labelY, '#ffd27a', 12, side > 0 ? 'right' : 'left');
  }

  dot(context, gx, gy, 4, palette.ink);
  drawRichText(context, 'grating', gx, gy + 18, palette.ink, 12, 'center');
};

export const GratingScreen = () => {
  const [shape, setShape] = useState<ScreenShape>('flat');
  const [light, setLight] = useState<LightKind>('one');
  const [nm, setNm] = useState(600);
  const [density, setDensity] = useState(500);
  const [distance, setDistance] = useState(0.8);
  const spacing = gratingSpacing(density);
  const { maxOrder, isMaxOrderAtNinety, lastOrderOnScreen, spots } = screenCount(spacing, nm);
  const flatSpots = flatScreenSpots(spacing, nm, distance, SCREEN_HALF_WIDTH_M);
  const firstTheta = gratingAngle(spacing, nm, 1);
  const errorPercent = smallAngleErrorPercent(distance, spacing, nm, 1);
  const exactMm = firstTheta === null ? null : flatScreenPosition(distance, firstTheta) * 1000;
  const estimateMm = smallAnglePosition(distance, spacing, nm, 1) * 1000;
  const spectra = completeSpectra(spacing);

  return (
    <div>
      <SimulationCanvas
        label="Top view of a grating sending light to a flat or curved screen. Orders beyond the edge of a flat screen are shown as arrows; a dashed line marks 90 degrees."
        height={{ wide: 380, narrow: 340 }}
        onDraw={(frame) => drawScreen(frame, shape, light, nm, density, distance)}
      />
      <ControlBar>
        <SegmentedControl label="Screen" value={shape} options={SHAPES} onChange={setShape} />
        <SegmentedControl label="Light" value={light} options={LIGHTS} onChange={setLight} />
        <SliderControl label="Light wavelength" value={nm} text={`${nm} nm`} min={400} max={700} step={10} isDisabled={light === 'white'} onChange={setNm} />
        <SliderControl label="Grating lines per mm" value={density} text={`${density} lines/mm`} min={100} max={1200} step={50} onChange={setDensity} />
        <SliderControl label={shape === 'flat' ? 'Screen distance, L' : 'Screen radius, L'} value={distance} text={`${distance.toFixed(2)} m`} min={0.3} max={DISTANCE_MAX_M} step={0.05} onChange={setDistance} />
        <Readout>
          {light === 'one' ? (
            <>
              Highest order: n<sub>max</sub> = floor(d / λ) = <strong>{maxOrder}</strong>. Spots that exist: <strong>{spots}</strong> (2 × {lastOrderOnScreen} + 1).
              {shape === 'flat' && <> This flat screen catches <strong>{flatSpots}</strong> of them.</>}
              {isMaxOrderAtNinety && (
                <>
                  <br />
                  <small>d / λ is a whole number, so order {maxOrder} is at exactly 90° and travels along the grating. It never reaches a screen.</small>
                </>
              )}
              <br />
              First order, exact: x = L tan θ = <strong>{exactMm === null ? 'not possible' : `${exactMm.toFixed(0)} mm`}</strong>. Small-angle estimate nλL/d = <strong>{estimateMm.toFixed(0)} mm</strong>.
              <br />
              {errorPercent === null ? 'There is no first order to compare.' : <>The estimate is out by <strong>{errorPercent.toFixed(1)}%</strong>. It only works for small angles.</>}
            </>
          ) : (
            <>
              Complete spectra on each side: floor(d / 700 nm) = <strong>{spectra}</strong>.
              <br />
              {spectraOverlap(spacing) ? 'Orders overlap: the red of order 2 is at a larger angle than the violet of order 3.' : 'No orders overlap yet: every spectrum has its own space.'}
            </>
          )}
        </Readout>
        <WorkingSteps steps={gratingScreenWorking({ linesPerMm: density, nm, distance, isFlat: shape === 'flat', isWhite: light === 'white', halfWidth: SCREEN_HALF_WIDTH_M })} />
      </ControlBar>
    </div>
  );
};
