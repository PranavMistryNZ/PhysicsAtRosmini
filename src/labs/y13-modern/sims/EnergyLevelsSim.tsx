import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SelectControl } from '../../../simulation/controls';
import { NARROW_WIDTH_PX, SimulationCanvas } from '../../../simulation/SimulationCanvas';
import { fixed, sci } from '../../../simulation/format';
import { ELEMENTARY_CHARGE, PLANCK } from './constants';
import {
  ANIMATION_SECONDS,
  HISTORY_LENGTH,
  PICK_DISTANCE,
  drawEnergyLevels,
  type DiagramGeometry,
  type JumpAnimation,
  type SpectrumLine,
  type SpectrumMode,
} from './energyLevelsDrawing';
import { IONISED, LEVELS, levelEnergy, lowerLevel, seriesOf, transitionWavelength, transitionWavelengthNm, type Jump } from './hydrogen';
import { SimLegend } from '../../../simulation/SimLegend';

const SAME_LINE_TOLERANCE_M = 1e-12;
const FIRST_SERIES_TOP_LEVEL = 6;

const LEGEND = [
  { color: seriesOf(1).color, label: 'Lyman (to n = 1)' },
  { color: seriesOf(2).color, label: 'Balmer (to n = 2)' },
  { color: seriesOf(3).color, label: 'Paschen (to n = 3)' },
];

const MODE_OPTIONS = [
  { value: 'emission', label: 'Emission (bright lines)' },
  { value: 'absorption', label: 'Absorption (dark lines)' },
];

const levelName = (n: number) => (n === IONISED ? '∞' : String(n));

const targetLabel = (n: number, current: number) =>
  `${n === IONISED ? 'n = ∞ (ionise)' : `n = ${n}`}${n === current ? ' (electron is here)' : n > current ? ' · up, absorb' : ' · down, emit'}`;

/** A level other than this one, for the menu to offer after the electron lands. */
const otherLevel = (n: number) => (n === 1 ? 2 : n === IONISED ? 1 : n - 1);

const withLine = (lines: readonly SpectrumLine[], jump: Jump) => {
  const wavelength = transitionWavelength(jump.from, jump.to);

  return lines.some((existing) => Math.abs(existing.wavelength - wavelength) < SAME_LINE_TOLERANCE_M) ? lines : [...lines, { wavelength, lowerLevel: lowerLevel(jump) }];
};

const allLines = (lines: readonly SpectrumLine[]) => {
  let result = lines;
  for (let upper = 2; upper <= FIRST_SERIES_TOP_LEVEL; upper++) for (let lower = 1; lower < upper; lower++) result = withLine(result, { from: upper, to: lower });

  return result;
};

const JumpReadout = ({ jump }: { jump: Jump }) => {
  const energy = Math.abs(levelEnergy(jump.to) - levelEnergy(jump.from));
  const nm = transitionWavelengthNm(jump.from, jump.to);
  const series = seriesOf(lowerLevel(jump));
  const upper = Math.max(jump.from, jump.to);
  const band = series.band ?? (nm < 380 ? 'ultraviolet' : 'visible');

  return (
    <>
      <strong>{jump.to > jump.from ? 'Absorbed' : 'Emitted'}</strong>
      <MathText>{` a photon: $n$ = ${levelName(jump.from)} → ${levelName(jump.to)}.`}</MathText>
      <br />
      <MathText>{`$\\Delta E$ = ${fixed(energy, 2)} eV = ${sci(energy * ELEMENTARY_CHARGE)} J; $f = \\Delta E/h$ = ${sci((energy * ELEMENTARY_CHARGE) / PLANCK)} Hz.`}</MathText>
      <br />
      <MathText>{`Rydberg: $1/\\lambda = R(1/${lowerLevel(jump)}^{2} - 1/${upper === IONISED ? '\\infty' : upper}^{2})$, so $\\lambda$ = `}</MathText>
      <strong>{fixed(nm, nm < 1000 ? 1 : 0)} nm</strong>
      {`: ${series.name} series, ${band}.`}
    </>
  );
};

export const EnergyLevelsSim = () => {
  const [level, setLevel] = useState(1);
  const [history, setHistory] = useState<readonly Jump[]>([]);
  const [lines, setLines] = useState<readonly SpectrumLine[]>([]);
  const [mode, setMode] = useState<SpectrumMode>('emission');
  const [target, setTarget] = useState(2);
  /** The level the electron was asked to jump to when it was already there. */
  const [stayedAt, setStayedAt] = useState<number | undefined>(undefined);
  const animation = useRef<JumpAnimation | undefined>(undefined);
  const geometry = useRef<DiagramGeometry | undefined>(undefined);

  const jumpTo = (to: number) => {
    if (to === level) {
      setStayedAt(to);
      return;
    }

    const jump = { from: level, to };
    setStayedAt(undefined);
    setHistory((existing) => [...existing, jump].slice(-HISTORY_LENGTH));
    setLines((existing) => withLine(existing, jump));
    animation.current = { ...jump, seconds: 0 };
    setLevel(to);
    setTarget(otherLevel(to));
  };

  const pickLevel = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (x > geo.right) return;

    const nearest = LEVELS.map((n) => ({ n, distance: Math.abs(geo.toY(levelEnergy(n)) - y) })).reduce((best, candidate) => (candidate.distance < best.distance ? candidate : best));
    if (nearest.distance < PICK_DISTANCE) jumpTo(nearest.n);
  };

  const last = history.at(-1);

  return (
    <div>
      <SimulationCanvas
        label="Hydrogen energy level diagram with the electron's current level and photon arrows, above a spectrum strip from ultraviolet to infrared"
        height={{ wide: 460, narrow: 620 }}
        onAdvance={(seconds) => {
          const running = animation.current;
          if (running) animation.current = running.seconds + seconds > ANIMATION_SECONDS ? undefined : { ...running, seconds: running.seconds + seconds };
        }}
        onPointerDown={pickLevel}
        onDraw={({ context, width, height }) => {
          geometry.current = drawEnergyLevels(context, width, height, width < NARROW_WIDTH_PX, { level, history, lines, animation: animation.current, mode });
        }}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SelectControl label="Spectrum" value={mode} options={MODE_OPTIONS} onChange={(value) => setMode(value as SpectrumMode)} />
        <SelectControl label="Send the electron to level" value={String(target)} options={LEVELS.map((n) => ({ value: String(n), label: targetLabel(n, level) }))} onChange={(value) => setTarget(Number(value))} />
        <Box sx={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button variant="contained" size="small" onClick={() => jumpTo(target)}>
            Jump
          </Button>
          <Button variant="outlined" size="small" onClick={() => setLines(allLines)}>
            Show all lines
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              setLines([]);
              setHistory([]);
            }}
          >
            Clear spectrum
          </Button>
        </Box>
        <Readout>
          <MathText>{`Electron in level $n$ = ${level === IONISED ? '∞ (ionised)' : level}, energy ${fixed(levelEnergy(level), 2)} eV.`}</MathText>
          <br />
          {last ? <JumpReadout jump={last} /> : <>Click a level on the diagram, or choose one in the menu and press <strong>Jump</strong>.</>}
          {stayedAt === undefined ? null : (
            <>
              <br />
              <MathText>{`The electron is already in level $n$ = ${levelName(stayedAt)}. Choose a different level in the menu, then press `}</MathText>
              <strong>Jump</strong>.
            </>
          )}
        </Readout>
      </ControlBar>
    </div>
  );
};
