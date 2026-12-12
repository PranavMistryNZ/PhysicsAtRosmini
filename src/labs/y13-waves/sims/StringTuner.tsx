import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { bracket, clamp, polyline } from './canvasKit';
import { BEAT_PHASE_RATE, DISPLAY_CARRIER, DISPLAY_WINDOW, displayFrequencies } from './beatsMaths';
import { LINEAR_DENSITY, MAX_FRET, OPEN_LENGTH, STRING_REFERENCE, fundamental, isLengthReachable, lengthForFrequency, tensionForFrequency, tuningAdvice, tuningWorking, waveSpeed } from './stringTunerMaths';

const SIDE = 18;
const SAMPLES = 400;
const STRING_Y = 62;
const STRING_SWING = 14;
const VIBRATION_RATE = 2 * Math.PI * 2;
const TRACE_AMPLITUDE = 22;
const MIN_TENSION = 70;
const MAX_TENSION = 120;
const GUIDE = '#44506a';
const ENVELOPE = '#7cffb2';

const drawTuner = ({ context, width, height }: CanvasFrame, tension: number, fret: number, seconds: number) => {
  clear(context, width, height);
  const nutX = SIDE;
  const bridgeX = width - SIDE;
  const metresToPixels = (bridgeX - nutX) / OPEN_LENGTH;
  const fretX = nutX + fret * metresToPixels;
  const length = OPEN_LENGTH - fret;
  const f1 = fundamental(waveSpeed(tension, LINEAR_DENSITY), length);
  const isBeating = tuningAdvice(f1, STRING_REFERENCE) !== 'in tune';

  // A dead part of the string, then the vibrating part in its fundamental.
  line(context, nutX, STRING_Y, fretX, STRING_Y, GUIDE, 2);
  const swing = STRING_SWING * Math.cos(seconds * VIBRATION_RATE);
  const vibrating = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const u = i / SAMPLES;

    return [fretX + u * (bridgeX - fretX), STRING_Y - swing * Math.sin(Math.PI * u)] as const;
  });
  polyline(context, vibrating, palette.orange, 2.4);
  for (const x of [nutX, bridgeX]) line(context, x, STRING_Y - 12, x, STRING_Y + 12, palette.muted, 3);
  drawGrip(context, fretX, STRING_Y);

  bracket(context, fretX, bridgeX, STRING_Y + 34, palette.blue);
  drawRichText(context, `vibrating length L = ${length.toFixed(2)} m`, (fretX + bridgeX) / 2, STRING_Y + 54, palette.blue, 12, 'center');

  const resultY = height * 0.78;
  const { beat, first, second } = isBeating ? displayFrequencies(f1, STRING_REFERENCE) : { beat: 0, first: DISPLAY_CARRIER, second: DISPLAY_CARRIER };
  const phase = seconds * BEAT_PHASE_RATE;
  const span = bridgeX - nutX;
  const trace = (pick: (t: number) => number) => Array.from({ length: SAMPLES + 1 }, (_, i) => [nutX + (i / SAMPLES) * span, resultY - pick((i / SAMPLES) * DISPLAY_WINDOW)] as const);

  line(context, nutX, resultY, bridgeX, resultY, GUIDE, 1, [4, 4]);
  polyline(context, trace((t) => 0.9 * TRACE_AMPLITUDE * (Math.sin(2 * Math.PI * first * t + phase) + Math.sin(2 * Math.PI * second * t + phase))), palette.ink, 2.2);
  context.setLineDash([5, 4]);
  for (const sign of [1, -1]) polyline(context, trace((t) => sign * 0.9 * TRACE_AMPLITUDE * Math.abs(2 * Math.cos(Math.PI * beat * t))), ENVELOPE, 1.4);
  context.setLineDash([]);
  drawRichText(context, 'string + reference tone (slowed for display)', nutX, resultY - 2.2 * TRACE_AMPLITUDE, palette.ink, 12, 'left');
};

export const StringTuner = () => {
  const [tension, setTension] = useState(95);
  const [fret, setFret] = useState(0);
  const seconds = useRef(0);
  const isDragging = useRef(false);
  const length = OPEN_LENGTH - fret;
  const speed = waveSpeed(tension, LINEAR_DENSITY);
  const f1 = fundamental(speed, length);
  const advice = tuningAdvice(f1, STRING_REFERENCE);
  const neededTension = tensionForFrequency(STRING_REFERENCE, length, LINEAR_DENSITY);
  const neededLength = lengthForFrequency(speed, STRING_REFERENCE);
  const canChangeLength = isLengthReachable(neededLength);
  const lengthFix = canChangeLength ? `, or L = ${neededLength.toFixed(3)} m` : ' (the finger stop cannot reach the length needed)';
  const noBeats = `For no beats use T = ${neededTension.toFixed(1)} N${lengthFix}.`;

  const moveFret = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const metres = ((event.clientX - box.left - SIDE) / (box.width - 2 * SIDE)) * OPEN_LENGTH;
    setFret(Math.round(clamp(metres, 0, MAX_FRET) * 200) / 200);
  };

  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    isDragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveFret(event);
  };

  const drag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (isDragging.current) moveFret(event);
  };

  const endDrag = () => {
    isDragging.current = false;
  };

  return (
    <div>
      <SimulationCanvas
        label="A string vibrating in its fundamental with a draggable finger stop, and the beats it makes with a 330 hertz reference tone"
        height={{ wide: 300, narrow: 300 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawTuner(frame, tension, fret, seconds.current)}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <ControlBar>
        <SliderControl label="Tension, T" value={tension} text={`${tension.toFixed(1)} N`} min={MIN_TENSION} max={MAX_TENSION} step={0.5} onChange={setTension} />
        <SliderControl label="Finger stop" value={fret} text={`${(fret * 100).toFixed(1)} cm from the nut`} min={0} max={MAX_FRET} step={0.005} onChange={setFret} />
        <Readout aria-live="polite">
          v = √(T/μ) = {speed.toFixed(0)} m s⁻¹, μ = {LINEAR_DENSITY * 1000} g m⁻¹
          <br />
          f₁ = v/2L = <strong>{f1.toFixed(1)} Hz</strong> · reference {STRING_REFERENCE} Hz
          <br />
          Beat frequency = <strong>{Math.abs(f1 - STRING_REFERENCE).toFixed(1)} Hz</strong>
          <br />
          {advice === 'in tune' && <strong>In tune: no beats.</strong>}
          {advice === 'sharp' && <>String is too high: loosen it{canChangeLength && ', or lengthen the vibrating part'}. {noBeats}</>}
          {advice === 'flat' && <>String is too low: tighten it{canChangeLength && ', or shorten the vibrating part'}. {noBeats}</>}
        </Readout>
        <WorkingSteps steps={tuningWorking(tension, fret)} />
      </ControlBar>
      <p>
        <small>The orange string vibrates in its fundamental (slowed). The white trace is the string and the 330 Hz reference added together, with its dashed beat envelope, also slowed for display.</small>
      </p>
    </div>
  );
};
