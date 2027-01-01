import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, coil, line } from '../../../simulation/drawing';
import { fixed, fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { examArrow, EXAM_INK, LABEL_GAP_PX, LABEL_TEXT_PX, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { advanceFlight, energiesAt, newFlight, springboard, type SpringboardSettings } from './springsMaths';

/** Slows the real motion so the rise can be watched. */
const TIME_SCALE = 0.5;
const SPRING_BASE_PX = 60;
const COIL_TURNS = 8;
const COIL_WIDTH = 7;
const BOARD_HEIGHT = 8;
const PERSON_PX = 56;

/** The flat exam-style spring: a thin zigzag. */
const drawSpring = (context: CanvasRenderingContext2D, x: number, bottom: number, length: number) => {
  context.strokeStyle = EXAM_INK;
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(x, bottom);
  for (let i = 1; i < COIL_TURNS * 2; i++) context.lineTo(x + (i % 2 ? COIL_WIDTH : -COIL_WIDTH), bottom - (length * i) / (COIL_TURNS * 2));
  context.lineTo(x, bottom - length);
  context.stroke();
};

const drawPerson = (context: CanvasRenderingContext2D, isTeaching: boolean, x: number, feet: number) => {
  context.strokeStyle = isTeaching ? palette.red : EXAM_INK;
  context.fillStyle = context.strokeStyle;
  context.lineWidth = isTeaching ? 3 : STROKE_PX;
  context.beginPath();
  context.moveTo(x, feet);
  context.lineTo(x, feet - 30);
  context.moveTo(x - 10, feet - 22);
  context.lineTo(x + 10, feet - 22);
  context.stroke();
  context.beginPath();
  context.arc(x, feet - 42, 9, 0, Math.PI * 2);
  context.fill();
};

export const SpringboardLab = () => {
  const [springs, setSprings] = useState(4);
  const [stiffness, setStiffness] = useState(5000);
  const [mass, setMass] = useState(60);
  const [extra, setExtra] = useState(0.05);
  const [isTeaching, setIsTeaching] = useState(true);
  const settings: SpringboardSettings = { springs, stiffness, mass, extra };
  const latest = useRef(settings);
  latest.current = settings;
  const flight = useRef(newFlight());
  const [, tick] = useState(0);
  const { restCompression, compression, energyPerSpring, totalEnergy, height, leavesBoard } = springboard(settings);

  const reset = () => {
    flight.current = newFlight();
    tick((count) => count + 1);
  };

  const release = () => {
    flight.current = { ...newFlight(), isRunning: true };
    tick((count) => count + 1);
  };

  const draw = ({ context, width, height: canvasHeight }: CanvasFrame) => {
    const p = latest.current;
    const board = springboard(p);
    const { height: risen } = flight.current;
    clear(context, width, canvasHeight);
    const isNarrow = width < NARROW_WIDTH_PX;
    const sceneWidth = isNarrow ? width : width * 0.55;
    const sceneHeight = isNarrow ? canvasHeight * 0.58 : canvasHeight;
    const ground = sceneHeight - 24;
    const span = Math.max(board.height, board.compression);
    const scale = (ground - SPRING_BASE_PX - PERSON_PX - BOARD_HEIGHT - 44) / span;
    const toY = (metres: number) => ground - SPRING_BASE_PX - metres * scale;

    const centre = sceneWidth / 2;
    const boardWidth = Math.min(sceneWidth - 80, 220);
    const boardMetres = Math.min(risen, board.compression);
    const boardY = toY(boardMetres);
    context.fillStyle = palette.grid;
    context.fillRect(centre - boardWidth / 2 - 10, ground, boardWidth + 20, 10);
    const springLength = SPRING_BASE_PX + boardMetres * scale;
    const gap = boardWidth / p.springs;
    for (let i = 0; i < p.springs; i++) {
      const x = centre - boardWidth / 2 + gap * (i + 0.5);
      if (isTeaching) coil(context, [x, ground], [x, ground - springLength], palette.muted, COIL_TURNS);
      else drawSpring(context, x, ground, springLength);
    }
    context.fillStyle = palette.muted;
    context.fillRect(centre - boardWidth / 2, boardY - BOARD_HEIGHT, boardWidth, BOARD_HEIGHT);
    const feet = toY(risen) - BOARD_HEIGHT;
    drawPerson(context, isTeaching, centre, feet);
    if (!isTeaching) {
      examArrow(context, centre, feet - 22, centre, feet + 14);
      drawRichText(context, 'F_g', centre + LABEL_GAP_PX, feet + 8, EXAM_INK, LABEL_TEXT_PX);

      return;
    }

    const markerLeft = centre + boardWidth / 2 + 14;
    const markerRight = sceneWidth - 8;
    const restY = toY(board.compression - board.restCompression);
    line(context, markerLeft, restY, markerRight, restY, palette.cyan, 1, [4, 4]);
    drawRichText(context, `at rest, x = ${fmt(board.restCompression * 100, 3)} cm`, markerRight, restY - 4, palette.cyan, 10, 'right');
    line(context, markerLeft, toY(0), markerRight, toY(0), palette.orange, 1, [4, 4]);
    drawRichText(context, `pushed down, x = ${fmt(board.compression * 100, 3)} cm`, markerRight, toY(0) + 12, palette.orange, 10, 'right');
    if (board.leavesBoard) {
      const feetAtTop = toY(board.height) - BOARD_HEIGHT;
      line(context, markerLeft, feetAtTop, markerRight, feetAtTop, palette.pink, 1, [4, 4]);
      drawRichText(context, `h = ${fmt(board.height, 3)} m`, markerRight, feetAtTop - 4, palette.pink, 11, 'right');
    }

    const energies = energiesAt(flight.current, p);
    const bars = [['Ep elastic (all springs)', energies.elastic, palette.violet], ['Ek kinetic', energies.kinetic, palette.cyan], ['Eg gravitational', energies.gravitational, palette.green]] as const;
    const barsLeft = isNarrow ? 16 : sceneWidth + 16;
    const barsWidth = width - barsLeft - 16;
    const barsTop = isNarrow ? sceneHeight + 24 : 40;
    const slot = Math.min(60, (canvasHeight - barsTop - 12) / bars.length);
    bars.forEach(([label, value, color], i) => {
      const y = barsTop + i * slot;
      const barHeight = slot - 18;
      context.fillStyle = palette.grid;
      context.fillRect(barsLeft, y, barsWidth, barHeight);
      context.fillStyle = color;
      context.fillRect(barsLeft, y, barsWidth * Math.min(1, value / board.totalEnergy), barHeight);
      drawRichText(context, label, barsLeft, y - 4, palette.ink, 10);
      drawRichText(context, `${fmt(value, 3)} J`, barsLeft + barsWidth - 4, y + barHeight - 4, palette.ink, 10, 'right');
    });
    drawRichText(context, 'SPRINGBOARD', 12, 20, palette.muted, 10);
  };

  const control = (label: string, value: number, text: string, min: number, max: number, step: number, set: (next: number) => void) => (
    <SliderControl
      label={label}
      value={value}
      text={text}
      min={min}
      max={max}
      step={step}
      onChange={(next) => {
        set(next);
        reset();
      }}
    />
  );

  return (
    <div>
      <SimulationCanvas
        label="A person standing on a board held up by several identical springs, released so the stored energy lifts them, with energy bars"
        height={{ wide: 420, narrow: 560 }}
        isPaused={!flight.current.isRunning}
        onDraw={draw}
        onAdvance={(seconds) => advanceFlight(flight.current, latest.current, seconds * TIME_SCALE)}
        onReadout={() => tick((count) => count + 1)}
      />
      <ControlBar>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        {control('Number of springs, n', springs, String(springs), 1, 8, 1, setSprings)}
        {control('Spring constant of each, k', stiffness, `${stiffness} N m⁻¹`, 1000, 10000, 500, setStiffness)}
        {control('Mass of the person, m', mass, `${mass} kg`, 40, 100, 5, setMass)}
        {control('Pushed down further by', extra, `${fixed(extra, 2)} m`, 0, 0.3, 0.01, setExtra)}
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
          <Button variant="contained" disabled={!leavesBoard} onClick={release}>
            Release
          </Button>
          <Button variant="outlined" onClick={reset}>
            Reset
          </Button>
        </div>
        <Readout>
          Compression when standing, <MathText>{'$x = \\dfrac{mg}{nk}$'}</MathText> <strong>{fmt(restCompression * 100)} cm</strong> · Compression used, x <strong>{fmt(compression * 100)} cm</strong> · <MathText>{'$E_{p}$'}</MathText> per spring{' '}
          <strong>{fmt(energyPerSpring)} J</strong> · Total <MathText>{'$E_{p}$'}</MathText> <strong>{fmt(totalEnergy)} J</strong> · Height risen, h <strong>{leavesBoard ? `${fmt(height)} m` : 'does not leave the board'}</strong>
        </Readout>
        <Typography role="status" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>
            {leavesBoard
              ? `Working: total $E_{p} = n \\times \\tfrac{1}{2}kx^{2} = ${springs} \\times \\tfrac{1}{2} \\times ${stiffness} \\times ${fmt(compression)}^{2} = ${fmt(totalEnergy)}$ J, and this becomes $mgh$, so $h = \\dfrac{${fmt(totalEnergy)}}{${mass} \\times 9.8} = ${fmt(height)}$ m.`
              : 'The stored energy is not enough to lift the person off the board. Push down further: the compression must be more than twice the standing compression.'}
          </MathText>
        </Typography>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{'Common mistake: working out $\\tfrac{1}{2}kx^{2}$ for one spring and forgetting to multiply by $n$. Every spring stores that energy, and the weight is shared so $mg = nkx$, not $kx$.'}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
