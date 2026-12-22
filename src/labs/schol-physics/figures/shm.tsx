import { Arrow, Dimension, Sketch, Spring, Sym, Tag } from '../papers/diagrams/drawing';
import { Axes, GRAPH_VIEWBOX, KeyPoint, graphScale, pathOf, sampleCurve } from './mechanicsGraph';

const GRAVITY = 9.81;
const CEILING = 20;
const MASS_WIDTH = 36;
const MASS_HEIGHT = 24;

const Ceiling = ({ x }: { readonly x: number }) => <line x1={x - 30} y1={CEILING} x2={x + 30} y2={CEILING} className="ax" />;

const HangingMass = ({ x, top }: { readonly x: number; readonly top: number }) => <rect x={x - MASS_WIDTH / 2} y={top} width={MASS_WIDTH} height={MASS_HEIGHT} className="c1 thin" style={{ fill: 'currentColor', fillOpacity: 0.15 }} />;

const PANEL_X = [70, 210, 350] as const;
const NATURAL_END = 70;
const EQUILIBRIUM_END = 100;
const DISPLACED_END = 130;
const PANEL_TITLE_Y = 208;

export const ShmHangingSpring = () => {
  const [natural, equilibrium, displaced] = PANEL_X;
  const forceX = (x: number) => x + 14;

  return (
    <Sketch
      caption="Figure: a mass on a spring in three positions. (a) the spring at its natural length. (b) at equilibrium the spring is stretched by e, so ke = mg. (c) pulled a further distance x below equilibrium, the spring force is k(e + x) up and the weight is mg down, so the resultant is -kx."
      viewBox="0 0 420 225"
    >
      <Ceiling x={natural} />
      <Spring from={[natural, CEILING]} to={[natural, NATURAL_END]} tone={1} />
      <HangingMass x={natural} top={NATURAL_END} />

      <Ceiling x={equilibrium} />
      <Spring from={[equilibrium, CEILING]} to={[equilibrium, EQUILIBRIUM_END]} tone={1} />
      <HangingMass x={equilibrium} top={EQUILIBRIUM_END} />
      <Dimension from={[equilibrium - 36, NATURAL_END]} to={[equilibrium - 36, EQUILIBRIUM_END]} label="e" labelOffset={[-8, 4]} />
      <line x1={equilibrium - 40} y1={NATURAL_END} x2={equilibrium - 20} y2={NATURAL_END} className="guide" />
      <Arrow from={[forceX(equilibrium), EQUILIBRIUM_END + MASS_HEIGHT / 2]} to={[forceX(equilibrium), EQUILIBRIUM_END - 12]} tone={4} label="ke" labelOffset={[6, 4]} />
      <Arrow from={[forceX(equilibrium), EQUILIBRIUM_END + MASS_HEIGHT / 2]} to={[forceX(equilibrium), EQUILIBRIUM_END + 52]} tone={2} label="mg" labelOffset={[6, 4]} />

      <Ceiling x={displaced} />
      <Spring from={[displaced, CEILING]} to={[displaced, DISPLACED_END]} tone={1} />
      <HangingMass x={displaced} top={DISPLACED_END} />
      <line x1={displaced - 44} y1={EQUILIBRIUM_END} x2={displaced + 24} y2={EQUILIBRIUM_END} className="guide" />
      <Dimension from={[displaced - 36, EQUILIBRIUM_END]} to={[displaced - 36, DISPLACED_END]} label="x" labelOffset={[-8, 4]} />
      <Arrow from={[forceX(displaced), DISPLACED_END + MASS_HEIGHT / 2]} to={[forceX(displaced), DISPLACED_END - 22]} tone={4} label="k(e + x)" labelOffset={[6, 4]} />
      <Arrow from={[forceX(displaced), DISPLACED_END + MASS_HEIGHT / 2]} to={[forceX(displaced), DISPLACED_END + 52]} tone={2} label="mg" labelOffset={[6, 4]} />

      <Tag x={natural} y={PANEL_TITLE_Y}>
        (a) natural length
      </Tag>
      <Tag x={equilibrium} y={PANEL_TITLE_Y}>
        (b) equilibrium: mg = ke
      </Tag>
      <Tag x={displaced} y={PANEL_TITLE_Y}>
        (c) displaced by x
      </Tag>
    </Sketch>
  );
};

const waveGraph = graphScale(0, 2, -1.3, 1.3);
const TIME_TICKS = [
  { value: 0, label: '0' },
  { value: 0.5, label: 'T/2' },
  { value: 1, label: 'T' },
  { value: 1.5, label: '3T/2' },
  { value: 2, label: '2T' },
];
const RESTING_TIME = 0.25;
const LABEL_RISE = 8;

