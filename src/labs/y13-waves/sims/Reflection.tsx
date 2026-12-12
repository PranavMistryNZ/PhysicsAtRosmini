import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot, polyline } from './canvasKit';
import { EXPLANATIONS, PULSE_PERIOD, endDisplacements, reflectionAt, wrapTime, type ReflectionKind } from './reflectionMaths';

type Trace = 'all' | 'incident' | 'reflected' | 'total';

const INCIDENT = '#ffb27a';
const REFLECTED = '#8dc9fa';
const RESULTANT = '#f1e6fd';
const WALL = '#d9a0ce';
const STEP_SECONDS = 0.08;
const SAMPLES = 350;

const KIND_OPTIONS: readonly (readonly [ReflectionKind, string])[] = [
  ['pulse', 'One pulse'],
  ['doublepulse', 'Two pulses'],
  ['sine', 'Continuous waves'],
];

const TRACE_OPTIONS: readonly (readonly [Trace, string])[] = [
  ['all', 'All three'],
  ['incident', 'Incident'],
  ['reflected', 'Reflected'],
  ['total', 'Resultant'],
];

const drawWall = (context: CanvasFrame['context'], x: number, direction: 1 | -1, top: number, bottom: number) => {
  context.fillStyle = WALL;
  context.fillRect(direction === 1 ? x : x - 7, top, 7, bottom - top);

  for (let j = 0; j < 10; j++) {
    const y = top + (j * (bottom - top)) / 9;
    line(context, x + (direction === 1 ? 7 : -7), y, x + (direction === 1 ? 14 : -14), y - 8, WALL, 1);
  }
};

const drawReflection = ({ context, width, height }: CanvasFrame, kind: ReflectionKind, trace: Trace, seconds: number) => {
  clear(context, width, height);
  const left = 42;
  const right = width - 35;
  const incidentY = height * 0.35;
  const resultY = height * 0.76;
  const span = right - left;
  const amplitude = Math.min(38, height * 0.12);
  const wallTop = incidentY - amplitude - 18;
  const wallBottom = resultY + amplitude + 18;
  const hasWalls = kind !== 'sine';

  line(context, left, incidentY, right, incidentY, '#58637c', 1, [5, 5]);
  line(context, left, resultY, right, resultY, '#6d7288', 1, [5, 5]);
  drawRichText(context, 'INCIDENT + REFLECTED', left + 12, incidentY - amplitude - 18, '#aeb6cb', 11, 'left');
  drawRichText(context, 'RESULTANT (OFFSET FOR CLARITY)', left + 12, resultY - amplitude - 18, RESULTANT, 11, 'left');
  drawRichText(context, 'x →', left, height - 10, palette.muted, 11, 'left');

  if (hasWalls) {
    drawWall(context, right, 1, wallTop, wallBottom);
    drawRichText(context, 'FIXED END', Math.max(2, right - 78), 21, '#ebc1e5', 11, 'left');
    drawWall(context, left, -1, wallTop, wallBottom);
    drawRichText(context, 'FIXED END', left - 10, 21, '#ebc1e5', 11, 'left');
  }

  const incident: (readonly [number, number])[] = [];
  const reflected: (readonly [number, number])[] = [];
  const total: (readonly [number, number])[] = [];

  for (let i = 0; i <= SAMPLES; i++) {
    const u = i / SAMPLES;
    const x = left + u * span;
    const at = reflectionAt(kind, u, seconds);
    const a = amplitude * at.incident;
    const b = amplitude * at.reflected;
    incident.push([x, incidentY - a]);
    reflected.push([x, incidentY - b]);
    total.push([x, resultY - a - b]);
  }

  const showsIncident = trace === 'all' || trace === 'incident';
  const showsReflected = trace === 'all' || trace === 'reflected';
  const showsTotal = trace === 'all' || trace === 'total';

  if (showsIncident) polyline(context, incident, INCIDENT, trace === 'all' ? 1.8 : 3);
  if (showsReflected) polyline(context, reflected, REFLECTED, trace === 'all' ? 1.8 : 3);
  if (showsTotal) polyline(context, total, RESULTANT, 3);
  if (showsIncident) dot(context, right, incidentY, 4, INCIDENT);
  if (showsReflected) dot(context, right, incidentY, 4, REFLECTED);
  if (showsTotal) dot(context, right, resultY, 4, RESULTANT);

  if (hasWalls) {
    dot(context, left, resultY, 4, RESULTANT);
    dot(context, left, incidentY, 4, '#aeb6cb');
  }

  if (kind === 'sine' && (showsIncident || showsReflected)) {
    const ends = endDisplacements(seconds);
    line(context, right + 18, incidentY - amplitude * ends.incident, right + 18, incidentY - amplitude * ends.reflected, '#aeb6cb', 1, [3, 3]);
    drawRichText(context, 'equal + opposite', Math.max(left, right - 112), incidentY + amplitude * Math.max(ends.incident, ends.reflected) + 28, '#aeb6cb', 11, 'left');
    drawRichText(context, 'yᵢ + yᵣ = 0', Math.max(left, right - 92), resultY + 28, RESULTANT, 12, 'left');
  }
};

