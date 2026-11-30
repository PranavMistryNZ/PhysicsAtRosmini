import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import ToggleButton from '@mui/material/ToggleButton';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { arrow, clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { bungGradient, bungNote, bungPeriod, bungPoints, judgeTiming, REVOLUTIONS, type BungRow } from './bungMaths';
import { ScatterGraph } from './ScatterGraph';
import { GRAVITY } from './signed';

const NARROW_CANVAS = 640;
const HANGING_STEP = 0.05;

type Watch = { isRunning: boolean; time: number; passes: number; last: number | null };

const freshWatch = (): Watch => ({ isRunning: false, time: 0, passes: 0, last: null });

export const BungLab = () => {
  const [hanging, setHanging] = useState(0.1);
  const [radius, setRadius] = useState(0.6);
  const [rows, setRows] = useState<readonly BungRow[]>([]);
  const [isCounting, setIsCounting] = useState(true);
  const [verdict, setVerdict] = useState<ReturnType<typeof judgeTiming> | null>(null);
  const [shown, setShown] = useState<Watch>(freshWatch);
  const [, redraw] = useState(0);
  const angle = useRef(0);
  const watch = useRef<Watch>(freshWatch());

  const resetWatch = () => {
    watch.current = freshWatch();
    setShown({ ...watch.current });
  };

  const advance = (dt: number) => {
    const before = Math.floor(angle.current / (2 * Math.PI));
    angle.current += (2 * Math.PI * dt) / bungPeriod(hanging, radius);
    if (!watch.current.isRunning) return;
    if (Math.floor(angle.current / (2 * Math.PI)) > before) watch.current.passes++;
    watch.current.time += dt;
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const isNarrow = width < NARROW_CANVAS;
    const outer = isNarrow ? Math.min(width * 0.36, height * 0.22) : Math.min(height * 0.42, width * 0.25);
    const cx = isNarrow ? width / 2 : width * 0.3;
    const cy = isNarrow ? outer + 30 : height / 2;
    const radiusPx = outer * (radius / 0.9);
    drawRichText(context, 'TOP VIEW', cx - outer, 44, palette.muted, 10);
    context.save();
    context.strokeStyle = palette.axis;
    context.lineWidth = 1;
    context.setLineDash([4, 6]);
    context.beginPath();
    context.arc(cx, cy, radiusPx, 0, Math.PI * 2);
    context.stroke();
    context.restore();
    line(context, cx + radiusPx + 6, cy, cx + radiusPx + 22, cy, palette.orange, 3);
    drawRichText(context, 'marker', cx + radiusPx + 26, cy + 4, palette.orange, 11);
    const bx = cx + radiusPx * Math.cos(angle.current);
    const by = cy - radiusPx * Math.sin(angle.current);
    line(context, cx, cy, bx, by, palette.ink, 1.5);
    context.fillStyle = palette.grid;
    context.strokeStyle = palette.axis;
    context.beginPath();
    context.arc(cx, cy, 7, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.fillStyle = palette.cyan;
    context.beginPath();
    context.arc(bx, by, 9, 0, Math.PI * 2);
    context.fill();

    const sx = isNarrow ? width / 2 : width * 0.75;
    const sideTop = isNarrow ? cy + outer + 50 : 60;
    const k = (isNarrow ? 0.7 : 1) * (height * 0.35);
    const tubeBottom = sideTop + k * 0.55;
    drawRichText(context, 'SIDE VIEW', sx - 70, sideTop - 18, palette.muted, 10);
    context.fillStyle = palette.grid;
    context.fillRect(sx - 5, sideTop, 10, k * 0.55);
    context.strokeRect(sx - 5, sideTop, 10, k * 0.55);
    const bungX = sx + Math.cos(angle.current) * radiusPx * 0.55;
    line(context, sx, sideTop, bungX, sideTop - 4, palette.ink, 1.5);
    line(context, sx, tubeBottom, sx, tubeBottom + 26, palette.ink, 1.5);
    context.fillStyle = palette.cyan;
    context.beginPath();
    context.arc(bungX, sideTop - 4, 7, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = palette.orange;
    context.fillRect(sx - 4, tubeBottom + 6, 8, 4);
    drawRichText(context, 'clip', sx + 10, tubeBottom + 12, palette.muted, 10);
    context.fillStyle = palette.pink;
    for (let i = 0; i < Math.round(hanging / HANGING_STEP); i++) context.fillRect(sx - 14, tubeBottom + 26 + i * 6, 28, 5);
    drawRichText(context, `M = ${Math.round(hanging * 1000)} g`, sx + 20, tubeBottom + 36, palette.ink, 11);
    arrow(context, sx - 24, tubeBottom + 30, sx - 24, tubeBottom + 60, palette.pink, 2, 7);
    drawRichText(context, 'Mg', sx - 30, tubeBottom + 56, palette.pink, 11, 'right');
    drawRichText(context, shown.isRunning ? 'TIMING…' : 'BUNG SPINNING', 12, 20, palette.muted, 10);
  };

  const seconds = shown.isRunning ? shown.time : (shown.last ?? 0);
  const count = shown.passes === 1 ? '1 revolution' : `${shown.passes} revolutions`;

  return (
    <div>
      <SimulationCanvas
        label="Top view of a bung whirling in a circle, and a side view of the apparatus"
        height={{ wide: 400, narrow: 600 }}
        onDraw={draw}
        onAdvance={advance}
        onReadout={() => setShown({ ...watch.current })}
      />
      <ControlBar>
        <SliderControl label="Hanging mass, M" value={hanging} text={`${Math.round(hanging * 1000)} g`} min={0.05} max={0.25} step={0.05} onChange={(next) => { setHanging(next); resetWatch(); }} />
        <SliderControl label="Radius, r" value={radius} text={`${radius.toFixed(1)} m`} min={0.4} max={0.9} step={0.1} onChange={(next) => { setRadius(next); resetWatch(); }} />
        <Typography sx={{ gridColumn: '1 / -1' }} aria-live="off">
          <strong>{seconds.toFixed(2)} s</strong> <small>{isCounting && (shown.isRunning || shown.last !== null) ? count : ''}</small>
        </Typography>
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            onClick={() => {
              if (watch.current.isRunning) {
                watch.current.isRunning = false;
                watch.current.last = watch.current.time;
              } else watch.current = { isRunning: true, time: 0, passes: 0, last: null };
              setShown({ ...watch.current });
              setVerdict(null);
              redraw((n) => n + 1);
            }}
          >
            {shown.isRunning ? 'STOP STOPWATCH' : 'START STOPWATCH'}
          </Button>
          <Button variant="outlined" onClick={resetWatch}>Reset</Button>
          <Button
            variant="outlined"
            onClick={() => {
              const judged = judgeTiming(hanging, radius, watch.current.last, watch.current.isRunning);
              setVerdict(judged);
              if (!judged.row) return;
              setRows([...rows, judged.row]);
              resetWatch();
            }}
          >
            Record time
          </Button>
          <ToggleButton size="small" value="help" selected={isCounting} onChange={() => setIsCounting(!isCounting)}>
            Count revolutions for me
          </ToggleButton>
        </div>
        {verdict && (
          <Typography role="status" sx={{ gridColumn: '1 / -1', fontSize: 13, color: verdict.kind === 'ok' ? 'success.main' : verdict.kind === 'bad' ? 'error.main' : 'text.secondary' }}>
            {verdict.text}
          </Typography>
        )}
        <div style={{ gridColumn: '1 / -1', overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>M (kg)</TableCell>
                <TableCell>Mg (N)</TableCell>
                <TableCell>r (m)</TableCell>
                <TableCell>{REVOLUTIONS}T (s)</TableCell>
                <TableCell>T (s)</TableCell>
                <TableCell>v (m s⁻¹)</TableCell>
                <TableCell><MathText>{'$F_{c}$ (N)'}</MathText></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, index) => (
                <TableRow key={index}>
                  <TableCell>{row.hanging.toFixed(2)}</TableCell>
                  <TableCell>{(row.hanging * GRAVITY).toFixed(2)}</TableCell>
                  <TableCell>{row.radius.toFixed(1)}</TableCell>
                  <TableCell>{row.tenPeriods.toFixed(2)}</TableCell>
                  <TableCell>{row.period.toFixed(3)}</TableCell>
                  <TableCell>{row.speed.toFixed(2)}</TableCell>
                  <TableCell>{row.force.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>
          <MathText>{'$v = \\frac{2\\pi r}{T}$ and $F_{c} = \\frac{mv^{2}}{r}$, with $m = 0.025\\,\\mathrm{kg}$.'}</MathText>
        </Typography>
      </ControlBar>
      <ScatterGraph label="Graph of centripetal force against hanging weight" height={{ wide: 300, narrow: 260 }} points={bungPoints(rows)} xLabel="hanging weight Mg (N)" yLabel="Fc = mv²/r (N)" xMin={2.6} yMin={2.6} gradient={bungGradient(rows)} reference="Fc = Mg" />
      <Typography sx={{ fontSize: 13 }}>
        <MathText>{bungNote(rows)}</MathText>
      </Typography>
    </div>
  );
};
