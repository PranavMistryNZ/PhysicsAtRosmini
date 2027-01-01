import type { ReactNode } from 'react';
import { Arrow } from './Arrow';
import { screenOffset, type Vector3 } from './slapRule';

/** Drawn in the slap rule view, so every direction matches the hand and the axes beside it: B to the left, thumb up, palm out of the page. */
const CENTER = [200, 150] as const;
const UNIT_PX = 70;
const POLE_X = 1.5;
const POLE_HALF_HEIGHT = 0.9;
const POLE_HALF_DEPTH = 0.6;
const WIRE_STROKE = { stroke: 'currentColor', strokeWidth: 2.5, fill: 'none', strokeLinejoin: 'round' } as const;

type Point = readonly [number, number];

const toScreen = (point: Vector3): Point => {
  const [dx, dy] = screenOffset(point, UNIT_PX);

  return [CENTER[0] + dx, CENTER[1] + dy];
};

const pathThrough = (points: readonly Vector3[]) => points.map((point, index) => `${index === 0 ? 'M' : 'L'}${toScreen(point).join(' ')}`).join('');

const Pole = ({ x, name }: { readonly x: number; readonly name: string }) => {
  const corners: Vector3[] = [
    [x, -POLE_HALF_HEIGHT, -POLE_HALF_DEPTH],
    [x, POLE_HALF_HEIGHT, -POLE_HALF_DEPTH],
    [x, POLE_HALF_HEIGHT, POLE_HALF_DEPTH],
    [x, -POLE_HALF_HEIGHT, POLE_HALF_DEPTH],
  ];
  const [labelX, labelY] = toScreen([x, 0, 0]);

  return (
    <>
      <path d={`${pathThrough(corners)}Z`} fill="currentColor" fillOpacity={0.07} stroke="currentColor" strokeOpacity={0.45} />
      <text className="mu" x={labelX} y={labelY + 5} textAnchor="middle" fontSize="15" fontWeight="700">
        {name}
      </text>
    </>
  );
};

/** N on the right and S on the left, so the field between them points left, along the fingers. */
const Magnet = () => {
  const rows: Vector3[] = [
    [0, 0.55, -0.3],
    [0, -0.55, -0.3],
    [0, 0.55, 0.3],
    [0, -0.55, 0.3],
  ];
  const [labelX, labelY] = toScreen([0.9, 0.55, -0.3]);

  return (
    <>
      <Pole x={-POLE_X} name="S" />
      {rows.map(([, y, z]) => (
        <Arrow key={`${y} ${z}`} from={toScreen([POLE_X, y, z])} to={toScreen([-POLE_X, y, z])} tone="field" />
      ))}
      <text className="t4" x={labelX} y={labelY - 8} fontSize="13" fontWeight="700">
        B
      </text>
      <Pole x={POLE_X} name="N" />
    </>
  );
};

type SceneProps = { readonly title: string; readonly label: string; readonly note: string; readonly children: ReactNode };

const Scene = ({ title, label, note, children }: SceneProps) => (
  <svg viewBox="0 0 400 300" role="img" aria-label={label}>
    <text className="t1" x="200" y="16" textAnchor="middle" fontSize="14" fontWeight="700">
      {title}
    </text>
    {children}
    <text className="mu" x="200" y="294" textAnchor="middle" fontSize="11">
      {note}
    </text>
  </svg>
);

type LabelProps = { readonly at: Point; readonly className: string; readonly anchor?: 'start' | 'end'; readonly children: string };

const Label = ({ at, className, anchor = 'start', children }: LabelProps) => (
  <text className={className} x={at[0]} y={at[1]} textAnchor={anchor} fontSize="12" fontWeight="700">
    {children}
  </text>
);

const WIRE_TOP = 1.4;
/** The battery side of the loop, left of the S pole and so outside the field. */
const LOOP_LEFT = -2.3;
const PLATE_GAP = 0.08;

