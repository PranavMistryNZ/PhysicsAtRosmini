import { Arrow, Dimension, Sketch, Sym, Tag } from '../papers/diagrams/drawing';
import { Axes, plotMapper, plotPath, type PlotFrame } from './wavesModernPlot';

const PLANCK_EV_S = 4.136e-15;
const WORK_FUNCTION_EV = 2.3;
const HZ_PER_UNIT = 1e14;
const IONISATION_EV = 13.6;

/** Hydrogen energy level in eV. */
export const hydrogenLevelEv = (level: number) => -IONISATION_EV / level ** 2;

/** Largest kinetic energy in eV of photoelectrons, for frequency in units of 10^14 Hz (negative below the threshold, where there are none). */
export const maxKineticEv = (frequencyUnits: number) => PLANCK_EV_S * frequencyUnits * HZ_PER_UNIT - WORK_FUNCTION_EV;

/** Threshold frequency in units of 10^14 Hz. */
export const thresholdUnits = WORK_FUNCTION_EV / (PLANCK_EV_S * HZ_PER_UNIT);

const LEVEL_TOP = 50;
const LEVEL_BOTTOM = 240;
const LEVEL_LEFT = 90;
const LEVEL_RIGHT = 330;
const levelY = (energyEv: number) => LEVEL_TOP - (energyEv / IONISATION_EV) * (LEVEL_BOTTOM - LEVEL_TOP);
const LEVELS = [
  { name: 'n = 1', energy: hydrogenLevelEv(1), text: '-13.6 eV' },
  { name: 'n = 2', energy: hydrogenLevelEv(2), text: '-3.4 eV' },
  { name: 'n = 3', energy: hydrogenLevelEv(3), text: '-1.51 eV' },
  { name: 'n = ∞', energy: 0, text: '0' },
] as const;

const ATOM_ARROWS = [
  { x: 140, tipEv: hydrogenLevelEv(1) + 11, tone: 2, first: '11 eV', second: 'no match' },
  { x: 210, tipEv: hydrogenLevelEv(2), tone: 4, first: '10.2 eV', second: 'absorbed' },
  // The 20 eV arrow stops just above n = infinity: the full height would leave the figure.
  { x: 280, tipEv: 1.5, tone: 3, first: '20 eV', second: 'ionises, K = 6.4 eV' },
] as const;

/** Hydrogen levels with three photons from the ground state. */
export const AbsorptionLevels = () => (
  <Sketch caption="Hydrogen from n = 1. An 11 eV photon matches no gap, so it is not absorbed. 10.2 eV matches n = 1 to n = 2 exactly. 20 eV is above the 13.6 eV ionisation energy, so the electron is freed with 6.4 eV left over." viewBox="0 0 400 285">
    {LEVELS.map(({ name, energy, text }) => (
      <g key={name}>
        <line x1={LEVEL_LEFT} y1={levelY(energy)} x2={LEVEL_RIGHT} y2={levelY(energy)} className="c1 thin" />
        <Tag x={LEVEL_LEFT - 6} y={levelY(energy) + 4} anchor="end">
          {name}
        </Tag>
        <Tag x={LEVEL_RIGHT + 6} y={levelY(energy) + 4} anchor="start">
          {text}
        </Tag>
      </g>
    ))}
    {ATOM_ARROWS.map(({ x, tipEv, tone, first, second }) => (
      <g key={x}>
        <Arrow from={[x, levelY(hydrogenLevelEv(1))]} to={[x, levelY(tipEv)]} tone={tone} dashed={tone === 2} />
        <Tag x={x} y={LEVEL_BOTTOM + 22} tone={tone}>
          {first}
        </Tag>
        <Tag x={x} y={LEVEL_BOTTOM + 38} tone={tone}>
          {second}
        </Tag>
      </g>
    ))}
  </Sketch>
);

const METAL_TOP = 120;
const BAR_LEFT = 320;
const BAR_WIDTH = 30;
const BAR_TOP = 20;
const BAR_BOTTOM = 170;
const WORK_FUNCTION_SHARE_PX = 90;