/** x/A, v/(A w) and a/(A w^2) at time t, in periods, for a mass released from maximum displacement. */
export const shmFractions = (periods: number) => {
  const phase = 2 * Math.PI * periods;

  return { x: Math.cos(phase), v: -Math.sin(phase), a: -Math.cos(phase) };
};

export const ShmWaveGraph = () => {
  const scale = waveGraph;

  return (
    <Sketch
      caption="Figure: displacement x, velocity v and acceleration a against time for a mass released from maximum displacement, each as a fraction of its maximum. The velocity is greatest when x = 0 and zero at the ends. The acceleration is always opposite to the displacement: a = -w squared x."
      viewBox={GRAPH_VIEWBOX}
    >
      <Axes scale={scale} axisAt={0} xLabel="t" yLabel="x/A, v/(Aω), a/(Aω²)" xTicks={TIME_TICKS} yTicks={[-1, 0, 1].map((value) => ({ value, label: String(value) }))} />
      <line x1={scale.x(RESTING_TIME)} y1={scale.y(-1.1)} x2={scale.x(RESTING_TIME)} y2={scale.y(1.1)} className="guide" />
      <path d={pathOf(sampleCurve((t) => shmFractions(t).x, 0, 2), scale)} className="c1" />
      <path d={pathOf(sampleCurve((t) => shmFractions(t).v, 0, 2), scale)} className="c4" />
      <path d={pathOf(sampleCurve((t) => shmFractions(t).a, 0, 2), scale)} className="c2" />
      <Tag x={scale.x(1)} y={scale.y(1) - LABEL_RISE} tone={1}>
        x
      </Tag>
      <Tag x={scale.x(0.75)} y={scale.y(1) - LABEL_RISE} tone={4}>
        v
      </Tag>
      <Tag x={scale.x(1)} y={scale.y(-1) + 16} tone={2}>
        a
      </Tag>
    </Sketch>
  );
};

const FORCE_CENTRE = [190, 105] as const;
const FORCE_REACH = 120;
const FORCE_SLOPE = 0.7;

export const ShmForceLine = () => {
  const [centreX, centreY] = FORCE_CENTRE;
  const rise = FORCE_REACH * FORCE_SLOPE;

  return (
    <Sketch
      caption="Figure: resultant force against displacement from equilibrium. The straight line through the origin with a negative gradient is F = -kx: the force is proportional to the displacement and opposite to it. The gradient is -k."
      viewBox="0 0 380 210"
    >
      <Arrow from={[centreX - 160, centreY]} to={[centreX + 165, centreY]} label="x" labelOffset={[-4, 18]} anchor="end" />
      <Arrow from={[centreX, centreY + 100]} to={[centreX, 12]} label="F" labelOffset={[10, 4]} />
      <line x1={centreX - FORCE_REACH} y1={centreY - rise} x2={centreX + FORCE_REACH} y2={centreY + rise} className="c1" />
      <line x1={centreX + FORCE_REACH} y1={centreY} x2={centreX + FORCE_REACH} y2={centreY + rise} className="guide" />
      <line x1={centreX} y1={centreY + rise} x2={centreX + FORCE_REACH} y2={centreY + rise} className="guide" />
      <Tag x={centreX + FORCE_REACH / 2} y={centreY + rise + 16} tone={4}>
        displacement x
      </Tag>
      <Tag x={centreX + FORCE_REACH + 6} y={centreY + rise / 2} anchor="start" tone={4}>
        F = -kx
      </Tag>
      <Tag x={centreX - FORCE_REACH + 4} y={centreY - rise - 8} anchor="start" tone={2}>
        gradient = -k
      </Tag>
      <Tag x={centreX + 8} y={centreY - 8} anchor="start">
        equilibrium
      </Tag>
    </Sketch>
  );
};

const SERIES_X = 90;
const PARALLEL_X = 270;
const SPRING_LEFT = PARALLEL_X - 22;
const SPRING_RIGHT = PARALLEL_X + 22;
const SPRING_BOTTOM = 120;

