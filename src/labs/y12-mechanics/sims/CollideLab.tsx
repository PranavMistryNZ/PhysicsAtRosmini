import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { isGuessOnTarget, solveCollision, type CollisionSettings, type CollisionType } from './collideMaths';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { drawArrowLabel, EXAM_INK, examArrow, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { signed } from './signed';

type Phase = 'ready' | 'run' | 'done';
type Run = { phase: Phase; xa: number; xb: number; ca: number; cb: number; hit: boolean; t: number; after: number };

const RAIL_METRES = 14;
const START_A = 4;
const START_B = 9.5;
const MAX_RUN_S = 14;
const AFTER_HIT_S = 3;
const EDGE = 20;
const DEFAULT_SETTINGS: CollisionSettings = { mA: 2, vA: 3, mB: 3, vB: 0 };
/** Room kept beyond the longest momentum vector for its label, with and without the symbol. */
const LABEL_ROOM = 165;
const NARROW_LABEL_ROOM = 95;
const KINDS = [
  ['stick', 'Dock (stick together)'],
  ['elastic', 'Elastic bounce'],
] as const;

const width = (mass: number) => 0.5 + 0.16 * mass;
const newRun = (settings: CollisionSettings, phase: Phase): Run => ({ phase, xa: START_A, xb: START_B, ca: settings.vA, cb: settings.vB, hit: false, t: 0, after: 0 });

export const CollideLab = () => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [type, setType] = useState<CollisionType>('stick');
  const [phase, setPhase] = useState<Phase>('ready');
  const [showGuess, setShowGuess] = useState(false);
  const [guessText, setGuessText] = useState('');
  const [guess, setGuess] = useState<number>();
  const [isTeaching, setIsTeaching] = useState(true);
  const [verdict, setVerdict] = useState('');
  const run = useRef(newRun(DEFAULT_SETTINGS, 'ready'));
  const result = solveCollision(settings, type);
  const isDone = phase === 'done';

  const reset = (nextSettings: CollisionSettings) => {
    run.current = newRun(nextSettings, 'ready');
    setPhase('ready');
    setVerdict('');
  };

  const start = (nextGuess?: number) => {
    run.current = newRun(settings, 'run');
    setGuess(nextGuess);
    setPhase('run');
  };

  const change = (patch: Partial<CollisionSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    reset(next);
  };

  const lockIn = () => {
    const value = parseFloat(guessText);
    if (!isFinite(value)) {
      setVerdict("Type A's velocity after the collision first (use a minus sign for left).");
      return;
    }
    setVerdict(`Prediction locked: ${signed(value, 2, true)} m s⁻¹.`);
    start(value);
  };

  const advance = (dt: number) => {
    const state = run.current;
    if (state.phase !== 'run') return;

    state.t += dt;
    state.xa += state.ca * dt;
    state.xb += state.cb * dt;
    const halfWidths = (width(result.mA) + width(result.mB)) / 2;
    if (!state.hit && result.meets && state.xb - state.xa - halfWidths <= 0) {
      const overlap = halfWidths - (state.xb - state.xa);
      state.hit = true;
      state.xa -= overlap / 2;
      state.xb += overlap / 2;
      state.ca = result.fa;
      state.cb = result.fb;
    }
    if (state.hit) state.after += dt;

    const isOffRail = (position: number) => position < -2 || position > RAIL_METRES + 2;
    if (state.after > AFTER_HIT_S || state.t > MAX_RUN_S || (isOffRail(state.xa) && isOffRail(state.xb))) {
      state.phase = 'done';
      setPhase('done');
      if (guess !== undefined) {
        setVerdict(
          isGuessOnTarget(guess, result.fa)
            ? `Docked on target: A's velocity after is ${signed(result.fa, 2, true)} m s⁻¹.`
            : `A's velocity after is ${signed(result.fa, 2, true)} m s⁻¹, not ${signed(guess, 2, true)}. Write total momentum before = total momentum after, with signs.`,
        );
        setGuess(undefined);
      }
    }
  };

  const draw = ({ context, width: w, height: h }: CanvasFrame) => {
    clear(context, w, h);
    const state = run.current;
    const scale = (w - 2 * EDGE) / RAIL_METRES;
    const toX = (metres: number) => EDGE + metres * scale;
    const railY = Math.max(96, Math.round(h * 0.38));
    const arrowScale = Math.min(14, scale * 0.9);

    const colorA = isTeaching ? palette.cyan : EXAM_INK;
    const colorB = isTeaching ? palette.orange : EXAM_INK;
    const labelColor = isTeaching ? palette.muted : EXAM_INK;
    const bodyY = railY - 22;

    line(context, EDGE, railY, w - EDGE, railY, isTeaching ? palette.axis : EXAM_INK, isTeaching ? 3 : STROKE_PX);
    /** An exam velocity arrow from the middle of a body, labelled `v_<name>`; nothing when the body is at rest. */
    const examVelocity = (centreX: number, velocity: number, name: string) => {
      if (velocity === 0) return;
      examArrow(context, centreX, bodyY, centreX + velocity * arrowScale, bodyY);
      drawArrowLabel(context, name, centreX, bodyY, Math.sign(velocity), 0, Math.abs(velocity * arrowScale));
    };
    const trolley = (x: number, mass: number, color: string, tag: string, velocity: number, showVelocity: boolean) => {
      const left = toX(x - width(mass) / 2);
      const wide = width(mass) * scale;
      const centreX = left + wide / 2;
      context.fillStyle = color;
      context.strokeStyle = EXAM_INK;
      context.lineWidth = STROKE_PX;
      if (isTeaching) context.fillRect(left, railY - 34, wide, 24);
      else context.strokeRect(left, railY - 34, wide, 24);
      drawRichText(context, tag, centreX, railY - 16, isTeaching ? palette.background : EXAM_INK, 12, 'center');
      drawRichText(context, `${mass.toFixed(1)} kg`, centreX, railY + 24, labelColor, 10, 'center');
      if (!showVelocity) return;
      if (!isTeaching) return examVelocity(centreX, velocity, `v_${tag}`);
      arrow(context, centreX, railY - 62, centreX + velocity * arrowScale, railY - 62, color, 3, 9);
      drawRichText(context, `${signed(velocity, 1, true)} m s⁻¹`, centreX, railY - 72, palette.muted, 11, 'center');
    };
    const isJoined = state.hit && type === 'stick';
    trolley(state.xa, result.mA, colorA, 'A', state.ca, !isJoined);
    trolley(state.xb, result.mB, colorB, 'B', state.cb, !isJoined);
    if (isJoined) {
      const middle = (toX(state.xa - width(result.mA) / 2) + toX(state.xb + width(result.mB) / 2)) / 2;
      if (isTeaching) {
        arrow(context, middle, railY - 62, middle + state.ca * arrowScale, railY - 62, palette.ink, 3, 9);
        drawRichText(context, `joined ${signed(state.ca, 1, true)} m s⁻¹`, middle, railY - 72, palette.muted, 11, 'center');
      } else examVelocity(middle, state.ca, 'v');
    }

    const first = result.mA * result.vA;
    const second = result.mB * result.vB;
    const afterA = result.mA * result.fa;
    const afterB = result.mB * result.fb;
    const biggest = Math.max(5, Math.abs(first) + Math.abs(second), Math.abs(afterA) + Math.abs(afterB));
    const middleX = w / 2;
    const isNarrow = w < NARROW_WIDTH_PX;
    const barScale = (w / 2 - (isNarrow ? NARROW_LABEL_ROOM : LABEL_ROOM)) / biggest;
    const top = railY + 44;
    drawRichText(context, 'MOMENTUM VECTORS · p_B drawn nose to tail after p_A', EDGE, top - 8, labelColor, 10);
    line(context, middleX, top, middleX, h - 14, isTeaching ? palette.axis : EXAM_INK, isTeaching ? 1 : STROKE_PX);
    const momentum = (value: number) => `${signed(value, 1, true)} kg m s⁻¹`;
    /** A momentum arrow from `from` to `to` (in kg m s⁻¹ along the rail), labelled at its middle, `labelY` from its line. */
    const vector = (from: number, to: number, y: number, labelY: number, text: string, color: string) => {
      if (Math.abs(to - from) < 1e-9) return;
      const [fromX, toX] = [middleX + from * barScale, middleX + to * barScale];
      if (isTeaching) arrow(context, fromX, y, toX, y, color, 4, 12);
      else examArrow(context, fromX, y, toX, y);
      drawRichText(context, text, (fromX + toX) / 2, y + labelY, color, 11, 'center');
    };
    const row = (y: number, a: number, b: number, label: string, show: boolean) => {
      drawRichText(context, label, EDGE, y + 4, labelColor, 11);
      if (!show) return drawRichText(context, '?', middleX + 10, y + 13, labelColor, 13);
      const name = (symbol: string) => (isNarrow ? '' : `${symbol} = `);
      vector(0, a, y, -8, `${name('p_A')}${momentum(a)}`, colorA);
      vector(a, a + b, y, 18, `${name('p_B')}${momentum(b)}`, colorB);

      const total = middleX + (a + b) * barScale;
      const isRightward = a + b >= 0;
      line(context, total, y - 10, total, y + 10, palette.ink, 2);
      drawRichText(context, `${isNarrow ? 'total ' : 'total p = '}${momentum(a + b)}`, total + (isRightward ? 6 : -6), y + 32, palette.ink, 11, isRightward ? 'left' : 'right');
    };
    const rowGap = Math.min(64, (h - top - 20) / 2);
    row(top + 18, first, second, 'BEFORE', true);
    row(top + 18 + rowGap, afterA, afterB, 'AFTER', state.phase === 'done');
  };

  const joinedNote = () => {
    const lost = result.ekBefore - result.ekAfter;
    const percent = result.ekBefore > 0 ? (100 * lost) / result.ekBefore : 0;

    return `Total momentum is ${signed(result.pBefore, 1, true)} kg m s⁻¹ before and after: conserved. Kinetic energy fell from ${fmt(result.ekBefore)} J to ${fmt(result.ekAfter)} J, so ${percent.toFixed(2)}% was transformed into heat, sound and deformation. This is an inelastic collision.`;
  };
  const elasticNote = `Momentum (${signed(result.pBefore, 1, true)} kg m s⁻¹) and kinetic energy (${fmt(result.ekBefore)} J) are both the same before and after: an elastic collision.${
    Math.abs(result.mA - result.mB) < 1e-9 ? ' With equal masses, the craft simply swap velocities.' : ''
  }`;
  let note = 'Total momentum before the collision is shown. Predict the velocities after, then press RUN.';
  if (!result.meets) note = "These craft never meet: A has to be moving to the right faster than B. Increase A's velocity or make B's velocity smaller or negative.";
  else if (isDone) note = type === 'stick' ? joinedNote() : elasticNote;

  const momentumBefore = `$p_{\\text{before}} =m_{A}v_{A} + m_{B}v_{B} = ${result.mA}(${signed(result.vA, 1)}) + ${result.mB}(${signed(result.vB, 1)}) = ${signed(result.pBefore, 1)}\\,\\mathrm{kg\\,m\\,s^{-1}}$`;
  const momentumAfter = `$p_{\\text{after}} =${result.mA}(${signed(result.fa, 2)}) + ${result.mB}(${signed(result.fb, 2)}) = ${signed(result.pAfter, 1)}\\,\\mathrm{kg\\,m\\,s^{-1}}$`;
  const energyCheck = `$E_{k} = \\tfrac{1}{2}mv^{2}$: before ${fmt(result.ekBefore)} J, after ${fmt(result.ekAfter)} J`;
  const working = `Working: ${momentumBefore}${isDone ? `, ${momentumAfter}. ${energyCheck}.` : '.'}`;

  const status = phase === 'ready' ? 'READY' : phase === 'run' ? 'RUNNING' : 'COMPLETE';
  const after = (text: string) => (isDone ? text : '?');

  return (
    <div>
      <SegmentedControl label="Collision type" value={type} options={KINDS} onChange={(next) => { setType(next); reset(settings); }} />
      <SimulationCanvas
        label="Two craft colliding on a rail with momentum vectors"
        height={{ wide: 360, narrow: 300 }}
        isPaused={phase !== 'run'}
        onDraw={draw}
        onAdvance={advance}
      />
      <ControlBar>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>{status}</Typography>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <SliderControl label="Mass of A" value={settings.mA} text={`${settings.mA.toFixed(1)} kg`} min={0.5} max={5} step={0.5} onChange={(mA) => change({ mA })} />
        <SliderControl label="Velocity of A" value={settings.vA} text={`${signed(settings.vA, 1, true)} m s⁻¹`} min={-4} max={6} step={0.5} onChange={(vA) => change({ vA })} />
        <SliderControl label="Mass of B" value={settings.mB} text={`${settings.mB.toFixed(1)} kg`} min={0.5} max={5} step={0.5} onChange={(mB) => change({ mB })} />
        <SliderControl label="Velocity of B" value={settings.vB} text={`${signed(settings.vB, 1, true)} m s⁻¹`} min={-6} max={4} step={0.5} onChange={(vB) => change({ vB })} />
        <Button size="small" variant="contained" onClick={() => { setVerdict(''); start(); }}>
          RUN
        </Button>
        <Button size="small" variant="outlined" onClick={() => setShowGuess((current) => !current)}>
          Predict first
        </Button>
        {showGuess && (
          <div>
            <TextField
              size="small"
              type="number"
              label="Velocity of A after (m s⁻¹, with sign):"
              value={guessText}
              slotProps={{ htmlInput: { step: 0.1, inputMode: 'decimal' } }}
              onChange={(event) => setGuessText(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && lockIn()}
            />
            <Button size="small" variant="contained" onClick={lockIn}>
              PREDICT &amp; RUN
            </Button>
          </div>
        )}
        {verdict && (
          <Readout role="status" aria-live="polite">
            {verdict}
          </Readout>
        )}
        <Readout>
          Total p before <strong>{signed(result.pBefore, 1, true)} kg m s⁻¹</strong> · Total p after <strong>{after(`${signed(result.pAfter, 1, true)} kg m s⁻¹`)}</strong> · v<sub>A</sub> after{' '}
          <strong>{after(`${signed(result.fa, 2, true)} m s⁻¹`)}</strong> · v<sub>B</sub> after <strong>{after(`${signed(result.fb, 2, true)} m s⁻¹`)}</strong> · E<sub>k</sub> before{' '}
          <strong>{fmt(result.ekBefore)} J</strong> · E<sub>k</sub> after <strong>{after(`${fmt(result.ekAfter)} J`)}</strong>
        </Readout>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 13 }}>{note}</Typography>
        <Typography role="status" component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{working}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
