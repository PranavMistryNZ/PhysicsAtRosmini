import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { MathText } from '../../components/content/MathText';
import { Note } from '../../components/content/Note';
import { SelectControl, Readout } from '../../simulation/controls';
import { clear, line } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { PLAIN_TEXT, drawCross, drawGraphAxes } from './graphDrawing';
import { PRESETS, TRANSFORMS, axisLabel, equationTex, fitLine, plotRange, texName, transformById, verdictFor, type Fit, type PlotPreset, type Transform, type TransformId } from './plotter';

type Row = { readonly id: number; readonly x: string; readonly y: string; readonly on: boolean };
type Point = { readonly x: number; readonly X: number; readonly y: number; readonly on: boolean };

/** Router state a lab page sends with a data set of its own, such as the trolley or Snell results. */
export type PlotterHandoff = { readonly preset: PlotPreset };

const VERDICT_COLOR = { ok: 'success.main', info: 'text.secondary', bad: 'error.main' } as const;
const BLANK_ROWS = 5;
const CANVAS_HEIGHT = { wide: 300, narrow: 260 };
const CURVE_STEPS = 200;
const SPARE_ROWS_ON_CLEAR = 6;
let nextRowId = 0;

const blankRow = (): Row => ({ id: nextRowId++, x: '', y: '', on: true });
const rowsFor = (preset: PlotPreset): Row[] => {
  const filled = preset.x.map((x, index): Row => ({ id: nextRowId++, x: String(x), y: String(preset.y[index]), on: true }));
  const spare = Array.from({ length: Math.max(0, BLANK_ROWS - filled.length) }, blankRow);

  return [...filled, ...spare];
};

const pointsFor = (rows: readonly Row[], transform: Transform): Point[] =>
  rows
    .map((row) => ({ x: Number.parseFloat(row.x), y: Number.parseFloat(row.y), on: row.on }))
    .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y))
    .map((point) => ({ ...point, X: transform.apply(point.x) }))
    .filter((point) => Number.isFinite(point.X));

const drawPoints = (context: CanvasRenderingContext2D, points: readonly Point[], toX: (x: number) => number, toY: (y: number) => number, useTransformed: boolean) =>
  points.forEach((point) => drawCross(context, toX(useTransformed ? point.X : point.x), toY(point.y), point.on ? palette.orange : palette.grey));

