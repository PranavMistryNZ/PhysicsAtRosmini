import Button from '@mui/material/Button';
import { useReducer, useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame } from '../../../simulation/drawing';
import { eng } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { CAPTIONS, CoilRun, EMF_AXIS, FLUX_AXIS, MAGNET_LENGTH, coilSample, type CoilMode } from './coilMaths';
import { Lines } from '../../../components/content/Lines';

const FLUX_COLOR = '#87bbec';
const COPPER = '#8a5a2e';
const NORTH = '#d9534f';
const SOUTH = '#4a7fd4';
const YELLOW = '#ffd76a';
const TOP = 24;
const MODES = [
  { value: 'drag', label: 'Drag it yourself' },
  { value: 'auto', label: 'Animate at a set speed' },
  { value: 'drop', label: 'Drop under gravity' },
  { value: 'const', label: 'One pass, constant speed' },
  { value: 'push', label: 'Push in and pull out' },
];
const isMode = (value: string): value is CoilMode => MODES.some((mode) => mode.value === value);
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const CoilSim = () => {
  const run = useRef(new CoilRun());
  const geometry = useRef({ cx: 0, my: 0, mh: 0, bottom: 0 });
  const grab = useRef(0);
  const isDragging = useRef(false);
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const [mode, setMode] = useState<CoilMode>('drag');
  const [turns, setTurns] = useState(200);
  const [strength, setStrength] = useState(0.06);
  const [speed, setSpeed] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const params = { turns, strength, speed };
  const current = run.current;
  const s = coilSample(current.y, current.v, current.orientation, params);
  const isPeakMode = mode === 'drag' || mode === 'auto';

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const bot = H - 22;
    const aw = Math.max(130, Math.min(300, W * 0.36));
    const wy = (y: number) => TOP + ((y + 0.36) / 0.72) * (bot - TOP);
    const cx = Math.max(aw * 0.42, 72);
    c.fillStyle = 'rgba(135,187,236,.06)';
    c.fillRect(cx - 20, TOP, 40, bot - TOP);
    line(c, cx - 20, TOP, cx - 20, bot, '#2a3550', 1);
    line(c, cx + 20, TOP, cx + 20, bot, '#2a3550', 1);

    const rings = Math.max(4, Math.min(12, Math.round(turns / 40)));
    const ch = 30;
    const cy = wy(0);
    const turnRings = (start: number, end: number, color: string, width: number) => {
      for (let i = 0; i < rings; i++) {
        c.strokeStyle = color;
        c.lineWidth = width;
        c.beginPath();
        c.ellipse(cx, cy - ch / 2 + (ch * i) / (rings - 1), 34, 7, 0, start, end);
        c.stroke();
      }
    };
    turnRings(Math.PI, 2 * Math.PI, COPPER, 2);

    const my = wy(current.y);
    const mh = (MAGNET_LENGTH / 0.72) * (bot - TOP);
    geometry.current = { cx, my, mh, bottom: bot };
    const isNorthUp = current.orientation < 0;
    c.fillStyle = isNorthUp ? NORTH : SOUTH;
    c.fillRect(cx - 13, my - mh / 2, 26, mh / 2);
    c.fillStyle = isNorthUp ? SOUTH : NORTH;
    c.fillRect(cx - 13, my, 26, mh / 2);
    drawRichText(c, isNorthUp ? 'N' : 'S', cx, my - mh / 4, '#fff', 12, 'center', 'middle');
    drawRichText(c, isNorthUp ? 'S' : 'N', cx, my + mh / 4, '#fff', 12, 'center', 'middle');
    turnRings(0, Math.PI, palette.orange, 2.4);

    const isStrong = Math.abs(s.emf) > 0.02;
    if (isStrong) {
      const isDown = -Math.sign(s.fluxRate) > 0;
      const tag = (pole: string, y: number) => {
        c.fillStyle = pole === 'N' ? 'rgba(217,83,79,.9)' : 'rgba(74,127,212,.9)';
        c.beginPath();
        c.arc(cx - 50, y, 10, 0, Math.PI * 2);
        c.fill();
        drawRichText(c, pole, cx - 50, y, '#fff', 12, 'center', 'middle');
      };
      tag(isDown ? 'S' : 'N', cy - ch / 2 - 4);
      tag(isDown ? 'N' : 'S', cy + ch / 2 + 4);
    }

    const r = Math.min(30, aw * 0.18);
    const mx = cx + (aw - cx) * 0.62;
    const myy = cy + ch / 2 + 70;
    c.strokeStyle = COPPER;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(cx + 34, cy - ch / 2);
    c.lineTo(mx + r, cy - ch / 2);
    c.lineTo(mx + r, myy);
    c.moveTo(cx + 34, cy + ch / 2);
    c.lineTo(mx - r, cy + ch / 2 + 20);
    c.lineTo(mx - r, myy);
    c.stroke();
    c.fillStyle = palette.background;
    c.beginPath();
    c.arc(mx, myy, r, Math.PI, 2 * Math.PI);
    c.fill();
    c.strokeStyle = '#5d6b88';
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(mx, myy, r, Math.PI, 2 * Math.PI);
    c.stroke();
    const needle = (emf: number, color: string, width: number, dash: number[]) => {
      const angle = clamp(emf / EMF_AXIS, -1, 1) * 1.25;
      line(c, mx, myy, mx + r * 0.92 * Math.sin(angle), myy - r * 0.92 * Math.cos(angle), color, width, dash);
    };
    needle(s.emf, YELLOW, 2.2, []);
    drawRichText(c, '0', mx, myy - r - 3, palette.muted, 10, 'center');
    if (isPeakMode) [current.peakPositive, current.peakNegative].forEach((peak) => Math.abs(peak) > EMF_AXIS * 0.02 && needle(peak, 'rgba(255,215,106,.35)', 1.5, [3, 2]));
    c.fillStyle = '#141c30';
    c.fillRect(mx - r - 4, myy, 2 * r + 8, 18);
    c.strokeStyle = '#5d6b88';
    c.lineWidth = 1.5;
    c.strokeRect(mx - r - 4, myy, 2 * r + 8, 18);
    drawRichText(c, 'V', mx, myy + 9, palette.ink, 13, 'center', 'middle');
    drawRichText(c, '−', mx - r + 6, myy - 6, palette.muted, 11, 'center');
    drawRichText(c, '+', mx + r - 6, myy - 6, palette.muted, 11, 'center');
    drawRichText(c, 'voltmeter', mx, myy + 32, palette.ink, 11, 'center');
    drawRichText(c, '(centre-zero)', mx, myy + 45, palette.muted, 10, 'center');
    if (mode === 'drag') {
      drawRichText(c, 'drag the magnet ↕', cx, TOP - 8, palette.muted, 11, 'center');
      if (Math.abs(current.v) > 0.02) drawRichText(c, `${Math.abs(current.v).toFixed(2)} m s⁻¹`, cx + 18, my - mh / 2 - 6, YELLOW, 11);
    } else drawRichText(c, 'or grab the magnet to drag it', cx, TOP - 8, palette.muted, 10, 'center');
    drawRichText(c, `N = ${turns}`, cx + 40, cy - ch / 2 - 10, palette.muted, 11);
    drawRichText(c, 'induced', cx - 50, cy - ch / 2 - 22, palette.muted, 10, 'center');

    const gx = aw + 44;
    const gw = W - gx - 12;
    const gh = (bot - TOP - 22) / 2;
    let tMin = 0;
    let tMax = current.passSeconds(params);
    if (!tMax) {
      tMax = current.t;
      tMin = current.hist[0]?.[0] ?? 0;
      if (tMax - tMin < 0.5) tMax = tMin + 0.5;
    }
    const clipped = (y: number, points: readonly (readonly [number, number])[], color: string, toX: (v: number) => number, toY: (v: number) => number) => {
      c.save();
      c.beginPath();
      c.rect(gx, y, gw, gh);
      c.clip();
      path(c, points, toX, toY, color, 2.4);
      c.restore();
    };
    const flux = plotFrame(c, { x: gx, y: TOP, width: gw, height: gh }, { xMin: tMin, xMax: tMax, yMin: -FLUX_AXIS, yMax: FLUX_AXIS }, { y: 'Φ (one turn)', formatY: (value) => eng(value, 'Wb', 2) });
    clipped(TOP, current.hist.map(([t, phi]) => [t, phi] as const), FLUX_COLOR, flux.toX, flux.toY);
    const emfTop = TOP + gh + 22;
    const emf = plotFrame(c, { x: gx, y: emfTop, width: gw, height: gh }, { xMin: tMin, xMax: tMax, yMin: -EMF_AXIS, yMax: EMF_AXIS }, { y: 'ε induced', x: 'time', formatY: (value) => eng(value, 'V', 2) });
    clipped(emfTop, current.hist.map(([t, , e]) => [t, e] as const), palette.orange, emf.toX, emf.toY);
    if (Math.abs(s.emf) > EMF_AXIS) drawRichText(c, 'off scale', gx + gw - 4, emfTop + 18, palette.orange, 11, 'right');
    if (mode === 'drop' || mode === 'const') {
      drawRichText(c, '0', gx, TOP + 2 * gh + 36, palette.muted, 10, 'center');
      drawRichText(c, eng(tMax, 's', 2), gx + gw, TOP + 2 * gh + 36, palette.muted, 10, 'right');
    }
  };

  const pointerY = (event: PointerEvent<HTMLCanvasElement>) => clamp(-0.36 + ((event.nativeEvent.offsetY - TOP) / (geometry.current.bottom - TOP)) * 0.72, -0.33, 0.33);
  const isOnMagnet = (event: PointerEvent<HTMLCanvasElement>) => {
    const { cx, my, mh } = geometry.current;
    const { offsetX, offsetY } = event.nativeEvent;

    return Math.abs(offsetX - cx) < 24 && Math.abs(offsetY - my) < mh / 2 + 10;
  };
  const changeMode = (next: CoilMode) => {
    setMode(next);
    current.setMode(next, params);
    refresh();
  };
  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const isHit = isOnMagnet(event);
    if (mode !== 'drag') {
      if (!isHit) return;
      current.dragY = current.y;
      changeMode('drag');
      current.y = current.dragY;
    }
    isDragging.current = true;
    grab.current = isHit ? pointerY(event) - current.y : 0;
    current.dragTo(pointerY(event) - grab.current);
    current.resetPeaks();
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const stopDragging = () => (isDragging.current = false);
  const status = [
    `Flux, one turn: $\\Phi$ = ${eng(s.flux, 'Wb', 3)}`,
    `Rate of change: $\\Delta \\Phi /\\Delta t$ = ${eng(s.fluxRate, 'Wb s⁻¹', 3)}`,
    `Induced emf: $\\varepsilon$ = ${eng(s.emf, 'V', 3)} ($\\varepsilon = -N\\Delta \\Phi /\\Delta t$)`,
    `Magnet speed: ${Math.abs(current.v).toFixed(2)} m s⁻¹`,
    `${mode === 'drag' ? 'Biggest emf, this drag' : mode === 'auto' ? 'Biggest emf, this speed' : 'Biggest emf so far'}: ${eng(isPeakMode ? Math.max(current.peakPositive, -current.peakNegative) : Math.max(0, ...current.hist.map(([, , emf]) => Math.abs(emf))), 'V', 3)}${isPeakMode ? ' (faint needles on the meter)' : ''}`,
  ];

  return (
    <div>
      <SimulationCanvas
        label="Bar magnet moving along the axis of a coil, with live graphs of flux and induced emf against time"
        height={{ wide: 360, narrow: 420 }}
        onDraw={draw}
        onAdvance={(seconds) => isPlaying && !isDragging.current && current.step(seconds, params)}
        onReadout={refresh}
        onPointerDown={onPointerDown}
        onPointerMove={(event) => isDragging.current && current.dragTo(pointerY(event) - grab.current)}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
      />
      <ControlBar>
        <SelectControl label="Motion" value={mode} options={MODES} onChange={(value) => isMode(value) && changeMode(value)} />
        <SliderControl label="Turns, N" value={turns} text={`${turns}`} min={20} max={500} step={10} onChange={setTurns} />
        <SliderControl label="Magnet strength" value={strength} text={`${strength.toFixed(3)} T`} min={0.02} max={0.12} step={0.01} onChange={setStrength} />
        {mode !== 'drop' && mode !== 'drag' && (
          <SliderControl
            label="Speed"
            value={speed}
            text={`${speed.toFixed(1)} m s⁻¹`}
            min={0.2}
            max={3}
            step={0.1}
            onChange={(value) => {
              setSpeed(value);
              const next = { ...params, speed: value };
              if (mode === 'const') current.reset(next);
              if (mode === 'auto') current.resetPeaks();
            }}
          />
        )}
        <Button variant="contained" onClick={() => {
          setIsPlaying(true);
          if (mode !== 'auto') changeMode('auto');
        }}>
          Animate ▶
        </Button>
        <Button variant="outlined" onClick={() => setIsPlaying(!isPlaying)}>
          {isPlaying ? 'Pause' : 'Play'}
        </Button>
        <Button variant="outlined" onClick={() => {
          current.orientation = current.orientation < 0 ? 1 : -1;
          current.reset(params);
          refresh();
        }}>
          Flip magnet
        </Button>
        <Button variant="outlined" onClick={() => {
          current.reset(params);
          refresh();
        }}>
          Restart
        </Button>
        <Readout>
          <Lines lines={status} />
        </Readout>
      </ControlBar>
      <small>
        <span style={{ color: FLUX_COLOR }}>■</span> Flux through one turn, Φ · <span style={{ color: palette.orange }}>■</span> Induced emf, ε
      </small>
      <p>
        <small>{CAPTIONS[mode]}</small>
      </p>
    </div>
  );
};
