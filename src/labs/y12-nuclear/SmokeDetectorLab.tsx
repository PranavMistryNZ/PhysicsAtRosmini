import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { ball, clear, line, wavy } from '../../simulation/drawing';
import { fixed } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { SimLegend } from '../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { ALARM_LEVEL, RADIATION_NAMES, detectorReading, type DetectorReading, type DetectorSetup, type HalfLifeChoice, type Point, type RadiationType } from './radiation';
import { LANDING_SECONDS, SHOT_SECONDS, SOURCE, grainAt, grainCount, newChamber, stepChamber, type Chamber, type Sign } from './smokeChamber';

const MAX_YEARS = 10;
const ALARM_FLASHES_PER_SECOND = 4;
/** The ammeter's full scale, on the same units as the dial reading. */
const METER_FULL_SCALE = 120;
const METER_RADIUS = 28;
const PLATE_WIDTH = 5;
const SOURCES = (['a', 'b', 'g'] as const).map((type) => [type, `${RADIATION_NAMES[type]} source`] as const);
const HALF_LIVES: readonly (readonly [HalfLifeChoice, string])[] = [
  ['short', 'Short half-life (about 1 month)'],
  ['long', 'Long half-life (432 years)'],
];
const SHOT_COLOURS: Readonly<Record<RadiationType, string>> = { a: palette.orange, b: palette.cyan, g: palette.green };
const CHARGE_COLOURS: Readonly<Record<Sign, string>> = { '+': palette.red, '−': palette.blue };
const CHARGE_LEGEND = [
  { color: palette.red, label: '+ ion (air molecule that lost an electron)' },
  { color: palette.blue, label: 'Freed electron' },
  { color: palette.grey, label: 'Smoke particle' },
];

type Layout = { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };

const toPixels = ({ left, right, top, bottom }: Layout, { x, y }: Point) => ({ x: left + x * (right - left), y: top + y * (bottom - top) });

const statusText = (setup: DetectorSetup, { isAlarm, isSafe }: DetectorReading) => {
  const safety = isSafe ? 'The case stops this radiation, so it is safe in a ceiling.' : 'This radiation passes through the case, so it is not safe in a ceiling.';
  const isFalseAlarm = detectorReading({ ...setup, smoke: 0 }).isAlarm;
  if (!isAlarm) return `Quiet: the current is strong enough. ${safety}`;
  if (isFalseAlarm) return `Alarm with no smoke: the current is too low even in clean air. ${safety}`;

  return `Alarm: smoke has cut the current. ${safety}`;
};

const drawPlatesAndSource = (context: CanvasRenderingContext2D, layout: Layout, type: RadiationType) => {
  const { left, right, top, bottom } = layout;
  context.fillStyle = palette.axis;
  context.fillRect(left - PLATE_WIDTH, top, PLATE_WIDTH, bottom - top);
  context.fillRect(right, top, PLATE_WIDTH, bottom - top);
  drawRichText(context, '+ plate', left - 3, top - 6, palette.red, 12, 'center', 'alphabetic');
  drawRichText(context, '− plate', right + 3, top - 6, palette.blue, 12, 'center', 'alphabetic');

  const source = toPixels(layout, SOURCE);
  context.fillStyle = palette.muted;
  context.fillRect(source.x - 10, source.y - 10, 20, 10);
  drawRichText(context, `${RADIATION_NAMES[type]} source`, source.x, source.y - 14, palette.muted, 11, 'center', 'alphabetic');
};

const drawCircuit = (context: CanvasRenderingContext2D, layout: Layout, width: number, height: number, current: number, isFlashing: boolean) => {
  const { left, right, bottom } = layout;
  const wireY = height - METER_RADIUS - 14;
  const battery = width * 0.36;
  const meter = { x: width * 0.62, y: wireY };

  line(context, left - PLATE_WIDTH / 2, bottom, left - PLATE_WIDTH / 2, wireY, palette.axis, 2);
  line(context, right + PLATE_WIDTH / 2, bottom, right + PLATE_WIDTH / 2, wireY, palette.axis, 2);
  line(context, left - PLATE_WIDTH / 2, wireY, battery - 4, wireY, palette.axis, 2);
  line(context, battery + 4, wireY, meter.x - METER_RADIUS, wireY, palette.axis, 2);
  line(context, meter.x + METER_RADIUS, wireY, right + PLATE_WIDTH / 2, wireY, palette.axis, 2);

  line(context, battery - 4, wireY - 14, battery - 4, wireY + 14, palette.ink, 2);
  line(context, battery + 4, wireY - 7, battery + 4, wireY + 7, palette.ink, 4);
  drawRichText(context, 'battery', battery, wireY + 28, palette.muted, 11, 'center', 'alphabetic');

  context.strokeStyle = palette.ink;
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(meter.x, meter.y, METER_RADIUS, 0, Math.PI * 2);
  context.stroke();

  const angleOf = (reading: number) => Math.PI + (Math.min(reading, METER_FULL_SCALE) / METER_FULL_SCALE) * Math.PI;
  const alarmAngle = angleOf(ALARM_LEVEL);
  line(context, meter.x + 0.7 * METER_RADIUS * Math.cos(alarmAngle), meter.y + 0.7 * METER_RADIUS * Math.sin(alarmAngle), meter.x + METER_RADIUS * Math.cos(alarmAngle), meter.y + METER_RADIUS * Math.sin(alarmAngle), palette.red, 2);
  const needle = angleOf(current);
  line(context, meter.x, meter.y, meter.x + 0.85 * METER_RADIUS * Math.cos(needle), meter.y + 0.85 * METER_RADIUS * Math.sin(needle), palette.yellow, 2);
  drawRichText(context, 'current', meter.x, meter.y + 14, palette.muted, 10, 'center', 'alphabetic');

  drawRichText(context, isFlashing ? 'ALARM' : 'quiet', width * 0.84, wireY + 6, isFlashing ? palette.red : palette.muted, 16, 'center', 'alphabetic');
};

