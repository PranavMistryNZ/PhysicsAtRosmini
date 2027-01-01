import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SelectControl } from '../../../simulation/controls';
import { NARROW_WIDTH_PX, SimulationCanvas } from '../../../simulation/SimulationCanvas';
import { fixed, sci } from '../../../simulation/format';
import { ELEMENTARY_CHARGE, PLANCK } from './constants';
import { ORBIT_RADIANS_PER_SECOND, drawBohrAtom } from './bohrDrawing';
import {
  HISTORY_LENGTH,
  advanceJump,
  PICK_DISTANCE,
  drawEnergyLevels,
  type DiagramGeometry,
  type EnergyUnit,
  type JumpAnimation,
  type JumpPreview,
  type SpectrumAxis,
  type SpectrumLine,
  type SpectrumMode,
} from './energyLevelsDrawing';
import { IONISED, LEVELS, levelEnergy, lowerLevel, seriesOf, transitionWavelength, transitionWavelengthNm, type Jump } from './hydrogen';
import { SimLegend } from '../../../simulation/SimLegend';
import { RydbergWorkingPanel } from './RydbergWorkingPanel';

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

const AXIS_OPTIONS = [
  { value: 'wavelength', label: 'Wavelength (log scale)' },
  { value: 'frequency', label: 'Frequency' },
];

const UNIT_OPTIONS = [
  { value: 'eV', label: 'Electron volts (eV)' },
  { value: 'J', label: 'Joules (J)' },
];

const levelName = (n: number) => (n === IONISED ? '∞' : String(n));

const energyText = (energyEv: number, unit: EnergyUnit) => (unit === 'eV' ? `${fixed(energyEv, 2)} eV` : `${sci(energyEv * ELEMENTARY_CHARGE)} J`);

/** Names the energy an upward jump takes, the two terms the exam contrasts. */
const absorbedEnergyName = ({ from, to }: Jump) => {
  if (to === IONISED) return from === 1 ? 'This is the ionisation energy of hydrogen: the electron leaves the atom.' : `This is the energy to ionise the atom from $n$ = ${from}.`;

  return from === 1 ? `This is an excitation energy: the electron stays in the atom, in level $n$ = ${to}.` : `This raises an already excited electron to level $n$ = ${to}.`;
};

const startLabel = (n: number, current: number) => `n = ${levelName(n)}${n === current ? ' (electron is here)' : ''}`;

const directionText = (n: number, from: number) => {
  if (n === from) return ' (start level)';

  return n > from ? ' · up, absorb' : ' · down, emit';
};

const targetLabel = (n: number, from: number) => `${n === IONISED ? 'n = ∞ (ionise)' : `n = ${n}`}${directionText(n, from)}`;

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
      {jump.to > jump.from ? (
        <>
          <br />
          <MathText>{absorbedEnergyName(jump)}</MathText>
        </>
      ) : null}
    </>
  );
};

