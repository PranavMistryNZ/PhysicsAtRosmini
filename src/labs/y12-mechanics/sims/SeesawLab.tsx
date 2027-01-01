import Button from '@mui/material/Button';
import Slider from '@mui/material/Slider';
import ToggleButton from '@mui/material/ToggleButton';
import Typography from '@mui/material/Typography';
import { useId, useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { TeachingToggle } from '../../../simulation/TeachingToggle';
import { dimensionLine, examArrow, EXAM_INK, LABEL_GAP_PX, LABEL_TEXT_PX, STROKE_PX, TEACHING_TOGGLE_LABEL } from './mechanicsStyle';
import { maxDistance, newPair, PLANK_LENGTH, PLANK_MASS, pivotAt, seesawNote, torquesOf, type Pair } from './seesawMaths';
import { clamp } from './signed';

const SIDE_MARGIN = 40;
const GRAB_RADIUS = 45;
const SNAP_STEP = 0.05;
const MIN_DISTANCE = 0.1;
const TILT_SPEED = 6;
const MAX_TILT_NEWTONS = 40 * 9.8;

type Geometry = { readonly pivotX: number; readonly scale: number; readonly kidX: number; readonly kidY: number };

export const SeesawLab = () => {
  const [isTeaching, setIsTeaching] = useState(true);
  const [isHard, setIsHard] = useState(false);
  const [pair, setPair] = useState<Pair>(() => newPair(false));
  const [distance, setDistance] = useState(0.5);
  const [score, setScore] = useState({ balanced: 0, attempts: 0 });
  const isSolved = useRef(false);
  const tilt = useRef(0);
  const geometry = useRef<Geometry | null>(null);
  const isDragging = useRef(false);
  const labelId = useId();
  const torques = torquesOf(pair, distance, isHard);
  const maximum = maxDistance(isHard);

  const deal = (hard: boolean) => {
    setPair(newPair(hard));
    setDistance(0.5);
    isSolved.current = false;
  };

  const check = (at: number) => {
    const result = torquesOf(pair, at, isHard);
    const wins = result.isBalanced && !isSolved.current;
    if (wins) isSolved.current = true;
    setScore((current) => ({ balanced: current.balanced + (wins ? 1 : 0), attempts: current.attempts + 1 }));
  };

  const advance = (dt: number) => {
    const pivot = pivotAt(isHard);
    const longest = Math.max(pivot, PLANK_LENGTH - pivot);
    const maxTilt = Math.asin(Math.min(1, 40 / (longest * ((300 - 80) / PLANK_LENGTH))));
    const target = torques.isBalanced ? 0 : clamp(torques.net / MAX_TILT_NEWTONS, -1, 1) * maxTilt;
    tilt.current += (target - tilt.current) * Math.min(1, dt * TILT_SPEED);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const scale = (width - 2 * SIDE_MARGIN) / PLANK_LENGTH;
    const pivot = pivotAt(isHard);
    const px = SIDE_MARGIN + pivot * scale;
    const py = height - 70;
    if (isTeaching) {
      context.fillStyle = palette.grid;
      context.strokeStyle = palette.axis;
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(px, py);
      context.lineTo(px - 22, py + 44);
      context.lineTo(px + 22, py + 44);
      context.closePath();
      context.fill();
      context.stroke();
      line(context, 10, py + 44, width - 10, py + 44, palette.axis, 1);
    } else {
      line(context, px, py, px, py + 44, EXAM_INK, STROKE_PX);
    }

    context.save();
    context.translate(px, py);
    context.rotate(tilt.current);
    context.fillStyle = palette.background;
    context.strokeStyle = palette.ink;
    context.lineWidth = isTeaching ? 2 : STROKE_PX;
    context.fillRect(-pivot * scale, -8, PLANK_LENGTH * scale, 8);
    context.strokeRect(-pivot * scale, -8, PLANK_LENGTH * scale, 8);
    if (isTeaching) for (let m = -Math.floor(pivot * 2) / 2; m <= PLANK_LENGTH - pivot; m += 0.5) line(context, m * scale, 0, m * scale, 5, palette.axis, 1);
    const child = (at: number, mass: number, color: string, label: string) => {
      const x = at * scale;
      const r = 14 + mass / 4;
      context.beginPath();
      if (isTeaching) {
        context.fillStyle = color;
        context.arc(x, -14 - r * 1.6, r * 0.55, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.roundRect(x - r * 0.6, -12 - r * 1.05, r * 1.2, r * 1.05, 4);
        context.fill();
        drawRichText(context, label, x, 22, palette.muted, 10, 'center');
      } else {
        context.strokeStyle = EXAM_INK;
        context.lineWidth = STROKE_PX;
        context.rect(x - r * 0.6, -12 - r * 1.05, r * 1.2, r * 1.05);
        context.stroke();
        dimensionLine(context, Math.min(0, x), Math.max(0, x), 28, label);
      }
      drawRichText(context, `${mass} kg`, x, -22 - r * 2.3, palette.ink, 12, 'center');
    };
    child(-pair.d1, pair.m1, palette.blue, `${pair.d1.toFixed(1)} m`);
    child(distance, pair.m2, palette.red, `${distance.toFixed(2)} m`);
    if (isHard) {
      const centre = (PLANK_LENGTH / 2 - pivot) * scale;
      if (isTeaching) {
        arrow(context, centre, 0, centre, 30, palette.pink, 2, 7);
        drawRichText(context, `plank ${PLANK_MASS} kg`, centre + 6, 40, palette.pink, 10);
      } else {
        examArrow(context, centre, 0, centre, 30);
        drawRichText(context, 'F_plank', centre + LABEL_GAP_PX, 24, EXAM_INK, LABEL_TEXT_PX);
      }
    }
    context.restore();
    geometry.current = { pivotX: px, scale, kidX: px + distance * scale * Math.cos(tilt.current), kidY: py + distance * scale * Math.sin(tilt.current) - 30 };
    if (isTeaching) drawRichText(context, torques.isBalanced ? 'BALANCED ✓' : 'DRAG THE RIGHT-HAND CHILD', 12, 20, torques.isBalanced ? palette.green : palette.muted, 10);
  };

  const pointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();

    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo) return;
    const { x, y } = pointer(event);
    if (Math.hypot(x - geo.kidX, y - geo.kidY) >= GRAB_RADIUS) return;
    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const geo = geometry.current;
    if (!geo || !isDragging.current) return;
    setDistance(clamp(Math.round((pointer(event).x - geo.pivotX) / geo.scale / SNAP_STEP) * SNAP_STEP, MIN_DISTANCE, maximum));
  };

  const onPointerUp = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    check(distance);
  };

  return (
    <div>
      <SimulationCanvas
        label="A seesaw with two children. Drag the right-hand child to balance it."
        height={{ wide: 300, narrow: 280 }}
        onDraw={draw}
        onAdvance={advance}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (isDragging.current = false)}
      />
      <ControlBar>
        <TeachingToggle label={TEACHING_TOGGLE_LABEL} isOn={isTeaching} onChange={setIsTeaching} />
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
            <span id={labelId}>Right-hand child's distance from pivot</span>
            <output>{distance.toFixed(2)} m</output>
          </div>
          <Slider aria-labelledby={labelId} size="small" value={distance} min={MIN_DISTANCE} max={maximum} step={SNAP_STEP} sx={{ color: 'var(--topic)' }} onChange={(_event, next) => setDistance(next as number)} onChangeCommitted={(_event, next) => check(next as number)} />
        </div>
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={() => deal(isHard)}>NEW PAIR</Button>
          <ToggleButton
            size="small"
            value="hard"
            selected={isHard}
            onChange={() => {
              setIsHard(!isHard);
              deal(!isHard);
            }}
          >
            Harder: off-centre pivot
          </ToggleButton>
        </div>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>{`Balanced ${score.balanced} · attempts ${score.attempts}`}</Typography>
        <Readout>
          Anticlockwise torque <strong>{fmt(torques.anticlockwise)} N m</strong> · Clockwise torque <strong>{fmt(torques.clockwise)} N m</strong>
        </Readout>
        <Typography role="status" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>{seesawNote(torques, isHard)}</Typography>
      </ControlBar>
    </div>
  );
};
