import { Arrow, Dimension, Sketch, Sym, Tag } from '../papers/diagrams/drawing';
import { Axes, plotMapper, plotPath, type PlotFrame } from './wavesModernPlot';

/** Frequency ratio f'/f for a source moving toward a stationary observer at `speedRatio` = v_s / v. */
export const sourceRatio = (speedRatio: number) => 1 / (1 - speedRatio);

/** Frequency ratio f'/f for an observer moving toward a stationary source at `speedRatio` = v_o / v. */
export const observerRatio = (speedRatio: number) => 1 + speedRatio;

/** The sketch of a bat calling toward a wall and hearing the echo. */
export const DopplerSituation = () => (
  <Sketch caption="A bat flying at speed u toward a stationary wall. It calls at frequency f. The wall re-emits the sound it receives, and the bat hears the echo at f2." viewBox="0 0 400 170">
    <rect x={355} y={15} width={10} height={125} className="f1" opacity={0.5} />
    <Tag x={360} y={158} anchor="end">
      wall (stationary)
    </Tag>
    <circle cx={70} cy={78} r={9} className="f5" />
    <Tag x={70} y={104}>
      bat
    </Tag>
    <Arrow from={[85, 78]} to={[145, 78]} tone={5} label="u" labelOffset={[-30, -10]} />
    <Arrow from={[100, 45]} to={[345, 45]} tone={4} label="call, frequency f" labelOffset={[-150, -8]} />
    <Arrow from={[345, 112]} to={[100, 112]} tone={2} label={<Sym main="echo, frequency f" sub="2" />} labelOffset={[150, 20]} anchor="end" />
  </Sketch>
);

const SOURCE_X = 200;
const CENTRE_Y = 130;
const WAVE_SPEED_PER_PERIOD = 40;
const SOURCE_SHIFT_PER_PERIOD = 12;
const PERIODS_AGO = [1, 2, 3] as const;

/** Wavefronts of a moving source: each was emitted from where the source was k periods ago. */
export const DopplerWavefronts = () => (
  <Sketch caption="Moving source. Each circular crest was emitted from a point the source has since left, so the crests bunch up ahead (wavelength lambda') and spread out behind." viewBox="0 0 400 260">
    {PERIODS_AGO.map((periods) => (
      <circle key={periods} cx={SOURCE_X - SOURCE_SHIFT_PER_PERIOD * periods} cy={CENTRE_Y} r={WAVE_SPEED_PER_PERIOD * periods} className="ring" />
    ))}
    <circle cx={SOURCE_X} cy={CENTRE_Y} r={5} className="f5" />
    <Arrow from={[SOURCE_X + 3, CENTRE_Y]} to={[SOURCE_X + 22, CENTRE_Y]} tone={5} label={<Sym main="v" sub="s" />} labelOffset={[-8, -10]} />
    <Dimension from={[SOURCE_X + 56, CENTRE_Y]} to={[SOURCE_X + 84, CENTRE_Y]} label="λ'" />
    <Dimension from={[SOURCE_X - 156, CENTRE_Y]} to={[SOURCE_X - 104, CENTRE_Y]} label="λ''" />
    <Tag x={SOURCE_X + 100} y={30} anchor="start">
      observer ahead: crests close together, f' high
    </Tag>
    <Tag x={SOURCE_X - 150} y={250} anchor="start">
      observer behind: crests spread out, f' low
    </Tag>
  </Sketch>
);

const GRAPH: PlotFrame = { left: 60, right: 330, top: 30, bottom: 175, xMin: 0, xMax: 1, yMin: 0, yMax: 6 };
const SOURCE_LIMIT = 0.83;
const GRAPH_MAP = plotMapper(GRAPH);

/** The two Doppler curves, with the asymptote of the moving-source curve. */
export const DopplerGraph = () => (
  <Sketch caption="f'/f against speed ratio. The source curve rises without limit as v_s approaches v. The observer line reaches only 2 at v_o = v." viewBox="0 0 400 225">
    <Axes
      frame={GRAPH}
      xLabel={
        <>
          <Sym main="v" sub="s" />/v (source) or <Sym main="v" sub="o" />/v (observer)
        </>
      }
      yLabel="f' / f"
      xTicks={[[0.5, '0.5'], [1, '1']]}
      yTicks={[[1, '1'], [2, '2'], [4, '4'], [6, '6']]}
    />
    <line x1={GRAPH_MAP.x(1)} y1={GRAPH.top} x2={GRAPH_MAP.x(1)} y2={GRAPH.bottom} className="guide" />
    <Tag x={GRAPH_MAP.x(1) + 6} y={GRAPH.top + 8} anchor="start">
      <Sym main="v" sub="s" /> = v
    </Tag>
    <path d={plotPath(GRAPH, 0, SOURCE_LIMIT, sourceRatio)} className="c2 thin" />
    <Tag x={GRAPH_MAP.x(0.6)} y={GRAPH_MAP.y(sourceRatio(0.6)) - 18} anchor="end" tone={2}>
      moving source
    </Tag>
    <path d={plotPath(GRAPH, 0, 1, observerRatio)} className="c4 thin" />
    <circle cx={GRAPH_MAP.x(1)} cy={GRAPH_MAP.y(observerRatio(1))} r={3.5} className="f4" />
    <Tag x={GRAPH_MAP.x(0.5)} y={GRAPH_MAP.y(observerRatio(0.5)) + 26} tone={4}>
      moving observer
    </Tag>
  </Sketch>
);
