import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { clamp } from './canvasKit';
import { fringeSpacingMm, plainWavelengthRgb as wavelengthRgb } from './gratingMaths';
import { PATH_DIFFERENCE_ASPECT_RATIO } from './PathDifference';
import { useWavelength } from './WavelengthContext';

const GRID_WIDTH = 260;
const MIN_GRID_HEIGHT = 60;
const BARRIER = 0.22;
/** The screen moves between these fractions of the width as L goes from MIN_L to MAX_L. */
const SCREEN_NEAR = 0.5;
const SCREEN_FAR = 0.9;
const MIN_L = 0.5;
const MAX_L = 4;
const MIN_D = 0.1;
const MAX_D = 0.8;
const SEPARATION_BASE = 10;
const SEPARATION_PER_MM = 60;
const WAVE_SPEED = 5;
const OPENING = 3.2;
const BARRIER_WIDTH = 12;
const NARROW_PX = 480;
const MIN_NM = 400;
const MAX_NM = 700;
const GRIP_MARGIN = 16;
/** Orders labelled on the screen, as on the path difference diagram: positive above the centre. */
const FRINGE_ORDERS = [-2, -1, 0, 1, 2];
const FRINGE_SEARCH_STEPS = 40;
/** Pointer left of this fraction of the barrier position drags the wavelength. */
const WAVELENGTH_ZONE = 0.8;

const CONTROLS = ['wavelength', 'slits', 'screen'] as const;
type Control = (typeof CONTROLS)[number];

const HINTS: Record<Control, string> = {
  wavelength: 'Drag left or right: wavelength λ',
  slits: 'Drag up or down: slit spacing d',
  screen: 'Drag left or right: screen distance L',
};

/** Grid cells and slit and screen positions, shared by the drawing and the drag handlers. */
const layout = (width: number, height: number, slitMm: number, screenM: number) => {
  const gridHeight = Math.max(MIN_GRID_HEIGHT, Math.round((GRID_WIDTH * height) / width));
  const screenFraction = SCREEN_NEAR + ((screenM - MIN_L) / (MAX_L - MIN_L)) * (SCREEN_FAR - SCREEN_NEAR);

  return {
    gridHeight,
    cellX: width / GRID_WIDTH,
    cellY: height / gridHeight,
    barrier: GRID_WIDTH * BARRIER,
    screen: Math.round(GRID_WIDTH * screenFraction),
    separation: Math.min(gridHeight * 0.6, SEPARATION_BASE + slitMm * SEPARATION_PER_MM),
  };
};

const tag = (context: CanvasRenderingContext2D, text: string, x: number, y: number, align: 'left' | 'right' = 'left') => {
  context.font = '12px Arial';
  const textWidth = context.measureText(text).width;
  const start = align === 'right' ? x - textWidth : x;
  context.fillStyle = 'rgba(5,8,18,.78)';
  context.fillRect(start - 4, y - 12, textWidth + 8, 16);
  drawRichText(context, text, start, y, palette.ink, 12, 'left');
};

