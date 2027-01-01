import Button from '@mui/material/Button';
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
const MAX_ANGLE = 0.5;
const RANGE_MARK_CM = 5;
const MARGIN_RATIO = 0.04;
const ENERGY_BAR = { width: 120, height: 10, inset: 12 };
const CHOICES = (['a', 'b', 'g'] as const).map((type) => [type, RADIATION_NAMES[type]] as const);
const COLOURS: Readonly<Record<RadiationType, string>> = { a: palette.orange, b: palette.cyan, g: palette.green };
/** Alpha is drawn thick and beta thin; gamma leaves almost no line, only the odd ion. */
const LINE_WIDTH: Readonly<Record<RadiationType, number>> = { a: 5, b: 1.2, g: 1 };
const PATH_OPACITY: Readonly<Record<RadiationType, number>> = { a: 0.6, b: 0.6, g: 0.2 };

/** One particle at a time; `track` is undefined until the next one is fired. */
type Shot = { track?: Track; age: number };

export const IonisationLab = () => {
  const [type, setType] = useState<RadiationType>('a');
  const shot = useRef<Shot>({ age: 0 });
  const { ionPairsPerCm, rangeText, charge, massText } = RADIATION_FACTS[type];
  const energyName = type === 'g' ? 'Photon energy left' : 'Kinetic energy left';

  const fire = () => {
    shot.current = { age: 0 };
  };

  const choose = (next: RadiationType) => {
    setType(next);
    fire();
  };

  const drawEnergyBar = (context: CanvasRenderingContext2D, right: number, energyLeft: number) => {
    const { width, height, inset } = ENERGY_BAR;
    const x = right - inset - width;
    const y = 10 + inset + 14;

    drawRichText(context, `${energyName}: ${Math.round(energyLeft * 100)}%`, x, y - 6, palette.ink, 12, 'left', 'alphabetic');
    context.strokeStyle = palette.axis;
    context.lineWidth = 1;
    context.strokeRect(x, y, width, height);
    context.fillStyle = COLOURS[type];
    context.fillRect(x, y, width * energyLeft, height);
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

    const { track, age } = shot.current;
    if (!track) return;

    const head = headAfter(type, age);
    const reached = track.path.slice(0, Math.floor(head.cm / PATH_STEP_CM) + 1);
    const tip = reached.at(-1) ?? { x: 0, y: 0 };
    const isInChamber = reached.length < track.path.length || head.energyLeft === 0;

    context.save();
    context.beginPath();
    context.rect(left, 10, CHAMBER_CM * scale, height - 20);
    context.clip();
    context.strokeStyle = COLOURS[type];
    context.fillStyle = COLOURS[type];
    context.lineWidth = LINE_WIDTH[type];
    context.globalAlpha = PATH_OPACITY[type];
    context.beginPath();
    reached.forEach(({ x, y }, step) => (step === 0 ? context.moveTo(left, middle) : context.lineTo(left + x * scale, middle + y * scale)));
    context.stroke();
    context.globalAlpha = 1;

    for (const { x, y } of track.ions.filter((ion) => ion.cm <= head.cm)) {
      context.beginPath();
      context.arc(left + x * scale, middle + y * scale, 2, 0, Math.PI * 2);
      context.fill();
    }

    if (isInChamber) ball(context, left + tip.x * scale, middle + tip.y * scale, 4, COLOURS[type]);
    context.restore();

    const exitCm = (track.path.length - 1) * PATH_STEP_CM;
    const energyAtExit = 1 - exitCm / RADIATION_FACTS[type].rangeCm;
    drawEnergyBar(context, left + CHAMBER_CM * scale, isInChamber ? head.energyLeft : energyAtExit);
  };

  const advance = (dt: number) => {
    const state = shot.current;
    state.track ??= makeTrack(type, (Math.random() - 0.5) * 2 * MAX_ANGLE, CHAMBER_CM);
    state.age += dt;
  };

  return (
    <div>
      <SegmentedControl label="Radiation" value={type} options={CHOICES} onChange={choose} />
      <SimulationCanvas label={`Track of one ${RADIATION_NAMES[type]} particle through air, each dot an ion pair`} height={{ wide: 280, narrow: 220 }} onDraw={draw} onAdvance={advance} />
      <ControlBar>
        <Button variant="contained" size="small" onClick={fire}>
          Fire a particle
        </Button>
        <Readout>
          Each ion pair takes some of the energy, so the particle slows as it goes. The bar shows how much is left.
          <br />
          Ion pairs per cm of air <strong>{sci(ionPairsPerCm)}</strong> · Range in air <strong>{rangeText}</strong> · Charge <strong>{charge}</strong> · Mass <strong>{massText}</strong>
        </Readout>
      </ControlBar>
    </div>
  );
};
