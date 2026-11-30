import Button from '@mui/material/Button';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SelectControl, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { clamp, dot, pointerOnCanvas } from './canvasKit';
import {
  PIPE_MAX_FREQUENCY,
  PIPE_MIN_FREQUENCY,
  PIPE_SOUND_SPEED,
  isNearMode,
  jumpTargets,
  nextResonance,
  ordinal,
  pipeModes,
  pipeResponse,
  strongestMode,
  subscript,
  type PipeMode,
} from './resonanceMaths';

type Context = CanvasFrame['context'];

const PIPE_X_MARGIN = 70;
const PIPE_CENTRE_Y = 78;
const PIPE_HEIGHT = 64;
const GRAPH_LEFT = 48;
const GRAPH_RIGHT_MARGIN = 18;
const GRAPH_BOTTOM_MARGIN = 30;
const PIPE_WALL = '#c9d3e6';
const LABEL = '#c4d5e7';
const AIR = '#f3a46c';
const RESPONSE = '#8ddcff';
const NOISE_HARMONICS = 40;

const PIPE_OPTIONS = [
  { value: 'closed', label: 'Closed at one end' },
  { value: 'open', label: 'Open at both ends' },
];

const graphBounds = (width: number, height: number) => ({ left: GRAPH_LEFT, right: width - GRAPH_RIGHT_MARGIN, top: PIPE_CENTRE_Y + PIPE_HEIGHT / 2 + 40, bottom: height - GRAPH_BOTTOM_MARGIN });

const drawSpeaker = (context: Context, x: number, seconds: number, isNoise: boolean) => {
  const cone = isNoise ? 2.2 * Math.sin(seconds * 38) * Math.sin(seconds * 23.7 + 1) : 1.6 * Math.sin(seconds * 38);

  context.save();
  context.beginPath();
  context.rect(x - 70, PIPE_CENTRE_Y - PIPE_HEIGHT / 2 + 2, 84, PIPE_HEIGHT - 4);
  context.clip();

  if (isNoise) {
    for (let k = 0; k < 9; k++) {
      const age = (((seconds * 1.3 + k * 0.137 + 0.31 * Math.sin(k * 7.1)) % 1) + 1) % 1;
      const strength = 0.35 + 0.45 * Math.abs(Math.sin(k * 3.3 + seconds * 2));
      context.strokeStyle = `rgba(242,209,107,${(1 - age) * strength})`;
      context.lineWidth = 1 + (k % 3) * 0.7;
      context.beginPath();
      context.arc(x + 14 + cone, PIPE_CENTRE_Y + Math.sin(k * 5 + seconds * 3) * 3, 4 + age * 70, Math.PI - 0.5, Math.PI + 0.5);
      context.stroke();
    }
  } else {
    for (let k = 0; k < 4; k++) {
      const age = (seconds * 1.1 + k / 4) % 1;
      context.strokeStyle = `rgba(242,209,107,${(1 - age) * 0.8})`;
      context.lineWidth = 2;
      context.beginPath();
      context.arc(x + 14 + cone, PIPE_CENTRE_Y, 6 + age * 70, Math.PI - 0.55, Math.PI + 0.55);
      context.stroke();
    }
  }
  context.restore();

  const speakerX = x + 14;
  context.fillStyle = '#e4e9f2';
  context.fillRect(speakerX + 10, PIPE_CENTRE_Y - 10, 10, 20);
  context.beginPath();
  context.moveTo(speakerX + 10, PIPE_CENTRE_Y - 10);
  context.lineTo(speakerX + cone, PIPE_CENTRE_Y - 22);
  context.lineTo(speakerX + cone, PIPE_CENTRE_Y + 22);
  context.lineTo(speakerX + 10, PIPE_CENTRE_Y + 10);
  context.closePath();
  context.fill();
};

