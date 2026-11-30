import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { fringeSpacingMm, plainWavelengthRgb as wavelengthRgb } from './gratingMaths';
import { useWavelength } from './WavelengthContext';

const GRID_WIDTH = 260;
const MIN_GRID_HEIGHT = 60;
const BARRIER = 0.22;
const SCREEN = 0.9;
const WAVE_SPEED = 5;
const OPENING = 3.2;
const BARRIER_WIDTH = 12;
const NARROW_PX = 480;
const FRINGE_LIMIT_MM = 12;
const SCREEN_TICKS = [-10, -5, 0, 5, 10];

const tag = (context: CanvasRenderingContext2D, text: string, x: number, y: number, align: 'left' | 'right' = 'left') => {
  context.font = '12px Arial';
  const textWidth = context.measureText(text).width;
  const start = align === 'right' ? x - textWidth : x;
  context.fillStyle = 'rgba(5,8,18,.78)';
  context.fillRect(start - 4, y - 12, textWidth + 8, 16);
  drawRichText(context, text, start, y, palette.ink, 12, 'left');
};

const drawWaves = ({ context, width, height }: CanvasFrame, nm: number, slitMm: number, screenM: number, seconds: number) => {
  const gridHeight = Math.max(MIN_GRID_HEIGHT, Math.round((GRID_WIDTH * height) / width));
  const cellX = width / GRID_WIDTH;
  const cellY = height / gridHeight;
  const barrier = GRID_WIDTH * BARRIER;
  const screen = GRID_WIDTH * SCREEN;
  const wavePx = 7 + ((nm - 400) / 300) * 7;
  const separation = Math.min(gridHeight * 0.6, 10 + slitMm * 60);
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

  context.fillStyle = '#e4e9f2';
  context.fillRect(screenX, 0, 5, height);
  context.strokeStyle = '#e4e9f2';
  context.lineWidth = 2;
  context.strokeRect(screenX + 1, 1, boardWidth + 2, height - 2);
  if (width >= NARROW_PX) tag(context, 'plane waves', 8, 16);
  tag(context, 'two slits', barrier * cellX + 12, 16);
  tag(context, 'screen', width - 6, 16, 'right');
  tag(context, `schematic, not to scale · ${nm} nm · d = ${slitMm.toFixed(2)} mm · L = ${screenM.toFixed(1)} m`, 8, height - 8);
};

const drawFringes = ({ context, width, height }: CanvasFrame, nm: number, spacingMm: number) => {
  clear(context, width, height);
  context.fillStyle = '#090e1d';
  context.fillRect(0, 0, width, height);
  const [red, green, blue] = wavelengthRgb(nm);
  for (let x = 0; x < width; x++) {
    const position = (x / width - 0.5) * 2 * FRINGE_LIMIT_MM;
    const level = Math.cos((Math.PI * position) / spacingMm) ** 2;
    context.fillStyle = `rgb(${Math.round(8 + 230 * red * level)},${Math.round(12 + 230 * green * level)},${Math.round(28 + 230 * blue * level)})`;
    context.fillRect(x, 30, 1, height - 75);
  }

  const axisY = height - 27;
  context.strokeStyle = palette.muted;
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(12, axisY);
  context.lineTo(width - 12, axisY);
  context.stroke();
  for (const tick of SCREEN_TICKS) {
    const x = width / 2 + (tick / (2 * FRINGE_LIMIT_MM)) * width;
    context.beginPath();
    context.moveTo(x, axisY - 5);
    context.lineTo(x, axisY + 5);
    context.stroke();
    drawRichText(context, String(tick), x, axisY + 19, palette.ink, 12, 'center');
  }

  drawRichText(context, 'Screen coordinate / mm', width / 2, 15, palette.ink, 12, 'center');
};

export const DoubleSlit = () => {
  const [nm, setNm] = useWavelength();
  const [slitMm, setSlitMm] = useState(0.3);
  const [screenM, setScreenM] = useState(2);
  const seconds = useRef(0);
  const spacing = fringeSpacingMm(nm, slitMm, screenM);

  return (
    <div>
      <SimulationCanvas
        label="Animated top view of plane waves passing through two slits and interfering before reaching a screen"
        height={{ wide: 230, narrow: 230 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawWaves(frame, nm, slitMm, screenM, seconds.current)}
      />
      <p>
        Wave view (animated): plane waves reach two slits, spread out by diffraction and overlap. The bright and dark bands on the right are the fringe pattern on the screen. The colour follows the wavelength slider.
      </p>
      <SimulationCanvas label="Bright and dark interference fringes with changing separation" height={{ wide: 140, narrow: 140 }} onDraw={(frame) => drawFringes(frame, nm, spacing)} />
      <ControlBar>
        <SliderControl label="Wavelength, λ" value={nm} text={`${nm} nm`} min={400} max={700} step={10} onChange={setNm} />
        <SliderControl label="Slit spacing, d" value={slitMm} text={`${slitMm.toFixed(2)} mm`} min={0.1} max={0.8} step={0.02} onChange={setSlitMm} />
        <SliderControl label="Screen distance, L" value={screenM} text={`${screenM.toFixed(1)} m`} min={0.5} max={4} step={0.1} onChange={setScreenM} />
        <Readout>
          Adjacent bright fringes: <strong>{spacing.toFixed(2)} mm</strong>
        </Readout>
      </ControlBar>
    </div>
  );
};
