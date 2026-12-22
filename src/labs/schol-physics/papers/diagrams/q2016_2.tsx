import { Arrow, Dimension, Sketch, Sym, Tag, curve } from './drawing';

const CABLE_X = 200;
const CABLE_Y = 110;
const CABLE_RADIUS_PX = 22;

export const Q2016_2aDiagram = () => (
  <Sketch
    caption="Cross-section of a cable of radius $r$ in a steady wind of speed $v$. The wind flows past the cable and sheds vortices alternately from each side, which makes the cable vibrate sideways at frequency $f$."
    viewBox="0 0 420 220"
  >
    <circle cx={CABLE_X} cy={CABLE_Y} r={CABLE_RADIUS_PX} className="c1" strokeWidth={3} fill="none" />
    <Arrow from={[CABLE_X, CABLE_Y]} to={[CABLE_X + CABLE_RADIUS_PX, CABLE_Y]} label="r" labelOffset={[-14, 16]} />
    {[50, 110, 170].map((y) => (
      <Arrow key={y} from={[30, y]} to={[110, y]} tone={4} label={y === 110 ? 'wind v' : undefined} labelOffset={[-40, -12]} />
    ))}
    <path d={curve(CABLE_X + CABLE_RADIUS_PX, 390, (x) => CABLE_Y - 20 * Math.sin((x - CABLE_X) / 12))} className="c4 thin dash" fill="none" />
    <path d={curve(CABLE_X + CABLE_RADIUS_PX, 390, (x) => CABLE_Y + 20 * Math.sin((x - CABLE_X) / 12))} className="c4 thin dash" fill="none" />
    <Tag x={300} y={CABLE_Y + 46} tone={4}>
      vortices shed alternately
    </Tag>
    <Arrow from={[CABLE_X, CABLE_Y - 34]} to={[CABLE_X, CABLE_Y - 66]} tone={5} />
    <Arrow from={[CABLE_X, CABLE_Y + 34]} to={[CABLE_X, CABLE_Y + 66]} tone={5} />
    <Tag x={CABLE_X + 12} y={CABLE_Y - 72} anchor="start" tone={5}>
      vibration, frequency f
    </Tag>
  </Sketch>
);

const CRADLE_LEFT = 90;
const CRADLE_RIGHT = 330;
const CRADLE_Y = 160;
const SUPPORT_Y = 30;
const MID_X = (CRADLE_LEFT + CRADLE_RIGHT) / 2;

type CradleProps = { readonly washerX: number; readonly isOffCentre: boolean };

const Cradle = ({ washerX, isOffCentre }: CradleProps) => (
  <g>
    <line x1={CRADLE_LEFT - 40} y1={SUPPORT_Y} x2={CRADLE_RIGHT + 40} y2={SUPPORT_Y} className="guide" />
    <line x1={CRADLE_LEFT} y1={SUPPORT_Y} x2={CRADLE_LEFT} y2={CRADLE_Y} className="c1" strokeWidth={2} />
    <line x1={CRADLE_RIGHT} y1={SUPPORT_Y} x2={CRADLE_RIGHT} y2={CRADLE_Y} className="c1" strokeWidth={2} />
    <line x1={CRADLE_LEFT} y1={CRADLE_Y} x2={CRADLE_RIGHT} y2={CRADLE_Y} className="c1" strokeWidth={6} />
    <Tag x={MID_X} y={70}>
      cradle: width 4.0 m, mass 100 kg
    </Tag>
    <rect x={washerX - 14} y={CRADLE_Y - 20} width={28} height={20} className="f5" fillOpacity={0.6} />
    <Tag x={washerX} y={CRADLE_Y - 26} tone={5}>
      washer 75 kg
    </Tag>
    <Arrow from={[CRADLE_LEFT, CRADLE_Y - 40]} to={[CRADLE_LEFT, CRADLE_Y - 90]} tone={3} label={isOffCentre ? <Sym main="T" sub="1" /> : 'T'} labelOffset={[-8, 8]} anchor="end" />
    <Arrow from={[CRADLE_RIGHT, CRADLE_Y - 40]} to={[CRADLE_RIGHT, CRADLE_Y - 90]} tone={3} label={isOffCentre ? <Sym main="T" sub="2" /> : 'T'} labelOffset={[8, 8]} />
    <Arrow from={[MID_X, CRADLE_Y + 24]} to={[MID_X, CRADLE_Y + 56]} tone={2} label="cradle weight" labelOffset={[8, 4]} />
    <Arrow from={[washerX, CRADLE_Y]} to={[washerX, CRADLE_Y + 34]} tone={2} label="washer weight" labelOffset={[8, 4]} />
  </g>
);

export const Q2016_2cDiagram = () => (
  <Sketch
    caption="The cradle hangs from two vertical cables, one at each end. The washer sits at the centre of the cradle, so each cable carries the same tension $T$. Together the two tensions balance the weight of the cradle and the washer."
    viewBox="0 0 420 240"
  >
    <Cradle washerX={MID_X} isOffCentre={false} />
  </Sketch>
);

export const Q2016_2dDiagram = () => (
  <Sketch
    caption="The washer is moved 1.0 m from the centre of the cradle, so its weight is no longer shared equally. The cables are 2.0 m either side of the centre, so the tension $T_1$ in the cable nearer the washer is larger than $T_2$. Taking torques about either cable end finds each tension."
    viewBox="0 0 420 258"
  >
    <Cradle washerX={MID_X + 60} isOffCentre />
    <Dimension from={[MID_X, 100]} to={[MID_X + 60, 100]} label="1.0 m" labelOffset={[0, -6]} />
    <line x1={MID_X} y1={100} x2={MID_X} y2={CRADLE_Y} className="guide" />
    <Dimension from={[CRADLE_LEFT, 240]} to={[MID_X, 240]} label="2.0 m" labelOffset={[0, -6]} />
    <Dimension from={[MID_X, 240]} to={[CRADLE_RIGHT, 240]} label="2.0 m" labelOffset={[0, -6]} />
  </Sketch>
);