const drawResonancePipe = ({ context, width, height }: CanvasFrame, length: number, isClosed: boolean, driving: number, isNoise: boolean, phases: readonly number[], seconds: number) => {
  clear(context, width, height);
  const modes = pipeModes(length, isClosed);
  const inRange = modes.filter((mode) => mode.frequency <= PIPE_MAX_FREQUENCY);
  const { mode: best, response: bestResponse } = strongestMode(modes, driving);
  const left = Math.max(PIPE_X_MARGIN, width * 0.12);
  const right = width - left;
  const top = PIPE_CENTRE_Y - PIPE_HEIGHT / 2;
  const halfHeight = PIPE_HEIGHT / 2;
  const speakerBase = right + 14;

  context.fillStyle = '#10182c';
  context.fillRect(left, top, right - left, PIPE_HEIGHT);
  line(context, left, top, right, top, PIPE_WALL, 3);
  line(context, left, top + PIPE_HEIGHT, right, top + PIPE_HEIGHT, PIPE_WALL, 3);

  if (isClosed) {
    context.fillStyle = PIPE_WALL;
    context.fillRect(left - 8, top - 2, 8, PIPE_HEIGHT + 4);
    drawRichText(context, 'closed', left - 4, top + PIPE_HEIGHT + 16, '#8a96b4', 11, 'center');
  } else {
    drawRichText(context, 'open', left, top + PIPE_HEIGHT + 16, '#8a96b4', 11, 'center');
  }
  drawRichText(context, 'open', right, top + PIPE_HEIGHT + 16, '#8a96b4', 11, 'center');

  drawSpeaker(context, right, seconds, isNoise);
  if (width - speakerBase > 70) {
    drawRichText(context, 'speaker', speakerBase + 26, PIPE_CENTRE_Y - 4, LABEL, 11, 'left');
    drawRichText(context, isNoise ? 'noise' : `${driving} Hz`, speakerBase + 26, PIPE_CENTRE_Y + 11, '#ffd27a', 12, 'left');
  }

  const metres = (x: number) => ((x - left) / (right - left)) * length;
  const shapeAt = (k: number, x: number) => (isClosed ? Math.sin(k * metres(x)) : Math.cos(k * metres(x)));
  line(context, left, PIPE_CENTRE_Y, right, PIPE_CENTRE_Y, 'rgba(150,160,190,.55)', 1, [2, 4]);

  const trace = (offsetAt: (x: number) => number, color: string, lineWidth: number) => {
    context.strokeStyle = color;
    context.lineWidth = lineWidth;
    context.beginPath();
    for (let x = left; x <= right; x += 2) (x === left ? context.moveTo(x, PIPE_CENTRE_Y - offsetAt(x)) : context.lineTo(x, PIPE_CENTRE_Y - offsetAt(x)));
    context.stroke();
  };

  if (isNoise) {
    // Every frequency is present, but only the natural frequencies build up.
    const waves = inRange.map((mode, i) => ({ k: (2 * Math.PI * mode.frequency) / PIPE_SOUND_SPEED, weight: 1 / Math.sqrt(mode.n), rate: 2 * Math.PI * (0.55 + 0.35 * i), phase: phases[i] ?? 0 }));
    const total = waves.reduce((sum, wave) => sum + wave.weight, 0);
    const scale = ((halfHeight - 6) / total) * 1.7;
    const limit = halfHeight - 4;
    trace((x) => clamp(scale * waves.reduce((sum, wave) => sum + wave.weight * shapeAt(wave.k, x) * Math.cos(wave.rate * seconds + wave.phase), 0), -limit, limit), AIR, 2.6);
    drawRichText(context, 'a mix of the pipe’s harmonics', (left + right) / 2, top - 8, '#ffd27a', 12, 'center');
  } else {
    const amplitude = (0.24 + 0.76 * bestResponse) * (halfHeight - 6);
    const swing = Math.cos(2 * Math.PI * 1.4 * seconds);
    const k = (2 * Math.PI * driving) / PIPE_SOUND_SPEED;
    context.setLineDash([5, 5]);
    trace((x) => amplitude * shapeAt(k, x), 'rgba(170,180,205,.6)', 1);
    trace((x) => -amplitude * shapeAt(k, x), 'rgba(170,180,205,.6)', 1);
    context.setLineDash([]);
    trace((x) => swing * amplitude * shapeAt(k, x), AIR, 2.8);

    if (bestResponse > 0.35 && best) {
      const marks = isClosed ? best.n : 2 * best.n;
      for (let i = 0; i <= marks; i++) {
        const x = left + (i / marks) * (right - left);
        const isNode = isClosed ? i % 2 === 0 : i % 2 === 1;
        dot(context, x, PIPE_CENTRE_Y, 3.6, isNode ? '#b8c4dc' : AIR);
        drawRichText(context, isNode ? 'N' : 'A', x, top - 8, isNode ? '#9fd3ff' : '#ffd27a', 12, 'center');
      }
    }
  }

  const bounds = graphBounds(width, height);
  const xAt = (frequency: number) => bounds.left + (frequency / PIPE_MAX_FREQUENCY) * (bounds.right - bounds.left);
  const yAt = (response: number) => bounds.bottom - response * (bounds.bottom - bounds.top);
  line(context, bounds.left, bounds.top, bounds.left, bounds.bottom, '#3a4560', 1);
  line(context, bounds.left, bounds.bottom, bounds.right, bounds.bottom, '#3a4560', 1);

  for (let f = 0; f <= PIPE_MAX_FREQUENCY; f += 250) {
    line(context, xAt(f), bounds.bottom, xAt(f), bounds.bottom + 4, '#3a4560', 1);
    if (f % 500 === 0) drawRichText(context, String(f), xAt(f), bounds.bottom + 16, LABEL, 10, 'center');
  }
  drawRichText(context, isNoise ? 'frequency (Hz)' : 'driving frequency (Hz) · click or drag here to choose', bounds.right, height - 4, LABEL, 11, 'right');
  context.save();
  context.translate(14, (bounds.top + bounds.bottom) / 2);
  context.rotate(-Math.PI / 2);
  drawRichText(context, isNoise ? 'loudness out' : 'response', 0, 0, '#d6eff9', 10, 'center');
  context.restore();

  const curve = () => {
    context.beginPath();
    for (let i = 0; i <= 1200; i++) {
      const frequency = 20 + (i / 1200) * (PIPE_MAX_FREQUENCY - 20);
      const response = Math.max(0, ...modes.map((mode) => pipeResponse(frequency, mode.frequency)));
      (i ? context.lineTo(xAt(frequency), yAt(response)) : context.moveTo(xAt(frequency), yAt(response)));
    }
  };

  if (isNoise) {
    curve();
    context.lineTo(xAt(PIPE_MAX_FREQUENCY), bounds.bottom);
    context.lineTo(xAt(20), bounds.bottom);
    context.closePath();
    context.fillStyle = 'rgba(141,220,255,.16)';
    context.fill();
    curve();
    context.strokeStyle = RESPONSE;
    context.lineWidth = 2.4;
    context.stroke();
  } else {
    context.setLineDash([6, 4]);
    curve();
    context.strokeStyle = RESPONSE;
    context.lineWidth = 2;
    context.stroke();
    context.setLineDash([]);
  }

  for (const mode of inRange) {
    line(context, xAt(mode.frequency), bounds.top, xAt(mode.frequency), bounds.bottom, 'rgba(251,183,129,.4)', 1, [3, 4]);
    drawRichText(context, `f${subscript(mode.n)}`, xAt(mode.frequency), bounds.top - 4, '#ffcd9c', 11, 'center');
  }

  if (!isNoise) {
    line(context, xAt(driving), bounds.top, xAt(driving), bounds.bottom, 'rgba(255,255,255,.35)', 1);
    dot(context, xAt(driving), yAt(Math.max(...modes.map((mode) => pipeResponse(driving, mode.frequency)))), 6, '#ffffff');
  }
};

