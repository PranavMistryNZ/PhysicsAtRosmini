import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { centreOf, centreOfMassWorking, DEFAULT_MASSES, DEFAULT_POSITIONS, GRID_HEIGHT, GRID_WIDTH, randomMasses, randomPositions, snapToHalf, type GridPoint } from './centreOfMass';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { circle, plain, TAU } from './mechCommon';

const COLOURS = [palette.cyan, palette.orange, palette.violet];
const LEGEND = [
  { color: palette.cyan, label: 'Mass 1' },
  { color: palette.orange, label: 'Mass 2' },
  { color: palette.violet, label: 'Mass 3' },
  { color: palette.yellow, label: 'Centre of mass' },
];
const GRAB_DISTANCE = 1.1;
const LABELS = ['Mass 1', 'Mass 2', 'Mass 3 (0 removes it)'];

type Geometry = { readonly s: number; readonly x0: number; readonly y0: number };

const readoutLines = (masses: readonly number[], positions: readonly GridPoint[]) => {
  const active = [0, 1, 2].filter((i) => masses[i]);
  const centre = centreOf(masses, positions);
  if (!centre) return ['Give at least one mass a value above zero.'];

  const { x, y, total } = centre;
  const top = (k: 0 | 1) => active.map((i) => `${fixed(masses[i] ?? 0, 1)} × ${positions[i]?.[k]}`).join(' + ');
  const bottom = active.map((i) => fixed(masses[i] ?? 0, 1)).join(' + ');
  const lines = [
    `$x_{\\text{cm}}$ = (${top(0)}) ÷ (${bottom}) = **${fixed(x, 2)} m**`,
    `$y_{\\text{cm}}$ = (${top(1)}) ÷ (${bottom}) = **${fixed(y, 2)} m**`,
    `Total mass ${fixed(total, 1)} kg. Centre of mass at **(${fixed(x, 2)}, ${fixed(y, 2)})**.`,
  ];

  const [a, b] = active;
  if (active.length === 2 && a !== undefined && b !== undefined) {
    const [pa, pb] = [positions[a] ?? [0, 0], positions[b] ?? [0, 0]];
    const [ma, mb] = [masses[a] ?? 0, masses[b] ?? 0];
    const apart = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]);
    const fromA = Math.hypot(pa[0] - x, pa[1] - y);
    const tail =
      ma === mb
        ? ': exactly halfway, because the masses are equal.'
        : `: closer to the heavier mass. Check: $m_${a + 1}d_${a + 1}$ = ${fixed(ma * fromA, 2)} and $m_${b + 1}d_${b + 1}$ = ${fixed(mb * (apart - fromA), 2)} kg m.`;
    lines.push(`The masses are ${fixed(apart, 2)} m apart. The centre of mass is ${fixed(fromA, 2)} m from mass ${a + 1} and ${fixed(apart - fromA, 2)} m from mass ${b + 1}${tail}`);
  }

  return lines;
};

