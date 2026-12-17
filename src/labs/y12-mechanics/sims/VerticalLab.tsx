import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { NARROW_WIDTH_PX, SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { EXAM_INK, examArrow, LABEL_GAP_PX, LABEL_TEXT_PX, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { clamp, signed } from './signed';
import {
  airAccelerationTeX,
  AIR_K,
  challengeAnswer,
  challengeQuestion,
  CHALLENGES,
  EGG_MASS,
  gravityTeX,
  HEAVY_MASS,
  isWithinTolerance,
  LIGHT_MASS,
  sampleAt,
  simulate,
  UNITS,
  WORKINGS,
  type ChallengeKind,
  type Flight,
} from './verticalMaths';

const PLANETS = [
  [9.8, 'Earth'],
  [1.6, 'Moon'],
  [3.7, 'Mars'],
  [24.8, 'Jupiter'],
] as const;
const PLANET_OPTIONS = PLANETS.map(([value, label]) => [String(value), label] as const);
const HEIGHT_MAX = 60;
const HEIGHT_DRAG_RADIUS = 28;
const RESET_RADIUS = 34;
const SLOW_RATE = 0.3;
const CHALLENGE_MIN_HEIGHT = 8;
const CHALLENGE_HEIGHT_RANGE = 48;

type Verdict = { readonly tone: 'info' | 'ok' | 'bad'; readonly text: string; readonly lead?: string; readonly working?: string };
type Scene = { readonly top: number; readonly bot: number; readonly yMax: number; readonly eggX: number; readonly eggY: number; readonly releaseX: number; readonly releaseY: number };
type Drag = { readonly startX: number; readonly startY: number; readonly isResetTarget: boolean; readonly isEgg: boolean; moved: boolean };

const tex = (source: string) => `$${source}$`;

export const VerticalLab = () => {
  const [g, setG] = useState(9.8);
  const [height, setHeight] = useState(20);
  const [speed, setSpeed] = useState(0);
  const [mass, setMass] = useState(0.5);
  const [hasAir, setHasAir] = useState(false);
  const [isCompare, setIsCompare] = useState(false);
  const [hasStrobe, setHasStrobe] = useState(true);
  const [isSlow, setIsSlow] = useState(false);
  const [isTeaching, setIsTeaching] = useState(true);
  const [breakSpeed, setBreakSpeed] = useState(5);
  const [isChallenge, setIsChallenge] = useState(false);
  const [kind, setKind] = useState<ChallengeKind>('time');
  const [guessText, setGuessText] = useState('');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [shownTime, setShownTime] = useState(0);
  const time = useRef(0);
  const guess = useRef<{ x: number; kind: ChallengeKind } | null>(null);
  const challengeHeight = useRef<number | null>(null);
  const scene = useRef<Scene | null>(null);
  const drag = useRef<Drag | null>(null);

  const flights = useMemo<readonly Flight[]>(() => {
    const masses = isCompare ? [HEAVY_MASS, LIGHT_MASS] : [hasAir ? mass : 1];

    return masses.map((each) => simulate({ g, height, speed, mass: each, hasAir }));
  }, [g, height, speed, mass, hasAir, isCompare]);
  const main = flights[0] as Flight;
  const longest = Math.max(...flights.map((flight) => flight.T));
  const rate = Math.max(1, longest / 6) * (isSlow ? SLOW_RATE : 1);
  const energyMass = isCompare ? HEAVY_MASS : hasAir ? mass : EGG_MASS;
  const tone = (color: string) => (isTeaching ? color : EXAM_INK);
  const weight = (teachingPx: number) => (isTeaching ? teachingPx : STROKE_PX);
  const heightLocked = isChallenge && kind === 'height';
  const isHidden = isChallenge && shownTime < main.T;

  const reset = () => {
    time.current = 0;
    setShownTime(0);
    setIsRunning(false);
  };

  const change = (apply: () => void) => {
    apply();
    reset();
  };

  const go = () => {
    reset();
    if (main.T <= 0) {
      setVerdict({ tone: 'info', text: "It starts on the ground moving down, so there's nothing to see. Raise the starting height or throw it upwards." });
      return;
    }
    setIsRunning(true);
  };

  const release = () => {
    guess.current = null;
    setVerdict(null);
    go();
  };

  const lock = () => {
    const value = Number(guessText);
    if (!guessText.trim() || !Number.isFinite(value) || value < 0) {
      setVerdict({ tone: 'info', text: 'Enter a valid prediction first.' });
      return;
    }
    guess.current = { x: value, kind };
    setVerdict({ tone: 'info', text: `Prediction locked: ${value} ${UNITS[kind]}.` });
    go();
  };

  const setChallenge = (on: boolean, next: ChallengeKind) => {
    setIsChallenge(on);
    setKind(next);
    if (on) {
      setHasAir(false);
      setIsCompare(false);
      setSpeed(0);
      if (next === 'height') {
        challengeHeight.current ??= CHALLENGE_MIN_HEIGHT + Math.floor(Math.random() * CHALLENGE_HEIGHT_RANGE);
        setHeight(challengeHeight.current);
      }
    } else challengeHeight.current = null;
    setGuessText('');
    setVerdict(null);
    reset();
  };

  const finish = () => {
    const locked = guess.current;
    if (!locked) return;
    const correct = challengeAnswer(locked.kind, main, g, height);
    const isRight = isWithinTolerance(locked.x, correct);
    setVerdict({
      tone: isRight ? 'ok' : 'bad',
      lead: isRight ? 'Correct!' : 'Not quite.',
      text: ` Answer: ${correct.toFixed(2)} ${UNITS[locked.kind]}. ${isRight ? 'Within 5% tolerance.' : 'Try calculating before the next drop.'}`,
      working: WORKINGS[locked.kind],
    });
    guess.current = null;
  };

  const advance = (dt: number) => {
    time.current = Math.min(longest, time.current + dt * rate);
    if (time.current >= longest) {
      setIsRunning(false);
      setShownTime(time.current);
      finish();
    }
  };

  const draw = ({ context, width, height: canvasHeight }: CanvasFrame) => {
    clear(context, width, canvasHeight);
    const t = time.current;
    const isNarrow = width < NARROW_WIDTH_PX;
    const sceneW = isNarrow ? width : width * 0.42;
    const sceneH = isNarrow ? canvasHeight * 0.5 : canvasHeight;
    const yMax = Math.max(5, ...flights.map((flight) => flight.top.y)) * 1.1;
    const top = 44;
    const bot = sceneH - 30;
    const toY = (y: number) => bot - (y / yMax) * (bot - top);
    const started = isRunning || t > 0;

    if (isTeaching) {
      context.fillStyle = palette.grid;
      context.fillRect(0, bot, sceneW, sceneH - bot);
    }
    line(context, 0, bot, sceneW, bot, tone(palette.axis), weight(2));
    const step = nice(yMax / 6);
    for (let y = 0; y <= yMax; y += step) {
      line(context, 40, toY(y), 48, toY(y), tone(palette.axis), 1);
      drawRichText(context, `${fmt(y, 2)} m`, 36, toY(y) + 4, tone(palette.muted), 10, 'right');
    }
    line(context, 48, top, 48, bot, tone(palette.axis), 1);

    const xs = flights.length > 1 ? [sceneW * 0.52, sceneW * 0.78] : [sceneW * 0.62];
    const firstX = xs[0] ?? sceneW * 0.62;
    const edge = firstX - 26;
    if (height > 0) {
      const topY = toY(height);
      context.fillStyle = palette.grid;
      context.strokeStyle = tone(palette.axis);
      context.lineWidth = STROKE_PX;
      context.beginPath();
      context.moveTo(56, bot);
      context.lineTo(56, topY);
      context.lineTo(edge, topY);
      context.lineTo(edge - 5, topY + (bot - topY) * 0.3);
      context.lineTo(edge + 1, topY + (bot - topY) * 0.6);
      context.lineTo(edge - 4, bot);
      context.closePath();
      if (isTeaching) context.fill();
      context.stroke();
    }

    const eggRadius = flights.length > 1 ? 11 : 10;
    const eggPoint = sampleAt(main, t);
    scene.current = { top, bot, yMax, eggX: firstX, eggY: toY(eggPoint.y) - eggRadius, releaseX: firstX, releaseY: toY(height) - eggRadius };
    if (!started) drawRichText(context, heightLocked ? 'CLICK EGG TO RELEASE' : 'DRAG EGG / RULER · CLICK EGG TO DROP', 55, top - 16, tone(palette.muted), 10);
    else {
      context.save();
      context.strokeStyle = tone(palette.cyan);
      context.globalAlpha = 0.8;
      context.setLineDash([4, 4]);
      context.beginPath();
      context.arc(firstX, scene.current.releaseY, 23, 0, Math.PI * 2);
      context.stroke();
      context.restore();
      drawRichText(context, 'CLICK TO RESET', firstX + 28, Math.max(top + 10, scene.current.releaseY + 4), tone(palette.cyan), 10);
    }

    const colours = [tone(palette.cyan), tone(palette.pink)];
    flights.forEach((flight, index) => {
      const x = xs[index] ?? firstX;
      const colour = colours[index] ?? tone(palette.cyan);
      if (isTeaching && hasStrobe && t > 0) {
        const strobeStep = nice(Math.max(longest, 0.5) / 10) / 2;
        for (let at = 0; at <= Math.min(t, flight.T) + 1e-9; at += strobeStep) {
          context.globalAlpha = 0.28;
          context.fillStyle = colour;
          context.beginPath();
          context.arc(x, toY(sampleAt(flight, at).y), 7, 0, Math.PI * 2);
          context.fill();
          context.globalAlpha = 1;
        }
      }
      const point = sampleAt(flight, t);
      const radius = flights.length > 1 ? (index ? 7 : 11) : 10;
      const hasLanded = t >= flight.T && t > 0;
      const isSplat = Math.abs(flight.land) >= breakSpeed;
      context.fillStyle = '#f5e6c8';
      context.strokeStyle = tone(palette.muted);
      context.lineWidth = STROKE_PX;
      context.beginPath();
      if (hasLanded && isSplat) context.ellipse(x, bot - 3, radius * 1.8, 4, 0, 0, Math.PI * 2);
      else context.ellipse(x, (hasLanded ? bot : toY(point.y)) - radius, radius * 0.85, radius * 1.14, 0, 0, Math.PI * 2);
      if (isTeaching) context.fill();
      context.stroke();
      if (hasLanded && isTeaching) drawRichText(context, isSplat ? 'SPLAT!' : 'CRACK!', x, Math.max(25, bot - 38), isSplat ? palette.orange : palette.cyan, 16, 'center');
      const eggY = toY(point.y) - radius;
      const hasVelocity = !hasLanded && Math.abs(point.v) > 0.05;
      const hasAcceleration = !hasLanded && Math.abs(point.a) > 0.05;
      const velocityLength = Math.sign(point.v) * Math.min(80, 8 + Math.abs(point.v) * 3);
      const accelerationLength = Math.sign(point.a) * Math.min(70, 10 + Math.abs(point.a) * 2.4);
      if (isTeaching) {
        if (hasVelocity) arrow(context, x - 18, eggY, x - 18, eggY - velocityLength, palette.cyan, 2.5, 8);
        if (hasAcceleration) {
          const ax = x + 23;
          arrow(context, ax, eggY, ax, eggY - accelerationLength, palette.orange, 2.5, 8);
          drawRichText(context, `a = ${signed(point.a, 2, true)} m s⁻²`, ax + 10, clamp((eggY + eggY - accelerationLength) / 2, top + 15, bot - 12), palette.orange, 11);
        }
      } else {
        const leftEdge = x - radius * 0.85;
        const rightEdge = x + radius * 0.85;
        if (hasVelocity) {
          examArrow(context, leftEdge, eggY, leftEdge, eggY - velocityLength);
          drawRichText(context, 'v', leftEdge - LABEL_GAP_PX, eggY - velocityLength / 2 + LABEL_TEXT_PX / 3, EXAM_INK, LABEL_TEXT_PX, 'right');
        }
        if (hasAcceleration) {
          examArrow(context, rightEdge, eggY, rightEdge, eggY - accelerationLength);
          drawRichText(context, 'a', rightEdge + LABEL_GAP_PX, eggY - accelerationLength / 2 + LABEL_TEXT_PX / 3, EXAM_INK, LABEL_TEXT_PX);
        }
      }
      if (flights.length > 1) drawRichText(context, index ? '0.1 kg' : '5 kg', x, bot + 18, colour, 11, 'center');
    });
    if (isTeaching) {
      drawRichText(context, 'v', firstX - 26, top + 12, palette.cyan, 11, 'right');
      drawRichText(context, 'a', firstX + 26, top + 12, palette.orange, 11);
    }

    const gx0 = isNarrow ? 52 : sceneW + 60;
    const gx1 = width - 14;
    const gy0 = isNarrow ? sceneH + 28 : 28;
    const gH = ((isNarrow ? canvasHeight - sceneH - 38 : canvasHeight - 38) - 90) / 3;
    const tMax = Math.max(longest, 0.5);
    const toX = (at: number) => gx0 + (at / tMax) * (gx1 - gx0);
    const graphs = [
      ['height (m)', 'y'],
      ['v (m s⁻¹, + up)', 'v'],
      ['a (m s⁻², + up)', 'a'],
    ] as const;
    graphs.forEach(([label, key], index) => {
      const y0 = gy0 + index * (gH + 30);
      const y1 = y0 + gH;
      const values = flights.flatMap((flight) => flight.pts.map((p) => p[key]));
      let low = Math.min(0, ...values);
      let high = Math.max(0, ...values);
      if (high - low < 1) {
        high += 0.5;
        low -= 0.5;
      }
      const pad = (high - low) * 0.1;
      low -= pad;
      high += pad;
      const toG = (value: number) => y1 - ((value - low) / (high - low)) * (y1 - y0);
      if (isTeaching) {
        context.strokeStyle = palette.grid;
        context.lineWidth = 1;
        context.strokeRect(gx0, y0, gx1 - gx0, gH);
      } else line(context, gx0, y0, gx0, y1, EXAM_INK, STROKE_PX);
      line(context, gx0, toG(0), gx1, toG(0), tone(palette.axis), 1);
      drawRichText(context, label, gx1 - 6, y0 - 9, palette.ink, 11, 'right');
      drawRichText(context, '0', gx0 - 5, toG(0) + 4, tone(palette.muted), 9, 'right');
      if (toG(0) - y0 > 18) drawRichText(context, fmt(high - pad, 2), gx0 - 5, y0 + 10, tone(palette.muted), 9, 'right');
      if (y1 - toG(0) > 18) drawRichText(context, fmt(low + pad, 2), gx0 - 5, y1, tone(palette.muted), 9, 'right');
      flights.forEach((flight, flightIndex) => {
        context.strokeStyle = colours[flightIndex] ?? tone(palette.cyan);
        context.lineWidth = weight(2.5);
        context.setLineDash(!isTeaching && flightIndex ? [6, 4] : []);
        context.beginPath();
        let isFirst = true;
        for (const p of flight.pts) {
          if (p.t > t) break;
          if (isFirst) context.moveTo(toX(p.t), toG(p[key]));
          else context.lineTo(toX(p.t), toG(p[key]));
          isFirst = false;
        }
        if (t > 0) {
          const q = sampleAt(flight, Math.min(t, flight.T));
          context.lineTo(toX(q.t), toG(q[key]));
        }
        context.stroke();
        context.setLineDash([]);
      });
      if (index === 2) drawRichText(context, `${fmt(tMax, 2)} s`, gx1, y1 + 14, tone(palette.muted), 10, 'right');
    });
  };

  const pointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();

    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const heightFrom = (y: number) => {
    const current = scene.current;
    if (!current || heightLocked) return;
    const next = clamp(Math.round(((current.bot - y) / (current.bot - current.top)) * current.yMax), 0, HEIGHT_MAX);
    if (next !== height) change(() => setHeight(next));
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const current = scene.current;
    if (!current || !event.isPrimary) return;
    const q = pointer(event);
    if (isRunning || time.current > 0) {
      if (Math.hypot(q.x - current.releaseX, q.y - current.releaseY) >= RESET_RADIUS) return;
      drag.current = { startX: q.x, startY: q.y, isResetTarget: true, isEgg: false, moved: false };
      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }
    const isEgg = Math.hypot(q.x - current.eggX, q.y - current.eggY) < HEIGHT_DRAG_RADIUS;
    const isRuler = q.x >= 16 && q.x <= 105 && q.y >= current.top - 15 && q.y <= current.bot + 10;
    if ((!isEgg && !isRuler) || (heightLocked && !isEgg)) return;
    drag.current = { startX: q.x, startY: q.y, isResetTarget: false, isEgg, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (!isEgg) heightFrom(q.y);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const active = drag.current;
    if (!active) return;
    const q = pointer(event);
    if (Math.hypot(q.x - active.startX, q.y - active.startY) > 7) active.moved = true;
    if (active.moved && !active.isResetTarget) heightFrom(q.y);
  };

  const onPointerUp = () => {
    const active = drag.current;
    drag.current = null;
    if (!active || active.moved) return;
    if (active.isResetTarget) reset();
    else if (active.isEgg) {
      if (isChallenge && guessText.trim()) lock();
      else if (isChallenge) setVerdict({ tone: 'info', text: 'Enter your prediction, then click the egg or press LOCK IN & DROP.' });
      else release();
    }
  };

  const now = sampleAt(main, shownTime);
  const isStopped = !isRunning && shownTime === 0;
  const impact = Math.abs(main.land);
  const hudText = isRunning ? `t = ${shownTime.toFixed(2)} s${rate > 1.05 ? ` · ×${fmt(rate, 2)} speed` : ''}` : shownTime > 0 ? `${impact >= breakSpeed ? 'SPLAT' : 'CRACK'} · impact ${fmt(impact, 2)} m s⁻¹` : 'READY';
  const potential = energyMass * g * Math.max(0, now.y);
  const kinetic = 0.5 * energyMass * now.v * now.v;
  const total = energyMass * g * height + 0.5 * energyMass * speed * speed;
  const lost = Math.max(0, total - potential - kinetic);
  const share = (part: number) => `${(100 * part) / Math.max(total, 1e-9)}%`;
  const who = isCompare ? 'the 5 kg ball' : hasAir ? `the ${fmt(energyMass, 2)} kg ball` : 'a 0.060 kg egg';
  const terminal = main.terminalSpeed ?? 0;

  const note = () => {
    if (flights.length > 1) {
      return hasAir
        ? "Same size and shape, so the same air resistance at a given speed, but the light ball's weight is much smaller, so air resistance balances it sooner: it reaches a lower terminal velocity and lands later."
        : 'No air resistance: both accelerate at g and land together, whatever their masses. Astronaut David Scott showed this on the Moon in 1971 with a hammer and a feather.';
    }
    if (isStopped) {
      return hasAir
        ? `Air resistance is on. Terminal velocity for this ball: ${fmt(terminal)} m s⁻¹. Release it and watch the acceleration shrink.`
        : `With ${tex(`g = ${g.toFixed(1)}\\,\\mathrm{m\\,s^{-2}}`)}, the velocity changes by ${g.toFixed(1)} m s⁻¹ every second. ${isChallenge ? 'Choose a challenge, lock your answer and drop the egg.' : 'Press RELEASE and watch the graphs.'}`;
    }
    if (hasAir) {
      if (Math.abs(now.v) > 0.97 * terminal) return 'Air resistance now almost equals the weight: the net force is nearly zero, so the ball falls at an almost steady terminal velocity.';

      return now.v > 0 ? 'Going up: weight and air resistance both act downwards, so it slows down faster than g.' : 'Falling: air resistance acts upwards against the weight, so the acceleration is less than g and keeps shrinking.';
    }
    if (now.v > 0.05) return `Rising: the velocity is upwards but the acceleration is downwards, so it slows by ${g.toFixed(1)} m s⁻¹ every second.`;
    if (Math.abs(now.v) <= 0.15 && speed > 0 && shownTime > 0 && shownTime < main.T) return `At the top: ${tex('v = 0')} for an instant, but ${tex('a')} is still ${g.toFixed(1)} m s⁻² downwards.`;

    return `Falling: velocity and acceleration both point down, so it speeds up by ${g.toFixed(1)} m s⁻¹ every second. Look at the strobe positions: the gaps grow as it speeds up.`;
  };

  const working = gravityTeX(g, speed, shownTime, energyMass, height - Math.max(0, now.y), isHidden);
  const equations = hasAir ? [airAccelerationTeX(isCompare ? HEAVY_MASS : mass, g, now.v, now.a), `\\text{Terminal velocity when } F_{\\text{air}} = mg:\\quad v_{T} = \\sqrt{\\dfrac{mg}{k}} = \\mathbf{${fmt(terminal)}\\,\\mathrm{m\\,s^{-1}}}`] : [working.a, working.v, working.d, working.e];
  const equationNote = hasAir
    ? `With air resistance (${tex(`F_{\\text{air}} = kv^{2}`)}, ${tex(`k = ${AIR_K}\\,\\mathrm{kg\\,m^{-1}}`)}) the acceleration changes as the speed changes, so ${tex('v_{f} = v_{i} + at')} and ${tex('d = v_{i}t + \\tfrac{1}{2}at^{2}')} no longer apply. Air resistance always acts against the motion: it adds to gravity on the way up and works against it on the way down.`
    : `Taking up as positive. The acceleration is the same at every moment, on the way up, at the top and on the way down, so the constant-acceleration equations work. ${tex('d')} is the displacement from the starting point.`;
  const gravityValue = String(g);

  return (
    <div>
      {equations.map((equation) => (
        <Typography key={equation} component="div" sx={{ fontSize: 13, overflowX: 'auto' }}>
          <MathText>{tex(equation)}</MathText>
        </Typography>
      ))}
      <Typography component="div" sx={{ fontSize: 13, color: 'text.secondary', mb: 1 }}>
        <MathText>{equationNote}</MathText>
      </Typography>
      <SimulationCanvas
        label="Drag the egg or height ruler vertically to choose release height; click the egg to release it, and click its original position again to reset. Motion graphs are alongside."
        height={{ wide: 480, narrow: 780 }}
        isPaused={!isRunning}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setShownTime(time.current)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
      />
      <ControlBar>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>{hudText}</Typography>
        <SegmentedControl label="Gravity" value={gravityValue} options={PLANET_OPTIONS} onChange={(value) => change(() => setG(Number(value)))} />
        <SliderControl label="Acceleration due to gravity, g" value={g} text={`${g.toFixed(1)} m s⁻²`} min={0.5} max={25} step={0.1} onChange={(next) => change(() => setG(next))} />
        {!heightLocked && <SliderControl label="Starting height above the ground" value={height} text={`${height} m`} min={0} max={HEIGHT_MAX} step={1} onChange={(next) => change(() => setHeight(next))} />}
        {!isChallenge && <SliderControl label="Starting velocity (+ up, − down)" value={speed} text={`${signed(speed, 0, true)} m s⁻¹`} min={-15} max={25} step={1} onChange={(next) => change(() => setSpeed(next))} />}
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant={hasAir ? 'contained' : 'outlined'} aria-pressed={hasAir} onClick={() => change(() => setHasAir((on) => !on))}>Air resistance</Button>
          <Button variant={isCompare ? 'contained' : 'outlined'} aria-pressed={isCompare} onClick={() => change(() => setIsCompare((on) => !on))}>Heavy and light side by side</Button>
          <Button variant={hasStrobe ? 'contained' : 'outlined'} aria-pressed={hasStrobe} onClick={() => change(() => setHasStrobe((on) => !on))}>Strobe positions</Button>
        </div>
        <SliderControl label="Egg impact threshold (illustrative)" value={breakSpeed} text={`${breakSpeed.toFixed(1)} m s⁻¹`} min={2} max={15} step={0.5} onChange={(next) => change(() => setBreakSpeed(next))} />
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 13, color: 'text.secondary' }}>
          At impact speeds below this threshold the egg only cracks; at or above it, the egg splats. This is a classroom model, not a universal egg-breaking speed: shell strength, landing orientation and surface all matter.
        </Typography>
        {hasAir && !isCompare && <SliderControl label="Mass of the ball" value={mass} text={`${mass.toFixed(2)} kg`} min={0.05} max={5} step={0.05} onChange={(next) => change(() => setMass(next))} />}
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={release}>RELEASE</Button>
          <Button variant={isSlow ? 'contained' : 'outlined'} aria-pressed={isSlow} onClick={() => setIsSlow((slow) => !slow)}>Slow motion</Button>
        </div>
        <FormControlLabel sx={{ gridColumn: '1 / -1' }} control={<Checkbox checked={isChallenge} onChange={(event) => setChallenge(event.target.checked, kind)} />} label="Try an egg-drop prediction challenge" />
        {isChallenge && (
          <div style={{ gridColumn: '1 / -1', display: 'grid', gap: 10 }}>
            <TextField select size="small" label="What will you calculate?" value={kind} onChange={(event) => { challengeHeight.current = null; setChallenge(true, event.target.value as ChallengeKind); }}>
              {CHALLENGES.map(([value, label]) => (
                <MenuItem key={value} value={value}>{label}</MenuItem>
              ))}
            </TextField>
            <Typography sx={{ fontSize: 13 }}>{challengeQuestion(kind, g, height)}</Typography>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <TextField size="small" type="number" label="Your answer" value={guessText} slotProps={{ htmlInput: { step: 'any', min: 0, inputMode: 'decimal' } }} onChange={(event) => setGuessText(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && lock()} />
              <span>{UNITS[kind]}</span>
              <Button variant="contained" size="small" onClick={lock}>LOCK IN &amp; DROP</Button>
            </div>
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
              <MathText>{`Challenge assumes a drop from rest with no air resistance. Use ${tex('g = 9.8\\,\\mathrm{m\\,s^{-2}}')} on Earth (or the selected gravity). For energy, the egg has a mass of 0.060 kg.`}</MathText>
            </Typography>
          </div>
        )}
        {verdict && (
          <Typography component="div" role="status" sx={{ gridColumn: '1 / -1', fontSize: 13, color: verdict.tone === 'ok' ? 'success.main' : verdict.tone === 'bad' ? 'error.main' : 'text.secondary' }}>
            {verdict.lead && <strong>{verdict.lead}</strong>}
            {verdict.text}
            {verdict.working && <MathText>{tex(verdict.working)}</MathText>}
          </Typography>
        )}
        <Readout>
          Time <strong>{shownTime.toFixed(2)} s</strong> · Height <strong>{fmt(Math.max(0, now.y), 3)} m</strong> · Velocity (+ up) <strong>{signed(now.v, 1, true)} m s⁻¹</strong> · Acceleration (+ up) <strong>{signed(now.a, 2, true)} m s⁻²</strong> · Highest point{' '}
          <strong>{speed > 0 ? `${fmt(main.top.y, 3)} m at ${main.top.t.toFixed(2)} s` : 'no upward part'}</strong> · Lands at{' '}
          <strong>{main.T > 0 ? (isHidden ? '?' : `${main.T.toFixed(2)} s, ${fmt(impact, 3)} m s⁻¹`) : '–'}</strong>
        </Readout>
        <Readout>
          <MathText>{`Gravitational ${tex('E_{p} = mgh')}`}</MathText> <strong>{isHidden ? '?' : `${fmt(potential, 3)} J`}</strong> · <MathText>{`Kinetic ${tex('E_{k} = \\tfrac{1}{2}mv^{2}')}`}</MathText> <strong>{isHidden ? '?' : `${fmt(kinetic, 3)} J`}</strong>
        </Readout>
        <div aria-hidden="true" style={{ gridColumn: '1 / -1', display: 'flex', height: 10, borderRadius: 5, overflow: 'hidden', background: palette.grid }}>
          <span style={{ width: share(potential), background: palette.cyan }} />
          <span style={{ width: share(kinetic), background: palette.orange }} />
          <span style={{ width: share(lost), background: palette.grey }} />
        </div>
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13, color: 'text.secondary' }}>
          <MathText>
            {isHidden
              ? 'Energy readings are hidden until it lands.'
              : hasAir
                ? `Energy for ${who}: ${tex('E_{p}')} (teal), ${tex('E_{k}')} (orange) and energy transformed to heat by air resistance (grey). Total at release ${fmt(total, 3)} J.`
                : `Energy for ${who}: ${tex('E_{p}')} (teal) + ${tex('E_{k}')} (orange) = ${fmt(total, 3)} J all the way down. Energy is transformed, not lost.`}
          </MathText>
        </Typography>
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{note()}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
