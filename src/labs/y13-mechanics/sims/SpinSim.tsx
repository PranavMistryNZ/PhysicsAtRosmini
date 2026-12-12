import { useRef, useState, type PointerEvent } from 'react';
import { ControlBar, SliderControl } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { fixed } from '../../../simulation/format';
import { drawGrip } from '../../../simulation/grip';
import { palette } from '../../../simulation/palette';
import { SimLegend } from '../../../simulation/SimLegend';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { WorkingSteps } from '../../../simulation/WorkingSteps';
import { pointerPoint } from './canvasPointer';
import { ActionButton, ButtonRow, MechReadout } from './MechControls';
import { bar, circle, isNarrow, plain, TAU } from './mechCommon';
import { advance, DISC_RADIUS, frictionTorque, inertiaOf, motorTorque, newRun, omegaNow, omegaOfRpm, RPM_PRESETS, startMotor, stopMotor, turntableWorking, type TurntableParams, type TurntableRun } from './spin';

const DEFAULTS = { rpm: 33, spinUpSeconds: 2, needleForce: 0.5, massKg: 0.2 };
const MIN_NEEDLE_RADIUS = 0.02;
const GRAB_PX = 16;
const TORQUE_BAR_MAX = 0.4;
const PARKED_MASS_OFFSET = 1.35;
const MASS_PIXELS = 9;
const NEEDLE_UP = -Math.PI / 2;
const LEGEND = [
  { color: palette.cyan, label: 'Motor torque' },
  { color: palette.red, label: 'Friction counter-torque F r (needle)' },
  { color: palette.violet, label: 'Added mass m' },
];

type Geometry = { cx: number; cy: number; s: number };
type Item = 'needle' | 'mass';
type Placement = { needleRadius: number | undefined; massRadius: number | undefined; massAngle: number };

const readoutLines = (run: TurntableRun, p: TurntableParams) => {
  const inertia = inertiaOf(p);
  const omega = omegaNow(run, p);

  return [
    `$\\omega$ = **${fixed(omega, 2)} rad s⁻¹** = ${fixed((omega * 60) / TAU, 1)} rpm (target ${fixed(omegaOfRpm(p.rpm), 2)} rad s⁻¹).`,
    `$I$ = **${fixed(inertia, 4)} kg m²**, $E_{k}$ = $\\tfrac{1}{2}I\\omega^{2}$ = **${fixed(0.5 * inertia * omega * omega, 3)} J**, $L = I\\omega$ = **${fixed(inertia * omega, 4)} kg m² s⁻¹**.`,
    run.phase === 'off' ? 'Motor off: no motor torque, so $L$ only changes through the needle friction. Move the mass and watch $\\omega$.' : `Motor ${run.phase === 'spinup' ? 'spinning up' : 'holding the speed'}: $\\tau_{\\text{motor}}$ = **${fixed(motorTorque(run, p), 3)} N m**.`,
  ];
};

const drawTorqueBars = (context: CanvasRenderingContext2D, frame: CanvasFrame, run: TurntableRun, p: TurntableParams) => {
  const narrow = isNarrow(frame.width);
  const bx = narrow ? 30 : frame.width * 0.55;
  const by = narrow ? 300 : 50;
  const bw = narrow ? 80 : 90;
  const bh = narrow ? frame.height - by - 50 : frame.height - 130;
  const items = [
    { label: 'Motor', value: motorTorque(run, p), color: palette.cyan },
    { label: 'Friction', value: frictionTorque(p), color: palette.red },
  ];
  items.forEach((item, k) => bar(context, bx + k * (bw + 30), by, bw, bh, item.value / TORQUE_BAR_MAX, item.color, item.label, `${fixed(item.value, 3)} N m`));
};

/** A slider at its minimum means the item is off the disc. */
const radiusOrOff = (radius: number) => (radius < MIN_NEEDLE_RADIUS ? undefined : radius);

