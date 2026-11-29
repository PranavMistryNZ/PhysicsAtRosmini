import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../simulation/controls';
import { clear } from '../../simulation/drawing';
import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../simulation/SimulationCanvas';
import { FRAGMENT_LIFE_S, controlRods, coreOf, fireNeutron, loadFuel, stepReactor, type Core, type Reactor } from './chainReaction';
import { FISSION_ENERGY_J } from './physics';

const ENERGY_NOTE = 'Each fission releases about $2.78 \\times 10^{-11}$ J. Even a million fissions is only $2.8 \\times 10^{-5}$ J: a real reactor needs about $10^{20}$ fissions a second.';
const FRAGMENT_SPREAD = 26;

export const ChainReactionLab = () => {
  const [inserted, setInserted] = useState(0);
  const [counts, setCounts] = useState({ fissions: 0, neutrons: 0, absorbed: 0 });
  const state = useRef<{ core: Core; reactor: Reactor } | null>(null);

  const publish = () => {
    const reactor = state.current?.reactor;
    if (reactor) setCounts({ fissions: reactor.fissions, neutrons: reactor.neutrons.length, absorbed: reactor.absorbed });
  };

  const reload = () => {
    if (!state.current) return;
    state.current.reactor = loadFuel(state.current.core);
    publish();
  };

  const advance = (dt: number) => {
    if (state.current) stepReactor(state.current.reactor, state.current.core, controlRods(state.current.core, inserted), dt);
  };

  const draw = ({ context, width, height }: CanvasFrame) => {
    if (!state.current || state.current.core.width !== width || state.current.core.height !== height) {
      const core = coreOf(width, height);
      state.current = { core, reactor: loadFuel(core) };
    }
    const { core, reactor } = state.current;
    clear(context, width, height);
    context.strokeStyle = palette.frameBorder;
    context.lineWidth = 1.5;
    context.strokeRect(core.left - 4, core.top - 6, core.right - core.left + 8, core.bottom - core.top + 12);

    context.fillStyle = palette.cyan;
    for (const nucleus of reactor.nuclei) {
      if (!nucleus.isIntact) continue;
      context.beginPath();
      context.arc(nucleus.x, nucleus.y, 5, 0, Math.PI * 2);
      context.fill();
    }
    for (const { x, y, dx, dy, age } of reactor.fragments) {
      context.globalAlpha = Math.max(0, 1 - age / FRAGMENT_LIFE_S);
      context.fillStyle = palette.yellow;
      for (const side of [1, -1]) {
        context.beginPath();
        context.arc(x + side * dx * age * FRAGMENT_SPREAD, y + side * dy * age * FRAGMENT_SPREAD, 3.5, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    }
    const rods = controlRods(core, inserted);
    context.fillStyle = palette.ink;
    rods.forEach(([x, y, rodWidth, rodHeight]) => context.fillRect(x, y, rodWidth, rodHeight));
    context.fillStyle = palette.orange;
    for (const { x, y } of reactor.neutrons) {
      context.beginPath();
      context.arc(x, y, 2.4, 0, Math.PI * 2);
      context.fill();
    }
    (
      [
        ['U-235 nucleus', palette.cyan, 5],
        ['neutron', palette.orange, 2.4],
        ['fission fragments', palette.yellow, 3.5],
      ] as const
    ).forEach(([name, color, radius], row) => {
      context.fillStyle = color;
      context.beginPath();
      context.arc(width - 150, height - 44 + row * 14, radius, 0, Math.PI * 2);
      context.fill();
      drawRichText(context, name, width - 140, height - 40 + row * 14, palette.ink, 10, 'left', 'alphabetic');
    });
    const firstRod = rods[0];
    if (firstRod) drawRichText(context, 'control rods', firstRod[0] + 16, core.top + 34, palette.ink, 10, 'left', 'alphabetic');
  };

  return (
    <div>
      <SimulationCanvas
        label="Uranium nuclei splitting and releasing neutrons, with control rods"
        height={{ wide: 420, narrow: 380 }}
        onDraw={draw}
        onAdvance={advance}
        onReadout={publish}
      />
      <ControlBar>
        <SliderControl label="Control rods inserted" value={inserted} text={`${inserted}%`} min={0} max={100} step={5} onChange={setInserted} />
        <Button
          size="small"
          variant="contained"
          onClick={() => {
            if (state.current) fireNeutron(state.current.reactor, state.current.core);
          }}
        >
          FIRE A NEUTRON
        </Button>
        <Button size="small" variant="outlined" onClick={reload}>
          Reload the fuel
        </Button>
        <Readout>
          Fissions <strong>{counts.fissions}</strong> · Neutrons now <strong>{counts.neutrons}</strong> · Absorbed by rods <strong>{counts.absorbed}</strong> · Energy released{' '}
          <strong>{counts.fissions ? `${fmt(counts.fissions * FISSION_ENERGY_J)} J` : '0 J'}</strong>
        </Readout>
      </ControlBar>
      <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 1 }}>
        With the rods out, most neutrons find another nucleus and the reaction runs away. Push the rods in and they absorb neutrons, so fewer fissions follow each one.
      </Typography>
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
        <MathText>{ENERGY_NOTE}</MathText>
      </Typography>
    </div>
  );
};
