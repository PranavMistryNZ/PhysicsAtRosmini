import Button from '@mui/material/Button';
import { useRef, useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SelectControl } from '../../../simulation/controls';
import { clear } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas } from '../../../simulation/SimulationCanvas';
import { fixed, sci } from '../../../simulation/format';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { JOULES_PER_MEV, MASS_UNITS, massText, type MassUnit } from './nuclides';
import { REACTIONS, chargeTotal, grouped, massTotal, nucleonTotal, reactionEnergy, reactionWorking, type Particle } from './reactions';
import { WorkingSteps } from '../../../simulation/WorkingSteps';

const CONVERGE_SECONDS = 1;
const FLY_SECONDS = 1.4;
const LABEL_SECONDS = 1.1;
const OPTIONS = REACTIONS.map(({ name }, index) => ({ value: String(index), label: name }));

const KIND_COLOR: Record<Particle['kind'], string> = { nucleus: palette.orange, neutron: palette.cyan, beta: palette.blue, antineutrino: palette.violet };

const nuclideText = ({ symbol, a, z, kind }: Particle) => (kind === 'nucleus' ? `{}^{${a}}_{${z}}\\mathrm{${symbol}}` : kind === 'neutron' ? '{}^{1}_{0}\\mathrm{n}' : kind === 'beta' ? '{}^{0}_{-1}\\mathrm{e}' : '\\bar{\\nu}');

const side = (particles: readonly Particle[]) => grouped(particles).map(({ particle, count }) => `${count > 1 ? count : ''}${nuclideText(particle)}`).join(' + ');

const drawParticles = (context: CanvasRenderingContext2D, particles: readonly Particle[], originX: number, y: number, spread: number, label: boolean) =>
  particles.forEach((particle, index) => {
    const x = originX + (index - (particles.length - 1) / 2) * spread;
    context.fillStyle = KIND_COLOR[particle.kind];
    context.beginPath();
    context.arc(x, y, particle.kind === 'nucleus' ? 16 : 8, 0, 7);
    context.fill();
    if (label) drawRichText(context, `​${particle.symbol}`, x, y + 4, palette.background, 11, 'center');
  });

export const ReactionEnergySim = () => {
  const [index, setIndex] = useState(0);
  const [massUnit, setMassUnit] = useState<MassUnit>('u');
  const clock = useRef(0);
  const reaction = REACTIONS[index] ?? REACTIONS[0];
  const { massDefect, megaElectronvolts, kilograms } = reactionEnergy(reaction);
  const balanced = nucleonTotal(reaction.before) === nucleonTotal(reaction.after) && chargeTotal(reaction.before) === chargeTotal(reaction.after);

  return (
    <div>
      <SimulationCanvas
        label="Animated nuclear reaction with the balanced nuclear equation and a mass balance before and after"
        height={{ wide: 330, narrow: 420 }}
        onAdvance={(seconds) => {
          clock.current = Math.min(clock.current + seconds, CONVERGE_SECONDS + FLY_SECONDS);
        }}
        onDraw={({ context, width, height }) => {
          clear(context, width, height);
          const t = clock.current;
          const middle = width / 2;
          const y = height * 0.62;
          if (t < CONVERGE_SECONDS) {
            drawParticles(context, reaction.before, middle, y, (1 - t / CONVERGE_SECONDS) * width * 0.4, true);
          } else {
            drawParticles(context, reaction.after, middle, y, ((t - CONVERGE_SECONDS) / FLY_SECONDS) * width * 0.4 + 30, true);
          }
          if (t > LABEL_SECONDS) drawRichText(context, `​+ ${fixed(megaElectronvolts, 2)} MeV`, middle, y - 50, palette.yellow, 16, 'center');
        }}
      />
      <ControlBar>
        <SelectControl
          label="Reaction"
          value={String(index)}
          options={OPTIONS}
          onChange={(value) => {
            clock.current = 0;
            setIndex(Number(value));
          }}
        />
        <SegmentedControl label="Mass unit" value={massUnit} options={MASS_UNITS} onChange={setMassUnit} />
        <Button variant="outlined" size="small" onClick={() => (clock.current = 0)}>
          Replay
        </Button>
        <Readout>
          <MathText>{`$${side(reaction.before)} \\rightarrow ${side(reaction.after)}$`}</MathText>
          <br />
          <MathText>{`Nucleons: ${nucleonTotal(reaction.before)} to ${nucleonTotal(reaction.after)}; charge: ${chargeTotal(reaction.before)} to ${chargeTotal(reaction.after)} ${balanced ? '(balanced)' : '(not balanced)'}.`}</MathText>
          <br />
          <MathText>{`Mass before ${massText(massTotal(reaction.before), massUnit, 6)}, after ${massText(massTotal(reaction.after), massUnit, 6)}.`}</MathText>
          <br />
          <MathText>{`$\\Delta m$ = ${massText(massDefect, massUnit, 6)} = ${sci(kilograms)} kg; $E$ = ${fixed(megaElectronvolts, 2)} MeV = ${sci(megaElectronvolts * JOULES_PER_MEV)} J.`}</MathText>
        </Readout>
        <WorkingSteps steps={reactionWorking(reaction)} />
      </ControlBar>
    </div>
  );
};