export const EnergyLevelsSim = () => {
  const [level, setLevel] = useState(1);
  const [history, setHistory] = useState<readonly Jump[]>([]);
  const [lines, setLines] = useState<readonly SpectrumLine[]>([]);
  const [mode, setMode] = useState<SpectrumMode>('emission');
  const [axis, setAxis] = useState<SpectrumAxis>('wavelength');
  const [unit, setUnit] = useState<EnergyUnit>('eV');
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(2);
  /** The level asked to be both the start and the end of a jump. */
  const [stayedAt, setStayedAt] = useState<number | undefined>(undefined);
  const animation = useRef<JumpAnimation | undefined>(undefined);
  /** The same jump for the atom, which runs on its own canvas clock so it finishes even when the diagram is scrolled away. */
  const atomJump = useRef<JumpAnimation | undefined>(undefined);
  const orbitAngle = useRef(0);
  const geometry = useRef<DiagramGeometry | undefined>(undefined);
  const preview = useRef<JumpPreview | undefined>(undefined);
  /** The jump being dragged out, once it leaves its start level; the pointer position stays in the preview ref. */
  const [draggedJump, setDraggedJump] = useState<Jump | undefined>(undefined);

  /** The electron is put in the start level, then jumps; only the jump itself makes a line. */
  const jump = (jumpFrom: number, jumpTo: number) => {
    if (jumpFrom === jumpTo) {
      setStayedAt(jumpTo);
      return;
    }

    const made = { from: jumpFrom, to: jumpTo };
    setStayedAt(undefined);
    setHistory((existing) => [...existing, made].slice(-HISTORY_LENGTH));
    setLines((existing) => withLine(existing, made));
    animation.current = { ...made, seconds: 0 };
    atomJump.current = animation.current;
    setLevel(jumpTo);
    setFrom(jumpTo);
    setTo(otherLevel(jumpTo));
  };

  const pointerAt = (event: PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();

    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  };

  const nearestLevel = (geo: DiagramGeometry, y: number) =>
    LEVELS.map((n) => ({ n, distance: Math.abs(geo.toY(levelEnergy(n)) - y) })).reduce((best, candidate) => (candidate.distance < best.distance ? candidate : best));

  /** A press on a level starts a drag from it; letting go on another level makes that jump. */
  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    const { x, y } = pointerAt(event);
    if (!geo || x > geo.right) return;

    const nearest = nearestLevel(geo, y);
    if (nearest.distance >= PICK_DISTANCE) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    preview.current = { from: nearest.n, to: nearest.n, x };
  };

  const moveDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    const dragged = preview.current;
    if (!geo || !dragged) return;

    const { x, y } = pointerAt(event);
    const to = nearestLevel(geo, y).n;
    preview.current = { ...dragged, to, x };
    if (to !== dragged.to) setDraggedJump(to === dragged.from ? undefined : { from: dragged.from, to });
  };

  const endDrag = () => {
    const dragged = preview.current;
    preview.current = undefined;
    setDraggedJump(undefined);
    if (!dragged) return;

    // A press and release on one level is a click: the electron jumps there from where it is.
    if (dragged.to === dragged.from) jump(level, dragged.from);
    else jump(dragged.from, dragged.to);
  };

  const cancelDrag = () => {
    preview.current = undefined;
    setDraggedJump(undefined);
  };

  const last = history.at(-1);

  return (
    <div>
      <Box sx={{ position: 'relative', containerType: 'inline-size' }}>
        <SimulationCanvas
        label="Hydrogen energy level diagram with the electron's current level and photon arrows, above a spectrum strip from ultraviolet to infrared"
        height={{ wide: 640, narrow: 760 }}
        onAdvance={(seconds) => {
          animation.current = advanceJump(animation.current, seconds);
        }}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={cancelDrag}
        onDraw={({ context, width, height }) => {
          const dragged = preview.current;
          const isDraggedOff = dragged !== undefined && dragged.to !== dragged.from;
          const scene = { level, history, lines, animation: animation.current, preview: isDraggedOff ? dragged : undefined, mode, axis, unit };
          geometry.current = drawEnergyLevels(context, width, height, width < NARROW_WIDTH_PX, scene);
        }}
      />
        <RydbergWorkingPanel jump={draggedJump ?? last} />
      </Box>
      <SimLegend items={LEGEND} />
      <Box sx={{ mt: 2 }}>
        <SimulationCanvas
          label="Bohr's model of hydrogen: orbits n = 1 to 4 drawn to scale under a graph of energy against orbit radius, with the electron in its current orbit"
          height={{ wide: 560, narrow: 600 }}
          onAdvance={(seconds) => {
            atomJump.current = advanceJump(atomJump.current, seconds);
            orbitAngle.current += ORBIT_RADIANS_PER_SECOND * seconds;
          }}
          onDraw={({ context, width, height }) => drawBohrAtom(context, width, height, { level, jump: atomJump.current, angle: orbitAngle.current })}
        />
        <Box sx={{ mt: 1, color: 'text.secondary' }}>
          <MathText>{"Bohr's model: $r = n^{2}r_1$ and $E = -13.6/n^{2}$ eV. Each step up in $n$ moves the orbit much further out but raises the energy less, so the orbits spread out while the levels crowd together."}</MathText>
        </Box>
      </Box>
      <ControlBar>
        <SelectControl label="Spectrum" value={mode} options={MODE_OPTIONS} onChange={(value) => setMode(value as SpectrumMode)} />
        <SelectControl label="Spectrum axis" value={axis} options={AXIS_OPTIONS} onChange={(value) => setAxis(value as SpectrumAxis)} />
        <SelectControl label="Energy unit" value={unit} options={UNIT_OPTIONS} onChange={(value) => setUnit(value as EnergyUnit)} />
        <SelectControl label="Jump from level" value={String(from)} options={LEVELS.map((n) => ({ value: String(n), label: startLabel(n, level) }))} onChange={(value) => setFrom(Number(value))} />
        <SelectControl label="Jump to level" value={String(to)} options={LEVELS.map((n) => ({ value: String(n), label: targetLabel(n, from) }))} onChange={(value) => setTo(Number(value))} />
        <Box sx={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button variant="contained" size="small" onClick={() => jump(from, to)}>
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
          <MathText>{`Electron in level $n$ = ${level === IONISED ? '∞ (ionised)' : level}, energy ${energyText(levelEnergy(level), unit)}.`}</MathText>
          <br />
          {last ? (
            <JumpReadout jump={last} />
          ) : (
            <>
              Drag from one level to another on the diagram, click a level, or choose the levels in the menus and press <strong>Jump</strong>.
            </>
          )}
          {stayedAt === undefined ? null : (
            <>
              <br />
              <MathText>{`That jump starts and ends in level $n$ = ${levelName(stayedAt)}, so nothing happens. Choose two different levels, then press `}</MathText>
              <strong>Jump</strong>.
            </>
          )}
        </Readout>
      </ControlBar>
    </div>
  );
};