const drawGrid = (context: CanvasRenderingContext2D, width: number, height: number, masses: readonly number[], positions: readonly GridPoint[], dragging: number): Geometry => {
  clear(context, width, height);
  const s = Math.min((width - 70) / GRID_WIDTH, (height - 60) / GRID_HEIGHT);
  const x0 = (width - GRID_WIDTH * s) / 2 + 10;
  const y0 = height - 34;
  const toX = (x: number) => x0 + x * s;
  const toY = (y: number) => y0 - y * s;

  for (let i = 0; i <= GRID_WIDTH; i++) {
    line(context, toX(i), toY(0), toX(i), toY(GRID_HEIGHT), palette.grid, 1);
    plain(context, String(i), toX(i), y0 + 14, palette.muted, 10, 'center');
  }
  for (let j = 0; j <= GRID_HEIGHT; j++) {
    line(context, toX(0), toY(j), toX(GRID_WIDTH), toY(j), palette.grid, 1);
    plain(context, String(j), x0 - 6, toY(j), palette.muted, 10, 'right', 'middle');
  }
  line(context, toX(0), toY(0), toX(GRID_WIDTH), toY(0), palette.axis, 1.4);
  line(context, toX(0), toY(0), toX(0), toY(GRID_HEIGHT), palette.axis, 1.4);
  plain(context, 'x (m)', toX(GRID_WIDTH), y0 + 28, palette.muted, 10, 'right');
  plain(context, 'y (m)', x0 - 6, toY(GRID_HEIGHT) - 10, palette.muted, 10, 'right');

  const centre = centreOf(masses, positions);
  if (centre) positions.forEach((p, i) => masses[i] && line(context, toX(p[0]), toY(p[1]), toX(centre.x), toY(centre.y), '#3a4868', 1.2, [4, 4]));
  positions.forEach((p, i) => {
    const m = masses[i] ?? 0;
    if (!m) return;

    const radius = 8 + Math.cbrt(m) * 8;
    context.globalAlpha = dragging === i ? 1 : 0.9;
    circle(context, toX(p[0]), toY(p[1]), radius, COLOURS[i] ?? palette.cyan);
    context.globalAlpha = 1;
    context.strokeStyle = '#0b1020';
    context.lineWidth = 2;
    context.stroke();
    plain(context, String(i + 1), toX(p[0]), toY(p[1]), '#0b1020', 13, 'center', 'middle');
    plain(context, `${fixed(m, 1)} kg (${p[0]}, ${p[1]})`, toX(p[0]), toY(p[1]) - radius - 6, palette.ink, 10, 'center');
  });
  if (centre) {
    const cx = toX(centre.x);
    const cy = toY(centre.y);
    line(context, cx - 11, cy, cx + 11, cy, palette.yellow, 3);
    line(context, cx, cy - 11, cx, cy + 11, palette.yellow, 3);
    context.strokeStyle = palette.yellow;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(cx, cy, 15, 0, TAU);
    context.stroke();
    plain(context, 'centre of mass', cx + 20, cy + 4, palette.yellow, 11);
  }
  plain(context, 'Drag a mass to move it', toX(GRID_WIDTH), toY(GRID_HEIGHT) - 8, palette.muted, 10, 'right');

  return { s, x0, y0 };
};

export const CentreOfMassSim = () => {
  const [masses, setMasses] = useState<number[]>([...DEFAULT_MASSES]);
  const [positions, setPositions] = useState<GridPoint[]>([...DEFAULT_POSITIONS]);
  const geometry = useRef<Geometry>({ s: 1, x0: 0, y0: 0 });
  const dragging = useRef(-1);

  const world = (event: PointerEvent<HTMLCanvasElement>): GridPoint => {
    const box = event.currentTarget.getBoundingClientRect();
    const { s, x0, y0 } = geometry.current;

    return [(event.clientX - box.left - x0) / s, (y0 - (event.clientY - box.top)) / s];
  };
  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = world(event);
    let best = -1;
    let bestDistance = GRAB_DISTANCE;
    positions.forEach((p, i) => {
      const distance = Math.hypot(p[0] - x, p[1] - y);
      if (masses[i] && distance < bestDistance) [best, bestDistance] = [i, distance];
    });
    if (best < 0) return;

    dragging.current = best;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (dragging.current < 0) return;

    const [x, y] = world(event);
    setPositions((old) => old.map((p, i): GridPoint => (i === dragging.current ? [snapToHalf(x, GRID_WIDTH), snapToHalf(y, GRID_HEIGHT)] : p)));
  };
  const endDrag = () => {
    dragging.current = -1;
  };
  const setMass = (index: number, value: number) => setMasses((old) => old.map((m, i) => (i === index ? value : m)));
  const draw = ({ context, width, height }: CanvasFrame) => {
    geometry.current = drawGrid(context, width, height, masses, positions, dragging.current);
  };

  return (
    <div>
      <SimulationCanvas
        label="A grid with up to three draggable masses and a cross marking their centre of mass"
        height={{ wide: 400, narrow: 360 }}
        onDraw={draw}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        {masses.map((m, i) => (
          <SliderControl key={i} label={LABELS[i] ?? ''} value={m} text={m === 0 ? 'removed' : `${fixed(m, 1)} kg`} min={0} max={5} step={0.5} onChange={(value) => setMass(i, value)} />
        ))}
        <ButtonRow>
          <ActionButton
            label="Random set-up"
            onClick={() => {
              setPositions(randomPositions(Math.random));
              setMasses(randomMasses(Math.random));
            }}
          />
          <ActionButton
            label="Reset"
            onClick={() => {
              setPositions([...DEFAULT_POSITIONS]);
              setMasses([...DEFAULT_MASSES]);
            }}
          />
        </ButtonRow>
        <MechReadout lines={readoutLines(masses, positions)} />
        <WorkingSteps steps={centreOfMassWorking(masses, positions)} />
      </ControlBar>
    </div>
  );
};
