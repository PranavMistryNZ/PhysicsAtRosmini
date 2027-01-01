import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line, plotFrame } from '../../../simulation/drawing';
import { fmt, nice } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { angleArc, dimensionLine, EXAM_INK, examArrow, LABEL_GAP_PX, LABEL_TEXT_PX, rightAngleMark, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { launchOf, markerTimes, ON_TARGET_PERCENT, predictionError, TARGET_TOLERANCE, targetCall, vyAt, xAt, yAt, type Launch, type TargetCall } from './projectileMaths';
import { GRAVITY, signed } from './signed';

type Phase = 'ready' | 'fly' | 'landed';
type Display = 'comp' | 'velocity' | 'force' | 'slow' | 'target';
type Verdict = { readonly kind: 'info' | 'ok' | 'bad'; readonly text: string };
type Geometry = { readonly sx: number; readonly sy: number; readonly ground: number; readonly scale: number };
type Drag = { readonly mode: 'launch' | 'angle' | 'height'; readonly start: { x: number; y: number }; moved: boolean };

const PAD = { left: 82, right: 30, top: 44, bottom: 46 };
const CLIFF_WIDTH = 44;
const HANDLE_RADIUS = 6;
const ANGLE_HANDLE_LENGTH = 29;
const ANGLE_HIT_RADIUS = 19;
const HEIGHT_HANDLE_OFFSET = 58;
const SLOW_FACTOR = 0.35;
const PATH_POINTS = 160;
const DISPLAYS: readonly (readonly [Display, string])[] = [
  ['comp', 'Live velocity arrows'],
  ['velocity', 'Velocity components'],
  ['force', 'Gravitational force'],
  ['slow', 'Slow motion'],
  ['target', 'Target mode'],
];
const GRAPH_PAD = { left: 44, right: 16, top: 14, bottom: 24 };
const TARGET_MARK_WIDTH = 12;
const MIN_TARGET_BAND_PX = 3;
/** Shorter flights cannot be launched, and have no graph axis to draw. */
const MIN_FLIGHT_S = 0.05;
const TARGET_OUTCOMES: Record<TargetCall['kind'], string> = {
  over: 'The ball passes over the target.',
  under: 'The ball passes under the target.',
  hit: 'Hit: the ball reaches the target.',
  short: 'Short: the ball lands before it reaches the target.',
};
const EXAM_BALL_PX = 4;
const EXAM_FORCE_PX = 30;
/** A vertical component shorter than this is drawn as the whole velocity, with no triangle. */
const MIN_COMPONENT_PX = 2;
const two = (value: number) => value.toFixed(2);

/** Exam-style velocity from the object: v_h along the ground, v_v up to the tip of v, nose to tail, with a right-angle square. */
const drawVelocityTriangle = (context: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number) => {
  const tipX = x + dx;
  const tipY = y + dy;
  const middleX = x + dx / 2;
  const middleY = y + dy / 2;
  const isVerticalSmall = Math.abs(dy) < MIN_COMPONENT_PX;
  const isTriangleBelow = dy > 0;

  examArrow(context, x, y, tipX, tipY);
  if (isVerticalSmall) {
    drawRichText(context, 'v', middleX, y - LABEL_GAP_PX, EXAM_INK, LABEL_TEXT_PX, 'center');
    return;
  }

  examArrow(context, x, y, tipX, y);
  examArrow(context, tipX, y, tipX, tipY);
  rightAngleMark(context, tipX, y, -1, 0, 0, Math.sign(dy));
  drawRichText(context, 'v_h', middleX, isTriangleBelow ? y - LABEL_GAP_PX : y + LABEL_GAP_PX + LABEL_TEXT_PX, EXAM_INK, LABEL_TEXT_PX, 'center');
  drawRichText(context, 'v_v', tipX + LABEL_GAP_PX, middleY + LABEL_TEXT_PX / 3, EXAM_INK, LABEL_TEXT_PX);
  drawRichText(context, 'v', middleX - LABEL_GAP_PX, middleY + (isTriangleBelow ? LABEL_TEXT_PX : 0), EXAM_INK, LABEL_TEXT_PX, 'right');
};

const targetWorking = (launch: Launch, call: TargetCall, distance: number, targetHeight: number) => {
  const { vx, vy, height } = launch;
  const timeLine = `Time to reach the target: $t = \\dfrac{x}{v_{x}} = \\dfrac{${two(distance)}}{${two(vx)}} = ${two(call.time)}\\,\\mathrm{s}$.`;
  if (call.kind === 'short') return [timeLine, `The flight lasts only ${two(launch.flight)} s, so the ball is on the ground first.`];

  return [
    timeLine,
    `Height then: $y = d_{0} + v_{iy}t - ${two(GRAVITY / 2)}t^{2} = ${two(height)} + ${two(vy)}(${two(call.time)}) - ${two(GRAVITY / 2)}(${two(call.time)})^{2} = ${two(call.height)}\\,\\mathrm{m}$.`,
    `Compare with the target height ${two(targetHeight)} m: ${TARGET_OUTCOMES[call.kind]}`,
  ];
};

const workedValues = (launch: Launch) => {
  const { speed, height, vy, vx, flight } = launch;
  const angle = Math.round((launch.angle * 180) / Math.PI);

  return [
    `Initial vertical velocity: $v_{iy} = ${two(speed)}\\sin ${two(angle)}^\\circ = ${two(vy)}\\,\\mathrm{m\\,s^{-1}}$.`,
    `Vertical displacement: $\\Delta d_{y} = -${two(height)}\\,\\mathrm{m}$; acceleration: $a_{y} = -${two(GRAVITY)}\\,\\mathrm{m\\,s^{-2}}$.`,
    'Substitute into $d = v_{i}t + \\tfrac{1}{2}at^{2}$:',
    `$-${two(height)} = ${two(vy)}t - ${two(GRAVITY / 2)}t^{2}$`,
    `Using the initial-height equation: $t = \\dfrac{${two(vy)} + \\sqrt{${two(vy)}^{2} + 2 \\times ${two(GRAVITY)} \\times ${two(height)}}}{${two(GRAVITY)}} = ${two(flight)}\\,\\mathrm{s}$.`,
    `Horizontal speed: $v_{ix} = ${two(vx)}\\,\\mathrm{m\\,s^{-1}}$. Range: $d_{x} = ${two(vx)} \\times ${two(flight)} = ${two(vx * flight)}\\,\\mathrm{m}$.`,
  ];
};

const notice = (launch: Launch, phase: Phase, t: number) => {
  const { apexTime, flight, height, vy } = launch;
  if (phase === 'ready') {
    return height > 0 && vy < 0.01
      ? 'Horizontal launch: vy starts at zero, so the fall time depends only on the height. Predict, then launch.'
      : 'Predict the range, then launch. Nine dots will mark the flight, including launch, apex and landing.';
  }
  if (phase === 'fly' && t < apexTime - 0.08) return 'Ascent: vy falls by 9.8 m s⁻¹ every second, while vx is unchanged.';
  if (phase === 'fly') {
    return vy > 0
      ? 'At the apex $v_{y} = 0$, so the water balloon moves with $v_{x}$ only. Gravity still accelerates it downwards.'
      : '$v_{y}$ grows by 9.8 m s⁻¹ downwards every second; $v_{x}$ is unchanged.';
  }
  if (height === 0 && vy > 0) return `Up and down take the same time: ${two(apexTime)} s each. The nine dots include launch, apex and landing; they are evenly timed within each half of the flight.`;

  return `From a height the way down takes longer than the way up: ${two(apexTime)} s up, ${two(flight - apexTime)} s down. The nine dots include launch, apex and landing, with four time intervals on either side of the apex.`;
};

export const ProjectileLab = () => {
  const [angle, setAngle] = useState(40);
  const [speed, setSpeed] = useState(20);
  const [height, setHeight] = useState(0);
  const [targetDistance, setTargetDistance] = useState(15);
  const [targetHeight, setTargetHeight] = useState(3);
  const [displays, setDisplays] = useState<readonly Display[]>(['comp', 'velocity']);
  const [isTeaching, setIsTeaching] = useState(true);
  const [phase, setPhase] = useState<Phase>('ready');
  const [shownTime, setShownTime] = useState(0);
  const [isAsking, setIsAsking] = useState(false);
  const [guessText, setGuessText] = useState('');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const time = useRef(0);
  const guess = useRef<number | null>(null);
  const geometry = useRef<Geometry | null>(null);
  const drag = useRef<Drag | null>(null);
  const launch = launchOf(angle, speed, height);
  const isOn = (display: Display) => displays.includes(display);
  const tone = (color: string) => (isTeaching ? color : EXAM_INK);
  const weight = (teachingPx: number) => (isTeaching ? teachingPx : STROKE_PX);

  const reset = () => {
    time.current = 0;
    setShownTime(0);
    setPhase('ready');
    setVerdict(null);
  };

  const fire = (target: Launch) => {
    if (target.flight < MIN_FLIGHT_S) {
      setVerdict({ kind: 'info', text: 'With no launch height and no upward velocity the ball cannot leave the ground. Raise the angle or the height.' });
      return false;
    }
    time.current = 0;
    setShownTime(0);
    setPhase('fly');
    return true;
  };

  const land = () => {
    setPhase('landed');
    if (guess.current === null) return;
    const error = predictionError(guess.current, launch.range);
    const isOnTarget = error <= ON_TARGET_PERCENT;
    setVerdict({
      kind: isOnTarget ? 'ok' : 'bad',
      text: isOnTarget
        ? `On target: the range was ${fmt(launch.range)} m and you were within ${fmt(error, 2)}%.`
        : `The range was ${fmt(launch.range)} m, so your prediction was ${fmt(error, 2)}% out. Find the time of flight from the vertical motion, then multiply by vx.`,
    });
    guess.current = null;
  };

  const launchPlain = () => {
    guess.current = null;
    setVerdict(null);
    fire(launch);
  };

  const lockIn = () => {
    const value = Number.parseFloat(guessText);
    if (!Number.isFinite(value)) {
      setVerdict({ kind: 'info', text: 'Type your predicted range in metres first.' });
      return;
    }
    guess.current = value;
    setVerdict({ kind: 'info', text: `Prediction locked: ${value} m. Tracking…` });
    fire(launch);
  };

  const changeAngle = (next: number) => {
    setAngle(next);
    reset();
  };

  const changeHeight = (next: number) => {
    setHeight(next);
    reset();
  };

  const advance = (dt: number) => {
    if (phase !== 'fly') return;
    time.current = Math.min(launch.flight, time.current + dt * (isOn('slow') ? SLOW_FACTOR : 1));
    if (time.current >= launch.flight) land();
  };

  const pointerAt = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();

    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const handleOf = (geo: Geometry) => ({ x: geo.sx + ANGLE_HANDLE_LENGTH * Math.cos(launch.angle), y: geo.sy - ANGLE_HANDLE_LENGTH * Math.sin(launch.angle) });

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0) return;
    const point = pointerAt(event);
    const geo = geometry.current;
    let mode: Drag['mode'] = 'launch';
    if (geo) {
      const handle = handleOf(geo);
      if (Math.hypot(point.x - handle.x, point.y - handle.y) < ANGLE_HIT_RADIUS) mode = 'angle';
      else if (Math.abs(point.x - (geo.sx - HEIGHT_HANDLE_OFFSET)) < 16 && point.y >= geo.sy - 14 && point.y <= geo.ground + 12) mode = 'height';
    }
    drag.current = { mode, start: point, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (mode !== 'launch') {
      guess.current = null;
      reset();
    }
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const active = drag.current;
    const geo = geometry.current;
    if (!active || !geo) return;
    const point = pointerAt(event);
    if (Math.hypot(point.x - active.start.x, point.y - active.start.y) > 5) active.moved = true;
    if (active.mode === 'angle') setAngle(Math.max(0, Math.min(80, Math.round((Math.atan2(geo.sy - point.y, point.x - geo.sx) * 180) / Math.PI))));
    if (active.mode === 'height') setHeight(Math.max(0, Math.min(30, Math.round((geo.ground - point.y) / geo.scale))));
  };

  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    const ended = drag.current;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (ended?.mode === 'launch' && !ended.moved) launchPlain();
  };

  const draw = ({ context, width, height: canvasHeight }: CanvasFrame) => {
    clear(context, width, canvasHeight);
    const t = time.current;
    const targetOn = isOn('target');
    const xMax = Math.max(launch.range, 8, targetOn ? targetDistance : 0) * 1.12;
    const yMax = Math.max(launch.maxHeight, 4, targetOn ? targetHeight : 0) * 1.18;
    const scale = Math.min((width - PAD.left - PAD.right) / xMax, (canvasHeight - PAD.top - PAD.bottom) / yMax);
    const ground = canvasHeight - PAD.bottom;
    const toX = (x: number) => PAD.left + x * scale;
    const toY = (y: number) => ground - y * scale;
    const arrowScale = Math.max(1.4, Math.min(2.6, width / 360));
    const sx = toX(0);
    const sy = toY(launch.height);
    geometry.current = { sx, sy, ground, scale };

    if (isTeaching) {
      const step = nice(Math.max(xMax, yMax) / 8) * scale;
      for (let gx = PAD.left; gx < width - 10; gx += step) line(context, gx, PAD.top - 10, gx, ground, palette.grid, 1);
      for (let gy = ground; gy > PAD.top - 10; gy -= step) line(context, PAD.left, gy, width - 10, gy, palette.grid, 1);
    }
    if (launch.height > 0) {
      context.fillStyle = palette.grid;
      context.strokeStyle = tone(palette.axis);
      context.lineWidth = STROKE_PX;
      if (isTeaching) context.fillRect(PAD.left - CLIFF_WIDTH, toY(launch.height), CLIFF_WIDTH, launch.height * scale);
      context.strokeRect(PAD.left - CLIFF_WIDTH + 0.5, toY(launch.height) + 0.5, CLIFF_WIDTH, launch.height * scale);
      if (launch.height * scale > 48) drawRichText(context, `${launch.height} m`, PAD.left - CLIFF_WIDTH / 2, toY(launch.height / 2) + 4, tone(palette.muted), 10, 'center');
    }
    line(context, PAD.left - CLIFF_WIDTH, ground, width - 10, ground, tone(palette.axis), weight(2));

    const handleX = sx - HEIGHT_HANDLE_OFFSET;
    line(context, handleX, sy, handleX, ground, palette.blue, 2);
    const handle = handleOf({ sx, sy, ground, scale });
    for (const [x, y, color] of [[handleX, sy, palette.blue], [handle.x, handle.y, palette.orange]] as const) {
      context.beginPath();
      context.arc(x, y, HANDLE_RADIUS, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();
      context.strokeStyle = palette.background;
      context.lineWidth = 2;
      context.stroke();
    }

    const dot = (x: number, y: number, radius: number, color: string) => {
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();
    };

    if (targetOn) {
      const wallX = toX(targetDistance);
      const markY = toY(targetHeight);
      const bandPx = Math.max(TARGET_TOLERANCE * scale, MIN_TARGET_BAND_PX);
      line(context, wallX, ground, wallX, markY, tone(palette.muted), weight(3));
      context.fillStyle = tone(palette.green);
      context.fillRect(wallX - TARGET_MARK_WIDTH / 2, markY - bandPx, TARGET_MARK_WIDTH, bandPx * 2);
      drawRichText(context, `target ${targetDistance} m, ${targetHeight} m`, Math.min(wallX + 12, width - 120), markY - bandPx - 6, palette.ink, 11);
    }

    if (isTeaching && phase === 'fly') {
      line(context, toX(launch.range), ground - 18, toX(launch.range), ground + 1, palette.green, 1.5, [4, 4]);
      dot(toX(launch.range), ground, 3.5, palette.green);
    }

    if (!isTeaching && launch.angle > 0.02) angleArc(context, sx, sy, 0, -launch.angle, `${angle}°`);

    if (phase === 'ready') {
      const length = speed * arrowScale * 1.3;
      const ex = sx + length * Math.cos(launch.angle);
      const ey = sy - length * Math.sin(launch.angle);
      if (isTeaching) {
        line(context, sx, sy, ex, sy, palette.cyan, 2, [4, 4]);
        line(context, ex, sy, ex, ey, palette.cyan, 2, [4, 4]);
        arrow(context, sx, sy, ex, ey, palette.orange, 3, 10);
        if (launch.angle > 0.02) {
          context.beginPath();
          context.arc(sx, sy, 19, -launch.angle, 0);
          context.strokeStyle = palette.orange;
          context.lineWidth = 1.5;
          context.stroke();
        }
      } else drawVelocityTriangle(context, sx, sy, ex - sx, ey - sy);
      dot(sx, sy, isTeaching ? 11.5 : EXAM_BALL_PX, tone(palette.cyan));
      return;
    }

    const toPoint = (at: number) => [toX(xAt(launch, at)), toY(yAt(launch, at))] as const;
    context.beginPath();
    for (let i = 0; i <= PATH_POINTS; i++) {
      const [x, y] = toPoint((t * i) / PATH_POINTS);
      if (i) context.lineTo(x, y);
      else context.moveTo(x, y);
    }
    context.strokeStyle = tone(palette.blue);
    context.lineWidth = weight(2.5);
    context.setLineDash([7, 6]);
    context.stroke();
    context.setLineDash([]);

    const strobes = isTeaching ? markerTimes(launch).filter((at) => at <= t + 0.000001) : [];
    for (const at of strobes) {
      const [x, y] = toPoint(at);
      dot(x, y, 3, palette.blue);
    }
    if (isTeaching && (isOn('velocity') || isOn('force'))) {
      const vectorScale = Math.min(arrowScale * 0.85, 2.7);
      const labelTime = launch.apexTime > 0.001 ? launch.apexTime : launch.flight * 0.5;
      for (const at of strobes) {
        const [x, y] = toPoint(at);
        const vy = vyAt(launch, at);
        if (isOn('velocity')) {
          arrow(context, x, y, x + launch.vx * vectorScale, y, palette.blue, 1.7, 6);
          if (Math.abs(vy) > 0.001) arrow(context, x, y, x, y - vy * vectorScale, palette.orange, 1.7, 6);
          else dot(x, y, 3.5, palette.orange);
        }
        if (isOn('force')) {
          arrow(context, x, y, x, y + 22, palette.pink, 2.5, 8);
          const isLabelled = strobes.some((q) => Math.abs(q - labelTime) < 0.00001) ? Math.abs(at - labelTime) < 0.00001 : at === strobes[strobes.length - 1];
          if (isLabelled && y < ground - 38) drawRichText(context, 'F_g=mg', Math.min(width - 90, x + 17), Math.max(42, Math.min(ground - 31, y + 8)) + 4, palette.pink, 12);
        }
      }
      const labels: (readonly [string, string])[] = [];
      if (isOn('velocity')) labels.push([palette.blue, 'v_x'], [palette.orange, 'v_y']);
      if (isOn('force')) labels.push([palette.pink, '​gravity ↓']);
      let legendX = width - 16 - labels.length * 56;
      for (const [color, label] of labels) {
        drawRichText(context, label, Math.max(PAD.left + 3, legendX), PAD.top - 24, color, 11);
        legendX += 56;
      }
    }

    if (launch.vy > 0 && t >= launch.apexTime) {
      const [ax, ay] = toPoint(launch.apexTime);
      line(context, ax, ay, ax, ground, tone(palette.orange), 1, [3, 4]);
      if (isTeaching) {
        drawRichText(context, `h_max ${fmt(launch.maxHeight, 2)} m`, ax + 8, (ay + ground) / 2, palette.ink, 12);
        dot(ax, ay, 6, palette.orange);
      }
    }

    const [x, y] = toPoint(t);
    const vy = vyAt(launch, t);
    const ex = x + launch.vx * arrowScale;
    const ey = y - vy * arrowScale;
    if (isTeaching) {
      if (isOn('comp') && phase !== 'landed') {
        arrow(context, x, y, ex, y, palette.blue, 2, 8);
        if (Math.abs(vy) > 0.3) arrow(context, x, y, x, ey, palette.orange, 2, 8);
      }
      arrow(context, x, y, ex, ey, palette.orange, 3, 10);
      if (Math.abs(vy) < 0.6 && launch.vy > 0) drawRichText(context, 'v = v_x only', ex + 8, ey + 4, palette.ink, 12);
    } else if (phase !== 'landed') {
      drawVelocityTriangle(context, x, y, ex - x, ey - y);
      if (isOn('force')) {
        examArrow(context, x, y, x, y + EXAM_FORCE_PX);
        drawRichText(context, 'F_g', x + LABEL_GAP_PX, y + EXAM_FORCE_PX, EXAM_INK, LABEL_TEXT_PX);
      }
    }
    if (phase === 'landed') {
      const lx = toX(launch.range);
      const by = ground + 20;
      if (!isTeaching) dimensionLine(context, PAD.left, lx, by, `${fmt(launch.range)} m`);
      else {
        context.beginPath();
        context.ellipse(x + 10, y - 1.5, 10 + launch.vx, 3, 0, 0, Math.PI * 2);
        context.fillStyle = palette.cyan;
        context.fill();
        line(context, PAD.left, by, lx, by, palette.axis, 1);
        line(context, PAD.left, by - 5, PAD.left, by + 5, palette.axis, 1);
        line(context, lx, by - 5, lx, by + 5, palette.axis, 1);
        if (width < 560) drawRichText(context, `range ${fmt(launch.range)} m · lands at ${two(launch.flight)} s`, (PAD.left + lx) / 2, by + 15, palette.ink, 11, 'center');
        else {
          drawRichText(context, `range ${fmt(launch.range)} m`, (PAD.left + lx) / 2, by + 15, palette.ink, 12, 'center');
          drawRichText(context, `lands at ${two(launch.flight)} s`, lx - 14, ground - 30, palette.ink, 12, 'right');
        }
      }
    }
    if (!isTeaching) dot(x, y, EXAM_BALL_PX, EXAM_INK);
    else if (phase !== 'landed') dot(x, y, 11.5, palette.cyan);
  };

  const drawGraph = ({ context, width, height: canvasHeight }: CanvasFrame) => {
    clear(context, width, canvasHeight);
    const { flight, apexTime, vx, vy } = launch;
    if (flight < MIN_FLIGHT_S) return;

    const t = time.current;
    const vMax = Math.ceil(Math.max(launch.speed, launch.landingSpeed));
    const area = { x: GRAPH_PAD.left, y: GRAPH_PAD.top, width: width - GRAPH_PAD.left - GRAPH_PAD.right, height: canvasHeight - GRAPH_PAD.top - GRAPH_PAD.bottom };
    const { toX, toY } = plotFrame(context, area, { xMin: 0, xMax: flight, yMin: -vMax, yMax: vMax }, { y: 'v (m s⁻¹)', x: 't (s)', formatX: (value) => fmt(value, 2), formatY: (value) => fmt(value, 2) });

    const [horizontalName, verticalName] = isTeaching ? ['v_x', 'v_y'] : ['v_h', 'v_v'];

    line(context, toX(0), toY(vx), toX(flight), toY(vx), tone(palette.blue), weight(2.5));
    line(context, toX(0), toY(vy), toX(flight), toY(vyAt(launch, flight)), tone(palette.orange), weight(2.5));
    drawRichText(context, horizontalName, toX(flight) - 6, toY(vx) - 6, tone(palette.blue), 12, 'right');
    drawRichText(context, verticalName, toX(flight) - 6, toY(vyAt(launch, flight)) + 14, tone(palette.orange), 12, 'right');
    if (apexTime > 0) drawRichText(context, `apex: ${verticalName} = 0`, toX(apexTime) + 6, toY(0) - 6, tone(palette.muted), 11);
    if (phase === 'ready' || !isTeaching) return;

    line(context, toX(t), area.y, toX(t), area.y + area.height, palette.ink, 1, [3, 4]);
    for (const [value, color] of [[vx, palette.blue], [vyAt(launch, t), palette.orange]] as const) {
      context.beginPath();
      context.arc(toX(t), toY(value), 4.5, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();
    }
  };

  const label = () => {
    if (phase === 'ready') return 'READY';
    if (phase === 'landed') return `t = ${two(shownTime)} s · LANDED`;
    const stage = launch.vy > 0 && Math.abs(shownTime - launch.apexTime) < 0.08 ? 'APEX' : shownTime < launch.apexTime ? 'ASCENT' : 'DESCENT';

    return `t = ${two(shownTime)} s · ${stage}`;
  };

  const isDone = phase === 'landed';
  const pastApex = phase !== 'ready' && (shownTime >= launch.apexTime || isDone);
  const call = targetCall(launch, targetDistance, targetHeight);
  const hasReachedTarget = isOn('target') && phase !== 'ready' && (shownTime >= call.time || isDone);
  const vyNow = phase === 'ready' ? launch.vy : vyAt(launch, shownTime);

  return (
    <div>
      <SimulationCanvas
        label="Projectile simulation. Drag the launcher tip to change the angle, drag the platform height handle to set the initial height, or click the scene to launch."
        height={{ wide: 380, narrow: 260 }}
        isPaused={phase !== 'fly'}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setShownTime(time.current)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
      />
      <SimulationCanvas
        label="Graph of horizontal and vertical velocity against time. The horizontal velocity is a flat line; the vertical velocity falls in a straight line and passes through zero at the apex."
        height={{ wide: 170, narrow: 170 }}
        isPaused={phase !== 'fly'}
        onDraw={drawGraph}
      />
      <ControlBar>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>{label()}</Typography>
        <SliderControl label="Launch angle, θ" value={angle} text={`${angle}°`} min={0} max={80} step={1} onChange={changeAngle} />
        <SliderControl label="Launch speed, v" value={speed} text={`${speed} m s⁻¹`} min={5} max={35} step={1} onChange={(next) => { setSpeed(next); reset(); }} />
        <SliderControl label="Initial height, d₀ (above ground)" value={height} text={`${height} m`} min={0} max={30} step={1} onChange={changeHeight} />
        {isOn('target') && (
          <>
            <SliderControl label="Target distance, x" value={targetDistance} text={`${targetDistance} m`} min={5} max={60} step={1} onChange={(next) => { setTargetDistance(next); reset(); }} />
            <SliderControl label="Target height, h (above ground)" value={targetHeight} text={`${targetHeight} m`} min={0} max={20} step={0.5} onChange={(next) => { setTargetHeight(next); reset(); }} />
          </>
        )}
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="contained" onClick={launchPlain}>LAUNCH</Button>
          <Button variant="outlined" onClick={() => setIsAsking((asking) => !asking)}>Predict first</Button>
          <Button variant="outlined" aria-label="Reset the water balloon simulation" onClick={() => { guess.current = null; setIsAsking(false); setGuessText(''); reset(); }}>↺ Reset</Button>
        </div>
        {isAsking && (
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField
              autoFocus
              size="small"
              type="number"
              label="Your predicted range (m)"
              value={guessText}
              slotProps={{ htmlInput: { step: 0.1, inputMode: 'decimal' } }}
              onChange={(event) => setGuessText(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && lockIn()}
            />
            <Button variant="contained" size="small" onClick={lockIn}>PREDICT &amp; LAUNCH</Button>
          </div>
        )}
        {verdict && (
          <Typography role="status" sx={{ gridColumn: '1 / -1', fontSize: 13, color: verdict.kind === 'ok' ? 'success.main' : verdict.kind === 'bad' ? 'error.main' : 'text.secondary' }}>
            {verdict.text}
          </Typography>
        )}
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, fontWeight: 700 }}>Display &amp; playback</Typography>
        <ToggleButtonGroup size="small" value={displays} aria-label="Projectile display and playback options" onChange={(_event, next: Display[]) => setDisplays(next)} sx={{ gridColumn: '1 / -1', flexWrap: 'wrap' }}>
          {DISPLAYS.map(([display, text]) => (
            <ToggleButton key={display} value={display}>{text}</ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 13, color: 'text.secondary' }}>
          Select any combination. Highlighted buttons are on. Velocity components and gravitational force are drawn at the nine trajectory markers during and after flight.
        </Typography>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 13, color: 'text.secondary' }}>
          Horizontal velocity is constant; vertical velocity changes. Gravity points down throughout the flight. Vector lengths are scaled for clarity.
        </Typography>
        <Readout>
          <MathText>{'$v_{x}$ (constant)'}</MathText> <strong>{fmt(launch.vx)} m s⁻¹</strong> · <MathText>{'$v_{y}$ at launch'}</MathText> <strong>{fmt(launch.vy)} m s⁻¹</strong> · <MathText>{'$v_{y}$ now'}</MathText> <strong>{signed(vyNow, 1, true)} m s⁻¹</strong> · Time of flight{' '}
          <strong>{isDone ? `${two(launch.flight)} s` : '?'}</strong> · Range <strong>{isDone ? `${fmt(launch.range)} m` : '?'}</strong> · Max height (above ground){' '}
          <strong>{pastApex ? `${fmt(launch.maxHeight, 2)} m` : '?'}</strong> · Landing speed <strong>{isDone ? `${fmt(launch.landingSpeed)} m s⁻¹` : '?'}</strong>
        </Readout>
        {hasReachedTarget && (
          <Typography component="div" role="status" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
            <strong>{TARGET_OUTCOMES[call.kind]}</strong>
            {targetWorking(launch, call, targetDistance, targetHeight).map((text) => (
              <div key={text}>
                <MathText>{text}</MathText>
              </div>
            ))}
          </Typography>
        )}
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{notice(launch, phase, shownTime)}</MathText>
        </Typography>
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <strong>Try different values with the sliders.</strong> The calculation below follows your current simulation settings.
          {workedValues(launch).map((text) => (
            <div key={text}>
              <MathText>{text}</MathText>
            </div>
          ))}
        </Typography>
      </ControlBar>
    </div>
  );
};