/** One photon, one electron, and where the photon energy goes. */
export const PhotoelectricEnergy = () => (
  <Sketch caption="One photon gives all of its energy hf to one electron. Part of it, the work function, is spent escaping; the rest is the kinetic energy." viewBox="0 0 400 200">
    <rect x={40} y={METAL_TOP} width={160} height={60} className="f1" opacity={0.15} />
    <line x1={40} y1={METAL_TOP} x2={200} y2={METAL_TOP} className="c1 thin" />
    <Tag x={120} y={160}>
      metal, work function φ
    </Tag>
    <circle cx={120} cy={METAL_TOP} r={4} className="f4" />
    <Tag x={40} y={22} anchor="start">
      photon, energy hf
    </Tag>
    <Arrow from={[40, 35]} to={[114, METAL_TOP - 7]} tone={3} />
    <Arrow from={[128, METAL_TOP - 6]} to={[200, 60]} tone={4} label="electron leaves" labelOffset={[6, 0]} />
    <rect x={BAR_LEFT} y={BAR_BOTTOM - WORK_FUNCTION_SHARE_PX} width={BAR_WIDTH} height={WORK_FUNCTION_SHARE_PX} className="f2" opacity={0.6} />
    <rect x={BAR_LEFT} y={BAR_TOP} width={BAR_WIDTH} height={BAR_BOTTOM - BAR_TOP - WORK_FUNCTION_SHARE_PX} className="f4" opacity={0.6} />
    <Dimension from={[BAR_LEFT - 12, BAR_TOP]} to={[BAR_LEFT - 12, BAR_BOTTOM]} label="hf" labelOffset={[-14, 4]} />
    <Tag x={BAR_LEFT + BAR_WIDTH + 6} y={BAR_BOTTOM - WORK_FUNCTION_SHARE_PX / 2 + 4} anchor="start">
      φ
    </Tag>
    <Tag x={BAR_LEFT + BAR_WIDTH + 6} y={(BAR_TOP + BAR_BOTTOM - WORK_FUNCTION_SHARE_PX) / 2 + 4} anchor="start">
      <Sym main="K" sub="max" />
    </Tag>
  </Sketch>
);

const KINETIC_FRAME: PlotFrame = { left: 70, right: 330, top: 30, bottom: 190, xMin: 0, xMax: 12, yMin: -3, yMax: 3.5 };
const KINETIC_MAP = plotMapper(KINETIC_FRAME);

/** K_max against frequency, with the threshold and the gradient h. */
export const PhotoelectricGraph = () => (
  <Sketch caption="Maximum kinetic energy against frequency (sodium-like metal, phi = 2.3 eV): a straight line of gradient h that starts at the threshold frequency and meets the K axis at -phi when extended back." viewBox="0 0 400 240">
    <Axes
      frame={KINETIC_FRAME}
      xLabel={
        <>
          f (10<tspan baselineShift="super" fontSize="9">14</tspan> Hz)
        </>
      }
      yLabel={
        <>
          <Sym main="K" sub="max" /> (eV)
        </>
      }
      xTicks={[[2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10'], [12, '12']]}
      yTicks={[[2, '2']]}
    />
    <path d={plotPath(KINETIC_FRAME, 0, thresholdUnits, maxKineticEv)} className="c1 thin dash" />
    <path d={plotPath(KINETIC_FRAME, thresholdUnits, 12, maxKineticEv)} className="c1 thin" />
    <circle cx={KINETIC_MAP.x(thresholdUnits)} cy={KINETIC_MAP.y(0)} r={3.5} className="f2" />
    <Tag x={KINETIC_MAP.x(thresholdUnits) + 4} y={KINETIC_MAP.y(0) - 10} anchor="end">
      threshold <Sym main="f" sub="0" />
    </Tag>
    <Tag x={KINETIC_MAP.x(0) - 8} y={KINETIC_MAP.y(maxKineticEv(0)) + 4} anchor="end">
      -φ
    </Tag>
    <Tag x={KINETIC_MAP.x(9) - 10} y={KINETIC_MAP.y(2.6)} anchor="end">
      gradient = h
    </Tag>
  </Sketch>
);