const naturalList = (modes: readonly PipeMode[]) => {
  const inRange = modes.filter((mode) => mode.frequency <= PIPE_MAX_FREQUENCY);
  const listed = inRange.slice(0, 5).map((mode) => `$f_{${mode.n}} = ${Math.round(mode.frequency)}\\,\\mathrm{Hz}$`);

  return listed.join(', ') + (inRange.length > 5 ? ' …' : '');
};

export const PipeResonance = () => {
  const [driving, setDriving] = useState(300);
  const [length, setLength] = useState(0.5);
  const [isClosed, setIsClosed] = useState(true);
  const [isNoise, setIsNoise] = useState(false);
  const [phases] = useState(() => Array.from({ length: NOISE_HARMONICS }, () => Math.random() * 2 * Math.PI));
  const seconds = useRef(0);
  const isDragging = useRef(false);
  const modes = pipeModes(length, isClosed);
  const { mode: best, response } = strongestMode(modes, driving);
  const targets = jumpTargets(modes);

  const chooseDriving = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerOnCanvas(event);
    const box = event.currentTarget.getBoundingClientRect();
    const bounds = graphBounds(box.width, box.height);
    if (y < bounds.top - 34 || y > bounds.bottom + 22) return false;

    setDriving(Math.round(clamp(((x - bounds.left) / (bounds.right - bounds.left)) * PIPE_MAX_FREQUENCY, PIPE_MIN_FREQUENCY, PIPE_MAX_FREQUENCY)));
    setIsNoise(false);

    return true;
  };

  const jump = (direction: 1 | -1) => {
    const target = nextResonance(targets, driving, direction);
    if (target !== undefined) setDriving(target);
  };

  return (
    <div>
      <SimulationCanvas
        label="A pipe driven by a loudspeaker. Top: the standing wave in the pipe. Bottom: response of the air against driving frequency, with a peak at each harmonic."
        height={{ wide: 330, narrow: 330 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawResonancePipe(frame, length, isClosed, driving, isNoise, phases, seconds.current)}
        onPointerDown={(event) => {
          isDragging.current = chooseDriving(event);
          if (isDragging.current) event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => isDragging.current && chooseDriving(event)}
        onPointerUp={() => (isDragging.current = false)}
        onPointerCancel={() => (isDragging.current = false)}
      />
      <ControlBar>
        <div role="group" aria-label="Sound from the speaker">
          <Button variant={isNoise ? 'outlined' : 'contained'} aria-pressed={!isNoise} onClick={() => setIsNoise(false)}>
            Single tone
          </Button>
          <Button variant={isNoise ? 'contained' : 'outlined'} aria-pressed={isNoise} onClick={() => setIsNoise(true)}>
            Noise (all frequencies)
          </Button>
        </div>
        <SliderControl
          label="Driving frequency, f"
          value={driving}
          text={isNoise ? 'noise' : `${driving} Hz`}
          min={PIPE_MIN_FREQUENCY}
          max={PIPE_MAX_FREQUENCY}
          step={1}
          onChange={(value) => {
            setDriving(value);
            setIsNoise(false);
          }}
        />
        <SliderControl label="Pipe length, L" value={length} text={`${length.toFixed(2)} m`} min={0.2} max={1} step={0.01} onChange={setLength} />
        <SelectControl label="Pipe" value={isClosed ? 'closed' : 'open'} options={PIPE_OPTIONS} onChange={(value) => setIsClosed(value === 'closed')} />
        <div role="group" aria-label="Jump to a resonance">
          <Button variant="outlined" disabled={isNoise} onClick={() => jump(-1)}>
            ◀ Previous resonance
          </Button>
          <Button variant="outlined" disabled={isNoise} onClick={() => jump(1)}>
            Next resonance ▶
          </Button>
        </div>
        <Readout aria-live="polite">
          {isNoise ? (
            <>
              <strong>Noise</strong> contains every frequency at once.
              <br />
              The pipe only builds up standing waves at its natural frequencies (<MathText>{naturalList(modes)}</MathText>), so the sound coming out is loudest at those notes. This is why blowing across a pan-flute pipe, or holding a seashell to your ear, picks out particular notes.
            </>
          ) : (
            <>
              Natural frequencies: <MathText>{naturalList(modes)}</MathText>
              <br />
              {best && isNearMode(driving, best) ? (
                <>
                  <strong>Resonance</strong> with the {ordinal(best.n)} harmonic ({Math.round(best.frequency)} Hz): the driving frequency matches a natural frequency, so energy builds up and a large standing wave forms.
                </>
              ) : (
                <>
                  Driving at {driving} Hz is not a natural frequency. Nearest: {best ? ordinal(best.n) : ''} harmonic at {best ? Math.round(best.frequency) : ''} Hz. The air responds only weakly ({Math.round(response * 100)}% of maximum).
                </>
              )}
            </>
          )}
        </Readout>
      </ControlBar>
      <p>
        <small>
          Speed of sound 343 m s⁻¹. Top: the pipe, with the displacement pattern at the driving frequency. Away from a natural frequency the pattern does not fit the pipe (the open end is not an antinode) and stays small; at a natural frequency it fits, grows large and N (node) and A (antinode) are marked. Bottom: the dashed curve is how strongly the pipe would respond at each driving frequency; the dot is the current driving frequency. With Noise on, the curve turns solid: it is the sound coming out of the pipe, loudest at the harmonics. Simplified model with light damping; end corrections are ignored.
        </small>
      </p>
    </div>
  );
};