const drawWaves = ({ context, width, height }: CanvasFrame, nm: number, slitMm: number, screenM: number, seconds: number, hint: Control | undefined) => {
  const { gridHeight, cellX, cellY, barrier, screen, separation } = layout(width, height, slitMm, screenM);
  const wavePx = 7 + ((nm - 400) / 300) * 7;
  const centre = gridHeight / 2;
  const upper = centre - separation / 2;
  const lower = centre + separation / 2;
  const k = (2 * Math.PI) / wavePx;
  const phase = seconds * WAVE_SPEED;
  const [red, green, blue] = wavelengthRgb(nm);
  const rgba = (r: number, g: number, b: number, alpha = 1) => `rgba(${Math.round(255 * r)},${Math.round(255 * g)},${Math.round(255 * b)},${alpha})`;

  context.fillStyle = '#080c1c';
  context.fillRect(0, 0, width, height);
  for (let j = 0; j < gridHeight; j++) {
    for (let i = 0; i < screen; i++) {
      let value = 0;
      if (i < barrier) value = Math.cos(k * i - phase);
      else {
        const r1 = Math.hypot(i - barrier, j - upper);
        const r2 = Math.hypot(i - barrier, j - lower);
        value = (Math.cos(k * (barrier + r1) - phase) + Math.cos(k * (barrier + r2) - phase)) / 2;
      }

      const level = (value + 1) / 2;
      context.fillStyle = `rgb(${Math.round(8 + 230 * red * level)},${Math.round(12 + 230 * green * level)},${Math.round(28 + 230 * blue * level)})`;
      context.fillRect(i * cellX, j * cellY, cellX + 1, cellY + 1);
    }
  }

  const barrierX = barrier * cellX - BARRIER_WIDTH / 2;
  const wall = (from: number, to: number) => {
    if (to - from < 1) return;

    context.fillStyle = '#e4e9f2';
    context.fillRect(barrierX, from, BARRIER_WIDTH, to - from);
    context.strokeStyle = '#5b6885';
    context.lineWidth = 1.5;
    context.strokeRect(barrierX + 0.75, from + 0.75, BARRIER_WIDTH - 1.5, to - from - 1.5);
    context.fillStyle = 'rgba(91,104,133,.55)';
    for (let y = from + 4; y < to - 4; y += 9) context.fillRect(barrierX + 3, y, BARRIER_WIDTH - 6, 2);
  };
  wall(0, (upper - OPENING) * cellY);
  wall((upper + OPENING) * cellY, (lower - OPENING) * cellY);
  wall((lower + OPENING) * cellY, height);
  [upper, lower].forEach((slit, index) => {
    const y = slit * cellY;
    context.strokeStyle = '#ffd27a';
    context.lineWidth = 2.5;
    context.beginPath();
    context.moveTo(barrierX - 7, y);
    context.lineTo(barrierX - 1, y);
    context.moveTo(barrierX + BARRIER_WIDTH + 1, y);
    context.lineTo(barrierX + BARRIER_WIDTH + 7, y);
    context.stroke();
    const label = index ? 'S₂' : 'S₁';
    context.font = 'bold 13px Arial';
    const labelWidth = context.measureText(label).width;
    context.fillStyle = 'rgba(5,8,18,.8)';
    context.fillRect(barrierX - labelWidth - 16, y - 9, labelWidth + 6, 17);
    drawRichText(context, label, barrierX - labelWidth - 13, y + 5, '#ffd27a', 13, 'left');
  });

  const screenX = screen * cellX;
  const boardWidth = width - screenX - 4;
  context.fillStyle = '#1b2133';
  context.fillRect(screenX, 0, boardWidth + 4, height);
  for (let j = 0; j < gridHeight; j++) {
    const r1 = Math.hypot(screen - barrier, j - upper);
    const r2 = Math.hypot(screen - barrier, j - lower);
    const intensity = Math.cos((k * (r1 - r2)) / 2) ** 2;
    context.fillStyle = rgba(red, green, blue, 0.08 + 0.92 * intensity);
    context.fillRect(screenX + 6, j * cellY, boardWidth - 8, cellY + 1);
  }

  // Bright fringe of order n sits where the path difference S1P - S2P is n wavelengths, found by bisection below the centre.
  const pathDifferenceAt = (row: number) => Math.hypot(screen - barrier, row - upper) - Math.hypot(screen - barrier, row - lower);
  const fringeRow = (order: number) => {
    if (pathDifferenceAt(gridHeight) < order * wavePx) return undefined;

    let low = centre;
    let high = gridHeight;
    for (let step = 0; step < FRINGE_SEARCH_STEPS; step++) {
      const middle = (low + high) / 2;
      if (pathDifferenceAt(middle) < order * wavePx) low = middle;
      else high = middle;
    }

    return (low + high) / 2;
  };
  FRINGE_ORDERS.forEach((order) => {
    const row = fringeRow(Math.abs(order));
    if (row === undefined) return;

    const y = (order > 0 ? 2 * centre - row : row) * cellY;
    context.strokeStyle = palette.ink;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(width - 16, y);
    context.lineTo(width - 4, y);
    context.stroke();
    tag(context, `n = ${order}`, width - 20, y + 4, 'right');
  });

  context.fillStyle = '#e4e9f2';
  context.fillRect(screenX, 0, 5, height);
  context.strokeStyle = '#e4e9f2';
  context.lineWidth = 2;
  context.strokeRect(screenX + 1, 1, boardWidth + 2, height - 2);
  const grips: Record<Control, { x: number; y: number }> = {
    wavelength: { x: GRIP_MARGIN + ((nm - MIN_NM) / (MAX_NM - MIN_NM)) * (barrierX - 2 * GRIP_MARGIN), y: height / 2 },
    slits: { x: barrier * cellX, y: lower * cellY + 22 },
    screen: { x: screenX + 2, y: height / 2 },
  };
  const values: Record<Control, string> = {
    wavelength: `λ = ${nm} nm`,
    slits: `d = ${slitMm.toFixed(2)} mm`,
    screen: `L = ${screenM.toFixed(1)} m`,
  };
  const labelAt = (control: Control, text: string, dy: number) => {
    const { x, y } = grips[control];
    const isRightHalf = x > width / 2;

    tag(context, text, isRightHalf ? x - 14 : x + 14, y + dy, isRightHalf ? 'right' : 'left');
  };

  CONTROLS.forEach((control) => {
    drawGrip(context, grips[control].x, grips[control].y);
    labelAt(control, values[control], 22);
  });
  if (hint) labelAt(hint, HINTS[hint], -14);

  if (width >= NARROW_PX) tag(context, 'plane waves', 8, 16);
  tag(context, 'two slits', barrier * cellX + 12, 16);
  tag(context, 'screen', width - 6, 16, 'right');
  tag(context, `schematic, not to scale · ${nm} nm · d = ${slitMm.toFixed(2)} mm · L = ${screenM.toFixed(1)} m`, 8, height - 8);
};

