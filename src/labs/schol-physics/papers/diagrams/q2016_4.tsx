import { Arrow, Sketch, Sym, Tag, curve } from './drawing';

const MIDDLE_Y = 80;

export const Q2016_4Diagram = () => (
  <Sketch
    caption="Alpha decay of a radium nucleus. Before: the radium nucleus is at rest, so its total momentum is zero. After: the radon nucleus and the alpha particle move apart in opposite directions, with momenta of equal size, so the total momentum is still zero."
    viewBox="0 0 420 220"
  >
    <Tag x={90} y={24} bold>
      before
    </Tag>
    <circle cx={90} cy={MIDDLE_Y} r={22} className="f4" fillOpacity={0.6} />
    <Tag x={90} y={MIDDLE_Y + 4}>
      Ra
    </Tag>
    <Tag x={90} y={MIDDLE_Y + 46}>
      at rest, p = 0
    </Tag>
    <Tag x={290} y={24} bold>
      after
    </Tag>
    <circle cx={240} cy={MIDDLE_Y} r={20} className="f4" fillOpacity={0.6} />
    <Tag x={240} y={MIDDLE_Y + 4}>
      Rn
    </Tag>
    <Arrow from={[216, MIDDLE_Y]} to={[170, MIDDLE_Y]} tone={4} label={<Sym main="p" sub="Rn" />} labelOffset={[0, -10]} anchor="middle" />
    <circle cx={330} cy={MIDDLE_Y} r={9} className="f5" />
    <Tag x={330} y={MIDDLE_Y + 4}>
      α
    </Tag>
    <Arrow from={[346, MIDDLE_Y]} to={[400, MIDDLE_Y]} tone={5} label={<Sym main="p" sub="α" />} labelOffset={[-10, -10]} anchor="middle" />
    <Tag x={290} y={MIDDLE_Y + 46}>
      equal and opposite momenta
    </Tag>
  </Sketch>
);

const GRAPH_LEFT = 60;
const GRAPH_RIGHT = 360;
const GRAPH_BOTTOM = 190;
const GRAPH_TOP = 30;
const SPECTRUM_END = 300;

export const Q2016_4cDiagram = () => (
  <Sketch
    caption="Sketch of the beta spectrum: number of beta particles against kinetic energy. The electrons share the decay energy with an antineutrino, so they have a continuous range of energies up to a maximum $E_{\max}$. A two-body decay would instead give a single energy, the dashed line."
    viewBox="0 0 420 240"
  >
    <Arrow from={[GRAPH_LEFT, GRAPH_BOTTOM]} to={[GRAPH_RIGHT, GRAPH_BOTTOM]} />
    <Arrow from={[GRAPH_LEFT, GRAPH_BOTTOM]} to={[GRAPH_LEFT, GRAPH_TOP - 10]} />
    <path d={curve(GRAPH_LEFT + 4, SPECTRUM_END, (x) => GRAPH_BOTTOM - 130 * Math.sin((Math.PI * (x - GRAPH_LEFT)) / (SPECTRUM_END - GRAPH_LEFT)) ** 0.8 * (1 - 0.3 * ((x - GRAPH_LEFT) / (SPECTRUM_END - GRAPH_LEFT))))} className="c4" strokeWidth={2.5} fill="none" />
    <line x1={SPECTRUM_END} y1={GRAPH_BOTTOM} x2={SPECTRUM_END} y2={GRAPH_BOTTOM + 8} className="ax" />
    <Tag x={SPECTRUM_END} y={GRAPH_BOTTOM + 22}>
      <Sym main="E" sub="max" />
    </Tag>
    <line x1={SPECTRUM_END} y1={GRAPH_TOP} x2={SPECTRUM_END} y2={GRAPH_BOTTOM} className="c2 thin dash" />
    <Tag x={SPECTRUM_END - 6} y={GRAPH_TOP + 8} anchor="end" tone={2}>
      two-body decay
    </Tag>
    <Tag x={(GRAPH_LEFT + GRAPH_RIGHT) / 2} y={GRAPH_BOTTOM + 40}>
      kinetic energy of beta particle
    </Tag>
    <Tag x={GRAPH_LEFT - 8} y={GRAPH_TOP - 14} anchor="start">
      number of particles
    </Tag>
  </Sketch>
);

const LEVEL_TOP = 55;
const LEVEL_BOTTOM = 150;

type LevelPanelProps = { readonly x: number; readonly title: string; readonly upper: string; readonly lower: string; readonly step: string; readonly rises: boolean };

const LevelPanel = ({ x, title, upper, lower, step, rises }: LevelPanelProps) => (
  <g>
    <Tag x={x + 60} y={22} bold>
      {title}
    </Tag>
    <line x1={x} y1={LEVEL_TOP} x2={x + 120} y2={LEVEL_TOP} className="c1" strokeWidth={3} />
    <Tag x={x + 60} y={LEVEL_TOP - 8}>
      {upper}
    </Tag>
    <line x1={x} y1={LEVEL_BOTTOM} x2={x + 120} y2={LEVEL_BOTTOM} className="c1" strokeWidth={3} />
    <Tag x={x + 60} y={LEVEL_BOTTOM + 18}>
      {lower}
    </Tag>
    <Arrow from={[x + 60, rises ? LEVEL_BOTTOM - 6 : LEVEL_TOP + 6]} to={[x + 60, rises ? LEVEL_TOP + 6 : LEVEL_BOTTOM - 6]} tone={3} />
    <Tag x={x + 66} y={(LEVEL_TOP + LEVEL_BOTTOM) / 2 + 4} anchor="start" tone={3}>
      {step}
    </Tag>
  </g>
);

export const Q2016_4dDiagram = () => (
  <Sketch
    caption="Two energy-level comparisons. Left: a separate proton and neutron have more total mass-energy than a bound deuteron, and the difference is the binding energy. Right: a rocket on the launch pad is lower in gravitational potential energy than one that has escaped, so energy must be supplied to escape."
    viewBox="0 0 420 220"
  >
    <LevelPanel x={30} title="deuteron" upper="p + n (separate)" lower="deuteron (bound)" step="energy released" rises={false} />
    <LevelPanel x={250} title="rocket" upper="escaped" lower="on launch pad" step="energy supplied" rises />
  </Sketch>
);
