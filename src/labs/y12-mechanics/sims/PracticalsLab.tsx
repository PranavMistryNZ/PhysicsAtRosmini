import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fmt } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import {
  extensionOf,
  gradientThroughOrigin,
  hookeNote,
  hookeVerdict,
  isPastLimit,
  LOAD_POSITION,
  LOAD_STEP_KG,
  MAX_LOAD_KG,
  MAX_METER_NEWTONS,
  meanProduct,
  meterForce,
  newSpringConstant,
  rulerReading,
  torqueNote,
  torqueReading,
  ZERO_READING_CM,
  type Reading,
} from './practicalsMaths';
import { ScatterGraph } from './ScatterGraph';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimTabs } from '../../../simulation/SimTabs';
import { GRAVITY } from './signed';

type Practical = 'hooke' | 'torque';
type Row = { readonly kg: number; readonly force: number; readonly ruler: number; readonly isUsed: boolean };
type TorqueRow = { readonly d: number; readonly force: number };

const RULER_CM = 45;
const SPRING_COILS = 22;
const roundTo = (value: number, places: number) => Number(value.toFixed(places));

const HookeLab = () => {
  const [springConstant, setSpringConstant] = useState(25);
  const [loadKg, setLoadKg] = useState(0);
  const [rows, setRows] = useState<readonly Row[]>([]);
  const [guess, setGuess] = useState('');
  const [verdict, setVerdict] = useState<ReturnType<typeof hookeVerdict> | null>(null);
  const points = rows.map(({ ruler, force, isUsed }): Reading => ({ x: (ruler - ZERO_READING_CM) / 100, y: force, isUsed }));
  const gradient = gradientThroughOrigin(points, 3);
  const isBent = rows.some(({ force, isUsed }) => isUsed && isPastLimit(force, springConstant));

  const record = () => {
    if (loadKg === 0) return;
    const reading: Row = { kg: loadKg, force: loadKg * GRAVITY, ruler: rulerReading(loadKg, springConstant), isUsed: true };
    setRows([...rows.filter(({ kg }) => kg !== loadKg), reading].sort((a, b) => a.kg - b.kg));
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const top = 50;
    const cmPx = (height - top - 30) / RULER_CM;
    const toY = (cm: number) => top + cm * cmPx;
    const sx = width * 0.5;
    context.fillStyle = palette.ink;
    context.fillRect(14, top - 10, sx - 14 + 40, 8);
    context.fillRect(14, top - 10, 8, height - top);
    const rulerX = sx + 46;
    context.fillStyle = palette.grid;
    context.fillRect(rulerX, toY(0), 34, toY(RULER_CM) - toY(0));
    for (let cm = 0; cm <= RULER_CM; cm++) {
      line(context, rulerX, toY(cm), rulerX + (cm % 5 ? 7 : 14), toY(cm), palette.axis, 1);
      if (cm % 5 === 0) drawRichText(context, String(cm), rulerX + 30, toY(cm) + 4, palette.muted, 9, 'right');
    }
    drawRichText(context, 'cm', rulerX + 17, toY(RULER_CM) + 16, palette.muted, 10, 'center');

    const reading = ZERO_READING_CM + extensionOf(loadKg * GRAVITY, springConstant) * 100;
    const coilEnd = toY(reading) - 6;
    context.strokeStyle = palette.ink;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(sx, top);
    for (let i = 0; i <= SPRING_COILS; i++) context.lineTo(sx + (i === 0 || i === SPRING_COILS ? 0 : i % 2 ? 10 : -10), top + ((coilEnd - top) * i) / SPRING_COILS);
    context.stroke();
    line(context, sx, toY(reading), rulerX + 2, toY(reading), palette.orange, 2);
    if (loadKg > 0) {
      line(context, sx, toY(reading), sx, toY(reading) + 10, palette.ink, 2);
      const slots = Math.round(loadKg / LOAD_STEP_KG);
      for (let i = 0; i < slots; i++) {
        context.fillStyle = i === 0 ? palette.muted : palette.pink;
        context.fillRect(sx - 18, toY(reading) + 10 + i * 6, 36, 5);
      }
      drawRichText(context, `${Math.round(loadKg * 1000)} g`, sx - 26, toY(reading) + 20, palette.ink, 11, 'right');
    }

    const zoom = { x: 34, y: height - 130, width: sx - 80, height: 110 };
    if (zoom.width > 80) {
      context.fillStyle = palette.background;
      context.strokeStyle = palette.axis;
      context.lineWidth = 1;
      context.strokeRect(zoom.x, zoom.y, zoom.width, zoom.height);
      drawRichText(context, 'ZOOM', zoom.x + 8, zoom.y + 14, palette.muted, 9);
      const centre = zoom.y + zoom.height / 2;
      context.save();
      context.beginPath();
      context.rect(zoom.x, zoom.y + 18, zoom.width, zoom.height - 22);
      context.clip();
      for (let mm = Math.floor((reading - 1) * 10); mm <= Math.ceil((reading + 1) * 10); mm++) {
        const y = centre + (mm / 10 - reading) * 70;
        const tick = mm % 10 === 0 ? 30 : mm % 5 === 0 ? 20 : 10;
        line(context, zoom.x + zoom.width - 50, y, zoom.x + zoom.width - 50 + tick, y, palette.axis, 1);
        if (mm % 10 === 0) drawRichText(context, String(mm / 10), zoom.x + zoom.width - 56, y + 4, palette.ink, 11, 'right');
      }
      line(context, zoom.x + 8, centre, zoom.x + zoom.width - 22, centre, palette.orange, 2);
      context.restore();
    }
    drawRichText(context, `MYSTERY SPRING · LOAD ${Math.round(loadKg * 1000)} g`, 12, 20, palette.muted, 10);
  };

  return (
    <div>
      <h3>A · Finding the spring constant</h3>
      <p>
        <strong>Aim:</strong> find the spring constant k of a mystery spring. <strong>Method:</strong> add masses one at a time, read the pointer against the ruler, and record each reading. The hanger has a mass of 50 g.
      </p>
      <SimulationCanvas label="A spring hanging from a stand next to a ruler, with a zoomed view of the pointer" height={{ wide: 420, narrow: 380 }} onDraw={draw} />
      <ControlBar>
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="outlined" onClick={() => setLoadKg(Math.max(0, roundTo(loadKg - LOAD_STEP_KG, 2)))}>− 50 g</Button>
          <Button variant="outlined" onClick={() => setLoadKg(Math.min(MAX_LOAD_KG, roundTo(loadKg + LOAD_STEP_KG, 2)))}>+ 50 g</Button>
          <Button variant="contained" onClick={record}>RECORD READING</Button>
          <Button
            variant="outlined"
            onClick={() => {
              setSpringConstant(newSpringConstant(springConstant));
              setLoadKg(0);
              setRows([]);
              setGuess('');
              setVerdict(null);
            }}
          >
            New spring
          </Button>
        </div>
        <div style={{ gridColumn: '1 / -1', overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Mass (g)</TableCell>
                <TableCell>Force (N)</TableCell>
                <TableCell>Ruler (cm)</TableCell>
                <TableCell>Extension (cm)</TableCell>
                <TableCell>Use</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.kg}>
                  <TableCell>{Math.round(row.kg * 1000)}</TableCell>
                  <TableCell>{row.force.toFixed(2)}</TableCell>
                  <TableCell>{row.ruler.toFixed(1)}</TableCell>
                  <TableCell>{(row.ruler - ZERO_READING_CM).toFixed(1)}</TableCell>
                  <TableCell>
                    <Checkbox size="small" checked={row.isUsed} slotProps={{ input: { 'aria-label': 'Use this reading in the best-fit line' } }} onChange={(event) => setRows(rows.map((other) => (other === row ? { ...row, isUsed: event.target.checked } : other)))} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 12, color: 'text.secondary' }}>
          Reading with no load (hanger off): <strong>{ZERO_READING_CM.toFixed(1)} cm</strong>. Extension = ruler reading − this.
        </Typography>
      </ControlBar>
      <ScatterGraph label="Graph of force against extension with a best-fit line" height={{ wide: 300, narrow: 260 }} points={points} xLabel="extension (m)" yLabel="force (N)" xMin={0.05} yMin={1} gradient={gradient} />
      <ControlBar>
        <Readout>
          Gradient of best-fit line = k <strong>{gradient === null ? '–' : `${fmt(gradient)} N m⁻¹`}</strong>
        </Readout>
        <Typography sx={{ gridColumn: '1 / -1', fontSize: 13 }}>
          <MathText>{hookeNote(gradient, isBent)}</MathText>
        </Typography>
        <TextField label="Your answer for k (N m⁻¹)" type="number" size="small" value={guess} onChange={(event) => setGuess(event.target.value)} slotProps={{ htmlInput: { step: 'any', inputMode: 'decimal' } }} />
        <div style={{ gridColumn: '1 / -1' }}>
          <Button
            variant="outlined"
            onClick={() => {
              const value = parseFloat(guess);
              if (Number.isFinite(value)) setVerdict(hookeVerdict(value, springConstant));
            }}
          >
            Check my k
          </Button>
        </div>
        {verdict && (
          <Typography role="status" sx={{ gridColumn: '1 / -1', fontSize: 13, color: verdict.isClose ? 'success.main' : 'error.main' }}>
            {verdict.text}
          </Typography>
        )}
      </ControlBar>
    </div>
  );
};

