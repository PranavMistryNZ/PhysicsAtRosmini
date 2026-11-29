import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Note } from '../../components/content/Note';
import { useLabPath } from '../../components/layout/LabPath';
import { ControlBar, SliderControl } from '../../simulation/controls';
import { arrow, clear, line } from '../../simulation/drawing';
import { fixed } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import type { PlotterHandoff } from './GraphPlotter';
import { GOOD_GRAPH_READINGS, MIN_READINGS_TO_PLOT, RADIANS_PER_DEGREE, READING_TOLERANCE, addReading, randomIndex, refractionAngle, snellPreset, type Reading } from './snell';

const NARROW_PX = 600;
const MAX_ANGLE = 85;
const START_ANGLE = 30;

/** Tick length for a degree mark: longest every ten degrees, then every five, then the rest. */
const tickLength = (degrees: number, [ten, five, one]: readonly [number, number, number]) => {
  if (degrees % 10 === 0) return ten;

  return degrees % 5 === 0 ? five : one;
};

const drawScene =({ context, width, height }: CanvasFrame, incidence: number, refraction: number) => {
  clear(context, width, height);
  const isNarrow = width < NARROW_PX;
  const cx = isNarrow ? width / 2 : width * 0.4;
  const cy = height * (isNarrow ? 0.3 : 0.38);
  const radius = Math.min(isNarrow ? width * 0.38 : width * 0.3, height * 0.52);
  const a = incidence * RADIANS_PER_DEGREE;
  const b = refraction * RADIANS_PER_DEGREE;
  const scaleRadius = radius + 6;

  context.fillStyle = palette.cyan;
  context.globalAlpha = 0.14;
  context.beginPath();
  context.moveTo(cx - radius, cy);
  context.arc(cx, cy, radius, 0, Math.PI);
  context.closePath();
  context.fill();
  context.globalAlpha = 1;
  context.strokeStyle = palette.ink;
  context.lineWidth = 2;
  context.stroke();

  // Protractor scale below the block, measured from the normal (straight down).
  for (let degrees = -90; degrees <= 90; degrees++) {
    const angle = Math.PI / 2 - degrees * RADIANS_PER_DEGREE;
    const isTen = degrees % 10 === 0;
    const tick = tickLength(degrees, [14, 9, 5]);
    line(context, cx + scaleRadius * Math.cos(angle), cy + scaleRadius * Math.sin(angle), cx + (scaleRadius + tick) * Math.cos(angle), cy + (scaleRadius + tick) * Math.sin(angle), palette.muted, isTen ? 1.5 : 1);
    if (isTen && Math.abs(degrees) < 90) drawRichText(context, `​${Math.abs(degrees)}`, cx + (scaleRadius + 26) * Math.cos(angle), cy + (scaleRadius + 26) * Math.sin(angle) + 4, palette.muted, 10, 'center');
  }

  line(context, cx, cy - radius * 0.9, cx, cy + scaleRadius + 18, palette.muted, 1, [5, 5]);
  drawRichText(context, '​normal', cx + 6, cy - radius * 0.85, palette.muted, 11);

  const incoming = radius * 0.95;
  line(context, cx - incoming * Math.sin(a), cy - incoming * Math.cos(a), cx, cy, palette.orange, 2.5);
  arrow(context, cx - incoming * 0.6 * Math.sin(a), cy - incoming * 0.6 * Math.cos(a), cx - incoming * 0.4 * Math.sin(a), cy - incoming * 0.4 * Math.cos(a), palette.orange, 2.5, 9);
  line(context, cx, cy, cx + (scaleRadius + 30) * Math.sin(b), cy + (scaleRadius + 30) * Math.cos(b), palette.orange, 2.5);
  drawRichText(context, `​θi = ${incidence}°`, cx - 70, cy - 20, palette.orange, 13, 'right');
  drawRichText(context, '​air', 12, 44, palette.ink, 12);
  drawRichText(context, '​glass', cx - radius + 8, cy + 22, palette.ink, 12);

  // Magnified view of the scale where the refracted ray crosses it.
  const boxX = isNarrow ? 8 : width * 0.72;
  const boxY = isNarrow ? height - 120 : height * 0.25;
  const boxWidth = isNarrow ? width - 16 : width * 0.25;
  const boxHeight = 100;
  const degrees = refraction;
  const pixelsPerDegree = boxWidth / 12;
  context.fillStyle = palette.background;
  context.strokeStyle = palette.frameBorder;
  context.lineWidth = 1;
  context.fillRect(boxX, boxY, boxWidth, boxHeight);
  context.strokeRect(boxX, boxY, boxWidth, boxHeight);
  drawRichText(context, '​magnified scale', boxX + 6, boxY + 14, palette.muted, 10);

  const mid = boxX + boxWidth / 2;
  const base = boxY + 70;
  const first = Math.floor(degrees) - 6;
  for (let g = first; g <= first + 13; g++) {
    const x = mid + (g - degrees) * pixelsPerDegree;
    if (x < boxX + 2 || x > boxX + boxWidth - 2) continue;

    const tick = tickLength(g, [30, 22, 14]);
    line(context, x, base, x, base - tick, palette.ink, g % 5 === 0 ? 2 : 1);
    if (g % 5 === 0) drawRichText(context, `​${g}`, x, base + 14, palette.ink, 11, 'center');
  }
  line(context, mid, boxY + 20, mid, base + 18, palette.orange, 3);
};

