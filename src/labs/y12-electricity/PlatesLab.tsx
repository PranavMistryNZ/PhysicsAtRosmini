import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../simulation/controls';
import { arrow, clear } from '../../simulation/drawing';
import { fmt, sci } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { texNumber } from '../../simulation/texNumber';
import { MAX_GAP_MM, MAX_PLATE_VOLTS, MIN_GAP_MM, MIN_PLATE_VOLTS, plateReadings, type Particle } from './plates';

const DEFAULT_VOLTS = 500;
const DEFAULT_GAP_MM = 20;
const MIN_PLAYBACK_S = 0.6;
const MAX_PLAYBACK_S = 4;
const PLAYBACK_SCALE = 1.6;
const REFERENCE_CROSSING_S = 3e-9;
const PARTICLE_OPTIONS = [
  { value: 'electron', label: 'Electron' },
  { value: 'proton', label: 'Proton' },
];

const clampNumber = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const PlatesLab = () => {
  const [volts, setVolts] = useState(DEFAULT_VOLTS);
  const [gapMm, setGapMm] = useState(DEFAULT_GAP_MM);
  const [particle, setParticle] = useState<Particle>('electron');
  const [isRunning, setIsRunning] = useState(false);
  const [, setTick] = useState(0);
  const elapsed = useRef(0);
  const hasStarted = useRef(false);

  const readings = plateReadings(volts, gapMm, particle);
  const playbackSeconds = clampNumber(PLAYBACK_SCALE * Math.sqrt(readings.crossingSeconds / REFERENCE_CROSSING_S), MIN_PLAYBACK_S, MAX_PLAYBACK_S);

  const reset = () => {
    elapsed.current = 0;
    hasStarted.current = false;
    setIsRunning(false);
    setTick((tick) => tick + 1);
  };

  const advance = (dt: number) => {
    elapsed.current = Math.min(playbackSeconds, elapsed.current + dt);
    if (elapsed.current >= playbackSeconds) setIsRunning(false);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_WIDTH_PX;
    const gap = 50 + ((gapMm - MIN_GAP_MM) / (MAX_GAP_MM - MIN_GAP_MM)) * (height - 150);
    const top = (height - gap) / 2;
    const bottom = top + gap;
    const left = width * (isNarrow ? 0.06 : 0.12);
    const right = width * (isNarrow ? 0.74 : 0.88);

    context.fillStyle = palette.red;
    context.fillRect(left, top - 12, right - left, 12);
    context.fillStyle = palette.blue;
    context.fillRect(left, bottom, right - left, 12);
    drawRichText(context, `+ ${volts} V`, right + 8, top - 2, palette.red, 13);
    drawRichText(context, '− 0 V', right + 8, bottom + 11, palette.blue, 13);
    for (let x = left + 14; x < right; x += 28) {
      drawRichText(context, '+', x, top - 2, palette.background, 11, 'center');
      drawRichText(context, '−', x, bottom + 10, palette.background, 12, 'center');
    }

    // More field lines for a stronger field.
    const lineCount = Math.round(clampNumber(5 + 3.2 * Math.log10(readings.field / 1000), 4, 16));
    const spacing = (right - left) / lineCount;
    for (let i = 0; i < lineCount; i++) arrow(context, left + spacing * (i + 0.5), top + 2, left + spacing * (i + 0.5), bottom - 2, palette.cyan, 1.5, 7);
    drawRichText(context, `E = ${fmt(readings.field)} V m⁻¹ (downwards, + to −)`, left, top - 22, palette.cyan, 11);

    const isElectron = particle === 'electron';
    const progress = elapsed.current / playbackSeconds;
    const travelled = progress * progress;
    const x = width / 2;
    const y = isElectron ? bottom - 10 - travelled * (gap - 20) : top + 10 + travelled * (gap - 20);
    const direction = isElectron ? -1 : 1;
    context.fillStyle = isElectron ? palette.orange : palette.violet;
    context.beginPath();
    context.arc(x, y, 9, 0, Math.PI * 2);
    context.fill();
    drawRichText(context, isElectron ? '−' : '+', x, y + 4, palette.background, 13, 'center');
    arrow(context, x + 22, y, x + 22, y + direction * 34, palette.orange, 2.5, 8);
    drawRichText(context, 'F = Eq', x + 30, y + (isElectron ? -16 : 22), palette.orange, 11);

    const caption = isElectron
      ? isNarrow
        ? 'pushed towards the + plate'
        : 'an electron is pushed against the field, towards the + plate'
      : isNarrow
        ? 'pushed towards the − plate'
        : 'a proton is pushed along the field, towards the − plate';
    drawRichText(context, caption, (left + right) / 2, bottom + 34, palette.muted, 11, 'center');
    drawRichText(context, hasStarted.current ? `v = ${fmt(readings.speed * progress)} m s⁻¹` : 'press RELEASE', left, height - 22, palette.ink, 11);
    drawRichText(context, `real crossing time ${fmt(readings.crossingSeconds)} s`, left, height - 8, palette.muted, 10);
    if (hasStarted.current && progress >= 1) drawRichText(context, `arrived at ${fmt(readings.speed)} m s⁻¹`, x + 30, y + (isElectron ? 22 : -14), palette.green, 12);
  };

  const massText = particle === 'electron' ? '9.11 \\times 10^{-31}' : '1.67 \\times 10^{-27}';
  const equations = `\\begin{gathered}E = \\frac{V}{d} = \\frac{${volts}}{${texNumber(readings.gap)}} = ${texNumber(readings.field)}\\,\\mathrm{V\\,m^{-1}} \\\\[4pt] Eqd = \\tfrac{1}{2}mv^{2} \\;\\Rightarrow\\; v = \\sqrt{\\frac{2 \\times ${texNumber(readings.energy)}}{${massText}}} = ${texNumber(readings.speed)}\\,\\mathrm{m\\,s^{-1}}\\end{gathered}`;

  return (
    <div>
      <SimulationCanvas
        label="Two parallel plates with field lines and a charged particle crossing the gap"
        height={{ wide: 380, narrow: 400 }}
        isPaused={!isRunning}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setTick((tick) => tick + 1)}
      />
      <ControlBar>
        <SelectControl
          label="Particle"
          value={particle}
          options={PARTICLE_OPTIONS}
          onChange={(next) => {
            setParticle(next === 'proton' ? 'proton' : 'electron');
            reset();
          }}
        />
        <SliderControl
          label="Voltage across the plates, V"
          value={volts}
          text={`${volts} V`}
          min={MIN_PLATE_VOLTS}
          max={MAX_PLATE_VOLTS}
          step={50}
          onChange={(next) => {
            setVolts(next);
            reset();
          }}
        />
        <SliderControl
          label="Plate separation, d"
          value={gapMm}
          text={`${gapMm} mm`}
          min={MIN_GAP_MM}
          max={MAX_GAP_MM}
          step={1}
          onChange={(next) => {
            setGapMm(next);
            reset();
          }}
        />
        <Button
          size="small"
          variant="contained"
          onClick={() => {
            elapsed.current = 0;
            hasStarted.current = true;
            setIsRunning(true);
          }}
        >
          RELEASE
        </Button>
        <Button size="small" variant="outlined" onClick={reset}>
          Reset
        </Button>
        <Readout>
          Field, E = V/d <strong>{fmt(readings.field)} V m⁻¹</strong> · Force, F = Eq <strong>{fmt(readings.force)} N</strong> · Energy gained, Eqd <strong>{sci(readings.energy)} J</strong> · Final
          speed <strong>{fmt(readings.speed)} m s⁻¹</strong>
        </Readout>
      </ControlBar>
      <Typography component="div" sx={{ mt: 1, overflowX: 'auto' }}>
        <MathText>{`$${equations}$`}</MathText>
      </Typography>
      <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 1 }}>
        Double the separation at the same voltage: the field and the force halve, but the charge is pushed twice as far, so it gains the same energy (qV) and reaches the same speed.
      </Typography>
    </div>
  );
};