const TorqueLab = () => {
  const [loadGrams, setLoadGrams] = useState(200);
  const [distance, setDistance] = useState(0.5);
  const [rows, setRows] = useState<readonly TorqueRow[]>([]);
  const [isInverse, setIsInverse] = useState(false);
  const points = rows.map(({ d, force }): Reading => ({ x: d, y: isInverse ? 1 / force : force, isUsed: true }));
  const gradient = isInverse ? gradientThroughOrigin(points, 3) : null;
  const product = meanProduct(rows);
  const force = meterForce(loadGrams, distance);

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const x0 = 60;
    const scale = width - 120;
    const rulerY = height * 0.5;
    const toX = (metres: number) => x0 + metres * scale;
    context.fillStyle = palette.ink;
    context.fillRect(x0 - 26, 20, 8, height - 30);
    context.fillRect(x0 - 26, rulerY - 3, 26, 6);
    context.fillStyle = palette.grid;
    context.strokeStyle = palette.ink;
    context.lineWidth = 1.5;
    context.fillRect(toX(0), rulerY - 7, scale, 14);
    context.strokeRect(toX(0), rulerY - 7, scale, 14);
    for (let cm = 0; cm <= 100; cm += 10) {
      line(context, toX(cm / 100), rulerY - 7, toX(cm / 100), rulerY - 1, palette.axis, 1);
      if (width > 500 || cm % 20 === 0) drawRichText(context, String(cm), toX(cm / 100), rulerY + 20, palette.muted, 9, 'center');
    }
    context.fillStyle = palette.ink;
    context.beginPath();
    context.arc(toX(0) + 4, rulerY, 3.5, 0, Math.PI * 2);
    context.fill();
    drawRichText(context, 'pivot', toX(0), rulerY + 34, palette.muted, 10, 'center');
    line(context, toX(LOAD_POSITION), rulerY + 7, toX(LOAD_POSITION), rulerY + 26, palette.ink, 1.5);
    for (let i = 0; i < loadGrams / 50; i++) {
      context.fillStyle = i === 0 ? palette.muted : palette.pink;
      context.fillRect(toX(LOAD_POSITION) - 14, rulerY + 26 + i * 5, 28, 4);
    }
    drawRichText(context, `${loadGrams} g`, toX(LOAD_POSITION) + 20, rulerY + 40, palette.ink, 11);

    const meterX = toX(distance);
    line(context, meterX, rulerY - 7, meterX, rulerY - 26, palette.ink, 1.5);
    context.fillStyle = palette.grid;
    context.strokeStyle = palette.axis;
    context.fillRect(meterX - 13, rulerY - 92, 26, 66);
    context.strokeRect(meterX - 13, rulerY - 92, 26, 66);
    const pointerY = rulerY - 88 + Math.min(1, force / MAX_METER_NEWTONS) * 56;
    line(context, meterX - 9, pointerY, meterX + 9, pointerY, palette.orange, 2);
    const isNearEdge = meterX > width - 130;
    const side = isNearEdge ? -18 : 18;
    const align = isNearEdge ? 'right' : 'left';
    const isOver = force > MAX_METER_NEWTONS;
    drawRichText(context, 'force meter', meterX + side, rulerY - 76, palette.muted, 10, align);
    drawRichText(context, isOver ? 'over 10 N!' : `${fmt(Math.round(force * 10) / 10, 2)} N`, meterX + side, rulerY - 60, isOver ? palette.red : palette.orange, 13, align);
    drawRichText(context, `RULER LEVEL · d = ${(distance * 100).toFixed(0)} cm`, 12, 20, palette.muted, 10);
  };

  return (
    <div>
      <h3>B · How does the force needed depend on distance?</h3>
      <p>
        <strong>Aim:</strong> find how the force F needed to hold a metre ruler level depends on the distance d from the pivot. The ruler is pivoted at its 0 cm end, a load hangs at 20 cm, and a force meter pulls straight up at d. <strong>Method:</strong> move the force meter, record F, then plot F against d and 1/F against d.
      </p>
      <SimulationCanvas label="A metre ruler pivoted at one end, with a load and a force meter" height={{ wide: 300, narrow: 220 }} onDraw={draw} />
      <ControlBar>
        <SliderControl
          label="Load at 20 cm"
          value={loadGrams}
          text={`${loadGrams} g`}
          min={100}
          max={500}
          step={50}
          onChange={(next) => {
            setLoadGrams(next);
            setRows([]);
          }}
        />
        <SliderControl label="Force meter position, d" value={distance} text={`${(distance * 100).toFixed(0)} cm`} min={0.3} max={1} step={0.05} onChange={setDistance} />
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            onClick={() => setRows([...rows.filter((row) => Math.abs(row.d - distance) > 1e-6), { d: distance, force: torqueReading(loadGrams, distance) }].sort((a, b) => a.d - b.d))}
          >
            RECORD READING
          </Button>
          <Button variant="outlined" onClick={() => setRows([])}>Clear table</Button>
        </div>
        <div style={{ gridColumn: '1 / -1', overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>d (m)</TableCell>
                <TableCell>F (N)</TableCell>
                <TableCell>1/F (N⁻¹)</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.d}>
                  <TableCell>{row.d.toFixed(2)}</TableCell>
                  <TableCell>{row.force.toFixed(1)}</TableCell>
                  <TableCell>{(1 / row.force).toFixed(3)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </ControlBar>
      <SegmentedControl<'F' | 'inv'> label="Graph" value={isInverse ? 'inv' : 'F'} options={[['F', 'F against d'], ['inv', '1/F against d']]} onChange={(next) => setIsInverse(next === 'inv')} />
      <ScatterGraph
        label="Graph of the readings"
        height={{ wide: 300, narrow: 260 }}
        points={points}
        xLabel="d (m)"
        yLabel={isInverse ? '1/F (N⁻¹)' : 'F (N)'}
        xMin={1}
        yMin={isInverse ? 0.5 : 3}
        gradient={gradient}
        curve={!isInverse && rows.length >= 3 ? (x) => product / x : null}
      />
      <Typography sx={{ fontSize: 13 }}>
        <MathText>{torqueNote(isInverse, rows, loadGrams)}</MathText>
      </Typography>
      <p>
        <strong>Why transform the data?</strong> F against d is a curve (F gets smaller as d gets bigger), and it is hard to tell by eye exactly what kind of curve it is. If <MathText>{'$F \\times d = \\text{constant}$'}</MathText>, then <MathText>{'$\\frac{1}{F}=d\\div\\text{constant}$'}</MathText>, so a graph of <MathText>{'$\\frac{1}{F}$'}</MathText> against <MathText>{'$d$'}</MathText> is a <strong>straight line through the origin</strong>. A straight line is easy to test, and its gradient gives <MathText>{'$\\frac{1}{\\text{total clockwise torque}}$'}</MathText>.
      </p>
    </div>
  );
};

export const PracticalsLab = () => {
  const [practical, setPractical] = useState<Practical>('hooke');

  return (
    <SimTabs<Practical> label="Practical" value={practical} options={[['hooke', "A · Hooke's law"], ['torque', 'B · Investigating torques']]} onChange={setPractical}>
      {practical === 'hooke' ? <HookeLab /> : <TorqueLab />}
    </SimTabs>
  );
};
