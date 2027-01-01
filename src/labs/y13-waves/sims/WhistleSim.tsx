import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot } from './canvasKit';
import { SOUND_SPEED } from './dopplerGraphMaths';
import { heardCurve, heardLimits, heardRange, whistleAt, whistleSpeed, type WhistleSettings } from './whistleMaths';

/** Seconds of arrival time the graph shows. */
const WINDOW_SECONDS = 2;
const CURVE_SAMPLES = 400;
const PLAN_SHARE = 0.4;
const PLAN_MARGIN = 30;
/** Space right of the observer for its label. */
const LABEL_ROOM = 90;
const GRAPH_LEFT = 56;
const PAD_SHARE = 0.12;

const drawPlan = (context: CanvasRenderingContext2D, width: number, planHeight: number, settings: WhistleSettings, seconds: number) => {
  const { radius, distance } = settings;
  const span = Math.max(distance, radius) + radius;
  const pixelsPerMetre = Math.min((width - PLAN_MARGIN - LABEL_ROOM) / span, (planHeight - 2 * PLAN_MARGIN) / (2 * radius));
  const handX = PLAN_MARGIN + radius * pixelsPerMetre;
  const handY = planHeight / 2;
  const { position } = whistleAt(settings, seconds);
  const whistleX = handX + position.x * pixelsPerMetre;
  const whistleY = handY + position.y * pixelsPerMetre;

  context.strokeStyle = palette.grid;
  context.lineWidth = 1;
  context.beginPath();
  context.arc(handX, handY, radius * pixelsPerMetre, 0, 2 * Math.PI);
  context.stroke();

  line(context, handX, handY, whistleX, whistleY, palette.muted, 2);
  dot(context, handX, handY, 5, palette.ink);
  dot(context, whistleX, whistleY, 6, palette.orange);
  dot(context, handX + distance * pixelsPerMetre, handY, 7, palette.green);
  drawRichText(context, 'hand', handX, handY + 18, palette.muted, 12, 'center');
  drawRichText(context, `observer, d = ${fixed(distance, 1)} m`, handX + distance * pixelsPerMetre, handY - 16, palette.muted, 12, 'center');
};

const drawGraph = ({ context, width, height }: CanvasFrame, settings: WhistleSettings, seconds: number) => {
  clear(context, width, height);

  const planHeight = height * PLAN_SHARE;
  drawPlan(context, width, planHeight, settings, seconds);

  const { high, low } = heardLimits(settings);
  const pad = (high - low) * PAD_SHARE;
  const area = { x: GRAPH_LEFT, y: planHeight + 16, width: width - GRAPH_LEFT - 20, height: height - planHeight - 44 };
  const range = { xMin: seconds - WINDOW_SECONDS, xMax: seconds, yMin: low - pad, yMax: high + pad };
  const { toX, toY } = plotFrame(context, area, range, { y: 'heard frequency (Hz)', x: 'arrival time', formatY: (value) => fixed(value, 1) });

  const levels = [
    [high, 'f c/(c - v)'],
    [settings.frequency, 'f'],
    [low, 'f c/(c + v)'],
  ] as const;
  for (const [level, text] of levels) {
    line(context, area.x, toY(level), area.x + area.width, toY(level), palette.muted, 1, [5, 5]);
    drawRichText(context, text, area.x + area.width - 4, toY(level) - 4, palette.muted, 11, 'right');
  }

  const delay = (settings.distance + settings.radius) / SOUND_SPEED;
  const curve = heardCurve(settings, seconds - WINDOW_SECONDS - delay, seconds, CURVE_SAMPLES);
  context.save();
  context.beginPath();
  context.rect(area.x, area.y, area.width, area.height);
  context.clip();
  path(context, curve, toX, toY, palette.orange);
  context.restore();
};

export const WhistleSim = () => {
  const [radius, setRadius] = useState(1);
  const [turnsPerSecond, setTurnsPerSecond] = useState(2);
  const [frequency, setFrequency] = useState(1000);
  const [distance, setDistance] = useState(5);
  const seconds = useRef(0);
  const settings: WhistleSettings = { radius, turnsPerSecond, frequency, distance };
  const { max, min } = heardRange(settings);

  return (
    <div>
      <SimulationCanvas
        label="Top view of a whistle swung round on a string, with an observer to the right, above a graph of the frequency the observer hears against arrival time"
        height={{ wide: 440, narrow: 440 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawGraph(frame, settings, seconds.current)}
      />
      <ControlBar>
        <SliderControl label="Radius, r" value={radius} text={`${fixed(radius, 1)} m`} min={0.3} max={1.5} step={0.1} onChange={setRadius} />
        <SliderControl label="Turns per second, n" value={turnsPerSecond} text={`${fixed(turnsPerSecond, 1)} s⁻¹`} min={0.5} max={4} step={0.1} onChange={setTurnsPerSecond} />
        <SliderControl label="Whistle frequency, f" value={frequency} text={`${frequency} Hz`} min={500} max={2000} step={50} onChange={setFrequency} />
        <SliderControl label="Observer distance, d" value={distance} text={`${distance} m`} min={0} max={20} step={1} onChange={setDistance} />
        <Readout aria-live="polite">
          Whistle speed v = 2πrn = <strong>{fixed(whistleSpeed(settings), 1)} m/s</strong> · max heard <strong>{fixed(max, 0)} Hz</strong> · min heard <strong>{fixed(min, 0)} Hz</strong>
        </Readout>
      </ControlBar>
      <p>
        <small>As d grows the curve becomes a smooth sine wave. When d is no bigger than r the observer is inside the circle and the shape gets odd. Schematic top view.</small>
      </p>
    </div>
  );
};
