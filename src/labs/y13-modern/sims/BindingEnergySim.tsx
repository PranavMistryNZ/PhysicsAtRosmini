import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useRef, useState, type PointerEvent } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SelectControl } from '../../../simulation/controls';
import { arrow, clear, plotFrame, type PlotArea } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas } from '../../../simulation/SimulationCanvas';
import { fixed, sci } from '../../../simulation/format';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { JOULES_PER_MEV, MASS_UNITS, NUCLIDES, bindingWorking, findNuclide, massText, nuclideName, summarise, type MassUnit, type Nuclide } from './nuclides';
import { SegmentedControl } from '../../../simulation/SegmentedControl';
import { SimLegend } from '../../../simulation/SimLegend';

const A_MAX = 250;
const ENERGY_MAX = 9.5;
const PICK_DISTANCE_PX = 14;
const FUSION: (readonly [string, string])[] = [
  ['H-2', 'He-4'],
  ['H-3', 'He-4'],
];
const FISSION: (readonly [string, string])[] = [
  ['U-235', 'Ba-141'],
  ['U-235', 'Kr-92'],
];
const LEGEND = [
  { color: palette.red, label: 'Binding energy per nucleon' },
  { color: palette.cyan, label: 'Fusion (light nuclei join)' },
  { color: palette.yellow, label: 'Fission (heavy nucleus splits)' },
];
const OPTIONS = NUCLIDES.map((nuclide) => ({ value: nuclideName(nuclide), label: nuclideName(nuclide) }));

export const BindingEnergySim = () => {
  const [selected, setSelected] = useState('Fe-56');
  const [fission, setFission] = useState(true);
  const [fusion, setFusion] = useState(true);
  const [massUnit, setMassUnit] = useState<MassUnit>('u');
  const area = useRef<PlotArea>({ x: 0, y: 0, width: 1, height: 1 });
  const nuclide = findNuclide(selected);
  const { neutrons, totalBinding, massDefect, separateMass } = summarise(nuclide);

  const toCanvas = ({ x, y, width, height }: PlotArea, { a, bindingPerNucleon }: Nuclide) => ({ x: x + (a / A_MAX) * width, y: y + (1 - bindingPerNucleon / ENERGY_MAX) * height });

  const pick = (event: PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const distance = (candidate: Nuclide) => Math.hypot(toCanvas(area.current, candidate).x - x, toCanvas(area.current, candidate).y - y);
    const nearest = NUCLIDES.reduce((best, candidate) => (distance(candidate) < distance(best) ? candidate : best));
    if (distance(nearest) < PICK_DISTANCE_PX) setSelected(nuclideName(nearest));
  };

  return (
    <div>
      <SimulationCanvas
        label="Graph of binding energy per nucleon against nucleon number, with labelled nuclides, a peak near iron, and arrows for fission and fusion"
        height={{ wide: 420, narrow: 520 }}
        onPointerDown={pick}
        onDraw={({ context, width, height }) => {
          clear(context, width, height);
          area.current = { x: 56, y: 20, width: width - 76, height: height - 64 };
          plotFrame(context, area.current, { xMin: 0, xMax: A_MAX, yMin: 0, yMax: ENERGY_MAX }, { y: 'Binding energy per nucleon (MeV)', x: 'Nucleon number A', formatY: (value) => fixed(value, 1) });

          const at = (name: string) => toCanvas(area.current, findNuclide(name));
          const drawArrows = (pairs: (readonly [string, string])[], color: string) =>
            pairs.forEach(([from, to]) => arrow(context, at(from).x, at(from).y, at(to).x, at(to).y, color, 1.8));
          if (fusion) drawArrows(FUSION, palette.cyan);
          if (fission) drawArrows(FISSION, palette.yellow);

          NUCLIDES.forEach((candidate) => {
            const { x, y } = toCanvas(area.current, candidate);
            const isSelected = nuclideName(candidate) === selected;
            context.fillStyle = isSelected ? palette.ink : palette.red;
            context.beginPath();
            context.arc(x, y, isSelected ? 7 : 4, 0, 7);
            context.fill();
          });
          const { x, y } = toCanvas(area.current, nuclide);
          drawRichText(context, `​${nuclideName(nuclide)}`, x, y - 12, palette.ink, 12, 'center');
        }}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <SelectControl label="Nuclide" value={selected} options={OPTIONS} onChange={setSelected} />
        <SegmentedControl label="Mass unit" value={massUnit} options={MASS_UNITS} onChange={setMassUnit} />
        <Box sx={{ gridColumn: '1 / -1' }}>
          <FormControlLabel control={<Checkbox checked={fusion} onChange={(event) => setFusion(event.target.checked)} />} label="Show fusion" />
          <FormControlLabel control={<Checkbox checked={fission} onChange={(event) => setFission(event.target.checked)} />} label="Show fission" />
        </Box>
        <Readout>
          <MathText>{`${nuclideName(nuclide)}: $Z$ = ${nuclide.z}, $N$ = ${neutrons}, $A$ = ${nuclide.a}.`}</MathText>
          <br />
          <MathText>{`Binding energy per nucleon ${fixed(nuclide.bindingPerNucleon, 3)} MeV; total ${fixed(totalBinding, 1)} MeV = ${sci(totalBinding * JOULES_PER_MEV)} J.`}</MathText>
          <br />
          <MathText>{`Mass defect $\\Delta m$ = ${massText(massDefect, massUnit, 5)}; separate nucleons ${massText(separateMass, massUnit, 5)}.`}</MathText>
        </Readout>
        <WorkingSteps steps={bindingWorking(nuclide)} />
      </ControlBar>
    </div>
  );
};
