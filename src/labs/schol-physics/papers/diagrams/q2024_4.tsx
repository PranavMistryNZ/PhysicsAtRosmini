import { Arrow, Sketch, Sym, Tag } from './drawing';

const LASER_X = 40;

type AtomProps = { readonly x: number; readonly y: number; readonly label: string };

const Atom = ({ x, y, label }: AtomProps) => (
  <g>
    <circle cx={x} cy={y} r={14} className="f4" fillOpacity={0.6} />
    <Tag x={x} y={y + 4}>
      {label}
    </Tag>
  </g>
);

const Laser = ({ y }: { readonly y: number }) => (
  <g>
    <rect x={LASER_X - 30} y={y - 12} width={60} height={24} rx={3} className="f3" />
    <Tag x={LASER_X} y={y + 4}>
      laser
    </Tag>
    <Arrow from={[LASER_X + 30, y]} to={[LASER_X + 120, y]} tone={2} label="photon, frequency f" labelOffset={[-4, -10]} />
  </g>
);

export const Q2024_4Diagram = () => (
  <Sketch
    caption="Laser light of frequency $f$ travels to the right. Atom 1 of mass $m$ moves towards the laser at speed $v$, so it meets the photons head-on. Atom 2 moves away from the laser at speed $v$, so it is overtaken by the photons from behind. Each photon carries momentum $h/\lambda$."
    viewBox="0 0 420 250"
  >
    <Laser y={50} />
    <Atom x={330} y={50} label="1" />
    <Arrow from={[310, 50]} to={[250, 50]} tone={4} label="v" labelOffset={[2, 18]} />
    <Tag x={330} y={90}>
      atom 1 moves towards laser
    </Tag>
    <Laser y={160} />
    <Atom x={290} y={160} label="2" />
    <Arrow from={[312, 160]} to={[372, 160]} tone={4} label="v" labelOffset={[2, -12]} />
    <Tag x={290} y={194}>
      atom 2 moves away from laser
    </Tag>
    <Tag x={210} y={236}>
      both atoms have mass m
    </Tag>
  </Sketch>
);

const STAGE_WIDTH = 140;
const STAGES = [
  { title: 'before', hasPhoton: true, atomArrow: 1 },
  { title: 'after absorption', hasPhoton: false, atomArrow: 2 },
  { title: 'after emission', hasPhoton: true, atomArrow: 3 },
] as const;

export const Q2024_4dDiagram = () => (
  <Sketch
    caption="An atom absorbs a laser photon moving to the right and recoils, then emits a photon in the same direction as the laser light, so it recoils a second time. Each stage shows the atom's momentum and the photon."
    viewBox="0 0 440 190"
  >
    {STAGES.map(({ title, hasPhoton, atomArrow }, index) => {
      const left = index * STAGE_WIDTH + 12;
      const atomX = left + 90;

      return (
        <g key={title}>
          <Tag x={left + 60} y={20} bold>
            {title}
          </Tag>
          <Atom x={atomX} y={100} label="m" />
          {atomArrow === 1 ? null : <Arrow from={[atomX, 130]} to={[atomX + 26 * atomArrow, 130]} tone={4} label={<Sym main="p" sub="atom" />} labelOffset={[-10, 18]} anchor="middle" />}
          {hasPhoton ? <Arrow from={[left, 60]} to={[left + 56, 60]} tone={2} label="photon" labelOffset={[-28, -8]} anchor="middle" /> : null}
          {atomArrow === 1 ? (
            <Tag x={atomX} y={150}>
              atom at speed v
            </Tag>
          ) : null}
        </g>
      );
    })}
  </Sketch>
);