export const SnellLab = () => {
  const navigate = useNavigate();
  const labPath = useLabPath();
  const [index] = useState(() => randomIndex());
  const [incidence, setIncidence] = useState(START_ANGLE);
  const [typed, setTyped] = useState('');
  const [readings, setReadings] = useState<readonly Reading[]>([]);
  const [message, setMessage] = useState<{ readonly tone: 'ok' | 'info' | 'bad'; readonly text: string }>();
  const refraction = refractionAngle(incidence, index);

  const record = () => {
    const value = Number.parseFloat(typed);
    if (!Number.isFinite(value)) return setMessage({ tone: 'info', text: 'Type the angle of refraction you read off the protractor.' });
    if (Math.abs(value - refraction) > READING_TOLERANCE) return setMessage({ tone: 'bad', text: "That's more than 2° from where the ray crosses the scale. Look again: read from the normal, using the magnified view." });
    if (readings.some((reading) => reading.incidence === incidence)) return setMessage({ tone: 'info', text: 'You already have a reading at this angle. Choose a different angle of incidence.' });

    const next = addReading(readings, { incidence, refraction: Math.round(value) });
    const remaining = GOOD_GRAPH_READINGS - next.length;
    setReadings(next);
    setTyped('');
    setMessage({
      tone: 'ok',
      text: `Recorded θᵢ = ${incidence}°, θᵣ = ${Math.round(value)}°. ${remaining > 0 ? `${remaining} more angle${remaining === 1 ? '' : 's'} for a good graph.` : 'Enough for a good graph.'}`,
    });
  };

  const plot = () => {
    if (readings.length < MIN_READINGS_TO_PLOT) return setMessage({ tone: 'info', text: 'Record at least two readings first (five or more for a good graph).' });

    const state: PlotterHandoff = { preset: snellPreset(readings) };
    void navigate(`${labPath}/lin/plotter`, { state });
  };

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <SimulationCanvas label="A ray entering a semicircular glass block, with a protractor around it" height={{ wide: 420, narrow: 560 }} onDraw={(frame) => drawScene(frame, incidence, refraction)} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <ControlBar>
          <SliderControl label="Angle of incidence, θi" value={incidence} text={`${incidence}°`} min={0} max={MAX_ANGLE} step={1} onChange={(value) => { setIncidence(value); setMessage(undefined); }} />
          <Note sx={{ gridColumn: '1 / -1' }}>Read the angle of refraction off the protractor yourself: the refracted ray is shown, but its value is not. Type your reading to the nearest degree.</Note>
          <Box sx={{ gridColumn: '1 / -1', display: 'flex', gap: 1, alignItems: 'center' }}>
            <TextField size="small" label="θr (°)" value={typed} slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': 'Your reading of the angle of refraction in degrees' } }} onChange={(event) => setTyped(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && record()} />
            <Button variant="contained" size="small" onClick={record}>
              RECORD
            </Button>
          </Box>
          {message && <Note sx={{ gridColumn: '1 / -1', fontWeight: 600 }} role="status">{message.text}</Note>}
        </ControlBar>
        <Box>
          <Box component="table" sx={{ borderCollapse: 'collapse', '& td, & th': { p: 0.5, textAlign: 'left' } }}>
            <thead>
              <tr>
                <th>θi [°]</th>
                <th>θr [°]</th>
                <th>sin θi</th>
                <th>sin θr</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {readings.length ? (
                readings.map((reading) => (
                  <tr key={reading.incidence}>
                    <td>{reading.incidence}</td>
                    <td>{reading.refraction}</td>
                    <td>{fixed(Math.sin(reading.incidence * RADIANS_PER_DEGREE), 3)}</td>
                    <td>{fixed(Math.sin(reading.refraction * RADIANS_PER_DEGREE), 3)}</td>
                    <td>
                      <IconButton size="small" aria-label="Remove this row" onClick={() => setReadings(readings.filter((other) => other !== reading))}>
                        ✕
                      </IconButton>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5}>No readings yet.</td>
                </tr>
              )}
            </tbody>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
            <Button size="small" variant="outlined" onClick={plot}>
              Graph sin θᵢ against sin θᵣ →
            </Button>
            <Button size="small" variant="outlined" onClick={() => setReadings([])}>
              Clear
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
