import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fixed, fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { bracket, dot, polyline } from './canvasKit';
import {
  DEFAULT_MACHINE,
  MACHINE_LENGTH_M,
  MACHINE_PARTICLES,
  MAX_AMPLITUDE_M,
  bandAt,
  displacementAt,
  firstBracketedCrest,
  hasArrived,
  particleX,
  periodOf,
  visibleShift,
  wavelengthOf,
  wavesOnScreen,
  type MachineSettings,
} from './waveMachineMaths';

type WaveType = 'transverse' | 'longitudinal';

const MARKED = 20;
const SLOW_FACTOR = 0.25;
const LEFT = 34;

const drawMachine = ({ context, width, height }: CanvasFrame, settings: MachineSettings, type: WaveType, seconds: number) => {
  clear(context, width, height);
  const right = width - 20;
  const pixelsPerMetre = (right - LEFT) / MACHINE_LENGTH_M;
  const toX = (x: number) => LEFT + x * pixelsPerMetre;
  const rowY = height * 0.3;
  const graphY = height * 0.76;
  const graphAmplitude = Math.min(height * 0.17, 0.6 * pixelsPerMetre);
  const toGraphY = (s: number) => graphY - (s / MAX_AMPLITUDE_M) * graphAmplitude;
  const transverseScale = Math.min(height * 0.2, 0.6 * pixelsPerMetre);
  const wavelength = wavelengthOf(settings);
  const markedX = particleX(MARKED);
  const indices = Array.from({ length: MACHINE_PARTICLES + 1 }, (_, i) => i);

  drawRichText(context, 'source', 8, rowY - graphAmplitude - 12, palette.muted, 10);
  drawRichText(context, 'wave travels this way →', toX(MACHINE_LENGTH_M), rowY - transverseScale - 16, palette.muted, 11, 'right');

  if (type === 'transverse') {
    const toRowY = (s: number) => rowY - (s / MAX_AMPLITUDE_M) * transverseScale;
    line(context, toX(0), rowY, toX(MACHINE_LENGTH_M), rowY, palette.axis, 1, [3, 4]);

    for (const i of indices) {
      const x = particleX(i);
      const isMarked = i === MARKED;
      const y = hasArrived(x, seconds, settings) ? toRowY(displacementAt(x, seconds, settings)) : rowY;
      dot(context, toX(x), y, isMarked ? 6 : 3.4, isMarked ? palette.orange : palette.cyan);
    }

    line(context, toX(markedX), toRowY(settings.amplitude), toX(markedX), toRowY(-settings.amplitude), palette.orange, 1, [2, 3]);
    drawRichText(context, 'this particle only moves up and down', toX(markedX) + 10, toRowY(-settings.amplitude) + 16, palette.orange, 11);
  } else {
    for (let row = -2; row <= 2; row++) {
      for (const i of indices) {
        const x = particleX(i);
        const isMarked = i === MARKED && row === 0;
        const shift = hasArrived(x, seconds, settings) ? visibleShift(displacementAt(x, seconds, settings), settings) : 0;
        dot(context, toX(x + shift), rowY + row * 12, isMarked ? 6 : 3, isMarked ? palette.orange : palette.cyan, row === 0 ? 1 : 0.55);
      }
    }

    const shiftMax = visibleShift(settings.amplitude, settings);
    line(context, toX(markedX - shiftMax), rowY + 34, toX(markedX + shiftMax), rowY + 34, palette.orange, 1);
    drawRichText(context, 'this particle only moves back and forth', toX(markedX - shiftMax), rowY + 50, palette.orange, 11);

    for (let n = -2; n < 40; n++) {
      const compression = bandAt(n, seconds, settings, true);
      const rarefaction = bandAt(n, seconds, settings, false);
      const front = seconds * settings.speed;
      if (compression > 0.15 && compression < MACHINE_LENGTH_M - 0.15 && compression < front) drawRichText(context, 'C', toX(compression), rowY - 40, palette.yellow, 12, 'center');
      if (rarefaction > 0.15 && rarefaction < MACHINE_LENGTH_M - 0.15 && rarefaction < front) drawRichText(context, 'R', toX(rarefaction), rowY - 40, palette.muted, 12, 'center');
    }
    drawRichText(context, 'C = compression · R = rarefaction', toX(0), height * 0.5 - 4, palette.muted, 10);
  }

  // Displacement graph.
  for (let x = 0; x <= MACHINE_LENGTH_M; x += 1) line(context, toX(x), toGraphY(MAX_AMPLITUDE_M), toX(x), toGraphY(-MAX_AMPLITUDE_M), palette.grid, 1);
  line(context, toX(0), toGraphY(0), toX(MACHINE_LENGTH_M), toGraphY(0), palette.axis, 1.2);
  line(context, toX(0), toGraphY(MAX_AMPLITUDE_M), toX(0), toGraphY(-MAX_AMPLITUDE_M), palette.axis, 1.2);
  for (let x = 0; x <= MACHINE_LENGTH_M; x += 2) drawRichText(context, `${x} m`, toX(x), toGraphY(-MAX_AMPLITUDE_M) + 14, palette.muted, 10, 'center');
  drawRichText(context, 'displacement against position', toX(0) + 6, toGraphY(MAX_AMPLITUDE_M) - 4, palette.muted, 11);

  const curve: [number, number][] = [];
  for (let px = 0; px <= 400; px++) {
    const x = (px / 400) * MACHINE_LENGTH_M;
    if (x > seconds * settings.speed) break;
    curve.push([toX(x), toGraphY(displacementAt(x, seconds, settings))]);
  }
  polyline(context, curve, palette.cyan, 2.2);

  const crest = firstBracketedCrest(seconds, settings);
  if (crest !== undefined) {
    const bracketY = toGraphY(settings.amplitude) - 12;
    bracket(context, toX(crest), toX(crest + wavelength), bracketY, palette.yellow);
    drawRichText(context, `λ = ${fmt(wavelength)} m`, toX(crest + wavelength / 2), bracketY - 6, palette.yellow, 11, 'center');
  }

  drawRichText(context, `t = ${fixed(seconds, 1)} s`, width - 10, 18, palette.muted, 11, 'right');
};