/** A wire up through the magnet, fed by a battery beside the magnet, outside the field. */
export const MotorScene = () => {
  const plate = (y: number, halfWidth: number) => pathThrough([
    [LOOP_LEFT - halfWidth, y, 0],
    [LOOP_LEFT + halfWidth, y, 0],
  ]);
  const [forceTipX, forceTipY] = toScreen([0, 0, 1.5]);

  return (
    <Scene
      title="Where it happens: a motor"
      label="A wire runs up the page between the N pole on the right and the S pole on the left, so the field points left. A battery beside the magnet drives the current up the wire. The force on the wire points out of the page."
      note="Current up the wire: the field pushes the wire out of the page."
    >
      <path d={pathThrough([[0, WIRE_TOP, 0], [LOOP_LEFT, WIRE_TOP, 0], [LOOP_LEFT, PLATE_GAP, 0]])} {...WIRE_STROKE} />
      <path d={pathThrough([[0, -WIRE_TOP, 0], [LOOP_LEFT, -WIRE_TOP, 0], [LOOP_LEFT, -PLATE_GAP, 0]])} {...WIRE_STROKE} />
      <path d={plate(PLATE_GAP, 0.12)} {...WIRE_STROKE} />
      <path d={plate(-PLATE_GAP, 0.25)} {...WIRE_STROKE} />
      <Label at={toScreen([LOOP_LEFT + 0.2, -0.4, 0])} className="mu">
        +
      </Label>
      <Label at={toScreen([LOOP_LEFT - 0.15, 0.3, 0])} className="mu" anchor="end">
        battery
      </Label>
      <Magnet />
      <path d={pathThrough([[0, -WIRE_TOP, 0], [0, WIRE_TOP, 0]])} {...WIRE_STROKE} />
      <Arrow from={toScreen([0.12, 0.2, 0])} to={toScreen([0.12, 1.1, 0])} tone="current" />
      <Label at={toScreen([0.25, 1.05, 0])} className="t5">
        I
      </Label>
      <Arrow from={toScreen([0, 0, 0])} to={[forceTipX, forceTipY]} tone="force" />
      <Label at={[forceTipX - 6, forceTipY + 14]} className="t2" anchor="end">
        F: the wire moves
      </Label>
    </Scene>
  );
};

/** The end of the rod where that sign of charge piles up, red for + and blue for − as in the labs. */
const Charge = ({ at: [x, y], sign }: { readonly at: Point; readonly sign: '+' | '−' }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={9} className={sign === '+' ? 'f2' : 'f4'} />
    <text y={5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">
      {sign}
    </text>
  </g>
);

const RAIL_Z = 0.9;
const RAIL_TOP = 1.2;
const RAIL_BOTTOM = -1.6;

/** A rod sliding up two rails through the magnet, with a bulb joining the rails below the field. */
export const GeneratorScene = () => {
  const [bulbX, bulbY] = toScreen([0, RAIL_BOTTOM, 0]);
  const [plusX, plusY] = toScreen([0, 0, RAIL_Z]);
  const [minusX, minusY] = toScreen([0, 0, -RAIL_Z]);
  const [forceTipX, forceTipY] = toScreen([0.3, 0, 0.6]);

  return (
    <Scene
      title="Where it happens: a generator"
      label="A rod lies across two rails between the N pole on the right and the S pole on the left, so the field points left. The rod is pushed up the page. The force on its positive charges points out of the page, so the front end of the rod becomes positive and current flows round through a bulb below the magnet."
      note="Rod pushed up: + charges pushed to its front end, the bulb lights."
    >
      <path d={pathThrough([[0, RAIL_TOP, -RAIL_Z], [0, RAIL_BOTTOM, -RAIL_Z], [0, RAIL_BOTTOM, RAIL_Z], [0, RAIL_TOP, RAIL_Z]])} {...WIRE_STROKE} strokeWidth={1.8} />
      <circle cx={bulbX} cy={bulbY} r={11} fill="var(--mui-palette-surface-inset)" stroke="currentColor" strokeWidth={2} />
      <path d={`M${bulbX - 7} ${bulbY - 7}L${bulbX + 7} ${bulbY + 7}M${bulbX + 7} ${bulbY - 7}L${bulbX - 7} ${bulbY + 7}`} stroke="currentColor" strokeWidth={1.5} />
      <Label at={[bulbX + 15, bulbY + 16]} className="mu">
        bulb
      </Label>
      <Magnet />
      <path d={pathThrough([[0, 0, -RAIL_Z], [0, 0, RAIL_Z]])} {...WIRE_STROKE} strokeWidth={5} />
      <Charge at={[plusX - 14, plusY + 10]} sign="+" />
      <Charge at={[minusX + 14, minusY - 10]} sign="−" />
      <Arrow from={toScreen([0, 0.1, 0])} to={toScreen([0, 0.95, 0])} tone="motion" />
      <Label at={toScreen([0.15, 0.9, 0])} className="t3">
        v
      </Label>
      <Arrow from={toScreen([0.3, 0, -0.4])} to={[forceTipX, forceTipY]} tone="force" />
      <Label at={[forceTipX + 8, forceTipY + 16]} className="t2">
        F
      </Label>
      <Arrow from={toScreen([0, -0.3, RAIL_Z])} to={toScreen([0, -1.1, RAIL_Z])} tone="current" />
      <Label at={toScreen([0, -0.85, RAIL_Z + 0.2])} className="t5">
        I
      </Label>
    </Scene>
  );
};
