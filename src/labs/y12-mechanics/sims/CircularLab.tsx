import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { texNumber } from '../../../simulation/texNumber';
import {
  circularFigures,
  circularNote,
  EARTH_RADIUS,
  maxForce,
  orbitalSpeedFraction,
  periodText,
  releasedPosition,
  sliderTexts,
  startFractions,
  turnRate,
  valueOf,
  type Context,
  type Fractions,
} from './circularMaths';
import { drawArrowLabel, EXAM_INK, examArrow, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { resultantArrow } from './resultantArrow';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { TeachingToggle } from '../../../simulation/TeachingToggle';

const NARROW_CANVAS = 620;
const OFF_SCREEN_MARGIN = 40;
const RELEASE_LINGER_SECONDS = 2.5;
const GHOST_STEP = 0.55;
const TRAIL_SEGMENTS = 28;
const TRAIL_SPAN = 1.2;
const EXAM_BODY_PX = 5;
const EXAM_VELOCITY_PX = 70;
const EXAM_FORCE_PX = 45;

type Ride = { angle: number; releasedAt: { angle: number; seconds: number } | null; width: number; height: number };

const drawBody = (context: CanvasRenderingContext2D, kind: Context, x: number, y: number, vx: number, vy: number, alpha: number, massFraction: number, isTeaching: boolean) => {
  context.save();
  context.globalAlpha = alpha;
  context.translate(x, y);
  context.fillStyle = palette.cyan;
  if (!isTeaching) {
    context.fillStyle = EXAM_INK;
    context.beginPath();
    context.arc(0, 0, EXAM_BODY_PX, 0, Math.PI * 2);
    context.fill();
  } else if (kind === 'string') {
    context.beginPath();
    context.arc(0, 0, 9 + 4 * massFraction, 0, Math.PI * 2);
    context.fill();
  } else {
    context.rotate(Math.atan2(vy, vx));
    if (kind === 'car') {
      context.fillStyle = palette.orange;
      context.fillRect(-13, -7, 26, 14);
      context.fillStyle = palette.ink;
      for (const [wx, wy] of [[-11, -11], [5, -11], [-11, 7], [5, 7]] as const) context.fillRect(wx, wy, 6, 4);
    } else {
      context.fillRect(-4, -15, 8, 10);
      context.fillRect(-4, 5, 8, 10);
      context.fillStyle = palette.ink;
      context.fillRect(-6, -5, 12, 10);
    }
  }
  context.restore();
};

export const CircularLab = () => {
  const [kind, setKind] = useState<Context>('string');
  const [fractions, setFractions] = useState<Fractions>(() => startFractions('string'));
  const [isPaused, setIsPaused] = useState(false);
  const [showsChange, setShowsChange] = useState(false);
  const [isTeaching, setIsTeaching] = useState(true);
  const [, redraw] = useState(0);
  const ride = useRef<Ride>({ angle: 0, releasedAt: null, width: 900, height: 420 });
  const mass = valueOf(kind, 'm', fractions.m);
  const radius = valueOf(kind, 'r', fractions.r);
  const speed = valueOf(kind, 'v', fractions.v);
  const { acceleration, force, period } = circularFigures(mass, radius, speed);
  const texts = sliderTexts(kind, mass, radius, speed);
  const note = circularNote(kind, mass, radius, speed);

  const setFraction = (quantity: keyof Fractions, value: number) => {
    ride.current.releasedAt = null;
    setFractions({ ...fractions, [quantity]: value });
  };

  const advance = (dt: number) => {
    const state = ride.current;
    if (!state.releasedAt) {
      state.angle += turnRate(kind, radius, speed) * dt;
      return;
    }
    state.releasedAt.seconds += dt;
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    const state = ride.current;
    state.width = width;
    state.height = height;
    clear(context, width, height);
    const isNarrow = width < NARROW_CANVAS;
    const cx = isNarrow ? width / 2 : width * 0.4;
    const cy = height / 2 + (isNarrow ? 20 : 0);
    const maxRadiusPx = Math.min(height / 2 - 36, isNarrow ? width / 2 - 40 : width * 0.32);
    const radiusPx = maxRadiusPx * (0.38 + 0.62 * fractions.r);
    const spinRate = turnRate(kind, radius, speed);
    const released = state.releasedAt;

    if (kind === 'car' && isTeaching) {
      context.strokeStyle = palette.grid;
      context.lineWidth = 30;
      context.beginPath();
      context.arc(cx, cy, radiusPx, 0, Math.PI * 2);
      context.stroke();
    }
    context.save();
    context.strokeStyle = isTeaching ? palette.axis : EXAM_INK;
    context.lineWidth = isTeaching ? 1.2 : STROKE_PX;
    context.setLineDash(isTeaching ? [5, 6] : []);
    context.beginPath();
    context.arc(cx, cy, radiusPx, 0, Math.PI * 2);
    context.stroke();
    context.restore();
    if (kind === 'sat' && isTeaching) {
      const planet = Math.max(8, (EARTH_RADIUS / radius) * radiusPx);
      context.fillStyle = palette.blue;
      context.beginPath();
      context.arc(cx, cy, planet, 0, Math.PI * 2);
      context.fill();
      drawRichText(context, 'Earth', cx, cy + planet + 16, palette.muted, 11, 'center');
    } else {
      context.fillStyle = palette.ink;
      context.beginPath();
      context.arc(cx, cy, 5, 0, Math.PI * 2);
      context.fill();
    }

    let x: number;
    let y: number;
    const vx = Math.sin(released ? released.angle : state.angle) * -1;
    const vy = Math.cos(released ? released.angle : state.angle) * -1;
    if (released) {
      const at = releasedPosition(cx, cy, radiusPx, released.angle, spinRate * radiusPx, released.seconds);
      x = at.x;
      y = at.y;
      context.save();
      context.globalAlpha = 0.5;
      line(context, cx + radiusPx * Math.cos(released.angle), cy - radiusPx * Math.sin(released.angle), x, y, palette.cyan, 1.5, [2, 5]);
      context.restore();
      const isOffScreen = x < -OFF_SCREEN_MARGIN || x > width + OFF_SCREEN_MARGIN || y < -OFF_SCREEN_MARGIN || y > height + OFF_SCREEN_MARGIN;
      if (isOffScreen && released.seconds > RELEASE_LINGER_SECONDS) {
        state.angle = released.angle;
        state.releasedAt = null;
      }
    } else {
      x = cx + radiusPx * Math.cos(state.angle);
      y = cy - radiusPx * Math.sin(state.angle);
      if (kind === 'string') line(context, cx, cy, x, y, palette.ink, 1.5);
      context.save();
      context.lineCap = 'round';
      context.strokeStyle = kind === 'car' ? palette.orange : palette.cyan;
      context.lineWidth = kind === 'car' ? 6 : 3;
      for (let i = 0; i < (isTeaching ? TRAIL_SEGMENTS : 0); i++) {
        context.globalAlpha = 0.5 * (1 - i / TRAIL_SEGMENTS) ** 2;
        context.beginPath();
        context.arc(cx, cy, radiusPx, -(state.angle - (TRAIL_SPAN * i) / TRAIL_SEGMENTS), -(state.angle - (TRAIL_SPAN * (i + 1)) / TRAIL_SEGMENTS));
        context.stroke();
      }
      context.restore();
    }

    drawBody(context, kind, x, y, vx, vy, 1, fractions.m, isTeaching);
    const velocityLength = isTeaching ? 34 + 60 * fractions.v : EXAM_VELOCITY_PX;
    if (isTeaching) {
      arrow(context, x, y, x + vx * velocityLength, y + vy * velocityLength, palette.cyan, 3, 10);
      drawRichText(context, 'v', x + vx * (velocityLength + 12), y + vy * (velocityLength + 12) + 4, palette.cyan, 12, 'center');
    } else {
      examArrow(context, x, y, x + vx * velocityLength, y + vy * velocityLength);
      drawArrowLabel(context, 'v', x, y, vx, vy, velocityLength);
    }
    if (released) return;

    const forceLength = isTeaching ? 16 + 74 * Math.sqrt(Math.min(1, force / maxForce(kind))) : EXAM_FORCE_PX;
    const ux = (cx - x) / radiusPx;
    const uy = (cy - y) / radiusPx;
    if (isTeaching) {
      arrow(context, x, y, x + ux * forceLength, y + uy * forceLength, palette.orange, 3, 10);
      drawRichText(context, 'F꜀', x + ux * (forceLength + 14), y + uy * (forceLength + 14) + 4, palette.orange, 12, 'center');
    } else {
      examArrow(context, x, y, x + ux * forceLength, y + uy * forceLength);
      drawArrowLabel(context, 'F_c', x, y, ux, uy, forceLength);
    }
    if (!showsChange || !isTeaching) return;

    const earlier = state.angle - GHOST_STEP;
    const ex = cx + radiusPx * Math.cos(earlier);
    const ey = cy - radiusPx * Math.sin(earlier);
    const evx = -Math.sin(earlier);
    const evy = -Math.cos(earlier);
    drawBody(context, kind, ex, ey, evx, evy, 0.3, fractions.m, isTeaching);
    context.save();
    context.globalAlpha = 0.5;
    arrow(context, ex, ey, ex + evx * velocityLength, ey + evy * velocityLength, palette.cyan, 2.5, 9);
    context.restore();
    drawRichText(context, 'earlier', ex + 16, ey + 4, palette.muted, 10);
    const middle = state.angle - GHOST_STEP / 2;
    const mx = cx + radiusPx * Math.cos(middle);
    const my = cy - radiusPx * Math.sin(middle);
    arrow(context, mx, my, mx + (cx - mx) * 0.3, my + (cy - my) * 0.3, palette.violet, 2.5, 9);
    drawRichText(context, 'Δv', mx + (cx - mx) * 0.38, my + (cy - my) * 0.38 + 4, palette.violet, 12, 'center');

    const box = isNarrow ? 120 : 160;
    const bx = width - box - 14;
    const by = 40;
    const side = box * 0.3;
    context.strokeStyle = palette.axis;
    context.lineWidth = 1;
    context.strokeRect(bx, by, box, box + 20);
    drawRichText(context, 'NOSE TO TAIL', bx + 10, by + 16, palette.muted, 9);
    const ox = bx + box * 0.22;
    const oy = by + box * 0.62;
    const nx = ox + vx * side;
    const ny = oy + vy * side;
    const ex2 = nx - evx * side;
    const ey2 = ny - evy * side;
    arrow(context, ox, oy, nx, ny, palette.cyan, 2.5, 8);
    arrow(context, nx, ny, ex2, ey2, palette.orange, 2.5, 8);
    resultantArrow(context, ox, oy, ex2, ey2, palette.violet, 3, 9);
    drawRichText(context, 'v₂', (ox + nx) / 2 + 8, (oy + ny) / 2, palette.cyan, 10);
    drawRichText(context, '−v₁', (nx + ex2) / 2, (ny + ey2) / 2 + 14, palette.orange, 10, 'center');
    drawRichText(context, 'Δv = v₂ + (−v₁)', bx + box / 2, by + box + 12, palette.violet, 10, 'center');
  };

  const [massTex, speedTex, radiusTex, accelerationTex, forceTex] = [mass, speed, radius, acceleration, force].map((value) => texNumber(value));
  const working = `Working: $a = \\dfrac{v^{2}}{r} = \\dfrac{(${speedTex})^{2}}{${radiusTex}} = ${accelerationTex}\\,\\mathrm{m\\,s^{-2}}$, $F = ma = ${massTex} \\times ${accelerationTex} = ${forceTex}\\,\\mathrm{N}$.`;

  const hud =ride.current.releasedAt ? 'RELEASED · NO NET FORCE · STRAIGHT LINE' : (note.warning ?? 'UNIFORM CIRCULAR MOTION');

  return (
    <div>
      <SegmentedControl<Context>
        label="Context"
        value={kind}
        options={[['string', 'Ball on a string'], ['car', 'Rover on a bend'], ['sat', 'Satellite']]}
        onChange={(next) => {
          setKind(next);
          setFractions(startFractions(next));
          ride.current.releasedAt = null;
        }}
      />
      <SimulationCanvas
        label="Top-down view of an object moving in a circle with velocity and force arrows"
        height={{ wide: 420, narrow: 340 }}
        isPaused={isPaused}
        onDraw={draw}
        onAdvance={advance}
      />
      <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>{hud}</Typography>
      <ControlBar>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <SliderControl label="Mass, m" value={fractions.m} text={texts.m} min={0} max={1} step={0.001} onChange={(next) => setFraction('m', next)} />
        <SliderControl label="Radius, r" value={fractions.r} text={texts.r} min={0} max={1} step={0.001} onChange={(next) => setFraction('r', next)} />
        <SliderControl label="Speed, v" value={fractions.v} text={texts.v} min={0} max={1} step={0.001} onChange={(next) => setFraction('v', next)} />
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            onClick={() => {
              const state = ride.current;
              state.releasedAt = state.releasedAt ? null : { angle: state.angle, seconds: 0 };
              redraw((count) => count + 1);
            }}
          >
            RELEASE
          </Button>
          <Button variant="outlined" aria-pressed={isPaused} onClick={() => setIsPaused(!isPaused)}>
            {isPaused ? 'Resume' : 'Pause'}
          </Button>
          <ToggleButton size="small" value="dv" selected={showsChange} onChange={() => setShowsChange(!showsChange)}>
            Show <MathText>{'$\\Delta v$'}</MathText>
          </ToggleButton>
          {kind === 'sat' && (
            <Button variant="outlined" onClick={() => setFraction('v', orbitalSpeedFraction(fractions))}>
              Set orbital speed
            </Button>
          )}
        </div>
        <Readout>
          Centripetal acceleration <strong>{fmt(acceleration)} m s⁻²</strong> · Centripetal force <strong>{fmt(force)} N</strong> · Period, T <strong>{periodText(period)}</strong> · Force provided by{' '}
          <strong>{{ string: 'Tension', car: 'Friction', sat: 'Gravity' }[kind]}</strong>
        </Readout>
        <Typography role="status" component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{working}</MathText>
        </Typography>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{note.text}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
