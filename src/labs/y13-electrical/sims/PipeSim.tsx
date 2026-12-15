import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useReducer, useRef, useState } from 'react';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { arrowHead } from '../../../simulation/circuitDrawing';
import { Lines } from '../../../components/content/Lines';
import { GRAVITY, MATERIALS, PIPE_LENGTH, PIPE_OPTIONS, PipeRun, TIME_AXIS, dragPerMass, type PipeMaterial, type PipeSetup } from './pipeMaths';

const ORANGE = palette.orange;
const EDDY = '#ffd76a';
const PLASTIC = '#c9ced9';
const isMaterial = (value: string): value is PipeMaterial => value === 'cu' || value === 'al' || value === 'slit';

const magnet = (c: CanvasRenderingContext2D, x: number, y: number, top: number, bottom: number) => {
  const yy = top + 9 + (y / PIPE_LENGTH) * (bottom - top - 18);
  c.fillStyle = '#4a7fd4';
  c.fillRect(x - 11, yy - 8, 22, 8);
  c.fillStyle = '#d9534f';
  c.fillRect(x - 11, yy, 22, 8);
  drawRichText(c, 'S', x, yy - 4, '#fff', 8, 'center', 'middle');
  drawRichText(c, 'N', x, yy + 4, '#fff', 8, 'center', 'middle');

  return yy;
};

const weight = (c: CanvasRenderingContext2D, x: number, y: number, isNarrow: boolean) => {
  line(c, x, y + 28, x, y + 62, ORANGE, 2.5);
  arrowHead(c, x, y + 62, Math.PI / 2, ORANGE, 7);
  drawRichText(c, isNarrow ? 'W' : 'weight', x + 6, y + 60, ORANGE, 10);
};

