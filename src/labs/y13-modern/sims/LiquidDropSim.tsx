import { useState } from 'react';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { clear, line, path, plotFrame, type PlotArea, type Point } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas } from '../../../simulation/SimulationCanvas';
import { bindingPerNucleonUpTo, DROP_STAGES, stableZ, stagesUpTo, termsPerNucleon, type DropStage } from './liquidDrop';
import { NUCLIDES, nuclideName } from './nuclides';

const A_MIN = 4;
const A_MAX = 250;
const SLIDER_A_MAX = 240;
const ENERGY_MAX = 17;
const START_NUCLEONS = 56;
const LABELLED = ['He-4', 'Fe-56'];
const DASH = [6, 5];

const LEGEND = [
  { color: palette.cyan, label: 'Model with the terms chosen' },
  { color: palette.grey, label: 'Model with fewer terms' },
  { color: palette.red, label: 'Measured nuclei' },
  { color: palette.yellow, label: 'Chosen A' },
];

const STAGE_NOTES: Record<DropStage, string> = {
  volume: 'Every nucleon held equally by its neighbours: the same binding energy for every nucleus, far too high.',
  surface: 'Nucleons on the surface have fewer neighbours. Small nuclei are mostly surface, so they lose the most: the steep rise.',
  coulomb: 'Every proton repels every other proton. Big nuclei lose the most: the curve now peaks near iron and falls slowly.',
  asymmetry:
    'Unequal numbers of protons and neutrons cost energy. The model now lies close to the measured nuclei, except the extra-stable helium-4, carbon-12 and oxygen-16.',
};

const TERM_NAMES: Record<DropStage, string> = { volume: 'volume', surface: 'surface', coulomb: 'Coulomb', asymmetry: 'asymmetry' };

const signed = (value: number) => `${value < 0 ? '−' : '+'}${fixed(Math.abs(value), 2)}`;

/** Sampled at the most stable Z for each A; values below zero are drawn at zero. */
const curve = (stage: DropStage): Point[] =>
  Array.from({ length: A_MAX - A_MIN + 1 }, (_, index): Point => {
    const a = A_MIN + index;

    return [a, Math.max(0, bindingPerNucleonUpTo(a, stableZ(a), stage))];
  });

export const LiquidDropSim = () => {
  const [stage, setStage] = useState<DropStage>('volume');
  const [nucleons, setNucleons] = useState(START_NUCLEONS);
  const included = stagesUpTo(stage);
  const z = Math.round(stableZ(nucleons));
  const terms = termsPerNucleon(nucleons, z);
  const termList = included.map((name) => `${TERM_NAMES[name]} ${signed(terms[name])}`).join(', ');
  const total = bindingPerNucleonUpTo(nucleons, z, stage);

  return (
    <div>
      <SimulationCanvas
        label="Graph of binding energy per nucleon against nucleon number: the liquid drop model curve built up term by term, with measured nuclei as dots"
        height={{ wide: 380, narrow: 460 }}
        onDraw={({ context, width, height }) => {
          clear(context, width, height);
          const area: PlotArea = { x: 56, y: 20, width: width - 76, height: height - 64 };
          const range = { xMin: 0, xMax: A_MAX, yMin: 0, yMax: ENERGY_MAX };
          const { toX, toY } = plotFrame(context, area, range, { y: 'Binding energy per nucleon (MeV)', x: 'Nucleon number A', formatY: (value) => fixed(value, 0) });

          context.setLineDash(DASH);
          included.slice(0, -1).forEach((name) => path(context, curve(name), toX, toY, palette.grey, 1.5));
          context.setLineDash([]);
          path(context, curve(stage), toX, toY, palette.cyan, 2.5);

          NUCLIDES.forEach((nuclide) => {
            const x = toX(nuclide.a);
            const y = toY(nuclide.bindingPerNucleon);
            context.fillStyle = palette.red;
            context.beginPath();
            context.arc(x, y, 4, 0, 7);
            context.fill();
            if (LABELLED.includes(nuclideName(nuclide))) drawRichText(context, `​${nuclideName(nuclide)}`, x + 6, y - 8, palette.ink, 11, 'left');
          });

          line(context, toX(nucleons), area.y, toX(nucleons), area.y + area.height, palette.yellow, 1.5, DASH);
          context.fillStyle = palette.yellow;
          context.beginPath();
          context.arc(toX(nucleons), toY(Math.max(0, total)), 5, 0, 7);
          context.fill();
        }}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <div style={{ gridColumn: '1 / -1' }}>
          <SegmentedControl label="Terms in the model" value={stage} options={DROP_STAGES} onChange={setStage} />
        </div>
        <SliderControl label="Nucleon number A" value={nucleons} text={String(nucleons)} min={A_MIN} max={SLIDER_A_MAX} step={1} onChange={setNucleons} />
        <Readout>
          {`A = ${nucleons}, Z = ${z}: ${termList}, so the model gives ${fixed(total, 2)} MeV per nucleon.`}
          <br />
          {STAGE_NOTES[stage]}
        </Readout>
      </ControlBar>
    </div>
  );
};
