import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { MAX_MASS_NUMBER, REACTIONS, bindingPerNucleon, type Nuclide, type ReactionName } from './bindingEnergy';
import { drawGrip } from '../../simulation/grip';
import { JOULES_PER_MEV, energyFromMassLost } from './physics';

const PLOT = { left: 58, right: 16, top: 20, bottom: 40 };
const MAX_BINDING = 9.5;

export const BindingEnergyLab = () => {
  const [name, setName] = useState<ReactionName>('fusion');
  const [probe, setProbe] = useState(56);
  const plot = useRef({ left: PLOT.left, width: 1 });
  const isDragging = useRef(false);
  const reaction = REACTIONS[name];
  const energy = energyFromMassLost(reaction.massLostKg);

  const moveTo = (event: PointerEvent<HTMLCanvasElement>) => {
    const fraction = Math.min(1, Math.max(0, (event.nativeEvent.offsetX - plot.current.left) / plot.current.width));
    setProbe(Math.round(1 + fraction * (MAX_MASS_NUMBER - 1)));
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    clear(context, width, height);
    const left = PLOT.left;
    const right = width - PLOT.right;
    const bottom = height - PLOT.bottom;
    plot.current = { left, width: right - left };
    const toX = (massNumber: number) => left + ((massNumber - 1) / (MAX_MASS_NUMBER - 1)) * (right - left);
    const toY = (binding: number) => bottom - (binding / MAX_BINDING) * (bottom - PLOT.top);

    context.strokeStyle = palette.axis;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(left, PLOT.top);
    context.lineTo(left, bottom);
    context.lineTo(right, bottom);
    context.stroke();
    for (let binding = 2; binding <= 8; binding += 2) drawRichText(context, String(binding), left - 6, toY(binding) + 4, palette.muted, 10, 'right', 'alphabetic');
    for (let massNumber = 40; massNumber <= MAX_MASS_NUMBER; massNumber += 40) drawRichText(context, String(massNumber), toX(massNumber), bottom + 16, palette.muted, 10, 'center', 'alphabetic');
    drawRichText(context, 'mass number, A', right, bottom + 30, palette.muted, 10, 'right', 'alphabetic');
    drawRichText(context, 'binding energy per nucleon (MeV)', left + 6, PLOT.top + 12, palette.muted, 10, 'left', 'alphabetic');

    context.strokeStyle = palette.cyan;
    context.lineWidth = 2.6;
    context.beginPath();
    for (let massNumber = 1; massNumber <= MAX_MASS_NUMBER; massNumber++) {
      if (massNumber === 1) context.moveTo(toX(massNumber), toY(bindingPerNucleon(massNumber)));
      else context.lineTo(toX(massNumber), toY(bindingPerNucleon(massNumber)));
    }
    context.stroke();

    const place = (nuclides: readonly Nuclide[], color: string) =>
      nuclides.forEach(([massNumber, label]) => {
        const x = toX(massNumber);
        const y = toY(bindingPerNucleon(massNumber));
        context.fillStyle = color;
        context.beginPath();
        context.arc(x, y, 6, 0, Math.PI * 2);
        context.fill();
        drawRichText(context, label, x + 8, y - 8, color, 11, 'left', 'alphabetic');
      });
    place(reaction.reactants, palette.orange);
    place(reaction.products, palette.green);

    drawGrip(context, toX(probe), toY(bindingPerNucleon(probe)));
    drawRichText(context, `A = ${probe}`, toX(probe), bottom - 8, palette.yellow, 10, 'center', 'alphabetic');
  };

  return (
    <div>
      <ToggleButtonGroup exclusive size="small" value={name} aria-label="Reaction" sx={{ mb: 1 }} onChange={(_event, next: ReactionName | null) => next && setName(next)}>
        <ToggleButton value="fusion">Fusion: D + T → He-4 + n</ToggleButton>
        <ToggleButton value="fission">Fission: U-235 + n → Ba-141 + Kr-92 + 3n</ToggleButton>
      </ToggleButtonGroup>
      <SimulationCanvas
        label="Binding energy per nucleon against mass number, with reactant and product markers"
        height={{ wide: 420, narrow: 340 }}
        onDraw={draw}
        onPointerDown={(event) => {
          isDragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          moveTo(event);
        }}
        onPointerMove={(event) => isDragging.current && moveTo(event)}
        onPointerUp={() => (isDragging.current = false)}
        onPointerCancel={() => (isDragging.current = false)}
      />
      <ControlBar>
        <SliderControl label="Probe: mass number, A" value={probe} text={String(probe)} min={1} max={MAX_MASS_NUMBER} step={1} onChange={setProbe} />
        <Readout>
          Probe <strong>{`A = ${probe}: ${fmt(bindingPerNucleon(probe))} MeV per nucleon`}</strong> · Energy released{' '}
          <strong>{`${fmt(energy)} J (${fmt(energy / JOULES_PER_MEV)} MeV)`}</strong> · Mass lost, Δm <strong>{fmt(reaction.massLostKg, reaction.figures)} kg</strong> · Reaction{' '}
          <strong>{reaction.label}</strong>
          <br />
          <MathText>{reaction.note}</MathText>
        </Readout>
      </ControlBar>
    </div>
  );
};
