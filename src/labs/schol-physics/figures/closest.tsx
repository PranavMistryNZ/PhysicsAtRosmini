import { Arrow, Dimension, Sketch, Sym, Tag } from '../papers/diagrams/drawing';
import { Axes, plotMapper, plotPath, type PlotFrame } from './wavesModernPlot';

const COULOMB_MEV_FM = 1.44;
const ALPHA_CHARGE = 2;
const GOLD_CHARGE = 79;
const ALPHA_KINETIC_MEV = 5;

/** Electric potential energy in MeV of an alpha particle at `distanceFm` from a gold nucleus. */
export const potentialMeV = (distanceFm: number) => (COULOMB_MEV_FM * ALPHA_CHARGE * GOLD_CHARGE) / distanceFm;

/** Closest approach in fm of an alpha particle of kinetic energy `kineticMeV` fired at a fixed gold nucleus. */
export const closestApproachFm = (kineticMeV: number) => (COULOMB_MEV_FM * ALPHA_CHARGE * GOLD_CHARGE) / kineticMeV;

const NUCLEUS_X = 330;
const ROW_Y = 90;
const STOP_X = 290;

/** The head-on fixed-target situation. */
export const ClosestSituation = () => (
  <Sketch caption="An alpha particle (charge +2e) fired at a fixed gold nucleus (+79e). At the closest distance d0 it stops: all its kinetic energy K has become electric potential energy." viewBox="0 0 400 180">
    <circle cx={NUCLEUS_X} cy={ROW_Y} r={12} className="f2" />
    <Tag x={NUCLEUS_X} y={58}>
      gold nucleus, +79e
    </Tag>
    <circle cx={60} cy={ROW_Y} r={6} className="f4" />
    <Tag x={60} y={116}>
      alpha, +2e
    </Tag>
    <Arrow from={[74, ROW_Y]} to={[150, ROW_Y]} tone={4} label="v, kinetic energy K" labelOffset={[-70, -10]} />
    <circle cx={STOP_X} cy={ROW_Y} r={6} className="ring" />
    <line x1={STOP_X} y1={ROW_Y + 8} x2={STOP_X} y2={154} className="guide" />
    <line x1={NUCLEUS_X} y1={ROW_Y + 14} x2={NUCLEUS_X} y2={154} className="guide" />
    <Tag x={STOP_X - 12} y={ROW_Y + 4} anchor="end">
      stops, v = 0
    </Tag>
    <Dimension from={[STOP_X, 150]} to={[NUCLEUS_X, 150]} label={<Sym main="d" sub="0" />} labelOffset={[0, 16]} />
  </Sketch>
);

const BEFORE_Y = 62;
const DURING_Y = 140;
const ALPHA_DURING_X = 160;
const NUCLEUS_DURING_X = 270;

/** Fixed versus recoiling target: the second picture moves together. */
export const ClosestRecoil = () => (
  <Sketch caption="A target of mass M that can recoil. At closest approach the alpha and the nucleus move with the same velocity v', so conservation of momentum gives mv = (m + M)v'." viewBox="0 0 400 210">
    <Tag x={20} y={26} anchor="start">
      before
    </Tag>
    <circle cx={70} cy={BEFORE_Y} r={6} className="f4" />
    <Arrow from={[84, BEFORE_Y]} to={[150, BEFORE_Y]} tone={4} label="v" labelOffset={[-30, -10]} />
    <circle cx={300} cy={BEFORE_Y} r={14} className="f2" />
    <Tag x={70} y={BEFORE_Y + 24}>
      m
    </Tag>
    <Tag x={300} y={BEFORE_Y + 32}>
      M at rest
    </Tag>
    <Tag x={20} y={104} anchor="start">
      closest approach
    </Tag>
    <circle cx={ALPHA_DURING_X} cy={DURING_Y} r={6} className="f4" />
    <Arrow from={[ALPHA_DURING_X + 12, DURING_Y]} to={[ALPHA_DURING_X + 50, DURING_Y]} tone={4} label="v'" labelOffset={[-20, -10]} />
    <circle cx={NUCLEUS_DURING_X} cy={DURING_Y} r={14} className="f2" />
    <Arrow from={[NUCLEUS_DURING_X + 18, DURING_Y]} to={[NUCLEUS_DURING_X + 56, DURING_Y]} tone={2} label="v'" labelOffset={[-20, -10]} />
    <line x1={ALPHA_DURING_X} y1={DURING_Y + 10} x2={ALPHA_DURING_X} y2={176} className="guide" />
    <line x1={NUCLEUS_DURING_X} y1={DURING_Y + 18} x2={NUCLEUS_DURING_X} y2={176} className="guide" />
    <Dimension from={[ALPHA_DURING_X, 172]} to={[NUCLEUS_DURING_X, 172]} label="d" labelOffset={[0, 16]} />
  </Sketch>
);

const POTENTIAL_FRAME: PlotFrame = { left: 70, right: 330, top: 30, bottom: 175, xMin: 0, xMax: 120, yMin: 0, yMax: 12 };
const POTENTIAL_MAP = plotMapper(POTENTIAL_FRAME);
const CURVE_START_FM = 20;
const DISTANCE_TICKS = [20, 40, 60, 80, 100, 120] as const;

/** Potential energy against distance, and the line of the available kinetic energy. */
export const ClosestPotentialGraph = () => (
  <Sketch caption="Potential energy U = kq1q2/r against distance. The alpha climbs the curve until U equals its kinetic energy K (5 MeV here); that crossing is d0. A faster particle has a higher K line and crosses closer in." viewBox="0 0 400 225">
    <Axes frame={POTENTIAL_FRAME} xLabel="r (fm = 10^-15 m)" yLabel="U (MeV)" xTicks={DISTANCE_TICKS.map((distance) => [distance, String(distance)])} yTicks={[[5, '5'], [10, '10']]} />
    <path d={plotPath(POTENTIAL_FRAME, CURVE_START_FM, POTENTIAL_FRAME.xMax, potentialMeV)} className="c1 thin" />
    <line x1={POTENTIAL_FRAME.left} y1={POTENTIAL_MAP.y(ALPHA_KINETIC_MEV)} x2={POTENTIAL_FRAME.right} y2={POTENTIAL_MAP.y(ALPHA_KINETIC_MEV)} className="c4 thin dash" />
    <Tag x={POTENTIAL_FRAME.right} y={POTENTIAL_MAP.y(ALPHA_KINETIC_MEV) - 6} anchor="end" tone={4}>
      K = 5 MeV
    </Tag>
    <line x1={POTENTIAL_MAP.x(closestApproachFm(ALPHA_KINETIC_MEV))} y1={POTENTIAL_MAP.y(ALPHA_KINETIC_MEV)} x2={POTENTIAL_MAP.x(closestApproachFm(ALPHA_KINETIC_MEV))} y2={POTENTIAL_FRAME.bottom} className="guide" />
    <circle cx={POTENTIAL_MAP.x(closestApproachFm(ALPHA_KINETIC_MEV))} cy={POTENTIAL_MAP.y(ALPHA_KINETIC_MEV)} r={3.5} className="f2" />
    <Tag x={POTENTIAL_MAP.x(closestApproachFm(ALPHA_KINETIC_MEV)) + 6} y={POTENTIAL_FRAME.bottom - 8} anchor="start">
      d0 = 45.5 fm
    </Tag>
    <Tag x={POTENTIAL_MAP.x(52)} y={POTENTIAL_MAP.y(8)} anchor="start">
      U = kq1q2 / r
    </Tag>
  </Sketch>
);
