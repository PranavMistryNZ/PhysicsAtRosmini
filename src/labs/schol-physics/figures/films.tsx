import { Arrow, Dimension, Sketch, Tag } from '../papers/diagrams/drawing';
import { Axes, plotMapper, plotPath, type PlotFrame } from './wavesModernPlot';

const FILM_INDEX = 1.33;
const WAVELENGTH_NM = 550;

/** Relative reflected intensity of a soap film of thickness `thicknessNm`: dark at zero thickness because of the phase change at the front surface. */
export const filmReflectance = (thicknessNm: number) => Math.sin((2 * Math.PI * FILM_INDEX * thicknessNm) / WAVELENGTH_NM) ** 2;

/** The thinnest bright film, where 2nt = lambda/2. */
export const thinnestBrightNm = WAVELENGTH_NM / (4 * FILM_INDEX);

const FILM_TOP = 90;
const FILM_BOTTOM = 150;

/** Two reflected rays from a thin film, drawn nearly normal but spread so they can be seen. */
export const FilmSituation = () => (
  <Sketch caption="Light on a film of thickness t and index n in air. Ray 1 reflects at the front surface (phase change pi). Ray 2 enters, reflects at the back surface (no phase change) and returns, travelling an extra 2t in the film." viewBox="0 0 400 240">
    <rect x={90} y={FILM_TOP} width={220} height={FILM_BOTTOM - FILM_TOP} className="f1" opacity={0.15} />
    <line x1={90} y1={FILM_TOP} x2={310} y2={FILM_TOP} className="ax" />
    <line x1={90} y1={FILM_BOTTOM} x2={310} y2={FILM_BOTTOM} className="ax" />
    <Tag x={100} y={80} anchor="start">
      air, n = 1
    </Tag>
    <Tag x={100} y={170} anchor="start">
      air, n = 1
    </Tag>
    <Arrow from={[150, 20]} to={[165, FILM_TOP]} tone={3} label="incident" labelOffset={[-75, -60]} />
    <Arrow from={[165, FILM_TOP]} to={[180, 20]} tone={4} label="1" labelOffset={[-4, -6]} />
    <line x1={165} y1={FILM_TOP} x2={172} y2={FILM_BOTTOM} className="c3 thin" />
    <line x1={172} y1={FILM_BOTTOM} x2={179} y2={FILM_TOP} className="c3 thin" />
    <Arrow from={[179, FILM_TOP]} to={[194, 20]} tone={5} label="2" labelOffset={[-4, -6]} />
    <Tag x={215} y={60} anchor="start">
      front: phase change π
    </Tag>
    <Tag x={215} y={112} anchor="start">
      film, index n
    </Tag>
    <Tag x={215} y={138} anchor="start">
      extra path 2t
    </Tag>
    <Tag x={215} y={190} anchor="start">
      back: no phase change
    </Tag>
    <Dimension from={[340, FILM_TOP]} to={[340, FILM_BOTTOM]} label="t" labelOffset={[12, 4]} />
  </Sketch>
);

const BARRIER_X = 100;
const SCREEN_X = 300;
const SLIT_ONE_Y = 80;
const SLIT_TWO_Y = 140;
const SLIT_HALF_GAP = 6;
const OLD_CENTRE_Y = 110;
const NEW_CENTRE_Y = 88;

/** Double slit with a slab over the upper slit. */
export const SlabOverSlit = () => (
  <Sketch caption="A slab of index n and thickness t over one slit adds (n - 1)t of optical path, so the whole fringe pattern shifts toward the covered slit. Distances are not to scale." viewBox="0 0 400 230">
    <g className="c1 thin">
      <line x1={BARRIER_X} y1={20} x2={BARRIER_X} y2={SLIT_ONE_Y - SLIT_HALF_GAP} />
      <line x1={BARRIER_X} y1={SLIT_ONE_Y + SLIT_HALF_GAP} x2={BARRIER_X} y2={SLIT_TWO_Y - SLIT_HALF_GAP} />
      <line x1={BARRIER_X} y1={SLIT_TWO_Y + SLIT_HALF_GAP} x2={BARRIER_X} y2={200} />
    </g>
    <rect x={78} y={SLIT_ONE_Y - 12} width={22} height={24} className="f4" opacity={0.35} />
    <Tag x={94} y={58} anchor="end">
      slab, n, t
    </Tag>
    <Arrow from={[10, OLD_CENTRE_Y]} to={[66, OLD_CENTRE_Y]} tone={3} label="light" labelOffset={[-48, -8]} />
    <line x1={BARRIER_X} y1={SLIT_ONE_Y} x2={SCREEN_X} y2={NEW_CENTRE_Y} className="c4 thin" />
    <line x1={BARRIER_X} y1={SLIT_TWO_Y} x2={SCREEN_X} y2={NEW_CENTRE_Y} className="c5 thin" />
    <Tag x={108} y={70} anchor="start">
      S1
    </Tag>
    <Tag x={108} y={162} anchor="start">
      S2
    </Tag>
    <line x1={SCREEN_X} y1={20} x2={SCREEN_X} y2={200} className="ax" />
    <circle cx={SCREEN_X} cy={OLD_CENTRE_Y} r={4} className="ring" />
    <circle cx={SCREEN_X} cy={NEW_CENTRE_Y} r={4} className="f2" />
    <Tag x={SCREEN_X + 10} y={OLD_CENTRE_Y + 18} anchor="start">
      old centre
    </Tag>
    <Tag x={SCREEN_X + 10} y={NEW_CENTRE_Y - 8} anchor="start" tone={2}>
      new centre
    </Tag>
  </Sketch>
);

const REFLECTANCE_FRAME: PlotFrame = { left: 60, right: 330, top: 40, bottom: 175, xMin: 0, xMax: 400, yMin: 0, yMax: 1.1 };
const REFLECTANCE_MAP = plotMapper(REFLECTANCE_FRAME);

/** Reflected intensity against film thickness. */
export const FilmReflectanceGraph = () => (
  <Sketch caption="Reflected brightness of a soap film (n = 1.33, 550 nm light) against thickness: dark at t = 0, first bright at lambda/4n, then repeating every lambda/2n." viewBox="0 0 400 225">
    <Axes frame={REFLECTANCE_FRAME} xLabel="film thickness t (nm)" yLabel="reflected intensity" xTicks={[[100, '100'], [200, '200'], [300, '300'], [400, '400']]} yTicks={[[1, 'max']]} />
    <path d={plotPath(REFLECTANCE_FRAME, 0, 400, filmReflectance)} className="c1 thin" />
    <line x1={REFLECTANCE_MAP.x(thinnestBrightNm)} y1={REFLECTANCE_MAP.y(1)} x2={REFLECTANCE_MAP.x(thinnestBrightNm)} y2={REFLECTANCE_FRAME.bottom} className="guide" />
    <circle cx={REFLECTANCE_MAP.x(thinnestBrightNm)} cy={REFLECTANCE_MAP.y(1)} r={3.5} className="f2" />
    <Tag x={REFLECTANCE_MAP.x(thinnestBrightNm) + 10} y={REFLECTANCE_MAP.y(1) - 8} anchor="start">
      thinnest bright film, t = 103 nm
    </Tag>
  </Sketch>
);