export const PipeSim = () => {
  const run = useRef(new PipeRun());
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const [material, setMaterial] = useState<PipeMaterial>('cu');
  const [strength, setStrength] = useState(1);
  const [thicknessMm, setThicknessMm] = useState(1.5);
  const [isSlow, setIsSlow] = useState(false);
  const setup: PipeSetup = { material, strength, thicknessMm, isSlow };
  const current = run.current;
  const { plastic, metal } = current;
  const info = MATERIALS[material];
  const drag = dragPerMass(setup);
  const terminal = GRAVITY / drag;
  const freeFall = Math.sqrt((2 * PIPE_LENGTH) / GRAVITY);
  const forceShare = Math.min(1, (drag * metal.v) / GRAVITY);

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const isNarrow = W < NARROW_WIDTH_PX;
    const lw = isNarrow ? W : Math.min(430, W * 0.44);
    const ph = isNarrow ? 300 : H;
    const top = 44;
    const bot = ph - 26;
    const pw = 34;
    const xa = lw * 0.28;
    const xb = lw * 0.66;
    c.fillStyle = 'rgba(200,210,230,.10)';
    c.fillRect(xa - pw / 2, top, pw, bot - top);
    c.strokeStyle = PLASTIC;
    c.lineWidth = 1.5;
    c.strokeRect(xa - pw / 2, top, pw, bot - top);
    const gradient = c.createLinearGradient(xb - pw / 2, 0, xb + pw / 2, 0);
    gradient.addColorStop(0, info.dark);
    gradient.addColorStop(0.5, info.light);
    gradient.addColorStop(1, info.dark);
    c.fillStyle = gradient;
    c.globalAlpha = 0.55;
    c.fillRect(xb - pw / 2, top, pw, bot - top);
    c.globalAlpha = 1;
    c.strokeStyle = info.light;
    c.strokeRect(xb - pw / 2, top, pw, bot - top);
    if (material === 'slit') line(c, xb + 4, top, xb + 4, bot, '#0b1020', 2.5);
    drawRichText(c, 'plastic', xa, top - 24, palette.ink, 12, 'center');
    drawRichText(c, info.name.toLowerCase(), xb, top - 24, info.light, 12, 'center');
    drawRichText(c, `${PIPE_LENGTH.toFixed(1)} m`, xa - pw / 2 - 6, (top + bot) / 2, palette.muted, 10, 'right', 'middle');
    const ya = magnet(c, xa, plastic.y, top, bot);
    const yb = magnet(c, xb, metal.y, top, bot);
    if (plastic.v > 1e-4 && plastic.landedAt === undefined) weight(c, xa + pw / 2 + (isNarrow ? 10 : 14), ya, isNarrow);

    const eddy = Math.min(1, metal.v / Math.max(terminal, 1e-6)) * (material === 'slit' ? 0.25 : 1);
    if (metal.v > 1e-4) {
      ([[yb - 16, -1], [yb + 18, 1]] as const).forEach(([ry, direction]) => {
        c.strokeStyle = `rgba(255,215,106,${(0.25 + 0.75 * eddy).toFixed(2)})`;
        c.lineWidth = 1 + 2 * eddy;
        c.beginPath();
        c.ellipse(xb, ry, pw / 2 + 5, 6, 0, 0, Math.PI * 2);
        c.stroke();
        arrowHead(c, xb + direction * 4, ry + 6, direction > 0 ? 0 : Math.PI, `rgba(255,215,106,${(0.4 + 0.6 * eddy).toFixed(2)})`, 6);
      });
      drawRichText(c, isNarrow ? 'eddy' : 'eddy currents', xb + pw / 2 + 10, yb - 16, EDDY, 10, 'left', 'middle');
      const fx = xb + pw / 2 + (isNarrow ? 10 : 14);
      weight(c, fx, yb, isNarrow);
      const force = Math.min(60, (34 * drag * metal.v) / GRAVITY);
      if (force > 2) {
        const fx2 = fx + (isNarrow ? 24 : 40);
        line(c, fx2, yb + 62, fx2, yb + 62 - force, palette.red, 2.5);
        arrowHead(c, fx2, yb + 62 - force, -Math.PI / 2, palette.red, 7);
        drawRichText(c, isNarrow ? 'F' : 'magnetic force', fx2 + 6, yb + 62 - force + 8, palette.red, 10);
      }
    }

    const gx = isNarrow ? 52 : lw + 56;
    const gy = isNarrow ? ph + 30 : 40;
    const gw = W - gx - 16;
    const gh = isNarrow ? H - ph - 70 : H - 90;
    drawRichText(c, 'distance fallen against time', gx + gw / 2, gy - 16, palette.ink, 13, 'center');
    const { toX, toY } = plotFrame(c, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax: TIME_AXIS, yMin: 0, yMax: PIPE_LENGTH }, { y: 'distance (m)', x: 'time (s)', formatY: (value) => `${value.toFixed(1)} m` });
    for (let k = 2; k <= TIME_AXIS; k += 2) drawRichText(c, `${k} s`, toX(k), gy + gh + 13, palette.muted, 10, 'center');
    c.save();
    c.beginPath();
    c.rect(gx, gy, gw, gh);
    c.clip();
    path(c, plastic.history, toX, toY, PLASTIC, 2.4);
    path(c, metal.history, toX, toY, info.light, 2.6);
    c.restore();
    if (plastic.landedAt !== undefined) drawRichText(c, `plastic: ${plastic.landedAt.toFixed(2)} s`, toX(Math.min(plastic.landedAt, TIME_AXIS)) + 8, toY(PIPE_LENGTH) + 34, PLASTIC, 11);
    if (metal.landedAt !== undefined && metal.landedAt <= TIME_AXIS) drawRichText(c, `${info.name.toLowerCase()}: ${metal.landedAt.toFixed(1)} s`, Math.min(toX(metal.landedAt) + 8, gx + gw - 90), toY(PIPE_LENGTH) + 18, info.light, 11);
    else if (current.t > TIME_AXIS && metal.landedAt === undefined) drawRichText(c, 'still falling…', gx + gw - 6, gy + gh - 10, info.light, 11, 'right');
    if (!current.isRunning && current.t === 0) drawRichText(c, 'Press "Drop both magnets"', gx + gw / 2, gy + gh / 2, palette.muted, 13, 'center', 'middle');
  };

  const change = <Value,>(set: (value: Value) => void) => (value: Value) => {
    set(value);
    current.reset();
    refresh();
  };
  const speedNote = metal.landedAt === undefined && metal.v > 0 ? (drag * metal.v) / GRAVITY > 0.97 ? 'balanced: steady speed' : 'still speeding up' : '';

  return (
    <div>
      <SimulationCanvas
        label="Two magnets falling, one through a plastic pipe and one through a copper pipe, with eddy current rings and a distance against time graph"
        height={{ wide: 380, narrow: 640 }}
        onDraw={draw}
        onAdvance={(seconds) => current.step(seconds, setup)}
        onReadout={refresh}
      />
      <small>
        <span style={{ color: PLASTIC }}>■</span> Plastic pipe · <span style={{ color: MATERIALS.cu.light }}>■</span> Metal pipe · <span style={{ color: EDDY }}>■</span> Eddy currents
      </small>
      <ControlBar>
        <SelectControl label="Metal pipe" value={material} options={PIPE_OPTIONS} onChange={(value) => isMaterial(value) && change(setMaterial)(value)} />
        <SliderControl label="Magnet strength" value={strength} text={`×${strength.toFixed(1)}`} min={0.5} max={1.5} step={0.1} onChange={change(setStrength)} />
        <SliderControl label="Wall thickness" value={thicknessMm} text={`${thicknessMm.toFixed(2).replace(/0$/, '')} mm`} min={0.5} max={3} step={0.25} onChange={change(setThicknessMm)} />
        <FormControlLabel control={<Checkbox checked={isSlow} onChange={(event) => setIsSlow(event.target.checked)} />} label="Slow motion (¼ speed)" />
        <Button
          variant="contained"
          onClick={() => {
            current.drop();
            refresh();
          }}
        >
          Drop both magnets ▼
        </Button>
        <Button
          variant="outlined"
          aria-pressed={current.isPaused}
          onClick={() => {
            current.isPaused = !current.isPaused;
            refresh();
          }}
        >
          {current.isPaused ? 'Play' : 'Pause'}
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            current.reset();
            refresh();
          }}
        >
          Reset
        </Button>
        <Readout>
          <Lines
            lines={[
              `Plastic pipe: ${plastic.landedAt !== undefined ? `${plastic.landedAt.toFixed(2)} s` : '–'} (free fall: ${freeFall.toFixed(2)} s)`,
              `${info.name} pipe: ${metal.landedAt !== undefined ? `${metal.landedAt.toFixed(1)} s` : current.t > 0 ? 'falling…' : '–'} (time to fall ${PIPE_LENGTH.toFixed(1)} m)`,
              `Magnet speed in metal pipe: ${metal.v.toFixed(3)} m s⁻¹`,
              `Terminal speed: ${terminal.toFixed(3)} m s⁻¹ (magnetic force = weight)`,
              `Magnetic force ÷ weight: ${Math.round(100 * forceShare)}%${speedNote && ` (${speedNote})`}`,
            ]}
          />
        </Readout>
      </ControlBar>
    </div>
  );
};
