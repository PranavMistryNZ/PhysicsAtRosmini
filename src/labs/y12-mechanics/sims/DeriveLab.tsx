import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { deriveFigures } from './circularMaths';
import { resultantArrow } from './resultantArrow';

const NARROW_CANVAS = 560;
const LATER_ANGLE = 1;

const STEPS: readonly (readonly string[])[] = [
  ['After a short time $\\Delta t$ the object has moved round the circle through the angle $\\Delta\\theta$. Its velocity is at right angles to its radius, so the angle between $v_{i}$ and $v_{f}$ is also $\\Delta\\theta$.'],
  [
    '$v_{i}$ and $v_{f}$ have the same length $v$. To find the change in velocity, $\\Delta v = v_{f} + (-v_{i})$: flip $v_{i}$ round to get $-v_{i}$ and add it nose to tail after $v_{f}$. The resultant runs from the tail of $v_{f}$ to the nose of $-v_{i}$, and points towards the centre.',
    '$\\Delta v = 2v\\sin\\frac{\\Delta\\theta}{2}$',
  ],
  [
    'The position triangle (sides $r$, $r$, $\\Delta s$) and the velocity triangle (sides $v$, $v$, $\\Delta v$) both have the apex angle $\\Delta\\theta$, so they are similar. For a small angle the chord is the arc, $\\Delta s \\approx r\\,\\Delta\\theta$.',
    '$\\dfrac{\\Delta v}{v} = \\dfrac{\\Delta s}{r}$',
  ],
  [
    'The object travels $\\Delta s = v\\,\\Delta t$, so $\\Delta v = \\dfrac{v}{r}\\,v\\Delta t = \\dfrac{v^{2}\\Delta t}{r}$. Acceleration is the change in velocity per unit time:',
    '$a_{c} = \\dfrac{\\Delta v}{\\Delta t} = \\dfrac{v^{2}}{r}$',
    'As $\\Delta\\theta$ gets smaller, the approximation becomes exact.',
  ],
];

type Point = { readonly x: number; readonly y: number };

const segment = (context: CanvasRenderingContext2D, a: Point, b: Point) => {
  context.beginPath();
  context.moveTo(a.x, a.y);
  context.lineTo(b.x, b.y);
  context.stroke();
};

/** A label beside the middle of the segment p-q, on the side away from the point `away`. */
const labelBeside = (p: Point, q: Point, away: Point, draw: (x: number, y: number) => void) => {
  const mx = (p.x + q.x) / 2;
  const my = (p.y + q.y) / 2;
  const length = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  let nx = -(q.y - p.y) / length;
  let ny = (q.x - p.x) / length;
  if (nx * (away.x - mx) + ny * (away.y - my) > 0) {
    nx = -nx;
    ny = -ny;
  }
  draw(mx + nx * 14, my + ny * 14);
};