export const WaveMachine = () => {
  const [settings, setSettings] = useState(DEFAULT_MACHINE);
  const [type, setType] = useState<WaveType>('transverse');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isSlow, setIsSlow] = useState(false);
  const seconds = useRef(0);
  const wavelength = wavelengthOf(settings);
  const update = (change: Partial<MachineSettings>) => setSettings({ ...settings, ...change });
  const equation = `$\\lambda = \\frac{v}{f} = \\frac{${fixed(settings.speed, 1)}}{${fixed(settings.frequency, 2)}} = ${fmt(wavelength)}\\,\\mathrm{m}$`;

  return (
    <div>
      <ToggleButtonGroup exclusive size="small" value={type} aria-label="Wave type" onChange={(_, next: WaveType | null) => next && setType(next)}>
        <ToggleButton value="transverse">Transverse</ToggleButton>
        <ToggleButton value="longitudinal">Longitudinal</ToggleButton>
      </ToggleButtonGroup>
      <SimulationCanvas
        label="A row of particles carrying a wave, with a graph of displacement against position"
        height={{ wide: 380, narrow: 340 }}
        isPaused={!isPlaying}
        onAdvance={(delta) => (seconds.current += delta * (isSlow ? SLOW_FACTOR : 1))}
        onDraw={(frame) => drawMachine(frame, settings, type, seconds.current)}
      />
      <ControlBar>
        <SliderControl label="Frequency, f (set by the source)" value={settings.frequency} text={`${fixed(settings.frequency, 2).replace(/0$/, '')} Hz`} min={0.25} max={2.5} step={0.05} onChange={(frequency) => update({ frequency })} />
        <SliderControl label="Wave speed, v (set by the medium)" value={settings.speed} text={`${fixed(settings.speed, 1)} m s⁻¹`} min={0.5} max={4} step={0.1} onChange={(speed) => update({ speed })} />
        <SliderControl label="Amplitude, A" value={settings.amplitude} text={`${fixed(settings.amplitude, 2)} m`} min={0.05} max={0.5} step={0.01} onChange={(amplitude) => update({ amplitude })} />
        <div>
          <Button variant="contained" size="small" onClick={() => setIsPlaying(!isPlaying)}>
            {isPlaying ? 'PAUSE' : 'PLAY'}
          </Button>{' '}
          <Button variant="outlined" size="small" aria-pressed={isSlow} onClick={() => setIsSlow(!isSlow)}>
            Slow motion
          </Button>
        </div>
        <Readout>
          <MathText>{'Wavelength, $\\lambda = \\frac{v}{f}$:'}</MathText> <strong>{fmt(wavelength)} m</strong>
          <br />
          <MathText>{'Period, $T = \\frac{1}{f}$:'}</MathText> <strong>{fmt(periodOf(settings))} s</strong>
          <br />
          Waves on screen (8 m): <strong>{fmt(wavesOnScreen(settings), 2)}</strong>
          <br />
          <MathText>{equation}</MathText>
        </Readout>
      </ControlBar>
    </div>
  );
};