export const ShmCombinations = () => (
  <Sketch
    caption="Figure: two springs in series carry the same force F and their extensions add, giving 1/k = 1/k1 + 1/k2. Two springs in parallel have the same extension x and their forces add, giving k = k1 + k2."
    viewBox="0 0 360 235"
  >
    <Ceiling x={SERIES_X} />
    <Spring from={[SERIES_X, CEILING]} to={[SERIES_X, 80]} tone={1} />
    <Spring from={[SERIES_X, 80]} to={[SERIES_X, 140]} tone={4} />
    <HangingMass x={SERIES_X} top={140} />
    <Tag x={SERIES_X + 20} y={55} anchor="start" tone={1}>
      <Sym main="k" sub="1" />
    </Tag>
    <Tag x={SERIES_X + 20} y={115} anchor="start" tone={4}>
      <Sym main="k" sub="2" />
    </Tag>
    <Arrow from={[SERIES_X, 164]} to={[SERIES_X, 196]} tone={2} label="F" labelOffset={[8, 4]} />

    <Ceiling x={PARALLEL_X} />
    <Spring from={[SPRING_LEFT, CEILING]} to={[SPRING_LEFT, SPRING_BOTTOM]} tone={1} />
    <Spring from={[SPRING_RIGHT, CEILING]} to={[SPRING_RIGHT, SPRING_BOTTOM]} tone={4} />
    <line x1={SPRING_LEFT - 8} y1={SPRING_BOTTOM} x2={SPRING_RIGHT + 8} y2={SPRING_BOTTOM} className="ax thin" />
    <HangingMass x={PARALLEL_X} top={SPRING_BOTTOM} />
    <Tag x={SPRING_LEFT - 10} y={75} anchor="end" tone={1}>
      <Sym main="k" sub="1" />
    </Tag>
    <Tag x={SPRING_RIGHT + 10} y={75} anchor="start" tone={4}>
      <Sym main="k" sub="2" />
    </Tag>
    <Arrow from={[PARALLEL_X, SPRING_BOTTOM + MASS_HEIGHT]} to={[PARALLEL_X, 184]} tone={2} label="F" labelOffset={[8, 4]} />

    <Tag x={SERIES_X} y={212} bold>
      series: same force
    </Tag>
    <Tag x={SERIES_X} y={228}>
      extensions add
    </Tag>
    <Tag x={PARALLEL_X} y={212} bold>
      parallel: same extension
    </Tag>
    <Tag x={PARALLEL_X} y={228}>
      forces add
    </Tag>
  </Sketch>
);

const CORD_LENGTH = 20;
const MASS = 70;
const CORD_K = 140;
const BUNGY_DEPTH = 40;
const BUNGY_MAX_FALL = CORD_LENGTH + (MASS * GRAVITY) / CORD_K;

/** Speed in m/s of the jumper after falling `fallen` metres: free fall, then the cord adds elastic energy. */
export const bungySpeed = (fallen: number) => {
  const stretch = Math.max(0, fallen - CORD_LENGTH);
  const squared = 2 * GRAVITY * fallen - (CORD_K / MASS) * stretch ** 2;

  return Math.sqrt(Math.max(0, squared));
};

const bungyGraph = graphScale(0, BUNGY_DEPTH, 0, 24);

export const ShmBungyGraph = () => {
  const scale = bungyGraph;
  const top = bungySpeed(BUNGY_MAX_FALL);

  return (
    <Sketch
      caption="Figure: speed of a 70 kg jumper against the distance fallen on a 20 m cord with k = 140 N per m. The speed rises as v = sqrt(2gd) until the cord goes taut, keeps rising while the weight is bigger than the cord force, and is greatest where mg = kx, 4.9 m below the taut point. It is zero at the lowest point."
      viewBox={GRAPH_VIEWBOX}
    >
      <Axes
        scale={scale}
        xLabel="distance fallen (m)"
        yLabel="speed (m/s)"
        xTicks={[0, 10, 20, 30, 40].map((value) => ({ value, label: String(value) }))}
        yTicks={[0, 5, 10, 15, 20].map((value) => ({ value, label: String(value) }))}
      />
      <line x1={scale.x(CORD_LENGTH)} y1={scale.y(bungySpeed(CORD_LENGTH))} x2={scale.x(CORD_LENGTH)} y2={scale.y(0)} className="guide" />
      <path d={pathOf(sampleCurve(bungySpeed, 0, BUNGY_DEPTH), scale)} className="c1" />
      <KeyPoint scale={scale} x={BUNGY_MAX_FALL} y={top} />
      <Tag x={scale.x(BUNGY_MAX_FALL) - 10} y={scale.y(top) - 10} anchor="end" tone={2}>
        greatest speed 21.0 m/s
      </Tag>
      <Tag x={scale.x(CORD_LENGTH) - 6} y={scale.y(6)} anchor="end">
        cord taut
      </Tag>
    </Sketch>
  );
};