export const DeriveLab = () => {
  const [step, setStep] = useState(0);
  const [angle, setAngle] = useState(30);
  const [speed, setSpeed] = useState(4);
  const [radius, setRadius] = useState(0.8);
  const { seconds, change, average, exact } = deriveFigures(angle, speed, radius);
  const isLast = step === STEPS.length - 1;

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_CANVAS;
    const centre = isNarrow ? { x: width / 2, y: height * 0.26 } : { x: width * 0.24, y: height * 0.52 };
    const R = isNarrow ? Math.min(width * 0.3, height * 0.19) : Math.min(width * 0.19, height * 0.36);
    const origin = isNarrow ? { x: width / 2, y: height * 0.76 } : { x: width * 0.74, y: height * 0.52 };
    const arrowLength = R * 0.6;
    const later = LATER_ANGLE;
    const earlier = later - (angle * Math.PI) / 180;
    const at = (theta: number): Point => ({ x: centre.x + R * Math.cos(theta), y: centre.y - R * Math.sin(theta) });
    const direction = (theta: number): Point => ({ x: -Math.sin(theta), y: -Math.cos(theta) });
    const pi = at(earlier);
    const pf = at(later);
    const di = direction(earlier);
    const df = direction(later);
    const showsPositions = step === 0 || step === 2;
    const showsChange = step === 1 || step === 3;
    const showsTriangle = step === 2;
    const showsArc = step === 3;

    context.save();
    context.strokeStyle = palette.axis;
    context.lineWidth = 1.2;
    context.setLineDash([5, 6]);
    context.beginPath();
    context.arc(centre.x, centre.y, R, 0, Math.PI * 2);
    context.stroke();
    context.restore();
    if (showsTriangle) {
      context.save();
      context.globalAlpha = 0.15;
      context.fillStyle = palette.orange;
      context.beginPath();
      context.moveTo(centre.x, centre.y);
      context.lineTo(pi.x, pi.y);
      context.lineTo(pf.x, pf.y);
      context.closePath();
      context.fill();
      context.restore();
    }
    context.save();
    context.lineCap = 'round';
    context.strokeStyle = palette.orange;
    context.lineWidth = showsArc ? 6 : 3;
    context.beginPath();
    context.arc(centre.x, centre.y, R, -later, -earlier);
    context.stroke();
    context.strokeStyle = palette.ink;
    context.lineWidth = showsPositions ? 2.2 : 1.2;
    segment(context, centre, pi);
    segment(context, centre, pf);
    context.restore();
    line(context, pi.x, pi.y, pf.x, pf.y, palette.orange, 1.5, [4, 4]);
    drawRichText(context, 'r', (centre.x + pf.x) / 2 + 6, (centre.y + pf.y) / 2, palette.ink, 12);
    const middle = (earlier + later) / 2;
    drawRichText(context, 'Δθ', centre.x + Math.cos(middle) * R * 0.42, centre.y - Math.sin(middle) * R * 0.42 + 4, palette.orange, 12, 'center');
    arrow(context, pi.x, pi.y, pi.x + di.x * arrowLength, pi.y + di.y * arrowLength, palette.cyan, 3, 9);
    arrow(context, pf.x, pf.y, pf.x + df.x * arrowLength, pf.y + df.y * arrowLength, palette.cyan, 3, 9);
    const velocityLabel = (from: Point, d: Point, other: Point, sub: string) => {
      const mx = from.x + d.x * arrowLength * 0.55;
      const my = from.y + d.y * arrowLength * 0.55;
      let nx = -d.y;
      let ny = d.x;
      if (nx * other.x + ny * other.y > 0) {
        nx = -nx;
        ny = -ny;
      }
      drawRichText(context, `v_${sub}`, mx + nx * 14, my + ny * 14 + 4, palette.cyan, 12, 'center');
    };
    velocityLabel(pi, di, df, 'i');
    velocityLabel(pf, df, di, 'f');
    context.fillStyle = palette.ink;
    for (const p of [pi, pf]) {
      context.beginPath();
      context.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      context.fill();
    }
    drawRichText(context, 'i = earlier position, f = now', 14, height - 14, palette.muted, 10);

    const side = Math.min(arrowLength * 1.7, height * 0.36);
    const tf = { x: origin.x + df.x * side, y: origin.y + df.y * side };
    const mi = { x: tf.x - di.x * side, y: tf.y - di.y * side };
    if (showsTriangle) {
      context.save();
      context.globalAlpha = 0.15;
      context.fillStyle = palette.orange;
      context.beginPath();
      context.moveTo(origin.x, origin.y);
      context.lineTo(tf.x, tf.y);
      context.lineTo(mi.x, mi.y);
      context.closePath();
      context.fill();
      context.restore();
    }
    arrow(context, origin.x, origin.y, tf.x, tf.y, palette.cyan, 3, 9);
    arrow(context, tf.x, tf.y, mi.x, mi.y, palette.pink, 3, 9);
    resultantArrow(context, origin.x, origin.y, mi.x, mi.y, palette.orange, showsChange ? 6 : 4, 12);
    labelBeside(origin, tf, mi, (x, y) => drawRichText(context, 'v_f', x, y + 4, palette.cyan, 12, 'center'));
    labelBeside(tf, mi, origin, (x, y) => drawRichText(context, '−v_i', x, y + 4, palette.pink, 12, 'center'));
    labelBeside(origin, mi, tf, (x, y) => drawRichText(context, 'Δv', x, y + 4, palette.orange, 13, 'center'));
    const a1 = Math.atan2(-df.y, -df.x);
    const a2 = Math.atan2(-di.y, -di.x);
    const mid = (a1 + a2) / 2;
    context.strokeStyle = palette.orange;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(tf.x, tf.y, side * 0.3, Math.min(a1, a2), Math.max(a1, a2));
    context.stroke();
    drawRichText(context, 'Δθ', tf.x + Math.cos(mid) * side * 0.5, tf.y + Math.sin(mid) * side * 0.5 + 4, palette.orange, 12, 'center');
    drawRichText(context, `STEP ${step + 1} OF ${STEPS.length}`, 12, 20, palette.muted, 10);
  };

  return (
    <div>
      <SimulationCanvas
        label="Left: the object at an earlier and a later position on a circle, with their velocities. Right: the velocity triangle showing the change in velocity pointing to the centre."
        height={{ wide: 340, narrow: 540 }}
        onDraw={draw}
      />
      <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>{`STEP ${step + 1} OF ${STEPS.length}`}</Typography>
      <ControlBar>
        <div style={{ gridColumn: '1 / -1' }} aria-live="polite">
          {STEPS[step]?.map((paragraph) => (
            <p key={paragraph}>
              <MathText>{paragraph}</MathText>
            </p>
          ))}
        </div>
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
          <Button variant="outlined" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
          <Button variant="contained" onClick={() => setStep(isLast ? 0 : step + 1)}>{isLast ? 'Restart' : 'Next'}</Button>
        </div>
        <SliderControl label="Angle between the positions, Δθ" value={angle} text={`${angle}°`} min={2} max={60} step={1} onChange={setAngle} />
        <SliderControl label="Speed, v" value={speed} text={`${speed.toFixed(1)} m s⁻¹`} min={1} max={8} step={0.5} onChange={setSpeed} />
        <SliderControl label="Radius, r" value={radius} text={`${radius.toFixed(2)} m`} min={0.2} max={2} step={0.05} onChange={setRadius} />
        <Readout>
          Time between positions, Δt <strong>{fmt(seconds, 3)} s</strong> · Change in velocity, Δv <strong>{fmt(change, 3)} m s⁻¹</strong> · Average acceleration, Δv ÷ Δt <strong>{fmt(average, 3)} m s⁻²</strong> · Exact value, v² ÷ r{' '}
          <strong>{fmt(exact, 3)} m s⁻²</strong>
        </Readout>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          {`At Δθ = ${Math.round(angle)}° the average acceleration is ${fmt(average, 3)} m s⁻², against v²/r = ${fmt(exact, 3)} m s⁻². Make Δθ smaller and the two values get closer: the exact value is the limit as Δt goes to zero.`}
        </Typography>
      </ControlBar>
    </div>
  );
};
