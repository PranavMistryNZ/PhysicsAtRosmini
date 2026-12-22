import { Arrow, Sketch, Tag } from '../papers/diagrams/drawing';
import { Axes, plotMapper, plotPath, type PlotFrame } from './wavesModernPlot';

const LIGHT_SPEED = 3.0e8;
const NANO = 1e9;

/** Radiation force in nanonewtons from light of power `powerW`, absorbed or perfectly reflected at normal incidence. */
export const radiationForceNn = (powerW: number, isReflected: boolean) => ((isReflected ? 2 : 1) * powerW * NANO) / LIGHT_SPEED;

const SURFACE_X = 250;
const SURFACE_TOP = 30;
const SURFACE_HEIGHT = 120;
const BEAM_START_X = 40;
const BEAM_END_X = SURFACE_X - 5;
const FORCE_START_X = SURFACE_X + 25;

/** The wall of the surface, drawn as a thick bar. */
const Surface = ({ label }: { readonly label: string }) => (
  <g>
    <rect x={SURFACE_X} y={SURFACE_TOP} width={14} height={SURFACE_HEIGHT} className="f1" opacity={0.6} />
    <Tag x={SURFACE_X + 7} y={SURFACE_TOP + SURFACE_HEIGHT + 20}>
      {label}
    </Tag>
  </g>
);

/** Light fully absorbed by a black surface. */
export const PhotonAbsorbed = () => (
  <Sketch caption="Total absorption. Each photon gives all of its momentum p = E/c to the surface, so the surface receives P/c of momentum every second, which is the force F = P/c." viewBox="0 0 400 190">
    <Tag x={BEAM_START_X} y={22} anchor="start">
      light of power P
    </Tag>
    {[55, 90, 125].map((y) => (
      <Arrow key={y} from={[BEAM_START_X, y]} to={[BEAM_END_X, y]} tone={3} />
    ))}
    <Surface label="black surface, area A" />
    <Arrow from={[FORCE_START_X, 90]} to={[FORCE_START_X + 50, 90]} tone={2} label="F = P/c" labelOffset={[-45, -10]} />
  </Sketch>
);

/** Light perfectly reflected by a mirror at normal incidence. */
export const PhotonReflected = () => (
  <Sketch caption="Perfect reflection at normal incidence. The photon momentum changes from p to -p, a change of 2p, so the mirror feels twice the force: F = 2P/c. The rays are drawn side by side only so both can be seen." viewBox="0 0 400 190">
    <Tag x={BEAM_START_X} y={22} anchor="start">
      light of power P
    </Tag>
    <Arrow from={[BEAM_START_X, 70]} to={[BEAM_END_X, 70]} tone={3} label="p" labelOffset={[-110, -8]} />
    <Arrow from={[BEAM_END_X, 110]} to={[BEAM_START_X, 110]} tone={4} label="-p" labelOffset={[110, 20]} />
    <Surface label="mirror, area A" />
    <Arrow from={[FORCE_START_X, 90]} to={[FORCE_START_X + 100, 90]} tone={2} label="F = 2P/c" labelOffset={[-95, -10]} />
  </Sketch>
);

const FORCE_FRAME: PlotFrame = { left: 70, right: 330, top: 30, bottom: 175, xMin: 0, xMax: 100, yMin: 0, yMax: 700 };
const FORCE_MAP = plotMapper(FORCE_FRAME);
const LABEL_POWER_W = 75;

/** Force against power for the two surfaces. */
export const RadiationForceGraph = () => (
  <Sketch caption="Radiation force against the power of the light: both are straight lines through the origin, and the mirror's gradient 2/c is twice the absorber's 1/c." viewBox="0 0 400 225">
    <Axes frame={FORCE_FRAME} xLabel="power P (W)" yLabel="F (nN)" xTicks={[[20, '20'], [40, '40'], [60, '60'], [80, '80'], [100, '100']]} yTicks={[[200, '200'], [400, '400'], [600, '600']]} />
    <path d={plotPath(FORCE_FRAME, 0, FORCE_FRAME.xMax, (power) => radiationForceNn(power, true))} className="c4 thin" />
    <path d={plotPath(FORCE_FRAME, 0, FORCE_FRAME.xMax, (power) => radiationForceNn(power, false))} className="c3 thin" />
    <Tag x={FORCE_MAP.x(LABEL_POWER_W) - 8} y={FORCE_MAP.y(radiationForceNn(LABEL_POWER_W, true)) - 14} anchor="end" tone={4}>
      mirror: 2P/c
    </Tag>
    <Tag x={FORCE_MAP.x(LABEL_POWER_W)} y={FORCE_MAP.y(radiationForceNn(LABEL_POWER_W, false)) + 24} anchor="start" tone={3}>
      absorber: P/c
    </Tag>
  </Sketch>
);
