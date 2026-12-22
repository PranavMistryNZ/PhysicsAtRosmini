import { Arrow, Dimension, Sketch, Sym, Tag } from '../papers/diagrams/drawing';
import { Axes, plotMapper, plotPath, type PlotFrame } from './wavesModernPlot';

const ALPHA_MASS_NUMBER = 4;

/** Fraction of the released energy Q that the alpha takes, from the daughter mass (any consistent unit). */
export const alphaShare = (daughterMass: number, alphaMass = ALPHA_MASS_NUMBER) => daughterMass / (alphaMass + daughterMass);

const DAUGHTER_X = 220;
const ALPHA_X = 320;
const NUCLEUS_Y = 60;

/** A nucleus at rest splits into an alpha and a daughter. */
export const DecaySituation = () => (
  <Sketch caption="Alpha decay of a nucleus at rest. The total momentum stays zero, so the alpha and the daughter fly apart with equal and opposite momenta p." viewBox="0 0 400 160">
    <circle cx={70} cy={NUCLEUS_Y} r={16} className="f1" />
    <Tag x={70} y={96}>
      parent, at rest
    </Tag>
    <Tag x={70} y={112}>
      p = 0
    </Tag>
    <circle cx={DAUGHTER_X} cy={NUCLEUS_Y} r={14} className="f2" />
    <Arrow from={[DAUGHTER_X - 18, NUCLEUS_Y]} to={[DAUGHTER_X - 70, NUCLEUS_Y]} tone={2} label={<Sym main="p" sub="d" />} labelOffset={[0, -10]} anchor="middle" />
    <Tag x={DAUGHTER_X} y={96} tone={2}>
      daughter
    </Tag>
    <Tag x={DAUGHTER_X} y={112} tone={2}>
      <Sym main="m" sub="d" />
    </Tag>
    <circle cx={ALPHA_X} cy={NUCLEUS_Y} r={6} className="f4" />
    <Arrow from={[ALPHA_X + 10, NUCLEUS_Y]} to={[ALPHA_X + 60, NUCLEUS_Y]} tone={4} label={<Sym main="p" sub="α" />} labelOffset={[0, -10]} anchor="middle" />
    <Tag x={ALPHA_X} y={96} tone={4}>
      alpha
    </Tag>
    <Tag x={ALPHA_X} y={112} tone={4}>
      <Sym main="m" sub="α" />
    </Tag>
    <Tag x={270} y={148}>
      equal and opposite momenta
    </Tag>
  </Sketch>
);

const BAR_LEFT = 50;
const BAR_WIDTH = 300;
const BAR_HEIGHT = 26;
const URANIUM_DAUGHTER_MASS = 234;

type ShareBarProps = { readonly top: number; readonly daughterMass: number; readonly daughterLabel?: string };

/** One bar of width Q split between the alpha and the daughter. */
const ShareBar = ({ top, daughterMass, daughterLabel }: ShareBarProps) => {
  const alphaWidth = alphaShare(daughterMass) * BAR_WIDTH;

  return (
    <g>
      <rect x={BAR_LEFT} y={top} width={alphaWidth} height={BAR_HEIGHT} className="f4" opacity={0.45} />
      <rect x={BAR_LEFT + alphaWidth} y={top} width={BAR_WIDTH - alphaWidth} height={BAR_HEIGHT} className="f2" opacity={0.6} />
      <Tag x={BAR_LEFT + alphaWidth / 2} y={top + 18}>
        alpha
      </Tag>
      {daughterLabel === undefined ? (
        <Tag x={BAR_LEFT + alphaWidth + (BAR_WIDTH - alphaWidth) / 2} y={top + 18}>
          daughter
        </Tag>
      ) : (
        <g>
          <line x1={BAR_LEFT + BAR_WIDTH - 2} y1={top + BAR_HEIGHT} x2={BAR_LEFT + BAR_WIDTH - 2} y2={top + BAR_HEIGHT + 16} className="ax" />
          <Tag x={BAR_LEFT + BAR_WIDTH} y={top + BAR_HEIGHT + 28} anchor="end">
            {daughterLabel}
          </Tag>
        </g>
      )}
    </g>
  );
};

/** The split of Q for U-238 and for equal masses. */
export const EnergyShare = () => (
  <Sketch caption="How Q is shared. For uranium-238 the light alpha takes almost all of it (98.3%). Equal masses would share it equally. The lighter particle always gets more." viewBox="0 0 400 220">
    <Dimension from={[BAR_LEFT, 40]} to={[BAR_LEFT + BAR_WIDTH, 40]} label="Q = 4.27 MeV" />
    <ShareBar top={56} daughterMass={URANIUM_DAUGHTER_MASS} daughterLabel="daughter: 0.072 MeV" />
    <Tag x={BAR_LEFT} y={142} anchor="start">
      if the two masses were equal
    </Tag>
    <ShareBar top={152} daughterMass={ALPHA_MASS_NUMBER} />
  </Sketch>
);

const SHARE_FRAME: PlotFrame = { left: 70, right: 330, top: 30, bottom: 175, xMin: 0, xMax: 250, yMin: 0, yMax: 1.1 };
const SHARE_MAP = plotMapper(SHARE_FRAME);

/** Alpha share of Q against the daughter's mass number. */
export const AlphaShareGraph = () => (
  <Sketch caption="The alpha's share of Q against the daughter's mass number. Equal masses (4) give one half; a heavy daughter leaves the alpha almost all of Q, but never exactly all." viewBox="0 0 400 225">
    <Axes
      frame={SHARE_FRAME}
      xLabel="mass number of daughter"
      yLabel={
        <>
          <Sym main="K" sub="α" />/Q
        </>
      }
      xTicks={[[50, '50'], [100, '100'], [150, '150'], [200, '200'], [250, '250']]}
      yTicks={[[0.5, '0.5'], [1, '1']]}
    />
    <line x1={SHARE_FRAME.left} y1={SHARE_MAP.y(1)} x2={SHARE_FRAME.right} y2={SHARE_MAP.y(1)} className="guide" />
    <Tag x={SHARE_MAP.x(125)} y={SHARE_MAP.y(1) - 6}>
      all of Q
    </Tag>
    <path d={plotPath(SHARE_FRAME, 0, SHARE_FRAME.xMax, (mass) => alphaShare(mass))} className="c1 thin" />
    <circle cx={SHARE_MAP.x(ALPHA_MASS_NUMBER)} cy={SHARE_MAP.y(0.5)} r={3.5} className="f2" />
    <Tag x={SHARE_MAP.x(ALPHA_MASS_NUMBER) + 10} y={SHARE_MAP.y(0.5) + 4} anchor="start">
      equal masses: 0.5
    </Tag>
    <circle cx={SHARE_MAP.x(URANIUM_DAUGHTER_MASS)} cy={SHARE_MAP.y(alphaShare(URANIUM_DAUGHTER_MASS))} r={3.5} className="f2" />
    <Tag x={SHARE_MAP.x(URANIUM_DAUGHTER_MASS) - 6} y={SHARE_MAP.y(alphaShare(URANIUM_DAUGHTER_MASS)) + 24} anchor="end">
      U-238: 0.983
    </Tag>
  </Sketch>
);