const drawChamber = (context: CanvasRenderingContext2D, layout: Layout, chamber: Chamber, setup: DetectorSetup) => {
  const source = toPixels(layout, SOURCE);

  for (const { type, to, age } of chamber.shots) {
    const end = toPixels(layout, to);
    context.globalAlpha = 1 - age / SHOT_SECONDS;
    if (type === 'g') wavy(context, source.x, source.y, end.x, end.y, SHOT_COLOURS.g);
    else line(context, source.x, source.y, end.x, end.y, SHOT_COLOURS[type], type === 'a' ? 3 : 1.2);
  }

  for (const { sign, y, age } of chamber.landings) {
    const plate = toPixels(layout, { x: sign === '+' ? 1 : 0, y });
    context.globalAlpha = 1 - age / LANDING_SECONDS;
    ball(context, plate.x, plate.y, 5, palette.yellow);
  }
  context.globalAlpha = 1;

  for (let grain = 0; grain < grainCount(setup); grain++) {
    const { x, y } = toPixels(layout, grainAt(grain, chamber.seconds));
    ball(context, x, y, 7, palette.grey);
  }

  for (const { sign, x, y, stuckAt } of chamber.charges) {
    const place = toPixels(layout, { x, y });
    const offset = stuckAt === undefined ? 0 : sign === '+' ? -4 : 4;
    ball(context, place.x + offset, place.y, 3, CHARGE_COLOURS[sign]);
  }
};

export const SmokeDetectorLab = () => {
  const [type, setType] = useState<RadiationType>('a');
  const [halfLife, setHalfLife] = useState<HalfLifeChoice>('long');
  const [years, setYears] = useState(0);
  const [smoke, setSmoke] = useState(0);
  const chamber = useRef(newChamber());
  const setup: DetectorSetup = { type, halfLife, years, smoke };
  const reading = detectorReading(setup);
  const { current, isAlarm } = reading;

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const layout = { left: width * 0.2, right: width * 0.8, top: 40, bottom: height - 2 * METER_RADIUS - 40 };
    const isFlashing = isAlarm && Math.floor(chamber.current.seconds * ALARM_FLASHES_PER_SECOND) % 2 === 0;

    drawPlatesAndSource(context, layout, type);
    drawCircuit(context, layout, width, height, current, isFlashing);
    context.save();
    context.beginPath();
    context.rect(0, layout.top - 10, width, layout.bottom - layout.top + 10);
    context.clip();
    drawChamber(context, layout, chamber.current, setup);
    context.restore();
  };

  return (
    <div>
      <ControlBar>
        <SegmentedControl label="Source in the detector" value={type} options={SOURCES} onChange={setType} />
        <SegmentedControl label="Half-life of the source" value={halfLife} options={HALF_LIVES} onChange={setHalfLife} />
        <SliderControl label="Smoke in the chamber" value={smoke} text={`${Math.round(smoke * 100)}%`} min={0} max={1} step={0.05} onChange={setSmoke} />
        <SliderControl label="Time since the detector was fitted" value={years} text={`${fixed(years, 1)} years`} min={0} max={MAX_YEARS} step={0.1} onChange={setYears} />
      </ControlBar>
      <SimulationCanvas
        label={`A smoke detector: a ${RADIATION_NAMES[type]} source ionises the air between two charged plates, the ions and electrons drift to the plates as a current, and smoke particles take some of them up`}
        height={{ wide: 340, narrow: 320 }}
        onDraw={draw}
        onAdvance={(dt) => stepChamber(chamber.current, setup, dt, Math.random)}
      />
      <SimLegend items={[{ color: SHOT_COLOURS[type], label: `Track of the ${RADIATION_NAMES[type]} radiation` }, ...CHARGE_LEGEND]} />
      <ControlBar>
        <Readout>
          Current on the dial <strong>{fixed(current, 1)}</strong> (a new alpha detector in clean air reads 100; the alarm sounds below <strong>{ALARM_LEVEL}</strong>). {statusText(setup, reading)}
        </Readout>
      </ControlBar>
    </div>
  );
};
