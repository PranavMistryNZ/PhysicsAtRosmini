import { useRef, useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { fixed } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { ALARM_LEVEL, RADIATION_NAMES, detectorReading, type DetectorReading, type DetectorSetup, type HalfLifeChoice, type RadiationType } from './radiation';

const MAX_YEARS = 10;
const MAX_IONS_DRAWN = 40;
const MAX_SMOKE_DRAWN = 30;
const ALARM_FLASHES_PER_SECOND = 4;
const DRIFT_PER_SECOND = 0.4;
const SOURCES = (['a', 'b', 'g'] as const).map((type) => [type, `${RADIATION_NAMES[type]} source`] as const);
const HALF_LIVES: readonly (readonly [HalfLifeChoice, string])[] = [
  ['short', 'Short half-life (about 1 month)'],
  ['long', 'Long half-life (432 years)'],
];

/** A repeatable scatter from an index, so the dots hold still between frames. */
const scatter = (index: number, salt: number) => (Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453) % 1;

const statusText = (setup: DetectorSetup, { isAlarm, isSafe }: DetectorReading) => {
  const safety = isSafe ? 'The case stops this radiation, so it is safe in a ceiling.' : 'This radiation passes through the case, so it is not safe in a ceiling.';
  const isFalseAlarm = detectorReading({ ...setup, smoke: 0 }).isAlarm;
  if (!isAlarm) return `Quiet: the current is strong enough. ${safety}`;
  if (isFalseAlarm) return `Alarm with no smoke: the current is too low even in clean air. ${safety}`;

  return `Alarm: smoke has cut the current. ${safety}`;
};

export const SmokeDetectorLab = () => {
  const [type, setType] = useState<RadiationType>('a');
  const [halfLife, setHalfLife] = useState<HalfLifeChoice>('long');
  const [years, setYears] = useState(0);
  const [smoke, setSmoke] = useState(0);
  const seconds = useRef(0);
  const setup: DetectorSetup = { type, halfLife, years, smoke };
  const reading = detectorReading(setup);
  const { current, isAlarm } = reading;

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const plateLeft = width * 0.2;
    const plateRight = width * 0.8;
    const gap = plateRight - plateLeft;
    const top = height * 0.15;
    const bottom = height * 0.85;
    const span = bottom - top;

    context.fillStyle = palette.axis;
    context.fillRect(plateLeft - 5, top, 5, span);
    context.fillRect(plateRight, top, 5, span);
    drawRichText(context, '+ plate', plateLeft - 2, top - 6, palette.red, 12, 'center', 'alphabetic');
    drawRichText(context, '− plate', plateRight + 2, top - 6, palette.blue, 12, 'center', 'alphabetic');

    context.fillStyle = palette.muted;
    context.fillRect(plateLeft + 4, (top + bottom) / 2 - 9, 14, 18);
    drawRichText(context, `${RADIATION_NAMES[type]} source`, plateLeft + 22, (top + bottom) / 2 + 4, palette.muted, 11, 'left', 'alphabetic');

    const pairs = Math.round((Math.min(current, 100) / 100) * MAX_IONS_DRAWN);
    for (let ion = 0; ion < pairs; ion++) {
      const phase = (seconds.current * DRIFT_PER_SECOND + ion / pairs) % 1;
      const y = top + (0.5 + scatter(ion, 1) * 0.5) * span;
      context.fillStyle = palette.red;
      context.fillRect(plateLeft + phase * gap, y, 4, 4);
      context.fillStyle = palette.blue;
      context.fillRect(plateRight - phase * gap, y + 8, 4, 4);
    }

    context.fillStyle = palette.grey;
    for (let grain = 0; grain < Math.round(smoke * MAX_SMOKE_DRAWN); grain++) {
      const x = plateLeft + (0.5 + 0.5 * Math.sin(seconds.current * 0.5 + grain * 2.3)) * gap;
      const y = top + (0.5 + 0.5 * Math.cos(seconds.current * 0.3 + grain * 1.7)) * span;
      context.beginPath();
      context.arc(x, y, 5, 0, Math.PI * 2);
      context.fill();
    }

    const isFlashing = isAlarm && Math.floor(seconds.current * ALARM_FLASHES_PER_SECOND) % 2 === 0;
    drawRichText(context, isAlarm ? 'ALARM' : 'quiet', width / 2, height - 6, isFlashing ? palette.red : palette.muted, 16, 'center', 'alphabetic');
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
        label={`A smoke detector with a ${RADIATION_NAMES[type]} source ionising the air between two plates`}
        height={{ wide: 260, narrow: 240 }}
        onDraw={draw}
        onAdvance={(dt) => (seconds.current += dt)}
      />
      <ControlBar>
        <Readout>
          Current on the dial <strong>{fixed(current, 1)}</strong> (a new alpha detector in clean air reads 100; the alarm sounds below <strong>{ALARM_LEVEL}</strong>). {statusText(setup, reading)}
        </Readout>
      </ControlBar>
    </div>
  );
};