/** Canvas points of the grips. Items off the disc wait just outside the rim. */
const itemPoints = ({ cx, cy, s }: Geometry, run: TurntableRun, placement: Placement) => {
  const parked = DISC_RADIUS * PARKED_MASS_OFFSET;
  const massAngle = placement.massRadius === undefined ? 0 : run.th + placement.massAngle;
  const massRadius = placement.massRadius ?? parked;
  const needleRadius = placement.needleRadius ?? parked;

  return {
    mass: [cx + Math.cos(massAngle) * massRadius * s, cy + Math.sin(massAngle) * massRadius * s] as const,
    needle: [cx + Math.cos(NEEDLE_UP) * needleRadius * s, cy + Math.sin(NEEDLE_UP) * needleRadius * s] as const,
  };
};

const draw = (frame: CanvasFrame, run: TurntableRun, p: TurntableParams, placement: Placement): Geometry => {
  const { context, width, height } = frame;
  clear(context, width, height);
  const narrow = isNarrow(width);
  const lw = narrow ? width : width * 0.5;
  const cx = lw / 2;
  const cy = narrow ? 150 : height / 2;
  const s = (narrow ? 110 : Math.min(lw, height) / 2 - 40) / DISC_RADIUS / PARKED_MASS_OFFSET;

  context.fillStyle = '#1b2740';
  context.beginPath();
  context.arc(cx, cy, DISC_RADIUS * s, 0, TAU);
  context.fill();
  context.strokeStyle = '#6c7894';
  context.lineWidth = 3;
  context.stroke();
  line(context, cx, cy, cx + Math.cos(run.th) * DISC_RADIUS * s, cy + Math.sin(run.th) * DISC_RADIUS * s, palette.yellow, 2);
  circle(context, cx, cy, 4, '#8a96b0');

  const { mass, needle } = itemPoints({ cx, cy, s }, run, placement);
  const [mx, my] = mass;
  const [nx, ny] = needle;
  const armColor = placement.needleRadius === undefined ? palette.grey : palette.red;
  const pivotX = cx + DISC_RADIUS * s * PARKED_MASS_OFFSET;
  const pivotY = cy - DISC_RADIUS * s * PARKED_MASS_OFFSET;
  line(context, pivotX, pivotY, nx, ny, armColor, 5);
  circle(context, pivotX, pivotY, 6, '#8a96b0');
  drawGrip(context, nx, ny);
  plain(context, 'needle', nx - 14, ny - 12, armColor, 12, 'right');

  context.fillStyle = palette.violet;
  context.fillRect(mx - MASS_PIXELS, my - MASS_PIXELS, MASS_PIXELS * 2, MASS_PIXELS * 2);
  drawGrip(context, mx, my);
  plain(context, 'mass', mx + 14, my + 22, palette.violet, 12);
  plain(context, placement.needleRadius === undefined ? 'needle lifted: drag it onto the disc' : `needle at r = ${fixed(placement.needleRadius, 3)} m`, 10, 18, palette.muted, 11);
  plain(context, 'view from above', 10, height - 10, palette.muted, 11);
  drawTorqueBars(context, frame, run, p);

  return { cx, cy, s };
};

