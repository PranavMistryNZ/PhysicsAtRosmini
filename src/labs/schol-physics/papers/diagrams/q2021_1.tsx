import { Arrow, Dimension, Sketch, Tag, curve } from './drawing';

const GRAPH_LEFT = 60;
const GRAPH_RIGHT = 380;
const GRAPH_BOTTOM = 200;
const GRAPH_TOP = 40;

/** Rises steeply to a peak near iron, then falls slowly: the shape only, not measured values. */
const bindingEnergy = (x: number) => {
  const t = (x - GRAPH_LEFT) / (GRAPH_RIGHT - GRAPH_LEFT);
  const rise = 1 - Math.exp(-9 * t);
  const fall = 1 - 0.22 * t * t;

  return GRAPH_BOTTOM - (GRAPH_BOTTOM - GRAPH_TOP - 20) * rise * fall;
};
const URANIUM_X = 340;
const FRAGMENT_XS = [190, 235] as const;

export const Q2021_1aDiagram = () => (
  <Sketch
    caption="Sketch of binding energy per nucleon against nucleon number (shape only). The curve rises steeply, peaks near iron, then falls slowly. Uranium-235 sits high on the right, and the fission fragments barium and krypton sit nearer the peak, so energy is released when it splits."
    viewBox="0 0 420 250"
  >
    <Arrow from={[GRAPH_LEFT, GRAPH_BOTTOM]} to={[GRAPH_RIGHT + 20, GRAPH_BOTTOM]} />
    <Arrow from={[GRAPH_LEFT, GRAPH_BOTTOM]} to={[GRAPH_LEFT, GRAPH_TOP - 14]} />
    <path d={curve(GRAPH_LEFT, GRAPH_RIGHT, bindingEnergy)} className="c1" strokeWidth={2.5} fill="none" />
    <Tag x={(GRAPH_LEFT + GRAPH_RIGHT) / 2} y={GRAPH_BOTTOM + 32}>
      nucleon number A
    </Tag>
    <Tag x={GRAPH_LEFT - 8} y={GRAPH_TOP - 22} anchor="start">
      binding energy per nucleon
    </Tag>
    {FRAGMENT_XS.map((x, index) => (
      <g key={x}>
        <circle cx={x} cy={bindingEnergy(x)} r={5} className="f3b" />
        <Tag x={x} y={bindingEnergy(x) - 10} tone={3}>
          {index === 0 ? 'Kr' : 'Ba'}
        </Tag>
      </g>
    ))}
    <circle cx={URANIUM_X} cy={bindingEnergy(URANIUM_X)} r={5} className="f2" />
    <Tag x={URANIUM_X} y={bindingEnergy(URANIUM_X) - 12} tone={2}>
      U-235
    </Tag>
    <Tag x={GRAPH_LEFT + 40} y={GRAPH_BOTTOM + 14} anchor="start" tone={5}>
      light nuclei
    </Tag>
  </Sketch>
);

const PLANE_LEFT = 50;
const PLANE_RIGHT = 370;
const PLANE_Y = [90, 150] as const;
const BRAGG_RAD = (35 * Math.PI) / 180;

export const Q2021_1cDiagram = () => {
  const hitX = 210;
  const hitY = PLANE_Y[0];
  const rayRun = 100;
  const rayRise = rayRun * Math.tan(BRAGG_RAD);

  return (
    <Sketch
      caption="Bragg reflection of a neutron beam from two parallel crystal planes a distance $d$ apart. Rays arrive at a glancing angle $\theta$ to the planes. The lower ray travels an extra $2d\sin\theta$, so the reflected rays add constructively when $2d\sin\theta = n\lambda$."
      viewBox="0 0 420 240"
    >
      {PLANE_Y.map((y) => (
        <line key={y} x1={PLANE_LEFT} y1={y} x2={PLANE_RIGHT} y2={y} className="c1" />
      ))}
      <Arrow from={[hitX - rayRun, hitY - rayRise]} to={[hitX, hitY]} tone={4} />
      <Arrow from={[hitX, hitY]} to={[hitX + rayRun, hitY - rayRise]} tone={4} />
      <Arrow from={[hitX + 40 - rayRun, PLANE_Y[1] - rayRise]} to={[hitX + 40, PLANE_Y[1]]} tone={4} />
      <Arrow from={[hitX + 40, PLANE_Y[1]]} to={[hitX + 40 + rayRun, PLANE_Y[1] - rayRise]} tone={4} />
      <Dimension from={[PLANE_LEFT + 20, PLANE_Y[0]]} to={[PLANE_LEFT + 20, PLANE_Y[1]]} label="d" labelOffset={[-10, 4]} />
      <path d={`M${hitX - 44},${hitY} A44,44 0 0 0 ${hitX - 44 * Math.cos(BRAGG_RAD)},${hitY - 44 * Math.sin(BRAGG_RAD)}`} className="ax" />
      <Tag x={hitX - 74} y={hitY - 6}>
        θ
      </Tag>
      <Tag x={hitX - rayRun} y={hitY - rayRise - 8} tone={4}>
        incident neutrons
      </Tag>
      <Tag x={hitX + rayRun} y={hitY - rayRise - 8} tone={4}>
        reflected
      </Tag>
      <Tag x={210} y={200}>
        path difference = 2d sin θ
      </Tag>
    </Sketch>
  );
};

const BEAM_START = 40;
const BEAM_END = 330;
const BEAM_Y = 70;
const DROP_PX = 90;

export const Q2021_1dDiagram = () => (
  <Sketch
    caption="A horizontal beam of neutrons travels 100 m with speed $v$ and falls under gravity as it goes. The weight $mg$ acts downward, so over the flight time $t$ the neutron drops a vertical distance $y$ below the straight horizontal line."
    viewBox="0 0 420 240"
  >
    <line x1={BEAM_START} y1={BEAM_Y} x2={BEAM_END} y2={BEAM_Y} className="guide" />
    <path d={curve(BEAM_START, BEAM_END, (x) => BEAM_Y + (DROP_PX * ((x - BEAM_START) / (BEAM_END - BEAM_START)) ** 2))} className="c4 thin" fill="none" />
    <circle cx={BEAM_START} cy={BEAM_Y} r={5} className="f4" />
    <Tag x={BEAM_START} y={BEAM_Y - 12}>
      source
    </Tag>
    <Arrow from={[BEAM_START + 10, BEAM_Y]} to={[BEAM_START + 70, BEAM_Y]} tone={4} label="v" labelOffset={[0, -8]} anchor="middle" />
    <Dimension from={[BEAM_START, 30]} to={[BEAM_END, 30]} label="100 m" labelOffset={[0, -6]} />
    <Dimension from={[BEAM_END + 20, BEAM_Y]} to={[BEAM_END + 20, BEAM_Y + DROP_PX]} label="y" labelOffset={[12, 4]} />
    <circle cx={BEAM_END} cy={BEAM_Y + DROP_PX} r={5} className="f4" />
    <Tag x={BEAM_END} y={BEAM_Y + DROP_PX + 20}>
      detector
    </Tag>
    <Arrow from={[200, 140]} to={[200, 190]} tone={2} label="mg" labelOffset={[6, 6]} />
  </Sketch>
);