export const GraphPlotter = () => {
  const [searchParams] = useSearchParams();
  const handoff = useLocation().state as PlotterHandoff | null;
  const startId = searchParams.get('preset') ?? 'q1';
  const start = handoff?.preset ?? PRESETS[startId] ?? PRESETS.q1!;

  const [presetId, setPresetId] = useState(handoff ? 'mine' : (PRESETS[startId] ? startId : 'q1'));
  const [loaded, setLoaded] = useState<PlotPreset>(start);
  const [rows, setRows] = useState(() => rowsFor(start));
  const [names, setNames] = useState({ xName: start.xName, xUnit: start.xUnit, yName: start.yName, yUnit: start.yUnit });
  const [transformId, setTransformId] = useState<TransformId>(start.transform);
  const [throughOrigin, setThroughOrigin] = useState(true);

  const transform = transformById(transformId);
  const points = pointsFor(rows, transform);
  const used = points.filter((point) => point.on);
  const fit = fitLine(used, throughOrigin);
  const verdict = verdictFor(fit, transformId);
  const xName = names.xName || 'x';
  const yName = names.yName || 'y';
  const xTex = transform.tex(texName(xName));
  const transformedUnit = transform.unit(names.xUnit);
  const gradientUnit = transform.gradientUnit(names.yUnit, names.xUnit);

  const options = [...Object.entries(PRESETS).map(([value, preset]) => ({ value, label: preset.name })), ...(handoff ? [{ value: 'mine', label: handoff.preset.name }] : [])];

  const load = (id: string) => {
    const preset = id === 'mine' ? handoff?.preset : PRESETS[id];
    if (!preset) return;

    setPresetId(id);
    setLoaded(preset);
    setRows(rowsFor(preset));
    setNames({ xName: preset.xName, xUnit: preset.xUnit, yName: preset.yName, yUnit: preset.yUnit });
    setTransformId('x');
  };

  const setRow = (id: number, change: Partial<Row>) => setRows((current) => current.map((row) => (row.id === id ? { ...row, ...change } : row)));
  const clearTable = () => {
    setPresetId('own');
    setLoaded(PRESETS.own!);
    setRows(Array.from({ length: SPARE_ROWS_ON_CLEAR }, blankRow));
  };

  const drawRaw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    if (!points.length) return;

    const [x0, x1] = plotRange(points.map((point) => point.x));
    const [y0, y1] = plotRange(points.map((point) => point.y));
    const space = drawGraphAxes(context, width, height, { x0, x1, y0, y1 }, axisLabel(xName, names.xUnit), axisLabel(yName, names.yUnit));

    if (fit && fit.r2 > 0.98) drawFittedCurve(context, space, { x0, x1, y0, y1 }, fit, transform);
    drawPoints(context, points, space.toX, space.toY, false);
  };

  const drawStraight = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    if (!points.length) return;

    const [x0, x1] = plotRange(points.map((point) => point.X));
    const [y0, y1] = plotRange(points.map((point) => point.y));
    const xLabel = transformId === 'x' ? axisLabel(xName, names.xUnit) : `calculated${transformedUnit ? ` [${transformedUnit}]` : ''}`;
    const space = drawGraphAxes(context, width, height, { x0, x1, y0, y1 }, xLabel, axisLabel(yName, names.yUnit));

    if (fit) drawFitLineWithTriangle(context, space, { x0, x1, y0, y1 }, fit);
    drawPoints(context, points, space.toX, space.toY, true);
  };

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <Box sx={{ display: 'grid', gap: 1.5, alignContent: 'start' }}>
          <SelectControl label="Load a data set" value={presetId} options={options} onChange={load} />
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
            <TextField size="small" label="x quantity (independent)" value={names.xName} onChange={(event) => setNames({ ...names, xName: event.target.value })} />
            <TextField size="small" label="x unit" value={names.xUnit} onChange={(event) => setNames({ ...names, xUnit: event.target.value })} />
            <TextField size="small" label="y quantity (dependent)" value={names.yName} onChange={(event) => setNames({ ...names, yName: event.target.value })} />
            <TextField size="small" label="y unit" value={names.yUnit} onChange={(event) => setNames({ ...names, yUnit: event.target.value })} />
          </Box>
          <Box component="table" sx={{ borderCollapse: 'collapse', '& td, & th': { p: 0.5 } }}>
            <thead>
              <tr>
                <th>x</th>
                <th>y</th>
                <th>use</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <TextField size="small" value={row.x} slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': 'x value' } }} onChange={(event) => setRow(row.id, { x: event.target.value })} />
                  </td>
                  <td>
                    <TextField size="small" value={row.y} slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': 'y value' } }} onChange={(event) => setRow(row.id, { y: event.target.value })} />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <Checkbox checked={row.on} slotProps={{ input: { 'aria-label': 'Use this point' } }} onChange={(event) => setRow(row.id, { on: event.target.checked })} />
                  </td>
                </tr>
              ))}
            </tbody>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button size="small" variant="outlined" onClick={() => setRows([...rows, blankRow()])}>
              + Add a row
            </Button>
            <Button size="small" variant="outlined" onClick={clearTable}>
              Clear the table
            </Button>
          </Box>
        </Box>

        <Box sx={{ display: 'grid', gap: 1.5, alignContent: 'start' }}>
          <Box>Plot y against:</Box>
          <ToggleButtonGroup exclusive size="small" value={transformId} aria-label="What to plot on the x-axis" onChange={(_event, next: TransformId | null) => next && setTransformId(next)}>
            {TRANSFORMS.map((option) => (
              <ToggleButton key={option.id} value={option.id}>
                {option.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <FormControlLabel control={<Checkbox checked={throughOrigin} onChange={(event) => setThroughOrigin(event.target.checked)} />} label="Line through the origin (most theories predict this)" />
          <Readout aria-live="polite">
            Gradient: <strong>{fit ? fmt(fit.m) + (gradientUnit ? ` ${gradientUnit}` : '') : '–'}</strong>
            <br />
            y-intercept: <strong>{fit ? (throughOrigin ? '0 (forced)' : fmt(fit.c)) : '–'}</strong>
            <br />
            How straight? (R²): <strong>{fit ? fit.r2.toFixed(4) : '–'}</strong>
          </Readout>
          <Note sx={{ color: VERDICT_COLOR[verdict.tone], fontWeight: 600 }}>{verdict.text}</Note>
          {fit && <MathText>{`$${equationTex(fit, texName(yName), xTex, throughOrigin)}$`}</MathText>}
          {loaded.hint && <MathText>{loaded.hint}</MathText>}
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <SimulationCanvas label="Raw data graph" height={CANVAS_HEIGHT} onDraw={drawRaw} />
        <SimulationCanvas label="Transformed data graph with line of best fit" height={CANVAS_HEIGHT} onDraw={drawStraight} />
      </Box>

      <Box component="table" sx={{ borderCollapse: 'collapse', '& td, & th': { p: 0.5, textAlign: 'left' } }}>
        <thead>
          <tr>
            <th>{axisLabel(xName, names.xUnit)}</th>
            <th>calculated column{transformedUnit ? ` [${transformedUnit}]` : ''}</th>
            <th>{axisLabel(yName, names.yUnit)}</th>
            <th>used</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point, index) => (
            <tr key={index}>
              <td>{point.x}</td>
              <td>{fmt(point.X, 3)}</td>
              <td>{point.y}</td>
              <td>{point.on ? '✓' : '–'}</td>
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  );
};

type Space = ReturnType<typeof drawGraphAxes>;
type Limits = { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number };

const clipToPlot = (context: CanvasRenderingContext2D, space: Space) => {
  context.save();
  context.beginPath();
  context.rect(space.left, space.top, space.right - space.left, space.bottom - space.top);
  context.clip();
};

const drawFittedCurve = (context: CanvasRenderingContext2D, space: Space, { x0, x1, y0, y1 }: Limits, fit: Fit, transform: Transform) => {
  const span = y1 - y0;
  let isDrawing = false;

  clipToPlot(context, space);
  context.strokeStyle = palette.cyan;
  context.lineWidth = 2;
  context.beginPath();
  for (let step = 0; step <= CURVE_STEPS; step++) {
    const x = x0 + ((x1 - x0) * step) / CURVE_STEPS;
    const transformed = transform.apply(x);
    const y = fit.m * transformed + fit.c;
    const isOffPlot = !Number.isFinite(transformed) || y < y0 - span || y > y1 + span;

    if (isOffPlot) {
      isDrawing = false;
      continue;
    }
    if (isDrawing) context.lineTo(space.toX(x), space.toY(y));
    else context.moveTo(space.toX(x), space.toY(y));
    isDrawing = true;
  }
  context.stroke();
  context.restore();
};

const TRIANGLE_FROM = 0.15;
const TRIANGLE_TO = 0.85;

const drawFitLineWithTriangle = (context: CanvasRenderingContext2D, space: Space, { x0, x1 }: Limits, fit: Fit) => {
  const xa = x0 + (x1 - x0) * TRIANGLE_FROM;
  const xb = x0 + (x1 - x0) * TRIANGLE_TO;
  const ya = fit.m * xa + fit.c;
  const yb = fit.m * xb + fit.c;

  clipToPlot(context, space);
  line(context, space.toX(x0), space.toY(fit.m * x0 + fit.c), space.toX(x1), space.toY(fit.m * x1 + fit.c), palette.cyan, 2.2);
  line(context, space.toX(xa), space.toY(ya), space.toX(xb), space.toY(ya), palette.yellow, 1.8, [5, 4]);
  line(context, space.toX(xb), space.toY(ya), space.toX(xb), space.toY(yb), palette.yellow, 1.8, [5, 4]);
  context.restore();

  drawRichText(context, `${PLAIN_TEXT}run = ${fmt(xb - xa)}`, (space.toX(xa) + space.toX(xb)) / 2, space.toY(ya) + (fit.m >= 0 ? 16 : -8), palette.yellow, 11, 'center');
  drawRichText(context, `${PLAIN_TEXT}rise = ${fmt(yb - ya)}`, space.toX(xb) - 6, (space.toY(ya) + space.toY(yb)) / 2, palette.yellow, 11, 'right');
};