export const DoubleSlit = () => {
  const [nm, setNm] = useWavelength();
  const [slitMm, setSlitMm] = useState(0.3);
  const [screenM, setScreenM] = useState(2);
  const seconds = useRef(0);
  const drag = useRef<Control | undefined>(undefined);
  const hover = useRef<Control | undefined>(undefined);
  const spacing = fringeSpacingMm(nm, slitMm, screenM);

  const controlAt = (event: PointerEvent<HTMLCanvasElement>): Control => {
    const box = event.currentTarget.getBoundingClientRect();
    const { cellX, barrier, screen } = layout(box.width, box.height, slitMm, screenM);
    const gridX = (event.clientX - box.left) / cellX;

    if (gridX < barrier * WAVELENGTH_ZONE) return 'wavelength';

    return gridX < (barrier + screen) / 2 ? 'slits' : 'screen';
  };

  const moveTo = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const { gridHeight, cellX, cellY, barrier } = layout(box.width, box.height, slitMm, screenM);
    const pointerX = event.clientX - box.left;
    const gridX = pointerX / cellX;

    if (drag.current === 'wavelength') {
      const gripTrack = barrier * cellX - BARRIER_WIDTH / 2 - 2 * GRIP_MARGIN;
      const wavelength = MIN_NM + ((pointerX - GRIP_MARGIN) / gripTrack) * (MAX_NM - MIN_NM);
      setNm(Math.round(clamp(wavelength, MIN_NM, MAX_NM) / 10) * 10);
      return;
    }

    if (drag.current === 'screen') {
      const screenFraction = gridX / GRID_WIDTH;
      const length = MIN_L + ((screenFraction - SCREEN_NEAR) / (SCREEN_FAR - SCREEN_NEAR)) * (MAX_L - MIN_L);
      setScreenM(Math.round(clamp(length, MIN_L, MAX_L) * 10) / 10);
      return;
    }

    const separation = 2 * Math.abs((event.clientY - box.top) / cellY - gridHeight / 2);
    const spacingMm = (separation - SEPARATION_BASE) / SEPARATION_PER_MM;
    setSlitMm(Math.round(clamp(spacingMm, MIN_D, MAX_D) * 50) / 50);
  };

  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const control = controlAt(event);

    drag.current = control;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTo(event);
  };

  const moveDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (drag.current) {
      moveTo(event);
      return;
    }

    hover.current = controlAt(event);
    event.currentTarget.style.cursor = hover.current === 'slits' ? 'ns-resize' : 'ew-resize';
  };

  const endDrag = () => {
    drag.current = undefined;
  };

  const leave = () => {
    hover.current = undefined;
  };

  const hint = () => (drag.current ? undefined : hover.current);

  return (
    <div>
      <SimulationCanvas
        label="Animated top view of plane waves passing through two slits and interfering before reaching a screen. Drag the plane waves to change the wavelength, near the slits to change their spacing, or the screen to move it."
        height={{ aspectRatio: PATH_DIFFERENCE_ASPECT_RATIO }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawWaves(frame, nm, slitMm, screenM, seconds.current, hint())}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={leave}
      />
      <p>
        Wave view (animated): plane waves reach two slits, spread out by diffraction and overlap. The bright and dark bands on the right are the fringe pattern on the screen. Drag the orange handles: on the plane waves to change the wavelength, near the slits to change their spacing, and on the screen to change L.
      </p>
      <ControlBar>
        <SliderControl label="Wavelength, λ" value={nm} text={`${nm} nm`} min={MIN_NM} max={MAX_NM} step={10} onChange={setNm} />
        <SliderControl label="Slit spacing, d" value={slitMm} text={`${slitMm.toFixed(2)} mm`} min={MIN_D} max={MAX_D} step={0.02} onChange={setSlitMm} />
        <SliderControl label="Screen distance, L" value={screenM} text={`${screenM.toFixed(1)} m`} min={MIN_L} max={MAX_L} step={0.1} onChange={setScreenM} />
        <Readout>
          Adjacent bright fringes: <strong>{spacing.toFixed(2)} mm</strong>
        </Readout>
      </ControlBar>
    </div>
  );
};
