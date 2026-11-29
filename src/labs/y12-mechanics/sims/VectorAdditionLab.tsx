import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { resultantArrow } from './resultantArrow';
import { clamp, signed } from './signed';
import { additionNote, directionText, EAST_RANGE, NORTH_RANGE, PRESETS, randomParts, resultOf, vectorText, type Operation, type Parts } from './vectorMaths';

const GRAB_RADIUS = 26;
const RANDOM_LABEL = 'Random';

type Geometry = { readonly toPoint: (x: number, y: number) => readonly [number, number]; readonly toMetres: (px: number, py: number) => readonly [number, number] };
type Handle = 'A' | 'B';

export const VectorAdditionLab = () => {
  const [parts, setParts] = useState<Parts>({ ax: 3, ay: 0, bx: 0, by: 4 });
  const [preset, setPreset] = useState<string | null>(PRESETS[0]?.label ?? null);
  const [operation, setOperation] = useState<Operation>('add');
  const [hasParallelogram, setHasParallelogram] = useState(false);
  const [dragging, setDragging] = useState<Handle | null>(null);
  const [hover, setHover] = useState<Handle | null>(null);
  const geometry = useRef<Geometry | null>(null);
  const { ax, ay } = parts;
  const { bx, by, rx, ry } = resultOf(parts, operation);
  const size = Math.hypot(rx, ry);

  const edit = (next: Parts) => {
    setParts(next);
    setPreset(null);
  };

  const choosePreset = (label: string) => {
    setPreset(label);
    setParts(label === RANDOM_LABEL ? randomParts() : (PRESETS.find((each) => each.label === label)?.parts ?? parts));
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const spanX = 2 * EAST_RANGE * 2 + 1;
    const spanY = 2 * NORTH_RANGE * 2 + 1;
    const unit = Math.min((width - 40) / spanX, (height - 40) / spanY);
    const ox = width / 2;
    const oy = height / 2;
    const toPoint = (x: number, y: number) => [ox + x * unit, oy - y * unit] as const;
    geometry.current = { toPoint, toMetres: (px, py) => [(px - ox) / unit, (oy - py) / unit] };

    for (let i = -Math.floor(ox / unit); i <= Math.floor((width - ox) / unit); i++) line(context, Math.round(ox + i * unit) + 0.5, 0, Math.round(ox + i * unit) + 0.5, height, palette.grid, 1);
    for (let j = -Math.floor(oy / unit); j <= Math.floor((height - oy) / unit); j++) line(context, 0, Math.round(oy + j * unit) + 0.5, width, Math.round(oy + j * unit) + 0.5, palette.grid, 1);
    line(context, 0, oy, width, oy, palette.axis, 1.2);
    line(context, ox, 0, ox, height, palette.axis, 1.2);
    drawRichText(context, 'N', ox + 6, 14, palette.muted, 11);
    drawRichText(context, 'E', width - 12, oy - 6, palette.muted, 11);
    drawRichText(context, '1 square = 1 m', 12, height - 10, palette.muted, 10);

    const [originX, originY] = toPoint(0, 0);
    const [aX, aY] = toPoint(ax, ay);
    const [tipX, tipY] = toPoint(rx, ry);
    if (hasParallelogram && (ax || ay) && (bx || by)) {
      const [sideX, sideY] = toPoint(bx, by);
      context.save();
      context.globalAlpha = 0.45;
      line(context, originX, originY, sideX, sideY, palette.orange, 2, [5, 5]);
      line(context, sideX, sideY, tipX, tipY, palette.cyan, 2, [5, 5]);
      context.restore();
    }
    if (rx && ry) {
      context.save();
      context.globalAlpha = 0.5;
      context.strokeStyle = palette.green;
      context.setLineDash([3, 4]);
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(originX, originY);
      context.lineTo(toPoint(rx, 0)[0], originY);
      context.lineTo(tipX, tipY);
      context.stroke();
      context.restore();
    }
    if (ax || ay) arrow(context, originX, originY, aX, aY, palette.cyan, 3.5, 12);
    if (bx || by) arrow(context, aX, aY, tipX, tipY, palette.orange, 3.5, 12);
    const isInLine = Math.abs(ax * by - ay * bx) < 1e-9;
    let shiftX = 0;
    let shiftY = 0;
    if (isInLine && (rx || ry)) {
      const dx = tipX - originX;
      const dy = tipY - originY;
      const length = Math.hypot(dx, dy);
      shiftX = (dy / length) * 18;
      shiftY = (-dx / length) * 18;
    }
    if (rx || ry) resultantArrow(context, originX + shiftX, originY + shiftY, tipX + shiftX, tipY + shiftY, palette.green, 4, 13);

    const label = (text: string, fromX: number, fromY: number, toX: number, toY: number, color: string) => {
      const dx = toX - fromX;
      const dy = toY - fromY;
      const length = Math.hypot(dx, dy) || 1;
      drawRichText(context, text, (fromX + toX) / 2 - (dy / length) * 14, (fromY + toY) / 2 + (dx / length) * 14 + 4, color, 13, 'center');
    };
    if (ax || ay) label('A', originX, originY, aX, aY, palette.cyan);
    if (bx || by) label(operation === 'sub' ? '−B' : 'B', aX, aY, tipX, tipY, palette.orange);
    if (rx || ry) {
      const dx = tipX - originX;
      const dy = tipY - originY;
      const length = Math.hypot(dx, dy) || 1;
      const middleX = originX + shiftX + dx * 0.62;
      const middleY = originY + shiftY + dy * 0.62;
      let nx = -dy / length;
      let ny = dx / length;
      if (isInLine) {
        nx = dy / length;
        ny = -dx / length;
      } else if (nx * (aX - middleX) + ny * (aY - middleY) > 0) {
        nx = -nx;
        ny = -ny;
      }
      drawRichText(context, operation === 'sub' ? 'A − B' : 'A + B', middleX + nx * 16, middleY + ny * 16 + 4, palette.green, 13, Math.abs(nx) < 0.3 ? 'center' : nx > 0 ? 'left' : 'right');
    }
    const active = dragging ?? hover;
    if (active) {
      const [handleX, handleY] = active === 'A' ? [aX, aY] : [tipX, tipY];
      context.save();
      context.globalAlpha = 0.22;
      context.fillStyle = active === 'A' ? palette.cyan : palette.orange;
      context.beginPath();
      context.arc(handleX, handleY, 16, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
    context.fillStyle = palette.muted;
    context.beginPath();
    context.arc(originX, originY, 3, 0, Math.PI * 2);
    context.fill();
  };

  const handleAt = (event: PointerEvent<HTMLCanvasElement>): Handle | null => {
    const frame = geometry.current;
    if (!frame) return null;
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const [aX, aY] = frame.toPoint(ax, ay);
    const [bX, bY] = frame.toPoint(rx, ry);
    const nearA = Math.hypot(x - aX, y - aY);
    const nearB = Math.hypot(x - bX, y - bY);
    if (Math.min(nearA, nearB) > GRAB_RADIUS) return null;

    return nearB <= nearA ? 'B' : 'A';
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const handle = handleAt(event);
    if (!handle) return;
    setDragging(handle);
    setPreset(null);
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const frame = geometry.current;
    if (!frame) return;
    if (!dragging) {
      setHover(handleAt(event));
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const [mx, my] = frame.toMetres(event.clientX - box.left, event.clientY - box.top);
    if (dragging === 'A') {
      edit({ ...parts, ax: clamp(Math.round(mx), -EAST_RANGE, EAST_RANGE), ay: clamp(Math.round(my), -NORTH_RANGE, NORTH_RANGE) });
      return;
    }
    const sign = operation === 'sub' ? -1 : 1;
    edit({ ...parts, bx: clamp(sign * (Math.round(mx) - ax), -EAST_RANGE, EAST_RANGE), by: clamp(sign * (Math.round(my) - ay), -NORTH_RANGE, NORTH_RANGE) });
  };

  const end = () => setDragging(null);

  return (
    <div>
      <ToggleButtonGroup exclusive size="small" aria-label="Examples" value={preset} onChange={(_event, next: string | null) => next && choosePreset(next)} sx={{ flexWrap: 'wrap', mb: 1 }}>
        {[...PRESETS.map(({ label }) => label), RANDOM_LABEL].map((label) => (
          <ToggleButton key={label} value={label}>{label}</ToggleButton>
        ))}
      </ToggleButtonGroup>
      <SimulationCanvas
        label="Grid with two displacement vectors drawn tip to tail and their resultant. Drag an arrowhead to change a vector."
        height={{ wide: 420, narrow: 320 }}
        onDraw={draw}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
      />
      <ControlBar>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>{dragging ? `DRAGGING ${dragging}` : 'DRAG AN ARROWHEAD TO CHANGE A VECTOR'}</Typography>
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <ToggleButtonGroup exclusive size="small" aria-label="Operation" value={operation} onChange={(_event, next: Operation | null) => next && setOperation(next)}>
            <ToggleButton value="add">A + B</ToggleButton>
            <ToggleButton value="sub">A − B</ToggleButton>
          </ToggleButtonGroup>
          <Button variant={hasParallelogram ? 'contained' : 'outlined'} aria-pressed={hasParallelogram} onClick={() => setHasParallelogram((on) => !on)}>Show parallelogram</Button>
        </div>
        <SliderControl label="A, east part" value={ax} text={`${signed(ax, 0, true)} m`} min={-EAST_RANGE} max={EAST_RANGE} step={1} onChange={(next) => edit({ ...parts, ax: next })} />
        <SliderControl label="A, north part" value={ay} text={`${signed(ay, 0, true)} m`} min={-NORTH_RANGE} max={NORTH_RANGE} step={1} onChange={(next) => edit({ ...parts, ay: next })} />
        <SliderControl label="B, east part" value={parts.bx} text={`${signed(parts.bx, 0, true)} m`} min={-EAST_RANGE} max={EAST_RANGE} step={1} onChange={(next) => edit({ ...parts, bx: next })} />
        <SliderControl label="B, north part" value={parts.by} text={`${signed(parts.by, 0, true)} m`} min={-NORTH_RANGE} max={NORTH_RANGE} step={1} onChange={(next) => edit({ ...parts, by: next })} />
        <Readout>
          A <strong>{vectorText(ax, ay)}</strong> · B <strong>{vectorText(parts.bx, parts.by)}</strong> · {operation === 'sub' ? 'Resultant, A − B' : 'Resultant, A + B'} <strong>{fmt(size)} m</strong> · Direction{' '}
          <strong>{size < 1e-9 ? 'none' : directionText(rx, ry)}</strong>
        </Readout>
        <Typography component="div" sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{additionNote(parts, operation)}</MathText>
        </Typography>
      </ControlBar>
    </div>
  );
};