export const Reflection = () => {
  const [kind, setKind] = useState<ReflectionKind>('pulse');
  const [trace, setTrace] = useState<Trace>('all');
  const [speed, setSpeed] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [shown, setShown] = useState(0);
  const seconds = useRef(0);

  const jumpTo = (value: number) => {
    seconds.current = value;
    setShown(value);
  };

  const changeKind = (next: ReflectionKind) => {
    setKind(next);
    jumpTo(0);
  };

  return (
    <div>
      <SimulationCanvas
        label="Incident wave travelling right, inverted reflected wave travelling left, and their combined displacement at a fixed boundary"
        height={{ wide: 340, narrow: 300 }}
        isPaused={!isPlaying}
        onAdvance={(delta) => (seconds.current = wrapTime(kind, seconds.current + delta * speed))}
        onReadout={() => setShown(seconds.current)}
        onDraw={(frame) => drawReflection(frame, kind, trace, seconds.current)}
      />
      <SimLegend
        items={[
          { color: INCIDENT, label: 'Incident →' },
          { color: REFLECTED, label: 'Reflected ←' },
          { color: RESULTANT, label: 'Resultant displacement' },
        ]}
      />
      <ControlBar>
        <Box sx={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
          <SegmentedControl label="Demonstration" value={kind} options={KIND_OPTIONS} onChange={changeKind} />
          <SegmentedControl label="Show traces" value={trace} options={TRACE_OPTIONS} onChange={setTrace} />
        </Box>
        <SliderControl label="Playback speed" value={speed} text={`${speed.toFixed(2).replace(/0$/, '')}×`} min={0.25} max={2} step={0.25} onChange={setSpeed} />
        <SliderControl
          label="Time position"
          value={Math.min(PULSE_PERIOD, shown)}
          text={`${shown.toFixed(2)} s`}
          min={0}
          max={PULSE_PERIOD}
          step={0.01}
          onChange={(value) => {
            setIsPlaying(false);
            jumpTo(value);
          }}
        />
        <Button variant="contained" onClick={() => setIsPlaying(!isPlaying)}>
          {isPlaying ? 'Pause animation' : 'Play animation'}
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            setIsPlaying(false);
            jumpTo(wrapTime(kind, seconds.current + STEP_SECONDS));
          }}
        >
          Step forward
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            jumpTo(0);
            setIsPlaying(true);
          }}
        >
          Restart
        </Button>
        <Readout>Time: {shown.toFixed(2)} s</Readout>
      </ControlBar>
      <p>
        <small>
          <strong>Display note:</strong> the resultant wave is drawn on a lower, vertically offset baseline so it can be compared clearly with the two travelling waves. The offset is visual only; physically, all three displacements refer to the same string.
        </small>
      </p>
      <p aria-live="polite">{EXPLANATIONS[kind]}</p>
    </div>
  );
};
