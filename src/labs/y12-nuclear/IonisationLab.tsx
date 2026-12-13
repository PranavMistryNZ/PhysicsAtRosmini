import { useRef, useState } from 'react';
import { ControlBar, Readout } from '../../simulation/controls';
import { ball, clear } from '../../simulation/drawing';
import { sci } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SegmentedControl } from '../../simulation/SegmentedControl';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { PATH_STEP_CM, RADIATION_FACTS, RADIATION_NAMES, headAfter, makeTrack, type RadiationType, type Track } from './radiation';

const CHAMBER_CM = 20;
const SECONDS_BETWEEN_TRACKS = 1.2;
const TRACK_LIFE_SECONDS = 3.5;
const FADE_SECONDS = 1;
const fadeAt = (age: number) => Math.min(1, (TRACK_LIFE_SECONDS - age) / FADE_SECONDS);
const MAX_ANGLE = 0.5;
const RANGE_MARK_CM = 5;
const MARGIN_RATIO = 0.04;
const CHOICES = (['a', 'b', 'g'] as const).map((type) => [type, RADIATION_NAMES[type]] as const);
const COLOURS: Readonly<Record<RadiationType, string>> = { a: palette.orange, b: palette.cyan, g: palette.green };
/** Alpha is drawn thick and beta thin; gamma leaves almost no line, only the odd ion. */
const LINE_WIDTH: Readonly<Record<RadiationType, number>> = { a: 5, b: 1.2, g: 1 };
const PATH_OPACITY: Readonly<Record<RadiationType, number>> = { a: 0.6, b: 0.6, g: 0.2 };

type LiveTrack = { readonly track: Track; age: number };

export const IonisationLab = () => {
  const [type, setType] = useState<RadiationType>('a');
  const sim = useRef({ tracks: [] as LiveTrack[], untilNext: 0 });
  const { ionPairsPerCm, rangeText, charge, massText } = RADIATION_FACTS[type];

  const choose = (next: RadiationType) => {
    setType(next);
    sim.current.tracks = [];
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const left = width * MARGIN_RATIO;
    const scale = (width - 2 * left) / CHAMBER_CM;
    const middle = height / 2;

    context.strokeStyle = palette.axis;
    context.lineWidth = 1;
    context.strokeRect(left, 10, CHAMBER_CM * scale, height - 20);
    context.setLineDash([4, 4]);
    context.beginPath();
    context.moveTo(left + RANGE_MARK_CM * scale, 10);
    context.lineTo(left + RANGE_MARK_CM * scale, height - 10);
    context.stroke();
    context.setLineDash([]);
    drawRichText(context, `${RANGE_MARK_CM} cm`, left + RANGE_MARK_CM * scale + 4, 26, palette.muted, 11, 'left', 'alphabetic');
    drawRichText(context, 'air-filled chamber, 20 cm long', left + CHAMBER_CM * scale - 6, height - 16, palette.muted, 11, 'right', 'alphabetic');

    context.fillStyle = palette.muted;
    context.beginPath();
    context.arc(left, middle, 6, 0, Math.PI * 2);
    context.fill();

    const newest = sim.current.tracks.at(-1);

    for (const live of sim.current.tracks) {
      const { track, age } = live;
      const head = headAfter(type, age);
      const reached = track.path.slice(0, Math.floor(head.cm / PATH_STEP_CM) + 1);
      const tip = reached.at(-1) ?? { x: 0, y: 0 };
      const isInChamber = reached.length < track.path.length || head.energyLeft === 0;

      context.strokeStyle = COLOURS[type];
      context.fillStyle = COLOURS[type];
      context.lineWidth = LINE_WIDTH[type];
      context.globalAlpha = fadeAt(age) * PATH_OPACITY[type];
      context.beginPath();
      reached.forEach(({ x, y }, step) => (step === 0 ? context.moveTo(left, middle) : context.lineTo(left + x * scale, middle + y * scale)));
      context.stroke();

      context.globalAlpha = fadeAt(age);
      for (const { x, y } of track.ions.filter((ion) => ion.cm <= head.cm)) {
        context.beginPath();
        context.arc(left + x * scale, middle + y * scale, 2, 0, Math.PI * 2);
        context.fill();
      }

      if (isInChamber) ball(context, left + tip.x * scale, middle + tip.y * scale, 4, COLOURS[type]);
      if (isInChamber && live === newest) {
        const text = head.energyLeft === 0 ? 'stopped: no kinetic energy left' : `${Math.round(head.energyLeft * 100)}% of its kinetic energy left`;
        drawRichText(context, text, left + tip.x * scale, middle + tip.y * scale - 14, palette.ink, 11, 'center');
      }
    }
    context.globalAlpha = 1;
  };

  const advance = (dt: number) => {
    const state = sim.current;
    state.tracks = state.tracks.filter((live) => (live.age += dt) < TRACK_LIFE_SECONDS);
    state.untilNext -= dt;
    if (state.untilNext > 0) return;

    state.untilNext = SECONDS_BETWEEN_TRACKS;
    state.tracks.push({ track: makeTrack(type, (Math.random() - 0.5) * 2 * MAX_ANGLE, CHAMBER_CM), age: 0 });
  };

  return (
    <div>
      <SegmentedControl label="Radiation" value={type} options={CHOICES} onChange={choose} />
      <SimulationCanvas label={`Tracks of ${RADIATION_NAMES[type]} radiation through air, each dot an ion pair`} height={{ wide: 280, narrow: 220 }} onDraw={draw} onAdvance={advance} />
      <ControlBar>
        <Readout>
          Each ion pair takes some of the kinetic energy, so the particle slows as it goes.
          <br />
          Ion pairs per cm of air <strong>{sci(ionPairsPerCm)}</strong> · Range in air <strong>{rangeText}</strong> · Charge <strong>{charge}</strong> · Mass <strong>{massText}</strong>
        </Readout>
      </ControlBar>
    </div>
  );
};