export const SpinSim = () => {
  const [params, setParams] = useState(DEFAULTS);
  const [placement, setPlacement] = useState<Placement>({ needleRadius: undefined, massRadius: undefined, massAngle: 0 });
  const run = useRef(newRun());
  const geometry = useRef<Geometry>({ cx: 0, cy: 0, s: 1 });
  const dragging = useRef<Item | undefined>(undefined);
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  const p: TurntableParams = { ...params, needleRadius: placement.needleRadius, massRadius: placement.massRadius };

  const change = (patch: Partial<typeof DEFAULTS>) => setParams({ ...params, ...patch });
  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = pointerPoint(event);
    const { mass, needle } = itemPoints(geometry.current, run.current, placement);
    const toMass = Math.hypot(x - mass[0], y - mass[1]);
    const toNeedle = Math.hypot(x - needle[0], y - needle[1]);
    if (Math.min(toMass, toNeedle) > GRAB_PX) return;

    dragging.current = toMass < toNeedle ? 'mass' : 'needle';
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!dragging.current) return;

    const [x, y] = pointerPoint(event);
    const { cx, cy, s } = geometry.current;
    const radius = Math.hypot(x - cx, y - cy) / s;
    const onDisc = radius <= DISC_RADIUS;
    if (dragging.current === 'needle') {
      setPlacement({ ...placement, needleRadius: onDisc ? Math.max(MIN_NEEDLE_RADIUS, radius) : undefined });
      return;
    }

    setPlacement({ ...placement, massRadius: onDisc ? radius : undefined, massAngle: Math.atan2(y - cy, x - cx) - run.current.th });
  };
  const endDrag = () => {
    dragging.current = undefined;
  };

  return (
    <div>
      <SimulationCanvas
        label="Top view of a turntable disc with a draggable friction needle, a draggable small mass and bars for the motor torque and the friction counter-torque"
        height={{ wide: 380, narrow: 520 }}
        onAdvance={(seconds) => advance(run.current, p, seconds)}
        onReadout={refresh}
        onDraw={(frame) => {
          geometry.current = draw(frame, run.current, p, placement);
        }}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      <SimLegend items={LEGEND} />
      <ControlBar>
        <ButtonRow>
          {RPM_PRESETS.map((rpm) => (
            <ActionButton key={rpm} label={`${rpm} rpm`} onClick={() => change({ rpm })} />
          ))}
        </ButtonRow>
        <SliderControl label="Target speed" value={params.rpm} text={`${params.rpm} rpm`} min={10} max={100} step={1} onChange={(rpm) => change({ rpm })} />
        <SliderControl label="Time to reach full speed" value={params.spinUpSeconds} text={`${fixed(params.spinUpSeconds, 1)} s`} min={0.5} max={5} step={0.5} onChange={(spinUpSeconds) => change({ spinUpSeconds })} />
        <SliderControl label="Needle friction force, F" value={params.needleForce} text={`${fixed(params.needleForce, 2)} N`} min={0} max={1} step={0.05} onChange={(needleForce) => change({ needleForce })} />
        <SliderControl label="Needle radius, r (drag the needle or use this)" value={placement.needleRadius ?? 0} text={placement.needleRadius === undefined ? 'lifted' : `${fixed(placement.needleRadius, 3)} m`} min={0} max={DISC_RADIUS} step={0.005} onChange={(r) => setPlacement({ ...placement, needleRadius: radiusOrOff(r) })} />
        <SliderControl label="Small mass, m" value={params.massKg} text={`${fixed(params.massKg, 2)} kg`} min={0.05} max={0.5} step={0.05} onChange={(massKg) => change({ massKg })} />
        <SliderControl label="Mass radius, r (drag the mass or use this)" value={placement.massRadius ?? 0} text={placement.massRadius === undefined ? 'off the disc' : `${fixed(placement.massRadius, 3)} m`} min={0} max={DISC_RADIUS} step={0.005} onChange={(r) => setPlacement({ ...placement, massRadius: radiusOrOff(r) })} />
        <ButtonRow>
          <ActionButton
            label="Start motor"
            onClick={() => {
              startMotor(run.current);
              refresh();
            }}
          />
          <ActionButton
            label="Motor off"
            onClick={() => {
              stopMotor(run.current, p);
              refresh();
            }}
          />
          <ActionButton
            label="Reset"
            onClick={() => {
              run.current = newRun();
              setPlacement({ needleRadius: undefined, massRadius: undefined, massAngle: 0 });
              setParams(DEFAULTS);
            }}
          />
        </ButtonRow>
        <MechReadout lines={readoutLines(run.current, p)} />
        <WorkingSteps steps={turntableWorking(p)} />
      </ControlBar>
    </div>
  );
};

