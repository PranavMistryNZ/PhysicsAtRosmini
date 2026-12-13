import Button from '@mui/material/Button';
import { useReducer, useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, path, plotFrame } from '../../../simulation/drawing';
import { eng, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { arrowHead } from '../../../simulation/circuitDrawing';
import { Lines } from '../../../components/content/Lines';
import { LoopRun, describeLoop, loopEnd, loopStart, loopState, type LoopSetup } from './loopMaths';

const FLUX_COLOR = '#87bbec';
const YELLOW = '#ffd76a';

export const LoopSim = () => {
  const run = useRef(new LoopRun());
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const [field, setField] = useState(0.5);
  const [speed, setSpeed] = useState(2);
  const [side, setSide] = useState(0.1);
  const [fieldWidth, setFieldWidth] = useState(0.25);
  const [resistance, setResistance] = useState(0.5);
  const setup: LoopSetup = { field, speed, side, fieldWidth, resistance };
  const current = run.current;
  if (current.hist.length === 0 && current.x === 0) current.reset(setup);
  const s = loopState(current.x, setup);

  const change = (set: (value: number) => void, key: keyof LoopSetup) => (value: number) => {
    set(value);
    current.reset({ ...setup, [key]: value });
    refresh();
  };

  const draw = ({ context: c, width: W, height: H }: CanvasFrame) => {
    clear(c, W, H);
    const sh = Math.round(H * 0.5);
    const x0 = loopStart(setup) - 0.02;
    const x1 = loopEnd(setup) + side + 0.02;
    const scale = Math.min((W - 30) / (x1 - x0), (sh - 46) / (side + 0.04));
    const toX = (v: number) => 15 + (v - x0) * scale;
    const midY = sh / 2 + 4;
    const fy0 = midY - (side / 2 + 0.03) * scale;
    const fy1 = midY + (side / 2 + 0.03) * scale;
    c.fillStyle = 'rgba(135,187,236,.08)';
    c.fillRect(toX(0), fy0, fieldWidth * scale, fy1 - fy0);
    c.strokeStyle = '#4a6a90';
    c.lineWidth = 1;
    c.strokeRect(toX(0), fy0, fieldWidth * scale, fy1 - fy0);
    c.strokeStyle = 'rgba(135,187,236,.55)';
    c.lineWidth = 1.3;
    const gap = Math.max(14, scale * 0.03);
    for (let gx = toX(0) + gap / 2; gx < toX(fieldWidth); gx += gap) {
      for (let gy = fy0 + gap / 2; gy < fy1; gy += gap) {
        c.beginPath();
        c.moveTo(gx - 3, gy - 3);
        c.lineTo(gx + 3, gy + 3);
        c.moveTo(gx + 3, gy - 3);
        c.lineTo(gx - 3, gy + 3);
        c.stroke();
      }
    }
    drawRichText(c, `B into page (${field.toFixed(2)} T)`, toX(0) + 4, fy0 - 6, FLUX_COLOR, 11);

    const lx = toX(current.x);
    const lw = side * scale;
    const ly = midY - lw / 2;
    c.strokeStyle = palette.orange;
    c.lineWidth = 3.5;
    c.strokeRect(lx, ly, lw, lw);
    arrow(c, lx + lw + 6, midY, lx + lw + 30, midY, palette.muted, 2);
    drawRichText(c, 'v', lx + lw + 34, midY + 4, palette.muted, 12);
    if (Math.abs(s.emf) > 1e-9) {
      const isAnticlockwise = s.fluxRate > 0;
      const marks: [number, number, number][] = [
        [lx + lw / 2, ly, isAnticlockwise ? Math.PI : 0],
        [lx, midY, isAnticlockwise ? Math.PI / 2 : -Math.PI / 2],
        [lx + lw / 2, ly + lw, isAnticlockwise ? 0 : Math.PI],
        [lx + lw, midY, isAnticlockwise ? -Math.PI / 2 : Math.PI / 2],
      ];
      marks.forEach(([x, y, angle]) => arrowHead(c, x, y, angle, YELLOW, 9));
      drawRichText(c, isAnticlockwise ? 'anticlockwise' : 'clockwise', lx + lw / 2, ly + lw + 16, YELLOW, 11, 'center');
    }

    const gx = 58;
    const gw = W - gx - 14;
    const gy = sh + 10;
    const gh = (H - sh - 44) / 2;
    const tEnd = (loopEnd(setup) - loopStart(setup)) / speed;
    const fluxMax = nice(field * side * Math.min(side, fieldWidth) * 1.1);
    const emfMax = nice(field * side * speed * 1.15);
    const flux = plotFrame(c, { x: gx, y: gy, width: gw, height: gh }, { xMin: 0, xMax: tEnd, yMin: 0, yMax: fluxMax }, { y: 'Φ', formatY: (value) => eng(value, 'Wb', 2) });
    path(c, current.hist.map(([t, phi]) => [t, phi] as const), flux.toX, flux.toY, FLUX_COLOR, 2.4);
    const emf = plotFrame(c, { x: gx, y: gy + gh + 20, width: gw, height: gh }, { xMin: 0, xMax: tEnd, yMin: -emfMax, yMax: emfMax }, { y: 'ε', x: 'time', formatY: (value) => eng(value, 'V', 2) });
    path(c, current.hist.map(([t, , e]) => [t, e] as const), emf.toX, emf.toY, palette.orange, 2.4);
  };

  const note =
    Math.abs(s.emf) < 1e-12
      ? s.overlap > 0
        ? 'Flux is constant: no emf, no current, no braking force.'
        : 'No flux, no change: nothing induced.'
      : s.fluxRate > 0
        ? 'Flux into the page is **increasing**, so the induced current is anticlockwise: its field points out of the page, opposing the increase (Lenz).'
        : 'Flux into the page is **decreasing**, so the induced current is clockwise: its field points into the page, opposing the decrease (Lenz).';

  return (
    <div>
      <SimulationCanvas
        label="Square loop moving at constant speed through a rectangular magnetic field region, with flux and emf graphs"
        height={{ wide: 480, narrow: 520 }}
        onDraw={draw}
        onAdvance={(seconds) => current.step(seconds, setup)}
        onReadout={refresh}
      />
      <small>
        <span style={{ color: FLUX_COLOR }}>■</span> Flux through loop, Φ · <span style={{ color: '#f0a66a' }}>■</span> Induced emf, ε · <span style={{ color: YELLOW }}>■</span> Induced current direction
      </small>
      <ControlBar>
        <SliderControl label="Field, B" value={field} text={`${field.toFixed(2)} T`} min={0.1} max={1.5} step={0.05} onChange={change(setField, 'field')} />
        <SliderControl label="Speed, v" value={speed} text={`${speed.toFixed(1)} m s⁻¹`} min={0.5} max={5} step={0.1} onChange={change(setSpeed, 'speed')} />
        <SliderControl label="Loop side, L" value={side} text={`${side.toFixed(2)} m`} min={0.05} max={0.2} step={0.01} onChange={change(setSide, 'side')} />
        <SliderControl label="Field width" value={fieldWidth} text={`${fieldWidth.toFixed(2)} m`} min={0.05} max={0.35} step={0.01} onChange={change(setFieldWidth, 'fieldWidth')} />
        <SliderControl label="Loop resistance" value={resistance} text={`${resistance.toFixed(2)} Ω`} min={0.1} max={5} step={0.1} onChange={change(setResistance, 'resistance')} />
        <Button
          variant="contained"
          onClick={() => {
            current.isPlaying = !current.isPlaying;
            refresh();
          }}
        >
          {current.isPlaying ? 'Pause' : 'Play'}
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            current.reset(setup);
            refresh();
          }}
        >
          Restart
        </Button>
        <Readout>
          <Lines
            lines={[
              `Loop is **${describeLoop(s)}**`,
              `$\\Phi$ = ${eng(s.flux, 'Wb', 3)}`,
              `$\\varepsilon$ = ${eng(Math.abs(s.emf), 'V', 3)}${Math.abs(s.emf) > 0 ? ` (BvL = ${eng(field * speed * side, 'V', 3)})` : ''}`,
              `Current $\\mathrm{I} = \\varepsilon /R$ = **${eng(Math.abs(s.current), 'A', 3)}**`,
              `Braking force $F = BiL$ = ${eng(s.force, 'N', 3)}`,
            ]}
          />
        </Readout>
        <Readout>
          <Lines lines={[note]} />
        </Readout>
      </ControlBar>
      <p>
        <small>Plays in slow motion. Try a field narrower than the loop: once the whole field is inside the loop, the flux stops changing.</small>
      </p>
    </div>
  );
};
